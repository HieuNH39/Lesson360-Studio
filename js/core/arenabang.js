/* 360° Arena – các bảng trực tiếp dùng chung cho màn chiếu và trang điều khiển:
     BG.lop(el)   thanh cả lớp: xanh từ trái, đỏ từ phải, vòng % ở giữa, số bạn xong
     BG.xep(el)   bảng xếp hạng: mỗi bạn một thanh điểm tối đa, "+850" bay ra, đổi hạng trượt mượt
     BG.cau(el)   từng câu cả lớp làm thế nào      BG.theo(el)  ai rời màn hình, bao lâu
     BG.tin(el)   dòng tin ra, vào, rời màn hình, đã xong
   Mỗi bảng: { ve(ctx), huy() }, ctx = { D, m, rows }. Dòng nào đổi mới chạm vào dòng đó nên cả lớp cùng trả lời vẫn mượt. */
(function () {
  const L360 = window.L360;
  const u = L360.u;
  const A = L360.Arena;
  const S = L360.store;
  const BG = (L360.BG = {});
  const vn = (BG.vn = (x) => Math.round(x).toLocaleString("vi-VN"));
  const yen = () => !!(window.matchMedia && matchMedia("(prefers-reduced-motion:reduce)").matches);
  const I = (p, w = 24) => `<svg viewBox="0 0 24 24" width="${w}" height="${w}" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
  const IC = (BG.IC = {
    vao: I('<path d="M13 4h5a1.500 1.500 0 0 1 1.500 1.500v13A1.500 1.500 0 0 1 18 20h-5M4 12h10M10.500 8l4 4-4 4"/>'),
    ra: I('<path d="M11 4H6a1.500 1.500 0 0 0-1.500 1.500v13A1.500 1.500 0 0 0 6 20h5M10 12h10M16.500 8l4 4-4 4"/>'),
    roi: I('<path d="M4 4l16 16M9.800 5.800A9 9 0 0 1 12 5.500c4 0 7 2.300 9 6.500a14 14 0 0 1-2.500 3.600M6.200 7.600A14 14 0 0 0 3 12c2 4.200 5 6.500 9 6.500 1.500 0 2.900-.3 4.100-.9"/>'),
    mat: I('<path d="M4 4l16 16M5 12.500a10 10 0 0 1 4.200-2.600M12.500 9.500c2.500.1 4.800 1.200 6.500 3M8.500 16a5 5 0 0 1 5.500-.9M12 19.500h.01"/>'),
    xong: I('<path d="M5 12.500l4.500 4.500L19 7.500"/>'),
    dinh: I('<path d="M6 21V4h12l-3 4 3 4H6"/>'),
    trai: I('<path d="M12 5L3 19h18zM12 5v14M9 19l3-5 3 5"/>'),
    chuoi: I('<path d="M12 3c1 3.500 5.500 5.500 5.500 10.500a5.500 5.500 0 0 1-11 0c0-2 .8-3.300 2-4.500.3 1.500 1 2.300 2 2.700C10 9 10.300 6 12 3z"/>'),
    day: I('<path d="M7 3v7a5 5 0 0 0 10 0V8.500M14.500 11L17 8.500l2.500 2.500"/>'),
    kho: I('<path d="M12 8v5M12 16.500h.01M10.500 4.500L3 18a1.700 1.700 0 0 0 1.500 2.500h15A1.700 1.700 0 0 0 21 18L13.500 4.500a1.700 1.700 0 0 0-3 0z"/>')
  });

  /* ---------- Tên gọn, không trùng ---------- */
  BG.ten = (rows) => {
    const o = {}, c = {};
    rows.forEach((r) => ((o[r.uid] = A.short(r.show)), (c[o[r.uid]] = (c[o[r.uid]] || 0) + 1)));
    rows.forEach((r) => { if (c[o[r.uid]] > 1 && r.show !== o[r.uid]) o[r.uid] = `${o[r.uid].replace(/ \(\d+\)$/, "")} ${r.so ? `(${r.so})` : r.show.trim()[0] + "."}`; });
    return o;
  };
  // Tên gọi một chữ cho chỗ hẹp: "Thảo", hoặc "P. Thảo" nếu lớp có hai bạn tên Thảo
  BG.goi = (rows) => {
    const g = (r) => String(r.show || "").replace(/ \(\d+\)$/, "").trim().split(/\s+/), c = {}, o = {};
    rows.forEach((r) => { const k = g(r).pop(); c[k] = (c[k] || 0) + 1; });
    rows.forEach((r) => { const w = g(r), k = w[w.length - 1]; o[r.uid] = c[k] > 1 && w.length > 1 ? `${w[w.length - 2][0]}. ${k}${r.so ? ` (${r.so})` : ""}` : k; });
    return o;
  };
  const giay = (ms) => { const s = Math.max(0, Math.round(ms / 1000)); return s < 60 ? `${s} giây` : `${Math.floor(s / 60)} phút${s % 60 ? ` ${s % 60} giây` : ""}`; };
  const dongHo = (ms) => { const s = Math.max(0, Math.floor(ms / 1000)); return `${Math.floor(s / 60)}:${u.pad(s % 60)}`; };
  BG.giay = giay;

  /* ---------- Số chạy ---------- một vòng lặp chung */
  const chay = new Set();
  let vong = 0;
  const lap = (t) => {
    vong = 0;
    chay.forEach((x) => {
      if (!x.t0) x.t0 = t;
      const k = Math.min(1, (t - x.t0) / x.ms), v = x.a + (x.b - x.a) * (1 - Math.pow(1 - k, 3));
      x.e.textContent = vn(v);
      if (k >= 1 || !x.e.isConnected) (chay.delete(x), (x.e._so = null));
    });
    if (chay.size) vong = requestAnimationFrame(lap);
  };
  BG.so = (e, b, ms = 700) => {
    const a = Number(e.dataset.v || 0);
    e.dataset.v = b;
    if (e._so) chay.delete(e._so);
    if (a === b || yen()) return void (e.textContent = vn(b));
    chay.add((e._so = { e, a, b, ms, t0: 0 }));
    if (!vong) vong = requestAnimationFrame(lap);
  };

  /* ================= THANH CẢ LỚP ================= */
  BG.lop = (el) => {
    el.innerHTML = `<div class="tl"><span class="tl-n">Cả lớp</span><div class="tl-t"><i class="d"></i><i class="s"></i><b><em>–</em></b></div><span class="tl-x"></span></div>`;
    const [d, s, b] = u.$$(".tl-t>*", el), em = b.firstElementChild, x = u.$(".tl-x", el);
    return {
      ve({ D, m, rows }) {
        const c = A.caLop(rows, m);
        d.style.transform = `scaleX(${c.dung})`;
        s.style.transform = `scaleX(${c.sai})`;
        b.style.left = `${Math.max(3.5, Math.min(96.5, ((c.dung + 1 - c.sai) / 2) * 100))}%`;
        const t = c.p == null ? "–" : `${c.p}%`;
        if (em.textContent !== t) em.textContent = t;
        const tx = m.pace === "gv" && !A.isOver(m) ? `Câu <b>${(D.state && D.state.i ? D.state.i : 0) + 1}/${m.n}</b>` : `<b>${c.xong}/${rows.length}</b> bạn xong`;
        if (x._h !== tx) x.innerHTML = x._h = tx;
        el.title = c.p == null ? "Chưa ai trả lời" : `Cả lớp trả lời đúng ${c.p}%`;
      },
      huy() { el.innerHTML = ""; }
    };
  };

  /* ================= BẢNG XẾP HẠNG ================= */
  // o: { rong, cao } của khung (px trên màn 1600×900)
  BG.xep = (el, o = {}) => {
    const W = o.rong || 1520, H0 = o.cao || 644, hang = new Map();
    let tt = [], hen = 0, luc = 0, L = {}, ctx = null, dau = true;
    el.classList.add("xb");
    const luoi = (N) => {
      const C = N <= 7 ? 1 : N <= 28 ? 2 : N <= 45 ? 3 : 4, R = Math.max(N <= 7 ? 5 : 7, Math.ceil(N / C)), kc = C > 2 ? 16 : 24, bu = Math.min(94, H0 / R), h = Math.floor(bu - Math.min(8, Math.max(5, bu * 0.12)));
      return { C, R, kc, bu, h, w: (W - (C - 1) * kc) / C };
    };
    const cho = (i) => `translate3d(${Math.round(Math.floor(i / L.R) * (L.w + L.kc))}px,${Math.round((i % L.R) * L.bu)}px,0)`;
    const tao = (r) => {
      const e = u.html(`<div class="xh" data-hs="${r.uid}"><b class="xh-h"></b><span class="xh-a"><img alt="" draggable="false"></span><span class="xh-t"><b></b></span><span class="xh-g"><span class="xh-b"></span><i class="xh-z"></i></span><span class="xh-c"></span><span class="xh-d"><b>0</b></span></div>`), $ = (s) => u.$(s, e);
      const x = { uid: r.uid, e, h: $(".xh-h"), im: $(".xh-a img"), ten: $(".xh-t b"), ch: $(".xh-z"), b: $(".xh-b"), c: $(".xh-c"), d: $(".xh-d b"), dw: $(".xh-d"), n: 0, game: 0, sig: "", r };
      el.appendChild(e);
      hang.set(r.uid, x);
      return x;
    };
    // Một dòng: thanh điểm, số điểm, chuỗi, tình trạng
    const dong = (x, r, D, ten, goi) => {
      const T = A.thanh(r, D), m = D.meta, moi = !dau && r.done > x.n, them = r.game - x.game;
      const s = T.doan.map((q) => `${q.i}${q.k}${Math.round(q.p * 100)}`).join("|");
      if (s !== x.sig) {
        // Chỉ thêm đoạn mới; đoạn cũ đổi màu (sửa bài, thầy cô chấm) thì vẽ lại cả thanh
        const cu = x.sig ? x.sig.split("|") : [], nay = s ? s.split("|") : [], noi = nay.length > cu.length && cu.every((v, i) => v === nay[i]);
        const them1 = (q, vao) => `<i class="${q.k}${vao ? " vao" : ""}" style="width:${(q.w * 100).toFixed(3)}%"><u style="width:${Math.round(q.p * 100)}%"></u></i>`;
        if (noi && moi) x.b.insertAdjacentHTML("beforeend", T.doan.slice(cu.length).map((q) => them1(q, 1)).join(""));
        else x.b.innerHTML = T.doan.map((q) => them1(q)).join("");
        x.b.classList.toggle("day", T.doan.length > 24);
        x.sig = s;
      }
      if (moi) {
        const it = r.items.filter((q) => q.v != null).sort((a, b) => b.t - a.t)[0], dung = it && it.r === 1;
        x.e.classList.remove("vd", "vs");
        void x.e.offsetWidth;
        x.e.classList.add(it && it.r > 0 ? "vd" : "vs");
        clearTimeout(x.hv);
        x.hv = setTimeout(() => x.e.classList.remove("vd", "vs"), 620);
        if (them > 0 && !yen()) {
          const f = u.html(`<em class="xh-p ${dung ? "" : "mot"}">+${vn(them)}</em>`), dai = T.doan.reduce((a, q) => a + q.w, 0);
          // Nằm trong hàng, ngay sau đầu thanh; gần cuối thanh thì lùi vào trong
          if (dai < 0.7) f.style.left = `calc(${(dai * 100).toFixed(1)}% + 10px)`;
          else ((f.style.right = "8px"), f.classList.add("trong"));
          x.b.appendChild(f);
          setTimeout(() => f.remove(), 1300);
        }
        o.khiDap && o.khiDap(r, it, them);
      }
      BG.so(x.d, r.game, moi ? 800 : 0);
      x.n = r.done;
      x.game = r.game;
      const t = L.C === 1 ? r.show : L.C === 4 ? goi[r.uid] : ten[r.uid];
      if (x.tv !== t) x.ten.textContent = x.tv = t;
      if (x.av !== r.p.av) x.im.src = A.thAnh((x.av = r.p.av), { khung: "dau" });
      const c = r.streak >= 3 && !r.fin && r.done < m.n ? IC.chuoi + r.streak : "";
      if (x.cv !== c) x.ch.innerHTML = x.cv = c;
      tinh(x, r, m);
    };
    const tinh = (x, r, m) => {
      // Cột tình trạng: biểu tượng + chữ ngắn; lớp đông (3, 4 cột) chỉ còn biểu tượng
      const t = A.tinhTrang(r, m), k = t.k, g = k === "roi" ? `${IC.roi}<b>${dongHo(t.lau)}</b>` : k === "mat" ? `${IC.mat}<b>mất</b>` : k === "xong" ? `${IC.xong}<b>xong</b>` : `<b>${m.pace === "gv" ? `${r.ok}/${r.done}` : `${Math.min(m.n, r.done + 1)}/${m.n}`}</b>`;
      if (x.kt !== k) x.e.dataset.tt = x.kt = k;
      if (x.gv !== g) x.c.innerHTML = x.gv = g;
    };
    // Đặt lại thứ tự; ai vừa lên thì có mũi tên nhỏ
    const xep = () => {
      hen = 0;
      luc = Date.now();
      const cu = Object.fromEntries(tt.map((id, i) => [id, i]));
      tt = ctx.rows.map((r) => r.uid);
      tt.forEach((id, i) => {
        const x = hang.get(id);
        if (!x) return;
        const len = cu[id] != null && cu[id] > i;
        x.e.style.transform = cho(i);
        x.e.style.zIndex = len ? 5 : 1;
        const co = x.r.game > 0;
        if (x.hg !== i + 1) x.h.textContent = x.hg = i + 1;
        x.e.dataset.top = co && i < 3 ? i + 1 : "";
        if (len && !dau) {
          x.e.classList.add("len");
          clearTimeout(x.hl);
          x.hl = setTimeout(() => x.e.classList.remove("len"), 1500);
          if (i === 0 && cu[id] > 0 && o.khiDan) o.khiDan(x.r);
        }
      });
    };
    return {
      ve(c) {
        ctx = c;
        const { rows, D } = c, ten = BG.ten(rows), goi = BG.goi(rows), L2 = luoi(rows.length), doi = L2.C !== L.C || L2.R !== L.R;
        if (doi) {
          L = L2;
          el.style.setProperty("--h", L.h + "px");
          el.style.setProperty("--w", Math.floor(L.w) + "px");
          el.dataset.cot = L.C;
        }
        const con = new Set(rows.map((r) => r.uid));
        hang.forEach((x, id) => con.has(id) || (x.e.remove(), hang.delete(id)));
        rows.forEach((r) => {
          const x = hang.get(r.uid) || tao(r);
          x.r = r;
          dong(x, r, D, ten, goi);
        });
        const nay = rows.map((r) => r.uid).join();
        if (dau || doi || rows.length !== tt.length) (clearTimeout(hen), xep());
        else if (nay !== tt.join() && !hen) hen = setTimeout(xep, Math.max(420, 950 - (Date.now() - luc))); // thấy điểm cộng rồi mới đổi chỗ, chậm nhất một giây
        dau = false;
      },
      // Mỗi giây: đồng hồ "đang rời màn hình"
      nhip() { ctx && hang.forEach((x) => tinh(x, x.r, ctx.m)); },
      huy() { clearTimeout(hen); hang.clear(); el.innerHTML = ""; el.classList.remove("xb"); }
    };
  };

  /* ================= TỪNG CÂU ================= */
  BG.cau = (el, o = {}) => {
    let kho = false, ctx = null;
    const ve = () => {
      const { D, rows } = ctx, N = rows.length, qs = A.byQuestion(D, rows), p = (c) => (c.n ? Math.round((c.sum / c.n) * 100) : null), n = qs.length;
      const l = kho ? qs.slice().sort((a, b) => (p(a) == null ? 999 : p(a)) - (p(b) == null ? 999 : p(b)) || a.i - b.i) : qs, vuong = qs.filter((c) => c.n >= Math.max(3, N * 0.25) && p(c) < 50).sort((a, b) => p(a) - p(b)).slice(0, 3).map((c) => c.i);
      const C = n <= 7 ? 1 : n <= 20 ? 2 : n <= 40 ? 3 : 4, R = Math.max(5, Math.ceil(n / C));
      const h = `<header class="cq-h"><p>${vuong.length ? `Cả lớp đang vướng <b>câu ${vuong.map((i) => i + 1).join(", ")}</b>` : qs.some((c) => c.n) ? "Chưa có câu nào vướng nhiều" : "Chờ các bạn trả lời"}</p><button type="button" data-kho aria-pressed="${kho}">${kho ? "Xếp theo thứ tự" : "Xếp câu khó trước"}</button></header>
        <div class="cq-l" data-cot="${C}" style="grid-template-columns:repeat(${C},minmax(0,1fr));grid-template-rows:repeat(${R},minmax(0,1fr))">${l.map((c) => {
        const t = p(c), d = N ? c.sum / N : 0, s = N ? (c.n - c.sum) / N : 0;
        return `<div class="cq ${t == null ? "" : t >= 70 ? "tot" : t >= 50 ? "vua" : "kem"} ${vuong.includes(c.i) ? "vuong" : ""}" data-k="${c.i}"><b class="cq-n">${c.i + 1}</b><div class="cq-t"><p>${u.esc(A.plain(c.q.q) || A.plain(c.q.mat) || "Câu có hình")}</p><span class="cq-b"><i class="d" style="transform:scaleX(${d.toFixed(3)})"></i><i class="s" style="transform:scaleX(${s.toFixed(3)})"></i></span></div><div class="cq-p"><b>${c.ks ? c.tl : t == null ? "–" : t + "%"}</b><small>${c.ks ? "ý kiến" : c.n ? `${c.n} bạn · ${Math.max(1, Math.round(c.ms / c.n / 1000))} giây` : "chưa ai làm"}</small></div></div>`;
      }).join("")}</div>`;
      const t = document.createElement("div");
      t.innerHTML = h;
      u.morph(el, t);
      u.$("[data-kho]", el).onclick = () => ((kho = !kho), ve());
    };
    return { ve(c) { ctx = c; ve(); }, huy() { el.innerHTML = ""; } };
  };

  /* ================= THEO DÕI: ra vào, rời màn hình ================= */
  BG.roi = (r, m) => {
    const now = S.now(), l = r.viol.map((v) => (v.back || (r.fin && r.fin > v.t ? r.fin : A.isOver(m) ? v.t : now)) - v.t);
    return { lan: l.length, tong: l.reduce((a, b) => a + Math.max(0, b), 0), cuoi: r.viol.length ? r.viol[r.viol.length - 1].t : 0 };
  };
  const hm = (t) => (t ? new Date(t).toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit" }) : "");
  BG.theo = (el, o = {}) => {
    let ctx = null;
    const ve = () => {
      const { rows, m } = ctx, ten = BG.ten(rows), l = rows.map((r) => ({ r, t: A.tinhTrang(r, m), v: BG.roi(r, m) })), dang = l.filter((x) => x.t.k === "roi"), mat = l.filter((x) => x.t.k === "mat"), co = l.filter((x) => x.v.lan || x.t.k === "mat").sort((a, b) => (b.t.k === "roi") - (a.t.k === "roi") || b.v.tong - a.v.tong), lan = l.reduce((a, x) => a + x.v.lan, 0);
      const C = co.length <= 9 ? 1 : co.length <= 18 ? 2 : 3;
      const h = `<div class="td-s"><p class="${dang.length ? "nong" : ""}"><b>${dang.length}</b>đang rời màn hình</p><p><b>${mat.length}</b>mất kết nối</p><p><b>${lan}</b>lượt rời trong trận</p></div>${co.length ? `<div class="td-l" data-cot="${C}" style="grid-template-columns:repeat(${C},minmax(0,1fr))">${co.slice(0, 27).map(({ r, t, v }) => `<div class="td-r" data-k="${r.uid}" data-hs="${r.uid}" data-tt="${t.k}"><span class="td-a"><img src="${A.thAnh(r.p.av, { khung: "dau" })}" alt=""></span><p><b>${u.esc(C === 1 ? r.show : ten[r.uid])}</b><small>${t.k === "roi" ? `đang rời ${dongHo(t.lau)}` : t.k === "mat" ? "mất kết nối" : v.cuoi ? `lần cuối lúc ${hm(v.cuoi)}` : ""}</small></p><em>${v.lan ? `${v.lan} lần` : "–"}</em><em>${v.lan ? giay(v.tong) : ""}</em></div>`).join("")}</div>` : `<div class="td-0"><b>Cả lớp đang tập trung</b><p>Chưa bạn nào rời màn hình làm bài.</p></div>`}`;
      const t = document.createElement("div");
      t.innerHTML = h;
      u.morph(el, t);
    };
    return { ve(c) { ctx = c; ve(); }, nhip() { ctx && ve(); }, huy() { el.innerHTML = ""; } };
  };

  /* ================= DÒNG TIN ================= */
  /* So hai lần dữ liệu liên tiếp để biết chuyện gì vừa xảy ra. Trả về [{ k, r, … }]
     k: vao, ra, roi (đã quay lại, kèm giay), dangroi, mat, lai (nối lại), xong, chuoi (n), trai (n: 25|50|75), dinh, muc (cả lớp đạt mục tiêu) */
  BG.suKien = () => {
    let cu = null, muc = false;
    return ({ D, m, rows }) => {
      const tin = [], nay = {}, now = S.now(), khu = A.khu(m), chay = m.status === "run";
      rows.forEach((r) => {
        const v = r.viol[r.viol.length - 1], x = (nay[r.uid] = { r, on: !!r.on, fin: !!r.fin, v: r.viol.length, bk: r.viol.filter((q) => q.back).length, lau: v && !v.back ? now - v.t : 0, bao: 0, st: r.streak || 0, tr: r.tinh ? r.tinh.trai : 0, off: 0 }), c = cu && cu[r.uid];
        if (!cu) return void (x.bao = 1);
        if (!c) return tin.push({ k: "vao", r });
        x.bao = c.v === x.v ? c.bao : 0;
        x.off = x.on ? 0 : c.off || now;
        x.mb = c.mb;
        if (x.fin && !c.fin) tin.push(khu === "tinh" ? { k: "dinh", r } : { k: "xong", r });
        else if (r.tinh && x.tr > c.tr && x.tr < 4 && !r.tinh.dinh) tin.push({ k: "trai", r, n: x.tr * 25 });
        else if (khu === "nhip" && x.st > c.st && [5, 8, 12, 16, 20].includes(x.st)) tin.push({ k: "chuoi", r, n: x.st });
        if (m.kind === "home" || !chay || x.fin) return;
        if (x.bk > c.bk && v.back && v.back - v.t >= 1500) tin.push({ k: "roi", r, giay: v.back - v.t });
        else if (x.lau > 6000 && !x.bao) (tin.push({ k: "dangroi", r }), (x.bao = 1));
        // Mất kết nối quá 6 giây mới báo, để mạng chớp tắt không gây ồn
        if (!x.on && now - x.off > 6000 && !x.mb && !x.lau) (tin.push({ k: "mat", r }), (x.mb = 1));
        if (x.on && x.mb) (tin.push({ k: "lai", r }), (x.mb = 0));
      });
      if (cu) Object.keys(cu).forEach((id) => nay[id] || tin.push({ k: "ra", r: cu[id].r }));
      if (khu === "tinh" && rows.length) {
        const ok = A.climb(rows, m).ok;
        if (ok && !muc && cu) tin.push({ k: "muc" });
        muc = ok;
      }
      cu = nay;
      return tin;
    };
  };
  const CHU = {
    vao: (t) => `${t} vào phòng`, ra: (t) => `${t} đã rời phòng`, roi: (t, x) => `${t} rời màn hình ${giay(x.giay)}`, dangroi: (t) => `${t} đang rời màn hình`, mat: (t) => `${t} mất kết nối`, lai: (t) => `${t} đã nối lại`,
    xong: (t) => `${t} đã xong`, dinh: (t) => `${t} đã lên đỉnh`, trai: (t, x) => `${t} tới trại ${x.n}%`, chuoi: (t, x) => `${t} đúng ${x.n} câu liền`, day: (t, x) => `${t} thả dây cho ${x.b}`, muc: () => "Cả lớp đã đạt mục tiêu!"
  };
  const HINH = { vao: "vao", ra: "ra", roi: "roi", dangroi: "roi", mat: "mat", lai: "vao", xong: "xong", dinh: "dinh", trai: "trai", chuoi: "chuoi", day: "day", muc: "dinh" };
  // Dòng tin: mỗi lúc tối đa `so` tin, nhiều bạn cùng một việc thì gộp "Hải Yến và 5 bạn vào phòng"
  BG.tin = (el, { so = 3, lau = 6500 } = {}) => {
    const cho = [];
    let hen = 0;
    el.classList.add("dt");
    const day = () => {
      hen = 0;
      if (!cho.length) return;
      const k = cho[0].k, l = k === "roi" || k === "trai" || k === "chuoi" || k === "day" ? [cho[0]] : cho.filter((x) => x.k === k);
      l.forEach((x) => cho.splice(cho.indexOf(x), 1));
      const x = l[0], ten = x.ten ? `<b>${u.esc(x.ten)}</b>${l.length > 1 ? ` và ${l.length - 1} bạn` : ""}` : "";
      const e = u.html(`<p class="dt-m" data-k="${k}">${IC[HINH[k]]}<span>${CHU[k](ten, Object.assign({}, x, { b: x.b ? `<b>${u.esc(x.b)}</b>` : "" }))}</span></p>`);
      el.prepend(e);
      while (el.children.length > so) el.lastElementChild.remove();
      setTimeout(() => (e.classList.add("di"), setTimeout(() => e.remove(), 350)), lau);
      if (cho.length) hen = setTimeout(day, 850);
    };
    return {
      them(l) {
        l.forEach((x) => cho.push(Object.assign({}, x, { ten: x.r ? A.short(x.r.show) : "" })));
        if (cho.length > 24) cho.splice(0, cho.length - 24);
        if (cho.length && !hen) hen = setTimeout(day, 260);
      },
      xoa() { clearTimeout(hen); hen = 0; cho.length = 0; if (el.firstChild) el.innerHTML = ""; },
      huy() { clearTimeout(hen); el.innerHTML = ""; }
    };
  };
})();
