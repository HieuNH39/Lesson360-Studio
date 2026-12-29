/* 360° Arena – khung soạn từng câu toàn màn hình: chọn dạng câu, ô đáp án màu, ảnh, công thức, xem thử. */
(function () {
  const L360 = window.L360;
  const u = L360.u;
  const A = L360.Arena;
  const ic = L360.icon;
  const esc = u.esc;
  const X = {};
  /* ---------- Dạng câu ---------- */
  // Hình nhỏ cho từng dạng: vẽ đúng cách học sinh trả lời
  const O = (x, y, w, h, c = "#fff", o = 1, r = 7) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}" opacity="${o}"/>`;
  const V = (x, y, c = "#fff", k = 1) => `<path d="M${x} ${y}l${4 * k} ${4 * k} ${8 * k}-${9 * k}" fill="none" stroke="${c}" stroke-width="${3.4 * k}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const N = (x, y, c = "#fff") => `<path d="M${x} ${y}l9 9m0-9l-9 9" stroke="${c}" stroke-width="3.400" stroke-linecap="round"/>`;
  const T = (x, y, w, c = "#fff", o = 0.9) => `<rect x="${x}" y="${y}" width="${w}" height="5" rx="2.500" fill="${c}" opacity="${o}"/>`;
  const H = {
    mcq: O(34, 14, 60, 26, "#fff", 1) + V(42, 27, "#1FAE58") + T(62, 24.5, 22, "#2C1478") + O(104, 14, 60, 26, "#fff", 0.32) + O(34, 48, 60, 26, "#fff", 0.32) + O(104, 48, 60, 26, "#fff", 0.32),
    multi: [0, 1, 2].map((i) => O(44, 12 + i * 23, 17, 17, "#fff", i === 1 ? 0.35 : 1, 5) + (i === 1 ? "" : V(47, 20 + i * 23, "#1FAE58", 0.9)) + T(70, 18 + i * 23, i === 1 ? 62 : 84, "#fff", i === 1 ? 0.5 : 0.95)).join(""),
    tf1: O(30, 22, 64, 44, "#1FC465", 1, 13) + V(55, 45) + O(104, 22, 64, 44, "#EF3E66", 1, 13) + N(131, 39.5),
    tf: [0, 1, 2, 3].map((i) => T(34, 15 + i * 18, 72, "#fff", 0.85) + `<circle cx="130" cy="${17.5 + i * 18}" r="7" fill="${i % 3 ? "#fff" : "#1FC465"}" opacity="${i % 3 ? 0.35 : 1}"/><circle cx="152" cy="${17.5 + i * 18}" r="7" fill="${i % 3 ? "#EF3E66" : "#fff"}" opacity="${i % 3 ? 1 : 0.35}"/>`).join(""),
    dien: T(32, 22, 134, "#fff", 0.8) + O(48, 40, 102, 30, "#fff", 1, 9) + T(60, 52.5, 44, "#2C1478") + O(109, 46, 3, 18, "#F9660B", 1, 1.5),
    chotrong: T(32, 17, 38) + O(76, 8, 46, 22, "#fff", 1, 7) + T(86, 17, 26, "#2C1478") + T(128, 17, 38) + T(32, 39, 60) + `<rect x="99" y="31" width="42" height="20" rx="7" fill="none" stroke="#fff" stroke-width="2.500" stroke-dasharray="5 4"/>` + O(46, 60, 44, 20, "#FFD84A", 1, 7) + O(104, 60, 44, 20, "#fff", 0.4, 7),
    ghep: [0, 1, 2].map((i) => O(30, 10 + i * 25, 48, 18, "#fff", 1, 6) + O(120, 10 + i * 25, 48, 18, "#fff", 0.55, 6)).join("") + `<path d="M78 19C98 19 100 44 120 44M78 44C98 44 100 19 120 19M78 69h42" fill="none" stroke="#FFD84A" stroke-width="3.500" stroke-linecap="round"/>`,
    phanloai: O(30, 30, 64, 50, "#fff", 0.28, 11) + O(104, 30, 64, 50, "#fff", 0.28, 11) + O(38, 40, 47, 14, "#fff", 1, 5) + O(38, 59, 34, 14, "#fff", 1, 5) + O(112, 40, 40, 14, "#fff", 1, 5) + `<g transform="rotate(-9 120 16)">${O(94, 7, 50, 17, "#FFD84A", 1, 6)}</g>`,
    sapxep: [0, 1, 2].map((i) => O(40 + i * 8, 10 + i * 25, 106, 19, "#fff", i === 1 ? 1 : 0.5, 7) + `<text x="${52 + i * 8}" y="${24.5 + i * 25}" font-size="14" font-weight="900" fill="#2C1478">${i + 1}</text>` + T(66 + i * 8, 17 + i * 25, 62, "#2C1478", 0.55)).join(""),
    essay: O(44, 8, 98, 74, "#fff", 1, 9) + [0, 1, 2, 3].map((i) => T(56, 21 + i * 13, i === 3 ? 34 : 72, "#2C1478", 0.3)).join("") + `<path d="M104 72l44-46 10 10-44 46-14 4z" fill="#FFD84A"/>`,
    khaosat: [0, 1, 2].map((i) => O(34, 12 + i * 24, 130, 17, "#fff", 0.28, 8.5) + O(34, 12 + i * 24, [104, 58, 30][i], 17, i ? "#fff" : "#FFD84A", 1, 8.5)).join(""),
    maytu: `<g font-weight="900" fill="#fff" text-anchor="middle"><text x="99" y="52" font-size="30">ý kiến</text><text x="52" y="26" font-size="15" opacity=".8">sáng tạo</text><text x="146" y="25" font-size="17" fill="#FFD84A">của em</text><text x="54" y="76" font-size="14" opacity=".65">vui</text><text x="142" y="76" font-size="16" opacity=".85">cả lớp</text></g>`
  };
  X.KINDS = [
    ["mcq", "Trắc nghiệm", "Một đáp án đúng", "#2F7BFF", "#1748D8"],
    ["multi", "Nhiều đáp án", "Chọn tất cả đáp án đúng", "#A56BFF", "#6A1FE0"],
    ["tf1", "Đúng / Sai", "Một nhận định", "#7B5CF0", "#3E1FA8"],
    ["tf", "Đúng / Sai 4 ý", "Theo cấu trúc đề mới", "#5B6CF5", "#2B36B8"],
    ["dien", "Điền khuyết", "Gõ câu trả lời ngắn", "#FFA53D", "#EE6408"],
    ["chotrong", "Kéo từ vào chỗ trống", "Hoàn thành đoạn văn", "#FF7F6B", "#DB2F4F"],
    ["ghep", "Ghép cặp", "Nối hai cột", "#FF77B0", "#D42474"],
    ["phanloai", "Phân loại", "Kéo thẻ vào từng nhóm", "#33CDB0", "#0A8A7C"],
    ["sapxep", "Sắp xếp", "Đặt đúng thứ tự", "#35B4F2", "#0B6FC4"],
    ["essay", "Tự luận", "Giáo viên chấm", "#8C86B8", "#524A85"],
    ["khaosat", "Khảo sát", "Hỏi ý kiến, không tính điểm", "#FF9D5C", "#D9541E"],
    ["maytu", "Đám mây từ", "Mỗi em gõ vài từ, không tính điểm", "#5AC8F5", "#1B7FC4"]
  ];
  X.make = (k) => {
    const q = A.blank(k === "tf1" ? "mcq" : k);
    if (k === "tf1") Object.assign(q, { opts: ["Đúng", "Sai"], fix: 1 });
    return q;
  };
  X.pick = (cb, extra = "") => {
    const m = u.modal(`<h2>Thêm câu hỏi</h2><div class="qk">${X.KINDS.map(([k, t, d, c1, c2]) => `<button data-k="${k}" style="--k:${c1};--k2:${c2}"><i><svg viewBox="0 0 198 88" aria-hidden="true">${H[k]}</svg></i><b>${t}</b><span>${d}</span></button>`).join("")}</div>${extra}`, { wide: true });
    u.$$("[data-k]", m.el).forEach((b) => (b.onclick = () => (m.close(), cb(X.make(b.dataset.k)))));
    return m;
  };
  X.TIMES = [[0, "Theo phiên"], [5, "5 giây"], [10, "10 giây"], [15, "15 giây"], [20, "20 giây"], [30, "30 giây"], [45, "45 giây"], [60, "1 phút"], [90, "1,5 phút"], [120, "2 phút"], [180, "3 phút"], [300, "5 phút"], [600, "10 phút"], [900, "15 phút"]];
  X.PTS = [0.25, 0.5, 1, 2, 3, 4, 5, 10];
  const vn = (x) => String(x).replace(".", ",");
  X.timeOpts = (v) => (X.TIMES.some(([t]) => t === Number(v || 0)) ? X.TIMES : X.TIMES.concat([[Number(v), `${v} giây`]])).map(([t, l]) => `<option value="${t}" ${t === Number(v || 0) ? "selected" : ""}>${l}</option>`).join("");
  X.ptOpts = (v) => (X.PTS.includes(Number(v)) ? X.PTS : X.PTS.concat([Number(v)]).sort((a, b) => a - b)).map((p) => `<option value="${p}" ${p === Number(v) ? "selected" : ""}>${vn(p)} điểm</option>`).join("");
  X.lvOpts = (v) => `<option value="">Mức độ</option>${Object.keys(A.LV).map((l) => `<option value="${l}" ${v === l ? "selected" : ""}>${A.LV[l]}</option>`).join("")}`;

  /* ---------- Công thức: gõ x^2, H_2, a/b, sqrt(x) → MathML ---------- */
  const SYM = { "<=": "≤", ">=": "≥", "!=": "≠", "+-": "±", "->": "→", "*": "·" };
  X.math = (src) => {
    const tk = String(src).match(/sqrt|<=|>=|!=|\+-|->|\d+(?:[.,]\d+)?|\p{L}\p{M}*|\s+|./gsu) || [];
    let i = 0;
    const row = (x) => `<mrow>${x}</mrow>`;
    const skip = () => { while (/^\s/.test(tk[i] || "")) i++; };
    const grp = (end) => { i++; const x = expr(end); if (tk[i] === end) i++; return x; };
    function atom() {
      skip();
      const t = tk[i];
      if (t == null) return ["", ""];
      if (t === "sqrt") { i++; skip(); const a = atom(); return [`<msqrt>${a[1]}</msqrt>`, `<msqrt>${a[1]}</msqrt>`]; }
      if (t === "(" || t === "{") { const x = grp(t === "(" ? ")" : "}"); return [t === "(" ? row(`<mo>(</mo>${x}<mo>)</mo>`) : row(x), row(x)]; }
      i++;
      const h = /^\d/.test(t) ? `<mn>${t}</mn>` : /^\p{L}/u.test(t) ? `<mi>${t}</mi>` : `<mo>${esc(SYM[t] || t)}</mo>`;
      return [h, h];
    }
    function post() {
      let a = atom(), sb = "", sp = "";
      for (;;) {
        if (tk[i] === "^" && !sp) (i++, (sp = atom()[1]));
        else if (tk[i] === "_" && !sb) (i++, (sb = atom()[1]));
        else break;
      }
      if (!sb && !sp) return a;
      const h = sb && sp ? `<msubsup>${a[0]}${sb}${sp}</msubsup>` : sp ? `<msup>${a[0]}${sp}</msup>` : `<msub>${a[0]}${sb}</msub>`;
      return [h, h];
    }
    function expr(end) {
      let out = "";
      while (i < tk.length && tk[i] !== end) {
        if (/^\s/.test(tk[i])) { i++; continue; }
        let a = post();
        while ((skip(), tk[i] === "/")) { i++; const b = post(); const f = `<mfrac>${a[1] || row("")}${b[1] || row("")}</mfrac>`; a = [f, f]; }
        out += a[0];
      }
      return out;
    }
    let r = "";
    while (i < tk.length) { r += expr(null); if (i < tk.length) i++; }
    return `<math>${row(r)}</math>`;
  };
  function mathDlg(cb) {
    const T = [["Phân số", "(a)/(b)"], ["Căn", "sqrt(x)"], ["Mũ", "x^2"], ["Chỉ số", "H_2O"], ["Cả hai", "x_1^2"]];
    const m = u.modal(`<h2>Chèn công thức</h2><input id="mi" class="qe-mi" type="text" autocomplete="off" spellcheck="false" placeholder="Ví dụ: x^2 + (a+b)/2 = sqrt(5)" aria-label="Công thức"><div class="qe-mt">${T.map(([n, v]) => `<button class="btn sm" data-t="${v}">${n}</button>`).join("")}</div><div class="qe-ms">${[..."×÷±·≤≥≠≈∞∈∉⊂∪∩∅∀∃∠⊥∥△°πΔαβγλμωθΩ→⇌⇒⇔∑∫"].map((c) => `<button data-t="${c}">${c}</button>`).join("")}</div><div class="qe-mp" id="mp"></div><div class="row" style="justify-content:flex-end"><button class="btn primary" id="mk">Chèn</button></div>`);
    const i = u.$("#mi", m.el), p = u.$("#mp", m.el);
    const f = () => (p.innerHTML = i.value.trim() ? X.math(i.value) : `<span class="muted small">Xem trước hiện ở đây</span>`);
    i.oninput = f;
    f();
    u.$$("[data-t]", m.el).forEach((b) => (b.onclick = () => (i.setRangeText(b.dataset.t, i.selectionStart, i.selectionEnd, "end"), i.focus(), f())));
    const ok = () => { if (!i.value.trim()) return; const h = X.math(i.value); m.close(); cb(h); };
    u.$("#mk", m.el).onclick = ok;
    i.onkeydown = (e) => e.key === "Enter" && ok();
    i.focus();
  }

  /* ---------- Dán cả câu: tự tách phương án A. B. C. D. ---------- */
  X.split = (text) => {
    const t = String(text).replace(/\r/g, "").trim();
    const re = /(?:^|\n|\t| {2,})\s*([A-F])\s*[.)]\s+/g;
    const at = [];
    let m;
    while ((m = re.exec(t))) if (m[1] === "ABCDEF"[at.length]) at.push([m.index, re.lastIndex]);
    if (at.length < 2) return null;
    const last = t.slice(at[at.length - 1][1]);
    const k = /\n\s*Đáp án(?: đúng)?\s*[:.]?\s*([A-F](?:\s*[,;]\s*[A-F])*)/i.exec(last);
    return {
      q: t.slice(0, at[0][0]).replace(/^\s*Câu\s*(?:hỏi\s*)?\d+\s*[.:)]?\s*/i, "").trim(),
      opts: at.map((a, i) => t.slice(a[1], i + 1 < at.length ? at[i + 1][0] : k ? a[1] + k.index : undefined).trim()),
      key: k ? k[1].toUpperCase().match(/[A-F]/g).map((c) => "ABCDEF".indexOf(c)) : []
    };
  };

  /* ---------- Xem trước: mở đúng màn học sinh trong khung máy tính hoặc điện thoại ---------- */
  X.xem = (qs, o = {}) => {
    const ok = qs.filter((q) => !A.problem(q));
    if (!ok.length) return u.toast("Chưa có câu nào đủ nội dung và đáp án.", "bad");
    const el = document.createElement("div");
    let may = "to";
    el.className = "xt";
    el.setAttribute("role", "dialog");
    el.setAttribute("aria-label", "Xem trước");
    el.innerHTML = `<header><b>Xem trước</b><span>Đây đúng là màn học sinh sẽ thấy${ok.length < qs.length ? `. Bỏ qua ${qs.length - ok.length} câu chưa hoàn chỉnh` : ""}</span><div class="vien"><button data-m="to" class="on">Máy tính</button><button data-m="nho">Điện thoại</button></div><button class="xt-x" aria-label="Đóng">✕</button></header><div class="xt-k to"><div class="xt-n"><iframe title="Màn học sinh" allow="autoplay"></iframe></div></div>`;
    document.body.appendChild(el);
    document.documentElement.style.overflow = "hidden";
    const f = u.$("iframe", el), k = u.$(".xt-k", el), gui = JSON.parse(JSON.stringify(ok.map((q) => Object.assign({}, q, { warn: [], src: null, imgs: null, dup: null }))));
    // Thu phóng khung cho vừa màn, giữ đúng cỡ máy thật bên trong
    const co = () => {
      const [w, h] = may === "to" ? [1366, 768] : [390, 780], n = u.$(".xt-n", el), r = k.getBoundingClientRect(), z = Math.min((r.width - 40) / w, (r.height - 36) / h, 1.35);
      Object.assign(f.style, { width: w + "px", height: h + "px", transform: `scale(${z})` });
      Object.assign(n.style, { width: w * z + "px", height: h * z + "px" });
    };
    const nap = () => (co(), (f.src = "arenachoi.html?xem=1"));
    const nghe = (e) => e.source === f.contentWindow && e.data && e.data.xemSan && f.contentWindow.postMessage({ xemTruoc: 1, qs: gui, th: o.th, title: o.title || "Xem trước" }, location.origin);
    const dong = () => (el.remove(), window.removeEventListener("message", nghe), window.removeEventListener("resize", co), document.removeEventListener("keydown", phim, true), (document.documentElement.style.overflow = u.$(".qe") ? "hidden" : ""));
    const phim = (e) => e.key === "Escape" && (e.stopPropagation(), dong());
    window.addEventListener("message", nghe);
    window.addEventListener("resize", co);
    document.addEventListener("keydown", phim, true);
    u.$(".xt-x", el).onclick = dong;
    u.$$("[data-m]", el).forEach((b) => (b.onclick = () => ((may = b.dataset.m), u.$$("[data-m]", el).forEach((x) => x.classList.toggle("on", x === b)), (k.className = `xt-k ${may}`), nap())));
    nap();
  };

  /* ---------- Khung soạn ---------- */
  // o: { list(): các câu, onChange(), onClose(q), onAdd(q sau câu này) }
  X.open = (q0, o) => {
    let q = q0, act = null, showMat = !!A.plain(q.mat), showMedia = !!q.media;
    const el = document.createElement("div");
    el.className = "qe arena-dark";
    el.setAttribute("role", "dialog");
    el.setAttribute("aria-modal", "true");
    el.setAttribute("aria-label", "Soạn câu hỏi");
    document.body.appendChild(el);
    document.documentElement.style.overflow = "hidden";
    const ch = () => {
      q.warn = [];
      o.onChange(q);
      const e = u.$("#qeP", el), p = A.problem(q);
      if (e) (e.textContent = p || "Câu đã đủ nội dung"), (e.className = p ? "bad" : "ok");
    };
    const rt = (k, h, ph, i = "") => `<div class="rt" contenteditable="true" data-k="${k}" ${i !== "" ? `data-i="${i}"` : ""} data-ph="${ph}" role="textbox" aria-label="${ph}${i !== "" ? " " + (Number(i) + 1) : ""}">${A.clean(h)}</div>`;
    const keys = () => String(q.key).split(",").filter((x) => x !== "");
    const del = (i, min) => (q.opts.length > min ? `<button class="qe-x" data-xo="${i}" title="Xoá" aria-label="Xoá">✕</button>` : "");
    const imgBtn = (i) => `<label class="qe-x" title="Thêm ảnh vào đáp án">${ic("image")}<input type="file" accept="image/*" data-oimg="${i}" hidden></label>`;
    function answers() {
      const t = q.type, L = "abcdefgh";
      if (t === "mcq" || t === "multi")
        return `<div class="qe-os n${q.opts.length}">${q.opts.map((x, i) => `<div class="qe-o c${i} ${keys().includes(String(i)) ? "ok" : ""}"><header>${del(i, 2)}${imgBtn(i)}<span class="grow"></span><button class="qe-c ${t === "multi" ? "sq" : ""}" data-mk="${i}" aria-pressed="${keys().includes(String(i))}" title="Đánh dấu đáp án đúng" aria-label="Phương án ${u.letter(i)} đúng">✓</button></header>${rt("opt", x, "Gõ phương án", i)}</div>`).join("")}${q.opts.length < 6 ? `<button class="qe-plus" data-ao title="Thêm phương án" aria-label="Thêm phương án">+</button>` : ""}</div>
          <div class="qe-tg"><button data-mm="mcq" class="${t === "mcq" ? "on" : ""}">Một đáp án đúng</button><button data-mm="multi" class="${t === "multi" ? "on" : ""}">Nhiều đáp án đúng</button></div>`;
      if (t === "maytu") return `<p class="qe-h">Mỗi em gõ tối đa ba từ hoặc cụm từ ngắn. Từ nhiều em cùng gõ hiện chữ to trên màn chiếu. Câu này không có đáp án và không tính điểm.</p>`;
      if (t === "khaosat")
        return `<p class="qe-h">Không có đáp án đúng, không tính điểm. Màn chiếu hiện số em chọn từng phương án.</p><div class="qe-os n${q.opts.length}">${q.opts.map((x, i) => `<div class="qe-o c${i}"><header>${del(i, 2)}${imgBtn(i)}<span class="grow"></span></header>${rt("opt", x, "Gõ phương án", i)}</div>`).join("")}${q.opts.length < 6 ? `<button class="qe-plus" data-ao title="Thêm phương án" aria-label="Thêm phương án">+</button>` : ""}</div>`;
      if (t === "tf")
        return `<div class="qe-ls">${q.opts.map((x, i) => `<div><b>${L[i]})</b>${rt("opt", x, "Gõ nhận định", i)}<span class="qe-ds"><button data-tk="${i}" data-x="1" class="y ${q.key[i] === "1" ? "on" : ""}">✓ Đúng</button><button data-tk="${i}" data-x="0" class="n ${q.key[i] === "0" ? "on" : ""}">✕ Sai</button></span>${del(i, 2)}</div>`).join("")}${q.opts.length < 8 ? `<button class="qe-add" data-ao>+ Thêm ý</button>` : ""}</div>`;
      if (t === "dien")
        return `<p class="qe-h">Các cách viết được tính là đúng. Không phân biệt chữ hoa, chữ thường.</p><div class="qe-ls">${q.opts.map((x, i) => `<div><b>${i ? "hoặc" : "Đáp án"}</b>${rt("opt", x, "Gõ đáp án", i)}${del(i, 1)}</div>`).join("")}${q.opts.length < 8 ? `<button class="qe-add" data-ao>+ Thêm cách viết khác</button>` : ""}</div><label class="qe-ck"><input type="checkbox" id="nd" ${q.nodau ? "checked" : ""}> Chấp nhận viết không dấu</label>`;
      if (t === "ghep")
        return `<p class="qe-h">Gõ các cặp đúng trên cùng một hàng. Khi chơi, cột phải được đảo thứ tự.</p><div class="qe-ls pr">${q.opts.map((x, i) => `<div>${rt("opt", x, "Vế trái", i)}<b>↔</b>${rt("rs", q.rs[i] || "", "Vế phải", i)}${del(i, 2)}</div>`).join("")}${q.opts.length < 6 ? `<button class="qe-add" data-ao>+ Thêm cặp</button>` : ""}</div>`;
      if (t === "sapxep")
        return `<p class="qe-h">Gõ theo thứ tự đúng từ trên xuống. Khi chơi, các mục được xáo trộn.</p><div class="qe-ls">${q.opts.map((x, i) => `<div><b>${i + 1}</b>${rt("opt", x, "Gõ nội dung", i)}<button class="qe-x" data-up="${i}" ${i ? "" : "disabled"} aria-label="Đưa lên">▲</button><button class="qe-x" data-dn="${i}" ${i + 1 < q.opts.length ? "" : "disabled"} aria-label="Đưa xuống">▼</button>${del(i, 2)}</div>`).join("")}${q.opts.length < 8 ? `<button class="qe-add" data-ao>+ Thêm mục</button>` : ""}</div>`;
      if (t === "phanloai") {
        const g = String(q.key).split(",");
        return `<p class="qe-h">Đặt tên nhóm, gõ các thẻ rồi chọn nhóm đúng cho từng thẻ. Khi chơi, các thẻ được xáo trộn.</p><div class="qe-nh">${q.rs.map((x, j) => `<div class="c${j}"><b>${j + 1}</b>${rt("rs", x, "Tên nhóm", j)}${q.rs.length > 2 ? `<button class="qe-x" data-xn="${j}" title="Xoá nhóm" aria-label="Xoá nhóm">✕</button>` : ""}</div>`).join("")}${q.rs.length < 4 ? `<button class="qe-add" id="qeNh">+ Thêm nhóm</button>` : ""}</div>
          <div class="qe-ls">${q.opts.map((x, i) => `<div>${rt("opt", x, "Gõ nội dung thẻ", i)}<span class="qe-pk" role="group" aria-label="Nhóm của thẻ ${i + 1}">${q.rs.map((y, j) => `<button data-pk="${i}" data-x="${j}" class="c${j} ${g[i] === String(j) ? "on" : ""}" title="${esc(A.plain(y) || "Nhóm " + (j + 1))}">${j + 1}</button>`).join("")}</span>${del(i, 2)}</div>`).join("")}${q.opts.length < 12 ? `<button class="qe-add" data-ao>+ Thêm thẻ</button>` : ""}</div>`;
      }
      if (t === "chotrong") {
        const l = A.lo(q.q);
        return `<p class="qe-h">Gõ cả đoạn vào ô câu hỏi, bôi đen từ cần bỏ trống rồi bấm nút dưới đây. Từ trong dấu [[ ]] là chỗ trống.</p><div class="qe-lo"><button class="qe-bt" id="qeLo">Đánh dấu chỗ trống</button>${l.map((x, i) => `<span><b>${i + 1}</b>${esc(x)}</span>`).join("")}</div>
          <p class="qe-h">Từ gây nhiễu ${l.length === 1 ? "(mới có một chỗ trống thì cần thêm ít nhất một từ)" : "(không bắt buộc)"}</p><div class="qe-ls">${q.opts.map((x, i) => `<div>${rt("opt", x, "Gõ từ gây nhiễu", i)}${del(i, 0)}</div>`).join("")}${q.opts.length < 6 ? `<button class="qe-add" data-ao>+ Thêm từ gây nhiễu</button>` : ""}</div>`;
      }
      return `<div class="qe-ls"><div><b>Hướng dẫn chấm</b>${rt("guide", q.guide || "", "Ý cần có và biểu điểm (học sinh không thấy)")}</div></div>`;
    }
    function draw() {
      const ls = o.list(), at = ls.indexOf(q), top = (u.$(".qe-b", el) || {}).scrollTop || 0;
      el.innerHTML = `<header class="qe-t"><button class="qe-bt" id="qeX">‹ <span>Đóng</span></button><select id="qeK" aria-label="Dạng câu">${X.KINDS.filter((k) => k[0] !== "tf1").map((k) => `<option value="${k[0]}" ${q.type === k[0] ? "selected" : ""}>${k[1]}</option>`).join("")}</select><span class="grow"></span><select data-f="time" aria-label="Thời gian">${X.timeOpts(q.time)}</select><select data-f="pt" aria-label="Điểm">${X.ptOpts(q.pt)}</select><select data-f="lv" aria-label="Mức độ">${X.lvOpts(q.lv)}</select><button class="qe-bt" id="qeV">${ic("eye")} <span>Xem thử</span></button><button class="qe-bt pri" id="qeS">Lưu câu hỏi</button></header>
        <div class="qe-f"><button data-c="bold" title="Đậm"><b>B</b></button><button data-c="italic" title="Nghiêng"><i>I</i></button><button data-c="underline" title="Gạch chân"><u>U</u></button><button data-c="superscript" title="Chỉ số trên">x²</button><button data-c="subscript" title="Chỉ số dưới">x₂</button><button id="qeM" title="Công thức">√x Công thức</button><i class="sep"></i><label title="Ảnh trong câu hỏi">${ic("image")} Ảnh<input type="file" accept="image/*" id="qeI" hidden></label><button id="qeA" class="${showMedia ? "on" : ""}">${ic("video")} Video, âm thanh</button><button id="qeT" class="${showMat ? "on" : ""}">${ic("doc")} Tư liệu dẫn</button></div>
        <div class="qe-b"><div class="qe-w">
          ${showMat ? `<section class="qe-mat"><p>Tư liệu dẫn</p>${rt("mat", q.mat, "Dán đoạn tư liệu ở đây")}</section>` : ""}
          ${showMedia ? `<section class="qe-mat"><p>Link YouTube, hoặc tệp .mp3, .mp4 (https)</p><input type="text" data-f="media" value="${esc(q.media || "")}" placeholder="https://www.youtube.com/watch?v=…" aria-label="Link video, âm thanh">${A.media(q)}</section>` : ""}
          <section class="qe-q ${q.img ? "im" : ""}">${q.img ? `<figure><img src="${esc(q.img)}" alt="Ảnh trong câu hỏi"><button class="qe-x" id="qeNI" title="Bỏ ảnh" aria-label="Bỏ ảnh">✕</button></figure>` : ""}${rt("q", q.q, "Gõ câu hỏi ở đây. Dán cả câu kèm A. B. C. D. thì tự tách đáp án")}</section>
          ${answers()}
          <section class="qe-ex"><p>Giải thích đáp án (hiện sau khi học sinh trả lời)</p>${rt("exp", q.exp, "Không bắt buộc")}<label>Chủ đề, bài<input type="text" data-f="tag" value="${esc(q.tag)}" placeholder="Ví dụ: Bài 1"></label></section></div></div>
        <footer class="qe-n"><button class="qe-bt" id="qePv" ${at > 0 ? "" : "disabled"}>‹ Câu trước</button><span>Câu ${at + 1}/${ls.length} · <em id="qeP"></em></span><button class="qe-bt" id="qeNx" ${at + 1 < ls.length ? "" : "disabled"}>Câu sau ›</button><button class="qe-bt" id="qeAd">+ Thêm câu</button></footer>`;
      const p = A.problem(q);
      u.$("#qeP", el).textContent = p || "Câu đã đủ nội dung";
      u.$("#qeP", el).className = p ? "bad" : "ok";
      u.$(".qe-b", el).scrollTop = top;
      bind(ls, at);
    }
    const setQ = (nq) => {
      q = nq;
      act = null;
      showMat = !!A.plain(q.mat);
      showMedia = !!q.media;
      draw();
      u.$(".qe-b", el).scrollTop = 0;
      focusQ();
    };
    const focusQ = () => { const e = u.$('.rt[data-k="q"]', el); if (e && !A.plain(q.q)) e.focus({ preventScroll: true }); };
    const store = (r) => {
      const h = A.clean(r.innerHTML), k = r.dataset.k;
      k === "opt" ? (q.opts[r.dataset.i] = h) : k === "rs" ? (q.rs[r.dataset.i] = h) : (q[k] = h);
      ch();
    };
    const pic = async (f, max) => { try { return await A.shrink(f, max); } catch (e) { u.toast(e.message, "bad"); return ""; } };
    const redraw = () => (ch(), draw());
    function swap(i, j) {
      [q.opts[i], q.opts[j]] = [q.opts[j], q.opts[i]];
      redraw();
    }
    function toType(t) {
      const was = q.type;
      if (t === was) return;
      const two = (x) => x === "mcq" || x === "multi";
      const ok = was === "tf" ? [...q.key].map((c, i) => (c === "1" ? String(i) : "")).filter(Boolean) : two(was) ? keys() : [];
      q.type = t;
      delete q.fix;
      if (t === "essay" || t === "maytu") (q.key = ""), t === "maytu" && (q.opts = []);
      else {
        if (was === "dien" && t !== "dien") q.opts = [];
        while (q.opts.length < (t === "dien" ? 1 : 4) && (t === "dien" || was === "essay" || was === "maytu" || was === "dien" || q.opts.length < 2)) q.opts.push("");
        if (t === "dien" && was !== "dien") q.opts = ok.length ? ok.map((i) => q.opts[i]) : [""];
        if (t === "phanloai") q.rs = ["", ""];
        if (t === "chotrong") q.opts = [];
        if (t === "ghep") q.rs = q.opts.map((_, i) => (q.rs || [])[i] || "");
        q.key = t === "tf" ? q.opts.map((_, i) => (ok.includes(String(i)) ? "1" : "?")).join("") : t === "multi" ? ok.join(",") : t === "mcq" ? ok[0] || "" : t === "phanloai" ? q.opts.map(() => "?").join(",") : "";
      }
      redraw();
    }
    async function leave(check) {
      const p = A.problem(q);
      if (check && p) return u.toast(p + ".", "bad", 3000);
      el.remove();
      document.documentElement.style.overflow = "";
      document.removeEventListener("keydown", kd);
      o.onClose(q);
    }
    const preview = () => (A.problem(q) ? u.toast(A.problem(q) + ".", "bad", 2600) : X.xem([q], { th: o.th }));
    function bind(ls, at) {
      const on = (s, f) => { const e = u.$(s, el); if (e) e.onclick = f; };
      on("#qeX", () => leave(false));
      on("#qeS", () => leave(true));
      on("#qeV", preview);
      on("#qePv", () => setQ(ls[at - 1]));
      on("#qeNx", () => setQ(ls[at + 1]));
      on("#qeAd", () => X.pick((n) => { n.tag = q.tag; n.time = q.time; n.pt = q.pt; o.onAdd(n, q); setQ(n); }));
      u.$("#qeK", el).onchange = (e) => toType(e.target.value);
      on("#qeT", () => { if (showMat && A.plain(q.mat)) return u.toast("Xoá chữ trong ô tư liệu trước khi ẩn.", "", 2200); showMat = !showMat; draw(); const m = u.$('.rt[data-k="mat"]', el); m && m.focus(); });
      on("#qeA", () => { if (showMedia && q.media) return u.toast("Xoá link trước khi ẩn.", "", 2200); showMedia = !showMedia; draw(); });
      on("#qeNI", () => ((q.img = ""), redraw()));
      u.$("#qeI", el).onchange = async (e) => { const x = await pic(e.target.files[0], 1000); if (x) (q.img = x), redraw(); };
      u.$$("[data-f]", el).forEach((x) => (x.onchange = () => { const k = x.dataset.f; q[k] = k === "pt" || k === "time" ? Number(x.value) || 0 : x.value.trim(); ch(); if (k === "media") draw(); }));
      u.$$("[data-mk]", el).forEach((b) => (b.onclick = () => {
        const i = b.dataset.mk;
        if (q.type === "multi") { const s = new Set(keys()); s.has(i) ? s.delete(i) : s.add(i); q.key = [...s].map(Number).sort((a, c) => a - c).join(","); } else q.key = i;
        redraw();
      }));
      u.$$("[data-mm]", el).forEach((b) => (b.onclick = () => toType(b.dataset.mm)));
      u.$$("[data-tk]", el).forEach((b) => (b.onclick = () => { const a = [...(q.key + "????????").slice(0, q.opts.length)]; a[b.dataset.tk] = b.dataset.x; q.key = a.join(""); redraw(); }));
      u.$$("[data-up]", el).forEach((b) => (b.onclick = () => swap(+b.dataset.up, +b.dataset.up - 1)));
      u.$$("[data-dn]", el).forEach((b) => (b.onclick = () => swap(+b.dataset.dn, +b.dataset.dn + 1)));
      on("[data-ao]", () => { q.opts.push(""); if (q.type === "ghep") q.rs.push(""); if (q.type === "tf") q.key += "?"; if (q.type === "phanloai") q.key = String(q.key).split(",").concat("?").join(","); redraw(); const r = u.$$('.rt[data-k="opt"]', el); r[r.length - 1].focus(); });
      u.$$("[data-xo]", el).forEach((b) => (b.onclick = () => {
        const i = Number(b.dataset.xo);
        q.opts.splice(i, 1);
        if (q.exps) q.exps.splice(i, 1);
        if (q.type === "ghep") q.rs.splice(i, 1);
        q.key = q.type === "phanloai" ? String(q.key).split(",").filter((_, j) => j !== i).join(",") : q.type === "tf" ? q.key.slice(0, i) + q.key.slice(i + 1) : keys().filter((x) => Number(x) !== i).map((x) => (x > i ? x - 1 : x)).join(",");
        redraw();
      }));
      u.$$("[data-oimg]", el).forEach((f) => (f.onchange = async () => { const x = await pic(f.files[0], 480); if (x) (q.opts[f.dataset.oimg] = A.plain(q.opts[f.dataset.oimg]) + `<img src="${x}">`), redraw(); }));
      u.$$("[data-pk]", el).forEach((b) => (b.onclick = () => { const l = q.opts.map((_, i) => String(q.key).split(",")[i] || "?"); l[b.dataset.pk] = b.dataset.x; q.key = l.join(","); redraw(); }));
      on("#qeNh", () => (q.rs.push(""), redraw()));
      u.$$("[data-xn]", el).forEach((b) => (b.onclick = () => { const j = Number(b.dataset.xn); q.rs.splice(j, 1); q.key = String(q.key).split(",").map((x) => (x === "?" || Number(x) === j ? "?" : Number(x) > j ? String(x - 1) : x)).join(","); redraw(); }));
      const lo = u.$("#qeLo", el);
      if (lo) (lo.onpointerdown = (e) => e.preventDefault()), (lo.onclick = () => {
        const s = getSelection(), r = u.$('.rt[data-k="q"]', el), t = String(s);
        if (!t.trim() || !r.contains(s.anchorNode) || !r.contains(s.focusNode)) return u.toast("Bôi đen từ cần bỏ trống trong ô câu hỏi trước.", "", 2600);
        if (/\[\[|\]\]/.test(t)) return u.toast("Từ này đã là chỗ trống.", "", 2200);
        document.execCommand("insertText", false, `${/^\s/.test(t) ? " " : ""}[[${t.trim()}]]${/\s$/.test(t) ? " " : ""}`);
        store(r);
        redraw();
      });
      const nd = u.$("#nd", el);
      if (nd) nd.onchange = () => ((q.nodau = nd.checked ? 1 : 0), ch());
      u.$$(".rt", el).forEach((r) => {
        r.onfocus = () => (act = r);
        r.oninput = () => store(r);
        r.onpaste = async (e) => {
          const d = e.clipboardData, k = r.dataset.k;
          const f = [...d.files].find((x) => /^image\//.test(x.type));
          e.preventDefault();
          if (f && !d.getData("text/plain")) {
            const x = await pic(f, k === "opt" ? 480 : 1100);
            if (!x) return;
            if (k === "opt" && A.choice(q.type)) q.opts[r.dataset.i] = A.plain(q.opts[r.dataset.i]) + `<img src="${x}">`;
            else q.img = x;
            return redraw();
          }
          const sp = k === "q" && A.choice(q.type) && X.split(d.getData("text/plain"));
          if (sp) {
            q.q = esc(sp.q).replace(/\n/g, "<br>");
            q.opts = sp.opts.map((x) => esc(x));
            q.key = sp.key.join(",");
            q.type = sp.key.length > 1 ? "multi" : q.type;
            u.toast(sp.key.length ? "Đã tách câu hỏi và đáp án." : "Đã tách phương án. Thầy cô bấm ✓ ở đáp án đúng.", "ok", 3000);
            return redraw();
          }
          document.execCommand("insertHTML", false, A.clean(d.getData("text/html") || esc(d.getData("text/plain")).replace(/\n/g, "<br>")));
        };
      });
      u.$$("[data-c]", el).forEach((b) => ((b.onmousedown = (e) => e.preventDefault()), (b.onclick = () => document.execCommand(b.dataset.c))));
      const mb = u.$("#qeM", el);
      mb.onmousedown = (e) => e.preventDefault();
      mb.onclick = () => {
        const t = act && act.isConnected ? act : u.$('.rt[data-k="q"]', el), s = getSelection();
        const g = s.rangeCount && t.contains(s.anchorNode) ? s.getRangeAt(0).cloneRange() : null;
        mathDlg((h) => {
          const n = document.createElement("div");
          n.innerHTML = h;
          const x = n.firstElementChild, sp = document.createTextNode(" ");
          if (g) (g.deleteContents(), g.insertNode(sp), g.insertNode(x));
          else t.append(x, sp);
          t.focus();
          const c = document.createRange();
          c.setStartAfter(sp);
          s.removeAllRanges();
          s.addRange(c);
          store(t);
        });
      };
    }
    const kd = (e) => {
      if (u.$(".modal")) return;
      if (e.key === "Escape") leave(false);
      if ((e.metaKey || e.ctrlKey) && e.key === "Enter") leave(true);
    };
    document.addEventListener("keydown", kd);
    draw();
    focusQ();
  };
  L360.ArenaEdit = X;
})();
