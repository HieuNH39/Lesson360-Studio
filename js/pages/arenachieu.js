/* 360° Arena – màn chiếu 16:9 (mở từ trang điều khiển, dùng tài khoản giáo viên trên cùng trình duyệt).
   Ba lớp: cảnh chủ đề phủ kín cửa sổ (L360.Canh) → Tò He của từng bạn đứng trong cảnh (js/core/sankhau.js) → giao diện khung 1600×900 co vừa cửa sổ.
   Mỗi màn là một đối tượng { ve(c), nhip(), huy() }; đổi màn thì dựng mới, còn trong một màn chỉ sửa phần vừa đổi nên chuyển động liền mạch.
   Thầy cô điều khiển ngay tại đây: phím cách hoặc bút trình chiếu để sang bước tiếp theo; thanh nút hiện khi rê chuột. */
(function () {
  const L360 = window.L360;
  const u = L360.u;
  const S = L360.store;
  const A = L360.Arena;
  const { SK, BG, Canh, AN, AHost: H } = L360;
  const app = u.$("#app"), goc = document.documentElement;
  goc.classList.add("cx-html");
  const ma = (u.qs("ma") || "").replace(/\D/g, "").slice(0, 6);
  const num = `${ma.slice(0, 3)} ${ma.slice(3)}`;
  const vn = BG.vn;
  let D = null, sig = "", nth = 0;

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

  /* ================= DÙNG CHUNG CHO CÁC MÀN ================= */
  let ten = {}, ten2 = {};
  const theoVao = (rows) => rows.slice().sort((a, b) => (a.p.at || 0) - (b.p.at || 0) || (a.uid < b.uid ? -1 : 1));
  const MAX = 60;
  // Quá 60 bạn: người mới đứng vào chỗ người vào sớm nhất, ai cũng được thấy mình
  const san = (rows) => {
    const l = theoVao(rows);
    if (l.length <= MAX) return l;
    const o = [];
    l.forEach((r, i) => (o[i % MAX] = r));
    return o;
  };
  const nv = (r, p, o = {}) => Object.assign({ id: r.uid, av: r.p.av || "~0", ten: ten[r.uid], ten2: ten2[r.uid] }, p, o);
  const dau = (r, co) => A.th(r.p.av, co, { khung: "dau" });
  const goiTen = (n) => String(n || "").replace(/ \(\d+\)$/, "").trim().split(/\s+/).pop();
  const tenKhu = (m) => A.tenKhu(m);
  const giayCau = (m) => A.limitOf({}, m.cfg);
  const thongTin = (m) => [`${m.n} câu`, A.khu(m) !== "tinh" && m.mode === "toc" && giayCau(m) ? `${giayCau(m)} giây mỗi câu` : "", Number((m.cfg || {}).total) && m.pace !== "gv" ? `${m.cfg.total} phút` : ""].filter(Boolean).join(" · ");
  const vong = (p, muc, cls = "") => `<div class="vg ${cls}"><svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="51"/><circle class="v" cx="60" cy="60" r="51" pathLength="100" style="stroke-dasharray:${Math.max(0, Math.min(100, p))} 100"/>${muc ? `<line x1="60" y1="2" x2="60" y2="18" transform="rotate(${muc * 3.6} 60 60)"/>` : ""}</svg><b>${Math.round(p)}<i>%</i></b></div>`;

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

  /* ================= PHÒNG CHỜ ================= */
  // Dải đất nhân vật đứng: hỏi cảnh (Canh.cho), bó trong phần đang nhìn thấy
  const matDat = (m) => {
    const v = SK.thay(), x0 = v.x0 + 34, x1 = v.x1 - 34;
    if (A.khu(m) === "san") { const y = ((L360.San && L360.San.datDat && L360.San.datDat(A.tro(m))) || { y: 0.92 }).y * 900; return { x0, x1, y0: y - 150, y1: y }; }
    const l = Canh.cho ? Canh.cho(A.cd(m), 44) : [{ x: 60, y: 690 }, { x: 1540, y: 846 }], xs = l.map((q) => q.x), ys = l.map((q) => q.y), y1 = Math.min(858, Math.max(...ys));
    return { x0: Math.max(x0, Math.min(...xs) - 110), x1: Math.min(x1, Math.max(...xs) + 110), y0: Math.min(y1 - 128, Math.min(...ys)), y1 };
  };
  const mCho = (e) => {
    let luat = [], li = 0, luc = 0;
    return {
      ve(c) {
        const { m, rows, cf } = c, N = rows.length, k = A.khu(m), t = Number(cf.team) ? A.teams(rows, m).sort((a, b) => a.i - b.i) : [];
        phu(0.12);
        luat = cf.paper ? ["Lấy thẻ đúng số của em.", "Xoay để chữ em chọn nằm trên cùng.", "Giơ thẳng thẻ, tay không che ô đen."] : k === "san" && L360.San && L360.San[A.tro(m)] ? L360.San[A.tro(m)].luat || [] : A.KHU[k].luat.slice();
        if (k === "nhip" && cf.tg === "khong") luat = ["Mỗi câu em trả lời một lần, biết ngay đúng hay sai.", "Không tính nhanh chậm, em cứ đọc kĩ.", "Làm xong em xem lại được từng câu."];
        if (k === "tinh") luat.push(`Mục tiêu: cả lớp vững ${cf.goal || 80}% số câu.`);
        const link = A.link(ma), quet = new URL(`arena.html#/quet/${ma}`, location.href.split("#")[0]).href, s = H.nextStep() || {};
        thay(e, `<section class="cho-p"><header><b>${u.esc(tenKhu(m))}</b><span>${u.esc(m.title)}</span><em>${thongTin(m)}</em></header><div class="cho-g"><div class="cho-1">${cf.paper ? `<p>Dùng thẻ giấy</p><b class="the">Giơ thẻ, thầy cô quét bằng điện thoại</b>` : `<p>Mở trang <b>${A.diaChi()}</b> rồi nhập mã</p><b class="so" title="Bấm để chép mã" data-a="cm">${num}</b>`}</div><div class="cho-3">${u.qr(cf.paper ? quet : link, 8)}<p>${cf.paper ? "Thầy cô quét để mở máy ảnh" : "hoặc quét mã"}</p></div></div></section>
          ${t.length ? `<div class="cho-d">${t.map((x) => `<span style="--tm:${x.mau}">${x.icon}<b>${x.ten}</b><em>${x.n}</em></span>`).join("")}</div>` : ""}
          <div class="cho-b"><p class="cho-n ${N ? "" : "trong"}"><b data-n="${N}">${N}</b>${m.ls ? `<i>/${Object.keys(m.ls).length}</i>` : ""}<span>${cf.paper ? "thẻ trong lớp" : N ? "bạn đã vào" : "đang chờ các bạn"}</span></p><button class="nut lon" data-a="step" ${s.off ? "disabled" : ""}>Bắt đầu</button><p class="cho-l" id="luat"></p></div>`);
        const l = san(rows), cho = SK.dam(l.length, matDat(m));
        SK.set(l.map((r, i) => nv(r, cho[i])), { roi: true, ms: 620 });
        this.nhip(1);
      },
      nhip(ngay) {
        const p = u.$("#luat", e);
        if (!p || !luat.length || (!ngay && Date.now() - luc < 6500) || (ngay && p.textContent)) return;
        luc = Date.now();
        p.innerHTML = `<span>${u.esc(luat[li++ % luat.length])}</span>`;
      },
      huy() {}
    };
  };

  /* ================= HỌC THEO NHỊP ĐỘ ================= */
  let the = "xep"; // xep | cau | theo
  const mNhip = (e, xepRieng) => {
    e.innerHTML = `<div class="nh-l"></div><div class="nh-b"></div>`;
    const lop = BG.lop(u.$(".nh-l", e)), b = u.$(".nh-b", e);
    let bang = null, cu = "";
    let keuT = 0;
    const LOAI = { xep: () => BG.xep(b, { rong: 1520, cao: 644, khiDan: () => keu("len"), khiDap: (r, it) => { if (Date.now() - keuT > 2600 && it && it.r === 1) ((keuT = Date.now()), keu("cong")); } }), cau: () => BG.cau(b), theo: () => BG.theo(b) };
    return {
      ve(c) {
        phu(0.6, 1);
        const k = xepRieng ? "xep" : the;
        if (k !== cu) {
          bang && bang.huy();
          b.className = "nh-b " + k;
          bang = LOAI[(cu = k)]();
        }
        lop.ve(c);
        bang.ve(c);
        SK.set([]);
      },
      nhip() { bang && bang.nhip && bang.nhip(); },
      huy() { bang && bang.huy(); }
    };
  };

  /* ================= TINH THÔNG ================= */
  const mTinh = (e) => {
    const cu = {};
    let an = innerWidth / innerHeight < 1.55; // màn 4:3 không đủ chỗ cho cả đường lên lẫn danh sách
    e.innerHTML = `<section class="ti-m"></section><aside class="ti-d"></aside>`;
    const mc = u.$(".ti-m", e), ds = u.$(".ti-d", e), tr = cn.appendChild(u.html(`<div class="ti-c"></div>`));
    const ben = () => { ds.hidden = an; goc.classList.toggle("co-ben", !an); if (coBen === an) ((coBen = !an), khungCanh()); };
    ben();
    return {
      ve(c) {
        const { m, rows } = c, id = A.cd(m), duong = Canh.duong(id), N = rows.length, L = A.climb(rows, m), p = Math.round(L.cls * 100), g = Math.round(L.goal * 100);
        phu(0.04);
        canh && canh.nhan && canh.nhan(L.cls);
        // Nhân vật nhỏ dần khi lớp đông; ai vừa đúng thì leo theo đúng đường, sai thì tụt nhẹ
        const l = san(rows), cao = l.length <= 12 ? 138 : l.length <= 22 ? 118 : l.length <= 32 ? 104 : 92, cho = SK.duong(l.map((r) => ({ id: r.uid, p: r.tinh.vt })), duong, cao, 1 / Math.max(1, m.n));
        SK.set(l.map((r) => {
          const q = cho[r.uid], a = cu[r.uid], v = r.tinh.vt, doi = a && Math.abs(a.v - v) > 1e-4, len = doi && v > a.v;
          cu[r.uid] = { v, trai: r.tinh.trai, dinh: r.tinh.dinh };
          const o = { x: q.x, y: q.y, k: q.k, ten1: l.length <= 10, cls: A.tinhTrang(r, m).k === "mat" ? "mat" : "", tt: r.tinh.dinh ? "vui" : "thuong", w: 130, co: 19 };
          if (doi) {
            const tu = a.v, toi = v;
            Object.assign(o, { di: (t) => { const z = duong.vt(tu + (toi - tu) * t); return { x: z.x, y: z.y, k: (z.k * cao) / SK.CAO, huong: z.huong }; }, ms: len ? Math.min(1900, 900 + Math.abs(toi - tu) * 2600) : 620, kieu: len ? "leo" : "tut" });
            setTimeout(() => {
              if (l.length > 10) SK.nhan(r.uid, ten[r.uid], !len ? "xuong" : r.tinh.dinh ? "dinh" : "len", r.tinh.dinh ? 7 : len ? 5 : 3);
              if (len && r.tinh.dinh && !a.dinh) (keu("dich"), SK.vui(r.uid, 3));
              else if (len && r.tinh.trai > a.trai) (keu("trai"), SK.vui(r.uid, 2));
            }, len ? 1000 : 120);
          }
          return nv(r, o);
        }), { ms: 600 });
        thay(tr, [1, 2, 3].map((i) => { const q = duong.vt(i / 4); return `<span style="left:${q.x}px;top:${q.y}px">${i * 25}%</span>`; }).join(""));
        const dinh = rows.filter((r) => r.tinh.dinh).length, sua = rows.reduce((s, r) => s + r.tinh.sua, 0);
        thay(mc, `${vong(p, g, L.ok ? "dat" : "")}<div><h2>Cả lớp đã vững</h2><p class="${L.ok ? "ok" : ""}">${L.ok ? "Đã đạt mục tiêu" : "Mục tiêu"} <b>${g}%</b></p><ul><li><b>${dinh}</b> bạn lên đỉnh</li><li><b>${sua}</b> câu sai đã sửa đúng</li></ul></div>`);
        // Danh sách gọn theo tên, không xếp hơn thua
        const xep = rows.slice().sort((a, b) => goiTen(a.show).localeCompare(goiTen(b.show), "vi") || a.show.localeCompare(b.show, "vi")), C = N > 14 ? 2 : 1, R = Math.max(8, Math.ceil(N / C));
        thay(ds, `<div class="ti-l ${R > 15 ? "dong" : ""}" data-cot="${C}" style="grid-template-rows:repeat(${R},${Math.min(58, 726 / R)}px)">${xep.map((r) => { const t = r.tinh; return `<div class="ti-r ${t.dinh ? "dinh" : t.ket != null ? "ket" : ""}" data-k="${r.uid}" data-hs="${r.uid}">${dau(r, 44)}<p><b>${u.esc(C === 1 ? r.show : ten[r.uid])}</b><span><i><u style="transform:scaleX(${t.p.toFixed(3)})"></u></i><em>${t.dinh ? "lên đỉnh" : t.ket != null ? `kẹt câu ${t.ket + 1}` : `${t.vung}/${t.tong}`}</em></span></p></div>`; }).join("")}</div>`);
      },
      an: () => ((an = !an), ben()),
      huy() { tr.remove(); goc.classList.remove("co-ben"); if (coBen) ((coBen = false), khungCanh()); }
    };
  };

  /* ================= THẦY CÔ DẪN TỪNG CÂU ================= */
  const chuOpt = (q, i) => A.clean(q.opts[i]);
  // rv: đang chữa bài sau trận, dạng "2/5"
  const mDan = (e) => {
    e.innerHTML = `<div class="da-t"></div><aside class="da-p"></aside>`;
    const t = u.$(".da-t", e), ph = u.$(".da-p", e);
    return {
      ve(c) {
        const { m, rows, cf } = c, i = c.i, rv = c.rv, st = c.st, q = A.norm((D.q || {})[i] || {}), K = (D.key || {})[i] || {}, mo = rv ? !anDa : (st.open || {})[i] === 2, N = rows.length;
        const B = A.byQuestion(D, rows)[i], pc = B.n ? Math.round((B.sum / B.n) * 100) : 0, gui = rows.filter((r) => r.items[i].v != null).length, chon = A.choice(q.type), dung = String(B.key).split(",");
        phu(0.52, 1);
        const than = q.type === "tf"
          ? `<div class="da-y">${q.opts.map((o, k) => { const d = B.key[k] === "1", tl = B.n ? Math.round(((d ? B.cnt[k] : B.n - B.cnt[k]) / B.n) * 100) : 0; return `<div class="${mo ? (d ? "d" : "s") : ""}" data-vua><b>${"abcdefgh"[k]}</b><p>${A.clean(o)}</p>${mo ? `<em>${d ? "Đúng" : "Sai"}<small>${tl}% trả lời đúng</small></em>` : ""}</div>`; }).join("")}</div>`
          : chon
          ? `<div class="da-o n${q.opts.length}">${q.opts.map((o, k) => { const d = mo && !B.ks && dung.includes(String(k)); return `<div class="o${k % 4} ${mo && !B.ks ? (d ? "d" : "mo") : ""}" data-vua><b>${d ? BG.IC.xong : u.letter(k)}</b><p>${chuOpt(q, k)}</p>${mo ? `<em>${B.cnt[k]}</em>` : ""}</div>`; }).join("")}</div>`
          : q.type === "maytu" ? (B.tl ? A.may(B.goc) : `<p class="da-m">Các bạn gõ câu trả lời trên máy của mình</p>`)
          : mo && q.type !== "essay" ? `<div class="da-k">${A.answers(q, { key: B.key, off: true })}</div>`
          : `<p class="da-m">${q.type === "essay" ? "Viết câu trả lời trên máy của em" : "Trả lời trên máy của em"}</p>`;
        thay(t, `<section class="da-q ${q.img ? "co-anh" : ""}"><p class="da-s">Câu ${i + 1}<i>/${m.n}</i>${rv ? `<span>Chữa bài ${rv}</span>` : ""}</p><div class="da-h" data-vua>${A.head(q, { open: !mo })}</div></section>${than}${mo && cf.exp !== false && A.plain(K.e) ? `<section class="da-g"><b>Giải thích</b><p>${A.clean(K.e)}</p></section>` : ""}`);
        vua(t, `${i}|${mo}|${rv || ""}`);
        const lim = A.limitOf(q, cf), co2 = chon && B.n ? Math.max(1, ...B.cnt) : 1, s = H.nextStep() || {};
        thay(ph, mo || rv
          ? `<div class="da-v">${B.ks ? `<p class="da-n"><b>${B.tl}</b> bạn trả lời</p>` : q.type === "essay" ? `<p class="da-n"><b>${B.tl}</b> bài viết</p>` : `${vong(pc, 0, pc >= 70 ? "tot" : pc < 50 ? "kem" : "")}<p>${B.ok}/${B.n} bạn đúng${q.type === "tf" ? " cả bốn ý" : ""}</p>`}</div>${chon ? `<div class="da-c">${B.cnt.map((n, k) => `<div class="${!B.ks && mo && dung.includes(String(k)) ? "d" : ""}"><em>${n}</em><i><u style="transform:scaleY(${(n / co2).toFixed(3)})"></u></i><b>${u.letter(k)}</b></div>`).join("")}</div>` : ""}${rv ? "" : `<p class="da-n nho"><b>${gui}/${N}</b> bạn đã gửi</p>`}`
          : `${lim ? `<div class="da-d" id="dh"><svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="52"/><circle class="v" cx="60" cy="60" r="52" pathLength="100"/></svg><b></b></div>` : ""}<p class="da-n"><b>${gui}<i>/${N}</i></b> ${cf.paper ? "thẻ đã quét" : "bạn đã gửi"}</p><div class="da-l" data-n="${N > 28 ? "nhieu" : ""}">${theoVao(rows).slice(0, 48).map((r) => `<span class="${r.items[i].v != null ? "co" : ""}" data-k="${r.uid}" title="${u.esc(r.show)}">${cf.paper ? Number(r.uid.slice(2)) : dau(r, 44)}</span>`).join("")}</div>`);
        SK.set([]);
        nutTo(rv ? { k: "step", ten: H.hard()[st.rv + 1] != null ? "Câu tiếp theo" : "Xong" } : s.k ? { k: "step", ten: s.ten } : null);
      },
      huy() {}
    };
  };

  /* ================= PHÒNG THI ================= */
  const mThi = (e) => ({
    ve(c) {
      const { m, rows } = c, nop = rows.filter((r) => r.fin).length, lam = rows.reduce((s, r) => s + r.done, 0), N = rows.length;
      phu(0);
      SK.set([]);
      const C = N <= 12 ? 2 : N <= 30 ? 3 : 4, R = Math.max(6, Math.ceil(N / C));
      thay(e, `<section class="th-t"><b id="tx" class="th-g"></b><p>${Number((m.cfg || {}).total) ? "thời gian còn lại" : ""}</p><p class="th-n"><b>${nop}/${N}</b> bạn đã nộp</p><p class="th-n"><b>${N ? Math.round((lam / (N * m.n)) * 100) : 0}%</b> số câu cả lớp đã làm</p></section><section class="th-l" style="grid-template-columns:repeat(${C},minmax(0,1fr));grid-template-rows:repeat(${R},minmax(0,1fr))">${rows.slice().sort((a, b) => goiTen(a.show).localeCompare(goiTen(b.show), "vi")).map((r) => { const t = A.tinhTrang(r, m); return `<div data-k="${r.uid}" data-hs="${r.uid}" data-tt="${t.k}"><b>${u.esc(ten[r.uid])}</b><i><u style="transform:scaleX(${(r.done / m.n).toFixed(3)})"></u></i><em>${r.fin ? BG.IC.xong : t.k === "roi" ? BG.IC.roi : t.k === "mat" ? BG.IC.mat : `${r.done}/${m.n}`}</em></div>`; }).join("")}</section>`);
    },
    huy() {}
  });

  /* ================= KẾT THÚC: BỤC VINH DANH ================= */
  let xemKet = false; // đang ở màn tổng kết
  const BUC = [[560, 436, 150], [262, 512, 138], [858, 552, 138]], DAY = 806; // [tâm x, mặt bục y, nửa rộng]; đáy chung
  const mBuc = (e, dien) => {
    const hen = [];
    let b = dien ? 0 : 4, c0 = null;
    const toi = (ms, x) => hen.push(setTimeout(() => ((b = x), c0 && ve(c0)), ms));
    if (dien) {
      if (AN && !calm()) AN.khuc("vinhdanh", { to: 0.8 });
      toi(900, 1);
      toi(2300, 2);
      toi(3900, 3);
      toi(5600, 4);
      hen.push(setTimeout(() => SK.phao(130, [0, 1, 2].map((i) => Canh.get(A.cd(D.meta)).mau[["nhan", "nhan2", "dungS"][i]]).concat("#FFF6E4")), 4000));
    }
    const ve = (c) => {
      c0 = c;
      const { m, rows } = c, co3 = rows.slice(0, 3), xong = b >= 3, aw = A.awards(rows, m).slice(0, 2), lop = A.caLop(rows, m);
      phu(0.34);
      thay(e, `<h1 class="bu-t">${xong && rows[0] ? `<b>${u.esc(ten[rows[0].uid])}</b> dẫn đầu cả lớp` : "Ai sẽ lên bục?"}</h1>
        <svg class="bu-s" viewBox="0 0 1120 900" aria-hidden="true">${[1, 2, 0].map((k) => { const [x, y, r] = BUC[k], n = 22; return `<g class="${b >= 3 - k ? "co" : ""}"><path class="b1" d="M${x - r} ${y}L${x - r + n} ${y - 26}H${x + r - n}L${x + r} ${y}Z"/><path class="b2" d="M${x - r} ${y}H${x + r}V${DAY}H${x - r}Z"/><path class="b3" d="M${x - r} ${y}H${x + r}v10H${x - r}Z"/><text x="${x}" y="${y + 96}" text-anchor="middle">${k + 1}</text></g>`; }).join("")}</svg>
        ${co3.map((r, k) => (b >= 3 - k ? `<p class="bu-n" style="left:${BUC[k][0]}px;top:${DAY - 22}px"><b>${u.esc(ten[r.uid])}</b><em>${vn(r.game)}</em></p>` : "")).join("")}
        <aside class="bu-p ${b >= 4 ? "co" : ""}">${rows.length > 3 ? `<ol>${rows.slice(3, 10).map((r, i) => `<li data-hs="${r.uid}"><b>${i + 4}</b>${dau(r, 46)}<span>${u.esc(ten[r.uid])}</span><em>${vn(r.game)}</em></li>`).join("")}</ol>` : ""}${aw.map((x) => `<p class="bu-a">${dau(x.r, 52)}<span><b>${x.ten}</b><i>${u.esc(ten[x.r.uid])}, ${x.tx}</i></span></p>`).join("")}<p class="bu-l">Cả lớp trả lời đúng <b>${lop.p == null ? 0 : lop.p}%</b></p></aside>`);
      const o = co3.map((r, k) => (b >= 3 - k ? nv(r, { x: BUC[k][0], y: BUC[k][1] - 10, k: [1.95, 1.62, 1.5][k], tt: k ? "vui" : "reo", ten1: false, z: 600 }) : null)).filter(Boolean);
      const kh = san(rows.filter((r) => !co3.includes(r))).slice(0, 30), p = SK.hang(kh.length, 60, 1060, 892, 92);
      SK.set(o.concat(kh.map((r, i) => nv(r, p[i], { ten1: false, tt: xong ? "vui" : "thuong", z: 700 + i }))), { ms: 700 });
      nutTo(b >= 4 ? { k: "step", ten: "Tổng kết" } : null);
    };
    return { ve, huy() { hen.forEach(clearTimeout); } };
  };

  /* ================= KẾT THÚC: CẢ LỚP LÊN ĐỈNH ================= */
  const mDinh = (e, dien) => {
    if (dien) (keu("dich"), AN && !calm() && AN.khuc("vinhdanh", { to: 0.8 }));
    let bung = 0;
    return {
      ve(c) {
        const { m, rows } = c, L = A.climb(rows, m), p = Math.round(L.cls * 100), g = Math.round(L.goal * 100), duong = Canh.duong(A.cd(m)), l = san(rows), dinh = rows.filter((r) => r.tinh.dinh), sua = rows.reduce((s, r) => s + r.tinh.sua, 0);
        phu(0.2);
        if (dien && L.ok && !bung++) SK.phao(150, ["nhan", "nhan2", "dungS"].map((k) => Canh.get(A.cd(m)).mau[k]).concat("#FFF6E4"));
        const cao = l.length <= 12 ? 138 : l.length <= 22 ? 118 : 104, cho = SK.duong(l.map((r) => ({ id: r.uid, p: r.tinh.vt })), duong, cao, 1 / Math.max(1, m.n));
        SK.set(l.map((r) => nv(r, cho[r.uid], { tt: r.tinh.dinh || L.ok ? "vui" : "thuong", ten1: l.length <= 10, w: 130, co: 19 })), { ms: 900 });
        const be = rows.slice().sort((a, b) => b.tinh.sua - a.tinh.sua).filter((r) => r.tinh.sua).slice(0, 3);
        thay(e, `<section class="di-b">${vong(p, g, L.ok ? "dat" : "")}<div><h1>${L.ok ? "Cả lớp đã chinh phục mục tiêu!" : `Cả lớp đã vững ${p}% số câu`}</h1><p>${L.ok ? `${p}% số câu đã vững, vượt mục tiêu ${g}%.` : `Còn ${Math.max(1, g - p)}% nữa là tới mục tiêu. Buổi sau mình leo tiếp nhé.`}</p></div></section>
          <section class="di-l"><p><b>${dinh.length}</b><span>bạn lên tới đỉnh</span></p>${dinh.length ? `<p class="di-t">${dinh.slice(0, 16).map((r) => u.esc(ten[r.uid])).join(", ")}${dinh.length > 16 ? ` và ${dinh.length - 16} bạn` : ""}</p>` : ""}<p><b>${sua}</b><span>câu sai đã sửa đúng</span></p>${be.length ? `<div><h2>Bền bỉ nhất</h2>${be.map((r) => `<p class="bu-a" data-hs="${r.uid}">${dau(r, 50)}<span><b>${u.esc(ten[r.uid])}</b><i>sửa đúng ${r.tinh.sua} câu</i></span></p>`).join("")}</div>` : ""}</section>`);
        nutTo({ k: "step", ten: "Tổng kết" });
      },
      huy() {}
    };
  };

  /* ================= TỔNG KẾT ================= */
  let tkT = "day", anDa = false, giaoMo = false, tatCa = false;
  const YEU = 0.6; // dưới 60 % là cần dạy lại
  const muc = (p) => (p == null ? "" : p >= 70 ? "tot" : p >= 50 ? "vua" : "kem");
  const mTong = (e) => ({
    ve(c) {
      const { m, rows } = c, khu = A.khu(m), qs = A.byQuestion(D, rows), pq = (x) => (x.n ? Math.round((x.sum / x.n) * 100) : null), nn = qs.reduce((s, x) => s + x.n, 0), S1 = qs.reduce((s, x) => s + x.sum, 0), S2 = qs.reduce((s, x) => s + (x.sum2 || x.sum), 0), va = A.va(m);
      const a1 = nn ? Math.round((S1 / nn) * 100) : 0, a2 = nn ? Math.round((S2 / nn) * 100) : 0, hd = H.hard(), kin = m.mode === "thi" || cfg().lb === false;
      const cham = qs.filter((x) => x.q.type !== "essay" && !x.ks && x.n).sort((a, b) => a.sum / a.n - b.sum / b.n || a.i - b.i), lai = cham.filter((x) => x.sum / x.n < YEU), khen = a2 >= 85 ? "Cả lớp nắm rất chắc bài này." : a2 >= 65 ? "Lớp làm tốt, chữa thêm vài câu là trọn vẹn." : a2 >= 40 ? "Lớp đã có phần cơ bản, nên dạy lại các câu bên dưới." : "Bài này còn khó với lớp, nên ôn lại từng phần.";
      phu(0.62, 1);
      SK.set([]);
      const dong = (x) => `<button data-a="cau" data-i="${x.i}" class="${muc(pq(x))}"><b>${x.i + 1}</b><span>${u.esc(A.plain(x.q.q)) || "Câu có hình"}</span><em>${pq(x)}%</em></button>`, them = cham.length > lai.length ? `<button class="tk-m" data-a="tatCa">${tatCa ? "Chỉ hiện câu cần dạy lại" : `Xem cả ${cham.length} câu`}</button>` : "";
      const day = () => `${tatCa || lai.length ? `<div class="tk-l ${tatCa && cham.length > 8 ? "day" : ""}">${(tatCa ? cham : lai).slice(0, 40).map(dong).join("")}</div>` : `<div class="tk-0"><b>Không câu nào dưới 60%</b><p>Lớp nắm khá đều, thầy cô có thể sang bài mới.</p></div>`}${them}`;
      const oq = (x) => (x.v == null ? "" : x.r === 1 ? "d" : x.r > 0 ? "m" : x.r === 0 ? "s" : "c");
      const mt = () => `<div class="tk-x"><table style="--n:${m.n}"><thead><tr><th></th>${qs.map((x) => `<th class="${muc(pq(x))}"><button data-a="cau" data-i="${x.i}" ${hd.includes(x.i) ? "" : "disabled"}>${x.i + 1}</button></th>`).join("")}<th>Đúng</th></tr></thead><tbody>${rows.slice().sort((a, b) => goiTen(a.show).localeCompare(goiTen(b.show), "vi")).map((r) => `<tr data-hs="${r.uid}"><td>${u.esc(ten[r.uid])}</td>${(r.first || r).items.map((x, i) => `<td><i class="${oq(x)}${va && oq(x) === "s" && r.items[i].r === 1 ? " sua" : ""}"></i></td>`).join("")}<td>${A.phanTram(r)}%</td></tr>`).join("")}</tbody></table></div>`;
      thay(e, `<section class="tk-a"><div class="tk-v">${vong(khu === "tinh" ? Math.round(A.climb(rows, m).cls * 100) : a2, 0, muc(a2))}<div><h1>${khu === "tinh" ? "Cả lớp đã vững" : "Cả lớp trả lời đúng"}</h1><p>${khen}</p></div></div>
          <div class="tk-s"><p><b>${rows.length}</b>bạn tham gia</p><p><b>${rows.filter((r) => r.fin || r.done >= m.n).length}</b>bạn làm hết bài</p>${va ? `<p><b>${a1}%</b>đúng ngay lần đầu</p>` : `<p><b>${nn ? (qs.reduce((s, x) => s + x.ms, 0) / nn / 1000).toFixed(0) : 0}</b>giây mỗi câu</p>`}</div>
          <div class="tk-n"><button class="nut" data-a="giao" aria-expanded="${giaoMo}">${lai.length ? "Giao luyện lại câu sai" : "Giao về nhà"}</button><button class="nut phu" data-a="tai">Tải báo cáo</button>${m.set ? `<button class="nut phu" data-a="lai">Chơi lại</button>` : ""}</div>${giaoMo ? `<div class="tk-g">${lai.length ? `<button data-a="giaoS"><b>${lai.length} câu lớp còn sai nhiều</b><span>Làm lại tới khi đúng hết</span></button>` : ""}${m.set ? `<button data-a="giaoC"><b>Cả bộ ${m.n} câu</b><span>Giao về nhà, có hạn nộp</span></button>` : ""}</div>` : ""}</section>
        <section class="tk-b"><nav role="tablist"><button role="tab" data-a="tkt" data-i="day" aria-selected="${tkT === "day" || kin}">Cần dạy lại${lai.length ? ` <i>${lai.length}</i>` : ""}</button>${kin ? "" : `<button role="tab" data-a="tkt" data-i="bang" aria-selected="${tkT === "bang"}">Từng bạn, từng câu</button>`}</nav>${tkT === "bang" && !kin ? mt() : day()}<p class="tk-h">${tkT === "bang" && !kin ? "Bấm số câu để chữa trên màn hình" : lai.length ? "Bấm một câu để chữa trên màn hình" : ""}</p></section>`);
      nutTo({ k: "thoat", ten: "Thoát", phu: 1 });
    },
    huy() {}
  });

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
    const m = D.meta, rows = H.rows(), st = D.state || {}, cf = m.cfg || {}, i = st.i || 0, khu = A.khu(m), het = A.isOver(m), c = { D, m, rows, st, cf, khu, i };
    goc.classList.toggle("yen", calm());
    SK.mount(cn, { calm: calm() });
    const choi = khu === "san" && !(het && xemKet);
    if (choi) datMau("phoden");
    else datCanh(A.cd(m));
    datTro(choi ? A.tro(m) : "");
    ten = BG.ten(rows);
    ten2 = BG.goi(rows);
    nhac();
    if (!het) (xemKet = false), m.status !== "wait" && (tung = true);
    else tin.xoa();
    ck.dataset.man = khu;
    let x;
    if (m.status === "wait") x = vao("cho", mCho);
    else if (choi) x = vao("san", mSan);
    else if (het) {
      const l = st.rv != null ? H.hard() : [];
      if (l[st.rv] != null) ((x = vao("dan:rv", mDan)), (c.i = l[st.rv]), (c.rv = `${st.rv + 1}/${l.length}`), (xemKet = true));
      else if (!rows.length) return dauVe(c), loi("Phiên đã kết thúc", "Chưa có bạn nào tham gia.");
      else if (xemKet || m.mode === "thi" || cf.lb === false) ((x = vao("tk", mTong)), (xemKet = true));
      else x = khu === "tinh" ? vao("dinh", (e) => mDinh(e, tung)) : vao("buc", (e) => mBuc(e, tung && !SK.yen()));
    } else if (m.mode === "thi") x = vao("thi", mThi);
    else if (m.pace === "gv") x = st.bd === i ? vao("xep", (e) => mNhip(e, true)) : vao("dan", mDan);
    else if (!rows.length) return dauVe(c), loi("Phòng đang mở", `Chờ các bạn vào bằng mã ${num}.`);
    else if (khu === "tinh") x = vao("tinh", mTinh);
    else x = vao("nhip", (e) => mNhip(e));
    dauVe(c);
    x.ve(c);
    if (m.pace === "gv" && st.bd === i && !het && khu !== "san") nutTo({ k: "step", ten: (H.nextStep() || {}).ten });
    if (!het && m.status === "run" && m.pace !== "gv" && khu !== "san" && rows.length && rows.every((r) => r.fin)) nutTo({ k: "end", ten: khu === "tinh" ? "Cả lớp đã lên đỉnh" : m.mode === "thi" ? "Cả lớp đã nộp bài" : "Cả lớp đã xong, trao giải" });
    co1.nghi = m.status === "pause";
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
    const m = D.meta, rows = H.rows(), khu = A.khu(m), cho = m.status === "wait", het = A.isOver(m), t = A.tinhTrang(r, m), v = BG.roi(r, m), lam = r.items.filter((x) => x.v != null), T = r.tinh;
    const o = (n, d, k = "") => `<div class="${k}"><b>${n}</b><span>${d}</span></div>`;
    const TT = { xong: "Đã xong", roi: `Đang rời màn hình ${BG.giay(t.lau)}`, mat: "Mất kết nối", lam: cho ? "Đang ở phòng chờ" : "Đang làm bài" };
    thay(ct, `<div class="hs" data-k="${r.uid}" role="dialog" aria-label="${u.esc(r.show)}"><button class="hs-x" data-a="dongT" aria-label="Đóng">✕</button><div class="hs-a">${A.th(r.p.av, 260, { khung: "than", tt: "vui" })}</div><div class="hs-b"><h1>${u.esc(r.show)}</h1><p class="hs-t" data-tt="${t.k}">${TT[t.k]}${v.lan ? ` · rời màn hình ${v.lan} lần, ${BG.giay(v.tong)}` : ""}</p>${cho ? "" : `<div class="hs-s">${T ? o(`${T.vung}<i>/${T.tong}</i>`, "câu đã vững") + o(T.sua, "câu sửa đúng", "d") + o(T.con.length, "còn phải sửa", T.con.length ? "s" : "") : (khu === "nhip" && m.mode === "toc" ? o(vn(r.game), `điểm, hạng ${rows.indexOf(r) + 1}`) : "") + o(r.ok, "câu đúng", "d") + o(r.wrong, "câu sai", "s") + o(m.n - lam.length, "chưa làm")}</div><div class="hs-d">${r.items.map((q, k) => `<i class="${q.v == null ? "" : q.r === 1 ? "d" : q.r > 0 ? "m" : q.r === 0 ? "s" : "c"}">${k + 1}</i>`).join("")}</div>`}<div class="hs-n">${m.mode === "toc" && !cho && !het ? `<button class="nut nho" data-a="goiHs">Mời trả lời</button>` : ""}${!het && !cfg().paper ? `${cho || r.fin ? "" : `<button class="nut nho phu" data-a="nhacHs">Nhắc</button>`}<button class="nut nho phu" data-a="khoaHs">${r.ctl.lock ? "Mở khoá" : "Khoá bài"}</button>${A.limitOf({}, cfg()) && m.mode === "toc" ? `<button class="nut nho phu" data-a="gioHs">${(Number(r.ctl.x) || 1) > 1 ? "Thôi thời gian riêng" : "Thêm nửa thời gian"}</button>` : ""}<button class="nut nho phu" data-a="moiHs">Mời ra</button>` : ""}</div></div></div>`);
  }
  const moThe = (id) => ((hsX = id), veThe());

  /* ================= TỪNG TÍCH TẮC ================= */
  let demCu = -1, dhL = -1;
  function nhip() {
    if (!D || !D.meta) return;
    const m = D.meta, st = D.state || {}, i = st.i || 0, now = S.now(), het = A.isOver(m);
    man && man.nhip && man.nhip();
    // Đồng hồ của câu (thầy cô dẫn)
    const d = u.$("#dh");
    if (d) {
      const lim0 = A.limitOf((D.q || {})[i] || {}, m.cfg), lim = lim0 + (Number((st.more || {})[i]) || 0), con = Math.min(lim, Math.max(0, lim - (now - ((st.at || {})[i] || now)) / 1000)), s = String(Math.ceil(con));
      const b = d.lastElementChild;
      if (b.textContent !== s) b.textContent = s;
      u.$(".v", d).style.strokeDasharray = `${(con / (lim || 1)) * 100} 100`;
      d.classList.toggle("gap", con <= 5);
      if (con <= 5 && Math.ceil(con) !== dhL && m.status === "run") ((dhL = Math.ceil(con)), con > 0 ? keu("dem") : keu("het"));
    }
    const x = u.$("#tx");
    if (x && Number((m.cfg || {}).total) && st.t0) {
      const l = Math.max(0, m.cfg.total * 60 + (Number(st.moreAll) || 0) - (now - Math.max(st.t0, st.go || 0)) / 1000), t = `${Math.floor(l / 60)}:${u.pad(Math.floor(l % 60))}`;
      if (x.textContent !== t) x.textContent = t;
      x.parentNode.classList.toggle("gap", l <= 60);
    } else if (x && x.className === "th-g" && x.textContent !== "") x.textContent = "";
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
    const con = m.status === "run" && st.go && !het ? Math.ceil((st.go - now) / 1000) : 0;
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
    const mat = (r, cuoi) => (e.innerHTML = `<div class="goi ${cuoi ? "xong" : ""}" data-a="goiX"><p>${cuoi ? "Mời bạn" : "Ai sẽ trả lời?"}</p>${A.th(r.p.av, cuoi ? 300 : 230, { khung: "than", tt: cuoi ? "reo" : "nghi" })}<h1>${u.esc(cuoi ? r.show : ten[r.uid])}</h1></div>`);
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
    tkt: (b) => ((tkT = b.dataset.i), ve()),
    tatCa: () => ((tatCa = !tatCa), ve()),
    giao: () => ((giaoMo = !giaoMo), ve()),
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
