/* Trang Học liệu (lớp 6–12): thư viện dùng chung – tìm, lọc, xem trước, tải trong phạm vi quyền sử dụng, lưu bộ sưu tập,
   đưa vào phiếu, dùng làm tư liệu soạn câu hỏi; tải lên (tệp ≤ 10 MB hoặc liên kết) kèm nguồn và giấy phép. */
(function () {
  const L360 = window.L360;
  const u = L360.u;
  const ic = L360.icon;
  const NH = L360.NH;
  const S = () => L360.store;
  const app = u.$("#app");
  const CHUNK = 512 * 1024;
  const MAXF = 10 * 1024 * 1024;
  let teacher = null, me = null, T = null;
  let items = [];
  const f = { text: "", cap: "", lop: "", mon: "", loai: "", muc: "", nguon: "", bs: "", scope: "" };
  let shown = 40;

  async function init() {
    teacher = await L360.Auth.requireTeacher(app, { title: "Đăng nhập để dùng Học liệu" });
    T = await NH.tax();
    me = await NH.me(teacher);
    const q = new URLSearchParams(location.search);
    if (q.get("lop")) f.lop = q.get("lop");
    if (q.get("mon")) f.mon = q.get("mon");
    await load();
  }
  async function load() {
    const seed = await fetch("data/nh/hoclieu.json", { cache: "no-cache" }).then((r) => r.json()).catch(() => ({ items: [] }));
    const dyn = await NH.listDocs("hl").catch(() => []);
    items = seed.items.filter((x) => NH.okGrade(x.lop)).map((x) => Object.assign(x, { _scope: "chung" })).concat(dyn);
    render();
  }
  const canDl = (x) => x._scope === "mine" || x.by === me.uid || me.isQtdl || ((x.nguon || {}).pham || []).includes("tai-xuong");
  function filtered() {
    const words = NH.fold(f.text).split(/\s+/).filter(Boolean);
    return items.filter((x) => {
      if (f.cap && NH.capOf(x.lop) !== f.cap) return false;
      if (f.lop && Number(x.lop) !== Number(f.lop)) return false;
      if (f.mon && x.mon !== f.mon) return false;
      if (f.loai && x.loai !== f.loai) return false;
      if (f.muc && !(x.muc || []).includes(f.muc)) return false;
      if (f.nguon && (x.nguon || {}).loai !== f.nguon) return false;
      if (f.bs && x.bs && x.bs !== f.bs && x.bs !== "chung") return false;
      if (f.scope && !(f.scope === "to" ? String(x._scope).startsWith("to:") : x._scope === f.scope)) return false;
      if (words.length) {
        const t = NH.fold([x.ten, x.mota, NH.subjShort(x.mon), NH.name("loaiHL", x.loai), (x.nguon || {}).ten].join(" "));
        if (!words.every((w) => t.includes(w))) return false;
      }
      return true;
    });
  }
  function render() {
    const list = filtered();
    const subj = f.lop ? NH.subjectsFor(Number(f.lop)) : T.subjects;
    app.innerHTML =
      L360.shell.topbar(`${L360.shell.modeBadge()}${L360.shell.userMenu(teacher)}`, { sub: "Học liệu", nav: "hoclieu" }) +
      `<main class="wrap nh" style="max-width:1320px">
        <div class="row" style="justify-content:space-between;align-items:flex-end"><div><h1 style="margin-bottom:2px">Thư viện học liệu</h1><p class="muted small" style="margin:0">Lớp 6–12 · ${items.length} học liệu thực tế: tư liệu (bảng số liệu, biểu đồ, đoạn văn) đi kèm ngân hàng câu hỏi, SGK Bộ sách thống nhất đọc trực tuyến, học liệu do trường, tổ, giáo viên tải lên. Mỗi học liệu ghi rõ nguồn và quyền sử dụng.</p></div>
          ${!me.ro ? `<button class="btn primary" id="hUp">${ic("upload")} Tải học liệu lên</button>` : ""}</div>
        <div class="card" style="margin-top:12px;padding:12px"><div class="row" style="gap:6px;flex-wrap:wrap">
          <input type="search" id="fT" placeholder="Tìm học liệu…" value="${u.esc(f.text)}" style="flex:1 1 220px">
          <select id="fCap"><option value="">Cấp học</option>${T.levels.map((l) => `<option value="${l.id}" ${f.cap === l.id ? "selected" : ""}>${l.name}</option>`).join("")}</select>
          <select id="fLop"><option value="">Lớp</option>${NH.GRADES.filter((g) => !f.cap || NH.capOf(g) === f.cap).map((g) => `<option ${String(g) === String(f.lop) ? "selected" : ""}>${g}</option>`).join("")}</select>
          <select id="fMon"><option value="">Môn</option>${subj.map((s) => `<option value="${s.id}" ${f.mon === s.id ? "selected" : ""}>${u.esc(s.name)}</option>`).join("")}</select>
          <select id="fLoai"><option value="">Loại học liệu</option>${T.loaiHocLieu.map((x) => `<option value="${x.id}" ${f.loai === x.id ? "selected" : ""}>${u.esc(x.name)}</option>`).join("")}</select>
          <select id="fMuc"><option value="">Mục tiêu sử dụng</option>${T.mucTieuHL.map((x) => `<option value="${x.id}" ${f.muc === x.id ? "selected" : ""}>${u.esc(x.name)}</option>`).join("")}</select>
          <select id="fBs"><option value="">Bộ sách</option>${T.series.map((x) => `<option value="${x.id}" ${f.bs === x.id ? "selected" : ""}>${u.esc(x.name)}</option>`).join("")}</select>
          <select id="fNg"><option value="">Nguồn</option>${T.nguon.map((x) => `<option value="${x.id}" ${f.nguon === x.id ? "selected" : ""}>${u.esc(x.name)}</option>`).join("")}</select>
          <select id="fSc"><option value="">Mọi kho</option>${[["chung", "Kho chung"], ["truong", "Kho trường"], ["to", "Kho tổ"], ["mine", "Của tôi"]].map(([k, t]) => `<option value="${k}" ${f.scope === k ? "selected" : ""}>${t}</option>`).join("")}</select>
        </div></div>
        <p class="nh-count" style="margin:10px 0">Tìm thấy <b>${list.length}</b> học liệu</p>
        <div class="nh-list">${list.slice(0, shown).map(card).join("") || `<div class="nh-empty">Không có học liệu khớp bộ lọc.</div>`}</div>
        ${list.length > shown ? `<div class="nh-more"><button class="btn" id="more">Tải thêm (${list.length - shown})</button></div>` : ""}
      </main>` +
      L360.shell.footer();
    L360.shell.bindUserMenu(teacher);
    const $ = (s) => u.$(s);
    $("#fT").oninput = u.debounce(() => {
      f.text = $("#fT").value;
      const p = $("#fT").selectionStart;
      render();
      $("#fT").focus();
      $("#fT").setSelectionRange(p, p);
    }, 250);
    [["#fCap", "cap"], ["#fLop", "lop"], ["#fMon", "mon"], ["#fLoai", "loai"], ["#fMuc", "muc"], ["#fBs", "bs"], ["#fNg", "nguon"], ["#fSc", "scope"]].forEach(([s, k]) => ($(s).onchange = (e) => ((f[k] = e.target.value), k === "cap" && (f.lop = ""), (shown = 40), render())));
    if ($("#more")) $("#more").onclick = () => ((shown += 40), render());
    if ($("#hUp")) $("#hUp").onclick = () => upload();
    u.$$("[data-hl]").forEach((c) => (c.onclick = () => detail(items.find((x) => x.id === c.dataset.hl && x._scope === c.dataset.sc))));
  }
  function card(x) {
    return `<div class="nh-card" data-hl="${u.esc(x.id)}" data-sc="${u.esc(x._scope)}" style="grid-template-columns:minmax(0,1fr) auto"><div><div class="stem"><b>${u.esc(x.ten)}</b>${x.mota ? `<div class="small muted">${u.esc(x.mota.slice(0, 160))}</div>` : ""}</div>
      <div class="tags"><span>${u.esc(NH.name("loaiHL", x.loai))}</span><span>${u.esc(NH.subjName(x.mon, x.lop))} ${x.lop}</span>${x.bs ? `<span>${u.esc(NH.name("series", x.bs))}</span>` : ""}${(x.muc || []).slice(0, 2).map((m) => `<span>${u.esc(NH.name("mt", m))}</span>`).join("")}${x.file ? `<span>${u.esc(x.file.ext.toUpperCase())} · ${Math.round(x.file.size / 1024)} KB</span>` : x.url ? "<span>liên kết</span>" : ""}</div></div>
      <div class="side">${x.st === "duyet" ? NH.stBadge("duyet") : NH.stBadge(x.st || "cxm")}${NH.srcBadge(x.nguon)}<span class="tiny muted">${u.esc(NH.name("phep", (x.nguon || {}).phep))}</span><span class="tiny muted">${u.esc(NH.scopeName(x._scope))}</span></div></div>`;
  }

  /* ---------- Đọc tệp theo khúc ---------- */
  // Tệp đặt cạnh bản ghi, theo đúng kho (luật máy chủ kiểm tra người tải lên là tác giả của bản ghi).
  const blobBase = (x) => (x._scope === "mine" ? `mine/${me.uid}/nh/hlf/${x.id}` : x._scope === "truong" ? `nh/hlf/truong/${x.id}` : `nh/hlf/to/${String(x._scope).slice(3)}/${x.id}`);
  async function fileBytes(x, onProg) {
    const n = x.file.chunks || 1;
    const parts = [];
    for (let i = 0; i < n; i++) {
      onProg && onProg(i, n);
      const p = await S().get(`${blobBase(x)}/${i}`);
      if (typeof p !== "string") throw new Error("Tệp trên máy chủ chưa đủ – nhờ người tải lên tải lại.");
      parts.push(p);
    }
    const bin = atob(parts.join(""));
    const out = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
    return new Blob([out], { type: x.file.mime || "application/octet-stream" });
  }
  // Tư liệu đi kèm ngân hàng câu hỏi.
  async function tlOf(x) {
    const p = NH.parseShard(x.tl.shard);
    const sh = await NH.loadShard(p.mon, p.lop);
    return { sh, t: sh.tl[x.tl.id] };
  }
  const ytId = (url) => (/(?:youtu\.be\/|v=)([\w-]{11})/.exec(url || "") || [])[1];

  /* ---------- Chi tiết ---------- */
  async function detail(x) {
    if (!x) return;
    const n = x.nguon || {};
    const dl = canDl(x);
    const m = u.modal(`<div class="nh-detail"><div class="row" style="justify-content:space-between;margin-right:30px"><h2 style="margin:0">${u.esc(x.ten)}</h2><span class="row" style="gap:6px">${NH.srcBadge(n)}</span></div>
      <div id="hPv" style="margin-top:12px"><p class="muted">Đang mở…</p></div>
      <dl class="kv"><dt>Loại</dt><dd>${u.esc(NH.name("loaiHL", x.loai))}</dd><dt>Môn, lớp</dt><dd>${u.esc(NH.subjName(x.mon, x.lop))} – lớp ${x.lop}${x.bs ? " · " + u.esc(NH.name("series", x.bs)) : ""}${x.hk ? " · HK " + (x.hk === 2 ? "II" : "I") : ""}</dd>
        ${x.chuDe ? `<dt>Chủ đề, bài</dt><dd>${u.esc(x.chuDe)}${x.bai ? " · " + u.esc(x.bai) : ""}</dd>` : ""}
        <dt>Mục tiêu sử dụng</dt><dd>${u.esc((x.muc || []).map((mm) => NH.name("mt", mm)).join(", ") || "—")}</dd>
        <dt>Nguồn</dt><dd>${u.esc(NH.name("nguon", n.loai))}: ${u.esc(n.ten || "—")}${n.url ? ` · <a href="${u.esc(n.url)}" target="_blank" rel="noopener">mở nguồn</a>` : ""}${n.tacGia ? "<br>Tác giả / đơn vị: " + u.esc(n.tacGia) : ""}${n.luc ? "<br>Thời gian thu thập: " + u.esc(n.luc) : ""}</dd>
        <dt>Quyền sử dụng</dt><dd>${u.esc(NH.name("phep", n.phep) || "—")} · ${u.esc((n.pham || []).map((p) => NH.name("pham", p)).join(", ") || "—")} · ${u.esc(NH.name("xm", n.xm) || "—")}${n.ghiChu ? `<br><span class="tiny muted">${u.esc(n.ghiChu)}</span>` : ""}</dd></dl>
      <div class="row" style="gap:6px;flex-wrap:wrap;margin-top:10px">${x.file ? `<button class="btn sm" id="hDl" ${dl ? "" : "disabled"}>${ic("download")} Tải về</button>` : ""}${x.url ? `<a class="btn sm" href="${u.esc(x.url)}" target="_blank" rel="noopener">Mở liên kết</a>` : ""}<button class="btn sm" id="hCol">${ic("folder")} Lưu vào bộ sưu tập</button>${!me.ro ? `<button class="btn sm" id="hWs">Đưa vào phiếu</button>${x.tl || (x.file && /^image\//.test(x.file.mime)) || x.mota ? `<button class="btn sm" id="hQ">Soạn câu hỏi từ học liệu</button><button class="btn sm" id="hAi">${ic("spark")} AI soạn câu hỏi từ học liệu</button>` : ""}` : ""}${x._scope !== "chung" && (x.by === me.uid || me.isQtdl) ? `<button class="btn sm ghost" id="hDel">Xoá</button>` : ""}</div>
      ${dl ? "" : `<p class="small" style="color:var(--c-warn)">Học liệu chỉ được xem, không được tải xuống theo điều kiện sử dụng.</p>`}
      <div id="hAiBox" style="margin-top:8px"></div></div>`, { wide: true });
    const $ = (s) => u.$(s, m.el);
    const pv = $("#hPv");
    let tlData = null, imgUrl = null;
    try {
      if (x.tl) {
        tlData = await tlOf(x);
        pv.innerHTML = tlData.t ? `<div class="nh-paper">${NH.tlHtml(tlData.t)}</div><p class="small muted" style="margin-top:6px">${tlData.sh.q.filter((q) => q.tl === x.tl.id).length} câu hỏi trong ngân hàng đang dùng tư liệu này.</p>` : `<p class="muted">Không tìm thấy tư liệu.</p>`;
      } else if (x.url && ytId(x.url)) pv.innerHTML = `<div style="position:relative;padding-top:56.25%"><iframe src="https://www.youtube-nocookie.com/embed/${ytId(x.url)}" style="position:absolute;inset:0;width:100%;height:100%;border:0;border-radius:10px" allowfullscreen loading="lazy"></iframe></div>`;
      else if (x.url) pv.innerHTML = `<div class="nh-tl">Học liệu là liên kết ngoài: <a href="${u.esc(x.url)}" target="_blank" rel="noopener">${u.esc(x.url)}</a>${x.loai === "sgk" ? "<br><span class='small muted'>Sách được đọc trực tuyến trên trang của NXB Giáo dục Việt Nam; Lesson 360° không sao chép nội dung sách.</span>" : ""}</div>`;
      else if (x.file) {
        const blob = await fileBytes(x, (i, k) => k > 2 && (pv.innerHTML = `<p class="muted">Đang tải ${Math.round((i / k) * 100)}%…</p>`));
        const ext = x.file.ext;
        if (/^(png|jpe?g|gif|webp)$/.test(ext)) pv.innerHTML = `<img src="${(imgUrl = await blobToDataUrl(blob))}" style="max-width:100%;border-radius:10px">`;
        else if (ext === "pdf") pv.innerHTML = `<iframe src="${URL.createObjectURL(blob)}" style="width:100%;height:70vh;border:1px solid var(--line);border-radius:10px"></iframe>`;
        else if (ext === "docx") {
          pv.innerHTML = `<div id="dp" style="background:#eef1f5;padding:8px;border-radius:10px;max-height:70vh;overflow:auto"></div>`;
          await L360.NHX.previewDocx(blob, u.$("#dp", m.el));
        } else if (/^(mp4|webm)$/.test(ext)) pv.innerHTML = `<video controls src="${URL.createObjectURL(blob)}" style="width:100%;border-radius:10px"></video>`;
        else if (/^(mp3|m4a|wav|ogg)$/.test(ext)) pv.innerHTML = `<audio controls src="${URL.createObjectURL(blob)}" style="width:100%"></audio>`;
        else if (/^(txt|csv)$/.test(ext)) pv.innerHTML = `<pre style="white-space:pre-wrap;max-height:60vh;overflow:auto">${u.esc(await blob.text())}</pre>`;
        else pv.innerHTML = `<p class="muted">Định dạng .${u.esc(ext)} chưa xem trước được – hãy tải về.</p>`;
        x._blob = blob;
      } else pv.innerHTML = x.mota ? `<div class="nh-tl">${NH.fmt(x.mota)}</div>` : "";
    } catch (e) {
      pv.innerHTML = `<p style="color:var(--bad)">${u.esc(e.message || e)}</p>`;
    }
    if ($("#hDl"))
      $("#hDl").onclick = async () => {
        const b = x._blob || (await fileBytes(x));
        u.downloadBlob(x.file.n, b);
        NH.log("hl.download", x.id, x.ten);
      };
    $("#hCol").onclick = async () => {
      const cols = await NH.cols();
      const id = cols[0] ? cols[0].id : "";
      await NH.addToCol(id, id ? "" : "Học liệu của tôi", [{ kind: "hl", id: x.id }]);
      u.toast(`Đã lưu vào bộ sưu tập “${cols[0] ? cols[0].ten : "Học liệu của tôi"}”.`, "ok");
    };
    if ($("#hWs"))
      $("#hWs").onclick = async () => {
        let sec;
        if (tlData && tlData.t) sec = { t: "tu-lieu", tl: Object.assign({ _key: "hl:" + x.id }, tlData.t) };
        else if (imgUrl) sec = { t: "hinh", ten: x.ten, src: imgUrl };
        else sec = { t: "van-ban", ten: x.ten, text: `${x.mota || ""}${x.url ? "\nNguồn: " + x.url : ""}\n(${NH.name("nguon", n.loai)}: ${n.ten || ""})`.trim() };
        try {
          const cur = JSON.parse(localStorage.getItem("l360:nh:phieu") || "null");
          if (cur && cur.ws) {
            const w = cur.vers && cur.cur ? cur.vers[cur.cur] : cur.ws;
            w.sections.splice(Math.max(1, w.sections.findIndex((s) => s.t === "cau-hoi")), 0, sec);
            localStorage.setItem("l360:nh:phieu", JSON.stringify(cur));
          } else {
            localStorage.setItem("l360:nh:phieu", JSON.stringify({ ws: { ten: "", loai: "tu-lieu", lop: x.lop, mon: x.mon, cd: "", sections: [{ t: "info" }, sec, { t: "cau-hoi", ten: "Câu hỏi khai thác tư liệu", items: [] }, { t: "nhan-xet" }] }, vers: null, cur: "", mode: "bank", xo: { landscape: false, teacher: false, studentInfo: true, guide: true, font: "Times New Roman", size: 13, spacing: 1.15, margin: { left: 2, right: 1.5, top: 1.5, bottom: 1.5 } } }));
          }
          location.href = "phieu.html" + (location.search.includes("che-do=dien-tap") ? "?che-do=dien-tap" : "");
        } catch (e) {
          u.toast("Không chuyển được sang phiếu: " + e.message, "bad");
        }
      };
    if ($("#hQ"))
      $("#hQ").onclick = () => {
        const q = { lop: x.lop, mon: x.mon };
        if (tlData && tlData.t) Object.assign(q, { tl: tlData.t.id, kt: tlData.t.loai });
        else if (imgUrl) q.media = [{ type: x.loai === "ban-do" ? "map" : x.loai === "so-do" ? "diagram" : "img", src: imgUrl, cap: x.ten }];
        else q.de = (x.mota || "") + "\n";
        q.nguon = { loai: "gv", ten: `Giáo viên ${me.name} soạn từ học liệu “${x.ten}”`, tacGia: me.name, phep: "noi-bo", xm: "chua", luc: u.isoDay(Date.now()), pham: ["day-hoc"] };
        m.close();
        L360.NHEdit.open(q, { title: "Soạn câu hỏi từ học liệu", onSaved: () => u.toast("Đã lưu câu hỏi – xem ở trang Ngân hàng câu hỏi.", "ok") });
      };
    if ($("#hAi"))
      $("#hAi").onclick = async () => {
        const sh = tlData ? tlData.sh : await NH.loadShard(x.mon, x.lop);
        const txt = tlData && tlData.t ? (tlData.t.nd || []).map((b) => (b.t === "table" ? b.rows.map((r) => r.join(" | ")).join("\n") : b.t === "chart" ? `Biểu đồ ${b.kind}: ${b.labels.join(", ")} – ${b.series.map((s) => s.name + ": " + s.values.join(", ")).join("; ")}` : b.text)).join("\n") : x.mota || x.ten;
        L360.NHAI.panel($("#hAiBox"), {
          title: "AI soạn câu hỏi khai thác học liệu",
          hint: "Câu hỏi được lưu vào kho của tôi ở trạng thái AI đề xuất, gắn tư liệu này.",
          prompt: () => L360.NHAI.promptGen({ sh, cds: [], counts: { "mcq|NB": 2, "mcq|TH": 2, "tf|TH": 1, "short|VD": 1, "essay|VD": 1 }, extra: `Mọi câu khai thác tư liệu sau (đặt "tl": "t1" và khai báo lại tư liệu t1 đúng nội dung này trong "tl"):\n"""\n${txt.slice(0, 6000)}\n"""` }),
          onResult: async (data) => {
            const tls = {};
            (data.tl || []).map(L360.NHAI.normTl).filter(Boolean).forEach((t) => (tls[t.id] = t));
            let ok = 0;
            for (const raw of data.items || []) {
              const q = L360.NHAI.normQ(raw, { mon: x.mon, lop: x.lop, sh });
              delete q._flags;
              q.st = "ai";
              q.nguon = L360.NHAI.aiSource();
              if (tlData && tlData.t) q.tl = tlData.t.id;
              else if (q.tl && tls[q.tl]) q._tl = { [q.tl]: tls[q.tl] };
              try {
                await NH.saveQ(q, "mine");
                ok++;
              } catch (e) {
                console.warn(e);
              }
            }
            return `Đã lưu ${ok} câu AI đề xuất vào kho của tôi.`;
          }
        });
      };
    if ($("#hDel"))
      $("#hDel").onclick = async () => {
        if (!(await u.confirm("Xoá học liệu này?", "Xoá"))) return;
        await NH.removeDoc("hl", x);
        if (x.file) await S().remove(blobBase(x)).catch(() => {});
        m.close();
        load();
      };
  }
  const blobToDataUrl = (b) =>
    new Promise((res) => {
      const r = new FileReader();
      r.onload = () => res(r.result);
      r.readAsDataURL(b);
    });

  /* ---------- Tải lên ---------- */
  function upload() {
    const m = u.modal(`<h2>Tải học liệu lên</h2><p class="small muted">Tệp tối đa 10 MB (ảnh, PDF, Word, âm thanh, video ngắn, văn bản) hoặc liên kết (YouTube, Drive…). Chỉ tải lên học liệu thầy cô có quyền chia sẻ; ghi rõ nguồn, giấy phép.</p>
      <div class="seg" id="uMode"><button data-m="file" class="on">Tệp</button><button data-m="link">Liên kết</button></div>
      <div class="nh-form" style="margin-top:10px">
        <label class="w4" id="uFileL">Tệp<input type="file" id="uF"></label><label class="w4 hidden" id="uLinkL">Liên kết<input id="uU" placeholder="https://…"></label>
        <label class="w2">Tên học liệu<input id="uT"></label><label>Loại<select id="uL">${T.loaiHocLieu.filter((x) => x.id !== "sgk").map((x) => `<option value="${x.id}">${u.esc(x.name)}</option>`).join("")}</select></label><label>Kho<select id="uSc">${NH.writableScopes().map((s) => `<option value="${s.id}">${u.esc(s.name)}</option>`).join("")}</select></label>
        <label>Lớp<select id="uLop">${NH.GRADES.map((g) => `<option ${g === Number(f.lop || 10) ? "selected" : ""}>${g}</option>`).join("")}</select></label><label>Môn<select id="uMon">${T.subjects.map((s) => `<option value="${s.id}" ${s.id === (f.mon || "lich-su") ? "selected" : ""}>${u.esc(s.name)}</option>`).join("")}</select></label><label>Bộ sách<select id="uBs">${T.series.map((s) => `<option value="${s.id}" ${s.id === "kntt" ? "selected" : ""}>${u.esc(s.name)}</option>`).join("")}</select></label><label>Học kì<select id="uHk"><option value="0">Cả năm</option><option value="1">HK I</option><option value="2">HK II</option></select></label>
        <label class="w2">Chủ đề / chương<input id="uCd" placeholder="(tuỳ chọn)"></label><label class="w2">Bài<input id="uBai" placeholder="(tuỳ chọn)"></label>
        <label class="w2">Mục tiêu sử dụng<select id="uMuc" multiple size="3">${T.mucTieuHL.map((x) => `<option value="${x.id}">${u.esc(x.name)}</option>`).join("")}</select></label><label class="w2">Mô tả<textarea id="uMo" rows="3"></textarea></label>
        <label>Loại nguồn<select id="uNL">${T.nguon.map((x) => `<option value="${x.id}" ${x.id === "gv" ? "selected" : ""}>${u.esc(x.name)}</option>`).join("")}</select></label><label class="w2">Tên nguồn<input id="uNT" placeholder="VD: Tự biên soạn / tên tài liệu gốc"></label><label>Tác giả / đơn vị<input id="uNA" value="${u.esc(me.name)}"></label>
        <label class="w2">Đường dẫn nguồn<input id="uNU" placeholder="https://… (nếu có)"></label><label>Giấy phép<select id="uNP">${T.phep.map((x) => `<option value="${x.id}" ${x.id === "noi-bo" ? "selected" : ""}>${u.esc(x.name)}</option>`).join("")}</select></label><label>Phạm vi được dùng<select id="uPh" multiple size="3">${T.phamViDung.map((x) => `<option value="${x.id}" ${["day-hoc", "tai-xuong"].includes(x.id) ? "selected" : ""}>${u.esc(x.name)}</option>`).join("")}</select></label>
      </div><div class="row" style="margin-top:8px"><div class="bar-track grow hidden" id="uP" style="height:8px"><div class="bar-fill" style="width:0%"></div></div><span class="small" id="uMsg"></span></div>
      <div class="row" style="justify-content:flex-end;margin-top:10px"><button class="btn" data-close>Huỷ</button><button class="btn primary" id="uGo">Lưu học liệu</button></div>`, { wide: true });
    const $ = (s) => u.$(s, m.el);
    let mode = "file";
    u.$$("[data-m]", m.el).forEach((b) => (b.onclick = () => {
      mode = b.dataset.m;
      u.$$("[data-m]", m.el).forEach((x) => x.classList.toggle("on", x === b));
      $("#uFileL").classList.toggle("hidden", mode !== "file");
      $("#uLinkL").classList.toggle("hidden", mode !== "link");
    }));
    $("#uF").onchange = () => {
      const file = $("#uF").files[0];
      if (!file) return;
      if (!$("#uT").value) $("#uT").value = file.name.replace(/\.[^.]+$/, "");
      const ext = file.name.split(".").pop().toLowerCase();
      $("#uL").value = /^(png|jpe?g|gif|webp)$/.test(ext) ? "hinh" : ext === "pdf" ? "pdf" : ext === "docx" ? "word" : /^(mp4|webm)$/.test(ext) ? "video" : /^(mp3|m4a|wav|ogg)$/.test(ext) ? "am-thanh" : "van-ban";
    };
    $("#uGo").onclick = async () => {
      const btn = $("#uGo");
      try {
        const ten = $("#uT").value.trim();
        if (!ten) throw new Error("Nhập tên học liệu.");
        const scope = $("#uSc").value;
        const doc = { ten, loai: $("#uL").value, lop: Number($("#uLop").value), mon: $("#uMon").value, bs: $("#uBs").value, hk: Number($("#uHk").value), chuDe: $("#uCd").value.trim(), bai: $("#uBai").value.trim(), muc: [...$("#uMuc").selectedOptions].map((o) => o.value), mota: $("#uMo").value.trim(), st: scope === "mine" ? "cxm" : me.isQtdl ? "duyet" : "cho", nguon: { loai: $("#uNL").value, ten: $("#uNT").value.trim() || ten, tacGia: $("#uNA").value.trim(), url: $("#uNU").value.trim(), phep: $("#uNP").value, pham: [...$("#uPh").selectedOptions].map((o) => o.value), luc: u.isoDay(Date.now()), xm: $("#uNL").value === "gv" ? "da" : "chua" } };
        if (!T.subjects.find((s) => s.id === doc.mon).levels.includes(NH.capOf(doc.lop))) throw new Error("Môn không có ở lớp này.");
        btn.disabled = true;
        if (mode === "link") {
          const url = $("#uU").value.trim();
          if (!/^https:\/\/\S+$/i.test(url)) throw new Error("Liên kết phải bắt đầu bằng https://");
          doc.url = url;
          await NH.saveDoc("hl", doc, scope);
        } else {
          const file = $("#uF").files[0];
          if (!file) throw new Error("Chọn tệp.");
          if (file.size > MAXF) throw new Error("Tệp lớn hơn 10 MB – hãy nén hoặc dùng liên kết (Drive, YouTube).");
          const saved = await NH.saveDoc("hl", doc, scope);
          const b64 = await new Promise((res, rej) => {
            const r = new FileReader();
            r.onload = () => res(String(r.result).replace(/^data:[^,]*,/, ""));
            r.onerror = () => rej(r.error);
            r.readAsDataURL(file);
          });
          const n = Math.max(1, Math.ceil(b64.length / CHUNK));
          const base = blobBase(saved);
          $("#uP").classList.remove("hidden");
          for (let i = 0; i < n; i++) {
            $("#uP").firstElementChild.style.width = Math.round((i / n) * 100) + "%";
            $("#uMsg").textContent = `Đang tải lên ${Math.round((i / n) * 100)}%`;
            await S().set(`${base}/${i}`, b64.slice(i * CHUNK, (i + 1) * CHUNK));
          }
          const ext = file.name.split(".").pop().toLowerCase();
          await NH.saveDoc("hl", Object.assign(saved, { file: { n: file.name, ext, size: file.size, mime: file.type || "", chunks: n } }), scope);
        }
        u.toast("Đã lưu học liệu.", "ok");
        m.close();
        load();
      } catch (e) {
        $("#uMsg").textContent = e.message || String(e);
        $("#uMsg").style.color = "var(--bad)";
        btn.disabled = false;
      }
    };
  }

  init().catch((e) => {
    console.error(e);
    app.innerHTML = `<main class="wrap"><div class="card"><h2>Chưa mở được Học liệu</h2><p>${u.esc(e.message || e)}</p></div></main>`;
  });
})();
