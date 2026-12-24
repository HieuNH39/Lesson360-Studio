/* 360° Arena – khung soạn từng câu toàn màn hình: chọn dạng câu, ô đáp án màu, ảnh, công thức, xem thử. */
(function () {
  const L360 = window.L360;
  const u = L360.u;
  const A = L360.Arena;
  const ic = L360.icon;
  const esc = u.esc;
  const X = {};
  /* ---------- Dạng câu ---------- */
  X.KINDS = [
    ["mcq", "Trắc nghiệm", "Một đáp án đúng", "A B<br>C D", "#3B82F6"],
    ["multi", "Nhiều đáp án", "Chọn tất cả đáp án đúng", "☑ ☑<br>☐ ☑", "#8B5CF6"],
    ["tf1", "Đúng / Sai", "Một nhận định", "✓ ✕", "#22C55E"],
    ["tf", "Đúng / Sai 4 ý", "Theo cấu trúc đề mới", "a ✓ b ✕<br>c ✓ d ✓", "#14B8A6"],
    ["dien", "Điền khuyết", "Gõ câu trả lời ngắn", "a b c ▁", "#F59E0B"],
    ["ghep", "Ghép cặp", "Nối hai cột", "● — ■<br>▲ — ★", "#EC4899"],
    ["sapxep", "Sắp xếp", "Đặt đúng thứ tự", "1 2 3", "#F43F5E"],
    ["essay", "Tự luận", "Giáo viên chấm", "✎ ▁▁▁", "#64748B"]
  ];
  X.make = (k) => {
    const q = A.blank(k === "tf1" ? "mcq" : k);
    if (k === "tf1") Object.assign(q, { opts: ["Đúng", "Sai"], fix: 1 });
    return q;
  };
  X.pick = (cb, extra = "") => {
    const m = u.modal(`<h2>Thêm câu hỏi</h2><div class="qk">${X.KINDS.map(([k, t, d, g, c]) => `<button data-k="${k}" style="--k:${c}"><i>${g}</i><b>${t}</b><span>${d}</span></button>`).join("")}</div>${extra}`, { wide: true });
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
      if (t === "tf")
        return `<div class="qe-ls">${q.opts.map((x, i) => `<div><b>${L[i]})</b>${rt("opt", x, "Gõ nhận định", i)}<span class="qe-ds"><button data-tk="${i}" data-x="1" class="y ${q.key[i] === "1" ? "on" : ""}">✓ Đúng</button><button data-tk="${i}" data-x="0" class="n ${q.key[i] === "0" ? "on" : ""}">✕ Sai</button></span>${del(i, 2)}</div>`).join("")}${q.opts.length < 8 ? `<button class="qe-add" data-ao>+ Thêm ý</button>` : ""}</div>`;
      if (t === "dien")
        return `<p class="qe-h">Các cách viết được tính là đúng. Không phân biệt chữ hoa, chữ thường.</p><div class="qe-ls">${q.opts.map((x, i) => `<div><b>${i ? "hoặc" : "Đáp án"}</b>${rt("opt", x, "Gõ đáp án", i)}${del(i, 1)}</div>`).join("")}${q.opts.length < 8 ? `<button class="qe-add" data-ao>+ Thêm cách viết khác</button>` : ""}</div><label class="qe-ck"><input type="checkbox" id="nd" ${q.nodau ? "checked" : ""}> Chấp nhận viết không dấu</label>`;
      if (t === "ghep")
        return `<p class="qe-h">Gõ các cặp đúng trên cùng một hàng. Khi chơi, cột phải được đảo thứ tự.</p><div class="qe-ls pr">${q.opts.map((x, i) => `<div>${rt("opt", x, "Vế trái", i)}<b>↔</b>${rt("rs", q.rs[i] || "", "Vế phải", i)}${del(i, 2)}</div>`).join("")}${q.opts.length < 6 ? `<button class="qe-add" data-ao>+ Thêm cặp</button>` : ""}</div>`;
      if (t === "sapxep")
        return `<p class="qe-h">Gõ theo thứ tự đúng từ trên xuống. Khi chơi, các mục được xáo trộn.</p><div class="qe-ls">${q.opts.map((x, i) => `<div><b>${i + 1}</b>${rt("opt", x, "Gõ nội dung", i)}<button class="qe-x" data-up="${i}" ${i ? "" : "disabled"} aria-label="Đưa lên">▲</button><button class="qe-x" data-dn="${i}" ${i + 1 < q.opts.length ? "" : "disabled"} aria-label="Đưa xuống">▼</button>${del(i, 2)}</div>`).join("")}${q.opts.length < 8 ? `<button class="qe-add" data-ao>+ Thêm mục</button>` : ""}</div>`;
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
      const two = (x) => (x === "mcq" || x === "multi");
      const ok = was === "tf" ? [...q.key].map((c, i) => (c === "1" ? String(i) : "")).filter(Boolean) : two(was) ? keys() : [];
      q.type = t;
      delete q.fix;
      if (t === "essay") q.key = "";
      else {
        if (was === "dien" && t !== "dien") q.opts = [];
        while (q.opts.length < (t === "dien" ? 1 : 4) && (t === "dien" || was === "essay" || was === "dien" || q.opts.length < 2)) q.opts.push("");
        if (t === "dien" && was !== "dien") q.opts = ok.length ? ok.map((i) => q.opts[i]) : [""];
        if (t === "ghep") q.rs = q.opts.map((_, i) => (q.rs || [])[i] || "");
        q.key = t === "tf" ? q.opts.map((_, i) => (ok.includes(String(i)) ? "1" : "?")).join("") : t === "multi" ? ok.join(",") : t === "mcq" ? ok[0] || "" : "";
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
      u.$("#qeI", el).onchange = async (e) => { const x = await pic(e.target.files[0], 1100); if (x) (q.img = x), redraw(); };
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
      on("[data-ao]", () => { q.opts.push(""); if (q.type === "ghep") q.rs.push(""); if (q.type === "tf") q.key += "?"; redraw(); const r = u.$$('.rt[data-k="opt"]', el); r[r.length - 1].focus(); });
      u.$$("[data-xo]", el).forEach((b) => (b.onclick = () => {
        const i = Number(b.dataset.xo);
        q.opts.splice(i, 1);
        if (q.exps) q.exps.splice(i, 1);
        if (q.type === "ghep") q.rs.splice(i, 1);
        q.key = q.type === "tf" ? q.key.slice(0, i) + q.key.slice(i + 1) : keys().filter((x) => Number(x) !== i).map((x) => (x > i ? x - 1 : x)).join(",");
        redraw();
      }));
      u.$$("[data-oimg]", el).forEach((f) => (f.onchange = async () => { const x = await pic(f.files[0], 480); if (x) (q.opts[f.dataset.oimg] = A.plain(q.opts[f.dataset.oimg]) + `<img src="${x}">`), redraw(); }));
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
