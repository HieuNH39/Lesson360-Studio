/* Mẫu hoạt động cơ bản: Bài giảng trực quan (nhiều trang, khối hình ảnh – sơ đồ – kết luận – ghi vở),
   Trắc nghiệm (4 lựa chọn · Đúng/Sai 4 ý · Trả lời ngắn), Hai vòng (học từ bạn), Trả lời ngắn / Phiếu thoát.

   Hợp đồng chung của một mẫu hoạt động (L360.registerType):
   - type, label, desc, icon, fields (cho trình soạn), template() – bước mẫu
   - normalize(step), validate(step, err, warn)
   - subKey(step, state), keys(step, meta), count(step), timerFor(step, state)
   - publicPayload(step, state)  -> nội dung phát cho học sinh (không có đáp án)
   - answerPayload(step, state)  -> đáp án, công bố khi giáo viên bấm "Công bố"
   - isCorrect(step, key, value), points(step, key, value), describe(step, key, value)
   - student.input/result/render/update, screen(el, ctx), host(el, ctx), controls(ctx)
   - Trong student.input: ctx.nhap là bài đang làm dở đã lưu; ctx.giu(() => giá trị | null) để máy tự lưu nháp và tự nộp khi hết giờ.
   - manDau(ctx) (không bắt buộc): {tieuDe, bieu} cho dòng đầu màn chiếu; mo(s): các ý ở màn mở đầu hoạt động. */
