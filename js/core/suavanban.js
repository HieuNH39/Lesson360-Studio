/* Sửa văn bản thẳng trong khung xem trước (trang Ảnh, PDF → Word).
   Văn bản nằm ở doc.blocks (khối đoạn, khối có tab, bảng, hình); khung trên màn chỉ là hình chiếu của nó.
   - Gõ, xoá trong một ô chữ: để trình duyệt tự làm (bộ gõ tiếng Việt nào cũng chạy) rồi đọc lại đúng ô ấy vào văn bản.
   - Việc đụng tới hai ô trở lên (xuống dòng, nối dòng, xoá vùng dài, dán, định dạng, hoàn tác): tính trên văn bản rồi vẽ lại phần đổi.
   Khối không bao giờ sửa tại chỗ, đổi chữ là thay khối mới; nhờ vậy mỗi bước hoàn tác chỉ là một danh sách khối.
   Một chữ: { t, b, i, gc, red, ul, low, d, g }. gc: gạch chân thầy cô thêm · red, ul: dấu đáp án của bản gốc · low: chữ cần xem lại
   d: dính liền chữ trước, không có dấu cách · g: [mã trang, x0, y0, x1, y1] chỗ của chữ trên ảnh gốc. */
(function () {
  const L360 = window.L360, u = L360.u;
  const KIEU = ["b", "i", "gc", "red", "ul"], NHAN = KIEU.concat("low");
  let so = 0;
  const AN = /[\u200b\ufeff]/, soChu = (s) => s.replace(/[\u200b\ufeff]/g, "").length; // kí tự ẩn mà bộ gõ hay chèn tạm: không tính vào văn bản
  const maMoi = () => `k${Date.now().toString(36)}${(so++).toString(36)}`;

  /* ================= CHỮ VÀ MẢNH =================
     Mảnh là đoạn chữ liền nhau cùng kiểu, có cả dấu cách; cắt, ghép, định dạng đều làm trên mảnh rồi đổi lại thành chữ. */
  const cung = (a, b) => NHAN.every((k) => !a[k] === !b[k]);
  const kieu = (m) => { const o = {}; NHAN.forEach((k) => m[k] && (o[k] = 1)); return o; };
  const noi = (ws) => { let s = ""; ws.forEach((w, i) => (s += (i && !w.d ? " " : "") + w.t)); return s; };
  const manh = (ws) => { const r = []; ws.forEach((w, i) => { if (i && !w.d) { const p = ws[i - 1], c = { t: " " }; KIEU.forEach((k) => p[k] && w[k] && (c[k] = 1)); r.push(c); } if (w.t) r.push(w); }); return r; };
  const chu = (r) => {
    const ws = []; let cho = false; // cho: đang có một dấu cách đợi chữ sau
    r.forEach((m) => m.t.split(" ").forEach((p, j) => {
      if (j) { if (cho || !ws.length) ws.push({ t: "" }); cho = true; }
      if (!p) return;
      const c = ws[ws.length - 1];
      if (c && !cho && c.t && cung(c, m)) c.t += p;
      else ws.push(Object.assign(kieu(m), { t: p }, ws.length && !cho ? { d: 1 } : {}, m.g ? { g: m.g } : {}));
      cho = false;
    }));
    if (cho) ws.push({ t: "" });
    return ws;
  };
  const dai = (r) => r.reduce((a, m) => a + m.t.length, 0);
  const cat = (r, k) => { const a = [], b = []; let p = 0; r.forEach((m) => { const n = m.t.length; if (p + n <= k) a.push(m); else if (p >= k) b.push(m); else { a.push(Object.assign({}, m, { t: m.t.slice(0, k - p) })); b.push(Object.assign({}, m, { t: m.t.slice(k - p) })); } p += n; }); return [a, b]; };
  // Gõ xong thì chữ đọc từ màn hình chưa biết chỗ của nó trên ảnh gốc: phần đầu, phần cuối không đổi lấy theo chữ cũ, phần giữa lấy theo chữ bị thay
  const noiGoc = (cu, moi) => {
    const a = cu.filter((w) => w.t), b = moi.filter((w) => w.t); let p = 0, s = 0;
    while (p < a.length && p < b.length && a[p].t === b[p].t) { if (a[p].g) b[p].g = a[p].g; p++; }
    while (s < a.length - p && s < b.length - p && a[a.length - 1 - s].t === b[b.length - 1 - s].t) { const x = a[a.length - 1 - s]; if (x.g) b[b.length - 1 - s].g = x.g; s++; }
    const x = a.slice(p, a.length - s);
    b.slice(p, b.length - s).forEach((w, i) => { const q = x[Math.min(i, x.length - 1)] || a[p - 1] || a[a.length - s]; if (q && q.g) w.g = q.g; });
    return moi;
  };

  /* ================= KHỐI: các ô chữ trong một khối ================= */
  const oCua = (b) =>
    b.type === "p" ? [{ ws: b.words, thay: (w) => Object.assign({}, b, { words: w }) }]
    : b.type === "tabs" ? b.tabs.map((t, i) => ({ ws: t.words, i, thay: (w) => Object.assign({}, b, { tabs: b.tabs.map((x, j) => (j === i ? Object.assign({}, x, { words: w }) : x)) }) }))
    : b.type === "table" ? b.t.cells.flatMap((c, ci) => c.paras.map((p, pi) => ({ ws: p, ci, pi, thay: (w) => thayO(b, ci, c.paras.map((y, q) => (q === pi ? w : y))) })))
    : [];
  const thayO = (b, ci, paras) => Object.assign({}, b, { t: Object.assign({}, b.t, { cells: b.t.cells.map((x, j) => (j === ci ? Object.assign({}, x, { paras }) : x)) }) });
  const doan = (words, mau) => Object.assign({ type: "p", kieu: 1 }, mau, { id: maMoi(), words, nLines: noi(words).length > 100 ? 2 : 1 });
  // Khối đoạn hay khối tab đều đưa về một dãy cột để nối với nhau; nối xong còn một cột sát lề thì lại là đoạn thường
  const cot = (b) => (b.type === "tabs" ? b.tabs : [{ pos: 0, al: "left", words: b.words }]);
  const tuCot = (tabs, mau) => {
    const con = Object.assign({}, mau, { kieu: 1 }); ["tabs", "opt", "words", "center", "right", "indent"].forEach((k) => (k !== "opt" || tabs.length < 2) && delete con[k]);
    if (tabs.length > 1 || tabs[0].al !== "left" || tabs[0].pos > 0.03) return Object.assign(con, { type: "tabs", tabs });
    return Object.assign(con, mau.type === "p" ? { center: mau.center, right: mau.right, indent: mau.indent } : {}, { type: "p", words: tabs[0].words, nLines: noi(tabs[0].words).length > 100 ? 2 : 1 });
  };
  const ghep = (a, b) => chu(manh(a).concat(manh(b)));

  /* ================= VẼ ================= */
  const veO = (ws) => {
    const r = []; manh(ws).forEach((m) => { const c = r[r.length - 1]; if (c && !m.low && !c.low && cung(c, m)) c.t += m.t; else r.push(Object.assign(kieu(m), { t: m.t })); });
    return r.map((m) => { let s = u.esc(m.t); if (m.low) s = `<mark class="aw-low">${s}</mark>`; if (m.ul) s = `<span class="aw-ul">${s}</span>`; if (m.red) s = `<span class="aw-red">${s}</span>`; if (m.gc) s = `<u>${s}</u>`; if (m.i) s = `<i>${s}</i>`; if (m.b) s = `<b>${s}</b>`; return s; }).join("") || "<br>";
  };
  const pt = (x) => `${(x * 100).toFixed(2)}%`;
  // Mỗi cột một khoảng riêng trên dòng, chữ dài thì xuống dòng trong khoảng của nó nên không đè cột bên
  const khoang = (tabs) => tabs.map((t, i) => {
    const tr = tabs[i - 1], sau = tabs[i + 1], L = tr ? (tr.al === "left" && t.al === "left" ? t.pos : (tr.pos + t.pos) / 2) : 0, P = sau ? (t.al === "left" && sau.al === "left" ? sau.pos : (t.pos + sau.pos) / 2) : 1;
    if (t.al === "center") { const n = Math.max(0.06, Math.min(t.pos - L, P - t.pos)); return [t.pos - n, n * 2]; }
    if (t.al === "right") return [L, 1 - L];
    return [t.pos, Math.max(0.06, P - t.pos)];
  });
  const veKhoi = (b) => {
    let h = "";
    if (b.type === "p") {
      const al = b.center ? "center" : b.right ? "right" : "left";
      h = `<p class="sv" style="text-align:${al};${b.indent > 0.02 && !b.center && !b.right ? `text-indent:${Math.min(3, b.indent * 16).toFixed(1)}em;` : ""}${b.size > 1.25 ? "font-size:1.15em;" : ""}${b.gapBefore ? "margin-top:.6em;" : ""}">${veO(b.words)}</p>`;
    } else if (b.type === "tabs") {
      const K = khoang(b.tabs); h = `<div class="aw-tabs">${b.tabs.map((t, i) => `<div class="aw-tab sv" style="margin-left:${pt(K[i][0])};width:${pt(K[i][1])};text-align:${t.al}">${veO(t.words)}</div>`).join("")}</div>`;
    } else if (b.type === "table") {
      const t = b.t, hang = Array.from({ length: t.nr }, () => ""), span0 = Math.max(1, t.cols[t.cols.length - 1] - t.cols[0]), rong = b.W ? Math.min(1, span0 / b.W) : 1, giua = (t.cols[0] + t.cols[t.cols.length - 1]) / 2;
      t.cells.forEach((c) => (hang[c.r0] += `<td${c.c1 - c.c0 > 1 ? ` colspan="${c.c1 - c.c0}"` : ""}${c.r1 > c.r0 ? ` rowspan="${c.r1 - c.r0 + 1}"` : ""}>${c.paras.map((p) => `<p class="sv">${veO(p)}</p>`).join("")}</td>`));
      const le = rong > 0.85 || !b.W ? "" : Math.abs(giua - (b.L + b.W / 2)) < b.W * 0.1 ? "margin-left:auto;margin-right:auto;" : giua > b.L + b.W / 2 ? "margin-left:auto;" : "";
      h = `<table class="aw-tbl" style="${rong > 0.85 ? "" : `width:${(rong * 100).toFixed(0)}%;`}${le}"><tbody>${hang.map((x) => `<tr>${x}</tr>`).join("")}</tbody></table>`;
    } else h = `<figure class="aw-h" contenteditable="false" style="text-align:${b.align || "center"}"><img src="${b.src}" alt="Hình trong tài liệu" draggable="false" style="width:${((b.frac || 0.5) * 100).toFixed(1)}%"></figure>`;
    const e = u.html(h); e.dataset.b = b.id; return e;
  };

  /* ================= ĐỌC LẠI TỪ MÀN HÌNH ================= */
  const docNut = (n, k, ra) => {
    if (n.nodeType === 3) { const t = n.nodeValue.replace(/[\u200b\ufeff]/g, "").replace(/[\u00a0\s]/g, " "); if (t) ra.push(Object.assign({}, k, { t })); return; }
    if (n.nodeType !== 1 || /^(BR|STYLE|SCRIPT|META|TITLE)$/.test(n.tagName)) return;
    const T = n.tagName, s = n.style || {}, q = Object.assign({}, k), g = s.textDecorationLine || s.textDecoration || "";
    if (T === "B" || T === "STRONG") q.b = 1; else if (T === "I" || T === "EM") q.i = 1; else if (T === "U") q.gc = 1; else if (T === "MARK" && n.classList.contains("aw-low")) q.low = n.classList.contains("da") ? 0 : 1;
    if (s.fontWeight) q.b = /^(bold|bolder|[6-9]00)$/.test(s.fontWeight) ? 1 : 0;
    if (s.fontStyle) q.i = /italic|oblique/.test(s.fontStyle) ? 1 : 0;
    if (/underline/.test(g)) q.gc = 1;
    if (n.classList.contains("aw-red")) q.red = 1; if (n.classList.contains("aw-ul")) q.ul = 1;
    n.childNodes.forEach((x) => docNut(x, q, ra));
  };
  const docO = (el) => { const r = []; el.childNodes.forEach((x) => docNut(x, {}, r)); return r; };
  // Chữ dán từ Word, web, Zalo: chỉ giữ chữ, đậm, nghiêng, gạch chân; mỗi khối của trang nguồn là một đoạn
  const KHOI = /^(P|DIV|LI|TR|H[1-6]|BLOCKQUOTE|SECTION|ARTICLE|FIGURE|TABLE|UL|OL|PRE|HR)$/;
  const docDan = (html) => {
    const d = new DOMParser().parseFromString(html, "text/html"), ra = [[]], moi = () => ra[ra.length - 1].length && ra.push([]);
    const di = (n, k) => {
      if (n.nodeType === 3) { const t = n.nodeValue.replace(/[\u200b\ufeff]/g, "").replace(/[\u00a0\s]+/g, " "); if (t && (t !== " " || ra[ra.length - 1].length)) ra[ra.length - 1].push(Object.assign({}, k, { t })); return; }
      if (n.nodeType !== 1 || /^(STYLE|SCRIPT|META|TITLE|HEAD|O:P)$/.test(n.tagName)) return;
      if (n.tagName === "BR") return void ra.push([]);
      const T = n.tagName, s = n.style || {}, q = Object.assign({}, k), g = s.textDecorationLine || s.textDecoration || "";
      if (T === "B" || T === "STRONG" || /^H[1-6]$/.test(T)) q.b = 1; if (T === "I" || T === "EM") q.i = 1; if (T === "U") q.gc = 1; if (s.fontWeight) q.b = /^(bold|bolder|[6-9]00)$/.test(s.fontWeight) ? 1 : 0; if (s.fontStyle) q.i = /italic|oblique/.test(s.fontStyle) ? 1 : 0; if (/underline/.test(g)) q.gc = 1; if (n.classList.contains("aw-red")) q.red = 1; if (n.classList.contains("aw-ul")) q.ul = 1;
      if (KHOI.test(T)) moi(); else if ((T === "TD" || T === "TH") && ra[ra.length - 1].length) ra[ra.length - 1].push({ t: " " });
      n.childNodes.forEach((x) => di(x, q)); if (KHOI.test(T)) moi();
    };
    di(d.body, {}); while (ra.length > 1 && !ra[ra.length - 1].length) ra.pop();
    return ra.map(gonDau);
  };
  const gonDau = (r) => { const s = r.map((m) => m.t).join(""), a = s.length - s.trimStart().length, b = s.trimEnd().length; return b <= a ? [] : cat(cat(r, b)[0], a)[1]; };
  const danChu = (t) => t.replace(/\r\n?/g, "\n").replace(/\n+$/, "").split("\n").map((x) => { const y = x.replace(/[\t\u00a0]/g, " ").trimEnd(); return y ? [{ t: y }] : []; });

  /* ================= BỘ SỬA =================
     mo(goc, { doc, khung, doi, chon, nhan }) → bộ điều khiển
       doc   { blocks, exam, da } · khung: phần tử cuộn chứa goc · doi(loai): văn bản vừa đổi · chon(tt): con trỏ vừa đổi chỗ
       nhan(chữ): in đậm nhãn “Câu 5.”, “B.” ở đầu dòng của đề */
  let nho = null; // vùng vừa chép, cắt trong khung: dán lại giữ nguyên dòng phương án, bảng, hình
  function mo(goc, o) {
    const doc = o.doc, K = o.khung || goc, TRANG = new Map(), THU = new WeakMap(); // THU: ô chữ trên màn là ô thứ mấy của khối
    let ds = [], ls = [], vi = -1, truoc = null, hinh = "", khung = 0, dang = true, soCon = 0, ghepChu = false, phimCuoi = "";
    goc.setAttribute("contenteditable", "true"); goc.setAttribute("spellcheck", "false"); goc.setAttribute("autocorrect", "off"); goc.setAttribute("autocapitalize", "off"); goc.setAttribute("role", "textbox"); goc.setAttribute("aria-multiline", "true"); goc.setAttribute("aria-label", "Bản xem trước, sửa trực tiếp được"); goc.setAttribute("data-gramm", "false");

    /* ---------- Vẽ phần đổi ---------- */
    const svs = (el) => (el.matches(".sv") ? [el] : [...el.querySelectorAll(".sv")]);
    const veMoi = (b) => { const el = veKhoi(b); svs(el).forEach((s, i) => THU.set(s, i)); return { b, el }; };
    const the = (tr, so) => { let e = TRANG.get(tr); if (!e) { e = u.html(`<div class="aw-pg" contenteditable="false"></div>`); TRANG.set(tr, e); } const t = `Trang ${so + 1}`; if (e.textContent !== t) e.textContent = t; return e; };
    const dong = () => {
      const cu = new Map(ds.map((x) => [x.b.id, x])), can = []; let tr = {};
      ds = doc.blocks.map((b) => { if (b.tr !== tr) { tr = b.tr; can.push(the(tr, b.page || 0)); } let x = cu.get(b.id); if (!x || x.b !== b) x = veMoi(b); can.push(x.el); return x; });
      let n = goc.firstChild; can.forEach((e) => { if (e === n) n = n.nextSibling; else goc.insertBefore(e, n); });
      while (n) { const s = n.nextSibling; n.remove(); n = s; }
      soCon = goc.childNodes.length;
      goc.querySelectorAll(".aw-h").forEach((e) => e.classList.toggle("chon", e.dataset.b === hinh));
    };

    /* ---------- Vị trí ---------- { bi: khối thứ mấy, oi: ô thứ mấy trong khối, k: chữ thứ mấy trong ô } */
    const phanTu = (n) => (n ? (n.nodeType === 1 ? n : n.parentElement) : null);
    const oEl = (v) => ds[v.bi] && svs(ds[v.bi].el)[v.oi];
    const cuaO = (sv, k) => { const bi = ds.findIndex((x) => x.el.contains(sv)); return bi < 0 ? null : { bi, oi: svs(ds[bi].el).indexOf(sv), k }; };
    const diem = (n, off, cuoi) => {
      const sv = phanTu(n) && phanTu(n).closest(".sv");
      if (sv && goc.contains(sv)) { const r = document.createRange(); r.selectNodeContents(sv); try { r.setEnd(n, off); } catch (e) {} return cuaO(sv, soChu(r.toString())); }
      const l = [...goc.querySelectorAll(".sv")], m = document.createRange(); m.setStart(n, off); m.collapse(true); // con trỏ nằm ngoài các ô chữ: lấy ô gần nhất
      if (cuoi) { for (let i = l.length - 1; i >= 0; i--) if (m.comparePoint(l[i], 0) < 0) return cuaO(l[i], soChu(l[i].textContent)); return l[0] ? cuaO(l[0], 0) : null; }
      for (const x of l) if (m.comparePoint(x, 0) >= 0) return cuaO(x, 0);
      const c = l[l.length - 1]; return c ? cuaO(c, soChu(c.textContent)) : null;
    };
    const vung = () => {
      const s = getSelection(); if (!s.rangeCount) return null;
      const r = s.getRangeAt(0); if (!goc.contains(r.startContainer) || !goc.contains(r.endContainer)) return null;
      const a = diem(r.startContainer, r.startOffset, false), b = r.collapsed ? a : diem(r.endContainer, r.endOffset, true); if (!a || !b) return null;
      return so3(a, b) <= 0 ? { a, b } : { a, b: a };
    };
    const so3 = (a, b) => a.bi - b.bi || a.oi - b.oi || a.k - b.k, cungO = (a, b) => a.bi === b.bi && a.oi === b.oi, rong = (v) => so3(v.a, v.b) === 0;
    const wsTai = (v) => oCua(doc.blocks[v.bi])[v.oi].ws;
    const nut = (sv, k) => { const w = document.createTreeWalker(sv, 4); let n, p = 0, c = null; while ((n = w.nextNode())) { const s = n.nodeValue, l = soChu(s); if (k <= p + l) { let i = 0, con = k - p; while (con > 0) AN.test(s[i++]) || con--; return [n, i]; } p += l; c = n; } return c ? [c, c.nodeValue.length] : [sv, 0]; };
    const datIm = (a, b = a) => { const x = oEl(a), y = oEl(b); if (!x || !y) return null; const [n, i] = nut(x, a.k), [m, j] = nut(y, b.k); if (document.activeElement !== goc) goc.focus({ preventScroll: true }); getSelection().setBaseAndExtent(n, i, m, j); return [y, m, j]; };
    const dat = (a, b) => { const r = datIm(a, b); if (r) hienCho(...r); };
    // Kéo khung (và cả trang, nếu khung đang khuất) cho thấy chỗ đang sửa
    const hienTrang = (q) => { const h = innerHeight; if (q.bottom > h - 20) scrollBy(0, q.bottom - h + 70); else if (q.top < 76) scrollBy(0, q.top - 150); };
    const hienCho = (sv, n, i) => {
      const r = document.createRange(); try { r.setStart(n, i); r.collapse(true); } catch (e) { return; }
      const do_ = () => { const q = r.getClientRects()[0]; return q && q.height ? q : sv.getBoundingClientRect(); };
      const q = do_(), g = K.getBoundingClientRect(), le = 30; if (q.top < g.top + le) K.scrollTop -= g.top + le - q.top; else if (q.bottom > g.bottom - le) K.scrollTop += q.bottom - g.bottom + le;
      hienTrang(do_());
    };

    /* Phím lên, xuống: trình duyệt đi theo thứ tự ô (từ phương án A sang B) nên ở dòng có cột, bảng, hình phải tự tìm dòng kế trên màn */
    let cotX = null; // cột đang giữ khi bấm lên, xuống liên tiếp
    const oDiem = (n, i) => {
      if (n.nodeType === 3) for (const [a, b, ben] of [[i, i + 1, "left"], [i - 1, i, "right"]]) { if (a < 0 || b > n.length) continue; const r = document.createRange(); r.setStart(n, a); r.setEnd(n, b); const l = r.getClientRects(), q = l[l.length - 1]; if (q && q.height) return { x: q[ben], tren: q.top, duoi: q.bottom }; }
      const q = phanTu(n).closest(".sv").getBoundingClientRect(); return { x: q.left, tren: q.top, duoi: q.bottom };
    };
    const lenXuong = (h, giu) => {
      const s = getSelection(), sv = s.focusNode && phanTu(s.focusNode).closest(".sv"); if (!sv || !goc.contains(sv)) return false;
      const B = doc.blocks, v = cuaO(sv, 0), b = B[v.bi], q = oDiem(s.focusNode, s.focusOffset); let i = v.bi + h; while (B[i] && B[i].type === "img") i += h;
      if (b.type === "p" && (!B[i] || (B[i].type === "p" && i === v.bi + h))) return false;
      const R = document.createRange(); R.selectNodeContents(sv); if ([...R.getClientRects()].some((z) => z.height && (h > 0 ? z.top > q.duoi - 5 : z.bottom < q.tren + 5))) return false; // trong ô còn dòng khác: để trình duyệt đi
      const hang = (bi, r) => { const O = oCua(B[bi]), c = B[bi].t.cells; return O.map((x, oi) => [x, oi]).filter(([x]) => c[x.ci].r0 <= r && c[x.ci].r1 >= r && x.pi === (h > 0 ? 0 : c[x.ci].paras.length - 1)).map(([, oi]) => ({ bi, oi })); };
      let l = null;
      if (b.type === "table") { const x = oCua(b)[v.oi], c = b.t.cells[x.ci], r = h > 0 ? c.r1 + 1 : c.r0 - 1; if (c.paras[x.pi + h]) return false; if (r >= 0 && r < b.t.nr) l = hang(v.bi, r); }
      if (!l) { if (!B[i]) return false; l = B[i].type === "table" ? hang(i, h > 0 ? 0 : B[i].t.nr - 1) : oCua(B[i]).map((_, oi) => ({ bi: i, oi })); }
      const x = (cotX = cotX == null ? q.x : cotX), xa = (y) => { const z = oEl(y).getBoundingClientRect(); return Math.max(0, z.left - x, x - z.right); };
      const m = l.reduce((a, y) => (xa(y) < xa(a) ? y : a)), e = oEl(m), n = noi(wsTai(m)).length, D = Array.from({ length: n + 1 }, (_, k) => { const [t, o_] = nut(e, k); return Object.assign(oDiem(t, o_), { t, o: o_ }); }), y = h > 0 ? D[0].tren : D[n].tren;
      const c = D.filter((z) => Math.abs(z.tren - y) < 6).reduce((a, z) => (Math.abs(z.x - x) < Math.abs(a.x - x) ? z : a)); giu ? s.extend(c.t, c.o) : s.collapse(c.t, c.o); hienCho(e, c.t, c.o); return true;
    };

    /* ---------- Ghi một bước ----------  moi: mở bước mới, không gộp vào mạch gõ đang có */
    const chup = (loai, sau) => ({ loai, bs: doc.blocks, da: doc.da, truoc, sau, luc: performance.now() });
    const ghi = (loai, sau, moi) => {
      const c = ls[vi], x = chup(loai, sau), gop = !moi && loai === "go" && c && c.loai === "go" && vi === ls.length - 1 && x.luc - c.luc < 1200 && c.sau && sau && cungO(c.sau.a, sau.a) && Math.abs(c.sau.a.k - sau.a.k) < 3;
      if (gop) { x.truoc = c.truoc; ls[vi] = x; } else { ls.length = vi + 1; ls.push(x); if (ls.length > 400) ls.shift(); vi = ls.length - 1; }
      truoc = null; o.doi && o.doi(loai);
    };
    const doi = (bs, sau, loai, moi) => { doc.blocks = bs.length ? bs : [doan([], { page: 0, tr: doc.blocks[0] && doc.blocks[0].tr })]; hinh = ""; dong(); if (sau) { sau = { a: sau.a || sau, b: sau.b || sau.a || sau }; dat(sau.a, sau.b); } ghi(loai, sau, moi); baoChon(); };
    const buoc = (d) => { const c = ls[vi], m = ls[vi + d]; if (!m) return; vi += d; doc.blocks = m.bs; doc.da = m.da; hinh = ""; dong(); const v = d < 0 ? c.truoc : m.sau; if (v) dat(v.a, v.b); o.doi && o.doi(d < 0 ? "lui" : "toi"); baoChon(); };
    const thayKhoi = (i, n, ...moi) => { const l = doc.blocks.slice(); l.splice(i, n, ...moi); return l; };

    /* ---------- Các việc sửa ---------- */
    const nhanDe = (ws) => (doc.exam && o.nhan ? chu(manh(o.nhan(ws))) : ws);
    // Nối ô tại v với ô ngay trước nó. Trả { bs, sau } hoặc null nếu không nối được
    const noiTruoc = (v) => {
      const B = doc.blocks, b = B[v.bi], O = oCua(b);
      if (b.type === "table") { const x = O[v.oi]; if (!x.pi) return v.oi || O.some((y) => noi(y.ws).trim()) ? null : { bs: thayKhoi(v.bi, 1, doan([], { page: b.page, tr: b.tr })), sau: { bi: v.bi, oi: 0, k: 0 } }; const c = b.t.cells[x.ci], P = c.paras.slice(), k = noi(P[x.pi - 1]).length; P.splice(x.pi - 1, 2, ghep(P[x.pi - 1], P[x.pi])); return { bs: thayKhoi(v.bi, 1, thayO(b, x.ci, P)), sau: { bi: v.bi, oi: v.oi - 1, k } }; }
      if (b.type === "tabs" && v.oi > 0) { const T = b.tabs, t = T[v.oi - 1], k = noi(t.words).length; return { bs: thayKhoi(v.bi, 1, tuCot(T.slice(0, v.oi - 1).concat(Object.assign({}, t, { words: ghep(t.words, T[v.oi].words) }), T.slice(v.oi + 1)), b)), sau: { bi: v.bi, oi: v.oi - 1, k } }; }
      const p = B[v.bi - 1]; if (!p) return null;
      if (p.type === "img") return { hinh: p.id };
      const trong = !O.some((x) => noi(x.ws).trim());
      if (p.type === "table") { const l = oCua(p).length - 1, sau = { bi: v.bi - 1, oi: l, k: noi(oCua(p)[l].ws).length }; return trong ? { bs: thayKhoi(v.bi, 1), sau } : { sau }; }
      const A = cot(p), C = cot(b), t = A[A.length - 1], k = noi(t.words).length;
      if (A.length === 1 && !k) return { bs: thayKhoi(v.bi - 1, 1), sau: { bi: v.bi - 1, oi: 0, k: 0 } }; // dòng trên trống: chỉ bỏ dòng trống ấy
      return { bs: thayKhoi(v.bi - 1, 2, tuCot(A.slice(0, -1).concat(Object.assign({}, t, { words: ghep(t.words, C[0].words) }), C.slice(1)), p)), sau: { bi: v.bi - 1, oi: A.length - 1, k } };
    };
    const noiSau = (v) => {
      const B = doc.blocks, n = v.oi + 1 < oCua(B[v.bi]).length ? { bi: v.bi, oi: v.oi + 1, k: 0 } : B[v.bi + 1] ? { bi: v.bi + 1, oi: 0, k: 0 } : null; if (!n) return null;
      if (B[n.bi].type === "img") return { hinh: B[n.bi].id };
      if (n.bi !== v.bi && B[n.bi].type === "table") return noi(wsTai(v)) || oCua(B[v.bi]).length > 1 ? null : { bs: thayKhoi(v.bi, 1), sau: { bi: v.bi, oi: 0, k: 0 } };
      const r = noiTruoc(n); return r && r.bs ? { bs: r.bs, sau: r.bs.length < B.length && r.sau.bi !== v.bi ? r.sau : v } : null;
    };

    // Xoá vùng chọn (có thể qua nhiều khối). giu: sắp gõ hoặc dán đè lên, nên vùng dừng ở đầu dòng sau thì không kéo dòng sau lên
    // boBang: chọn hết các ô của một bảng thì bỏ cả bảng (phím Backspace), không thì chỉ xoá chữ trong ô
    const xoaVung = (v, giu, boBang) => {
      let { a, b } = v; const B = doc.blocks;
      if (b.k === 0 && !cungO(a, b)) {
        if (a.k === 0 && !giu && a.oi === 0 && b.oi === 0 && a.bi !== b.bi && B[a.bi].type !== "table" && B[b.bi].type !== "table") return { bs: thayKhoi(a.bi, b.bi - a.bi), sau: { bi: a.bi, oi: 0, k: 0 } }; // chọn trọn các dòng: bỏ hẳn các dòng ấy
        if (giu || a.k === 0) { let l = b.oi ? { bi: b.bi, oi: b.oi - 1 } : { bi: b.bi - 1 }; while (l.oi == null && l.bi > a.bi && !oCua(B[l.bi]).length) l.bi--; if (l.oi == null) l.oi = oCua(B[l.bi]).length - 1; b = Object.assign(l, { k: noi(wsTai(l)).length }); if (so3(a, b) > 0) b = a; }
      }
      const O1 = oCua(B[a.bi]), O2 = oCua(B[b.bi]), dau = cat(manh(O1[a.oi].ws), a.k)[0], duoi = cat(manh(O2[b.oi].ws), b.k)[1];
      if (cungO(a, b)) return { bs: thayKhoi(a.bi, 1, O1[a.oi].thay(chu(dau.concat(duoi)))), sau: a };
      const xoaTrongBang = (b0, tu, den) => { let x = b0; oCua(b0).forEach((_, i) => { if (i < tu.oi || i > den.oi) return; const r = manh(oCua(x)[i].ws), k1 = i === tu.oi ? tu.k : 0, k2 = i === den.oi ? den.k : 1e9; x = oCua(x)[i].thay(chu(cat(r, k1)[0].concat(cat(r, k2)[1]))); }); return x; };
      if (a.bi === b.bi) {
        const b0 = B[a.bi];
        if (b0.type === "tabs") return { bs: thayKhoi(a.bi, 1, tuCot(b0.tabs.slice(0, a.oi).concat(Object.assign({}, b0.tabs[a.oi], { words: chu(dau.concat(duoi)) }), b0.tabs.slice(b.oi + 1)), b0)), sau: a };
        if (boBang && b0.t.cells.length > 1 && !a.oi && !a.k && b.oi === O1.length - 1 && !dai(duoi)) return { bs: thayKhoi(a.bi, 1, doan([], { page: b0.page, tr: b0.tr })), sau: a };
        if (O1[a.oi].ci === O1[b.oi].ci) { const c = b0.t.cells[O1[a.oi].ci], P = c.paras.slice(); P.splice(O1[a.oi].pi, b.oi - a.oi + 1, chu(dau.concat(duoi))); return { bs: thayKhoi(a.bi, 1, thayO(b0, O1[a.oi].ci, P)), sau: a }; }
        return { bs: thayKhoi(a.bi, 1, xoaTrongBang(b0, a, b)), sau: a };
      }
      const b1 = B[a.bi], b2 = B[b.bi], T1 = b1.type === "table", T2 = b2.type === "table";
      // Phần còn lại của dòng cuối vùng: cột của nó dời về đầu dòng nếu các cột trước đã bị xoá
      const conLai = (mau) => tuCot([Object.assign({}, cot(b2)[b.oi], b.oi && cot(b2)[b.oi].al === "left" ? { pos: 0 } : {}, { words: chu(duoi) })].concat(cot(b2).slice(b.oi + 1)), mau);
      const trai = () => cot(b1).slice(0, a.oi).concat(Object.assign({}, cot(b1)[a.oi], { words: chu(dau) }));
      if (T1 || T2) return { bs: thayKhoi(a.bi, b.bi - a.bi + 1, T1 ? xoaTrongBang(b1, a, { oi: 1e9, k: 0 }) : tuCot(trai(), b1), T2 ? xoaTrongBang(b2, { oi: 0, k: 0 }, b) : conLai(b2)), sau: a };
      if (a.oi === 0 && !dai(dau)) return { bs: thayKhoi(a.bi, b.bi - a.bi + 1, conLai(Object.assign({}, b2, { page: b1.page, tr: b1.tr }))), sau: a };
      const L = trai(); L[L.length - 1] = Object.assign({}, L[L.length - 1], { words: chu(dau.concat(duoi)) });
      return { bs: thayKhoi(a.bi, b.bi - a.bi + 1, tuCot(L.concat(cot(b2).slice(b.oi + 1)), b1)), sau: a };
    };
    const lam = (r, loai) => { if (!r) return; if (r.hinh) return chonHinh(r.hinh); if (r.bs) doi(r.bs, r.sau, loai); else if (r.sau) { dat(r.sau); baoChon(); } };
    // Có vùng chọn thì xoá trước rồi mới làm việc f tại chỗ ấy; cả hai chỉ thành một bước hoàn tác
    const taiCho = (v, f) => { const goc0 = doc.blocks; let a = v.a; if (!rong(v)) { const r = xoaVung(v, true); doc.blocks = r.bs; a = r.sau; } const kq = f(a); doc.blocks = goc0; return kq; };
    const boCach = (ws) => (ws.length && !ws[0].t ? ws.slice(1) : ws); // dấu cách ở đầu dòng mới thì bỏ

    const ngat = (v) => {
      const r = taiCho(v, (a) => {
        const b = doc.blocks[a.bi], x = oCua(b)[a.oi], [L, P] = cat(manh(x.ws), a.k).map(chu), Q = boCach(P);
        if (b.type === "table") { const pp = b.t.cells[x.ci].paras.slice(); pp.splice(x.pi, 1, L, Q); return { bs: thayKhoi(a.bi, 1, thayO(b, x.ci, pp)), sau: { bi: a.bi, oi: a.oi + 1, k: 0 } }; }
        const sau = { bi: a.bi + 1, oi: 0, k: 0 };
        if (b.type === "tabs") { const t = b.tabs[a.oi], phai = [Object.assign({}, t, t.al === "left" ? { pos: 0 } : {}, { words: nhanDe(Q) })].concat(b.tabs.slice(a.oi + 1)); return { bs: thayKhoi(a.bi, 1, tuCot(b.tabs.slice(0, a.oi).concat(Object.assign({}, t, { words: L })), b), tuCot(phai, Object.assign({}, b, { id: maMoi(), gapBefore: false }))), sau }; }
        const thuong = Object.assign({}, b, { gapBefore: false }, Q.length ? {} : { size: 1 });
        return { bs: thayKhoi(a.bi, 1, Object.assign({}, b, { words: L }), doan(L.length ? nhanDe(Q) : Q, thuong)), sau };
      });
      doi(r.bs, r.sau, "dong");
    };
    // Đưa các đoạn (mỗi đoạn là một dãy mảnh) vào chỗ con trỏ
    const chen = (v, P, loai, moi) => {
      if (!P.length || (P.length === 1 && !P[0].length)) return;
      const r = taiCho(v, (a) => {
        const b = doc.blocks[a.bi], x = oCua(b)[a.oi], [L, R] = cat(manh(x.ws), a.k), cuoi = P[P.length - 1];
        if (P.length === 1) return { bs: thayKhoi(a.bi, 1, x.thay(chu(L.concat(P[0], R)))), sau: { bi: a.bi, oi: a.oi, k: a.k + dai(P[0]) } };
        if (b.type === "table") { const pp = b.t.cells[x.ci].paras.slice(); pp.splice(x.pi, 1, chu(L.concat(P[0])), ...P.slice(1, -1).map(chu), chu(cuoi.concat(R))); return { bs: thayKhoi(a.bi, 1, thayO(b, x.ci, pp)), sau: { bi: a.bi, oi: a.oi + P.length - 1, k: dai(cuoi) } }; }
        if (b.type === "tabs") { const mot = P.reduce((q, p) => (p.length && q.length ? q.concat({ t: " " }, p) : q.concat(p)), []); return { bs: thayKhoi(a.bi, 1, x.thay(chu(L.concat(mot, R)))), sau: { bi: a.bi, oi: a.oi, k: a.k + dai(mot) } }; }
        const mau = Object.assign({}, b, { gapBefore: false }); return { bs: thayKhoi(a.bi, 1, Object.assign({}, b, { words: L.length ? chu(L.concat(P[0])) : nhanDe(chu(P[0])) }), ...P.slice(1, -1).map((p) => doan(nhanDe(chu(p)), mau)), doan(nhanDe(chu(cuoi.concat(R))), mau)), sau: { bi: a.bi + P.length - 1, oi: 0, k: dai(cuoi) } };
      });
      doi(r.bs, r.sau, loai || "dan", moi);
    };
    // Vùng chọn thành các khối rời (để chép) · các khối ấy thành từng đoạn chữ
    const layVung = (v) => {
      if (cungO(v.a, v.b)) return [doan(chu(cat(cat(manh(wsTai(v.a)), v.b.k)[0], v.a.k)[1]), {})];
      const cua = (bi, oi) => { let r = manh(oCua(doc.blocks[bi])[oi].ws); if (bi === v.b.bi && oi === v.b.oi) r = cat(r, v.b.k)[0]; if (bi === v.a.bi && oi === v.a.oi) r = cat(r, v.a.k)[1]; return chu(r); }, ra = [];
      for (let bi = v.a.bi; bi <= v.b.bi; bi++) {
        const b = doc.blocks[bi], n = oCua(b).length, tu = bi === v.a.bi ? v.a.oi : 0, den = bi === v.b.bi ? v.b.oi : n - 1;
        if (b.type === "img" || (b.type === "table" && bi > v.a.bi && bi < v.b.bi)) ra.push(b);
        else if (b.type === "table") for (let i = tu; i <= den; i++) ra.push(doan(cua(bi, i), {}));
        else ra.push(tuCot(cot(b).slice(tu, den + 1).map((t, i) => Object.assign({}, t, { words: cua(bi, tu + i) }, tu && !i && t.al === "left" ? { pos: 0 } : {})), b));
      }
      return ra;
    };
    const raDoan = (K) => K.flatMap((b) => (b.type === "tabs" ? [b.tabs.reduce((q, t) => (q.length ? q.concat({ t: "    " }) : q).concat(manh(t.words)), [])] : oCua(b).map((x) => manh(x.ws))));
    const chenKhoi = (v, K) => {
      if (K.length < 2 && K[0].type !== "tabs" && K[0].type !== "img") return chen(v, raDoan(K));
      const r = taiCho(v, (a) => {
        const b = doc.blocks[a.bi]; if (b.type !== "p") return null;
        const [L, R] = cat(manh(b.words), a.k), moi = K.map((x) => Object.assign({}, x, { id: maMoi(), page: b.page, tr: b.tr })), chuDau = moi[0].type === "p" || moi[0].type === "tabs", c = moi.length - 1, chuCuoi = moi[c].type === "p" || moi[c].type === "tabs";
        if (dai(L)) { if (chuDau) { const T = cot(moi[0]); moi[0] = tuCot([Object.assign({}, T[0], T.length > 1 ? {} : { pos: 0, al: "left" }, { words: chu(L.concat(manh(T[0].words))) })].concat(T.slice(1)), Object.assign({}, b, { id: b.id })); } else moi.unshift(Object.assign({}, b, { words: chu(L) })); }
        const cu = moi.length - 1; let k = 0;
        if (chuCuoi) { const T = cot(moi[cu]), t = T[T.length - 1]; k = noi(t.words).length; if (dai(R)) moi[cu] = T.length === 1 && !k ? Object.assign({}, b, { id: maMoi(), words: chu(R) }) : tuCot(T.slice(0, -1).concat(Object.assign({}, t, { words: chu(manh(t.words).concat(R)) })), moi[cu]); }
        else moi.push(doan(chu(R), Object.assign({}, b, { gapBefore: false })));
        const m = moi.length - 1; return { bs: thayKhoi(a.bi, 1, ...moi), sau: { bi: a.bi + m, oi: Math.max(0, oCua(moi[m]).length - 1), k } };
      });
      if (r) doi(r.bs, r.sau, "dan"); else chen(v, raDoan(K));
    };
    const chenHinh = (h) => { const v = vung() || (ls[vi] && ls[vi].sau), bi = v ? Math.min(v.b.bi, doc.blocks.length - 1) : doc.blocks.length - 1, b = doc.blocks[bi], cho = { page: b.page, tr: b.tr }; truoc = v || null; doi(thayKhoi(bi + 1, 0, Object.assign({ type: "img", id: maMoi(), align: "center", kieu: 1 }, cho, h), doan([], cho)), { bi: bi + 2, oi: 0, k: 0 }, "hinh"); };
    const moiO = (v, f) => { for (let bi = v.a.bi; bi <= v.b.bi; bi++) { const n = oCua(doc.blocks[bi]).length; for (let oi = bi === v.a.bi ? v.a.oi : 0; oi <= (bi === v.b.bi ? v.b.oi : n - 1); oi++) f(bi, oi, bi === v.a.bi && oi === v.a.oi ? v.a.k : 0, bi === v.b.bi && oi === v.b.oi ? v.b.k : 1e9); } };
    const coKieu = (v, k) => { let co = false, het = true; moiO(v, (bi, oi, k1, k2) => cat(cat(manh(oCua(doc.blocks[bi])[oi].ws), k2)[0], k1)[1].forEach((m) => { if (!m.t.trim()) return; co = true; if (!m[k]) het = false; })); return co && het; };
    const dinhDang = (k) => {
      const v = vung(); if (!v) return;
      if (rong(v)) { goc.focus({ preventScroll: true }); document.execCommand({ b: "bold", i: "italic", gc: "underline" }[k]); return baoChon(); } // chưa chọn chữ: chữ gõ tiếp theo mang kiểu này
      const bat = !coKieu(v, k), bs = doc.blocks.slice();
      moiO(v, (bi, oi, k1, k2) => { const x = oCua(bs[bi])[oi], [t, c] = cat(manh(x.ws), k2), [d, g] = cat(t, k1); bs[bi] = x.thay(chu(d.concat(g.map((m) => Object.assign({}, m, { [k]: bat ? 1 : 0 })), c))); });
      truoc = v; doi(bs, v, "kieu");
    };

    /* ---------- Hình ---------- */
    const chonHinh = (id) => { hinh = id; goc.querySelectorAll(".aw-h").forEach((e) => e.classList.toggle("chon", e.dataset.b === id)); if (id) { getSelection().removeAllRanges(); goc.focus({ preventScroll: true }); } };
    const xoaHinh = () => { const i = doc.blocks.findIndex((b) => b.id === hinh); if (i < 0) return; const s = doc.blocks[i + 1], t = doc.blocks[i - 1]; truoc = null; doi(thayKhoi(i, 1), s && oCua(s).length ? { bi: i, oi: 0, k: 0 } : t && oCua(t).length ? { bi: i - 1, oi: oCua(t).length - 1, k: 1e9 } : null, "hinh"); };

    /* ---------- Chữ cần xem lại ---------- */
    const vang = () => [...goc.querySelectorAll("mark.aw-low:not(.da)")];
    const dungO = () => { const s = getSelection(); if (!s.rangeCount) return null; const r = s.getRangeAt(0); if (!goc.contains(r.startContainer)) return null; const m = phanTu(r.startContainer).closest("mark.aw-low"); if (m && (r.collapsed || r.toString().trim())) return m.contains(r.endContainer) || r.toString().trim() === m.textContent.trim() ? m : null; return r.collapsed ? null : vang().find((x) => r.intersectsNode(x) && r.toString().trim() === x.textContent.trim()) || null; };
    const toiChu = (m) => {
      if (!m) return; const r = document.createRange(); r.selectNodeContents(m); goc.focus({ preventScroll: true }); const s = getSelection(); s.removeAllRanges(); s.addRange(r);
      const q = m.getBoundingClientRect(), g = K.getBoundingClientRect(); if (q.top < g.top + 40 || q.bottom > g.bottom - 60) K.scrollTop += q.top - g.top - K.clientHeight * 0.3; hienTrang(m.getBoundingClientRect()); baoChon();
    };
    // Chữ tô vàng kế tiếp (h = 1) hoặc trước đó (h = -1) tính từ con trỏ; chưa có con trỏ thì tính từ chỗ đang xem
    const chuTiep = (h = 1) => {
      const l = vang(); if (!l.length) return false;
      const s = getSelection(), r = s.rangeCount && goc.contains(s.getRangeAt(0).startContainer) ? s.getRangeAt(0) : null; let q;
      if (r) q = l.filter((x) => { if (x.contains(r.startContainer)) return false; const p = document.createRange(); p.selectNodeContents(x); const c = r.compareBoundaryPoints(Range.START_TO_START, p); return h > 0 ? c < 0 : c > 0; });
      else { const y = K.getBoundingClientRect().top; q = l.filter((x) => (h > 0 ? x.getBoundingClientRect().top >= y : x.getBoundingClientRect().top < y)); }
      toiChu(h > 0 ? q[0] || l[0] : q[q.length - 1] || l[l.length - 1]); return true;
    };
    const dungRoi = () => { const m = dungO(); if (!m || m.classList.contains("da")) return chuTiep(1); const v = vung(), l = vang(), k = l[l.indexOf(m) + 1] || l.find((x) => x !== m); truoc = v; m.classList.add("da"); docLai(m.closest(".sv")); ghi("xem", v); if (k) toiChu(k); else baoChon(); return true; };

    /* ---------- Trình duyệt vừa sửa trong một ô: đọc lại ô ấy ---------- */
    const docLai = (sv) => {
      const v = goc.childNodes.length === soCon && sv && goc.contains(sv) && cuaO(sv, 0); if (!v) return docHet();
      const x = ds[v.bi], O = oCua(x.b); if (svs(x.el).length !== O.length) return docHet();
      const b = O[v.oi].thay(noiGoc(O[v.oi].ws, chu(docO(sv)))); doc.blocks = thayKhoi(v.bi, 1, b); x.b = b;
    };
    // Màn hình lệch hẳn với văn bản (trình duyệt tự gộp, tự tách khối): đọc lại cả khung rồi vẽ lại
    const docHet = () => {
      const v = vung0(), bs = [], cu = new Map(ds.map((x) => [x.el, x.b])); let mau = doc.blocks[0] || {};
      [...goc.childNodes].forEach((n) => {
        if (n.nodeType === 1 && n.classList.contains("aw-pg")) return;
        let b = cu.get(n);
        if (b) {
          const co = new Map(svs(n).map((s) => [THU.get(s), s]));
          oCua(b).forEach((_, i) => { const x = oCua(b)[i], s = co.get(i); b = x.thay(s ? noiGoc(x.ws, chu(docO(s))) : []); });
          if (b.type === "tabs" && co.size < b.tabs.length) { const T = b.tabs.filter((_, i) => co.has(i)); if (!T.length) return; b = tuCot(T, b); }
          mau = b; return void bs.push(b);
        }
        const r = []; docNut(n, {}, r); if (dai(r)) bs.push(doan(chu(r), { page: mau.page || 0, tr: mau.tr }));
      });
      doc.blocks = bs.length ? bs : [doan([], { page: 0, tr: mau.tr })]; ds = []; dong();
      if (v != null) { const l = [...goc.querySelectorAll(".sv")]; let k = v; for (const s of l) { const n = soChu(s.textContent); if (k <= n) { const c = cuaO(s, k); dat(c); break; } k -= n + 1; } }
    };
    // Con trỏ đứng sau bao nhiêu chữ tính từ đầu khung (mỗi ô chữ cách nhau một nấc)
    const vung0 = () => { const s = getSelection(); if (!s.rangeCount || !goc.contains(s.getRangeAt(0).endContainer)) return null; const r = s.getRangeAt(0); let k = 0; for (const x of goc.querySelectorAll(".sv")) { if (x.contains(r.endContainer)) { const q = document.createRange(); q.selectNodeContents(x); q.setEnd(r.endContainer, r.endOffset); return k + soChu(q.toString()); } k += soChu(x.textContent) + 1; } return null; };

    /* ---------- Con trỏ đổi chỗ ---------- */
    const chuTai = (v) => { const ws = wsTai(v.a); let p = 0, c = null; for (let i = 0; i < ws.length; i++) { if (i && !ws[i].d) p++; if (ws[i].t) { if (c && v.a.k < p) break; c = ws[i]; if (v.a.k < p + ws[i].t.length || (rong(v) && v.a.k === p + ws[i].t.length)) break; } p += ws[i].t.length; } return c; };
    const baoChon = () => { cancelAnimationFrame(khung); khung = requestAnimationFrame(() => { if (!dang || !o.chon) return; const v = vung(), chung = { lui: vi > 0, toi: vi < ls.length - 1 }; if (!v) return void o.chon(Object.assign(chung, { co: false })); const r = rong(v), c = chuTai(v), q = (k, l) => { if (!r) return coKieu(v, k); try { return !!document.queryCommandState(l); } catch (e) { return false; } }; o.chon(Object.assign(chung, { co: true, b: q("b", "bold"), i: q("i", "italic"), gc: q("gc", "underline"), g: c && c.g, low: !!dungO() })); }); };

    /* ---------- Sự kiện ---------- */
    const truocNhap = (e) => {
      const L = e.inputType || "", v = vung();
      if (/^history/.test(L)) { e.preventDefault(); return buoc(L === "historyUndo" ? -1 : 1); }
      if (hinh) { e.preventDefault(); if (/^delete/.test(L)) xoaHinh(); return; }
      if (!v) return e.preventDefault();
      if (!ghepChu) truoc = v;
      if (/Composition/i.test(L) || e.isComposing) return;
      if (L === "insertParagraph" || L === "insertLineBreak") { e.preventDefault(); return ngat(v); }
      if (/^format/.test(L)) { const k = { formatBold: "b", formatItalic: "i", formatUnderline: "gc" }[L]; if (k && rong(v)) return; e.preventDefault(); if (k) dinhDang(k); return; }
      const n = noi(wsTai(v.a)).length, motO = cungO(v.a, v.b);
      if (/^delete/.test(L)) {
        if (!rong(v)) { if (motO && v.b.k - v.a.k < n) return; e.preventDefault(); return lam(xoaVung(v, false, phimCuoi === "Backspace"), "xoa"); }
        if (/Backward$/.test(L) && v.a.k === 0) { e.preventDefault(); return lam(noiTruoc(v.a), "noi"); }
        if (/Forward$/.test(L) && v.a.k >= n) { e.preventDefault(); return lam(noiSau(v.a), "noi"); }
        // Xoá hết chữ trong ô thì tự làm, vì có trình duyệt bỏ luôn cả ô
        const r = e.getTargetRanges && e.getTargetRanges()[0], x1 = r && diem(r.startContainer, r.startOffset, false), x2 = r && diem(r.endContainer, r.endOffset, true), w = x1 && x2 && so3(x1, x2) < 0 ? { a: x1, b: x2 } : null;
        if (n < 2 || (w && (!cungO(w.a, w.b) || w.b.k - w.a.k >= n))) { e.preventDefault(); lam(xoaVung(w && cungO(w.a, w.b) ? w : { a: Object.assign({}, v.a, { k: 0 }), b: Object.assign({}, v.a, { k: n }) }), "xoa"); }
        return;
      }
      if (L === "insertText") { if (!rong(v) && (!motO || v.b.k - v.a.k >= n)) { e.preventDefault(); chen(v, [[Object.assign(kieuTai(v), { t: e.data || "" })]], "go", true); } return; }
      if (/^insert(FromDrop|FromPaste|FromYank|OrderedList|UnorderedList|HorizontalRule|Link)/.test(L)) e.preventDefault(); // dán làm ở dan(), các loại khác không cho; kiểu nhập còn lại (đọc cho máy ghi, tự thay chữ) để trình duyệt làm
    };
    // Gõ đè lên vùng chọn: chữ mới theo kiểu của chữ đầu vùng, không theo dấu tô vàng
    const kieuTai = (v) => { const m = cat(manh(wsTai(v.a)), v.a.k)[1].find((x) => x.t.trim()) || {}, k = kieu(m); delete k.low; return k; };
    // Nhãn “Câu 5. ”, “B. ”, “a) ” vừa gõ xong hay vừa sửa lại cho đúng ở đầu dòng của đề: in đậm như các dòng khác
    const NHAN_ = /^\s*(Câu\s+\d{1,3}\s?[.:]|[A-D]\.|[a-d]\)) /, nhanCua = (ws) => (NHAN_.exec(noi(ws)) || [""])[0];
    const nhap = () => {
      if (ghepChu) return;
      const s = getSelection(), n = phanTu(s.rangeCount ? s.getRangeAt(0).startContainer : null), m = n && n.closest("mark.aw-low"), sv = n && n.closest(".sv"), o0 = sv && goc.contains(sv) && cuaO(sv, 0), cu = o0 && oCua(doc.blocks[o0.bi])[o0.oi] ? nhanCua(wsTai(o0)) : "";
      if (m) m.classList.add("da");
      docLai(sv); const v = vung(); ghi("go", v);
      if (doc.exam && v && rong(v) && doc.blocks[v.a.bi].type !== "table") {
        const ws = wsTai(v.a), t = nhanCua(ws);
        if (t && t !== cu && !cat(manh(ws), t.length)[0].every((x) => x.b || !x.t.trim())) { truoc = v; doi(thayKhoi(v.a.bi, 1, oCua(doc.blocks[v.a.bi])[v.a.oi].thay(nhanDe(ws))), v, "kieu"); }
      }
      baoChon();
    };
    const phim = (e) => {
      phimCuoi = e.key;
      const c = e.ctrlKey || e.metaKey, k = e.key.length === 1 ? e.key.toLowerCase() : e.key, doc_ = !c && !e.altKey && !hinh && !e.isComposing && (k === "ArrowDown" || k === "ArrowUp");
      if (!doc_ && !/^(Shift|Control|Meta|Alt)$/.test(k)) cotX = null;
      if (doc_ && lenXuong(k === "ArrowDown" ? 1 : -1, e.shiftKey)) return e.preventDefault();
      if (c && !e.altKey && k === "z") { e.preventDefault(); return buoc(e.shiftKey ? 1 : -1); }
      if (c && !e.altKey && k === "y") { e.preventDefault(); return buoc(1); }
      if (c && !e.altKey && !e.shiftKey && k === "a") { e.preventDefault(); const n = doc.blocks.length, co = doc.blocks.map((b, i) => (oCua(b).length ? i : -1)).filter((i) => i >= 0), z = co[co.length - 1]; if (co.length && n) { const oi = oCua(doc.blocks[z]).length - 1; chonHinh(""); datIm({ bi: co[0], oi: 0, k: 0 }, { bi: z, oi, k: noi(wsTai({ bi: z, oi })).length }); } return; }
      if (c && !e.altKey && !e.shiftKey && (k === "b" || k === "i" || k === "u")) { e.preventDefault(); return dinhDang(k === "u" ? "gc" : k); }
      if (e.key === "Tab" && !c && !e.altKey && K.classList.contains("vang")) { if (e.shiftKey ? chuTiep(-1) : dungRoi()) e.preventDefault(); return; }
      if (hinh && (e.key === "Backspace" || e.key === "Delete")) { e.preventDefault(); return xoaHinh(); }
      if (hinh && /^(Escape|Arrow)/.test(e.key)) { const i = doc.blocks.findIndex((b) => b.id === hinh), t = /Up|Left/.test(e.key) ? i - 1 : i + 1; chonHinh(""); if (doc.blocks[t] && oCua(doc.blocks[t]).length) { e.preventDefault(); dat({ bi: t, oi: 0, k: 0 }); } return; }
      // Bộ gõ kiểu ghép chữ của Windows không cho chặn: vùng chọn nhiều dòng thì xoá trước rồi để nó gõ
      if (!c && !e.altKey && e.keyCode === 229 && /^(Key|Digit)/.test(e.code)) { const v = vung(); if (v && !cungO(v.a, v.b)) { truoc = v; lam(xoaVung(v, true), "xoa"); } }
    };
    const chep = (e, xoa) => {
      const v = vung(), cl = e.clipboardData; if (!cl || !v || rong(v)) return; e.preventDefault();
      const K = layVung(v), dam = (ws) => veO(ws).replace(/<\/?mark[^>]*>/g, "").replace("<br>", ""), t = K.map((b) => (b.type === "tabs" ? b.tabs.map((x) => noi(x.words)).join("\t") : b.type === "table" ? b.t.cells.map((c) => c.paras.map(noi).join(" ")).join("\t") : oCua(b).map((x) => noi(x.ws)).join("\n"))).join("\n");
      cl.setData("text/plain", t);
      cl.setData("text/html", K.length < 2 && K[0].type === "p" ? `<span>${dam(K[0].words)}</span>` : K.map((b) => (b.type === "tabs" ? `<p>${b.tabs.map((x) => dam(x.words)).join("&emsp;&emsp;")}</p>` : b.type === "img" ? `<p><img src="${b.src}" width="${Math.round((b.frac || 0.5) * 640)}"></p>` : b.type === "table" ? veKhoi(b).outerHTML : `<p>${dam(b.words)}</p>`)).join(""));
      nho = { t, K }; if (xoa) { truoc = v; lam(xoaVung(v), "xoa"); }
    };
    const dan = (e) => {
      e.preventDefault(); const cl = e.clipboardData, v = vung(); if (!cl) return;
      const f = [...(cl.files || [])].find((x) => /^image\//.test(x.type)), html = cl.getData("text/html"), t = cl.getData("text/plain");
      if (f && !t) return void docHinh(f).then(chenHinh).catch(() => u.toast("Không đọc được hình vừa dán.", "bad"));
      if (!v) return; truoc = v;
      if (nho && nho.t === t.replace(/\r\n/g, "\n")) return chenKhoi(v, nho.K);
      chen(v, html && /<(p|div|b|i|u|strong|em|span|table|li|h\d)\b/i.test(html) ? docDan(html) : danChu(t));
    };
    const chuot = (e) => { cotX = null; const h = e.target.closest && e.target.closest(".aw-h"); if (h) { e.preventDefault(); return chonHinh(h.dataset.b); } if (hinh) chonHinh(""); };
    const chonDoi = () => { if (dang) baoChon(); };
    const GAN = [["beforeinput", truocNhap], ["input", nhap], ["keydown", phim], ["copy", (e) => chep(e, false)], ["cut", (e) => chep(e, true)], ["paste", dan], ["mousedown", chuot], ["dragstart", (e) => e.preventDefault()], ["drop", (e) => e.preventDefault()],
      ["compositionstart", () => (ghepChu = true)], ["compositionend", () => { ghepChu = false; nhap(); }]];
    GAN.forEach(([k, f]) => goc.addEventListener(k, f)); document.addEventListener("selectionchange", chonDoi);

    dong(); ls = [chup("mo", null)]; vi = 0;
    return {
      dinhDang, chuTiep, dungRoi, chenHinh, dong, lui: () => buoc(-1), toi: () => buoc(1), coLui: () => vi > 0, coToi: () => vi < ls.length - 1, dangGhep: () => ghepChu,
      /** Văn bản đổi từ ngoài khung. boLich: bỏ các bước hoàn tác cũ (đổi thứ tự trang, bỏ trang, thêm trang) */
      thay: (bs, loai, boLich) => { truoc = null; doc.blocks = bs; hinh = ""; dong(); if (boLich) { ls = []; vi = -1; } ghi(loai, null, true); baoChon(); },
      /** Ô đáp án vừa đổi (doc.da đã là bản mới) */
      ghiDa: (o_) => { const c = ls[vi]; if (c.loai === "da" && c.o === o_ && vi === ls.length - 1 && performance.now() - c.luc < 1500) { c.da = doc.da; c.luc = performance.now(); o.doi && o.doi("da"); } else { ghi("da", null, true); ls[vi].o = o_; } baoChon(); },
      soVang: () => doc.blocks.reduce((a, b) => a + oCua(b).reduce((x, y) => x + y.ws.filter((w) => w.low && w.t).length, 0), 0),
      huy() { dang = false; GAN.forEach(([k, f]) => goc.removeEventListener(k, f)); document.removeEventListener("selectionchange", chonDoi); cancelAnimationFrame(khung); },
      _: { vung, dat, lichSu: () => [vi, ls.length] }
    };
  }
  // Hình dán vào: thu về cỡ vừa tờ A4
  const docHinh = (f) => new Promise((ok, loi) => { const i = new Image(), url = URL.createObjectURL(f); i.onload = () => { const s = Math.min(1, 1400 / i.naturalWidth), c = document.createElement("canvas"); c.width = Math.round(i.naturalWidth * s); c.height = Math.round(i.naturalHeight * s); const x = c.getContext("2d"); x.fillStyle = "#fff"; x.fillRect(0, 0, c.width, c.height); x.drawImage(i, 0, 0, c.width, c.height); URL.revokeObjectURL(url); ok({ src: c.toDataURL("image/jpeg", 0.88), ext: "jpg", w: c.width, h: c.height, frac: Math.min(0.9, Math.max(0.2, c.width / 1400)) }); }; i.onerror = () => { URL.revokeObjectURL(url); loi(new Error("hình")); }; i.src = url; });

  L360.SuaVB = { mo, noi, manh, chu, cat, oCua, veO, maMoi, _: { docDan, danChu, docO, noiGoc } };
})();
