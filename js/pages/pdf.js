/* Trang "Word → PDF": chuyển giáo án, đề kiểm tra, hồ sơ (.docx) sang PDF giữ nguyên bố cục; tuỳ chọn đặt mật khẩu mở tệp.
   Tệp PDF có sẵn: chỉ đặt mật khẩu. Mọi xử lí chạy trên máy, không tải tệp lên mạng. */
(function () {
  const L360 = window.L360;
  const u = L360.u;
  const ic = L360.icon;
  const app = u.$("#app");
  let teacher = null;
  const nho = { doc: (k, d) => { try { return localStorage.getItem("l360.pdf." + k) || d; } catch (e) { return d; } }, ghi: (k, v) => { try { localStorage.setItem("l360.pdf." + k, v); } catch (e) {} } };
  const W = () => L360.Word2Pdf;
  const st = { files: [], pw: false, lock: false, busy: false, font: nho.doc("font", ""), may: nho.doc("may", "1") === "1" };
  const fmtSize = (n) => (n > 1048576 ? (n / 1048576).toFixed(1).replace(".", ",") + " MB" : Math.max(1, Math.round(n / 1024)) + " KB");
  const pdfName = (n) => String(n || "tai-lieu").replace(/\.(docx|pdf)$/i, "") + ".pdf";

  function render() {
    app.innerHTML =
      L360.shell.topbar(`${L360.shell.modeBadge()}${L360.shell.userMenu(teacher)}`, { sub: "Chuyển Word sang PDF", nav: "pdf" }) +
      `<main class="wrap" style="max-width:1100px">
        <h1 style="margin-bottom:4px">Chuyển Word sang PDF</h1>
        <p class="muted" style="margin:0 0 16px">Giáo án, đề kiểm tra, hồ sơ (.docx) → PDF giữ nguyên bố cục, khổ giấy, lề, bảng, đánh số, hình ảnh. Có thể đặt mật khẩu mở tệp để nộp. Tệp được xử lí ngay trên máy của thầy cô, không tải lên mạng.</p>
        <div class="grid" style="grid-template-columns:minmax(0,1.3fr) minmax(0,1fr);gap:16px;align-items:start">
          <section class="card"><h2 style="margin-top:0">1. Chọn tệp</h2>
            <label class="bg-drop" id="pdDrop"><input type="file" accept=".docx,.pdf" multiple hidden>${ic("upload")}<b>Chọn hoặc kéo thả tệp Word (.docx)</b><span class="small muted">Chọn được nhiều tệp cùng lúc. Tệp PDF có sẵn: chỉ đặt mật khẩu.</span></label>
            <div id="pdList" style="margin-top:12px">${listHtml()}</div>
          </section>
          <section class="card"><h2 style="margin-top:0">2. Tuỳ chọn</h2>
            <label class="field" style="margin-bottom:6px">Phông chữ trong PDF<select id="pdFont"><option value="">Theo tệp Word (giữ phông gốc)</option>${W().CHON.map(([k, t]) => `<option value="${k}" ${st.font === k ? "selected" : ""}>${t}</option>`).join("")}</select></label>
            <p class="pd-mau" id="pdMau" aria-hidden="true"></p>
            ${W().docDuoc() ? `<label class="row nowrap small" style="gap:8px;margin-bottom:4px"><input type="checkbox" id="pdMay" ${st.may ? "checked" : ""}> Dùng phông cài trên máy này để giống hệt bản Word</label>` : ""}
            <p class="tiny muted" id="pdMayGhi" style="margin:0 0 16px"></p>
            <label class="row nowrap" style="gap:8px;font-weight:650"><input type="checkbox" id="pdPw" ${st.pw ? "checked" : ""}> Đặt mật khẩu mở tệp PDF</label>
            <div id="pdPwBox" class="${st.pw ? "" : "hidden"}" style="margin-top:10px">
              <label class="field">Mật khẩu<div class="row nowrap"><input id="pdP1" type="password" autocomplete="new-password" placeholder="Ít nhất 4 kí tự, không dấu"><button class="btn sm ghost" id="pdEye" type="button" title="Hiện/ẩn mật khẩu">👁</button></div></label>
              <label class="field">Nhập lại mật khẩu<input id="pdP2" type="password" autocomplete="new-password"></label>
              <label class="row nowrap small" style="gap:8px"><input type="checkbox" id="pdLock" ${st.lock ? "checked" : ""}> Không cho chỉnh sửa, sao chép nội dung (vẫn xem và in được)</label>
              <p class="tiny muted" style="margin:8px 0 0">Mã hoá AES-256. Ứng dụng không lưu mật khẩu – thầy cô ghi nhớ để gửi kèm khi nộp.</p>
            </div>
            <button class="btn primary lg block" id="pdGo" style="margin-top:16px" ${st.files.length && !st.busy ? "" : "disabled"}>${ic("print")} Chuyển sang PDF</button>
            <p id="pdProg" class="small muted" style="margin:8px 0 0"></p>
          </section>
        </div>
        <section class="card" style="margin-top:16px"><h3 style="margin-top:0">Lưu ý</h3><ul class="small muted" style="margin:0">
          <li>Trên máy tính dùng Chrome hoặc Edge: PDF lấy đúng phông cài trên máy (Times New Roman, Arial, Cambria, phông UTM…). Trên Safari, Firefox, điện thoại, iPad: PDF dùng phông cùng dáng, cùng độ rộng chữ nên dòng và trang vẫn giữ như bản Word.</li>
          <li>Tệp cũ gõ bằng phông .VnTime (TCVN3) hoặc VNI-Times: chữ được đổi sang Unicode, không còn bị lỗi dấu.</li>
          <li>Tệp lưu bằng Word: ngắt trang đúng như Word. Tệp do phần mềm khác tạo: ứng dụng tự ngắt trang tại khoảng giữa các dòng.</li>
          <li>Công thức Toán (Equation), biểu đồ Excel nhúng có thể hiển thị khác: thầy cô xem lại trước khi nộp.</li>
        </ul></section>
      </main>` +
      L360.shell.footer();
    L360.shell.bindUserMenu(teacher);
    bind();
  }
  // "Times New Roman (đúng phông của máy)"…
  const CACH = { may: "đúng phông của máy", dung: "đúng phông", giong: "phông cùng dáng, cùng cỡ" };
  const phongHtml = (ds) => "Phông: " + ds.slice(0, 5).map((p) => `<b>${u.esc(p.ten)}</b> (${p.kieu === "thay" ? `${W().docDuoc() && st.may ? "máy không có, " : ""}thay bằng ${u.esc(p.bang)}` : CACH[p.kieu]})`).join(", ") + (ds.length > 5 ? ` và ${ds.length - 5} phông khác` : "");
  async function mau() {
    const el = u.$("#pdMau"), ghi = u.$("#pdMayGhi");
    if (!el) return;
    el.classList.toggle("hidden", !st.font);
    if (st.font) {
      const k = st.font, css = await W().xemPhong(k).catch(() => "");
      if (st.font !== k || !css) return;
      el.style.fontFamily = `"${css}"`;
      el.textContent = "Trường em có đủ sách vở, bút thước. Bài 12: 3,75 điểm";
    }
    const q = await W().quyenMay();
    ghi.textContent = !W().docDuoc()
      ? "Trình duyệt này không cho đọc phông cài trên máy nên PDF dùng phông cùng dáng, cùng độ rộng chữ. Cần đúng hệt phông trong Word, thầy cô mở trang này bằng Chrome hoặc Edge trên máy tính."
      : !st.may
        ? "PDF dùng phông cùng dáng, cùng độ rộng chữ đi kèm ứng dụng."
        : q === "denied"
          ? "Trình duyệt đang chặn quyền xem phông chữ. Thầy cô bấm biểu tượng bên trái địa chỉ trang, cho phép “Phông chữ” rồi tải lại trang."
          : q === "granted"
            ? "Đã được phép đọc phông của máy. Phông chỉ được đọc trên máy, không gửi đi đâu."
            : "Lần đầu, trình duyệt hỏi quyền xem phông chữ trên máy: thầy cô chọn Cho phép. Phông chỉ được đọc trên máy, không gửi đi đâu.";
  }
  function listHtml() {
    if (!st.files.length) return `<p class="small muted" style="margin:0">Chưa chọn tệp.</p>`;
    return st.files
      .map(
        (f, i) => `<div class="pd-row ${f.err ? "bad" : f.out ? "ok" : ""}"><span class="pd-ic">${/\.pdf$/i.test(f.file.name) ? "PDF" : "W"}</span><div class="grow" style="min-width:0"><b class="ellipsis" style="display:block">${u.esc(f.file.name)}</b>
          ${f.out && f.phong && f.phong.length ? `<span class="tiny pd-ph">${phongHtml(f.phong)}</span>` : ""}<span class="tiny muted">${fmtSize(f.file.size)}${f.out ? ` → PDF ${f.pages ? f.pages + " trang · " : ""}${fmtSize(f.out.byteLength)}${f.pw ? " · 🔒 có mật khẩu" : ""}` : ""}${f.err ? ` · <span style="color:var(--bad)">${u.esc(f.err)}</span>` : f.doing ? " · đang chuyển…" : ""}</span></div>
          ${f.out ? `<button class="btn sm primary" data-dl="${i}">${ic("download")} Tải PDF</button>${f.plain ? `<button class="btn sm" data-pv="${i}">Xem trước</button>` : ""}` : ""}<button class="btn sm ghost" data-rm="${i}" title="Bỏ tệp">✕</button></div>`
      )
      .join("");
  }
  const drawList = () => {
    const el = u.$("#pdList");
    if (el) el.innerHTML = listHtml();
    const go = u.$("#pdGo");
    if (go) go.disabled = !st.files.length || st.busy;
    bindList();
  };
  function bindList() {
    u.$$("[data-dl]").forEach((b) => (b.onclick = () => {
      const f = st.files[Number(b.dataset.dl)];
      u.downloadBlob(pdfName(f.file.name), new Blob([f.out], { type: "application/pdf" }));
    }));
    u.$$("[data-pv]").forEach((b) => (b.onclick = () => {
      const f = st.files[Number(b.dataset.pv)];
      window.open(URL.createObjectURL(new Blob([f.plain], { type: "application/pdf" })), "_blank");
    }));
    u.$$("[data-rm]").forEach((b) => (b.onclick = () => (st.files.splice(Number(b.dataset.rm), 1), drawList())));
  }
  function add(list) {
    [...list].forEach((file) => {
      if (!/\.(docx|pdf)$/i.test(file.name)) return u.toast(`${file.name}: chỉ nhận tệp .docx hoặc .pdf (tệp .doc cũ hãy mở bằng Word, lưu lại dạng .docx).`, "bad", 6000);
      st.files.push({ file });
    });
    drawList();
  }
  function bind() {
    const dz = u.$("#pdDrop");
    const inp = dz.querySelector("input");
    inp.onchange = () => (add(inp.files), (inp.value = ""));
    dz.ondragover = (e) => (e.preventDefault(), dz.classList.add("over"));
    dz.ondragleave = () => dz.classList.remove("over");
    dz.ondrop = (e) => (e.preventDefault(), dz.classList.remove("over"), add(e.dataTransfer.files));
    u.$("#pdFont").onchange = (e) => ((st.font = e.target.value), nho.ghi("font", st.font), boCu(), mau());
    if (u.$("#pdMay")) u.$("#pdMay").onchange = (e) => ((st.may = e.target.checked), nho.ghi("may", st.may ? "1" : "0"), boCu(), mau());
    mau();
    u.$("#pdPw").onchange = (e) => ((st.pw = e.target.checked), u.$("#pdPwBox").classList.toggle("hidden", !st.pw));
    u.$("#pdLock").onchange = (e) => (st.lock = e.target.checked);
    u.$("#pdEye").onclick = () => ["#pdP1", "#pdP2"].forEach((s) => (u.$(s).type = u.$(s).type === "password" ? "text" : "password"));
    u.$("#pdGo").onclick = run;
    bindList();
  }
  // Đổi phông: các tệp đã chuyển được chuyển lại ở lần bấm sau
  const boCu = () => (st.files.forEach((f) => (f.cu = true)), drawList());
  async function run() {
    let pw = "";
    if (st.pw) {
      pw = u.$("#pdP1").value;
      if (pw.length < 4) return u.toast("Mật khẩu cần ít nhất 4 kí tự.", "bad");
      if (/[^\x20-\x7E]/.test(pw)) return u.toast("Mật khẩu chỉ dùng chữ không dấu, số và kí hiệu (để mọi phần mềm đọc PDF mở được).", "bad", 5000);
      if (pw !== u.$("#pdP2").value) return u.toast("Hai lần nhập mật khẩu chưa khớp.", "bad");
    } else if (st.files.some((f) => /\.pdf$/i.test(f.file.name))) return u.toast("Tệp PDF có sẵn: hãy bật “Đặt mật khẩu mở tệp” và nhập mật khẩu.", "bad", 5000);
    // Hỏi quyền ngay trong lúc bấm nút (trình duyệt chỉ cho hỏi lúc này)
    if (st.may && st.files.some((f) => !/\.pdf$/i.test(f.file.name))) (await W().docMay(true), mau());
    st.busy = true;
    drawList();
    const prog = u.$("#pdProg");
    let ok = 0;
    for (const f of st.files) {
      if (f.out && f.pw === !!pw && !f.cu) continue;
      Object.assign(f, { doing: true, err: "", out: null, plain: null, cu: false });
      drawList();
      try {
        const r = await L360.Word2Pdf.convert(f.file, { password: pw, lock: st.lock, font: st.font, may: st.may, title: f.file.name, onProgress: (t) => (prog.textContent = `${f.file.name}: ${t}`) });
        Object.assign(f, { out: r.bytes, plain: r.plain, pages: r.pages, phong: r.phong, pw: !!pw, doing: false });
        ok++;
        if (st.files.length === 1) u.downloadBlob(pdfName(f.file.name), new Blob([r.bytes], { type: "application/pdf" }));
      } catch (e) {
        console.warn(e);
        Object.assign(f, { err: e.message || "Không chuyển được tệp này.", doing: false });
      }
      drawList();
    }
    st.busy = false;
    prog.textContent = "";
    drawList();
    if (ok) u.toast(st.files.length === 1 ? "Đã chuyển xong và tải PDF về máy." : `Đã chuyển ${ok} tệp – bấm “Tải PDF” ở từng tệp.`, "ok", 4500);
  }

  (async function init() {
    teacher = await L360.Auth.requireTeacher(app, { title: "Đăng nhập để chuyển Word sang PDF" });
    render();
  })();
})();
