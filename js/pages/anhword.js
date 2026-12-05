/* Trang “Ảnh / PDF → Word”: đọc chữ tiếng Việt trong ảnh chụp, ảnh quét, PDF (kể cả PDF toàn ảnh), dựng lại đề / văn bản,
   nhận đáp án tô đỏ – gạch chân, xuất Word kèm bảng đáp án. Mọi xử lí chạy trên máy, không tải tệp lên mạng. */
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
    files: [], // { file, pages: [{name, canvas, raw, thumb, res, status, err}] }
    order: [], // [fileIdx, pageIdx]
    busy: false,
    doc: null,
    sorted: false,
    msg: ""
  };
  const saveOpt = () => {
    try {
      localStorage.setItem(OPT_KEY, JSON.stringify({ src: st.src, mode: st.mode, key: st.key, keepMarks: st.keepMarks, sort: st.sort }));
    } catch (e) {}
  };
  const pages = () => st.order.map(([f, p]) => st.files[f] && st.files[f].pages[p]).filter(Boolean);
  const fmtSize = (n) => (n > 1048576 ? (n / 1048576).toFixed(1).replace(".", ",") + " MB" : Math.max(1, Math.round(n / 1024)) + " KB");

  function render() {
    app.innerHTML =
      L360.shell.topbar(`${L360.shell.modeBadge()}${L360.shell.userMenu(teacher)}`, { sub: "Chuyển ảnh, PDF sang Word", nav: "anhword" }) +
      `<main class="wrap" style="max-width:1180px">
        <h1 style="margin-bottom:4px">Chuyển ảnh, PDF sang Word</h1>
        <p class="muted" style="margin:0 0 16px">Đọc chữ tiếng Việt trong ảnh chụp, ảnh quét hoặc tệp PDF (kể cả PDF gồm toàn ảnh) rồi dựng lại thành Word. Với đề kiểm tra: giữ cấu trúc câu – phương án, tự nhận đáp án tô đỏ hoặc gạch chân và thêm bảng đáp án ở cuối. Tệp được xử lí ngay trên máy, không tải lên mạng.</p>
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
        <section class="card hidden" id="awRes" style="margin-top:16px"></section>
      </main>` +
      L360.shell.footer();
    L360.shell.bindUserMenu(teacher);
    bind();
    if (st.doc) drawResult();
  }
  function pagesHtml() {
    const ps = pages();
    if (!ps.length) return `<p class="small muted" style="margin:0">Chưa chọn tệp.</p>`;
    return (
      (st.sorted ? `<p class="tiny" style="margin:0 0 8px;color:var(--g-ink)">${ic("check")} Đã tự xếp lại thứ tự ảnh theo phần và số câu – kiểm tra lại, dùng nút ↑ ↓ nếu cần.</p>` : "") +
      `<div class="aw-thumbs">${ps
        .map(
          (p, i) => `<div class="aw-th ${p.err ? "bad" : p.res ? "ok" : p.status ? "doing" : ""}"><div class="aw-img">${p.thumb ? `<img src="${p.thumb}" alt="">` : ""}<span class="aw-no">${i + 1}</span></div>
          <div class="aw-meta"><b class="ellipsis" title="${u.esc(p.name)}">${u.esc(p.name)}</b><span class="tiny muted">${p.err ? `<span style="color:var(--bad)">${u.esc(p.err)}</span>` : p.res ? (p.res.ocr ? `Đã đọc · độ tin cậy ${p.res.conf}%` : "PDF có chữ · lấy trực tiếp") : p.status || "Chờ đọc"}</span></div>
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
        if (st.doc) rebuild();
      })
    );
    const chk = (id, k, after) =>
      u.$(id).addEventListener("change", (e) => {
        st[k] = e.target.checked;
        saveOpt();
        after && after();
      });
    chk("#awKey", "key", () => st.doc && drawResult());
    chk("#awKeep", "keepMarks", () => st.doc && drawResult());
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
      if (st.doc) rebuild();
    };
    u.$$("#awPages [data-up]").forEach((b) => (b.onclick = () => move(Number(b.dataset.up), -1)));
    u.$$("#awPages [data-down]").forEach((b) => (b.onclick = () => move(Number(b.dataset.down), 1)));
    u.$$("#awPages [data-rm]").forEach(
      (b) =>
        (b.onclick = () => {
          st.order.splice(Number(b.dataset.rm), 1);
          drawPages();
          if (st.doc) pages().every((p) => p.res) && pages().length ? rebuild() : ((st.doc = null), u.$("#awRes").classList.add("hidden"));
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
    const ps = pages();
    if (!ps.length) return;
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
      if (st.sort) {
        const done = st.order.filter(([f, pi]) => st.files[f].pages[pi].res);
        const ord = A.autoOrder(done.map(([f, pi]) => st.files[f].pages[pi].res));
        if (ord.changed) {
          st.order = ord.order.map((i) => done[i]).concat(st.order.filter(([f, pi]) => !st.files[f].pages[pi].res));
          st.sorted = true;
        }
      }
      drawPages();
      rebuild();
      const secs = Math.round((Date.now() - t0) / 1000);
      prog(null);
      u.toast(`Đã chuyển xong ${ps.length} trang trong ${secs} giây – xem trước rồi bấm “Tải Word”.`, "ok", 5000);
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
  function rebuild() {
    const ps = pages().filter((p) => p.res);
    if (!ps.length) return;
    st.doc = A.buildDoc(
      ps.map((p) => p.res),
      { mode: st.mode }
    );
    drawResult();
  }
  const opt = () => ({ keepMarks: st.keepMarks, key: st.key, showLow: st.showLow, pageMarks: true });
  function drawResult() {
    const box = u.$("#awRes");
    if (!box || !st.doc) return;
    const d = st.doc;
    const nLow = d.blocks.reduce((a, b) => a + (b.type === "p" ? b.words : b.type === "tabs" ? b.tabs.flatMap((t) => t.words) : b.t ? b.t.cells.flatMap((c) => c.words) : []).filter((w) => w.low || w.fix).length, 0);
    const A1 = d.answers;
    const nQ = A1 ? A1.mc.length + A1.tf.length + A1.sa.length : 0;
    const nAns = A1 && !A1.none ? A1.mc.filter((x) => x.ans).length + A1.tf.length + A1.sa.filter((x) => x.ans).length : 0;
    const noKey = !!(A1 && A1.none);
    box.classList.remove("hidden");
    box.innerHTML = `<div class="row" style="justify-content:space-between;align-items:flex-start;gap:12px;flex-wrap:wrap">
        <div><h2 style="margin:0">3. Kết quả</h2><p class="small muted" style="margin:4px 0 0">${d.exam ? "Nhận diện: <b>đề kiểm tra</b>" : "Nhận diện: <b>văn bản thường</b>"} · ${pages().length} trang${d.exam ? ` · ${nQ} câu${noKey ? ", đề chưa có đáp án" : `, nhận được đáp án ${nAns}/${nQ}`}` : ""}</p></div>
        <div class="row" style="gap:8px;flex-wrap:wrap"><button class="btn primary" id="awDl">${ic("download")} Tải Word (.docx)</button><button class="btn" id="awAgain" title="Đọc và dựng lại với tuỳ chọn hiện tại">↺ Chuyển lại</button><button class="btn ghost" id="awNew">${ic("plus")} Tạo phiên mới</button></div></div>
      <div class="aw-chips">${d.exam ? (noKey ? `<span class="chip">${ic("info")} Đề chưa đánh dấu đáp án – không kèm bảng đáp án</span>` : `<span class="chip ${nAns === nQ ? "ok" : "warn"}">${ic("check")} Đáp án: ${nAns}/${nQ} câu</span>`) : ""}<span class="chip ${nLow ? "warn" : "ok"}">${nLow ? `${nLow} chữ cần xem lại (tô vàng)` : "Không có chữ đọc chưa chắc"}</span>
        <label class="row nowrap tiny" style="gap:6px"><input type="checkbox" id="awLow" ${st.showLow ? "checked" : ""}> Tô vàng chữ cần xem lại</label></div>
      ${d.warn.length ? `<div class="aw-warn"><b>${ic("info")} Cần kiểm tra</b><ul>${d.warn.map((w) => `<li>${u.esc(w)}</li>`).join("")}</ul></div>` : ""}
      <p class="tiny muted" style="margin:10px 0 6px">Bản xem trước (bố cục trong Word: khổ A4, Times New Roman 12). Chữ tô vàng là chữ bộ đọc chưa chắc hoặc đã được tự sửa dấu – nên rà lại trước khi dùng.</p>
      <div class="aw-paper" id="awPaper">${A.htmlOf(d, opt())}</div>`;
    u.$("#awDl").onclick = download;
    u.$("#awAgain").onclick = () => {
      if (st.busy) return;
      pages().forEach((p) => (p.res = null));
      run();
    };
    u.$("#awNew").onclick = () => {
      if (st.busy) return;
      st.files = [];
      st.order = [];
      st.doc = null;
      st.sorted = false;
      render();
      window.scrollTo({ top: 0, behavior: "smooth" });
    };
    u.$("#awLow").onchange = (e) => {
      st.showLow = e.target.checked;
      u.$("#awPaper").innerHTML = A.htmlOf(st.doc, opt());
    };
  }
  async function download() {
    if (!st.doc) return;
    const btn = u.$("#awDl");
    btn.disabled = true;
    try {
      const blob = await A.docx(st.doc, opt());
      const first = (pages()[0] && pages()[0].name) || "tai-lieu";
      const base = first.replace(/ · trang \d+$/, "").replace(/\.(pdf|jpe?g|png|webp|bmp|gif|heic|heif|tiff?)$/i, "");
      u.downloadBlob(`${st.doc.exam ? "De" : "VanBan"}_${base.replace(/[^\p{L}\p{N}_-]+/gu, "_").slice(0, 60)}.docx`, blob);
      u.toast("Đã tải tệp Word.", "ok");
    } catch (e) {
      console.warn(e);
      u.toast("Không tạo được tệp Word – thử lại.", "bad");
    } finally {
      btn.disabled = false;
    }
  }

  (async function init() {
    teacher = await L360.Auth.requireTeacher(app, { title: "Đăng nhập để chuyển ảnh, PDF sang Word" });
    render();
  })();
})();