(function () {
  const L360 = window.L360;
  const u = L360.u;
  const ui = L360.ui;
  const B = L360.blocks;
  const Man = L360.Man;
  const HS = L360.HS;
  const Nac = L360.Nac;
  const Viec = L360.Viec;
  const khongDiem = (ctx) => !!(ctx && (ctx.khongDiem || (ctx.step && ctx.step.khongDiem)));

  const countBy = (subs, n, pick) => {
    const arr = Array(n).fill(0);
    u.vals(subs).forEach((s) => {
      const v = pick ? pick(s.v) : s.v;
      if (typeof v === "number" && arr[v] != null) arr[v]++;
    });
    return arr;
  };
  L360.countBy = countBy;
  const mediaFields = [
    { key: "media.image", label: "Ảnh (đường dẫn)", kind: "image", hint: "Ảnh có giấy phép mở, ví dụ Wikimedia Commons" },
    { key: "media.caption", label: "Chú thích ảnh", kind: "text" },
    { key: "media.credit", label: "Nguồn ảnh", kind: "text" }
  ];
  L360.mediaFields = mediaFields;

  /* ---------------- Bài giảng trực quan ---------------- */
  const pagesOf = (s) => (Array.isArray(s.pages) && s.pages.length ? s.pages : [{ title: "", blocks: [] }]);
  L360.registerType({
    type: "slide",
    label: "Bài giảng trực quan",
    icon: "▤",
    desc: "Nội dung chính chiếu cho cả lớp: nhiều trang, mỗi trang ghép các khối ảnh, dòng thời gian, sơ đồ tư duy, bảng so sánh, tư liệu, kết luận, ghi vào vở. Học sinh xem cùng trên máy và tự có vở ghi.",
    noSubmit: true,
    coViec: true, // mỗi trang có thể có một việc nhỏ của học sinh (js/core/viec.js)
    releaseOnEnter: true,
    fields: [{ key: "pages", label: "Các trang bài giảng", kind: "pages" }],
    template: () => ({
      type: "slide",
      phase: "hinh-thanh",
      title: "Tìm hiểu kiến thức mới",
      minutes: 6,
      pages: [
        {
          title: "Nội dung 1",
          blocks: [
            { kind: "image", src: "", query: "từ khoá tìm ảnh", caption: "Chú thích", credit: "" },
            { kind: "list", items: ["Ý chính thứ nhất", "Ý chính thứ hai"] },
            { kind: "note", text: "- Điều học sinh cần ghi vào vở" }
          ]
        }
      ],
      script: ""
    }),
    normalize(s) {
      if (!Array.isArray(s.pages) || !s.pages.length) {
        const blocks = [];
        if (s.media && s.media.image) blocks.push({ kind: "image", src: s.media.image, caption: s.media.caption || "", credit: s.media.credit || "" });
        if (s.body) blocks.push({ kind: "text", md: s.body });
        if (s.media && s.media.video) blocks.push({ kind: "video", src: s.media.video, caption: s.media.videoTitle || "" });
        if (s.media && s.media.link) blocks.push({ kind: "text", md: `Tư liệu mở rộng: ${s.media.link}` });
        s.pages = [{ title: "", blocks }];
      }
      s.pages = s.pages.map((pg) => Object.assign({ title: "", blocks: [] }, pg, { blocks: (pg.blocks || []).filter((b) => b && b.kind) }));
    },
    validate(s, err, warn) {
      const pg = pagesOf(s);
      if (!pg.some((p) => (p.blocks || []).length)) err("Bài giảng chưa có nội dung (pages[].blocks).");
      pg.forEach((p, i) =>
        (p.blocks || []).forEach((b) => {
          if (!B || !B.kinds.some(([k]) => k === b.kind)) warn(`Trang ${i + 1}: khối "${b.kind}" không có trong thư viện khối.`);
          if (b.kind === "image" && !b.src) warn(`Trang ${i + 1}: ảnh "${b.query || b.caption || ""}" chưa có đường dẫn – tìm ảnh trong Studio.`);
        })
      );
      if (pg.length > 6) warn("Nhiều hơn 6 trang trong một bước – cân nhắc tách bước.");
    },
    count: (s) => pagesOf(s).length,
    // Máy học sinh, màn chiếu chỉ biết số trang (pages là một con số), máy giáo viên có cả danh sách trang
    subKey: (s, st) => `${s.id}__p${Math.max(0, Math.min((Array.isArray(s.pages) ? s.pages.length : Number(s.pages) || s.count || 1) - 1, Number(st.page) || 0))}`,
    // Trang có việc nhỏ: thống kê mức tham gia, không tính điểm
    keys: (s) => pagesOf(s).map((p, i) => ({ v: Viec.cua(s, i), key: `${s.id}__p${i}`, label: `${s.title} – ${p.title ? u.esc(p.title).slice(0, 60) : `trang ${i + 1}`}`, i })).filter((x) => x.v).map((x) => ({ key: x.key, label: x.label })),
    // Mở trang: trang có việc thì nhận bài ngay (không cần bấm mở), có "giay" thì đếm giờ
    moSan(s, st) {
      const v = Viec.cua(s, st.page || 0);
      return v ? { phase: "open", openedAt: L360.store.TS, dur: v.giay || 0 } : null;
    },
    publicPayload(s, st) {
      const i = Math.max(0, Math.min(pagesOf(s).length - 1, Number(st.page) || 0));
      const pg = pagesOf(s)[i];
      const v = Viec.cua(s, i);
      const key = `${s.id}__p${i}`;
      const trang = Nac.cat(pg, st.hien || 0, { khung: v && v.kieu === "doan" ? v.khoi : null });
      ["loi", "loiGiang", "canKiemTra", "viec", "nv", "ghiChu"].forEach((k) => delete trang[k]);
      if (!L360.Pack.toi) (trang.blocks || []).forEach((b) => delete b.dap);
      return { trang, i, n: pagesOf(s).length, viec: Viec.congKhai(v, key), dau: Nac.laDau(pg) };
    },
    answerPayload(s, st) {
      const i = Math.max(0, Math.min(pagesOf(s).length - 1, Number(st.page) || 0));
      return Viec.dapAn(Viec.cua(s, i), `${s.id}__p${i}`);
    },
    describe: (s, key, v) => Viec.moTa(Viec.cua(s, Number(String(key).split("__p")[1])), v),
    manDau: (ctx) => {
      const pg = (ctx.full ? pagesOf(ctx.full)[ctx.state.page || 0] : ctx.item && ctx.item.trang) || {};
      // Trang chỉ có phần ghi vở: tên trang là tên mục cần ghi
      const bl = (pg.blocks || []).filter((b) => b && b.kind);
      const ghi = bl.length && bl.every((b) => b.kind === "note" || b._an) ? Man.tenGhi(bl.map((b) => b.title).find(Boolean), ctx.step) : "";
      return { tieuDe: Nac.laDau(pg) ? "" : ghi ? `Ghi bài: ${ghi}` : pg.title || ctx.step.title };
    },
    student: {
      render(el, ctx) {
        const it = ctx.item || {};
        const pg = it.trang || (it.pages && it.pages[ctx.state.page || 0]) || {}; // it.pages: phòng mở bằng bản cũ
        const v = it.viec;
        if (el.dataset.trang !== ctx.key) {
          el.dataset.trang = ctx.key;
          el.innerHTML = `<div class="ht"></div><div class="hv"></div><div class="hn"></div>`;
          el._t = el._v = null;
        }
        const t = u.$(".ht", el), vw = u.$(".hv", el), n = u.$(".hn", el);
        const boHoi = v && v.kieu === "tu" ? v.hoi : "";
        // Đang đoán ô: khung việc đã có đủ các ô, trang không lặp lại lần nữa
        const an = v && v.kieu === "doan" && ctx.state.phase === "open" ? v.khoi : -1;
        const h = it.dau ? Man.dauMucHS(ctx, pg) : an >= 0 && (pg.blocks || []).length === 1 ? `<h2 class="ht-t le">${u.rich(pg.title || ctx.step.title)}</h2>` : `${pg.title ? `<h2 class="ht-t">${u.rich(pg.title)}</h2>` : ""}${Nac.trang(pg, { mode: "student" })}<!--${an}-->`;
        if (el._t !== h) {
          const tmp = document.createElement("div");
          tmp.innerHTML = h;
          Nac.ganHS(tmp, pg, { khung: v && v.kieu === "doan" ? v.khoi : null });
          L360.bocAnh(tmp);
          if (an >= 0) u.$$(`[data-b="${an}"]`, tmp).forEach((x) => x.classList.add("bo-di"));
          u.$$(".blk-box.blk-note", tmp).forEach((x) => {
            const b = (pg.blocks || [])[Number((x.closest("[data-b]") || { dataset: {} }).dataset.b)];
            if (b && b.text) x.outerHTML = `${b.title ? `<h3 class="ghv-d">${u.rich(Man.tenGhi(b.title, ctx.step))}</h3>` : ""}${Man.ghiVo(b.text)}`;
          });
          // Câu hỏi của trang đã nằm trong khung việc: không nhắc lại lần hai
          if (boHoi) u.$$(".tr-k-question", tmp).forEach((q) => u.fold(q.textContent).includes(u.fold(boHoi).slice(0, 60)) && q.classList.add("nac-an"));
          if (t.firstChild) u.morph(t, tmp);
          else t.replaceChildren(...tmp.childNodes);
          el._t = h;
          L360.tiLeAnh(t);
        }
        const kv = JSON.stringify([v, ctx.state.phase, ctx.answer, !!ctx.sub]);
        // Đang gõ hoặc vừa chạm thì giữ nguyên khung việc, không vẽ lại
        if (el._v !== kv && !(el._v && ctx.imLang && JSON.stringify([v, ctx.state.phase, ctx.answer]) === el._v2)) {
          Viec.hs(vw, ctx, t);
          el._v = kv;
          el._v2 = JSON.stringify([v, ctx.state.phase, ctx.answer]);
        }
        const tin = it.dau ? "" : Viec.htmlTin(ctx.tin || 0);
        if (n._h !== tin) {
          n.innerHTML = n._h = tin;
          u.$$("[data-tin]", n).forEach((b) => (b.onclick = () => ctx.guiTin(Number(b.dataset.tin))));
        }
      }
    },
    screen(el, ctx) {
      const st = ctx.state;
      const it = ctx.item || {};
      const i = st.page || 0;
      const pg = ctx.full ? pagesOf(ctx.full)[i] || {} : it.trang || (it.pages && it.pages[i]) || {};
      const v = ctx.full ? Viec.cua(ctx.full, i) : it.viec;
      const key = ctx.key;
      const n = Object.keys(ctx.subs || {}).length;
      if (Nac.laDau(pg)) return void (el.innerHTML = Man.dauMuc(ctx, pg));
      // Kết quả việc nhỏ chiếm cả màn: một từ, điền vở, chọn có lời giải
      if (st.kq && v && (v.kieu === "tu" || v.kieu === "dien")) {
        const l = v.kieu === "tu" ? Viec.gopTu(ctx.subs, 26) : Viec.gopTu(Object.fromEntries(Object.entries(ctx.subs || {}).map(([c, x]) => [c, { v: (Array.isArray(x.v) ? x.v : []).filter(Boolean).join("; ") }])), 12);
        el.innerHTML = `<div class="sl sl-kq">${Man.cau(u.rich(v.hoi), "nho")}${Man.tu(l)}${v.giai ? Man.giai("Gợi ý.", u.rich(v.giai)) : ""}</div>`;
        return;
      }
      const w = document.createElement("div");
      w.innerHTML = Nac.trang(pg, { mode: "screen" });
      const khung = v && v.kieu === "doan" ? v.khoi : null;
      // Ảnh chưa tìm được tệp: đặt tranh của bài vào chỗ đó, giữ chú thích
      (pg.blocks || []).forEach((b, j) => {
        if (b.kind !== "image" || b.src || b.image) return;
        const e = u.$(`[data-b="${j}"]`, w);
        if (e) e.innerHTML = `<div class="tranh-the">${Man.tranh(ctx.nhan, i)}${b.caption ? `<p>${u.rich(b.caption)}</p>` : ""}</div>`;
      });
      if (ctx.full) Nac.gan(w, pg, st.hien || 0, { khung });
      else Nac.ganHS(w, pg, { khung });
      L360.bocAnh(w);
      // Lược đồ cần nét bản đồ: nạp xong thì dựng lại trang một lần cho vừa khung
      if (u.$(".kh-cho", w) && L360.KhoiHinh) L360.KhoiHinh.taiNen().then(() => window.L360_BANDO && document.dispatchEvent(new CustomEvent("l360:hinhdoc")));
      // Khối có câu hỏi kèm theo: hình hoặc tư liệu một bên, câu hỏi một bên
      u.$$(".tr-b>.blk", w).forEach((e) => {
        const hd = [...e.children].filter((x) => x.classList.contains("kh-hd"));
        if (!hd.length) return;
        const [than, cot] = ["kh-than", "kh-cot"].map((k) => Object.assign(document.createElement("div"), { className: k }));
        cot.append(...hd, ...[...e.children].filter((x) => x.classList.contains("kh-gn")));
        than.append(...e.children);
        e.append(than, cot);
        e.classList.add("kh-hai");
      });
      if (v && v.kieu === "tu") u.$$(".tr-k-question", w).forEach((q) => u.fold(q.textContent).includes(u.fold(v.hoi).slice(0, 60)) && q.remove());
      // Trang chỉ còn khung việc (ảnh chưa có tệp, nội dung chờ các em trả lời xong mới hiện): đặt tranh của bài vào phần trống
      if (v && !u.$(".tr-b:not(.nac-an)", w)) {
        const tr = Man.tranh(ctx.nhan, i);
        if (tr) w.innerHTML = `<div class="tr tr-h" data-kieu="h"><div class="tranh-the">${tr}</div></div>`;
      }
      const kieu = (w.firstElementChild && w.firstElementChild.dataset.kieu) || "c";
      // Hình và chữ cùng có: khung việc nằm ngang ở chân trang; chỉ hình hoặc chỉ chữ: khung việc bên phải
      const doc = (x) => ((k) => k[2] > 0 && k[2] / k[3] < 0.86)((x.getAttribute("viewBox") || "").split(/[ ,]+/).map(Number));
      const hinhDoc = kieu === "hc" && (u.$$(".tr-h .anh-w>img", w).some((i) => L360.arAnh(i.getAttribute("src")) < 0.86) || u.$$(".tr-h .kh-svg", w).some(doc));
      const cho = v ? ((kieu === "hc" && !hinhDoc) || pg.layout === "stack" ? "duoi" : "phai") : "khong";
      if (hinhDoc && w.firstElementChild) w.firstElementChild.classList.add("hinh-doc");
      // Điểm chạm của cả lớp trên hình
      if (v && v.kieu === "cham" && (st.kq || ctx.mode === "live" || st.phase !== "open")) {
        const a = u.$(`[data-b="${v.khoi}"] .anh-w`, w);
        if (a) {
          const vg = v.vung || (ctx.answer && ctx.answer.vung);
          if (vg && st.phase === "revealed") a.insertAdjacentHTML("beforeend", `<i class="cham-v" style="left:${vg[0]}%;top:${vg[1]}%;width:${vg[2] * 2}%"></i>`);
          a.insertAdjacentHTML("beforeend", Viec.baiCua(ctx.subs).filter((x) => Array.isArray(x) && x.length > 1).map((p) => `<i class="cham-c" style="left:${Number(p[0]) || 0}%;top:${Number(p[1]) || 0}%"></i>`).join(""));
        }
      }
      // Tỉ lệ đoán đúng cạnh từng ô vừa lật
      if (v && v.kieu === "doan" && ctx.full && n) {
        const f = { timeline: ".tl-it", flow: ".fl-s", keyterms: ".kt", compare: "tbody>tr" }[(pg.blocks[v.khoi] || {}).kind];
        const d = Nac.ds(pg).filter((x) => x.b === v.khoi);
        u.$$(f, u.$(`[data-b="${v.khoi}"]`, w) || w).forEach((e, j) => {
          const k = Nac.ds(pg).findIndex((x) => x.b === v.khoi && x.j === j);
          const tl = Viec.tiLeDoan(v, key, ctx.subs, j);
          if (tl != null && k >= 0 && k < (st.hien || 0)) (e.tagName === "TR" ? e.lastElementChild : e).insertAdjacentHTML("beforeend", `<span class="doan-tl">${tl}% đoán đúng</span>`);
        });
        void d;
      }
      // Trang chỉ có phần ghi vở: trình bày như trang vở; trang chỉ có vài ý chữ: thêm tranh của bài cho đỡ trống
      const loai = (pg.blocks || []).map((b) => b.kind);
      const chiGhi = loai.length && loai.every((k) => k === "note");
      if (chiGhi) u.$$(".blk-box.blk-note", w).forEach((x, j) => (x.outerHTML = Man.ghiVo((pg.blocks[j] || {}).text)));
      const tranh = cho === "khong" && loai.length && loai.every((k) => ["list", "text", "conclusion", "question", "keyterms"].includes(k)) ? Man.tranh(ctx.nhan, i) : "";
      el.innerHTML = `<div class="sl sl-${cho} ${tranh ? "sl-tranh" : ""} ${chiGhi ? "sl-ghi" : ""}"><div class="sl-n"><div class="sl-c">${w.innerHTML}</div></div>${v ? khungViec(ctx, v, n, cho) : ""}${tranh ? `<div class="sl-ve">${tranh}</div>` : ""}</div>`;
    },
    host(el, ctx) {
      const pages = pagesOf(ctx.step);
      const cur = Math.min(pages.length - 1, ctx.state.page || 0);
      const pg = pages[cur] || {};
      const v = Viec.cua(ctx.step, cur);
      const n = Object.keys(ctx.subs || {}).length;
      let kq = "";
      if (v) {
        const ten = ctx.nameOf;
        if (v.kieu === "chon") {
          const c = Viec.demChon(ctx.subs, v.luaChon.length);
          kq = ui.bars(v.luaChon.map((t, i) => ({ label: `${u.letter(i)}. ${u.rich(t)}`, value: c[i], correct: v.dapAn === i })), { total: n || 1 });
        } else if (v.kieu === "tu") kq = `<div class="gv-tu">${Viec.gopTu(ctx.subs, 60).map((x) => `<span class="pill">${u.esc(x.t)}${x.n > 1 ? ` <b>${x.n}</b>` : ""}</span>`).join(" ")}</div>`;
        else if (v.kieu === "doan") kq = `<table class="t">${v.o.map((o, j) => `<tr><td>${u.esc(o.n)}</td><td><b>${u.esc(o.d)}</b></td><td class="num">${Viec.tiLeDoan(v, ctx.key, ctx.subs, j) == null ? "" : Viec.tiLeDoan(v, ctx.key, ctx.subs, j) + "% đúng"}</td></tr>`).join("")}</table>`;
        else if (v.kieu === "dien") kq = u.entries(ctx.subs).map(([c, x]) => `<div class="small"><b>${u.esc(ten(c))}</b>: ${u.esc((Array.isArray(x.v) ? x.v : []).filter(Boolean).join("; "))}</div>`).join("");
        else if (v.kieu === "cham") kq = v.vung ? `<p class="small">${Viec.baiCua(ctx.subs).filter((p) => Array.isArray(p) && Math.hypot(p[0] - v.vung[0], p[1] - v.vung[1]) <= v.vung[2]).length}/${n} em chạm đúng vùng.</p>` : "";
      }
      el.innerHTML = `<div class="gv-tr">${pages.map((p, i) => `<button class="gv-tb ${i === cur ? "on" : ""}" data-pg="${i}" title="${u.esc(p.title || "")}"><b>${i + 1}</b>${/\$/.test(p.title || "") ? u.rich(p.title) : u.esc((p.title || (Nac.laDau(p) ? "Đề mục" : "Trang")).slice(0, 34))}${Viec.cua(ctx.step, i) ? `<i title="Có việc cho học sinh"></i>` : ""}</button>`).join("")}</div>
        ${v ? `<div class="gv-viec"><div class="gv-vd"><span class="pill accent">${Viec.TEN[v.kieu]}</span><span class="pill">${n}/${ctx.joined} em đã gửi</span>${v.tu ? '<span class="small muted">Ứng dụng tự tạo từ nội dung trang</span>' : ""}</div><p class="gv-vh">${u.rich(v.hoi)}</p>${kq}</div>` : ""}`;
      u.$$("[data-pg]", el).forEach((b) => (b.onclick = () => ctx.host.setPage(Number(b.dataset.pg))));
      void pg;
    },
    controls(ctx) {
      const { host, state: st, step } = ctx;
      const n = pagesOf(step).length;
      const p = st.page || 0;
      const v = Viec.cua(step, p);
      const tong = Nac.tong(pagesOf(step)[p]);
      const c = [];
      const t = host.viecTiep && host.viecTiep();
      if (t) c.push({ label: `${t.chu} ›`, cls: "primary lg", fn: t.lam, tiep: true });
      if ((st.hien || 0) < tong && !(v && v.kieu === "doan")) c.push({ label: "Hiện hết trang", fn: () => host.setHien(tong) });
      if (v && v.kieu !== "doan" && st.phase === "open" && !(t && /kết quả/.test(t.chu))) c.push({ label: "Hiện kết quả của lớp", fn: () => host.reveal() });
      if (v && st.phase === "revealed" && ["tu", "dien"].includes(v.kieu)) c.push({ label: st.kq ? "Về nội dung trang" : "Xem kết quả của lớp", fn: () => host.patchState({ kq: !st.kq }) });
      if (v && st.phase !== "open") c.push({ label: "Mở nhận lại", fn: () => host.patchState({ phase: "open", kq: false, openedAt: L360.store.TS, dur: v.giay || 0 }, { [`pub/answers/${host.key()}`]: null }) });
      if (p > 0 || (st.hien || 0) > 0) c.push({ label: "‹ Lùi", fn: () => host.lui() });
      void n;
      return c;
    }
  });
  // Khung "Việc của em" trên màn chiếu
  function khungViec(ctx, v, n, cho) {
    const st = ctx.state;
    const kq = st.phase === "revealed" || ctx.mode === "live";
    const nl = ctx.nhan;
    let giua = "";
    if (v.kieu === "chon") {
      const c = Viec.demChon(ctx.subs, v.luaChon.length);
      const da = kq && st.phase === "revealed" ? (v.dapAn != null ? v.dapAn : ctx.answer && ctx.answer.dapAn) : null;
      giua = kq ? Man.hang(v.luaChon.map((t, i) => ({ k: u.letter(i), t: u.rich(t), n: c[i], dung: da === i })), n || 1, { diem: da != null }) : `<div class="vm-o">${v.luaChon.map((t, i) => `<div><span class="k">${u.letter(i)}</span>${u.rich(t)}</div>`).join("")}</div>`;
      if (st.phase === "revealed" && (v.giai || (ctx.answer && ctx.answer.giai))) giua += Man.giai("", u.rich(v.giai || ctx.answer.giai));
    }
    if (v.kieu === "doan" && cho === "phai") giua = `<div class="vm-o hoi">${(v.kho || v.o.map((x) => x.d)).slice().sort((a, b) => u.hash(a) - u.hash(b)).map((t) => `<div><span>${u.rich(t)}</span><i>?</i></div>`).join("")}</div>`;
    const dem = nl ? nl.vat.dem : "Đã gửi";
    const tong = Math.max(ctx.joined, n) || 1;
    return `<aside class="vm vm-${cho} vm-k-${v.kieu}"><div class="vm-d"><div><small>Việc của em</small><b>${u.rich(v.hoi)}</b></div>${st.phase === "open" && st.dur ? L360.NhanLop.vong("vm-g") : ""}</div>${giua}<div class="vm-t"><p><span>${dem}</span><b>${n}/${ctx.joined}</b></p>${nl ? L360.NhanLop.tienDo(nl, n, tong, { kieu: cho === "phai" && !giua ? "luoi" : "hang" }) : ""}</div></aside>`;
  }

  /* ---------------- Trắc nghiệm: 4 lựa chọn · Đúng/Sai 4 ý · Trả lời ngắn ---------------- */
  const KIND_LABEL = { mcq: "4 lựa chọn", tf: "Đúng/Sai", short: "Trả lời ngắn", fill: "Điền khuyết", sort: "Kéo thả phân loại" };
  /* --- Điền khuyết: đáp án đặt trong [[ ]] ngay trong đoạn văn; [[A|B]] = chấp nhận A hoặc B. --- */
  const fillParse = (text) => {
    const parts = [];
    const blanks = [];
    let last = 0;
    String(text || "").replace(/\[\[([^\]]+?)\]\]/g, (m, a, at) => {
      parts.push(String(text).slice(last, at));
      const alts = a.split("|").map((x) => x.trim()).filter(Boolean);
      blanks.push({ answer: alts[0] || "", accept: alts.slice(1) });
      last = at + m.length;
      return m;
    });
    parts.push(String(text || "").slice(last));
    return { parts, blanks };
  };
  // Xáo trộn cố định theo hạt giống (mọi máy thấy cùng một thứ tự).
  const shuf = (list, seed) => {
    let h = 2166136261;
    String(seed).split("").forEach((c) => (h = Math.imul(h ^ c.charCodeAt(0), 16777619)));
    const a = list.slice();
    for (let i = a.length - 1; i > 0; i--) {
      h = Math.imul(h ^ (h >>> 13), 1274126177);
      const j = Math.abs(h) % (i + 1);
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  };
  L360.fillParse = fillParse;
  // Kéo – thả bằng ngón tay/chuột (chạy trên iPad, laptop): chạm chọn rồi chạm đích, hoặc kéo thẳng vào đích.
  function dragChips(root, chipSel, dropSel, onDrop) {
    u.$$(chipSel, root).forEach((chip) => {
      chip.onpointerdown = (e) => {
        if (e.button > 0) return;
        if (e.pointerType !== "mouse" && chip.setPointerCapture && chip.hasPointerCapture && chip.hasPointerCapture(e.pointerId)) chip.releasePointerCapture(e.pointerId);
        const sx = e.clientX, sy = e.clientY;
        let ghost = null;
        const move = (ev) => {
          if (!ghost && Math.hypot(ev.clientX - sx, ev.clientY - sy) < 8) return;
          if (!ghost) {
            ghost = chip.cloneNode(true);
            ghost.classList.add("dd-ghost");
            document.body.appendChild(ghost);
            chip.classList.add("dd-src");
          }
          ghost.style.left = ev.clientX + "px";
          ghost.style.top = ev.clientY + "px";
          u.$$(dropSel, root).forEach((d) => d.classList.remove("dd-over"));
          const t = document.elementFromPoint(ev.clientX, ev.clientY);
          const d = t && t.closest(dropSel);
          if (d && root.contains(d)) d.classList.add("dd-over");
        };
        const up = (ev) => {
          window.removeEventListener("pointermove", move);
          window.removeEventListener("pointerup", up);
          window.removeEventListener("pointercancel", up);
          if (!ghost) return;
          ghost.remove();
          chip.classList.remove("dd-src");
          const t = document.elementFromPoint(ev.clientX, ev.clientY);
          const d = t && t.closest(dropSel);
          chip.dataset.dragged = "1";
          setTimeout(() => delete chip.dataset.dragged, 50);
          if (d && root.contains(d)) onDrop(chip, d);
        };
        window.addEventListener("pointermove", move);
        window.addEventListener("pointerup", up);
        window.addEventListener("pointercancel", up);
      };
    });
  }
  const TF_PTS = [0, 10, 25, 50, 100]; // thang điểm phần Đúng/Sai của đề thi tốt nghiệp THPT (×100)
  // Câu trả lời ngắn: dùng bộ chấm chung (bỏ đơn vị, "x =", hiểu phân số, luỹ thừa, sai số tol); bỏ thêm chữ dẫn "năm", "khoảng"…
  const DAN = /^\s*(?:vào\s+)?(?:năm|khoảng|tầm|là|được|bằng|thế kỉ|thế kỷ)\s+/i;
  const shortOk = (ans, v) => {
    if (v == null || String(v).trim() === "") return false;
    const q = { answer: ans.answer, accept: ans.accept, tol: ans.tol, donvi: ans.donvi || ans.unit };
    const C = L360.Pack && L360.Pack.dungNgan;
    if (!C) return [ans.answer].concat(ans.accept || []).some((x) => u.fold(x) === u.fold(v));
    if (C(q, v)) return true;
    const g = String(v).replace(DAN, "");
    const bo = (x) => String(x == null ? "" : x).replace(DAN, "");
    return C(Object.assign({}, q, { answer: bo(q.answer), accept: (q.accept || []).map(bo) }), g);
  };
  L360.shortOk = shortOk;
  const mang = (v, n) => (L360.Room ? L360.Room.mang(v, n) : Array.isArray(v) ? v : []);
  // Điểm từ đáp án đã công bố (dùng chung cho máy học sinh, màn chiếu, thống kê).
  L360.quizPoints = (ans, v) => {
    if (!ans || v == null) return 0;
    const k = ans.kind || "mcq";
    if (k === "tf") {
      const m = mang(v, (ans.answers || []).length);
      const n = (ans.answers || []).filter((a, i) => typeof a === "boolean" && m[i] === a).length;
      return (ans.answers || []).length === 4 ? TF_PTS[n] || 0 : Math.round((100 * n) / Math.max(1, (ans.answers || []).length));
    }
    if (k === "short") return shortOk(ans, v) ? 100 : 0;
    if (k === "fill" || k === "sort") {
      const n = (ans.answers || []).length;
      const m = mang(v, n);
      if (!n) return 0;
      const ok = ans.answers.filter((a, i) => (k === "fill" ? shortOk({ answer: a, accept: (ans.accept || [])[i] || [] }, m[i]) : m[i] === a)).length;
      return Math.round((100 * ok) / n);
    }
    return ans.answer != null && v === ans.answer ? 100 : 0;
  };
  // Số ô/mục đúng (dùng cho thống kê theo từng chỗ trống, từng mục phân loại).
  const partOk = (ans, v, i) => {
    const m = mang(v, (ans.answers || []).length);
    return ans.kind === "fill" ? m[i] != null && m[i] !== "" && shortOk({ answer: ans.answers[i], accept: (ans.accept || [])[i] || [] }, m[i]) : m[i] === ans.answers[i];
  };
  const qKind = (q) => (["tf", "short", "fill", "sort"].includes(q.kind) ? q.kind : "mcq");
  const hinhCau = (q) => (q.image ? { image: q.image, caption: q.caption || "", credit: q.credit || "" } : q.hinh && (q.hinh.kind === "image" || !q.hinh.kind) && q.hinh.src ? { image: q.hinh.src, caption: q.hinh.caption || "", credit: q.hinh.credit || q.hinh.nguon || "" } : null);
  const veHinh = (h, mode) => (h && h.kind && h.kind !== "image" ? `<div class="hq-h">${B.one(h, { mode })}</div>` : "");
  L360.registerType({
    type: "quiz",
    label: "Trắc nghiệm",
    icon: "✓",
    desc: "Chuỗi câu hỏi có giờ: 4 lựa chọn, Đúng/Sai 4 ý (chấm như đề thi tốt nghiệp), trả lời ngắn. Tự khoá khi hết giờ hoặc cả lớp đã nộp; có bảng xếp hạng. Không tính tốc độ.",
    autoLockWhenAll: true,
    fields: [
      { key: "timer", label: "Giây cho mỗi câu", kind: "number", hint: "Mặc định 20 (Đúng/Sai nên 45–60)" },
      { key: "questions", label: "Câu hỏi", kind: "questions" }
    ],
    template: () => ({
      type: "quiz",
      phase: "luyen-tap",
      title: "Thử thách nhanh",
      minutes: 6,
      timer: 20,
      questions: [
        { kind: "mcq", q: "Câu hỏi?", options: ["Phương án A", "Phương án B", "Phương án C", "Phương án D"], answer: 0, explain: "Giải thích ngắn." },
        { kind: "tf", q: "Đọc tư liệu và cho biết mỗi nhận định đúng hay sai.", statements: [{ text: "Nhận định thứ nhất", answer: true }, { text: "Nhận định thứ hai", answer: false }, { text: "Nhận định thứ ba", answer: true }, { text: "Nhận định thứ tư", answer: false }], explain: "" },
        { kind: "short", q: "Câu hỏi trả lời ngắn?", answer: "đáp án", accept: [], explain: "" },
        { kind: "fill", q: "Chọn từ thích hợp điền vào chỗ trống.", text: "Câu có [[đáp án 1]] và [[đáp án 2]].", bank: ["từ nhiễu"], explain: "" },
        { kind: "sort", q: "Xếp các mục vào đúng nhóm.", groups: ["Nhóm A", "Nhóm B"], items: [{ text: "mục 1", group: 0 }, { text: "mục 2", group: 1 }, { text: "mục 3", group: 0 }], explain: "" }
      ]
    }),
    normalize(s) {
      const CC = L360.Pack && L360.Pack.chuanCau;
      s.questions = (s.questions || []).filter((q) => q && typeof q === "object").map((q0) => {
        // Đáp án ghi bằng chữ cái, nguyên văn, "Đúng/Sai"… được hiểu ở một nơi (Pack.chuanCau); không hiểu thì để trống và báo
        let q = Object.assign({ explain: "" }, CC ? CC(q0) || q0 : q0);
        q.kind = qKind(q);
        if (q.kind === "mcq") q = Object.assign({ options: [] }, q);
        if (q.kind === "tf") q.statements = (q.statements || []).slice(0, 4).map((x) => (typeof x === "string" ? { text: x, answer: null } : { text: String(x.text || ""), answer: typeof x.answer === "boolean" ? x.answer : null }));
        if (q.kind === "short") q.accept = Array.isArray(q.accept) ? q.accept : q.accept ? [q.accept] : [];
        if (q.kind === "fill") {
          q.text = String(q.text || "");
          q.bank = (Array.isArray(q.bank) ? q.bank : q.bank ? String(q.bank).split(/[;,]/) : []).map((x) => String(x).trim()).filter(Boolean);
        }
        if (q.kind === "sort") {
          q.groups = (q.groups || []).map((g) => String(g || "")).slice(0, 4);
          q.items = (q.items || []).map((x) => (typeof x === "string" ? { text: x, group: 0 } : { text: String(x.text || ""), group: Math.max(0, Math.min(q.groups.length - 1, Number(x.group) || 0)) }));
        }
        return q;
      });
      s.timer = Number(s.timer) || 20;
    },
    validate(s, err, warn) {
      if (!s.questions || !s.questions.length) err("Chưa có câu hỏi.");
      (s.questions || []).forEach((q, i) => {
        const w = `Câu ${i + 1}`;
        if (!q.q) err(`${w} chưa có nội dung.`);
        if (q.loi && q.kind !== "short") err(`${w}: ${q.loi}.`);
        if (q.kind === "mcq") {
          if (!Array.isArray(q.options) || q.options.length < 2) err(`${w} cần ít nhất 2 phương án.`);
          else if (!q.loi && !q.opinion && !(q.answer != null && q.answer >= 0 && q.answer < q.options.length)) err(`${w}: chưa rõ đáp án đúng (chọn lại trong danh sách phương án).`);
        }
        if (q.kind === "tf" && (q.statements || []).length !== 4) err(`${w} (Đúng/Sai) cần đúng 4 ý a, b, c, d.`);
        if (q.kind === "short" && (q.answer == null || q.answer === "")) err(`${w} (trả lời ngắn) chưa có đáp án.`);
        if (q.kind === "fill") {
          const n = fillParse(q.text).blanks.length;
          if (!n) err(`${w} (điền khuyết): đặt đáp án trong dấu [[ ]] ngay trong đoạn văn "text".`);
          else if (n > 8) warn(`${w} (điền khuyết) có ${n} chỗ trống – nên tối đa 6.`);
        }
        if (q.kind === "sort") {
          if ((q.groups || []).filter(Boolean).length < 2) err(`${w} (phân loại) cần 2–4 nhóm ("groups").`);
          if ((q.items || []).length < 3) err(`${w} (phân loại) cần ít nhất 3 mục ("items").`);
          else if ((q.items || []).length > 10) warn(`${w} (phân loại) có hơn 10 mục – màn hình nhỏ sẽ chật.`);
        }
        if (q.kind === "mcq" && Array.isArray(q.options) && q.options.length === 4) {
          const ls = q.options.map((o) => String(o || "").trim().length);
          if (new Set(q.options.map((o) => String(o).trim().toLowerCase())).size < 4) err(`${w}: có hai phương án trùng nhau.`);
          if (Math.max(...ls) > 2.2 * Math.max(8, Math.min(...ls))) warn(`${w}: độ dài 4 phương án chênh lệch nhiều – học sinh dễ đoán đáp án; nên viết các phương án dài tương đương.`);
          if (q.options.some((o) => /tất cả (các )?(đáp án|phương án|ý) (trên )?(đều )?(đúng|sai)|cả [abcd], [abcd]/i.test(String(o)))) warn(`${w}: tránh phương án "Tất cả đều đúng/sai" – mỗi câu chỉ có MỘT đáp án đúng.`);
        }
        if (!q.explain) warn(`${w} chưa có giải thích đáp án.`);
      });
      if ((s.questions || []).length > 12) warn("Nhiều hơn 12 câu – cân nhắc tách thành 2 hoạt động.");
    },
    count: (s) => (s.questions || []).length,
    subKey: (s, st) => `${s.id}__q${st.q || 0}`,
    keys: (s) => (s.questions || []).map((q, i) => ({ key: `${s.id}__q${i}`, label: `${s.title} – Câu ${i + 1}${q.kind !== "mcq" ? ` (${KIND_LABEL[q.kind]})` : ""}` })),
    timerFor: (s, st) => {
      const q = (s.questions || [])[st.q || 0] || {};
      if (q.timer) return Number(q.timer);
      const base = Number(s.timer) || 20;
      return q.kind === "tf" ? Math.max(base, 45) : q.kind === "short" ? Math.max(base, 30) : q.kind === "fill" || q.kind === "sort" ? Math.max(base, 60) : base;
    },
    publicPayload(s, st) {
      const i = st.q || 0;
      const q = s.questions[i] || {};
      const h = hinhCau(q);
      const o = { q: i, total: s.questions.length, kind: q.kind, text: q.q || "", image: (h && h.image) || "", cap: (h && h.caption) || "", cre: (h && h.credit) || "", source: q.source || "" };
      if (q.hinh && q.hinh.kind && q.hinh.kind !== "image") o.hinh = L360.Pack.congKhai ? L360.Pack.congKhai({ blocks: [q.hinh] }).blocks[0] : q.hinh;
      if (q.kind === "mcq") o.options = q.options || [];
      if (q.kind === "tf") o.statements = (q.statements || []).map((x) => x.text);
      if (q.kind === "short") o.unit = q.unit || q.donvi || "";
      if (q.kind === "fill") {
        const f = fillParse(q.text);
        o.parts = f.parts;
        o.bank = shuf(f.blanks.map((b) => b.answer).concat(q.bank || []), s.id + i);
      }
      if (q.kind === "sort") {
        o.groups = q.groups || [];
        o.items = shuf((q.items || []).map((x, j) => ({ i: j, text: x.text })), s.id + i);
      }
      return o;
    },
    answerPayload(s, st) {
      const q = s.questions[st.q || 0] || {};
      const base = { kind: q.kind, explain: q.explain || "", ghiBai: q.ghiBai || "", goiLai: q.goiLai || null };
      if (q.kind === "tf") return Object.assign(base, { answers: (q.statements || []).map((x) => (typeof x.answer === "boolean" ? x.answer : "")) });
      if (q.kind === "short") return Object.assign(base, { answer: q.answer, accept: q.accept || [], tol: q.tol || 0, donvi: q.donvi || q.unit || "" });
      if (q.kind === "fill") {
        const f = fillParse(q.text);
        return Object.assign(base, { answers: f.blanks.map((b) => b.answer), accept: f.blanks.map((b) => b.accept) });
      }
      if (q.kind === "sort") return Object.assign(base, { answers: (q.items || []).map((x) => x.group) });
      return Object.assign(base, { answer: q.answer == null ? null : q.answer });
    },
    isCorrect(s, key, v) {
      const i = Number(String(key).split("__q")[1]);
      const q = s.questions[i];
      if (!q) return null;
      if (q.kind === "mcq" && q.answer == null) return null; // câu lấy ý kiến, không có đúng – sai
      return L360.quizPoints(this.answerPayload(s, { q: i }), v) === 100;
    },
    points(s, key, v) {
      const i = Number(String(key).split("__q")[1]);
      return L360.quizPoints(this.answerPayload(s, { q: i }), v);
    },
    describe(s, key, v) {
      const q = s.questions[Number(String(key).split("__q")[1])] || {};
      if (q.kind !== "mcq" && q.kind !== "short") v = mang(v, q.kind === "fill" ? fillParse(q.text).blanks.length : q.kind === "sort" ? (q.items || []).length : (q.statements || []).length);
      if (q.kind === "fill" && Array.isArray(v)) return v.map((x, i) => `(${i + 1}) ${x == null || x === "" ? "–" : x}`).join("; ");
      if (q.kind === "sort" && Array.isArray(v)) return (q.items || []).map((x, i) => `${x.text} → ${v[i] == null ? "–" : (q.groups || [])[v[i]] || "–"}`).join("; ");
      if (Array.isArray(v)) return v.map((x, i) => `${"abcd"[i]}:${x === true ? "Đ" : x === false ? "S" : "-"}`).join(" ");
      return typeof v === "number" ? u.letter(v) : v == null ? "" : String(v);
    },
    manDau: (ctx) => {
      const it = ctx.item;
      const s = ctx.step;
      if (!it || ctx.state.phase === "observe") return { tieuDe: s.title };
      const a = ctx.answer;
      if (a && !khongDiem(ctx)) {
        const t = a.kind === "short" ? String(a.answer) : a.kind === "mcq" && a.answer != null ? String((it.options || [])[a.answer] || "") : "";
        if (t) return { tieuDe: t.length <= 44 ? `Đáp án: ${t}` : `Đáp án: ${a.kind === "mcq" ? u.letter(a.answer) : ""}`, phu: `Câu ${it.q + 1}/${it.total}` };
      }
      return { tieuDe: `${s.title} · Câu ${it.q + 1}/${it.total}` };
    },
    student: {
      input(el, ctx) {
        const it = ctx.item || {};
        const kind = it.kind || "mcq";
        const nh = ctx.nhap;
        const nO = kind === "tf" ? (it.statements || []).length : kind === "fill" ? (it.parts || []).length - 1 : kind === "sort" ? (it.items || []).length : 0;
        let sel = nO ? mang(nh, nO).map((x) => (x === "" || x === -1 ? null : x)) : nh != null && typeof nh !== "object" ? nh : null;
        let act = kind === "sort" ? null : Math.max(0, nO ? sel.findIndex((x) => x == null) : 0); // ô trống / mục đang chọn
        const nhan = [kind === "mcq" ? "" : KIND_LABEL[kind], khongDiem(ctx) ? "Không chấm điểm" : ""].filter(Boolean).join(" · ");
        const tren = `${it.source ? B.one({ kind: "quote", text: it.source }) : ""}${it.image ? `<figure class="hq-a"><img src="${u.esc(it.image)}" alt="${u.esc(it.cap || "")}" data-xem></figure>` : ""}${veHinh(it.hinh, "student")}`;
        // Bài đang làm dở: hết giờ thì máy tự nộp phần đã chọn
        ctx.giu(() => {
          if (kind === "mcq") return sel;
          if (kind === "short") return sel && String(sel).trim() ? String(sel).trim() : null;
          return sel.some((x) => x != null) ? sel.map((x) => (x == null ? (kind === "fill" ? "" : -1) : x)) : null;
        });
        const ve = () => {
          let than = "";
          let xong = false;
          if (kind === "mcq") {
            than = HS.pa(it.options || [], { chon: sel });
            xong = sel != null;
          } else if (kind === "tf") {
            than = `<div class="hds">${(it.statements || [])
              .map((t, i) => `<div class="hd-r"><span class="k">${"abcd"[i]}</span><span class="hd-t">${u.rich(t)}</span><span class="hd-n"><button class="${sel[i] === true ? "on" : ""}" data-tf="${i}:1" aria-pressed="${sel[i] === true}">Đúng</button><button class="${sel[i] === false ? "on" : ""}" data-tf="${i}:0" aria-pressed="${sel[i] === false}">Sai</button></span></div>`)
              .join("")}</div>`;
            xong = sel.every((x) => x != null);
          } else if (kind === "fill") {
            const con = (it.bank || []).slice();
            sel.forEach((w) => {
              const j = w == null ? -1 : con.indexOf(w);
              if (j >= 0) con.splice(j, 1);
            });
            than = `<div class="fl-text">${(it.parts || [])
              .map((t, i) => u.rich(t) + (i < sel.length ? `<button class="fl-b ${sel[i] != null ? "full" : ""} ${act === i ? "act" : ""}" data-fb="${i}"><i>${i + 1}</i>${sel[i] != null ? u.rich(sel[i]) : "……"}</button>` : ""))
              .join("")}</div><div class="fl-bank">${con.map((w) => `<button class="dd-chip" data-fw="${u.esc(w)}">${u.rich(w)}</button>`).join("") || `<span class="hq-p">Đã dùng hết từ.</span>`}</div><p class="hq-p">Chạm chỗ trống rồi chạm từ, hoặc kéo từ vào chỗ trống. Chạm lại chỗ đã điền để bỏ.</p>`;
            xong = sel.every((x) => x != null);
          } else if (kind === "sort") {
            const chip = (x) => `<button class="dd-chip ${act === x.i ? "act" : ""}" data-si-it="${x.i}">${u.rich(x.text)}</button>`;
            const cho = (it.items || []).filter((x) => sel[x.i] == null);
            than = `<div class="so-pool">${cho.map(chip).join("") || `<span class="hq-p">Đã xếp hết. Kiểm tra lại rồi gửi.</span>`}</div>
              <div class="so-groups" style="--n:${(it.groups || []).length}">${(it.groups || [])
                .map((g, gi) => `<div class="so-g" data-sg="${gi}"><div class="so-gh">${u.rich(g)}</div><div class="so-gb">${(it.items || []).filter((x) => sel[x.i] === gi).map(chip).join("")}</div></div>`)
                .join("")}</div><p class="hq-p">Kéo từng mục vào nhóm, hoặc chạm mục rồi chạm nhóm. Chạm mục đã xếp để đưa về.</p>`;
            xong = sel.every((x) => x != null);
          } else {
            than = `<label class="hq-ng"><span>Câu trả lời của em${it.unit ? ` (đơn vị: ${u.esc(it.unit)})` : ""}</span><input id="sa" type="text" autocomplete="off" maxlength="120" value="${u.esc(sel == null ? "" : sel)}"></label>`;
            xong = !!(sel != null && String(sel).trim());
          }
          el.innerHTML = HS.khung(ctx, { nhan, hoi: u.rich(it.text), tren, than, tat: !xong, chi: kind === "mcq" || xong ? "" : "Làm đủ các ý rồi gửi. Hết giờ, máy tự nộp phần em đã làm." });
          const gui = () => {
            if (kind === "short") return sel != null && String(sel).trim() && ctx.submit(String(sel).trim());
            if (nO) return sel.every((x) => x != null) && ctx.submit(sel.slice());
            return sel != null && ctx.submit(sel);
          };
          u.$$("[data-opt]", el).forEach((b) => (b.onclick = () => ((sel = Number(b.dataset.opt)), ve())));
          if (kind === "fill") {
            const dat = (w, i) => {
              if (i == null || i < 0 || i >= sel.length) i = sel.findIndex((x) => x == null);
              if (i < 0) return;
              sel[i] = w;
              act = sel.findIndex((x) => x == null);
              ve();
            };
            u.$$("[data-fb]", el).forEach((b) => (b.onclick = () => {
              const i = Number(b.dataset.fb);
              if (sel[i] != null) sel[i] = null;
              act = i;
              ve();
            }));
            u.$$("[data-fw]", el).forEach((b) => (b.onclick = () => !b.dataset.dragged && dat(b.dataset.fw, act)));
            dragChips(el, "[data-fw]", "[data-fb]", (c, d) => dat(c.dataset.fw, Number(d.dataset.fb)));
          }
          if (kind === "sort") {
            u.$$("[data-si-it]", el).forEach((b) => (b.onclick = () => {
              if (b.dataset.dragged) return;
              const i = Number(b.dataset.siIt);
              if (sel[i] != null) (sel[i] = null), (act = null);
              else act = act === i ? null : i;
              ve();
            }));
            u.$$("[data-sg]", el).forEach((g) => (g.onclick = (e) => {
              if (act == null || e.target.closest("[data-si-it]")) return;
              sel[act] = Number(g.dataset.sg);
              act = null;
              ve();
            }));
            dragChips(el, "[data-si-it]", "[data-sg]", (c, d) => {
              sel[Number(c.dataset.siIt)] = Number(d.dataset.sg);
              act = null;
              ve();
            });
          }
          u.$$("[data-tf]", el).forEach((b) => (b.onclick = () => {
            const [i, v] = b.dataset.tf.split(":");
            sel[Number(i)] = v === "1";
            ve();
          }));
          const sa = u.$("#sa", el);
          if (sa) {
            sa.oninput = () => {
              sel = sa.value;
              u.$("[data-send]", el).disabled = !sel.trim();
            };
            sa.onkeydown = (e) => e.key === "Enter" && gui();
            if (!ctx.cham) sa.focus({ preventScroll: true });
          }
          u.$("[data-send]", el).onclick = gui;
        };
        ve();
      },
      // Bài em vừa gửi (hiện trong lúc chờ)
      bai(ctx) {
        const it = ctx.item || {};
        const v = ctx.sub && ctx.sub.v;
        if (it.kind === "short") return u.esc(v);
        if (it.kind === "tf") return mang(v, (it.statements || []).length).map((x, i) => `${"abcd"[i]}: ${x === true ? "Đúng" : x === false ? "Sai" : "–"}`).join(" · ");
        if (it.kind === "fill") return mang(v, (it.parts || []).length - 1).map((x) => u.esc(x || "–")).join(" · ");
        if (it.kind === "sort") return `${(it.items || []).length} mục đã xếp`;
        return typeof v === "number" ? `${u.letter(v)}. ${u.rich((it.options || [])[v] || "")}` : "";
      },
      result(el, ctx) {
        const it = ctx.item || {};
        const ans = ctx.answer;
        const kind = it.kind || "mcq";
        const mine = ctx.sub ? ctx.sub.v : null;
        const kd = khongDiem(ctx) || (ans && kind === "mcq" && ans.answer == null);
        const pts = ans && !kd ? L360.quizPoints(ans, mine) : 0;
        let than = "";
        if (kind === "mcq") than = HS.pa(it.options || [], { chon: mine, dung: ans && !khongDiem(ctx) ? ans.answer : null, tat: true });
        else if (kind === "tf") {
          const m = mang(mine, (it.statements || []).length);
          than = `<div class="hds">${(it.statements || [])
            .map((t, i) => {
              const a = ans && ans.answers ? ans.answers[i] : null;
              return `<div class="hd-r ${typeof a !== "boolean" ? "" : m[i] === a ? "dung" : "sai"}"><span class="k">${"abcd"[i]}</span><span class="hd-t">${u.rich(t)}</span><span class="hd-kq">Em: <b>${m[i] === true ? "Đúng" : m[i] === false ? "Sai" : "–"}</b>${typeof a !== "boolean" ? "" : `<br>Đáp án: <b>${a ? "Đúng" : "Sai"}</b>`}</span></div>`;
            })
            .join("")}</div>`;
        } else if (kind === "fill") {
          const m = mang(mine, (it.parts || []).length - 1);
          than = `<div class="fl-text">${(it.parts || [])
            .map((t, i) => {
              if (i >= (it.parts || []).length - 1) return u.rich(t);
              const ok = ans && partOk(ans, mine, i);
              return u.rich(t) + `<span class="fl-b full ${ans ? (ok ? "right" : "wrong") : ""}"><i>${i + 1}</i>${u.rich(m[i] == null || m[i] === "" ? "……" : m[i])}${ans && !ok ? ` <small>→ ${u.rich(ans.answers[i])}</small>` : ""}</span>`;
            })
            .join("")}</div>`;
        } else if (kind === "sort") {
          const m = mang(mine, (it.items || []).length);
          than = `<div class="so-groups" style="--n:${(it.groups || []).length}">${(it.groups || [])
            .map(
              (g, gi) =>
                `<div class="so-g"><div class="so-gh">${u.rich(g)}</div><div class="so-gb">${(it.items || [])
                  .filter((x) => m[x.i] === gi)
                  .map((x) => `<span class="dd-chip ${ans ? (partOk(ans, mine, x.i) ? "right" : "wrong") : ""}">${u.rich(x.text)}${ans && !partOk(ans, mine, x.i) ? ` <small>→ ${u.rich(it.groups[ans.answers[x.i]] || "")}</small>` : ""}</span>`)
                  .join("")}</div></div>`
            )
            .join("")}</div>`;
        } else than = `<div class="hx-b"><small>Em trả lời</small><div>${u.esc(mine == null ? "–" : mine)}</div></div>${ans ? `<div class="hx-b"><small>Đáp án</small><div>${u.rich(ans.answer)}</div></div>` : ""}`;
        const dai = !ans
          ? HS.dai("cho", mine == null ? "Em chưa gửi câu này" : "Đã nhận bài của em", "Chờ thầy cô công bố.")
          : kd
          ? HS.dai("cho", mine == null ? "Em chưa trả lời" : "Cảm ơn em đã nêu ý kiến", "")
          : mine == null
          ? HS.dai("cho", "Em chưa trả lời câu này", "Đọc lời giải để nắm bài nhé.")
          : pts === 100
          ? HS.dai("dung", "Chính xác!", `Điểm của em: ${ctx.myScore || 0}`)
          : pts
          ? HS.dai("phan", "Đúng một phần", `+${pts} điểm · tổng ${ctx.myScore || 0}`)
          : HS.dai("sai", "Chưa đúng", "Đọc lời giải bên dưới, câu sau sẽ tốt hơn.");
        const goi = ans && kind === "mcq" && !kd && typeof mine === "number" && mine !== ans.answer && ans.goiLai && ans.goiLai[mine];
        el.innerHTML = `<div class="hq hq-kq">${dai}<div class="hq-c nho">${u.rich(it.text)}</div><div class="hq-t">${than}</div>${ans ? HS.giai(khongDiem(ctx) ? "Gợi ý của thầy cô." : "Vì sao?", u.rich(ans.explain)) : ""}${goi ? HS.giai("Em thử trả lời:", u.rich(goi)) : ""}${ans && ans.ghiBai ? B.one({ kind: "note", text: ans.ghiBai }) : ""}</div>`;
      }
    },
    mo: (s) => {
      const n = (s.questions || []).length || s.count || 0;
      return [Man.gioY(Number(s.timer) || 0, n), khongDiem({ step: s }) ? "Không chấm điểm, em cứ nêu ý kiến của mình" : "Điểm không tính tốc độ, em cứ đọc kĩ"];
    },
    screen(el, ctx) {
      const it = ctx.item;
      const st = ctx.state;
      const s = ctx.step;
      if (!it || st.phase === "observe") return void (el.innerHTML = Man.mo(ctx, this.mo ? this.mo(ctx.full || s) : []));
      const kind = it.kind || "mcq";
      const n = Object.keys(ctx.subs || {}).length;
      const ans = ctx.answer;
      const kd = khongDiem(ctx) || (ans && kind === "mcq" && ans.answer == null);
      const xem = ans || ctx.mode === "live";
      const subs = u.vals(ctx.subs).map((x) => x.v);
      const cau = Man.cau(u.rich(it.text), xem || it.source || kind !== "mcq" ? "nho" : "");
      const nguon = it.source ? B.one({ kind: "quote", text: it.source }) : "";
      const hinh = it.image ? Man.anh({ image: it.image, caption: it.cap, credit: it.cre }) : veHinh(it.hinh, "screen");
      const dungCa = ans && !kd ? subs.filter((v) => L360.quizPoints(ans, v) === 100).length : 0;
      const tong = ans && !kd ? Man.tong(dungCa, n || 0, ctx.nhan ? ctx.nhan.vat.kq : "bạn trả lời đúng") : "";
      const giai = ans ? Man.giai(kd ? "Gợi ý của thầy cô." : kind === "mcq" ? `Vì sao ${u.letter(ans.answer)}?` : "Vì sao?", u.rich(ans.explain)) : "";
      const vo = ans && ans.ghiBai ? B.one({ kind: "note", text: ans.ghiBai }) : "";
      if (kind === "mcq") {
        const op = it.options || [];
        const cnt = countBy(ctx.subs, op.length);
        if (!xem) return void (el.innerHTML = hinh || nguon ? `${cau}<div class="mc-ca">${hinh || nguon}${Man.pa(op, { cot: 1 })}</div>` : cau + Man.pa(op));
        const hang = Man.hang(op.map((o, i) => ({ k: u.letter(i), t: u.rich(o), n: cnt[i], dung: !!(ans && !kd && ans.answer === i) })), n || 1, { diem: !!ans && !kd });
        const phai = ans ? `${hinh}${giai}${kd ? "" : Man.goiLai(cnt, ans.answer, op, ans.goiLai)}${vo}` : "";
        return void (el.innerHTML = (ans ? "" : cau) + Man.hai((ans ? tong || cau : "") + hang, phai));
      }
      let body = "";
      if (kind === "tf") {
        body = `<div class="mc-ds">${(it.statements || [])
          .map((t, i) => {
            const co = subs.map((v) => mang(v, (it.statements || []).length)[i]);
            const d = co.filter((x) => x === true).length, sai = co.filter((x) => x === false).length;
            const a = ans && ans.answers ? ans.answers[i] : null;
            return `<div class="mc-dr ${typeof a === "boolean" ? "dung" : ""}"><span class="k">${"abcd"[i]}</span><span class="mc-dt">${u.rich(t)}</span>${xem ? `<span class="mc-dn"><i class="${a === true ? "on" : ""}">Đúng <b>${d}</b></i><i class="${a === false ? "on" : ""}">Sai <b>${sai}</b></i></span>` : ""}</div>`;
          })
          .join("")}</div>`;
        const khoNhat = ans ? ans.answers.map((a, i) => [typeof a === "boolean" ? subs.filter((v) => mang(v, 4)[i] !== a).length : 0, i]).sort((x, y) => y[0] - x[0])[0] : null;
        const goi = ans && !kd && khoNhat && khoNhat[0] ? Man.goi(`${khoNhat[0]} bạn nhầm ý ${"abcd"[khoNhat[1]]}.`, "Mời một bạn chỉ ra chỗ dễ nhầm trong ý này.") : "";
        return void (el.innerHTML = cau + (ans ? "" : nguon) + (ans && (giai || vo) ? Man.hai(body, tong + giai + goi + vo, "rong") : body));
      }
      if (kind === "fill") {
        const np = (it.parts || []).length;
        body = `<div class="fl-text scr">${(it.parts || [])
          .map((t, i) => {
            if (i >= np - 1) return u.rich(t);
            const ok = ans ? subs.filter((v) => partOk(ans, v, i)).length : 0;
            return u.rich(t) + `<span class="fl-b ${ans ? "full right" : ""}"><i>${i + 1}</i>${ans ? u.rich(ans.answers[i]) + `<small> ${ok}/${n}</small>` : "……"}</span>`;
          })
          .join("")}</div>${ans ? "" : `<div class="fl-bank scr">${(it.bank || []).map((w) => `<span class="dd-chip">${u.rich(w)}</span>`).join("")}</div>`}`;
      } else if (kind === "sort") {
        body = ans
          ? `<div class="so-groups scr" style="--n:${(it.groups || []).length}">${(it.groups || [])
              .map(
                (g, gi) =>
                  `<div class="so-g"><div class="so-gh">${u.rich(g)}</div><div class="so-gb">${(it.items || [])
                    .filter((x) => ans.answers[x.i] === gi)
                    .map((x) => `<span class="dd-chip right">${u.rich(x.text)} <small>${subs.filter((v) => partOk(ans, v, x.i)).length}/${n}</small></span>`)
                    .join("")}</div></div>`
              )
              .join("")}</div>`
          : `<div class="so-pool scr">${(it.items || []).map((x) => `<span class="dd-chip">${u.rich(x.text)}</span>`).join("")}</div><div class="so-groups scr" style="--n:${(it.groups || []).length}">${(it.groups || []).map((g) => `<div class="so-g"><div class="so-gh">${u.rich(g)}</div></div>`).join("")}</div>`;
      } else {
        const g = Viec.gopTu(Object.fromEntries(Object.entries(ctx.subs || {}).map(([c, x]) => [c, { v: String(x.v == null ? "" : x.v) }])), 6);
        body = xem ? Man.hang(g.map((x) => ({ t: u.esc(x.t), n: x.n, dung: !!(ans && !kd && shortOk(ans, x.t)) })), n || 1, { diem: !!ans && !kd }) : hinh || `<p class="mc-trong">Các em gõ câu trả lời trên máy của mình.</p>`;
        if (ans && !g.length) body = `<p class="mc-trong">Chưa có bạn nào trả lời.</p>`;
      }
      el.innerHTML = cau + (ans ? "" : nguon) + (ans && (giai || tong) ? Man.hai(body, `${tong}${kind === "short" ? hinh : ""}${giai}${vo}`, "rong") : body);
    },
    host(el, ctx) {
      const s = ctx.step;
      const qi = ctx.state.q || 0;
      const q = s.questions[qi] || {};
      const n = Object.keys(ctx.subs || {}).length;
      const kd = khongDiem(ctx);
      let body = "";
      if (q.kind === "mcq") {
        const cnt = countBy(ctx.subs, (q.options || []).length);
        body = `${q.answer == null ? "" : `<p class="small muted">${kd ? "Gợi ý" : "Đáp án"} <b>${u.letter(q.answer)}</b></p>`}` + ui.bars((q.options || []).map((o, i) => ({ label: `${u.letter(i)}. ${u.rich(o)}`, value: cnt[i], correct: i === q.answer })), { total: n || 1 });
      } else if (q.kind === "tf") {
        const subs = u.vals(ctx.subs).map((x) => mang(x.v, (q.statements || []).length));
        body = `<table class="t">${(q.statements || [])
          .map((x, i) => `<tr><td><b>${"abcd"[i]}</b> ${u.rich(x.text)}</td><td class="num">${x.answer ? "Đ" : "S"}</td><td class="num">${u.pct(subs.filter((v) => v[i] === x.answer).length, n || 1)}% đúng</td></tr>`)
          .join("")}</table>`;
      } else if (q.kind === "fill" || q.kind === "sort") {
        const ans = L360.types.quiz.answerPayload(s, { q: qi });
        const subs = u.vals(ctx.subs).map((x) => x.v);
        const rows = q.kind === "fill" ? ans.answers.map((a, j) => [`(${j + 1})`, a]) : (q.items || []).map((x) => [x.text, (q.groups || [])[x.group] || ""]);
        body = `<table class="t">${rows.map((r, j) => `<tr><td>${u.rich(r[0])}</td><td><b>${u.rich(r[1])}</b></td><td class="num">${u.pct(subs.filter((v) => partOk(ans, v, j)).length, n || 1)}% đúng</td></tr>`).join("")}</table>`;
      } else {
        const ans = { answer: q.answer, accept: q.accept, tol: q.tol, donvi: q.donvi || q.unit };
        const ok = u.vals(ctx.subs).filter((x) => shortOk(ans, x.v)).length;
        body = `<p class="small muted">Đáp án: <b>${u.rich(q.answer)}</b>${(q.accept || []).length ? ` (chấp nhận: ${u.esc(q.accept.join(", "))})` : ""}${q.tol ? ` · sai số ${u.esc(q.tol)}` : ""} · ${ok}/${n} đúng</p><div class="small">${u
          .entries(ctx.subs)
          .map(([c, x]) => `<span class="pill ${shortOk(ans, x.v) ? "ok" : ""}">${u.esc(ctx.nameOf(c))}: ${u.esc(x.v)}</span>`)
          .join(" ")}</div>`;
      }
      el.innerHTML = `<p class="small muted">Câu ${qi + 1}/${s.questions.length} · ${KIND_LABEL[q.kind] || ""}</p><p><b>${u.rich(q.q)}</b></p>${body}${q.explain ? `<p class="small" style="margin-top:8px"><b>Lời giải.</b> ${u.rich(q.explain)}</p>` : ""}`;
    },
    controls(ctx) {
      const { host, state, step } = ctx;
      const q = state.q || 0;
      const last = q >= step.questions.length - 1;
      const kd = host.khongDiem;
      const c = [];
      if (state.phase === "observe") c.push({ label: `▶ Mở câu ${q + 1}`, cls: "primary", fn: () => host.open() });
      if (state.phase === "open") c.push({ label: "■ Khoá", cls: "dark", fn: () => host.lock() }, { label: "+10 giây", fn: () => host.addTime(10) });
      if (state.phase === "locked") c.push({ label: kd ? "✓ Hiện ý kiến của lớp" : "✓ Công bố đáp án", cls: "ok", fn: () => host.reveal() });
      if (state.phase === "revealed") {
        if (!last) c.push({ label: `Câu tiếp theo (${q + 2}) ›`, cls: "primary", fn: () => host.setQ(q + 1, true) });
        else if (!kd) c.push({ label: "Bảng xếp hạng", cls: "primary", fn: () => host.setScreen("board") });
        const e = (step.questions[q] || {}).explain;
        if (e && e.length > 260) c.push({ label: "Chiếu lời giải cỡ lớn", fn: () => host.showNote("Lời giải", e) });
      }
      if (q > 0 && state.phase !== "open") c.push({ label: "‹ Câu trước", fn: () => host.setQ(q - 1, false) });
      return c;
    }
  });

  /* ---------------- Hai vòng – học từ bạn ---------------- */
  L360.registerType({
    type: "poll2",
    label: "Hai vòng – học từ bạn",
    icon: "⇄",
    desc: "Vòng 1 tự chọn → trao đổi cặp → vòng 2 giữ hoặc đổi → công bố. Màn chiếu so sánh hai vòng: minh chứng học sinh tiến bộ ngay trong tiết.",
    autoLockWhenAll: false,
    fields: [
      { key: "question", label: "Câu hỏi", kind: "textarea" },
      { key: "options", label: "Phương án", kind: "options" },
      { key: "explain", label: "Giải thích đáp án", kind: "textarea" },
      { key: "card", label: "Thẻ ghi nhớ sau khi công bố", kind: "textarea" },
      { key: "timer", label: "Giây vòng 1, vòng 2", kind: "pair", hint: "Ví dụ 60 và 45" }
    ],
    template: () => ({ type: "poll2", phase: "hinh-thanh", title: "Em chọn gì?", minutes: 4, question: "Câu hỏi khái niệm dễ nhầm?", options: ["Phương án A", "Phương án B"], answer: 1, explain: "", card: "", timer: [60, 45] }),
    normalize(s) {
      s.options = (Array.isArray(s.options) ? s.options : []).map((o) => (o && typeof o === "object" ? String(o.text || o.label || "") : String(o)));
      // Đáp án có thể ghi bằng chữ cái hoặc nguyên văn; không khai đáp án là thăm dò ý kiến
      if (s.answer != null && s.answer !== "" && L360.Pack && L360.Pack.dapAn) s.answer = L360.Pack.dapAn(s);
      if (s.answer === "" || s.answer === undefined) s.answer = null;
      if (!Array.isArray(s.timer)) s.timer = [Number(s.timer) || 60, 45];
    },
    validate(s, err, warn) {
      if (!s.question) err("Chưa có câu hỏi.");
      if (!Array.isArray(s.options) || s.options.length < 2) err("Cần ít nhất 2 phương án.");
      if (s.answer != null && !(s.answer >= 0 && s.answer < (s.options || []).length)) err("Đáp án (answer) không khớp số phương án.");
      if (s.answer == null) warn("Không có đáp án đúng – hoạt động sẽ chạy như thăm dò ý kiến.");
    },
    subKey: (s, st) => `${s.id}__r${st.round === 2 ? 2 : 1}`,
    keys: (s) => [
      { key: `${s.id}__r1`, label: `${s.title} – vòng 1` },
      { key: `${s.id}__r2`, label: `${s.title} – vòng 2` }
    ],
    timerFor: (s, st) => (st.round === 2 ? Number(s.timer[1]) || 45 : Number(s.timer[0]) || 60),
    publicPayload: (s, st) => ({ question: s.question, options: s.options, round: st.round === 2 ? 2 : 1 }),
    answerPayload: (s) => ({ answer: s.answer == null ? null : s.answer, explain: s.explain || "", card: s.card || "", ghiBai: s.ghiBai || "", goiLai: s.goiLai || null }),
    luonCongBo: true,
    isCorrect: (s, key, v) => (s.answer == null ? null : v === s.answer),
    describe: (s, key, v) => (typeof v === "number" ? u.letter(v) : ""),
    manDau: (ctx) => ({ tieuDe: ctx.state.phase === "observe" ? ctx.step.title : `${ctx.step.title} · Vòng ${ctx.state.round === 2 ? 2 : 1}` }),
    mo: (s) => ["Vòng 1: em tự chọn, chưa trao đổi", "Trao đổi với bạn bên cạnh, nêu lí lẽ của mình", "Vòng 2: giữ hoặc đổi lựa chọn"],
    student: {
      input(el, ctx) {
        const it = ctx.item || {};
        const truoc = ctx.mine ? ctx.mine[`${ctx.step.id}__r1`] : null;
        let sel = typeof ctx.nhap === "number" ? ctx.nhap : it.round === 2 && typeof truoc === "number" ? truoc : null;
        ctx.giu(() => sel);
        const ve = () => {
          el.innerHTML = HS.khung(ctx, {
            nhan: it.round === 2 ? "Vòng 2 · giữ hoặc đổi sau khi trao đổi" : "Vòng 1 · em tự chọn",
            hoi: u.rich(it.question),
            than: HS.pa(it.options || [], { chon: sel }),
            tat: sel == null,
            nut: it.round === 2 ? (sel === truoc ? "Giữ lựa chọn" : "Đổi lựa chọn") : null
          });
          u.$$("[data-opt]", el).forEach((b) => (b.onclick = () => ((sel = Number(b.dataset.opt)), ve())));
          u.$("[data-send]", el).onclick = () => sel != null && ctx.submit(sel);
        };
        ve();
      },
      bai: (ctx) => (ctx.sub && typeof ctx.sub.v === "number" ? `${u.letter(ctx.sub.v)}. ${u.rich(((ctx.item || {}).options || [])[ctx.sub.v] || "")}` : ""),
      result(el, ctx) {
        const it = ctx.item || {};
        const ans = ctx.answer;
        const mine = ctx.sub ? ctx.sub.v : null;
        const co = ans && ans.answer != null && !khongDiem(ctx);
        const dai = co
          ? mine === ans.answer
            ? HS.dai("dung", "Chính xác!", "")
            : HS.dai(mine == null ? "cho" : "sai", mine == null ? "Em chưa chọn ở vòng này" : "Chưa đúng", "Đọc lời giải để hiểu vì sao.")
          : HS.dai("cho", ans ? "Cảm ơn em đã nêu ý kiến" : it.round === 1 ? "Trao đổi với bạn bên cạnh" : "Đã nhận lựa chọn của em", ans ? "" : it.round === 1 ? "Nói cho bạn nghe vì sao em chọn như vậy, rồi nghe lí lẽ của bạn." : "Chờ thầy cô công bố.");
        el.innerHTML = `<div class="hq hq-kq">${dai}<div class="hq-c nho">${u.rich(it.question)}</div><div class="hq-t">${HS.pa(it.options || [], { chon: mine, dung: co ? ans.answer : null, tat: true })}</div>
          ${ans ? HS.giai("Vì sao?", u.rich(ans.explain)) : ""}${ans && ans.card ? B.one({ kind: "conclusion", title: "Thẻ ghi nhớ", text: ans.card }) : ""}${ans && ans.ghiBai ? B.one({ kind: "note", text: ans.ghiBai }) : ""}</div>`;
      }
    },
    screen(el, ctx) {
      const it = ctx.item;
      const s = ctx.step;
      const d = ctx.data;
      const st = ctx.state;
      if (!it || st.phase === "observe") return void (el.innerHTML = Man.mo(ctx, this.mo(s)));
      const op = it.options || [];
      const s1 = (d.subs && d.subs[`${s.id}__r1`]) || {};
      const s2 = (d.subs && d.subs[`${s.id}__r2`]) || {};
      const ans = ctx.answer || null;
      const n1 = Object.keys(s1).length, n2 = Object.keys(s2).length;
      const c1 = countBy(s1, op.length), c2 = countBy(s2, op.length);
      const co = ans && ans.answer != null && !khongDiem(ctx);
      const hai = n2 > 0; // chưa làm vòng 2 thì không vẽ cột vòng 2
      if (st.phase === "open" && ctx.mode !== "live") return void (el.innerHTML = Man.cau(u.rich(it.question)) + Man.pa(op));
      const cot = (n, t, cls) => `<div class="mv-r ${cls}"><small>${cls === "r1" ? "Vòng 1" : "Vòng 2"}</small><span><i style="width:${n ? Math.max(3, u.pct(n, t || 1)) : 0}%"></i></span><b>${n}</b></div>`;
      const hang = hai
        ? `<div class="mk-l">${op.map((o, i) => `<div class="mk mv ${co && ans.answer === i ? "dung" : ""} ${co && ans.answer !== i ? "mo" : ""}"><span class="k">${u.letter(i)}</span><div class="mk-g"><div class="mk-t"><span>${u.rich(o)}</span>${co && ans.answer === i ? `<i class="mk-d">${Man.TICK}</i>` : ""}</div>${cot(c1[i], n1, "r1")}${cot(c2[i], n2, "r2")}</div></div>`).join("")}</div>`
        : Man.hang(op.map((o, i) => ({ k: u.letter(i), t: u.rich(o), n: c1[i], dung: !!(co && ans.answer === i) })), n1 || 1, { diem: !!co });
      const doi = hai ? Object.keys(s2).filter((c) => s1[c] && s1[c].v !== s2[c].v).length : 0;
      const phai = ans ? `${Man.giai(co ? `Vì sao ${u.letter(ans.answer)}?` : "Lời bàn.", u.rich(ans.explain))}${hai && doi ? Man.goi(`${doi} bạn đổi lựa chọn.`, "Điều gì đã thuyết phục em?") : co ? Man.goiLai(hai ? c2 : c1, ans.answer, op, ans.goiLai) : ""}${ans.card && !ans.explain ? B.one({ kind: "conclusion", title: "Thẻ ghi nhớ", text: ans.card }) : ""}` : hai && doi ? Man.goi(`${doi} bạn đổi lựa chọn.`, "Mời một bạn kể điều gì làm em đổi ý.") : "";
      el.innerHTML = Man.cau(u.rich(it.question), "nho") + Man.hai(hang, phai);
    },
    host(el, ctx) {
      const s = ctx.step;
      const d = ctx.data;
      const s1 = (d.subs && d.subs[`${s.id}__r1`]) || {};
      const s2 = (d.subs && d.subs[`${s.id}__r2`]) || {};
      el.innerHTML = `<p><b>${u.rich(s.question)}</b></p><p class="small muted">Đáp án: <b>${s.answer == null ? "không có (thăm dò ý kiến)" : u.letter(s.answer)}</b></p>${ui.pairBars(
        s.options.map((o, i) => `${u.letter(i)}. ${u.rich(o)}`),
        countBy(s1, s.options.length),
        countBy(s2, s.options.length),
        Object.keys(s1).length || 1,
        Object.keys(s2).length || 1,
        s.answer
      )}${s.explain ? `<p class="small"><b>Lời giải.</b> ${u.rich(s.explain)}</p>` : ""}${s.card ? `<div class="small md"><b>Thẻ ghi nhớ.</b>${ui.md(s.card)}</div>` : ""}`;
    },
    controls(ctx) {
      const { host, state, step } = ctx;
      const c = [];
      const r = state.round === 2 ? 2 : 1;
      if (state.phase === "observe") c.push({ label: "▶ Mở vòng 1", cls: "primary", fn: () => host.open() });
      if (state.phase === "open") c.push({ label: "■ Khoá", cls: "dark", fn: () => host.lock() }, { label: "+15 giây", fn: () => host.addTime(15) });
      if (state.phase === "locked" && r === 1) c.push({ label: "↻ Mở vòng 2", cls: "primary", fn: () => host.round2() }, { label: "✓ Công bố ngay", fn: () => host.reveal() });
      if (state.phase === "locked" && r === 2) c.push({ label: "✓ Công bố", cls: "ok", fn: () => host.reveal() });
      if (state.phase === "revealed" && step.card) c.push({ label: "Chiếu thẻ ghi nhớ", fn: () => host.showNote("Thẻ ghi nhớ", step.card) });
      return c;
    }
  });

  /* ---------------- Trả lời ngắn / Phiếu thoát ---------------- */
  L360.registerType({
    type: "text",
    label: "Viết ngắn / Phiếu thoát",
    icon: "✎",
    desc: "Học sinh viết câu trả lời có giới hạn từ (phân tích tư liệu, nêu ý kiến, phiếu thoát); tự đánh giá 3 mức; giáo viên gắn ★ bài hay để chiếu; màn chiếu có đám mây từ.",
    fields: [
      { key: "question", label: "Câu hỏi / nhiệm vụ", kind: "textarea" },
      { key: "source", label: "Tư liệu kèm theo (không bắt buộc)", kind: "textarea" },
      { key: "maxWords", label: "Giới hạn số từ", kind: "number" },
      { key: "placeholder", label: "Câu mở đầu gợi ý", kind: "text", hint: "Ví dụ: Tôi muốn thế hệ tương lai hiểu rằng…" },
      { key: "selfAssess", label: "Có tự đánh giá 3 mức", kind: "bool" },
      { key: "askDoubt", label: "Hỏi điều còn băn khoăn", kind: "bool" },
      { key: "sample", label: "Gợi ý đáp án (công bố sau)", kind: "textarea" },
      { key: "timer", label: "Thời gian (giây)", kind: "number" }
    ],
    template: () => ({ type: "text", phase: "van-dung", title: "Phiếu thoát", minutes: 3, question: "Điều quan trọng nhất em học được hôm nay là gì?", maxWords: 40, selfAssess: true, askDoubt: true, timer: 120 }),
    normalize(s) {
      s.maxWords = Number(s.maxWords) || 40;
    },
    validate(s, err) {
      if (!s.question) err("Chưa có câu hỏi.");
    },
    publicPayload: (s) => ({
      question: s.question,
      source: s.source || "",
      media: s.media && (s.media.image || s.media.src) ? { image: s.media.image || s.media.src, caption: s.media.caption || "", credit: s.media.credit || "" } : null,
      maxWords: s.maxWords,
      placeholder: s.placeholder || "",
      selfAssess: !!s.selfAssess,
      selfLabels: s.selfLabels || ["Chưa vững", "Khá vững", "Rất vững"],
      askDoubt: !!s.askDoubt
    }),
    answerPayload: (s) => ({ sample: s.sample || "", ghiBai: s.ghiBai || "" }),
    describe: (s, key, v) => (v ? `${v.text || ""}${v.level ? ` [tự đánh giá ${v.level}/3]` : ""}${v.doubt ? ` [băn khoăn: ${v.doubt}]` : ""}` : ""),
    mo: (s) => [s.maxWords ? `Viết tối đa ${s.maxWords} từ` : "", s.selfAssess ? "Tự đánh giá mức hiểu bài" : "", "Bài hay được chiếu cho cả lớp, không nêu tên"],
    student: {
      input(el, ctx) {
        const it = ctx.item || {};
        const prev = (ctx.sub && ctx.sub.v) || (ctx.nhap && typeof ctx.nhap === "object" ? ctx.nhap : {}) || {};
        let level = prev.level || 0;
        const mau = String(it.placeholder || "").trim();
        el.innerHTML = HS.khung(ctx, {
          nhan: "Viết ngắn",
          hoi: u.rich(it.question),
          tren: `${it.media ? `<figure class="hq-a"><img src="${u.esc(it.media.image)}" alt="${u.esc(it.media.caption)}" data-xem></figure>` : ""}${it.source ? B.one({ kind: "quote", text: it.source }) : ""}`,
          than: `${ui.textarea("ta", { value: prev.text || (mau ? mau + " " : ""), max: it.maxWords, rows: 5 })}
          ${it.selfAssess ? `<p class="hq-l">Em tự đánh giá mức hiểu bài</p><div class="ho-m">${it.selfLabels.map((l, i) => `<button class="${level === i + 1 ? "on" : ""}" data-lv="${i + 1}" aria-pressed="${level === i + 1}">${u.esc(l)}</button>`).join("")}</div>` : ""}
          ${it.askDoubt ? `<label class="hq-ng"><span>Điều em còn băn khoăn (không bắt buộc)</span><input type="text" id="doubt" maxlength="160" value="${u.esc(prev.doubt || "")}"></label>` : ""}`,
          chi: "Máy tự lưu khi em gõ. Hết giờ, máy tự nộp phần em đã viết."
        });
        ui.bindWordCount(el);
        const lay = () => {
          const text = u.$("#ta", el) ? u.$("#ta", el).value.trim() : "";
          if (!text || text === mau) return null;
          const v = { text: text.slice(0, 3000) };
          if (level) v.level = level;
          const d = u.$("#doubt", el);
          if (d && d.value.trim()) v.doubt = d.value.trim();
          return v;
        };
        ctx.giu(lay);
        u.$$("[data-lv]", el).forEach((b) => (b.onclick = () => {
          level = Number(b.dataset.lv);
          u.$$("[data-lv]", el).forEach((x) => (x.classList.toggle("on", x === b), x.setAttribute("aria-pressed", x === b)));
        }));
        u.$("[data-send]", el).onclick = () => {
          const v = lay();
          if (!v) return u.toast("Em hãy viết câu trả lời.", "bad");
          if (u.words(v.text) > it.maxWords) return u.toast(`Em rút gọn còn tối đa ${it.maxWords} từ nhé.`, "bad");
          if (it.selfAssess && !level) return u.toast("Em chọn mức tự đánh giá nhé.", "bad");
          ctx.submit(v);
        };
      },
      bai: (ctx) => (ctx.sub && ctx.sub.v ? u.rich(ctx.sub.v.text || "") : ""),
      result(el, ctx) {
        const it = ctx.item || {};
        const v = (ctx.sub && ctx.sub.v) || null;
        const ans = ctx.answer;
        el.innerHTML = `<div class="hq hq-kq">${v ? HS.dai(ctx.featured ? "dung" : "cho", ctx.featured ? "Bài của em được chọn để chiếu" : "Đã nhận bài của em", ctx.featured ? "" : "Nhìn lên màn chiếu để nghe cả lớp chia sẻ.") : HS.dai("cho", "Em chưa nộp bài này", "")}<div class="hq-c nho">${u.rich(it.question)}</div>
          ${v ? `<div class="hx-b"><small>Bài của em</small><div>${u.rich(v.text)}</div></div>` : ""}
          ${ans && ans.sample ? B.one({ kind: "conclusion", title: "Gợi ý đáp án", text: ans.sample }) : ""}${ans && ans.ghiBai ? B.one({ kind: "note", text: ans.ghiBai }) : ""}</div>`;
      }
    },
    screen(el, ctx) {
      const it = ctx.item;
      const st = ctx.state;
      if (!it || st.phase === "observe") return void (el.innerHTML = Man.mo(ctx, this.mo(ctx.full || ctx.step)));
      const texts = u.vals(ctx.subs).map((s) => s.v && s.v.text).filter(Boolean);
      const feat = u.vals(ctx.featured).filter((x) => typeof x === "string");
      const ans = ctx.answer;
      const cau = Man.cau(u.rich(it.question), st.phase === "open" && !it.media && !it.source ? "" : "nho");
      if (st.phase === "open" && ctx.mode !== "live") return void (el.innerHTML = `${cau}${it.media ? Man.anh(it.media) : it.source ? B.one({ kind: "quote", text: it.source }) : `<p class="mc-trong">Các em viết trên máy, tối đa ${it.maxWords} từ.</p>`}`);
      // Từ khoá của lớp: bỏ chữ có sẵn trong câu hỏi, câu mở đầu
      const bo = `${it.question} ${it.placeholder}`;
      let muc = "";
      if (it.selfAssess) {
        const c = [0, 0, 0];
        u.vals(ctx.subs).forEach((s) => s.v && c[s.v.level - 1] != null && c[s.v.level - 1]++);
        if (c.some(Boolean)) muc = `<div class="mc-muc"><p>Cả lớp tự đánh giá</p>${Man.hang(it.selfLabels.map((l, i) => ({ t: u.esc(l), n: c[i] })), texts.length || 1, { diem: false })}</div>`;
      }
      const trai = feat.length ? Man.noi(feat.slice(0, 3)) : Man.tu(cumTu(texts, bo, 18));
      el.innerHTML = cau + Man.hai(trai, `${ans && ans.sample ? Man.giai("Gợi ý.", u.rich(ans.sample)) : ""}${muc}`, feat.length ? "" : "rong");
    },
    host(el, ctx) {
      const { host, data, key } = ctx;
      const roster = data.roster || {};
      const feats = (data.pub && data.pub.featured && data.pub.featured[key]) || {};
      const list = u.entries(ctx.subs).sort((a, b) => a[0].localeCompare(b[0]));
      el.innerHTML = list.length
        ? `<div class="col" style="gap:8px">${list
            .map(
              ([c, s]) => `<div class="row nowrap" style="align-items:flex-start;border-bottom:1px solid var(--line);padding-bottom:8px">
          <button class="btn sm ${feats[c] ? "primary" : ""}" data-feat="${u.esc(c)}" title="Gắn ★ để chiếu">★</button>
          <div class="grow"><b>${u.esc(c)}</b> <span class="muted small">${u.esc((roster[c] || {}).name || "")}${s.v && s.v.level ? ` · tự đánh giá ${Number(s.v.level)}/3` : ""}${s.n ? " · máy tự nộp khi hết giờ" : ""}</span><br>${u.esc((s.v && s.v.text) || "")}${
                s.v && s.v.doubt ? `<br><span class="small" style="color:var(--warn)">Băn khoăn: ${u.esc(s.v.doubt)}</span>` : ""
              }</div></div>`
            )
            .join("")}</div>`
        : `<p class="muted">Chưa có bài nộp.</p>`;
      u.$$("[data-feat]", el).forEach((b) => (b.onclick = () => host.feature(ctx.key, b.dataset.feat, ((ctx.subs[b.dataset.feat] || {}).v || {}).text)));
    }
  });

  /* Từ khoá trong các bài viết: ưu tiên cụm hai tiếng (văn minh, chữ viết…), bỏ chữ của câu hỏi và hư từ. */
  const HU = new Set("và là của có những các một cho được trong với đã không người này đó thì mà để từ ra vào khi như về nên cũng rất lại hơn đến theo nhiều nhưng sẽ bị do vì nơi còn hay hoặc tôi em mình chúng ta họ nó ở trên dưới bạn thầy cô lớp phải cần thấy điều gì nào sao rằng muốn nếu bằng qua giúp làm biết luôn".split(" "));
  function cumTu(texts, bo, n) {
    const tach = (t) => String(t || "").toLocaleLowerCase("vi").split(/[.,;:!?()"“”'‘’…\n–—/\\[\]{}]+/).map((c) => c.split(/\s+/).filter(Boolean));
    const cam = new Set();
    tach(bo).forEach((c) => c.forEach((w, i) => (cam.add(w), i && cam.add(c[i - 1] + " " + w))));
    const d = {};
    texts.forEach((t) => {
      const thay = new Set();
      tach(t).forEach((c) => {
        for (let i = 0; i < c.length; i++) {
          const a = c[i], b = c[i + 1];
          if (b && !HU.has(a) && !HU.has(b) && !cam.has(a + " " + b) && !/^\d+$/.test(a + b)) thay.add(a + " " + b);
        }
      });
      thay.forEach((x) => (d[x] = (d[x] || 0) + 1));
    });
    let l = Object.entries(d).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
    // Bỏ cụm chồng lên cụm phổ biến hơn ("minh ai" khi đã có "văn minh", "ai cập")
    const ra = [];
    const dau = new Set(), cuoi = new Set();
    l.forEach(([x, k]) => {
      const [a, b] = x.split(" ");
      if (ra.length < n && !(cuoi.has(a) || dau.has(b))) ra.push({ t: x, n: k }), dau.add(a), cuoi.add(b);
    });
    return ra;
  }
  L360.cumTu = cumTu;
})();
