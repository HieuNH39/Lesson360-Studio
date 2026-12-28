/* 360° Arena – phần VẼ của màn chiếu: mỗi màn là một hàm Man.<tên>(e, K) → { ve(V), nhip()?, huy()? }.
     e: khung trống 1600×900 · V: dữ liệu đã tính (js/core/arenanhin.js) · K: đồ nghề do js/pages/arenachieu.js đưa vào
     K = { ma, num, D(), phu(x, ria), nutTo(o), keu(ten), khuc(ten), canh(), khungCanh(), coBen(on), cn, thay(el, h), vua(el, khoa), calm(), keCan(), xemKet… }
   Màn: cho (phòng chờ), nhip, tinh, dan (thầy cô dẫn và chữa bài), thi, buc (vinh danh), dinh (cả lớp lên đỉnh), tong (tổng kết).
   Thay áo màn nào chỉ viết lại hàm của màn đó; con số lấy sẵn trong V, không tính lại ở đây. */
(function () {
  const L360 = window.L360;
  const u = L360.u;
  const A = L360.Arena;
  const { SK, BG, Canh, AHost: H } = L360;
  const Man = (L360.Man = {});
  const vn = BG.vn, esc = u.esc;
  const MAX = 60;
  // Quá 60 bạn: người mới đứng vào chỗ người vào sớm nhất, ai cũng được thấy mình
  const san = (l) => {
    if (l.length <= MAX) return l;
    const o = [];
    l.forEach((b, i) => (o[i % MAX] = b));
    return o;
  };
  const nv = (b, p, o = {}) => Object.assign({ id: b.uid, av: b.av, ten: b.ten, ten2: b.goi }, p, o);
  const dau = (b, co) => A.th(b.av, co, { khung: "dau" });
  const giayCau = (V, D) => (V.khu !== "tinh" && !V.thi ? A.limitOf({}, D.meta.cfg) : 0);
  const vong = (Man.vong = (p, muc, cls = "") => `<div class="vg ${cls}"><svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="51"/><circle class="v" cx="60" cy="60" r="51" pathLength="100" style="stroke-dasharray:${Math.max(0, Math.min(100, p))} 100"/>${muc ? `<line x1="60" y1="2" x2="60" y2="18" transform="rotate(${muc * 3.6} 60 60)"/>` : ""}</svg><b>${Math.round(p)}<i>%</i></b></div>`);
  const mauPhao = (V) => ["nhan", "nhan2", "dungS"].map((k) => Canh.get(V.cd).mau[k]).concat("#FFF6E4");

  /* ================= PHÒNG CHỜ ================= */
  // Dải đất nhân vật đứng: hỏi cảnh (Canh.cho), bó trong phần đang nhìn thấy
  const matDat = (V, tro) => {
    const v = SK.thay(), x0 = v.x0 + 34, x1 = v.x1 - 34;
    if (V.khu === "san") { const y = ((L360.San && L360.San.datDat && L360.San.datDat(tro)) || { y: 0.92 }).y * 900; return { x0, x1, y0: y - 150, y1: y }; }
    const l = Canh.cho ? Canh.cho(V.cd, 44) : [{ x: 60, y: 690 }, { x: 1540, y: 846 }], xs = l.map((q) => q.x), ys = l.map((q) => q.y), y1 = Math.min(858, Math.max(...ys));
    return { x0: Math.max(x0, Math.min(...xs) - 110), x1: Math.min(x1, Math.max(...xs) + 110), y0: Math.min(y1 - 128, Math.min(...ys)), y1 };
  };
  Man.cho = (e, K) => {
    let luat = [], li = 0, luc = 0;
    return {
      ve(V) {
        const D = K.D(), m = D.meta, cf = m.cfg || {}, k = V.khu, n = V.ban.length, tro = A.tro(m), t = Number(cf.team) ? A.teams(H.rows(), m).sort((a, b) => a.i - b.i) : [], gc = giayCau(V, D);
        K.phu(0.12);
        luat = cf.paper ? ["Lấy thẻ đúng số của em.", "Xoay để chữ em chọn nằm trên cùng.", "Giơ thẳng thẻ, tay không che ô đen."] : k === "san" && L360.San ? (L360.San[tro] || L360.San.get(tro) || {}).luat || [] : A.KHU[k].luat.slice();
        if (k === "nhip" && cf.tg === "khong") luat = ["Mỗi câu em trả lời một lần, biết ngay đúng hay sai.", "Không tính nhanh chậm, em cứ đọc kĩ.", "Làm xong em xem lại được từng câu."];
        if (k === "tinh") luat.push(`Mục tiêu: cả lớp vững ${cf.goal || 80}% số câu.`);
        const quet = new URL(`arena.html#/quet/${K.ma}`, location.href.split("#")[0]).href, s = H.nextStep() || {}, tin = [`${V.n} câu`, gc ? `${gc} giây mỗi câu` : "", Number(cf.total) && !V.gv ? `${cf.total} phút` : ""].filter(Boolean).join(" · ");
        K.thay(e, `<section class="cho-p"><header><b>${esc(A.tenKhu(m))}</b><span>${esc(V.ten)}</span><em>${tin}</em></header><div class="cho-g"><div class="cho-1">${cf.paper ? `<p>Dùng thẻ giấy</p><b class="the">Giơ thẻ, thầy cô quét bằng điện thoại</b>` : `<p>Mở trang <b>${A.diaChi()}</b> rồi nhập mã</p><b class="so" title="Bấm để chép mã" data-a="cm">${K.num}</b>`}</div><div class="cho-3">${u.qr(cf.paper ? quet : A.link(K.ma), 8)}<p>${cf.paper ? "Thầy cô quét để mở máy ảnh" : "hoặc quét mã"}</p></div></div></section>
          ${t.length ? `<div class="cho-d">${t.map((x) => `<span style="--tm:${x.mau}">${x.icon}<b>${x.ten}</b><em>${x.n}</em></span>`).join("")}</div>` : ""}
          <div class="cho-b"><p class="cho-n ${n ? "" : "trong"}"><b data-n="${n}">${n}</b>${V.si ? `<i>/${V.si}</i>` : ""}<span>${cf.paper ? "thẻ trong lớp" : n ? "bạn đã vào" : "đang chờ các bạn"}</span></p><button class="nut lon" data-a="step" ${s.off ? "disabled" : ""}>Bắt đầu</button><p class="cho-l" id="luat"></p></div>`);
        const l = san(V.theoVao), cho = SK.dam(l.length, matDat(V, tro));
        SK.set(l.map((b, i) => nv(b, cho[i])), { roi: true, ms: 620 });
        this.nhip(1);
      },
      nhip(ngay) {
        const p = u.$("#luat", e);
        if (!p || !luat.length || (!ngay && Date.now() - luc < 6500) || (ngay && p.textContent)) return;
        luc = Date.now();
        p.innerHTML = `<span>${esc(luat[li++ % luat.length])}</span>`;
      }
    };
  };

  /* ================= HỌC THEO NHỊP ĐỘ ================= */
  // K.the(): 'xep' | 'cau' | 'theo'; xepRieng: chỉ bảng xếp hạng (giữa hai câu khi thầy cô dẫn)
  Man.nhip = (e, K, xepRieng) => {
    e.innerHTML = `<div class="nh-l"></div><div class="nh-b"></div>`;
    const lop = BG.lop(u.$(".nh-l", e)), b = u.$(".nh-b", e);
    let bang = null, cu = "", keuT = 0;
    const LOAI = { xep: () => BG.xep(b, { rong: 1520, cao: 644, khiDan: () => K.keu("len"), khiDap: (x, dung) => { if (Date.now() - keuT > 2600 && dung) ((keuT = Date.now()), K.keu("cong")); } }), cau: () => BG.cau(b), theo: () => BG.theo(b) };
    return {
      ve(V) {
        K.phu(0.6, 1);
        const k = xepRieng ? "xep" : K.the();
        if (k !== cu) {
          bang && bang.huy();
          b.className = "nh-b " + k;
          bang = LOAI[(cu = k)]();
        }
        lop.ve(V);
        bang.ve(V);
        SK.set([]);
      },
      nhip() { bang && bang.nhip && bang.nhip(); },
      huy() { bang && bang.huy(); }
    };
  };

  /* ================= TINH THÔNG ================= */
  const dungCho = (V, l, cao) => SK.duong(l.map((b) => ({ id: b.uid, p: b.tinh.vt })), Canh.duong(V.cd), cao, 1 / Math.max(1, V.n));
  const caoNv = (n) => (n <= 12 ? 138 : n <= 22 ? 118 : n <= 32 ? 104 : 92);
  Man.tinh = (e, K) => {
    const cu = {};
    let an = innerWidth / innerHeight < 1.55; // màn 4:3 không đủ chỗ cho cả đường lên lẫn danh sách
    e.innerHTML = `<section class="ti-m"></section><aside class="ti-d"></aside>`;
    const mc = u.$(".ti-m", e), ds = u.$(".ti-d", e), tr = K.cn.appendChild(u.html(`<div class="ti-c"></div>`));
    const ben = () => { ds.hidden = an; K.coBen(!an); };
    ben();
    return {
      ve(V) {
        const duong = Canh.duong(V.cd), T = V.tinh, l = san(V.theoVao), cao = caoNv(l.length), cho = dungCho(V, l, cao), canh = K.canh();
        K.phu(0.04);
        canh && canh.nhan && canh.nhan(T.p / 100);
        // Nhân vật nhỏ dần khi lớp đông; ai vừa đúng thì leo theo đúng đường, sai thì tụt nhẹ
        SK.set(l.map((b) => {
          const q = cho[b.uid], a = cu[b.uid], t = b.tinh, v = t.vt, doi = a && Math.abs(a.v - v) > 1e-4, len = doi && v > a.v;
          cu[b.uid] = { v, trai: t.trai, dinh: t.dinh };
          const o = { x: q.x, y: q.y, k: q.k, ten1: l.length <= 10, cls: b.tt === "mat" ? "mat" : "", tt: t.dinh ? "vui" : "thuong", w: 130, co: 19 };
          if (doi) {
            const tu = a.v;
            Object.assign(o, { di: (x) => { const z = duong.vt(tu + (v - tu) * x); return { x: z.x, y: z.y, k: (z.k * cao) / SK.CAO, huong: z.huong }; }, ms: len ? Math.min(1900, 900 + Math.abs(v - tu) * 2600) : 620, kieu: len ? "leo" : "tut" });
            setTimeout(() => {
              if (l.length > 10) SK.nhan(b.uid, b.ten, !len ? "xuong" : t.dinh ? "dinh" : "len", t.dinh ? 7 : len ? 5 : 3);
              if (len && t.dinh && !a.dinh) (K.keu("dich"), SK.vui(b.uid, 3));
              else if (len && t.trai > a.trai) (K.keu("trai"), SK.vui(b.uid, 2));
            }, len ? 1000 : 120);
          }
          return nv(b, o);
        }), { ms: 600 });
        K.thay(tr, [1, 2, 3].map((i) => { const q = duong.vt(i / 4); return `<span style="left:${q.x}px;top:${q.y}px">${i * 25}%</span>`; }).join(""));
        K.thay(mc, `${vong(T.p, T.muc, T.dat ? "dat" : "")}<div><h2>Cả lớp đã vững</h2><p class="${T.dat ? "ok" : ""}">${T.dat ? "Đã đạt mục tiêu" : "Mục tiêu"} <b>${T.muc}%</b></p><ul><li><b>${T.dinh}</b> bạn lên đỉnh</li><li><b>${T.sua}</b> câu sai đã sửa đúng</li></ul></div>`);
        // Danh sách gọn theo tên, không xếp hơn thua
        const n = V.ban.length, C = n > 14 ? 2 : 1, R = Math.max(8, Math.ceil(n / C));
        K.thay(ds, `<div class="ti-l ${R > 15 ? "dong" : ""}" data-cot="${C}" style="grid-template-rows:repeat(${R},${Math.min(58, 726 / R)}px)">${V.theoTen.map((b) => { const t = b.tinh; return `<div class="ti-r ${t.dinh ? "dinh" : t.ket != null ? "ket" : ""}" data-k="${b.uid}" data-hs="${b.uid}">${dau(b, 44)}<p><b>${esc(C === 1 ? b.du : b.ten)}</b><span><i><u style="transform:scaleX(${t.p.toFixed(3)})"></u></i><em>${t.dinh ? "lên đỉnh" : t.ket != null ? `kẹt câu ${t.ket + 1}` : `${t.vung}/${t.tong}`}</em></span></p></div>`; }).join("")}</div>`);
      },
      an: () => ((an = !an), ben()),
      huy() { tr.remove(); K.coBen(false); }
    };
  };

  /* ================= THẦY CÔ DẪN TỪNG CÂU, CHỮA BÀI ================= */
  // V.i: câu đang hỏi. Chữa bài sau trận: K.chua() → { i, chu: "2/5", an: đang giấu đáp án, cuoi } hoặc null
  Man.dan = (e, K) => {
    e.innerHTML = `<div class="da-t"></div><aside class="da-p"></aside>`;
    const t = u.$(".da-t", e), ph = u.$(".da-p", e);
    return {
      ve(V) {
        const D = K.D(), m = D.meta, cf = m.cfg || {}, st = D.state || {}, rv = K.chua(), i = rv ? rv.i : V.i, q = A.norm((D.q || {})[i] || {}), KE = (D.key || {})[i] || {}, mo = rv ? !rv.an : (st.open || {})[i] === 2, n = V.ban.length;
        const cc = V.cau[i], B = cc.c, pc = cc.p || 0, gui = V.ban.filter((b) => b.r.items[i].v != null).length, chon = A.choice(q.type), dung = String(B.key).split(",");
        K.phu(0.52, 1);
        const than = q.type === "tf"
          ? `<div class="da-y">${q.opts.map((o, k) => { const d = B.key[k] === "1", tl = B.n ? Math.round(((d ? B.cnt[k] : B.n - B.cnt[k]) / B.n) * 100) : 0; return `<div class="${mo ? (d ? "d" : "s") : ""}" data-vua><b>${"abcdefgh"[k]}</b><p>${A.clean(o)}</p>${mo ? `<em>${d ? "Đúng" : "Sai"}<small>${tl}% trả lời đúng</small></em>` : ""}</div>`; }).join("")}</div>`
          : chon
          ? `<div class="da-o n${q.opts.length}">${q.opts.map((o, k) => { const d = mo && !B.ks && dung.includes(String(k)); return `<div class="o${k % 4} ${mo && !B.ks ? (d ? "d" : "mo") : ""}" data-vua><b>${d ? BG.IC.xong : u.letter(k)}</b><p>${A.clean(o)}</p>${mo ? `<em>${B.cnt[k]}</em>` : ""}</div>`; }).join("")}</div>`
          : q.type === "maytu" ? (B.tl ? A.may(B.goc) : `<p class="da-m">Các bạn gõ câu trả lời trên máy của mình</p>`)
          : mo && q.type !== "essay" ? `<div class="da-k">${A.answers(q, { key: B.key, off: true })}</div>`
          : `<p class="da-m">${q.type === "essay" ? "Viết câu trả lời trên máy của em" : "Trả lời trên máy của em"}</p>`;
        K.thay(t, `<section class="da-q ${q.img ? "co-anh" : ""}"><p class="da-s">Câu ${i + 1}<i>/${V.n}</i>${rv ? `<span>Chữa bài ${rv.chu}</span>` : ""}</p><div class="da-h" data-vua>${A.head(q, { open: !mo })}</div></section>${than}${mo && cf.exp !== false && A.plain(KE.e) ? `<section class="da-g"><b>Giải thích</b><p>${A.clean(KE.e)}</p></section>` : ""}`);
        K.vua(t, `${i}|${mo}|${rv ? rv.chu : ""}`);
        const lim = A.limitOf(q, cf), cao = chon && B.n ? Math.max(1, ...B.cnt) : 1, s = H.nextStep() || {};
        K.thay(ph, mo || rv
          ? `<div class="da-v">${B.ks ? `<p class="da-n"><b>${B.tl}</b> bạn trả lời</p>` : q.type === "essay" ? `<p class="da-n"><b>${B.tl}</b> bài viết</p>` : `${vong(pc, 0, pc >= 70 ? "tot" : pc < 50 ? "kem" : "")}<p>${B.ok}/${B.n} bạn đúng${q.type === "tf" ? " cả bốn ý" : ""}</p>`}</div>${chon ? `<div class="da-c">${B.cnt.map((x, k) => `<div class="${!B.ks && mo && dung.includes(String(k)) ? "d" : ""}"><em>${x}</em><i><u style="transform:scaleY(${(x / cao).toFixed(3)})"></u></i><b>${u.letter(k)}</b></div>`).join("")}</div>` : ""}${rv ? "" : `<p class="da-n nho"><b>${gui}/${n}</b> bạn đã gửi</p>`}`
          : `${lim ? `<div class="da-d" id="dh"><svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="52"/><circle class="v" cx="60" cy="60" r="52" pathLength="100"/></svg><b></b></div>` : ""}<p class="da-n"><b>${gui}<i>/${n}</i></b> ${cf.paper ? "thẻ đã quét" : "bạn đã gửi"}</p><div class="da-l" data-n="${n > 28 ? "nhieu" : ""}">${V.theoVao.slice(0, 48).map((b) => `<span class="${b.r.items[i].v != null ? "co" : ""}" data-k="${b.uid}" title="${esc(b.du)}">${cf.paper ? Number(b.uid.slice(2)) : dau(b, 44)}</span>`).join("")}</div>`);
        SK.set([]);
        K.nutTo(rv ? { k: "step", ten: rv.cuoi ? "Xong" : "Câu tiếp theo" } : s.k ? { k: "step", ten: s.ten } : null);
      }
    };
  };

  /* ================= PHÒNG THI ================= */
  Man.thi = (e, K) => ({
    ve(V) {
      const n = V.ban.length, C = n <= 12 ? 2 : n <= 30 ? 3 : 4, R = Math.max(6, Math.ceil(n / C)), lam = V.ban.reduce((s, b) => s + b.lam, 0), cf = K.D().meta.cfg || {};
      K.phu(0);
      SK.set([]);
      K.thay(e, `<section class="th-t"><b id="tx" class="th-g"></b><p>${Number(cf.total) ? "thời gian còn lại" : ""}</p><p class="th-n"><b>${V.caLop.xong}/${n}</b> bạn đã nộp</p><p class="th-n"><b>${n ? Math.round((lam / (n * V.n)) * 100) : 0}%</b> số câu cả lớp đã làm</p></section><section class="th-l" style="grid-template-columns:repeat(${C},minmax(0,1fr));grid-template-rows:repeat(${R},minmax(0,1fr))">${V.theoTen.map((b) => `<div data-k="${b.uid}" data-hs="${b.uid}" data-tt="${b.tt}"><b>${esc(b.ten)}</b><i><u style="transform:scaleX(${(b.lam / b.n).toFixed(3)})"></u></i><em>${b.tt === "lam" ? `${b.lam}/${b.n}` : BG.IC[b.tt]}</em></div>`).join("")}</section>`);
    }
  });

  /* ================= KẾT THÚC: BỤC VINH DANH ================= */
  const BUC = [[560, 436, 150], [262, 512, 138], [858, 552, 138]], DAY = 806; // [tâm x, mặt bục y, nửa rộng]; đáy chung
  Man.buc = (e, K, dien) => {
    const hen = [];
    let b = dien ? 0 : 4, V0 = null;
    const toi = (ms, x) => hen.push(setTimeout(() => ((b = x), V0 && ve(V0)), ms));
    if (dien) {
      K.khuc("vinhdanh");
      toi(900, 1);
      toi(2300, 2);
      toi(3900, 3);
      toi(5600, 4);
      hen.push(setTimeout(() => V0 && SK.phao(130, mauPhao(V0)), 4000));
    }
    const ve = (V) => {
      V0 = V;
      const ba = V.ban.slice(0, 3), xong = b >= 3;
      K.phu(0.34);
      K.thay(e, `<h1 class="bu-t">${xong && ba[0] ? `<b>${esc(ba[0].ten)}</b> dẫn đầu cả lớp` : "Ai sẽ lên bục?"}</h1>
        <svg class="bu-s" viewBox="0 0 1120 900" aria-hidden="true">${[1, 2, 0].map((k) => { const [x, y, r] = BUC[k], n = 22; return `<g class="${b >= 3 - k ? "co" : ""}"><path class="b1" d="M${x - r} ${y}L${x - r + n} ${y - 26}H${x + r - n}L${x + r} ${y}Z"/><path class="b2" d="M${x - r} ${y}H${x + r}V${DAY}H${x - r}Z"/><path class="b3" d="M${x - r} ${y}H${x + r}v10H${x - r}Z"/><text x="${x}" y="${y + 96}" text-anchor="middle">${k + 1}</text></g>`; }).join("")}</svg>
        ${ba.map((x, k) => (b >= 3 - k ? `<p class="bu-n" style="left:${BUC[k][0]}px;top:${DAY - 22}px"><b>${esc(x.ten)}</b><em>${vn(x.diem)}</em></p>` : "")).join("")}
        <aside class="bu-p ${b >= 4 ? "co" : ""}">${V.ban.length > 3 ? `<ol>${V.ban.slice(3, 10).map((x) => `<li data-hs="${x.uid}"><b>${x.hang}</b>${dau(x, 46)}<span>${esc(x.ten)}</span><em>${vn(x.diem)}</em></li>`).join("")}</ol>` : ""}${V.giai.slice(0, 2).map((x) => `<p class="bu-a">${dau(x.ban, 52)}<span><b>${x.ten}</b><i>${esc(x.ban.ten)}, ${x.tx}</i></span></p>`).join("")}<p class="bu-l">Cả lớp trả lời đúng <b>${V.caLop.p == null ? 0 : V.caLop.p}%</b></p></aside>`);
      const o = ba.map((x, k) => (b >= 3 - k ? nv(x, { x: BUC[k][0], y: BUC[k][1] - 10, k: [1.95, 1.62, 1.5][k], tt: k ? "vui" : "reo", ten1: false, z: 600 }) : null)).filter(Boolean);
      const kh = san(V.theoVao.filter((x) => !ba.includes(x))).slice(0, 30), p = SK.hang(kh.length, 60, 1060, 892, 92);
      SK.set(o.concat(kh.map((x, i) => nv(x, p[i], { ten1: false, tt: xong ? "vui" : "thuong", z: 700 + i }))), { ms: 700 });
      K.nutTo(b >= 4 ? { k: "step", ten: "Tổng kết" } : null);
    };
    return { ve, huy() { hen.forEach(clearTimeout); } };
  };

  /* ================= KẾT THÚC: CẢ LỚP LÊN ĐỈNH ================= */
  Man.dinh = (e, K, dien) => {
    if (dien) (K.keu("dich"), K.khuc("vinhdanh"));
    let bung = 0;
    return {
      ve(V) {
        const T = V.tinh, l = san(V.theoVao), dinh = V.theoTen.filter((b) => b.tinh.dinh), cho = dungCho(V, l, Math.max(104, caoNv(l.length)));
        K.phu(0.2);
        if (dien && T.dat && !bung++) SK.phao(150, mauPhao(V));
        SK.set(l.map((b) => nv(b, cho[b.uid], { tt: b.tinh.dinh || T.dat ? "vui" : "thuong", ten1: l.length <= 10, w: 130, co: 19 })), { ms: 900 });
        K.thay(e, `<section class="di-b">${vong(T.p, T.muc, T.dat ? "dat" : "")}<div><h1>${T.dat ? "Cả lớp đã chinh phục mục tiêu!" : `Cả lớp đã vững ${T.p}% số câu`}</h1><p>${T.dat ? `${T.p}% số câu đã vững, mục tiêu là ${T.muc}%.` : `Còn ${Math.max(1, T.muc - T.p)}% nữa là tới mục tiêu. Buổi sau mình leo tiếp nhé.`}</p></div></section>
          <section class="di-l"><p><b>${T.dinh}</b><span>bạn lên tới đỉnh</span></p>${dinh.length ? `<p class="di-t">${dinh.slice(0, 16).map((b) => esc(b.ten)).join(", ")}${dinh.length > 16 ? ` và ${dinh.length - 16} bạn` : ""}</p>` : ""}<p><b>${T.sua}</b><span>câu sai đã sửa đúng</span></p>${T.ben.length ? `<div><h2>Bền bỉ nhất</h2>${T.ben.map((b) => `<p class="bu-a" data-hs="${b.uid}">${dau(b, 50)}<span><b>${esc(b.ten)}</b><i>sửa đúng ${b.tinh.sua} câu</i></span></p>`).join("")}</div>` : ""}</section>`);
        K.nutTo({ k: "step", ten: "Tổng kết" });
      }
    };
  };

  /* ================= TỔNG KẾT ================= */
  // K.tk: { the: 'day' | 'bang', tatCa, giao } – lựa chọn đang mở của thầy cô
  Man.tong = (e, K) => ({
    ve(V) {
      const m = K.D().meta, k = K.tk, N = L360.Nhin, tinh = V.tinh, nn = V.cau.reduce((s, c) => s + c.n, 0), lan1 = nn ? Math.round((V.cau.reduce((s, c) => s + c.c.sum, 0) / nn) * 100) : 0, sau = nn ? Math.round((V.cau.reduce((s, c) => s + (c.c.sum2 || c.c.sum), 0) / nn) * 100) : 0, va = A.va(m);
      const yeu = V.yeu, khen = sau >= 85 ? "Cả lớp nắm rất chắc bài này." : sau >= 65 ? "Lớp làm tốt, chữa thêm vài câu là trọn vẹn." : sau >= 40 ? "Lớp đã có phần cơ bản, nên dạy lại các câu bên cạnh." : "Bài này còn khó với lớp, nên ôn lại từng phần.";
      K.phu(0.62, 1);
      SK.set([]);
      const dong = (c) => `<button data-a="cau" data-i="${c.i}" class="${c.muc}"><b>${c.i + 1}</b><span>${esc(c.de)}</span><em>${c.p}%</em></button>`, them = V.kho.length > yeu.length ? `<button class="tk-m" data-a="tatCa">${k.tatCa ? "Chỉ hiện câu cần dạy lại" : `Xem cả ${V.kho.length} câu`}</button>` : "";
      const day = () => `${k.tatCa || yeu.length ? `<div class="tk-l ${k.tatCa && V.kho.length > 8 ? "day" : ""}">${(k.tatCa ? V.kho : yeu).slice(0, 40).map(dong).join("")}</div>` : `<div class="tk-0"><b>Không câu nào dưới ${N.YEU * 100}%</b><p>Lớp nắm khá đều, thầy cô có thể sang bài mới.</p></div>`}${them}`;
      const oq = (x) => (x.v == null ? "" : x.r === 1 ? "d" : x.r > 0 ? "m" : x.r === 0 ? "s" : "c"), cham = new Set(V.kho.map((c) => c.i));
      const mt = () => `<div class="tk-x"><table style="--n:${V.n}"><thead><tr><th></th>${V.cau.map((c) => `<th class="${c.muc}"><button data-a="cau" data-i="${c.i}" ${cham.has(c.i) ? "" : "disabled"}>${c.i + 1}</button></th>`).join("")}<th>Đúng</th></tr></thead><tbody>${V.theoTen.map((b) => `<tr data-hs="${b.uid}"><td>${esc(b.ten)}</td>${(b.r.first || b.r).items.map((x, i) => `<td><i class="${oq(x)}${va && oq(x) === "s" && b.r.items[i].r === 1 ? " sua" : ""}"></i></td>`).join("")}<td>${A.phanTram(b.r)}%</td></tr>`).join("")}</tbody></table></div>`;
      const bang = k.the === "bang" && !V.kin;
      K.thay(e, `<section class="tk-a"><div class="tk-v">${vong(tinh ? tinh.p : sau, 0, N.muc(sau))}<div><h1>${tinh ? "Cả lớp đã vững" : "Cả lớp trả lời đúng"}</h1><p>${khen}</p></div></div>
          ${k.giao ? "" : `<div class="tk-s"><p><b>${V.ban.length}</b>bạn tham gia</p><p><b>${V.ban.filter((b) => b.tt === "xong" || b.lam >= b.n).length}</b>bạn làm hết bài</p>${va ? `<p><b>${lan1}%</b>đúng ngay lần đầu</p>` : `<p><b>${nn ? Math.round(V.cau.reduce((s, c) => s + c.c.ms, 0) / nn / 1000) : 0}</b>giây mỗi câu</p>`}</div>`}
          <div class="tk-n"><button class="nut" data-a="giao" aria-expanded="${k.giao}">${yeu.length ? "Giao luyện lại câu sai" : "Giao về nhà"}</button>${k.giao ? "" : `<button class="nut phu" data-a="tai">Tải báo cáo</button>${m.set ? `<button class="nut phu" data-a="lai">Chơi lại</button>` : ""}`}</div>${k.giao ? `<div class="tk-g">${yeu.length ? `<button data-a="giaoS"><b>${yeu.length} câu lớp còn sai nhiều</b><span>Làm lại tới khi đúng hết</span></button>` : ""}${m.set ? `<button data-a="giaoC"><b>Cả bộ ${V.n} câu</b><span>Giao về nhà, có hạn nộp</span></button>` : ""}</div>` : ""}</section>
        <section class="tk-b"><nav role="tablist"><button role="tab" data-a="tkt" data-i="day" aria-selected="${!bang}">Cần dạy lại${yeu.length ? ` <i>${yeu.length}</i>` : ""}</button>${V.kin ? "" : `<button role="tab" data-a="tkt" data-i="bang" aria-selected="${bang}">Từng bạn, từng câu</button>`}</nav>${bang ? mt() : day()}<p class="tk-h">${bang ? "Bấm số câu để chữa trên màn hình" : yeu.length || k.tatCa ? "Bấm một câu để chữa trên màn hình" : ""}</p></section>`);
      K.nutTo({ k: "thoat", ten: "Thoát", phu: 1 });
    }
  });
})();
