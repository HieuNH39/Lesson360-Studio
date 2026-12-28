/* 360° Arena – màn chiếu 16:9 (mở từ trang điều khiển, dùng tài khoản giáo viên trên cùng trình duyệt).
   Ba lớp: cảnh chủ đề phủ kín cửa sổ (L360.Canh) → Tò He của từng bạn đứng trong cảnh (js/core/sankhau.js) → giao diện khung 1600×900 co vừa cửa sổ.
   Mỗi màn là một đối tượng { ve(c), nhip(), huy() }; đổi màn thì dựng mới, còn trong một màn chỉ sửa phần vừa đổi nên chuyển động liền mạch.
   Thầy cô điều khiển ngay tại đây: phím cách hoặc bút trình chiếu để sang bước tiếp theo; thanh nút hiện khi rê chuột. */
(function () {
  const L360 = window.L360;
  const u = L360.u;
  const S = L360.store;
  const A = L360.Arena;
  const { SK, BG, Canh, AN, AHost: H, Nhin, Man } = L360;
  const app = u.$("#app"), goc = document.documentElement;
  goc.classList.add("cx-html");
  const ma = (u.qs("ma") || "").replace(/\D/g, "").slice(0, 6);
  const num = `${ma.slice(0, 3)} ${ma.slice(3)}`;
  const vn = BG.vn;
  let D = null, V = null, sig = "", nth = 0; // D: dữ liệu thô của phiên; V: các con số đã tính để vẽ (Nhin.tinh)

  app.innerHTML = `<div class="cx"><div class="cx-c" id="cc"></div><div class="cx-m" id="cm"></div><div class="cx-n" id="cn"></div><div class="cx-k" id="ck"><header class="kh" id="kh"></header><main class="km" id="km"></main><div class="kt" id="kt" role="log" aria-live="off"></div></div><div class="cx-o" id="co"></div><div class="cx-t" id="ct"></div><div class="dk" id="dk"></div></div>`;
  const [cc, cm, cn, ck, kh, km, kt, co, ct, dk] = ["cc", "cm", "cn", "ck", "kh", "km", "kt", "co", "ct", "dk"].map((x) => u.$("#" + x));
  const cfg = () => (D && D.meta && D.meta.cfg) || {};
  const calm = () => !!cfg().calm || (D && D.meta && D.meta.mode === "thi");
  const co1 = () => {
    const k = Math.min(innerWidth / 1600, innerHeight / 900);
    ck.style.transform = `translate(${(innerWidth - 1600 * k) / 2}px,${(innerHeight - 900 * k) / 2}px) scale(${k})`;
    goc.style.setProperty("--tl", k.toFixed(4));
    khungCanh();
  };
  // Chỉ sửa phần đã đổi: ảnh không tải lại, thanh chạy liền mạch
  const thay = (el, h) => {
    if (el._h === h) return false;
    el._h = h;
    const t = document.createElement("div");
    t.innerHTML = h;
    u.morph(el, t);
    return true;
  };

  /* ================= CẢNH ================= */
  let canh = null, cdId = "", mauCu = "";
  const datMau = (id) => {
    if (mauCu === id) return;
    mauCu = id;
    const c = Canh.get(id), m = c.mau;
    Object.keys(m).forEach((k) => (Array.isArray(m[k]) ? m[k].forEach((v, i) => goc.style.setProperty(`--${k}${i}`, v)) : goc.style.setProperty(`--${k}`, m[k])));
    goc.classList.toggle("sang", c.toi === false);
  };
  // Bảng bên phải ở Tinh thông chiếm từ x = 1170: cảnh dịch sang trái cho đường lên không bị che
  let coBen = false;
  function khungCanh() {
    const k = canh && canh.khung ? canh.khung() : (() => { const s = Math.max(innerWidth / 1600, innerHeight / 900); return { s, x: (innerWidth - 1600 * s) / 2, y: (innerHeight - 900 * s) / 2, w: innerWidth, h: innerHeight }; })();
    const t = Math.min(innerWidth / 1600, innerHeight / 900), d = coBen ? Math.min(0, (innerWidth - 1600 * t) / 2 + 1170 * t - k.x - 1240 * k.s) : 0;
    cc.style.transform = d ? `translateX(${d}px)` : "";
    SK.co(k, d);
  }
  const datCanh = (id) => {
    datMau(id);
    const k = calm() ? "" : id;
    if (k === cdId && (canh || !k)) return;
    cdId = k;
    const cu = canh;
    canh = null;
    if (k) {
      // Đổi chủ đề: cảnh mới hiện dần lên trên cảnh cũ
      const e = document.createElement("div");
      e.className = "cx-c1";
      cc.appendChild(e);
      canh = Canh.dung(e, k, { vai: "chieu", dong: true, khiCo: () => setTimeout(khungCanh, 0) });
      canh.o = e;
    }
    if (cu) setTimeout(() => (cu.huy(), cu.o && cu.o.remove()), 700);
    khungCanh();
  };
  // Lớp tối phủ lên cảnh: bảng số liệu cần nền êm, phòng chờ và đường lên núi thì để cảnh rõ
  const phu = (x, ria) => (cm.style.setProperty("--phu", x), cm.classList.toggle("vien0", !!ria)); // ria: bốn mép sáng hơn cho cảnh lộ ra

  /* ================= ÂM THANH ================= */
  const keu = (ten, o) => !calm() && AN && AN.hieu(ten, Object.assign({ cd: cdId }, o));
  let nhacCu = "";
  const nhac = () => {
    if (!AN || !D || !D.meta) return;
    const m = D.meta, st = D.state || {}, tat = calm() || st.nhac === "", id = st.nhac || (A.khu(m) === "san" ? A.tro(m) : A.cd(m));
    if (A.khu(m) === "san" && m.status !== "wait") return; // trò tự lo nhạc
    if (tat) return void (nhacCu && ((nhacCu = ""), AN.dung()));
    const to = m.status === "wait" ? 0.5 : A.isOver(m) ? 0.42 : 0.34, k = `${id}|${to}`;
    if (k !== nhacCu) ((nhacCu = k), AN.phat(id, { vao: 900, to }));
    // Lúc công bố đáp án, tạm dừng, chữa bài: hạ nhạc để thầy cô giảng
    const i = st.i || 0, giang = m.status === "pause" || (m.pace === "gv" && (st.open || {})[i] === 2 && st.bd == null) || st.rv != null;
    if (nhac.g !== giang) ((nhac.g = giang), AN.diu(giang));
  };

  /* ================= ĐỒ NGHỀ CHO PHẦN VẼ ================= */
  // Cỡ chữ lớn nhất mà nội dung vẫn nằm gọn trong khung; chỉ tính lại khi nội dung đổi
  const vua = (e, k, tim = 0.44) => {
    if (e._k === k) return;
    e._k = k;
    const go = () => {
      let z = 1.3;
      for (; z > tim; z -= 0.05) {
        e.style.setProperty("--z", z.toFixed(2));
        if (e.scrollHeight <= e.clientHeight + 1 && ![...e.querySelectorAll("[data-vua]")].some((x) => x.scrollWidth > x.clientWidth + 2 || x.scrollHeight > x.clientHeight + 2)) break;
      }
    };
    go();
    u.$$("img", e).forEach((im) => !im.complete && (im.onload = go));
    document.fonts && document.fonts.ready.then(() => e._k === k && go());
  };
  let the = "xep"; // thẻ đang mở ở nhịp độ: xep | cau | theo
  const nhoK = `l360:ch-tk:${ma}`;
  let xemKet = (() => { try { return sessionStorage.getItem(nhoK) === "1"; } catch (e) { return false; } })(), anDa = false; // đang ở màn tổng kết (tải lại trang vẫn nhớ); đang giấu đáp án khi chữa bài
  const K = {
    ma, num, cn, phu, keu, thay, vua, D: () => D, canh: () => canh, the: () => the,
    nutTo: (o) => nutTo(o),
    khuc: (x) => AN && !calm() && AN.khuc(x, { to: 0.8 }),
    coBen: (on) => { goc.classList.toggle("co-ben", on); if (coBen !== on) ((coBen = on), khungCanh()); },
    chua: () => { const rv = (D.state || {}).rv, l = rv != null && A.isOver(D.meta) ? H.hard() : []; return l[rv] == null ? null : { i: l[rv], chu: `${rv + 1}/${l.length}`, an: anDa, cuoi: l[rv + 1] == null }; },
    tk: { the: "day", tatCa: false, giao: false }
  };
  const tenKhu = (m) => A.tenKhu(m);
  const tenCua = (uid) => { const b = V && V.ban.find((x) => x.uid === uid); return b ? b.ten : ""; };

  /* ================= SÂN CHƠI ================= */
  // Trò vẽ ở lớp nền riêng, sống từ phòng chờ tới lúc vinh danh; khung chỉ đặt mã phòng, nút chính, thanh điều khiển lên trên
  let tro = null, troE = null, troK = "";
  const datTro = (k) => {
    if (k === troK) return tro && tro.capNhat();
    troK = k;
    if (tro) (tro.huy(), (tro = null));
    if (troE) (troE.remove(), (troE = null));
    if (!k) return;
    troE = document.createElement("div");
    troE.className = "cx-c1";
    cc.appendChild(troE);
    if (!L360.San) return;
    L360.San.mo(troE, "chieu", { ma, lay: () => D }).then((x) => (troK === k ? ((tro = x), x.capNhat(), ve()) : x.huy())).catch((e) => (console.warn(e), u.toast("Chưa mở được trò chơi. Thầy cô tải lại trang giúp.", "bad", 6000)));
  };
  const mSan = () => ({ ve() { SK.set([]); phu(0); nutSan(); }, nhip() { nutSan(); }, huy() {} });
  const nutSan = () => {
    const v = tro && tro.viec && tro.viec();
    nutTo(v && v.ten && D.meta.status !== "pause" ? { k: "san", ten: v.ten + (v.con > 0 && v.con < 100 ? ` (${Math.ceil(v.con)})` : ""), off: v.off } : null);
  };

  /* ================= CHỌN MÀN ================= */
  let manK = "", man = null, tung = false; // tung: đã thấy trận chạy trên màn này (để vinh danh có diễn)
  const vao = (k, tao) => {
    if (k === manK) return man;
    man && man.huy && man.huy();
    manK = k;
    km.innerHTML = "";
    const e = document.createElement("section");
    e.className = "man m-" + k.split(":")[0];
    km.appendChild(e);
    nutTo(null);
    return (man = tao(e));
  };
  const loi = (t, d) => {
    nutTo(null);
    vao("loi:" + t, (e) => ((e.innerHTML = `<h1>${t}</h1><p>${d}</p>`), { ve() {} }));
  };
  function ve() {
    if (!D || !D.meta) return datMau("phoden"), loi("Không mở được phiên", "Mở màn chiếu từ trang điều khiển, trên máy đang đăng nhập tài khoản giáo viên.");
    const m = D.meta, rows = H.rows(), st = D.state || {}, cf = m.cfg || {}, i = st.i || 0, khu = A.khu(m), het = A.isOver(m), c = { m, rows, st, cf, khu };
    V = Nhin.tinh(D, rows);
    goc.classList.toggle("yen", calm());
    SK.mount(cn, { calm: calm() });
    const choi = khu === "san" && !(het && xemKet);
    if (choi) datMau("phoden");
    else datCanh(A.cd(m));
    datTro(choi ? A.tro(m) : "");
    nhac();
    if (!het) (xemKet = false), m.status !== "wait" && (tung = true);
    else tin.xoa();
    try { xemKet && het ? sessionStorage.setItem(nhoK, "1") : sessionStorage.removeItem(nhoK); } catch (e) {}
    ck.dataset.man = khu;
    const xepGiua = m.pace === "gv" && m.mode === "toc" && khu !== "san" && st.bd === i && !het; // bảng xếp hạng giữa hai câu
    let x;
    if (m.status === "wait") x = vao("cho", (e) => Man.cho(e, K));
    else if (choi) x = vao("san", mSan);
    else if (het) {
      if (K.chua()) ((x = vao("dan:rv", (e) => Man.dan(e, K))), (xemKet = true));
      else if (!rows.length) return dauVe(c), loi("Phiên đã kết thúc", "Chưa có bạn nào tham gia.");
      else if (xemKet || V.kin) ((x = vao("tk", (e) => Man.tong(e, K))), (xemKet = true));
      else x = khu === "tinh" ? vao("dinh", (e) => Man.dinh(e, K, tung)) : vao("buc", (e) => Man.buc(e, K, tung && !SK.yen()));
    } else if (m.mode === "thi") x = vao("thi", (e) => Man.thi(e, K));
    else if (m.pace === "gv") x = xepGiua ? vao("xep", (e) => Man.nhip(e, K, true)) : vao("dan", (e) => Man.dan(e, K));
    else if (!rows.length) return dauVe(c), loi("Phòng đang mở", `Chờ các bạn vào bằng mã ${num}.`);
    else x = khu === "tinh" ? vao("tinh", (e) => Man.tinh(e, K)) : vao("nhip", (e) => Man.nhip(e, K));
    dauVe(c);
    x.ve(V);
    if (xepGiua) nutTo({ k: "step", ten: (H.nextStep() || {}).ten });
    if (!het && m.status === "run" && m.pace !== "gv" && khu !== "san" && rows.length && V.caLop.xong === rows.length) nutTo({ k: "end", ten: khu === "tinh" ? "Cả lớp đã lên đỉnh" : m.mode === "thi" ? "Cả lớp đã nộp bài" : "Cả lớp đã xong, trao giải" });
    thay(co.nghi || (co.nghi = co.appendChild(u.html(`<div class="o-n"></div>`))), m.status === "pause" && !het ? `<div class="nghi"><h1>Tạm dừng</h1><p>Cả lớp nghe thầy cô nhé</p><button class="nut" data-a="pause">Tiếp tục</button></div>` : "");
    dkVe(c);
    veThe();
  }

  /* ---------- Thanh trên ---------- */
  function dauVe(c) {
    const { m, st, cf, khu } = c, run = !A.isOver(m) && m.status !== "wait", cho = m.status === "wait";
    if (cho || khu === "san" || /^(buc|dinh)$/.test(manK)) return void thay(kh, "");
    const the3 = run && khu === "nhip" && m.pace !== "gv" && m.mode === "toc" ? `<nav class="kh-g" role="tablist">${[["xep", "Xếp hạng"], ["cau", "Câu hỏi"], ["theo", "Theo dõi"]].map(([k, t]) => `<button role="tab" data-a="the" data-i="${k}" aria-selected="${the === k}">${t}</button>`).join("")}</nav>` : "";
    thay(kh, `<div class="kh-t"><b>${u.esc(m.title)}</b><span>${u.esc(tenKhu(m))}</span></div>${the3}<div class="kh-p">${run && Number(cf.total) && m.mode !== "thi" && m.pace !== "gv" ? `<span class="kh-d">${IC.gio}<b id="tx"></b></span>` : ""}${run && !cf.paper ? `<span class="kh-m">Mã <b>${num}</b></span>` : ""}</div>`);
  }
  // Nút chính ở góc phải dưới, luôn thấy
  const nutTo = (o) => {
    let b = u.$("#nt");
    if (!o) return void (b && b.remove());
    if (!b) ck.appendChild((b = u.html(`<button id="nt" class="nut lon"></button>`)));
    const k = `${o.k}|${o.ten}|${o.off}|${o.phu}`;
    if (b._k === k) return;
    b._k = k;
    b.dataset.a = o.k;
    b.textContent = o.ten;
    b.disabled = !!o.off;
    b.classList.toggle("phu", !!o.phu);
  };

  /* ================= THẺ MỘT BẠN: bấm vào nhân vật hay một hàng ================= */
  let hsX = "";
  function veThe() {
    const r = hsX && D && D.meta ? H.rows().find((x) => x.uid === hsX) : null;
    ct.classList.toggle("mo", !!r);
    if (!r) return (hsX = ""), thay(ct, "");
    const m = D.meta, rows = H.rows(), khu = A.khu(m), cho = m.status === "wait", het = A.isOver(m), t = A.tinhTrang(r, m), v = Nhin.roi(r, m), lam = r.items.filter((x) => x.v != null), T = r.tinh;
    const o = (n, d, k = "") => `<div class="${k}"><b>${n}</b><span>${d}</span></div>`;
    const TT = { xong: "Đã xong", roi: `Đang rời màn hình ${BG.giay(t.lau)}`, mat: "Mất kết nối", lam: cho ? "Đang ở phòng chờ" : "Đang làm bài" };
    thay(ct, `<div class="hs" data-k="${r.uid}" role="dialog" aria-label="${u.esc(r.show)}"><button class="hs-x" data-a="dongT" aria-label="Đóng">✕</button><div class="hs-a">${A.th(r.p.av, 260, { khung: "than", tt: "vui" })}</div><div class="hs-b"><h1>${u.esc(r.show)}</h1><p class="hs-t" data-tt="${t.k}">${TT[t.k]}${v.lan ? ` · rời màn hình ${v.lan} lần, ${BG.giay(v.tong)}` : ""}</p>${cho ? "" : `<div class="hs-s">${T ? o(`${T.vung}<i>/${T.tong}</i>`, "câu đã vững") + o(T.sua, "câu sửa đúng", "d") + o(T.con.length, "còn phải sửa", T.con.length ? "s" : "") : (khu === "nhip" && m.mode === "toc" ? o(vn(r.game), `điểm, hạng ${rows.indexOf(r) + 1}`) : "") + o(r.ok, "câu đúng", "d") + o(r.wrong, "câu sai", "s") + o(m.n - lam.length, "chưa làm")}</div><div class="hs-d">${r.items.map((q, k) => `<i class="${q.v == null ? "" : q.r === 1 ? "d" : q.r > 0 ? "m" : q.r === 0 ? "s" : "c"}">${k + 1}</i>`).join("")}</div>`}<div class="hs-n">${m.mode === "toc" && !cho && !het ? `<button class="nut nho" data-a="goiHs">Mời trả lời</button>` : ""}${!het && !cfg().paper ? `${cho || r.fin ? "" : `<button class="nut nho phu" data-a="nhacHs">Nhắc</button>`}<button class="nut nho phu" data-a="khoaHs">${r.ctl.lock ? "Mở khoá" : "Khoá bài"}</button>${A.limitOf({}, cfg()) && m.mode === "toc" ? `<button class="nut nho phu" data-a="gioHs">${(Number(r.ctl.x) || 1) > 1 ? "Thôi thời gian riêng" : "Thêm nửa thời gian"}</button>` : ""}<button class="nut nho phu" data-a="moiHs">Mời ra</button>` : ""}</div></div></div>`);
  }
  const moThe = (id) => ((hsX = id), veThe());

  /* ================= TỪNG TÍCH TẮC ================= */
  let demCu = -1, dhL = -1;
  function nhip() {
    if (!D || !D.meta) return;
    const m = D.meta, st = D.state || {}, now = S.now();
    man && man.nhip && man.nhip();
    // Đồng hồ của câu (thầy cô dẫn) và của cả trận
    const g = Nhin.gio(D, now), d = u.$("#dh"), x = u.$("#tx");
    if (d && g.cau != null) {
      const s = String(Math.ceil(g.cau)), b = d.lastElementChild;
      if (b.textContent !== s) b.textContent = s;
      u.$(".v", d).style.strokeDasharray = `${(g.cau / (g.tongCau || 1)) * 100} 100`;
      d.classList.toggle("gap", g.cau <= 5);
      if (g.cau <= 5 && Math.ceil(g.cau) !== dhL && m.status === "run") ((dhL = Math.ceil(g.cau)), g.cau > 0 ? keu("dem") : keu("het"));
    }
    if (x) {
      const t = g.tran == null ? "" : `${Math.floor(g.tran / 60)}:${u.pad(Math.floor(g.tran % 60))}`;
      if (x.textContent !== t) x.textContent = t;
      x.parentNode.classList.toggle("gap", g.tran != null && g.tran <= 60);
    }
    // Tiếp sức: hệ số và số giây còn lại
    const bo = m.status === "run" ? A.boostNow(st, now) : null, kb = bo ? `${bo.k}|${Math.max(0, Math.ceil((bo.t + bo.d * 1000 - now) / 1000))}` : "";
    if (kb !== nhip.bo) {
      nhip.bo = kb;
      let e = u.$(".ts", ck);
      if (!bo) e && e.remove();
      else {
        if (!e) ck.appendChild((e = u.html(`<div class="ts"><b></b><span>điểm cho mỗi câu đúng</span><em></em></div>`)));
        const [k1, s1] = kb.split("|");
        e.firstElementChild.textContent = `×${k1.replace(".", ",")}`;
        e.lastElementChild.textContent = s1;
      }
    }
    // Đếm ngược vào trận
    const con = g.dem;
    if (con !== demCu) {
      const cu = demCu;
      demCu = con;
      const e = co.dem || (co.dem = co.appendChild(u.html(`<div class="o-d"></div>`)));
      if (con > 0 && con <= 4) ((e.innerHTML = `<div class="dem"><b>${con > 3 ? "Sẵn sàng" : con}</b></div>`), con <= 3 && keu("dem"));
      else if (cu > 0 && con <= 0) ((e.innerHTML = `<div class="dem het"><b>Bắt đầu!</b></div>`), keu("batdau"), setTimeout(() => (e.innerHTML = ""), 850));
      else if (con <= 0) e.innerHTML = "";
    }
    if (henT) {
      const s = Math.max(0, Math.ceil((henT - Date.now()) / 1000)), b = u.$(".cho-b .nut");
      if (b) b.textContent = m.status === "wait" ? `Bắt đầu sau ${Math.floor(s / 60)}:${u.pad(s % 60)}` : "Bắt đầu";
      if (s <= 0) ((henT = 0), m.status === "wait" && H.rows().length && H.start());
    }
  }

  /* ---------- Gọi ngẫu nhiên một bạn ---------- chạy qua vài gương mặt rồi dừng ở bạn được chọn */
  let pkCu = 0, pkT = 0, goiThang = "";
  function goi() {
    const pk = (D.state || {}).pk, e = co.goi || (co.goi = co.appendChild(u.html(`<div class="o-g"></div>`)));
    if (!pk) return pkCu && ((pkCu = 0), clearTimeout(pkT), (e.innerHTML = ""));
    if (pk.t === pkCu) return;
    const muon = pkCu === 0 && S.now() - pk.t > 9000;
    pkCu = pk.t;
    if (muon) return;
    const rows = H.rows(), toi = rows.find((r) => r.uid === pk.u);
    if (!toi) return;
    clearTimeout(pkT);
    const l = u.shuffle(rows, pk.t);
    let k = 0, ms = goiThang === pk.u || calm() ? 999 : 70;
    goiThang = "";
    if (ms < 999) keu("quay");
    const mat = (r, cuoi) => (e.innerHTML = `<div class="goi ${cuoi ? "xong" : ""}" data-a="goiX"><p>${cuoi ? "Mời bạn" : "Ai sẽ trả lời?"}</p>${A.th(r.p.av, cuoi ? 300 : 230, { khung: "than", tt: cuoi ? "reo" : "nghi" })}<h1>${u.esc(cuoi ? r.show : tenCua(r.uid))}</h1></div>`);
    const chay = () => {
      if (ms > 340) return mat(toi, 1), keu("nhan"), void (pkT = setTimeout(() => (e.innerHTML = ""), 14000));
      mat(l[k++ % l.length]);
      ms *= 1.14;
      pkT = setTimeout(chay, ms);
    };
    chay();
  }

  /* ---------- Biểu cảm học sinh thả ---------- bay lên màn chiếu và gửi tới máy các bạn khác (qua nhánh ctl mà máy học sinh vốn đang theo dõi) */
  const daThay = {};
  let emQ = [], emGui = 0, emH = 0;
  function guiEm() {
    if (!emQ.length || emH) return;
    const n = Object.keys(D.p || {}).length, gap = n > 120 ? 3500 : 1500;
    emH = setTimeout(() => {
      emH = 0;
      emGui = Date.now();
      const v = `${S.now().toString(36)}|${emQ.splice(0, emQ.length).slice(-8).map((x) => `${x.k}~${x.u}~${x.n.replace(/[~,|]/g, " ").slice(0, 14)}`).join(",")}`;
      if (!H.leading()) return;
      S.update(A.p(ma), Object.fromEntries(Object.keys(D.p || {}).map((x) => [`ctl/${x}/e`, v]))).catch((e) => console.warn(e));
    }, Math.max(60, gap - (Date.now() - emGui)));
  }
  function bieuCam() {
    if (!cfg().em) return;
    u.entries(D.em).forEach(([id, e]) => {
      if (daThay[id] === e.t) return;
      const cu = daThay[id] == null && S.now() - e.t > 5000;
      daThay[id] = e.t;
      if (cu || !(D.p || {})[id] || !A.EM[e.k]) return;
      emQ.push({ k: e.k, u: id.slice(-6), n: A.short(A.show(D.meta, id, D.p[id])) });
      const a = SK.get(id), [x, y] = a ? SK.px(a.x, a.y - SK.CAO * a.k) : [innerWidth * (0.1 + Math.random() * 0.8), innerHeight * 0.94];
      const b = u.html(`<div class="bc" style="left:${x}px;top:${y}px;--d:${(Math.random() - 0.5) * 90}px">${A.EM[e.k]}</div>`);
      cn.parentNode.appendChild(b);
      setTimeout(() => b.remove(), 2600);
      if (a) SK.vui(id, 1, "vui");
    });
    guiEm();
  }

  /* ---------- Chuyện vừa xảy ra: tiếng động và dòng tin ---------- */
  const suKien = BG.suKien(), tin = BG.tin(kt);
  H.tin = (x) => tin.them([{ k: "day", r: x.a, b: A.short(x.b.show) }]);
  let guiCu = {};
  function chuyen() {
    const m = D.meta, rows = H.rows(), l = suKien({ D, m, rows });
    if (l.some((x) => x.k === "vao")) keu("vao");
    if (l.some((x) => x.k === "ra")) keu("ra");
    if (l.some((x) => x.k === "muc")) (keu("dich"), SK.phao(110, ["nhan", "nhan2", "dungS"].map((k) => Canh.get(A.cd(m)).mau[k])));
    if (l.some((x) => x.k === "xong")) keu("trai");
    // Phòng chờ đã thấy bạn nhảy vào cảnh nên không cần thêm chữ
    if (m.status !== "wait" && !A.isOver(m)) tin.them(l);
    if (m.pace === "gv" && m.status === "run") {
      const i = (D.state || {}).i || 0, n = rows.filter((r) => r.items[i] && r.items[i].v != null).length;
      if (guiCu.i === i && n > guiCu.n) keu("bam");
      guiCu = { i, n };
    }
  }

  /* ================= THANH ĐIỀU KHIỂN ================= hiện khi rê chuột, ẩn khi yên tay */
  const I = (p) => `<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
  const IC = {
    ve: I('<path d="M15 5l-7 7 7 7"/>'), dung: I('<path d="M8.500 5v14M15.500 5v14"/>'), choi: I('<path d="M7.500 5l11 7-11 7z"/>'), gio: I('<circle cx="12" cy="13" r="7.500"/><path d="M12 9v4l2.500 1.800M9.500 2.500h5"/>'),
    nhac: I('<path d="M9 18V6l10-2v11"/><circle cx="6.500" cy="18" r="2.500"/><circle cx="16.500" cy="15" r="2.500"/>'), chuong: I('<path d="M6 16.500V11a6 6 0 0 1 12 0v5.500l1.500 2h-15zM10 21h4"/>'), goi: I('<circle cx="12" cy="8" r="3.500"/><path d="M5 20c.8-4 3.500-6 7-6s6.200 2 7 6"/>'),
    suc: I('<path d="M13 3L5 13.500h6L10.500 21 19 10.500h-6z"/>'), to: I('<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>'), ket: I('<path d="M6 21V4h12l-3 4 3 4H6"/>'), canh: I('<rect x="3.500" y="5" width="17" height="14" rx="2"/><path d="M4 16l5-5 4 4 2.500-2.500L20 17"/>'), cuoi: I('<circle cx="12" cy="12" r="8.500"/><path d="M8.500 14c.9 1.500 2 2.200 3.500 2.200s2.600-.7 3.500-2.200M9 9.500h.01M15 9.500h.01"/>'),
    tu: I('<path d="M4 6l7 6-7 6zM13 6l7 6-7 6z"/>'), lai: I('<path d="M4.500 12a7.500 7.500 0 1 0 2.300-5.400M4.500 4v4h4"/>'), an: I('<path d="M4 4l16 16M9.800 5.800A9 9 0 0 1 12 5.500c4 0 7 2.300 9 6.500a14 14 0 0 1-2.500 3.600M6.200 7.600A14 14 0 0 0 3 12c2 4.200 5 6.500 9 6.500 1.500 0 2.900-.3 4.100-.9"/>'), ds: I('<path d="M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01"/>')
  };
  const NHA = `arena.html${/che-do=dien-tap/.test(location.search) ? "?che-do=dien-tap&dev=1" : ""}`;
  let mo = "", henT = 0;
  function dkVe(c) {
    if (!c) return;
    const { m, st, cf, khu, rows } = c, het = A.isOver(m), cho = m.status === "wait", run = !cho && !het, toc = m.mode === "toc", gv = m.pace === "gv", l = [];
    const nut = (a, i, t, k = "", ph = "") => l.push(`<button data-a="${a}" class="${k}" title="${t}${ph ? ` (phím ${ph})` : ""}">${IC[i]}<span>${t}</span></button>`);
    nut("ve", "ve", het ? "Báo cáo" : "Rời");
    if (cho && toc && khu !== "san" && !cf.calm) nut("chude", "canh", "Chủ đề", mo === "chude" ? "on" : "");
    if (cho && !cf.paper) nut("hen", "gio", "Hẹn giờ", mo === "hen" || henT ? "on" : "");
    if (cho && toc && !cf.paper) nut("em", "cuoi", cf.em ? "Biểu cảm: bật" : "Biểu cảm: tắt", cf.em ? "" : "mo", "I");
    if (run && m.kind === "live") nut("pause", m.status === "pause" ? "choi" : "dung", m.status === "pause" ? "Tiếp tục" : "Tạm dừng", "", "P");
    if (run && khu === "san" && tro && m.status === "run") nut("giang", "dung", tro.dangDung() ? "Chơi tiếp" : "Dừng để giảng", tro.dangDung() ? "on" : "");
    if (run && khu !== "san") {
      if (gv && toc && !cf.paper && (st.open || {})[st.i || 0] !== 2 && A.limitOf((D.q || {})[st.i || 0] || {}, cf)) nut("them", "gio", "+15 giây", "", "T");
      if (!gv && Number(cf.total)) nut("themP", "gio", "+2 phút", "", "T");
      if (!gv && !cf.paper) nut("nhac1", "chuong", "Nhắc bạn", "", "N");
      if (toc) nut("pick", "goi", "Gọi bạn", "", "G");
      if (gv && toc && !cf.paper) nut("auto", "tu", "Tự chạy", st.auto ? "on" : "", "A");
      if (khu === "nhip" && toc && !gv && cf.lb !== false && cf.tg !== "khong") nut("suc", "suc", "Tiếp sức", mo === "suc" || A.boostNow(st, S.now()) ? "on" : "", "X");
      if (khu === "tinh") nut("ds", "ds", "Danh sách", "", "D");
    }
    if (het && st.rv != null) (nut("back", "ve", "Câu trước", "", "←"), nut("an", "an", anDa ? "Hiện đáp án" : "Ẩn đáp án", anDa ? "on" : "", "H"), nut("dong", "ds", "Tổng kết"));
    else if (het && rows.length && khu !== "san" && m.mode === "toc" && cf.lb !== false) nut("phat", "lai", xemKet ? "Xem vinh danh" : "Phát lại");
    if (toc && !cf.calm) nut("nhac", "nhac", "Nhạc", mo === "nhac" ? "on" : "", "M");
    nut("fs", "to", "Toàn màn hình", "", "F");
    if (run) nut("end", "ket", "Kết thúc", "do");
    const cd = khu === "tinh" ? "tinh" : "nhip";
    const bang = mo === "chude" && cho ? `<div class="dk-b cd">${Canh.ds(cd).map((t) => `<button data-a="doiCd" data-i="${t.id}" class="${A.cd(m) === t.id ? "on" : ""}"><img src="${Canh.anh(t.id, "the")}" alt=""><b>${t.ten}</b></button>`).join("")}</div>`
      : mo === "suc" && run ? `<div class="dk-b">${[[2, 30, "Nhân đôi điểm", "trong 30 giây"], [1.5, 60, "Nhân rưỡi điểm", "trong 60 giây"]].map(([k, d, t, p]) => `<button data-a="sucB" data-k2="${k}" data-d="${d}"><b>${t}</b><small>${p}</small></button>`).join("")}</div>`
      : mo === "hen" && cho ? `<div class="dk-b">${[1, 2, 3, 5].map((x) => `<button data-a="henB" data-i="${x}"><b>${x} phút</b></button>`).join("")}${henT ? `<button data-a="henB" data-i="0"><b>Bỏ hẹn</b></button>` : ""}</div>`
      : mo === "nhac" && AN ? `<div class="dk-b"><button data-a="tieng" class="${AN.dangTat("nhac") ? "" : "on"}"><b>Nhạc nền</b><small>${AN.dangTat("nhac") ? "đang tắt" : "đang bật"}</small></button><button data-a="dong2" class="${AN.dangTat("hieu") ? "" : "on"}"><b>Tiếng động</b><small>${AN.dangTat("hieu") ? "đang tắt" : "đang bật"}</small></button>${khu === "san" ? "" : `<button data-a="baiN" data-i="" class="${st.nhac ? "" : "on"}"><b>Theo chủ đề</b></button>${Canh.ds(cd).filter((t) => t.id !== A.cd(m)).map((t) => `<button data-a="baiN" data-i="${t.id}" class="${st.nhac === t.id ? "on" : ""}"><b>${t.ten}</b></button>`).join("")}`}</div>` : "";
    thay(dk, `${bang}<nav aria-label="Điều khiển">${l.join("")}</nav>`);
    goc.classList.toggle("dk-mo", !!bang);
  }
  const lamLai = () => D && D.meta && dkVe({ m: D.meta, st: D.state || {}, cf: cfg(), khu: A.khu(D.meta), rows: H.rows() });
  const moB = (k) => ((mo = mo === k ? "" : k), lamLai(), thuc());
  let anH = 0;
  const thuc = (ms = 3000) => {
    goc.classList.remove("an");
    clearTimeout(anH);
    anH = setTimeout(() => goc.classList.contains("dk-mo") || u.$(".modal") ? thuc(ms) : goc.classList.add("an"), ms);
  };
  const phongTo = () => {
    const d = goc;
    document.fullscreenElement ? document.exitFullscreen() : (d.requestFullscreen || d.webkitRequestFullscreen || (() => {})).call(d);
  };
  let buocT = 0;
  const hsR = () => H.rows().find((x) => x.uid === hsX);
  const VIEC = {
    step: () => {
      (D.state || {}).pk && H.pickOff();
      if (A.khu(D.meta) === "san" && !xemKet) return VIEC.san();
      if (!A.isOver(D.meta)) return H.step();
      // Vinh danh → Tổng kết → từng câu chữa → về Tổng kết. Bấm đúp không nhảy hai bước
      if (Date.now() - buocT < 450) return;
      buocT = Date.now();
      if ((D.state || {}).rv != null) return H.review(1);
      if (!xemKet && H.rows().length) return (xemKet = true), ve();
      if (H.rows().length) H.review(1);
    },
    san: async () => {
      const v = tro && tro.viec && tro.viec();
      if (D.meta.status === "wait") return H.rows().length && H.start();
      if (!v || v.off || Date.now() - buocT < 450) return;
      buocT = Date.now();
      if (v.k === "tongket") return (xemKet = true), ve();
      if (v.hoi && !(await u.confirm(typeof v.hoi === "string" ? v.hoi : "Làm bước này cho cả lớp?", v.ten))) return;
      tro.lam(v.k);
    },
    back: () => {
      if (!A.isOver(D.meta)) return;
      const rv = (D.state || {}).rv;
      if (rv != null) return rv > 0 ? H.review(-1) : H.reviewAt(null);
      if (xemKet) ((xemKet = false), (tung = false), ve());
    },
    dong: () => H.reviewAt(null),
    an: () => ((anDa = !anDa), ve()),
    phat: () => ((xemKet = false), (tung = true), (manK = ""), ve()),
    thoat: () => (location.href = `${NHA}#/baocao/${ma}`),
    ve: async () => {
      const m = D.meta;
      if (A.isOver(m)) return VIEC.thoat();
      if (await u.confirm(m.status === "wait" ? "Rời phòng chờ? **Phòng vẫn mở**, các em vẫn ở lại. Muốn vào lại, mở Phiên và báo cáo." : "Rời màn chiếu khi trận đang diễn ra? **Trận vẫn chạy**, các em vẫn làm bài. Muốn vào lại, mở Phiên và báo cáo.", "Rời màn chiếu")) location.href = `${NHA}#/lichsu`;
    },
    the: (b) => ((the = b.dataset.i), ve()),
    tkt: (b) => ((K.tk.the = b.dataset.i), ve()),
    tatCa: () => ((K.tk.tatCa = !K.tk.tatCa), ve()),
    giao: () => ((K.tk.giao = !K.tk.giao), ve()),
    giaoS: () => (location.href = `${NHA}#/baocao/${ma}/sai`),
    giaoC: () => (location.href = `${NHA}#/giao/${D.meta.set}`),
    tai: () => (location.href = `${NHA}#/baocao/${ma}/excel`),
    lai: () => (location.href = `${NHA}#/tochuc/${D.meta.set}`),
    cau: (b) => H.reviewAt(Number(b.dataset.i)),
    pick: () => H.pick(),
    goiX: () => H.pickOff(),
    nhac1: () => H.nhac(),
    ds: () => man && man.an && man.an(),
    dongT: () => moThe(""),
    goiHs: () => { const id = hsX; moThe(""); goiThang = id; H.pick(id); },
    nhacHs: () => H.nhac([hsX]),
    khoaHs: () => H.khoa(hsR()),
    gioHs: () => H.gioRieng(hsR(), (Number(hsR().ctl.x) || 1) > 1 ? 1 : 1.5),
    moiHs: async () => { const r = hsR(); if (r && (await u.confirm(`Mời **${r.show}** ra khỏi phòng? Bài làm của em trong phiên này bị xoá.`, "Mời ra"))) (moThe(""), H.moiRa(r)); },
    auto: () => H.setAuto(!(D.state || {}).auto),
    pause: () => H.pause(),
    // Sân chơi: giữ nguyên màn công bố đáp án để giảng, bấm lại thì chơi tiếp
    giang: () => (tro && tro.dung(!tro.dangDung()), setTimeout(lamLai, 300)),
    end: () => H.hoiKet(),
    fs: phongTo,
    em: () => H.upd({ "meta/cfg/em": !cfg().em }),
    chude: () => moB("chude"),
    doiCd: (b) => ((mo = ""), H.upd({ "meta/cfg/cd": b.dataset.i })),
    hen: () => moB("hen"),
    henB: (b) => ((henT = Number(b.dataset.i) ? Date.now() + Number(b.dataset.i) * 60000 : 0), (mo = ""), ve(), nhip()),
    nhac: () => moB("nhac"),
    tieng: () => (AN.tat(!AN.dangTat("nhac"), "nhac"), lamLai()),
    dong2: () => (AN.tat(!AN.dangTat("hieu"), "hieu"), lamLai()),
    baiN: (b) => H.nhacNen(b.dataset.i || null),
    suc: () => moB("suc"),
    sucB: (b) => ((mo = ""), H.boost(Number(b.dataset.k2), Number(b.dataset.d)), keu("nhan"), lamLai()),
    them: () => H.more(15),
    themP: () => H.moreAll(120).then(() => u.toast("Đã thêm 2 phút.", "ok", 2200)),
    cm: () => u.copy(ma).then(() => u.toast("Đã sao chép mã.", "ok"))
  };
  const lam = (a, b) => {
    const n = b || u.$(`[data-a="${a}"]`);
    if (!D || !D.meta || !VIEC[a] || (n && n.disabled)) return;
    if (!n && !["step", "back", "goiX", "dongT", "ds"].includes(a)) return;
    VIEC[a](n);
  };
  function gan() {
    document.addEventListener("click", (e) => {
      if (e.target.closest(".modal-bg")) return;
      const b = e.target.closest("[data-a]") || (e.target.closest(".nv") && document.elementsFromPoint(e.clientX, e.clientY).map((x) => x.closest && x.closest("button[data-a]")).find(Boolean));
      if (b) return b.blur && b.blur(), lam(b.dataset.a, b);
      const h = e.target.closest("[data-hs]");
      if (h) return moThe(h.dataset.hs);
      if (hsX && !e.target.closest(".hs")) moThe("");
      if (mo && !e.target.closest(".dk")) ((mo = ""), lamLai());
    });
    ["mousemove", "pointerdown"].forEach((k) => document.addEventListener(k, () => thuc()));
    document.addEventListener("keydown", (e) => {
      if (e.ctrlKey || e.metaKey || e.altKey || document.querySelector(".modal")) return;
      const nh = D && A.khu(D.meta) === "nhip" && !A.isOver(D.meta) && D.meta.pace !== "gv";
      const k = { " ": "step", ArrowRight: "step", PageDown: "step", Enter: "step", ArrowLeft: "back", PageUp: "back", g: "pick", a: "auto", p: "pause", m: "nhac", f: "fs", i: "em", n: "nhac1", t: u.$('[data-a="them"]') ? "them" : "themP", x: "suc", d: "ds", h: D && A.isOver(D.meta) ? "an" : "", Escape: hsX ? "dongT" : mo ? mo : D && A.isOver(D.meta) && (D.state || {}).rv != null ? "dong" : (D && (D.state || {}).pk && "goiX") || "" }[e.key.length === 1 ? e.key.toLowerCase() : e.key];
      if (nh && ["1", "2", "3"].includes(e.key)) return (the = ["xep", "cau", "theo"][e.key - 1]), ve();
      if (!k) return;
      e.preventDefault();
      thuc();
      // Bút trình chiếu bấm "tiếp" lúc cả lớp đang tự làm: không kết thúc trận, phải bấm nút Kết thúc
      if (k === "step" && D && D.meta && !A.isOver(D.meta) && D.meta.status === "run" && D.meta.pace !== "gv" && A.khu(D.meta) !== "san") return u.$("#nt") && lam("end");
      lam(k);
    });
    thuc(6000);
  }

  window.addEventListener("resize", () => (co1(), clearTimeout(co1.h), (co1.h = setTimeout(ve, 200))));
  (async function init() {
    datMau("phoden");
    co1();
    await S.ready;
    if (L360.isLocal) await S.auth.signInTeacher();
    if (!ma || !S.auth.user || S.auth.user.anonymous) return loi("Chưa đăng nhập giáo viên", "Mở màn chiếu từ trang điều khiển của 360° Arena, trên cùng trình duyệt.");
    H.open(ma, { onDraw: ve });
    H.mang((v) => {
      const e = co.mang || (co.mang = co.appendChild(u.html(`<div class="o-m" role="status"></div>`)));
      e.innerHTML = v ? "" : `<p>Mất mạng, đang nối lại. Bài các em đã gửi vẫn còn đủ.</p>`;
      if (v) u.toast("Đã nối lại mạng.", "ok", 2500);
    });
    gan();
    const son = A.every(() => {
      const s = JSON.stringify(D && [D.meta, D.state, D.p, D.ans, D.done, D.gr, D.pw, D.viol, D.back, D.san, u.entries(D.on).map(([k, x]) => [k, !!(x || {}).t]), u.entries(D.ctl).map(([k, x]) => [(x || {}).tm, (x || {}).x, (x || {}).lock])]);
      if (s !== sig) {
        sig = s;
        ve();
        if (D && D.meta) (chuyen(), goi(), nhip());
      }
      if (D && D.meta) H.work(H.rows());
    }, 260);
    S.onSlow(A.p(ma), (v) => {
      D = v;
      if (v) ((v.code = ma), (v.__n = ++nth), A.hyd(v), H.data(v), v.meta && bieuCam());
      son();
    });
    setInterval(nhip, 200);
    // Mỗi giây một lần: đồng hồ rời màn hình, tin "đang rời", nhân vật nhún
    setInterval(() => D && D.meta && chuyen(), 2000);
    setInterval(SK.nhun, 1500);
  })();
})();
