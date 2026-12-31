/* Trang “Ảnh / PDF → Word”: đọc chữ tiếng Việt trong ảnh chụp, ảnh quét, PDF (kể cả PDF toàn ảnh), dựng lại đề / văn bản,
   nhận đáp án tô đỏ – gạch chân, xuất Word kèm bảng đáp án. Mọi xử lí chạy trên máy, không tải tệp lên mạng.
   Khung xem trước sửa được trực tiếp (js/core/suavanban.js), sửa tới đâu tự lưu trên máy tới đó (js/core/banword.js), tệp Word xuất ra là bản đã sửa. */
(function () {
  const L360 = window.L360;
  const u = L360.u;
  const ic = L360.icon;
  const A = L360.AnhWord;
  const app = u.$("#app");
  let teacher = null;
  const OPT_KEY = "l360:anhword:opt";
  const saved = (() => {
    try {
      return JSON.parse(localStorage.getItem(OPT_KEY) || "{}");
    } catch (e) {
      return {};
    }
  })();
  const st = {
    src: saved.src === "pdf" ? "pdf" : "img",
    mode: saved.mode || "auto", // auto | de | vb
    key: saved.key !== false,
    keepMarks: !!saved.keepMarks,
    sort: saved.sort !== false,
    showLow: true,
    files: [], // { file, pages: [{ma, name, canvas, raw, thumb, res, status, err}] }; trang của bản mở lại: {ma, name, thumb, cu: true, ocr, conf, w, h}
    order: [], // [fileIdx, pageIdx]
    busy: false,
    doc: null, // văn bản đang có trong khung: { blocks, exam, answers, warn, da, moKhoa }
    ban: null, // khung sửa của văn bản ấy, xem moKhung()
    sorted: false
  };
  const saveOpt = () => {
    try {
      localStorage.setItem(OPT_KEY, JSON.stringify({ src: st.src, mode: st.mode, key: st.key, keepMarks: st.keepMarks, sort: st.sort }));
    } catch (e) {}
  };
  const pages = () => st.order.map(([f, p]) => st.files[f] && st.files[f].pages[p]).filter(Boolean);
  const xong = (p) => !!(p.res || p.cu); // trang đã đọc
  const laOcr = (p) => (p.res ? !!p.res.ocr : !!p.ocr);
  const fmtSize = (n) => (n > 1048576 ? (n / 1048576).toFixed(1).replace(".", ",") + " MB" : Math.max(1, Math.round(n / 1024)) + " KB");

  function render() {
    if (st.ban) st.ban.giay.dataset.y = st.ban.giay.scrollTop;
    app.innerHTML =
      L360.shell.topbar(`${L360.shell.modeBadge()}${L360.shell.userMenu(teacher)}`, { sub: "Chuyển ảnh, PDF sang Word", nav: "anhword" }) +
      `<main class="wrap" style="max-width:1180px">
        <h1 style="margin-bottom:4px">Chuyển ảnh, PDF sang Word</h1>
        <p class="muted" style="margin:0 0 16px">Đọc chữ tiếng Việt trong ảnh chụp, ảnh quét hoặc tệp PDF (kể cả PDF gồm toàn ảnh) rồi dựng lại thành Word, sửa được ngay trong khung xem trước. Với đề kiểm tra: giữ cấu trúc câu – phương án, tự nhận đáp án tô đỏ hoặc gạch chân và thêm bảng đáp án ở cuối. Tệp được xử lí ngay trên máy, không tải lên mạng.</p>
        <section class="card aw-ds hidden" id="awDs"></section>
        <div class="grid aw-grid">
          <section class="card"><div class="row" style="justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap"><h2 style="margin:0">1. Chọn tệp</h2>
              <div class="seg" id="awSrc"><button data-src="img" class="${st.src === "img" ? "on" : ""}">${ic("image")} Ảnh → Word</button><button data-src="pdf" class="${st.src === "pdf" ? "on" : ""}">${ic("doc")} PDF → Word</button></div></div>
            <label class="bg-drop" id="awDrop" style="margin-top:12px"><input type="file" id="awFile" accept="${st.src === "pdf" ? ".pdf,application/pdf" : "image/*"}" multiple hidden>${ic("upload")}
              <b>${st.src === "pdf" ? "Chọn hoặc kéo thả tệp PDF" : "Chọn hoặc kéo thả ảnh (JPG, PNG…)"}</b>
              <span class="small muted">${st.src === "pdf" ? "PDF có chữ: lấy chữ trực tiếp. PDF gồm ảnh chụp/quét: tự đọc chữ trong ảnh." : "Chọn được nhiều ảnh cùng lúc – mỗi ảnh là một trang. Ảnh rõ, thẳng, đủ sáng cho kết quả tốt nhất."}</span></label>
            <div id="awPages" style="margin-top:12px">${pagesHtml()}</div>
          </section>
          <section class="card"><h2 style="margin-top:0">2. Tuỳ chọn</h2>
            <p class="small" style="margin:0 0 6px;font-weight:650">Nội dung là</p>
            <div class="seg sm" id="awMode">${[["auto", "Tự nhận biết"], ["de", "Đề kiểm tra"], ["vb", "Văn bản thường"]].map(([k, t]) => `<button data-mode="${k}" class="${st.mode === k ? "on" : ""}">${t}</button>`).join("")}</div>
            <label class="row nowrap small" style="gap:8px;margin-top:14px"><input type="checkbox" id="awKey" ${st.key ? "checked" : ""}> Thêm bảng đáp án ở cuối đề</label>
            <label class="row nowrap small" style="gap:8px;margin-top:8px"><input type="checkbox" id="awKeep" ${st.keepMarks ? "checked" : ""}> Giữ tô đỏ, gạch chân đáp án trong đề <span class="tiny muted">(để đưa vào Trộn đề)</span></label>
            <label class="row nowrap small" style="gap:8px;margin-top:8px"><input type="checkbox" id="awSort" ${st.sort ? "checked" : ""}> Tự xếp thứ tự ảnh theo phần và số câu</label>
            <button class="btn primary lg block" id="awGo" style="margin-top:16px" ${pages().length && !st.busy ? "" : "disabled"}>${ic("doc")} Chuyển sang Word</button>
            <div id="awProg" class="aw-prog ${st.busy ? "" : "hidden"}"><div class="aw-bar"><i style="width:0%"></i></div><p class="small muted" style="margin:6px 0 0"></p></div>
            <p class="tiny muted" style="margin:12px 0 0">Lần đầu dùng, máy tải bộ đọc chữ tiếng Việt (~6 MB), các lần sau dùng ngay. Mỗi trang đọc trong khoảng 5–10 giây.</p>
          </section>
        </div>
        <div id="awCho"></div>
      </main>` +
      L360.shell.footer();
    L360.shell.bindUserMenu(teacher);
    bind();
    if (st.ban) {
      const y = st.ban.giay.dataset.y || 0; // tháo khung ra khỏi trang rồi gắn lại thì chỗ cuộn mất, phải đặt lại
      u.$("#awCho").replaceWith(st.ban.hop);
      st.ban.giay.scrollTop = y;
    } else veDs();
  }
  function pagesHtml() {
    const ps = pages();
    if (!ps.length) return `<p class="small muted" style="margin:0">Chưa chọn tệp.</p>`;
    return (
      (st.sorted ? `<p class="tiny" style="margin:0 0 8px;color:var(--g-ink)">${ic("check")} Đã tự xếp lại thứ tự ảnh theo phần và số câu – kiểm tra lại, dùng nút ↑ ↓ nếu cần.</p>` : "") +
      `<div class="aw-thumbs">${ps
        .map(
          (p, i) => `<div class="aw-th ${p.err ? "bad" : xong(p) ? "ok" : p.status ? "doing" : ""}"><div class="aw-img">${p.thumb ? `<img src="${p.thumb}" alt="">` : ""}<span class="aw-no">${i + 1}</span></div>
          <div class="aw-meta"><b class="ellipsis" title="${u.esc(p.name)}">${u.esc(p.name)}</b><span class="tiny muted">${p.err ? `<span style="color:var(--bad)">${u.esc(p.err)}</span>` : xong(p) ? (laOcr(p) ? `Đã đọc · độ tin cậy ${(p.res || p).conf}%` : "PDF có chữ · lấy trực tiếp") : p.status || "Chờ đọc"}</span></div>
          <div class="aw-ops"><button class="btn sm ghost" data-up="${i}" ${i ? "" : "disabled"} title="Lên trước">↑</button><button class="btn sm ghost" data-down="${i}" ${i < ps.length - 1 ? "" : "disabled"} title="Xuống sau">↓</button><button class="btn sm ghost" data-rm="${i}" title="Bỏ trang này" ${st.busy ? "disabled" : ""}>✕</button></div></div>`
        )
        .join("")}</div>`
    );
  }
  const drawPages = () => {
    const el = u.$("#awPages");
    if (el) el.innerHTML = pagesHtml();
    const go = u.$("#awGo");
    if (go) go.disabled = !pages().length || st.busy;
    bindPages();
  };
  function prog(frac, text) {
    const el = u.$("#awProg");
    if (!el) return;
    el.classList.toggle("hidden", frac == null);
    if (frac == null) return;
    u.$("i", el).style.width = Math.round(frac * 100) + "%";
    u.$("p", el).textContent = text || "";
  }

  function bind() {
    u.$$("#awSrc [data-src]").forEach((b) =>
      b.addEventListener("click", () => {
        if (st.busy || st.src === b.dataset.src) return;
        st.src = b.dataset.src;
        saveOpt();
        render();
      })
    );
    u.$$("#awMode [data-mode]").forEach((b) =>
      b.addEventListener("click", () => {
        st.mode = b.dataset.mode;
        saveOpt();
        u.$$("#awMode [data-mode]").forEach((x) => x.classList.toggle("on", x === b));
        doiLoai();
      })
    );
    const chk = (id, k, after) =>
      u.$(id).addEventListener("change", (e) => {
        st[k] = e.target.checked;
        saveOpt();
        after && after();
      });
    chk("#awKey", "key", () => capNhat());
    chk("#awKeep", "keepMarks", () => st.ban && st.ban.giay.classList.toggle("dau", st.keepMarks));
    chk("#awSort", "sort");
    const inp = u.$("#awFile"), drop = u.$("#awDrop");
    inp.addEventListener("change", () => add([...inp.files]).then(() => (inp.value = "")));
    ["dragenter", "dragover"].forEach((ev) => drop.addEventListener(ev, (e) => (e.preventDefault(), drop.classList.add("over"))));
    ["dragleave", "drop"].forEach((ev) => drop.addEventListener(ev, () => drop.classList.remove("over")));
    drop.addEventListener("drop", (e) => {
      e.preventDefault();
      add([...((e.dataTransfer && e.dataTransfer.files) || [])]);
    });
    u.$("#awGo").addEventListener("click", () => run());
    bindPages();
  }
  function bindPages() {
    const move = (i, d) => {
      const j = i + d;
      if (j < 0 || j >= st.order.length) return;
      [st.order[i], st.order[j]] = [st.order[j], st.order[i]];
      st.sorted = false;
      drawPages();
      doiTrang();
    };
    u.$$("#awPages [data-up]").forEach((b) => (b.onclick = () => move(Number(b.dataset.up), -1)));
    u.$$("#awPages [data-down]").forEach((b) => (b.onclick = () => move(Number(b.dataset.down), 1)));
    u.$$("#awPages [data-rm]").forEach(
      (b) =>
        (b.onclick = async () => {
          const p = pages()[Number(b.dataset.rm)];
          if (st.ban && st.ban.sua && xong(p) && !(await u.confirm("Bỏ trang này thì phần chữ của trang trong khung xem trước cũng bỏ theo, kể cả chỗ đã sửa.", "Bỏ trang"))) return;
          st.order = st.order.filter(([f, i]) => st.files[f].pages[i] !== p);
          drawPages();
          doiTrang();
        })
    );
  }

  async function add(files) {
    if (st.busy || !files.length) return;
    const okType = (f) => (st.src === "pdf" ? /\.pdf$/i.test(f.name) || f.type === "application/pdf" : /^image\//.test(f.type) || /\.(jpe?g|png|webp|bmp|gif|heic|heif|tiff?)$/i.test(f.name));
    const bad = files.filter((f) => !okType(f));
    if (bad.length) u.toast(st.src === "pdf" ? "Đang ở chế độ PDF → Word: chỉ nhận tệp .pdf (ảnh thì chọn “Ảnh → Word”)." : "Đang ở chế độ Ảnh → Word: chỉ nhận tệp ảnh (PDF thì chọn “PDF → Word”).", "bad", 5000);
    const good = files.filter(okType).sort((a, b) => a.name.localeCompare(b.name, "vi", { numeric: true }));
    if (!good.length) return;
    st.busy = true;
    drawPages();
    prog(0.02, "Đang mở tệp…");
    for (const f of good) {
      const entry = { file: f, pages: [] };
      const fi = st.files.push(entry) - 1;
      try {
        const ps = await A.pagesOf(f, (i, n) => prog(i / n, `Đang mở ${f.name}: trang ${i}/${n}`));
        ps.forEach((p, pi) => {
          p.ma = u.uid(6);
          p.thumb = thumb(p.canvas);
          entry.pages.push(p);
          st.order.push([fi, pi]);
        });
      } catch (e) {
        u.toast(e.message || "Không mở được " + f.name, "bad", 6000);
      }
    }
    st.busy = false;
    st.sorted = false;
    prog(null);
    drawPages();
  }
  function thumb(c) {
    const t = document.createElement("canvas");
    const s = 120 / c.width;
    t.width = 120;
    t.height = Math.round(c.height * s);
    t.getContext("2d").drawImage(c, 0, 0, t.width, t.height);
    return t.toDataURL("image/jpeg", 0.7);
  }

  async function run() {
    if (st.busy) return;
    // Đã sửa trong khung thì chỉ đọc các trang mới rồi nối vào, chỗ đã sửa giữ nguyên
    const noi = !!(st.ban && st.ban.sua);
    const ps = pages().filter((p) => (noi ? !xong(p) : !p.cu));
    if (!ps.length) {
      if (noi) u.toast("Các trang này đã chuyển xong, chỗ thầy cô sửa vẫn giữ nguyên.", "ok", 4000), cuonToi();
      return;
    }
    st.busy = true;
    drawPages();
    const t0 = Date.now();
    try {
      prog(0.01, "Đang tải bộ đọc chữ tiếng Việt…");
      const needOcr = ps.some((p) => !p.raw);
      if (needOcr) await A.engine((m) => m.status && /load|init/i.test(m.status) && prog(0.02 + (m.progress || 0) * 0.05, "Đang tải bộ đọc chữ tiếng Việt…"));
      await A.lm();
      for (let i = 0; i < ps.length; i++) {
        const p = ps[i];
        p.err = "";
        p.status = "Đang đọc…";
        drawPages();
        prog(0.08 + (0.9 * i) / ps.length, `Đang đọc trang ${i + 1}/${ps.length}${p.raw ? " (PDF có chữ)" : ""}…`);
        try {
          // Giữ kết quả đọc gốc (Chuyển lại sẽ dựng lại từ đầu nhưng không phải đọc lại ảnh).
          if (!p.ocrRaw) p.ocrRaw = p.raw || (await A._.ocrPage(p.canvas));
          p.res = await A.analyzePage(p.canvas, clone(p.ocrRaw));
          p.status = "";
        } catch (e) {
          console.warn(e);
          p.err = "Không đọc được trang này.";
          p.res = null;
        }
        drawPages();
      }
      if (st.sort && !pages().some((p) => p.cu)) {
        const done = st.order.filter(([f, pi]) => st.files[f].pages[pi].res);
        const ord = A.autoOrder(done.map(([f, pi]) => st.files[f].pages[pi].res));
        if (ord.changed) {
          st.order = ord.order.map((i) => done[i]).concat(st.order.filter(([f, pi]) => !st.files[f].pages[pi].res));
          st.sorted = true;
        }
      }
      drawPages();
      // Có thể thầy cô đã sửa trong khung lúc máy đang đọc: khi ấy cũng chỉ nối trang mới
      st.ban && st.ban.sua ? noiTrang(ps.filter((p) => p.res && !st.ban.co.has(p.ma))) : rebuild();
      const secs = Math.round((Date.now() - t0) / 1000);
      prog(null);
      u.toast(`Đã chuyển xong ${ps.length} trang trong ${secs} giây – sửa thẳng trong khung xem trước rồi bấm “Tải Word”.`, "ok", 5000);
    } catch (e) {
      console.warn(e);
      prog(null);
      u.toast(e.message || "Không chuyển được – thử lại.", "bad", 6000);
    } finally {
      st.busy = false;
      drawPages();
    }
  }
  // Bản sao kết quả đọc (phân tích sẽ sửa chữ, tách từ) để lần dựng sau bắt đầu lại từ bản gốc.
  const clone = (raw) => {
    const map = new Map();
    const cp = (w) => (map.has(w) ? map.get(w) : (map.set(w, Object.assign({}, w)), map.get(w)));
    return { ocr: raw.ocr, words: raw.words.map(cp), tlines: raw.tlines ? raw.tlines.map((l) => l.map(cp)) : null, images: raw.images || [] };
  };
  /* ================= KHUNG XEM TRƯỚC SỬA ĐƯỢC ================= */
  const opt = () => ({ keepMarks: st.keepMarks, key: st.key });
  const PHIM = /Mac|iPhone|iPad/.test(navigator.platform || "") ? "⌘" : "Ctrl ";
  const nutTb = (v, ten, ruot, lop = "") => `<button type="button" data-v="${v}" class="${lop}" title="${ten}" aria-label="${ten}">${ruot}</button>`;
  const cuonToi = () => st.ban && st.ban.hop.scrollIntoView({ block: "start", behavior: "smooth" });
  const tenGoc = (p) => ((p && p.name) || "tai-lieu").replace(/ · trang \d+$/, "").replace(/\.(pdf|jpe?g|png|webp|bmp|gif|heic|heif|tiff?)$/i, "");

  // Dựng lại từ đầu theo kết quả đọc
  function rebuild() {
    const ps = pages().filter((p) => p.res);
    if (!ps.length) return;
    st.doc = A.dungSua(A.buildDoc(ps.map((p) => p.res), { mode: st.mode }), ps.map((p) => p.ma));
    moKhung({ ten: tenGoc(ps[0]) });
  }
  // Xếp các khối theo thứ tự trang đang có; trang đã bỏ thì bỏ luôn phần chữ của trang ấy
  function xepTrang(bs) {
    const tt = pages().filter(xong).map((p) => p.ma), nhom = new Map(tt.map((m) => [m, []]));
    bs.forEach((b) => nhom.has(b.tr) && nhom.get(b.tr).push(b));
    return tt.flatMap((m, i) => nhom.get(m).map((b) => (b.page === i ? b : Object.assign({}, b, { page: i }))));
  }
  function doiTrang() {
    if (!st.ban) return;
    if (!pages().some(xong)) return dongPhien();
    if (!st.ban.sua && !pages().some((p) => p.cu)) return rebuild();
    st.ban.E.thay(xepTrang(st.doc.blocks), "trang", true);
  }
  // Đọc thêm trang khi trong khung đã có chỗ sửa: chỉ dựng các trang mới rồi nối vào đúng thứ tự
  function noiTrang(moi) {
    if (!moi.length) return;
    const them = A.dungSua(A.buildDoc(moi.map((p) => p.res), { mode: st.doc.exam ? "de" : "vb" }), moi.map((p) => p.ma));
    moi.forEach((p) => st.ban.co.add(p.ma));
    st.ban.E.thay(xepTrang(st.doc.blocks.concat(them.blocks)), "trang", true);
    veGocCo();
  }
  function doiLoai() {
    if (!st.ban) return;
    if (!st.ban.sua && !pages().some((p) => p.cu)) return rebuild();
    st.ban.E.thay(A.doiLoai(st.doc, st.mode), "loai");
  }
  function dongKhung() {
    const B = st.ban;
    if (!B) return;
    if (B.henLuu) luu();
    clearTimeout(B.hen);
    B.E.huy();
    st.ban = null;
    const cho = u.html(`<div id="awCho"></div>`);
    B.hop.isConnected && B.hop.replaceWith(cho);
  }
  function dongPhien() {
    dongKhung();
    st.files = [];
    st.order = [];
    st.doc = null;
    st.sorted = false;
    render();
  }

  /* Khung sửa của văn bản đang có. them: { ten, ma, luc, sua } – ma, luc có khi mở lại bản đã lưu */
  function moKhung(them) {
    dongKhung();
    const hop = u.html(`<section class="card" id="awRes" style="margin-top:16px">
        <div class="row" style="justify-content:space-between;align-items:flex-start;gap:12px;flex-wrap:wrap">
          <div><h2 style="margin:0">3. Kết quả</h2><p class="small muted" id="awTom" style="margin:4px 0 0"></p></div>
          <div class="row" style="gap:8px;flex-wrap:wrap"><button class="btn primary" id="awDl">${ic("download")} Tải Word (.docx)</button><button class="btn" id="awAgain" title="Đọc và dựng lại từ đầu với tuỳ chọn hiện tại">↺ Chuyển lại</button><button class="btn ghost" id="awNew">${ic("plus")} Tạo phiên mới</button></div></div>
        <div class="aw-chips"><span id="awChip" style="display:contents"></span>
          <label class="row nowrap tiny" style="gap:6px"><input type="checkbox" id="awLow" ${st.showLow ? "checked" : ""}> Tô vàng chữ cần xem lại</label></div>
        <div id="awWarn"></div>
        <p class="small" style="margin:12px 0 8px"><b>Bấm vào chữ để sửa ngay trong khung.</b> <span class="muted">Sửa tới đâu máy tự lưu tới đó, tệp Word tải về là bản đã sửa.</span></p>
        <div class="aw-ban">
          <div class="aw-tb" role="toolbar" aria-label="Công cụ sửa">
            ${nutTb("b", `In đậm (${PHIM}B)`, "<b>B</b>", "chu")}${nutTb("i", `In nghiêng (${PHIM}I)`, "<i>I</i>", "chu")}${nutTb("gc", `Gạch chân (${PHIM}U)`, "<u>U</u>", "chu")}<span class="aw-tbs"></span>
            ${nutTb("lui", `Hoàn tác (${PHIM}Z)`, ic("undo"))}${nutTb("toi", `Làm lại (${PHIM === "⌘" ? "⇧⌘" : "Ctrl Shift "}Z)`, ic("redo"))}
            <span class="aw-xem" id="awXem"><span class="aw-tbs"></span>${nutTb("truoc", "Chữ tô vàng trước đó (Shift Tab)", ic("chev", "trai"))}<span class="aw-dem"><b id="awDem"></b> chữ cần xem</span>${nutTb("sau", "Chữ tô vàng kế tiếp", ic("chev"))}${nutTb("dung", "Chữ này đọc đúng, bỏ tô vàng và sang chữ tiếp (phím Tab)", `${ic("check")} Đúng rồi <kbd>Tab</kbd>`, "co-chu")}</span>
            <span class="aw-gian"></span>${nutTb("luu", `Lưu trên máy này (${PHIM}S)`, "", "co-chu aw-luu")}${nutTb("tai", "Tải tệp Word theo bản đã sửa", `${ic("download")} Tải Word`, "co-chu aw-tai")}
          </div>
          <div class="aw-goc hidden"><span class="aw-gocn"></span><div><canvas aria-hidden="true"></canvas><p>Bấm vào một chữ, dòng ấy trên bản gốc hiện ở đây để đối chiếu.</p></div></div>
          <div class="aw-paper${st.showLow ? " vang" : ""}${st.keepMarks ? " dau" : ""}" id="awPaper"><div class="aw-than"></div><div class="aw-key"></div></div>
        </div></section>`);
    const giay = u.$("#awPaper", hop), duoi = u.$(".aw-key", hop);
    const B = (st.ban = { hop, giay, duoi, ten: them.ten, ma: them.ma || "", luc: them.luc || 0, sua: !!them.sua, hen: 0, henLuu: 0, tu: 0, lan: 0, hong: false, khoa: "", khoaCho: false, co: new Set(pages().filter(xong).map((p) => p.ma)), anh: new Set(), g: null, E: null }); // co: các trang đã nằm trong văn bản
    const cho = u.$("#awCho");
    if (cho) cho.replaceWith(hop);
    u.$("#awDs") && u.$("#awDs").classList.add("hidden");
    document.documentElement.style.overflowAnchor = "none"; // tự bù chỗ cuộn ở capNhat
    B.E = L360.SuaVB.mo(u.$(".aw-than", giay), { doc: st.doc, khung: giay, nhan: A.nhan, doi: (loai) => daDoi(B, loai), chon: (tt) => daChon(B, tt) });
    ganKhoa(B);
    const tb = u.$(".aw-tb", hop);
    tb.addEventListener("mousedown", (e) => e.preventDefault()); // giữ nguyên chỗ đang chọn trong khung
    tb.addEventListener("click", (e) => {
      const n = e.target.closest("[data-v]"), v = n && n.dataset.v;
      if (!v || n.disabled) return;
      if (v === "lui" || v === "toi") B.E[v]();
      else if (v === "truoc") B.E.chuTiep(-1);
      else if (v === "sau") B.E.chuTiep(1);
      else if (v === "dung") B.E.dungRoi();
      else if (v === "luu") luu(true);
      else if (v === "tai") download();
      else B.E.dinhDang(v);
    });
    hop.addEventListener("click", (e) => e.target.closest("#awDien") && moBangDapAn());
    u.$("#awDl", hop).onclick = download;
    u.$("#awAgain", hop).onclick = async () => {
      if (st.busy) return;
      if (B.sua && !(await u.confirm("Chuyển lại sẽ dựng văn bản từ đầu, khung không còn các chỗ đã sửa. Bản đang sửa vẫn được giữ trên máy này.", "Chuyển lại"))) return;
      if (B.henLuu) await luu();
      B.sua = false;
      pages().forEach((p) => (p.res = null));
      run();
    };
    u.$("#awNew", hop).onclick = () => {
      if (st.busy) return;
      dongPhien();
      window.scrollTo({ top: 0, behavior: "smooth" });
    };
    u.$("#awLow", hop).onchange = (e) => {
      st.showLow = e.target.checked;
      giay.classList.toggle("vang", st.showLow);
      capNhat();
    };
    veGocCo();
    hienLuu(B, B.luc ? "xong" : "");
    capNhat();
    daChon(B, { co: false, lui: false, toi: false });
  }
  function veGocCo() {
    const B = st.ban, co = pages().some(laOcr);
    u.$("#awAgain", B.hop).classList.toggle("hidden", pages().some((p) => p.cu)); // bản mở lại không còn tệp gốc để đọc
    u.$(".aw-goc", B.hop).classList.toggle("hidden", !co);
  }

  /* ---------- Văn bản vừa đổi ---------- */
  function daDoi(B, loai) {
    if (B !== st.ban) return;
    B.sua = true;
    clearTimeout(B.hen);
    B.hen = setTimeout(capNhat, loai === "go" ? 350 : 30, loai);
    // Tự lưu sau khi ngừng tay, gõ liên tục thì cũng không quá 5 giây
    if (!B.tu) B.tu = Date.now();
    clearTimeout(B.henLuu);
    B.henLuu = setTimeout(luu, Math.max(0, Math.min(900, B.tu + 5000 - Date.now())));
    hienLuu(B, "cho");
  }
  function capNhat(loai) {
    const B = st.ban, d = st.doc;
    if (!B || !d) return;
    clearTimeout(B.hen);
    if (B.E.dangGhep()) return void (B.hen = setTimeout(capNhat, 300, loai)); // bộ gõ đang ghép chữ: đợi xong
    A.tinhLai(d);
    const A1 = d.answers, nLow = B.E.soVang(), khong = !!(A1 && A1.none), y0 = B.giay.getBoundingClientRect().top;
    const nQ = A1 ? A1.mc.length + A1.tf.length + A1.sa.length : 0;
    const nAns = A1 && !khong ? A1.mc.filter((x) => x.ans).length + A1.tf.filter((x) => x.v.every((y) => y.v)).length + A1.sa.filter((x) => x.ans).length : 0;
    u.$("#awTom", B.hop).innerHTML = `${d.exam ? "Nhận diện: <b>đề kiểm tra</b>" : "Nhận diện: <b>văn bản thường</b>"} · ${pages().filter(xong).length} trang${d.exam ? ` · ${nQ} câu${khong ? ", đề chưa có đáp án" : `, có đáp án ${nAns}/${nQ}`}` : ""}`;
    u.$("#awChip", B.hop).innerHTML =
      (d.exam ? (khong ? `<span class="chip">${ic("info")} Đề chưa đánh dấu đáp án – không kèm bảng đáp án</span>${st.key && nQ ? `<button type="button" class="btn sm" id="awDien">${ic("edit")} Điền bảng đáp án</button>` : ""}` : `<span class="chip ${nAns === nQ ? "ok" : "warn"}">${ic("check")} Đáp án: ${nAns}/${nQ} câu</span>`) : "") +
      `<span class="chip ${nLow ? "warn" : "ok"}">${nLow ? `${nLow} chữ cần xem lại (tô vàng)` : B.sua ? "Không còn chữ cần xem lại" : "Không có chữ cần xem lại"}</span>`;
    u.$("#awWarn", B.hop).innerHTML = d.warn.length ? `<div class="aw-warn"><b>${ic("info")} Cần kiểm tra</b><ul>${d.warn.map((w) => `<li>${u.esc(w)}</li>`).join("")}</ul></div>` : "";
    u.$("#awXem", B.hop).classList.toggle("hidden", !nLow || !st.showLow);
    u.$("#awDem", B.hop).textContent = nLow;
    veKhoa(B, loai === "lui" || loai === "toi");
    // Phần chữ phía trên khung dài ra, ngắn đi thì cuộn bù để chỗ đang sửa đứng yên
    const y1 = B.giay.getBoundingClientRect().top;
    if (Math.abs(y1 - y0) > 0.5 && B.hop.contains(document.activeElement)) window.scrollBy({ top: y1 - y0, behavior: "instant" });
  }

  /* ---------- Bảng đáp án ở cuối khung ---------- */
  function veKhoa(B, ep) {
    const h = st.doc.exam && st.key ? A.keyHtml(st.doc) : "", o = B.duoi.contains(document.activeElement) ? document.activeElement : null;
    if (h === B.khoa && !ep) return;
    if (o && !ep) return void (B.khoaCho = true); // đang gõ trong bảng: vẽ lại khi rời bảng
    B.khoa = h;
    B.khoaCho = false;
    const ma = o && o.dataset.da;
    B.duoi.innerHTML = h;
    const lai = ma && u.$$(".aw-da", B.duoi).find((x) => x.dataset.da === ma);
    if (lai) lai.focus({ preventScroll: true });
  }
  function ganKhoa(B) {
    const cac = () => u.$$(".aw-da", B.duoi), tim = (e) => e.target.closest && e.target.closest(".aw-da");
    const sang = (o, h) => {
      const l = cac(), m = l[l.indexOf(o) + h];
      if (m) m.focus();
    };
    const gia = (o, v, dangGo) => {
      if (!dangGo) o.value = v;
      o.defaultValue = v;
      if (v === ((st.doc.da || {})[o.dataset.da] ?? null)) return;
      st.doc.da = Object.assign({}, st.doc.da, { [o.dataset.da]: v });
      B.E.ghiDa(o.dataset.da);
    };
    B.duoi.addEventListener("focusin", (e) => tim(e) && tim(e).select());
    B.duoi.addEventListener("focusout", () => setTimeout(() => B === st.ban && B.khoaCho && !B.duoi.contains(document.activeElement) && veKhoa(B)));
    // Đúng sai: bấm để đổi Đ ↔ S
    B.duoi.addEventListener("click", (e) => {
      const o = tim(e);
      if (o && o.dataset.loai === "tf") gia(o, o.value === "Đ" ? "S" : "Đ"), o.select();
    });
    B.duoi.addEventListener("input", (e) => {
      const o = tim(e);
      if (!o) return;
      if (o.dataset.loai === "sa") return gia(o, o.value.trim(), true);
      if (!o.value) return gia(o, "");
      const c = String(e.data || o.value).normalize("NFD").replace(/[đĐ]/g, "D").replace(/[^A-Za-z]/g, "").slice(-1).toUpperCase(), tf = o.dataset.loai === "tf";
      if (tf ? /[DS]/.test(c) : /[A-H]/.test(c)) gia(o, tf && c === "D" ? "Đ" : c), tf ? o.select() : sang(o, 1); // trắc nghiệm: gõ một chữ là sang câu sau
      else (o.value = o.defaultValue), o.select();
    });
    B.duoi.addEventListener("keydown", (e) => {
      const o = tim(e), k = e.key;
      if (!o) return;
      if ((e.metaKey || e.ctrlKey) && /^[zy]$/i.test(k)) return e.preventDefault(), k.toLowerCase() === "y" || e.shiftKey ? B.E.toi() : B.E.lui();
      const ngan = o.dataset.loai !== "sa";
      if (k === "Enter" || (ngan && k === "ArrowRight")) return e.preventDefault(), sang(o, 1);
      if (ngan && k === "ArrowLeft") return e.preventDefault(), sang(o, -1);
      if (k !== "ArrowDown" && k !== "ArrowUp") return;
      // Lên, xuống: ô gần nhất ở hàng bên cạnh
      e.preventDefault();
      const r = o.getBoundingClientRect(), len = k === "ArrowUp" ? -1 : 1;
      const l = cac().map((x) => [x, x.getBoundingClientRect()]).filter(([, q]) => (q.top - r.top) * len > 4);
      const y = l.length && l.reduce((a, [, q]) => ((q.top - a) * len < 0 ? q.top : a), l[0][1].top);
      const m = l.filter(([, q]) => Math.abs(q.top - y) < 4).sort((a, b) => Math.abs(a[1].left - r.left) - Math.abs(b[1].left - r.left))[0];
      if (m) m[0].focus();
    });
  }
  function moBangDapAn() {
    st.doc.moKhoa = true;
    capNhat();
    daDoi(st.ban, "da");
    const o = u.$(".aw-da", st.ban.duoi);
    if (o) o.focus(), o.scrollIntoView({ block: "center" });
  }

  /* ---------- Con trỏ đổi chỗ: nút đang bật, dòng tương ứng trên bản gốc ---------- */
  function daChon(B, tt) {
    if (B !== st.ban) return;
    const n = (v) => u.$(`.aw-tb [data-v="${v}"]`, B.hop);
    ["b", "i", "gc"].forEach((k) => {
      n(k).classList.toggle("on", !!tt[k]);
      n(k).setAttribute("aria-pressed", !!tt[k]);
      n(k).disabled = !tt.co;
    });
    n("lui").disabled = !tt.lui;
    n("toi").disabled = !tt.toi;
    n("dung").disabled = !tt.low;
    if (tt.g && String(tt.g) !== String(B.g)) veGoc(B, tt.g);
  }
  async function anhGoc(B, p) {
    if (p.canvas) return p.canvas;
    if (p.hinh !== undefined) return p.hinh;
    p.hinh = null;
    const buf = B.ma && (await L360.BanWord.anh(B.ma, p.ma).catch(() => null));
    if (!buf) return null;
    const i = new Image();
    i.src = URL.createObjectURL(new Blob([buf], { type: "image/jpeg" }));
    await i.decode();
    return (p.hinh = i);
  }
  // Chiều cao chữ thường gặp trên trang, để cả trang cùng một mức phóng
  const caoChu = (p) => (p.cao = p.cao || Math.max(8, u.median(((p.res && p.res.words) || []).map((w) => w.y1 - w.y0)) || 24));
  // g: [mã trang, x0, y0, x1, y1] của chữ đang đứng, tính theo điểm ảnh của trang gốc
  async function veGoc(B, g) {
    const o = u.$(".aw-goc", B.hop), ps = pages().filter(xong), p = ps.find((x) => x.ma === g[0]);
    if (!p || !laOcr(p) || o.classList.contains("hidden")) return;
    B.g = g;
    const im = await anhGoc(B, p).catch(() => null);
    if (!im || B.g !== g || B !== st.ban) return;
    const W = p.canvas ? p.canvas.width : p.w, H = p.canvas ? p.canvas.height : p.h;
    const c = u.$("canvas", o), rong = c.parentElement.clientWidth, cao = c.parentElement.clientHeight, dpr = Math.min(2, window.devicePixelRatio || 1);
    // Vừa bề ngang khung; màn hẹp thì phóng cho chữ đủ đọc rồi đưa chữ đang đứng vào giữa
    const s = Math.min(1.6, Math.max(rong / W, 16 / caoChu(p)));
    const x = W * s <= rong ? (W - rong / s) / 2 : Math.max(0, Math.min(W - rong / s, (g[1] + g[3]) / 2 - rong / s / 2)), y = (g[2] + g[4]) / 2 - cao / s / 2;
    c.width = Math.round(rong * dpr);
    c.height = Math.round(cao * dpr);
    const k = c.getContext("2d");
    k.fillStyle = "#fff";
    k.fillRect(0, 0, c.width, c.height);
    k.setTransform(dpr * s, 0, 0, dpr * s, -x * dpr * s, -y * dpr * s);
    k.imageSmoothingQuality = "high";
    k.drawImage(im, 0, 0, W, H);
    k.fillStyle = "rgba(255,206,0,.24)";
    k.strokeStyle = "#d99a00";
    k.lineWidth = 1.6 / s;
    const le = 3 / s;
    k.fillRect(g[1] - le, g[2] - le, g[3] - g[1] + le * 2, g[4] - g[2] + le * 2);
    k.strokeRect(g[1] - le, g[2] - le, g[3] - g[1] + le * 2, g[4] - g[2] + le * 2);
    o.classList.add("co");
    u.$(".aw-gocn", o).innerHTML = `<b>Bản gốc</b>Trang ${ps.indexOf(p) + 1}`;
  }

  /* ---------- Lưu trên máy ---------- */
  const gio = (t) => new Date(t).toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit" });
  const ngay = (t) => {
    const d = new Date(t), h = new Date();
    return d.toDateString() === h.toDateString() ? `${gio(t)} hôm nay` : `${gio(t)} ngày ${d.getDate()}/${d.getMonth() + 1}`;
  };
  function hienLuu(B, tt) {
    const n = u.$(".aw-luu", B.hop);
    n.dataset.tt = tt;
    n.innerHTML = tt === "cho" ? `${ic("save")} Đang lưu…` : tt === "xong" ? `${ic("check")} Đã lưu ${gio(B.luc)}` : tt === "hong" ? `${ic("info")} Chưa lưu được` : `${ic("save")} Lưu`;
  }
  async function luu(tay) {
    const B = st.ban, d = st.doc;
    if (!B || !d) return;
    clearTimeout(B.henLuu);
    B.henLuu = B.tu = 0;
    const lan = ++B.lan, dau = !B.ma, ps = pages().filter(xong);
    B.ma = B.ma || u.uid(10);
    const trang = ps.map((p) => ({ ma: p.ma, name: p.name, thumb: p.thumb, ocr: laOcr(p), conf: (p.res || p).conf, w: p.canvas ? p.canvas.width : p.w, h: p.canvas ? p.canvas.height : p.h, cao: laOcr(p) ? caoChu(p) : 0 }));
    const ban = { ma: B.ma, gv: teacher.uid, ten: B.ten, luc: Date.now(), src: st.src, mode: st.mode, vang: B.E.soVang(), trang };
    try {
      await L360.BanWord.luu(ban, { blocks: d.blocks, exam: d.exam, da: d.da || null, moKhoa: !!d.moKhoa });
      B.hong = false;
      if (lan === B.lan) (B.luc = ban.luc), B === st.ban && hienLuu(B, "xong");
      if (tay === true) u.toast("Đã lưu trên máy này. Đóng trang rồi mở lại vẫn sửa tiếp được.", "ok", 3500);
      luuAnh(B, ps);
      if (dau) L360.BanWord.don(teacher.uid).catch(() => {});
    } catch (e) {
      console.warn(e);
      if (!B.hong || tay === true) u.toast("Trình duyệt không cho lưu trên máy này. Thầy cô tải Word trước khi đóng trang.", "bad", 6000);
      B.hong = true;
      if (B === st.ban) hienLuu(B, "hong");
    }
  }
  // Ảnh trang gốc (chỉ trang phải đọc chữ trong ảnh) để mở lại bản lưu vẫn đối chiếu được
  async function luuAnh(B, ps) {
    if (B.dangAnh) return;
    B.dangAnh = true;
    try {
      for (const p of ps) {
        if (!p.canvas || !laOcr(p) || B.anh.has(p.ma)) continue;
        const s = Math.min(1, 1500 / p.canvas.width), c = document.createElement("canvas");
        c.width = Math.round(p.canvas.width * s);
        c.height = Math.round(p.canvas.height * s);
        c.getContext("2d").drawImage(p.canvas, 0, 0, c.width, c.height);
        const b = await new Promise((ok) => c.toBlob(ok, "image/jpeg", 0.6));
        if (b) await L360.BanWord.luuAnh(B.ma, p.ma, await b.arrayBuffer());
        B.anh.add(p.ma);
      }
    } catch (e) {
      console.warn(e);
    }
    B.dangAnh = false;
  }
  document.addEventListener("keydown", (e) => {
    if (!st.ban || !(e.metaKey || e.ctrlKey) || e.altKey || e.shiftKey || e.key.toLowerCase() !== "s") return;
    e.preventDefault();
    luu(true);
  });
  const xaLuu = () => st.ban && st.ban.henLuu && luu();
  document.addEventListener("visibilitychange", () => document.visibilityState === "hidden" && xaLuu());
  window.addEventListener("pagehide", xaLuu);
  window.addEventListener("beforeunload", (e) => {
    xaLuu();
    if (st.ban && st.ban.hong) e.preventDefault();
  });

  /* Danh sách bản đang sửa, hiện khi chưa mở văn bản nào */
  async function veDs() {
    const o = u.$("#awDs"), l = await L360.BanWord.ds(teacher.uid).catch(() => []);
    if (!o || !o.isConnected || st.ban) return;
    o.classList.toggle("hidden", !l.length);
    const the = (x) => `<div class="aw-bl"><div class="aw-img">${x.trang[0] && x.trang[0].thumb ? `<img src="${x.trang[0].thumb}" alt="">` : ""}</div>
        <div class="aw-meta"><b class="ellipsis" title="${u.esc(x.ten)}">${u.esc(x.ten)}</b><span class="tiny muted">${x.trang.length} trang · sửa lúc ${ngay(x.luc)}${x.vang ? ` · còn ${x.vang} chữ cần xem` : ""}</span></div>
        <button class="btn sm" data-mo="${x.ma}">${ic("edit")} Sửa tiếp</button><button class="btn sm ghost" data-xoa="${x.ma}" title="Xoá bản này" aria-label="Xoá bản này">${ic("trash")}</button></div>`;
    o.innerHTML = `<h2 style="margin:0 0 2px;font-size:1.02rem">Bản đang sửa trên máy này</h2><div>${l.slice(0, 3).map(the).join("")}</div>${l.length > 3 ? `<details><summary class="small">Xem thêm ${l.length - 3} bản cũ hơn</summary>${l.slice(3).map(the).join("")}</details>` : ""}`;
    o.onclick = async (e) => {
      const m = e.target.closest("[data-mo]"), x = e.target.closest("[data-xoa]");
      if (m) return moBan(m.dataset.mo);
      if (!x || !(await u.confirm("Xoá hẳn bản đang sửa này khỏi máy?", "Xoá"))) return;
      await L360.BanWord.xoa(x.dataset.xoa).catch(() => u.toast("Không xoá được, thử lại.", "bad"));
      veDs();
    };
  }
  async function moBan(ma) {
    if (st.busy) return;
    const x = await L360.BanWord.mo(ma).catch(() => null);
    if (!x) return u.toast("Không mở được bản này.", "bad"), veDs();
    st.files = [{ file: null, pages: x.ban.trang.map((t) => Object.assign({ cu: true, status: "", err: "" }, t)) }];
    st.order = x.ban.trang.map((_, i) => [0, i]);
    st.sorted = false;
    st.src = x.ban.src === "pdf" ? "pdf" : "img";
    st.mode = x.ban.mode || "auto";
    st.doc = x.doc;
    moKhung({ ten: x.ban.ten, ma, luc: x.ban.luc, sua: true });
    render();
    cuonToi();
  }

  async function download() {
    if (!st.doc) return;
    const B = st.ban, nut = u.$$('#awDl,[data-v="tai"]', B.hop);
    nut.forEach((b) => (b.disabled = true));
    try {
      A.tinhLai(st.doc);
      const blob = await A.docx(st.doc, opt());
      u.downloadBlob(`${st.doc.exam ? "De" : "VanBan"}_${B.ten.replace(/[^\p{L}\p{N}_-]+/gu, "_").slice(0, 60)}.docx`, blob);
      u.toast(B.sua ? "Đã tải tệp Word theo bản đã sửa." : "Đã tải tệp Word.", "ok");
      if (B.henLuu) luu();
    } catch (e) {
      console.warn(e);
      u.toast("Không tạo được tệp Word – thử lại.", "bad");
    } finally {
      nut.forEach((b) => (b.disabled = false));
    }
  }

  (async function init() {
    teacher = await L360.Auth.requireTeacher(app, { title: "Đăng nhập để chuyển ảnh, PDF sang Word" });
    render();
  })();
})();
