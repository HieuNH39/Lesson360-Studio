/* Vẽ từng khối nội dung ra PowerPoint: hình, chữ gốc, sửa được. Mỗi khối có K[loại] = {
     cao(D, b, w): chiều cao tối thiểu khi chữ 20 pt;  ve(D, s, b, v, o): vẽ vào khung v = {x, y, w, h}, trả về đáy đã dùng;
     nhin: khối để nhìn (ảnh, hình, biểu đồ) } */
(function () {
  const L360 = window.L360;
  const PX = L360.PX;
  const arr = PX.arr;
  const tong = (a) => a.reduce((x, y) => x + y, 0);
  const txt = (x) => (x == null ? "" : typeof x === "object" ? (Array.isArray(x) ? x.map(txt).join(", ") : x.text || x.label || x.title || x.nd || x.ten || x.term || "") : String(x));
  const M20 = 21;
  // Tiền tố hiệu ứng: mục đầu hiện cùng trang, mục sau hiện khi bấm.
  const bac = (D, s, i, o) => (o && o.bam === false ? "" : i === 0 && !(o && o.tuDau) ? "" : `A${D.bam(s)}_`);
  const gachDau = (md) => String(md || "").split("\n").map((x) => x.trim()).filter(Boolean);
  const chuc = (D, s, b, v) => {
    if (!b.title || b._boTen) return v;
    const p = D.vua(b.title, v.w, 0.44, { f: "H", dam: true, max: 23, min: 18 });
    D.chu(s, b.title, v.x, v.y, v.w, 0.44, { f: "H", dam: true, pt: p, c: s._toi ? D.T.GOLDD : D.T.CAM, va: "m", ten: "De_muc", dau: 1 });
    return { x: v.x, y: v.y + 0.52, w: v.w, h: v.h - 0.52 };
  };
  const cChuc = (b) => (b.title && !b._boTen ? 0.52 : 0);

  /* ---------- Hàng thẻ: mỗi ý một thẻ ngang, số nằm đè mép trái ---------- */
  function caoHang(D, items, w, pt, so) {
    const tw = w - (so === false ? 0.44 : 1.0);
    return items.map((t) => Math.max(0.64, D.cao(t, tw, pt) + 0.24));
  }
  function hang(D, s, items, v, o = {}) {
    const n = items.length, co = o.so !== false;
    let g = o.g == null ? 0.15 : o.g;
    let pt = n <= 4 && !o.max ? 30 : o.max || 26, hs;
    for (;;) {
      hs = caoHang(D, items, v.w, pt, o.so);
      if (tong(hs) + g * (n - 1) <= v.h || pt <= M20) break;
      pt--;
    }
    // Vẫn chật: thu lề và khoảng cách giữa các thẻ trước, không để chạm đáy trang
    if (tong(hs) + g * (n - 1) > v.h + 0.02) (g = Math.min(g, 0.08)), (hs = items.map((t) => Math.max(0.5, D.cao(t, v.w - (co ? 1.0 : 0.44), pt) + 0.1)));
    const du = v.h - tong(hs) - g * (n - 1);
    const them = Math.max(0, Math.min(du / n, o.gian == null ? (n <= 4 ? 1.1 : 0.6) : o.gian));
    hs = hs.map((h) => h + them);
    let y = v.y + Math.max(0, (v.h - tong(hs) - g * (n - 1)) * (o.neo == null ? 0 : o.neo));
    items.forEach((t, i) => {
      const r = bac(D, s, i, o), h = hs[i], d = Math.min(0.62, h - 0.08), dau = o.nhan1 && i === n - 1;
      D.hop(s, t, v.x + (co ? 0.3 : 0), y, v.w - (co ? 0.3 : 0), h, { pt, le: [0.05, 0.16, 0.05, co ? 0.48 : 0.22], ten: r + "y", bong: true, nhan: D.T.MAIN, fill: dau ? D.T.VANGN : D.T.CARD, line: dau ? D.T.GOLD : D.T.LINE });
      if (co) D.so(s, o.ki ? o.ki[i] : (o.tu || 0) + i + 1, v.x, y + (h - d) / 2, d, { fill: D.soi(i), ten: r + "so" });
      y += h + g;
    });
    return y - g;
  }
  /* ---------- Cột thẻ: đầu thẻ tô màu, thân thẻ nền giấy ---------- */
  function doCot(D, items, w, H0, o = {}) {
    const n = items.length, g = o.mui ? 0.4 : 0.24, cw = (w - g * (n - 1)) / n;
    const hp = Math.min(...items.map((x) => D.vua(x.h || " ", cw - 0.24, 0.86, { f: "H", dam: true, max: o.maxH || 27, min: M20, dong: 2 })));
    const hh = Math.max(...items.map((x) => (x.h ? D.cao(x.h, cw - 0.24, hp, { f: "H", dam: true }) : 0) + (x.p ? 0.34 : 0))) + 0.24;
    const con = items.some((x) => x.t);
    let pt = o.max || (n <= 4 ? 29 : 25);
    const can = (p) => Math.max(...items.map((x) => (x.t ? D.cao(x.t, cw - 0.3, p) : 0))) + 0.32;
    while (con && pt > M20 && hh + can(pt) > H0) pt--;
    return { n, g, cw, hp, hh, pt, hb: con ? can(pt) : 0, con };
  }
  function cot(D, s, items, v, o = {}) {
    const k = doCot(D, items, v.w, v.h, o);
    const hb = k.con ? Math.min(v.h - k.hh, k.hb + (o.bang ? 0.4 : 1.7)) : 0;
    const y0 = v.y + Math.max(0, (v.h - k.hh - hb) * (o.neo == null ? 0.4 : o.neo));
    items.forEach((x, i) => {
      const r = bac(D, s, i, o), X = v.x + i * (k.cw + k.g), c = o.mau ? o.mau(i) : D.soi(i);
      const len = o.bac ? (k.n - 1 - i) * o.bac : 0, y = y0 + len;
      if (k.con) D.hop(s, x.t || " ", X, y + k.hh - 0.08, k.cw, hb + 0.08, { pt: k.pt, al: "c", line: c, lw: 1.5, le: [0.14, 0.12, 0.06, 0.12], bong: true, ten: r + "the", nhan: D.T.MAIN });
      const ds = PX.nghia(x.h || " ").concat(x.p ? PX.nghia(x.p).map((d) => ({ o: false, r: d.r.map((q) => Object.assign({}, q, { pt: M20, f: D.BODY, nb: 1 })) })) : []);
      D.hop(s, ds, X, y, k.cw, k.hh, { pt: k.hp, f: "H", dam: true, al: "c", c: "FFFFFF", fill: c, line: D.T.GOLD, lw: 1.5, le: [0.03, 0.08, 0.03, 0.08], ten: r + "the", dau: 1 });
      if (o.so) D.so(s, i + 1, X + k.cw / 2 - 0.27, y - 0.36, 0.54, { fill: D.T.GOLD, c: D.T.DARK, ten: r + "so", pt: M20 });
      if (o.mui && i < k.n - 1) D.muiTen(s, X + k.cw + 0.03, y + k.hh / 2 - 0.18 - (o.bac ? o.bac / 2 : 0), k.g - 0.06, 0.36, { ten: r + "mui" });
    });
    return y0 + k.hh + hb + (o.bac ? (k.n - 1) * o.bac : 0);
  }
  const vuaCot = (D, items, w, h, o) => {
    const k = doCot(D, items, w, h, Object.assign({ max: M20 }, o));
    return k.hh + k.hb <= h + 0.02 && k.cw >= 1.9;
  };

  /* ---------- Ô bảng: từng ô là một hộp, hiện dần theo hàng ---------- */
  function rongCot(D, cols, rows, w, g) {
    const nc = cols.length;
    const dai = (t) => Math.max(...String(PX.thuan(t)).split("\n").map((x) => D.rong(x, M20)));
    const can = cols.map((c, j) => Math.max(D.rong(c, M20, { dam: true }) + 0.4, Math.min(5, Math.max(...rows.map((r) => Math.sqrt(dai(r[j]) * 2.1)), 0.4) + 0.5)));
    const nho = cols.map((c, j) => Math.max(...[c].concat(rows.map((r) => r[j])).map((t) => Math.max(0, ...String(PX.thuan(t)).split(/\s+/).map((z) => D.rong(z, M20, { dam: true }))))) + 0.3);
    const W0 = w - g * (nc - 1), t = tong(can);
    let cw = can.map((x) => (x / t) * W0);
    cw = cw.map((x, j) => Math.max(x, nho[j]));
    const du = tong(cw) - W0;
    if (du > 0.001) {
      const co = cw.map((x, j) => x - nho[j]), tc = tong(co) || 1;
      cw = cw.map((x, j) => x - (co[j] / tc) * du);
    }
    return cw;
  }
  function doBang(D, b, w, pt) {
    const cols = arr(b.columns).length ? b.columns : (b.rows[0] || []).map(() => ""), rows = arr(b.rows), g = 0.09;
    const cw = rongCot(D, cols, rows, w, g);
    const hh = cols.some((c) => String(c).trim()) ? Math.max(0.52, ...cols.map((c, j) => D.cao(c || " ", cw[j] - 0.24, pt, { dam: true }) + 0.18)) : 0;
    const hr = rows.map((r) => Math.max(0.56, ...r.map((c, j) => D.cao(c || " ", cw[j] - 0.26, pt, { dam: j === 0 }) + 0.2)));
    return { cols, rows, g, cw, hh, hr, tong: hh + (hh ? g : 0) + tong(hr) + g * (rows.length - 1) };
  }
  function bang(D, s, b, v, o = {}) {
    let pt = 26, k;
    for (;;) {
      k = doBang(D, b, v.w, pt);
      if (k.tong <= v.h || pt <= M20) break;
      pt--;
    }
    const them = Math.max(0, Math.min(0.75, (v.h - k.tong) / (k.rows.length || 1)));
    let y = v.y;
    const X = [];
    k.cw.reduce((a, w, j) => ((X[j] = a), a + w + k.g), v.x);
    if (k.hh) {
      k.cols.forEach((c, j) => String(c).trim() && D.hop(s, c, X[j], y, k.cw[j], k.hh, { pt, dam: true, al: "c", c: "FFFFFF", fill: D.T.DARK, line: null, le: [0.04, 0.1, 0.04, 0.1], ten: "Dau_bang", r: 0.07 }));
      y += k.hh + k.g;
    }
    const che = b.che === true ? (i, j) => j > 0 : Array.isArray(b.che) ? (i, j) => b.che.some((c) => Number(c[0]) === i && Number(c[1]) === j) : () => false;
    const nhieu = k.rows.length > 5;
    // Cả bảng căn một kiểu: ô nào cũng không quá hai dòng thì căn giữa, có ô dài thì căn trái
    const giua = k.rows.every((q) => q.every((c, j) => !j || D.rong(c, pt) < (k.cw[j] - 0.3) * 1.85));
    let r = "";
    k.rows.forEach((row, i) => {
      if (!nhieu || i % 2 === 0) r = bac(D, s, i, o);
      const h = k.hr[i] + them;
      row.forEach((c, j) => {
        const an = che(i, j);
        if (an) {
          const t = D.nutMoi(s);
          D.hop(s, "?", X[j], y, k.cw[j], h, { pt: 24, f: "H", dam: true, al: "c", c: D.T.MUTED, line: D.T.LINE, dash: "dash", ten: `${r ? r.replace(/_$/, "") + "+" : ""}T${t}_btn_o`, r: 0.07, le: 0.05 });
          D.hop(s, c || " ", X[j], y, k.cw[j], h, { pt, al: j ? "c" : "l", fill: D.T.VANGN, line: D.T.GOLD, lw: 1.5, le: [0.04, 0.13, 0.04, 0.13], ten: `A${D.bam(s)}+T${t}_fx_o`, r: 0.07, nhan: D.T.MAIN });
        } else if (j === 0) D.hop(s, c || " ", X[j], y, k.cw[j], h, { pt, dam: true, al: k.cw[0] < 2.4 ? "c" : "l", c: "FFFFFF", fill: D.soi(i), line: null, le: [0.04, 0.13, 0.04, 0.13], ten: r + "o", r: 0.07, nhan: "FFFFFF" });
        else D.hop(s, c || " ", X[j], y, k.cw[j], h, { pt, al: giua ? "c" : "l", le: [0.04, 0.13, 0.04, 0.13], ten: r + "o", r: 0.07, nhan: D.T.MAIN, bong: true });
      });
      y += h + k.g;
    });
    return y - k.g;
  }

  /* ---------- Tấm trích dẫn trang trọng ---------- */
  // Thơ, lời dụ ghi liền bằng dấu gạch chéo: mỗi vế một dòng
  const tachVe = (t) => (String(t).split(/\s+\/\s+/).length > 1 && String(t).split(/\s+\/\s+/).every((x) => x.trim().split(/\s+/).length > 2) ? String(t).split(/\s*\/\s+/).join("\n") : String(t || ""));
  function tam(D, s, md, nguon, v, o = {}) {
    const T = D.T;
    md = tachVe(md);
    D.rect(s, v.x, v.y, v.w, v.h, { fill: T.MAIN, bong: 12, ten: "Tam" });
    D.rect(s, v.x + 0.14, v.y + 0.14, v.w - 0.28, v.h - 0.28, { line: T.GOLD, lw: 1.75, ten: "Tam" });
    [[0, 0], [1, 0], [0, 1], [1, 1]].forEach(([a, b]) => D.shape(s, D.S.diamond, v.x + 0.14 - 0.1 + a * (v.w - 0.28), v.y + 0.14 - 0.1 + b * (v.h - 0.28), 0.2, 0.2, { fill: T.GOLD, ten: "Tam" }));
    D.chu(s, "“", v.x + 0.3, v.y + 0.12, 1, 1.1, { f: "H", pt: 88, dam: true, c: T.GOLDD || T.GOLD, ten: "Tam", dau: 1 });
    const hN = nguon ? 0.44 : 0.1;
    D.chu(s, md, v.x + 0.55, v.y + 0.75, v.w - 1.1, v.h - 0.95 - hN, { f: "H", nghieng: o.nghieng !== false, max: 30, min: M20, c: "FFFFFF", nhan: T.GOLDD || "FFE08A", va: "m", ps: 6, ten: "Trich" });
    if (nguon) D.chu(s, nguon, v.x + 0.5, v.y + v.h - 0.62, v.w - 1.0, 0.36, { cap: true, max: 16, min: 13, al: "r", c: "FFFFFF", va: "m", ten: "Nguon" });
    return v.y + v.h;
  }
  const caoTam = (D, md, w) => D.cao(tachVe(md), w - 1.1, 22, { f: "H" }) + 1.5;
  /* ---------- Hỏi – đáp: bấm câu hỏi (hoặc bấm trang) thì hiện đáp ---------- */
  function hoiDap(D, s, ds, v, o = {}) {
    const T = D.T, n = ds.length, g = 0.16;
    let pt = 24;
    const do1 = (p) => ds.map((x) => ({ q: D.cao(x.q, v.w - 0.4, p, { dam: true }) + 0.22, d: x.dap ? D.cao(x.dap, v.w - 0.4, p) + 0.24 : 0 }));
    let k = do1(pt);
    while (pt > M20 && tong(k.map((x) => x.q + x.d)) + g * (n - 1) > v.h) k = do1(--pt);
    const them = Math.max(0, Math.min(0.3, (v.h - tong(k.map((x) => x.q + x.d)) - g * (n - 1)) / (n * 2)));
    let y = v.y + Math.max(0, (v.h - tong(k.map((x) => x.q + x.d + them * (x.d ? 2 : 1))) - g * (n - 1)) * (o.neo || 0));
    ds.forEach((x, i) => {
      const c = D.soi(i + (o.mau || 0)), hq = k[i].q + them, hd = x.dap ? k[i].d + them : 0, t = x.dap ? D.nutMoi(s) : 0;
      const r = i === 0 ? "" : `A${D.bam(s)}`;
      D.hop(s, x.q, v.x, y, v.w, hq, { pt, dam: true, c: "FFFFFF", fill: c, line: null, bong: true, ten: x.dap ? `${r ? r + "+" : ""}T${t}_btn_hoi` : `${r ? r + "_" : ""}hoi`, nhan: "FFFFFF", toi: 1, nhanK: "FFE9A8" });
      if (x.dap) D.hop(s, x.dap, v.x, y + hq - 0.04, v.w, hd, { pt, line: c, lw: 1.5, ten: `A${D.bam(s)}+T${t}_fx_dap`, nhan: T.MAIN });
      y += hq + hd + g;
    });
    return y - g;
  }
  const caoHoi = (D, ds, w) => tong(ds.map((x) => D.cao(x.q, w - 0.4, M20, { dam: true }) + 0.22 + (x.dap ? D.cao(x.dap, w - 0.4, M20) + 0.24 : 0))) + 0.16 * (ds.length - 1);
  const dsHoi = (b) => (Array.isArray(b.hoi) ? b.hoi.map((x) => (typeof x === "object" ? { q: x.q || x.hoi || txt(x), dap: txt(x.dap || x.answer) } : { q: txt(x) })) : b.hoi ? [{ q: txt(b.hoi), dap: txt(b.dap) }] : b.dap ? [{ q: "Trả lời", dap: txt(b.dap) }] : []).filter((x) => x.q);

  const K = {};
  /* ===== chữ, gạch đầu dòng ===== */
  const yCua = (b) => {
    if (b.kind === "list") return arr(b.items).map(txt).filter(Boolean);
    return gachDau(b.md || b.text || L360.blocks.plain(b));
  };
  const tachY = (b) => {
    const L = yCua(b);
    if (b.kind === "list") return { dan: "", y: L };
    const y = L.filter((x) => /^[-•*]\s+/.test(x)).map((x) => x.replace(/^[-•*]\s+/, ""));
    const dan = L.filter((x) => !/^[-•*]\s+/.test(x));
    return y.length >= 2 ? { dan: dan.join("\n"), y } : { dan: "", y: L.map((x) => x.replace(/^[-•*]\s+/, "")) };
  };
  K.text = K.list = {
    cao(D, b, w) {
      const { dan, y } = tachY(b);
      return cChuc(b) + (dan ? D.cao(dan, w - 0.4, 22, { f: "H", dam: true }) + 0.3 : 0) + (y.length === 1 ? D.cao(y[0], w - 0.7, 22) + 0.5 : w > 9.5 && y.length > 3 ? K.text._hai(D, y, w) : tong(caoHang(D, y, w, M20)) + 0.15 * (y.length - 1));
    },
    _hai(D, y, w) {
      const h = caoHang(D, y, (w - 0.3) / 2, M20), n = Math.ceil(y.length / 2);
      return Array.from({ length: n }, (_, i) => Math.max(h[i], h[i + n] || 0)).reduce((a, x) => a + x + 0.15, -0.15);
    },
    ve(D, s, b, v0, o = {}) {
      let v = chuc(D, s, b, v0);
      const { dan, y } = tachY(b), T = D.T;
      if (dan) {
        const h = Math.min(1.5, D.cao(dan, v.w - 0.4, 24, { f: "H", dam: true }) + 0.2);
        D.rect(s, v.x, v.y + 0.04, 0.08, h - 0.08, { fill: T.GOLD, ten: "Dan" });
        D.chu(s, dan, v.x + 0.25, v.y, v.w - 0.3, h, { f: "H", dam: true, max: 24, min: M20, c: s._toi ? "FFFFFF" : T.DARK, va: "m", nhan: T.MAIN, ten: "Dan" });
        v = { x: v.x, y: v.y + h + 0.16, w: v.w, h: v.h - h - 0.16 };
      }
      if (y.length === 1) {
        const h = Math.min(v.h, Math.max(D.cao(y[0], v.w - 0.8, 28, { f: "H" }) + 0.7, Math.min(v.h, 1.9)));
        D.hop(s, y[0], v.x, v.y, v.w, h, { f: "H", max: 32, min: M20, le: [0.15, 0.35, 0.15, 0.45], bong: true, nhan: T.MAIN, ten: "Loi" });
        D.rect(s, v.x, v.y, 0.12, h, { fill: T.GOLD, ten: "Loi" });
        return v.y + h;
      }
      const ngan = y.every((t) => D.rong(t, 22) < 8.6);
      if (v.w > 9.5 && (y.length === 2 || y.length === 3) && ngan && v.h > 2 && vuaCot(D, y.map((t) => ({ t })), v.w, v.h)) return theDung(D, s, y, v, o);
      if (v.w > 9.5 && y.length > 3) {
        const n = Math.ceil(y.length / 2), w = (v.w - 0.3) / 2;
        // hai cột: giữ thứ tự đọc từ trên xuống
        let pt = 25, hs;
        const cap = (p) => { const h = caoHang(D, y, w, p); return Array.from({ length: n }, (_, i) => Math.max(h[i], h[i + n] || 0)); };
        for (hs = cap(pt); pt > M20 && tong(hs) + 0.15 * (n - 1) > v.h; ) hs = cap(--pt);
        const them = Math.max(0, Math.min(0.45, (v.h - tong(hs) - 0.15 * (n - 1)) / n));
        let y1 = v.y;
        const yy = hs.map((h) => { const q = y1; y1 += h + them + 0.15; return q; });
        y.forEach((t, i) => {
          const c = i < n ? 0 : 1, k = i % n, x = v.x + c * (w + 0.3), h = hs[k] + them, r = bac(D, s, i, o);
          D.hop(s, t, x + 0.3, yy[k], w - 0.3, h, { pt, le: [0.05, 0.16, 0.05, 0.48], ten: r + "y", bong: true, nhan: T.MAIN });
          D.so(s, i + 1, x, yy[k] + (h - 0.6) / 2, 0.6, { fill: D.soi(i), ten: r + "so" });
        });
        return y1 - 0.15;
      }
      return hang(D, s, y, v, Object.assign({ neo: 0 }, o));
    }
  };
  // Hai, ba thẻ đứng cạnh nhau: số lớn ở trên, chữ ở giữa
  function theDung(D, s, y, v, o = {}) {
    const n = y.length, g = 0.35, w = (v.w - g * (n - 1)) / n, T = D.T;
    let pt = 28;
    const can = (p) => Math.max(...y.map((t) => D.cao(t, w - 0.5, p))) + 1.0;
    while (pt > M20 && can(pt) > v.h) pt--;
    const h = Math.min(v.h - 0.3, Math.max(can(pt) + 0.3, Math.min(v.h - 0.3, 3)));
    y.forEach((t, i) => {
      const r = bac(D, s, i, o), x = v.x + i * (w + g), Y = v.y + 0.3;
      D.hop(s, t, x, Y, w, h, { pt, al: "c", le: [0.5, 0.22, 0.12, 0.22], bong: true, ten: r + "the", line: D.soi(i), lw: 1.75, nhan: T.MAIN });
      D.so(s, i + 1, x + w / 2 - 0.36, Y - 0.34, 0.72, { fill: D.soi(i), ten: r + "so" });
    });
    return v.y + 0.3 + h;
  }
  /* ===== thuật ngữ ===== */
  const cotTu = (b) => arr(b.items).map((x) => ({ h: txt(x.term || x.label), t: txt(x.def || x.desc) }));
  const hangTu = (D, s, it, v, o = {}) => {
    const n = it.length, g = 0.15, tw = Math.min(v.w * 0.42, Math.max(1.6, ...it.map((x) => Math.min(D.rong(x.h, 22, { f: "H", dam: true }) + 0.45, v.w * 0.42))));
    let pt = 25, hs;
    const can = (p) => it.map((x) => Math.max(0.74, D.cao(x.t || " ", v.w - tw - 0.4, p) + 0.26, D.cao(x.h, tw - 0.3, Math.min(p, 24), { f: "H", dam: true }) + 0.22));
    for (hs = can(pt); pt > M20 && tong(hs) + g * (n - 1) > v.h; ) hs = can(--pt);
    const them = Math.max(0, Math.min(0.42, (v.h - tong(hs) - g * (n - 1)) / n));
    let y = v.y;
    it.forEach((x, i) => {
      const h = hs[i] + them, t = o.hoi ? D.nutMoi(s) : 0, r = o.hoi ? "" : bac(D, s, i, o), c = D.soi(i);
      D.hop(s, x.t || " ", v.x + tw - 0.1, y, v.w - tw + 0.1, h, { pt, le: [0.05, 0.16, 0.05, 0.28], ten: o.hoi ? `A${D.bam(s)}+T${t}_fx_nghia` : r + "nghia", bong: true, line: c, nhan: D.T.MAIN });
      D.hop(s, x.h, v.x, y, tw, h, { pt: Math.min(pt, 24), f: "H", dam: true, al: "c", c: "FFFFFF", fill: c, line: null, le: [0.03, 0.1, 0.03, 0.1], ten: o.hoi ? `T${t}_btn_tu` : r + "tu", bong: true });
      y += h + g;
    });
    return y - g;
  };
  K.keyterms = {
    cao(D, b, w) {
      const it = cotTu(b);
      if (w > 9.5 && it.length <= 4 && vuaCot(D, it, w, 5)) { const k = doCot(D, it, w, 5, { max: M20 }); return cChuc(b) + k.hh + k.hb; }
      const tw = Math.min(w * 0.42, Math.max(1.6, ...it.map((x) => Math.min(D.rong(x.h, 22, { f: "H", dam: true }) + 0.45, w * 0.42))));
      const h = it.map((x) => Math.max(0.74, D.cao(x.t || " ", w - tw - 0.4, M20) + 0.26));
      if (w > 9.5 && it.length > 4) return cChuc(b) + K.keyterms.cao(D, { items: it.slice(0, Math.ceil(it.length / 2)).map((x) => ({ term: x.h, def: x.t })) }, w / 2 - 0.2);
      return cChuc(b) + tong(h) + 0.15 * (h.length - 1);
    },
    ve(D, s, b, v0, o = {}) {
      const v = chuc(D, s, b, v0), it = cotTu(b);
      if (v.w > 9.5 && it.length <= 4 && vuaCot(D, it, v.w, v.h)) return cot(D, s, it, v, o);
      if (v.w > 9.5 && it.length > 4) {
        const n = Math.ceil(it.length / 2), w = (v.w - 0.35) / 2;
        return Math.max(hangTu(D, s, it.slice(0, n), { x: v.x, y: v.y, w, h: v.h }, o), hangTu(D, s, it.slice(n), { x: v.x + w + 0.35, y: v.y, w, h: v.h }, Object.assign({ tuDau: 1 }, o)));
      }
      return hangTu(D, s, it, v, o);
    }
  };
  /* ===== trục thời gian ===== */
  const cotMoc = (b) => arr(b.items).map((x) => ({ h: txt(x.time || x.year) || txt(x.label), t: [x.time || x.year ? (x.desc ? `**${txt(x.label || x.title)}**` : txt(x.label || x.title)) : "", txt(x.desc)].filter(Boolean).join("\n") }));
  const docMoc = (D, s, it, v, o = {}) => {
    const n = it.length, g = 0.16, pw = Math.min(v.w * 0.44, Math.max(1.25, ...it.map((x) => D.rong(x.h, 22, { f: "H", dam: true }) + 0.42)));
    const p1 = Math.min(23, ...it.map((x) => D.vua(x.h, pw - 0.24, 0.8, { f: "H", dam: true, max: 23, min: M20, dong: 2 })));
    let pt = 24, hs;
    const can = (p) => it.map((x) => Math.max(0.78, D.cao(x.t || " ", v.w - pw - 0.32, p) + 0.24));
    for (hs = can(pt); pt > M20 && tong(hs) + g * (n - 1) > v.h; ) hs = can(--pt);
    const them = Math.max(0, Math.min(0.4, (v.h - tong(hs) - g * (n - 1)) / n));
    const T0 = tong(hs) + them * n + g * (n - 1);
    D.duong(s, v.x + pw / 2, v.y + 0.3, v.x + pw / 2, v.y + T0 - 0.3, { c: D.T.GOLD, lw: 4, ten: "Cap_truc" });
    let y = v.y;
    it.forEach((x, i) => {
      const r = bac(D, s, i, o), h = hs[i] + them, ph = Math.min(h - 0.1, D.cao(x.h, pw - 0.24, p1, { f: "H", dam: true }) + 0.26);
      D.hop(s, x.t || " ", v.x + pw * 0.72, y, v.w - pw * 0.72, h, { pt, le: [0.04, 0.14, 0.04, pw * 0.28 + 0.16], bong: true, ten: r + "moc", nhan: D.T.DARK });
      D.hop(s, x.h, v.x, y + (h - ph) / 2, pw, ph, { pt: p1, f: "H", dam: true, al: "c", c: "FFFFFF", fill: D.soi(i), line: "FFFFFF", lw: 2, r: ph / 2, le: 0.03, ten: r + "moc", dau: 1 });
      y += h + g;
    });
    return y - g;
  };
  const caoMoc = (D, it, w) => {
    const pw = Math.min(w * 0.44, Math.max(1.25, ...it.map((x) => D.rong(x.h, 22, { f: "H", dam: true }) + 0.42)));
    return tong(it.map((x) => Math.max(0.78, D.cao(x.t || " ", w - pw - 0.32, M20) + 0.24))) + 0.16 * (it.length - 1);
  };
  K.timeline = {
    cao(D, b, w) {
      const it = cotMoc(b);
      if (w > 9.5 && it.length <= 4) { const k = doCot(D, it, w, 5, { max: M20, mui: 1 }); if (k.cw > 2) return cChuc(b) + k.hh + k.hb; }
      if (w > 9.5) return cChuc(b) + Math.max(caoMoc(D, it.slice(0, Math.ceil(it.length / 2)), w / 2 - 0.2), caoMoc(D, it.slice(Math.ceil(it.length / 2)), w / 2 - 0.2));
      return cChuc(b) + caoMoc(D, it, w);
    },
    ve(D, s, b, v0, o = {}) {
      const v = chuc(D, s, b, v0), it = cotMoc(b);
      if (v.w > 9.5 && it.length <= 4 && vuaCot(D, it, v.w, v.h, { mui: 1 })) return cot(D, s, it, v, Object.assign({ mui: 1 }, o));
      if (v.w > 9.5 && it.length > 3) {
        const n = Math.ceil(it.length / 2), w = (v.w - 0.4) / 2;
        return Math.max(docMoc(D, s, it.slice(0, n), { x: v.x, y: v.y, w, h: v.h }, o), docMoc(D, s, it.slice(n), { x: v.x + w + 0.4, y: v.y, w, h: v.h }, Object.assign({}, o, { tuDau: 1 })));
      }
      return docMoc(D, s, it, v, o);
    }
  };
  /* ===== các bước, diễn biến ===== */
  const cotBuoc = (b) => arr(b.steps).map((x) => ({ h: txt(x.label || x.title || x), t: typeof x === "object" ? txt(x.desc) : "" }));
  K.flow = {
    cao(D, b, w) {
      const it = cotBuoc(b);
      if (w > 9.5 && it.length <= 4) { const k = doCot(D, it, w, 5, { max: M20, mui: 1 }); return cChuc(b) + k.hh + k.hb + 0.36; }
      if (w > 9.5) { const m = Math.ceil(it.length / 2), k = doCot(D, it, ((w + 0.4) / m) * it.length - 0.4, 5, { max: M20, mui: 1 }); return cChuc(b) + 2 * (k.hh + k.hb) + 0.9; }
      return cChuc(b) + tong(caoHang(D, it.map((x) => `**${x.h}**${x.t ? "\n" + x.t : ""}`), w, M20)) + 0.15 * (it.length - 1);
    },
    ve(D, s, b, v0, o = {}) {
      const v = chuc(D, s, b, v0), it = cotBuoc(b);
      if (v.w > 9.5 && it.length <= 5 && vuaCot(D, it, v.w, v.h - 0.36, { mui: 1 })) {
        // Còn chỗ thì xếp thành bậc thang đi lên, chỗ trống góc trái đặt vật của bài.
        const k = doCot(D, it, v.w, v.h, { mui: 1 }), du = v.h - 0.36 - k.hh - k.hb - 0.3;
        const b1 = o.bang ? 0 : Math.max(0, Math.min(0.55, du / Math.max(1, it.length - 1)));
        if (b1 > 0.28 && it.length > 2) {
          const vt = L360.NhanDien.vat(D.nd), cao = Math.min(1.5, b1 * (it.length - 1) - 0.42);
          if (cao > 0.75) D.vat(s, vt[(D.uid * 7) % vt.length], v.x + 0.25, v.y + 0.02, cao);
        }
        return cot(D, s, it, { x: v.x, y: v.y + 0.36, w: v.w, h: v.h - 0.36 - b1 * (it.length - 1) }, Object.assign({ mui: 1, so: 1, bac: b1, neo: b1 ? 0 : 0.3 }, o));
      }
      if (v.w > 9.5 && it.length > 4) {
        // Hai hàng nối nhau hình chữ S
        const m = Math.ceil(it.length / 2), g = 0.4, cw = (v.w - g * (m - 1)) / m, h = (v.h - 0.55) / 2;
        const k = doCot(D, it, cw * it.length + g * (it.length - 1), h, { mui: 1 });
        const hb = Math.min(h - k.hh, k.hb + 0.35), cao = k.hh + hb;
        it.forEach((x, i) => {
          const r = bac(D, s, i, o), hg = i < m ? 0 : 1, c = hg ? m - 1 - (i - m) : i, X = v.x + c * (cw + g), Y = v.y + hg * (cao + 0.55);
          if (k.con) D.hop(s, x.t || " ", X, Y + k.hh - 0.08, cw, hb + 0.08, { pt: k.pt, al: "c", line: D.soi(i), lw: 1.5, le: [0.14, 0.12, 0.06, 0.12], bong: true, ten: r + "the", nhan: D.T.MAIN });
          D.hop(s, x.h, X, Y, cw, k.hh, { pt: k.hp, f: "H", dam: true, al: "c", c: "FFFFFF", fill: D.soi(i), line: D.T.GOLD, lw: 1.5, le: 0.05, ten: r + "the", dau: 1 });
          if (i === m - 1 && i < it.length - 1) D.muiTen(s, X + cw / 2 - 0.2, Y + cao + 0.08, 0.4, 0.4, { xuong: 1, ten: r + "mui" });
          else if (i < it.length - 1) D.shape(s, hg ? D.S.leftArrow : D.S.rightArrow, hg ? X - g + 0.03 : X + cw + 0.03, Y + k.hh / 2 - 0.18, g - 0.06, 0.36, { fill: D.T.GOLD, ten: r + "mui" });
        });
        return v.y + 2 * cao + 0.55;
      }
      return hang(D, s, it.map((x) => `**${x.h}**${x.t ? "\n" + x.t : ""}`), v, o);
    }
  };
  K.cards = { cao: (D, b, w) => K.keyterms.cao(D, { title: b.title, items: arr(b.items).map((x) => ({ term: txt(x.title), def: txt(x.text) })) }, w), ve: (D, s, b, v, o) => K.keyterms.ve(D, s, { title: b.title, items: arr(b.items).map((x) => ({ term: txt(x.title), def: txt(x.text) })) }, v, o) };
  /* ===== vòng tuần hoàn ===== */
  K.cycle = {
    rong: 1,
    cao: () => 4.4,
    ve(D, s, b, v0, o = {}) {
      const v = chuc(D, s, b, v0), it = arr(b.items).map(txt).slice(0, 7), n = it.length, T = D.T;
      const nw = Math.min(3.3, v.w * 0.3), cx = v.x + v.w / 2, cy = v.y + v.h / 2;
      const hh = Math.min(1.25, Math.max(...it.map((t) => D.cao(t, nw - 0.35, 22, { dam: true }))) + 0.3), rx = Math.min(4.3, v.w / 2 - nw / 2), ry = v.h / 2 - hh / 2;
      const pos = (a) => [cx + rx * Math.cos(a), cy + ry * Math.sin(a)];
      const buoc = (2 * Math.PI) / n;
      for (let i = 0; i < n; i++) {
        const a0 = -Math.PI / 2 + i * buoc, m = buoc * 0.5, d = buoc * 0.13, x0 = a0 + m - d, x1 = a0 + m + d, k = (4 / 3) * Math.tan((x1 - x0) / 4);
        const p0 = pos(x0), p3 = pos(x1);
        D.net(s, [p0, [p0[0] - k * rx * Math.sin(x0), p0[1] + k * ry * Math.cos(x0), p3[0] + k * rx * Math.sin(x1), p3[1] - k * ry * Math.cos(x1), p3[0], p3[1]]], { line: T.GOLD, lw: 5, cuoi: "triangle", ten: "Cap_vong" });
      }
      if (b.center) D.hop(s, b.center, cx - 1.35, cy - 0.7, 2.7, 1.4, { hinh: D.S.ellipse, fill: T.DARK, line: T.GOLD, lw: 2.5, f: "H", dam: true, al: "c", c: "FFFFFF", max: 26, min: M20, le: 0.2, ten: "Tam" });
      else D.vatGiua(s, L360.NhanDien.vat(D.nd)[0], cx, cy, Math.min(2.2, v.h - 2 * hh - 0.6));
      it.forEach((t, i) => {
        const [x, y] = pos(-Math.PI / 2 + i * buoc), r = bac(D, s, i, o);
        D.hop(s, t, x - nw / 2, y - hh / 2, nw, hh, { max: 24, min: M20, dam: true, al: "c", line: D.soi(i), lw: 2, le: [0.05, 0.12, 0.05, 0.34], bong: true, ten: r + "buoc" });
        D.so(s, i + 1, x - nw / 2 - 0.26, y - 0.29, 0.58, { fill: D.soi(i), ten: r + "so" });
      });
      return v.y + v.h;
    }
  };
  /* ===== sơ đồ tư duy ===== */
  K.mindmap = {
    rong: 1,
    cao(D, b, w) {
      const br = arr(b.branches).slice(0, 6), cw = (w - 2.9 - 1.6) / 2, k = Math.ceil(br.length / 2);
      const h = br.map((x) => 0.62 + (arr(x.items).length ? D.cao(arr(x.items).map((t) => "- " + txt(t)).join("\n"), cw - 0.3, M20) + 0.2 : 0));
      return cChuc(b) + Math.max(3.4, tong(h.slice(0, k)) + 0.2 * (k - 1), tong(h.slice(k)) + 0.2 * (br.length - k - 1));
    },
    ve(D, s, b, v, o = {}) {
      const br = arr(b.branches).slice(0, 6), T = D.T, cw = Math.max(3.2, (v.w - 2.9 - 1.6) / 2), n = br.length, k = Math.ceil(n / 2), cx = v.x + v.w / 2, cy = v.y + v.h / 2;
      const ve1 = (ds, tu, trai) => {
        let pt = 23, hs;
        const nd = (x) => arr(x.items).map((t) => "- " + txt(t)).join("\n");
        const can = (p) => ds.map((x) => 0.62 + (nd(x) ? D.cao(nd(x), cw - 0.3, p) + 0.22 : 0));
        for (hs = can(pt); pt > M20 && tong(hs) + 0.22 * (ds.length - 1) > v.h; ) hs = can(--pt);
        const them = Math.max(0, Math.min(0.35, (v.h - tong(hs) - 0.22 * (ds.length - 1)) / ds.length));
        const T0 = tong(hs) + them * ds.length;
        const g = ds.length > 1 ? Math.min(0.9, (v.h - T0) / (ds.length - 1)) : 0;
        let y = v.y + (v.h - T0 - g * (ds.length - 1)) / 2;
        ds.forEach((x, j) => {
          const i = tu + j, r = bac(D, s, i, o), h = hs[j] + them, X = trai ? v.x : v.x + v.w - cw, c = D.soi(i), my = y + 0.31;
          const x0 = cx + (trai ? -1.3 : 1.3), x1 = trai ? X + cw : X;
          D.net(s, [[x0, cy], [x0 + (x1 - x0) * 0.55, cy, x0 + (x1 - x0) * 0.45, my, x1, my]], { line: c, lw: 4, ten: r + "nhanh" });
          if (nd(x)) D.hop(s, nd(x), X, y + 0.54, cw, h - 0.54, { pt, line: c, lw: 1.5, le: [0.1, 0.12, 0.06, 0.16], ten: r + "nhanh", bong: true, nhan: T.MAIN });
          D.hop(s, txt(x.label || x.title), X, y, cw, 0.62, { f: "H", dam: true, max: 24, min: M20, al: "c", c: "FFFFFF", fill: c, line: null, le: 0.05, ten: r + "nhanh" });
          y += h + g;
        });
      };
      ve1(br.slice(0, k), 0, false);
      if (n > k) ve1(br.slice(k), k, true);
      D.hop(s, txt(b.center || b.title), cx - 1.55, cy - 0.95, 3.1, 1.9, { hinh: D.S.ellipse, f: "H", dam: true, max: 28, min: M20, al: "c", c: "FFFFFF", fill: T.DARK, line: T.GOLD, lw: 3, le: 0.04, bong: true, ten: "Tam" });
      return v.y + v.h;
    }
  };
  /* ===== bảng so sánh ===== */
  const chuanBang = (b) => {
    const rows = arr(b.rows).map((r) => (Array.isArray(r) ? r.map(txt) : [txt(r)]));
    let cols = arr(b.columns).map((c) => (c == null ? "" : txt(c)));
    const nc = Math.max(cols.length, ...rows.map((r) => r.length), 1);
    if (cols.length && cols.length < nc) cols = Array(nc - cols.length).fill("").concat(cols);
    return Object.assign({}, b, { columns: cols.length ? cols : Array(nc).fill(""), rows: rows.map((r) => r.concat(Array(nc - r.length).fill(""))) });
  };
  K.compare = {
    rong: 1,
    cao: (D, b, w) => cChuc(b) + doBang(D, chuanBang(b), w, M20).tong,
    ve: (D, s, b, v, o) => bang(D, s, chuanBang(b), chuc(D, s, b, v), o)
  };
  /* ===== hai vòng giống – khác ===== */
  K.venn = {
    rong: 1,
    cao: () => 4.5,
    ve(D, s, b, v, o = {}) {
      const T = D.T, w = v.w * 0.6, h = v.h - 0.3, y = v.y + 0.3, x2 = v.x + v.w - w, ov = v.x + w - x2;
      const c1 = D.soi(0), c2 = D.soi(1);
      D.oval(s, v.x, y, w, h, { fill: c1, tr: 84, line: c1, lw: 2.5, ten: "Vong" });
      D.oval(s, x2, y, w, h, { fill: c2, tr: 84, line: c2, lw: 2.5, ten: "Vong" });
      const md = (a) => arr(a).map((t) => "- " + txt(t)).join("\n");
      const dau = (t, x, c, ten) => { const pw = Math.min(4.2, D.rong(t, 22, { dam: true }) + 0.6); D.vien(s, t, x - pw / 2, v.y, pw, 0.56, { fill: c, c: "FFFFFF", pt: 22, ten, dau: 1 }); };
      dau(txt(b.left) || "A", v.x + (w - ov) / 2 + 0.2, c1, "Ten");
      dau(txt(b.right) || "B", x2 + ov + (w - ov) / 2 - 0.2, c2, "Ten");
      D.chu(s, md(b.leftItems), v.x + 0.75, y + 0.85, w - ov - 0.95, h - 1.6, { max: 24, min: M20, va: "m", ps: 5, ten: "Rieng_A" });
      D.chu(s, md(b.rightItems), x2 + ov + 0.2, y + 0.85, w - ov - 0.95, h - 1.6, { max: 24, min: M20, va: "m", ps: 5, ten: `A${D.bam(s)}_rieng` });
      const r = `A${D.bam(s)}_chung`;
      D.hop(s, txt(b.bothLabel) || "Giống nhau", x2 + 0.12, y + h * 0.17, ov - 0.24, 0.56, { max: 22, min: M20, dam: true, al: "c", fill: T.GOLD, line: null, c: T.DARK, le: 0.04, ten: r });
      D.chu(s, md(b.both), x2 + 0.16, y + h * 0.17 + 0.64, ov - 0.3, h * 0.66 - 0.7, { max: 23, min: M20, va: "t", ps: 4, ten: r });
      return v.y + v.h;
    }
  };
  /* ===== tháp ===== */
  K.pyramid = {
    rong: 1,
    cao: (D, b) => cChuc(b) + Math.max(3.4, arr(b.items).length * 0.84),
    ve(D, s, b, v0, o = {}) {
      const v = chuc(D, s, b, v0), it = arr(b.items).slice(0, 7), n = it.length, W1 = Math.min(5.2, v.w * 0.44), g = 0.08, hh = (v.h - g * (n - 1)) / n, cx = v.x + W1 / 2;
      it.forEach((x, i) => {
        const r = bac(D, s, i, o), y0 = v.y + i * (hh + g), y1 = y0 + hh, half = (y) => ((y - v.y) / v.h) * (W1 / 2) * 0.86 + (W1 / 2) * 0.14, c = D.soi(i);
        D.net(s, [[cx - half(y0), y0], [cx + half(y0), y0], [cx + half(y1), y1], [cx - half(y1), y1]], { fill: c, line: null, kin: 1, ten: r + "tang" });
        D.chu(s, String(i + 1), cx - 0.4, y0, 0.8, hh, { f: "H", dam: true, pt: 24, al: "c", va: "m", c: "FFFFFF", ten: r + "tang", dau: 1 });
        const X = v.x + W1 + 0.5, m = (y0 + y1) / 2;
        D.duong(s, cx + half(m), m, X, m, { c, lw: 2, ten: r + "tang" });
        D.hop(s, `**${txt(x)}**${x.desc ? (hh > 0.95 ? "\n" : ": ") + txt(x.desc) : ""}`, X, y0 + 0.02, v.x + v.w - X, hh - 0.04, { max: 24, min: M20, line: c, lw: 1.5, bong: true, ten: r + "tang", nhan: D.T.DARK });
      });
      return v.y + v.h;
    }
  };
  /* ===== số liệu nổi bật ===== */
  K.stats = {
    cao: (D, b, w) => cChuc(b) + (w < 7 && arr(b.items).length > 2 ? arr(b.items).length * 1.05 : 1.9),
    ve(D, s, b, v0, o = {}) {
      const v = chuc(D, s, b, v0), it = arr(b.items).slice(0, 6), T = D.T, n = it.length;
      if (v.w < 7 && n > 2) {
        const g = 0.16, h = Math.min(1.5, (v.h - g * (n - 1)) / n), nw = v.w * 0.42;
        it.forEach((x, i) => {
          const r = bac(D, s, i, o), y = v.y + i * (h + g);
          D.the(s, v.x, y, v.w, h, { ten: r + "so" });
          D.chu(s, txt(x.value), v.x + 0.15, y, nw - 0.15, h, { f: "H", dam: true, max: 40, min: 24, al: "c", va: "m", c: D.soi(i), ten: r + "so", dong: 1 });
          D.chu(s, txt(x), v.x + nw + 0.1, y, v.w - nw - 0.25, h, { max: 23, min: M20, va: "m", ten: r + "so" });
        });
        return v.y + n * h + (n - 1) * g;
      }
      const h1 = n > 4 ? 2 : 1, m = Math.ceil(n / h1), g = 0.3, cw = (v.w - g * (m - 1)) / m, h = Math.min(3.3, (v.h - g * (h1 - 1)) / h1);
      const pv = Math.min(...it.map((x) => D.vua(txt(x.value), cw - 0.3, h * 0.55, { f: "H", dam: true, max: 72, min: 28, dong: 1 })));
      const y0 = v.y + Math.max(0, (v.h - h * h1 - g * (h1 - 1)) * 0.4);
      it.forEach((x, i) => {
        const r = bac(D, s, i, o), X = v.x + (i % m) * (cw + g), Y = y0 + Math.floor(i / m) * (h + g), cuoi = i === n - 1;
        D.rrect(s, X, Y, cw, h, { fill: cuoi ? T.DARK : T.CARD, line: cuoi ? T.GOLD : T.LINE, lw: cuoi ? 2 : 1.25, bong: true, ten: r + "so" });
        D.rect(s, X + 0.35, Y + h * 0.6, cw - 0.7, 0.04, { fill: cuoi ? T.GOLD : D.soi(i), ten: r + "so" });
        D.chu(s, txt(x.value), X + 0.1, Y + 0.1, cw - 0.2, h * 0.5, { f: "H", dam: true, pt: pv, al: "c", va: "m", c: cuoi ? T.GOLDD || T.GOLD : D.soi(i), ten: r + "so", dau: 1 });
        D.chu(s, txt(x), X + 0.15, Y + h * 0.63, cw - 0.3, h * 0.34, { max: 24, min: M20, al: "c", va: "m", c: cuoi ? "FFFFFF" : T.INK, ten: r + "so" });
      });
      return y0 + h * h1 + g * (h1 - 1);
    }
  };
  /* ===== tư liệu ===== */
  K.quote = { tam: 1, cao: (D, b, w) => caoTam(D, b.text, w), ve: (D, s, b, v) => tam(D, s, b.text, b.source || b.nguon, v) };
  const dsNghia = (b) => arr(b.giaiNghia).map((x) => (Array.isArray(x) ? { h: txt(x[0]), t: txt(x[1]) } : { h: txt(x.tu || x.term), t: txt(x.nghia || x.def) })).filter((x) => x.h);
  // Trích dẫn, giải nghĩa, hỏi đáp: thử vài cách chia cột, chọn cách vừa trang nhất; giải nghĩa có thể nằm dưới khung trích
  function boTuLieu(D, b, w, h) {
    const hd = dsHoi(b), md = dsNghia(b).map((x) => `**${x.h}**: ${x.t}`).join("\n"), cN = (w1) => (md ? D.cao(md, w1 - 0.36, M20) + 0.34 : 0);
    let tot = null;
    (md && hd.length ? [0, 1] : [0]).forEach((duoi) => [0.54, 0.5, 0.46, 0.42, 0.6].forEach((r) => {
      const w1 = w * r, w2 = w - w1 - 0.4, hn = cN(duoi ? w1 : w2), trai = caoTam(D, b.text, w1) + (duoi ? hn + 0.18 : 0), phai = (duoi || !hn ? 0 : hn + 0.18) + (hd.length ? caoHoi(D, hd, w2) : 0);
      const x = { w1, w2, hn, duoi, md, hd, cao: Math.max(trai, phai), du: Math.max(0, trai - h) + Math.max(0, phai - h) }, diem = x.du * 10 + duoi * 0.3 + Math.abs(r - 0.54);
      if (!tot || diem < tot.diem - 1e-9) tot = Object.assign(x, { diem });
    }));
    return tot;
  }
  K.tulieu = {
    tam: 1,
    cao: (D, b, w) => (w > 9.5 ? boTuLieu(D, b, w, 5.2).cao : caoTam(D, b.text, w) + (dsHoi(b).length ? caoHoi(D, dsHoi(b), w) + 0.2 : 0)),
    ve(D, s, b, v) {
      const hd = dsHoi(b), gn = dsNghia(b), nguon = [b.tacgia, b.nguon].filter(Boolean).join(", ");
      if (!hd.length && !gn.length) return tam(D, s, b.text, nguon, v);
      if (v.w <= 9.5) { const h1 = v.h - (hd.length ? caoHoi(D, hd, v.w) + 0.2 : 0); tam(D, s, b.text, b.nguon, { x: v.x, y: v.y, w: v.w, h: h1 }); hoiDap(D, s, hd, { x: v.x, y: v.y + h1 + 0.2, w: v.w, h: v.h - h1 - 0.2 }); return v.y + v.h; }
      const c = boTuLieu(D, b, v.w, v.h), x2 = v.x + c.w1 + 0.4, hT = v.h - (c.duoi ? c.hn + 0.18 : 0);
      tam(D, s, b.text, nguon, { x: v.x, y: v.y, w: c.w1, h: hT });
      if (c.hn) D.hop(s, c.md, c.duoi ? v.x : x2, c.duoi ? v.y + hT + 0.18 : v.y, c.duoi ? c.w1 : c.w2, c.hn, { max: 22, min: M20, fill: D.T.SOFT, line: D.T.GOLD, nhan: D.T.CAM, ps: 3, ten: "Giai_nghia" });
      const y = v.y + (c.hn && !c.duoi ? c.hn + 0.18 : 0);
      if (hd.length) hoiDap(D, s, hd, { x: x2, y, w: c.w2, h: v.y + v.h - y });
      return v.y + v.h;
    }
  };
  /* ===== ảnh ===== */
  const capAnh = (b) => { const c = L360.shortCap ? L360.shortCap(txt(b.caption || b.title)) : txt(b.caption); return PX.thuan(c); };
  const LA_BANDO = /lược đồ|bản đồ|sơ đồ|biểu đồ|\bmap\b|diagram|chart|đồ thị|atlat/i;
  K.image = K.map = {
    nhin: 1,
    cao: () => 2.8,
    co: (D, b) => !!D.anhGoc[b.src],
    ve(D, s, b, v) {
      const c = capAnh(b), hc = c ? 0.36 : 0;
      const r = D.anh(s, b.src, v.x + 0.05, v.y + 0.05, v.w - 0.1, v.h - hc - 0.1, { alt: txt(b.alt || b.caption), giu: b.kind === "map" || LA_BANDO.test(`${b.caption || ""} ${b.alt || ""} ${b.src || ""}`), ten: "Anh" });
      if (!r) return v.y;
      if (c) D.capChu(s, c, r.x, r.y + r.h + 0.07, Math.max(r.w, 3), { al: "l" });
      return r.y + r.h + hc;
    }
  };
  K.gallery = {
    nhin: 1,
    rong: 1,
    cao: () => 3,
    co: (D, b) => arr(b.images).some((im) => D.anhGoc[im.src]),
    ve(D, s, b, v0, o = {}) {
      const v = chuc(D, s, b, v0), im = arr(b.images).filter((x) => D.anhGoc[x.src]).slice(0, 6), n = im.length, g = 0.35;
      const hg = v.w < 7 ? Math.min(n, 2) : n > 3 ? 2 : 1, m = Math.ceil(n / hg), w = (v.w - g * (m - 1)) / m, h = (v.h - 0.15 * (hg - 1)) / hg;
      im.forEach((x, i) => {
        const r = bac(D, s, i, o), X = v.x + (i % m) * (w + g), Y = v.y + Math.floor(i / m) * (h + 0.15), c = capAnh(x);
        const k = D.anh(s, x.src, X + 0.05, Y + 0.05, w - 0.1, h - (c ? 0.44 : 0.12), { alt: txt(x.alt || x.caption), giu: LA_BANDO.test(`${x.caption || ""} ${x.src}`), ten: r + "anh" });
        if (c && k) D.chu(s, c, X, k.y + k.h + 0.06, w, 0.34, { cap: true, max: 16, min: 13, al: "c", va: "m", c: D.T.INK, ten: "Chu_thich" });
      });
      return v.y + v.h;
    }
  };
  /* ===== biểu đồ gốc ===== */
  K.chart = {
    nhin: 1,
    cao: () => 3.9,
    co: () => true,
    ve(D, s, b, v) {
      const c = L360.blocks.CHART(b), T = D.T, tenc = c.title && !b._boTen ? c.title + (c.unit ? ` (${c.unit})` : "") : c.unit ? `Đơn vị: ${c.unit}` : "";
      D.the(s, v.x, v.y, v.w, v.h, { ten: "Khung" });
      const hT = tenc ? Math.min(0.86, D.cao(tenc, v.w - 0.4, M20, { dam: true }) + 0.1) : 0;
      if (tenc) D.chu(s, tenc, v.x + 0.2, v.y + 0.08, v.w - 0.4, hT, { max: 22, min: c.title ? 20 : 16, cap: !c.title, dau: 1, dam: true, al: "c", va: "m", c: T.DARK, ten: "Ten_bieu_do" });
      const m = c.series.length, y = v.y + (tenc ? hT + 0.1 : 0.1), hc = c.source ? 0.32 : 0, pie = c.type === "pie";
      const op = { x: v.x + 0.1, y, w: v.w - 0.2, h: v.h - (y - v.y) - 0.1 - hc, chartColors: T.SERIES.slice(0, pie ? 6 : Math.max(1, m)), showLegend: m > 1 || pie, legendPos: pie ? "r" : "b", legendFontSize: 18, legendFontFace: D.BODY, legendColor: T.INK, catAxisLabelFontSize: 17, valAxisLabelFontSize: 15, catAxisLabelFontFace: D.BODY, valAxisLabelFontFace: D.BODY, catAxisLabelColor: T.INK, valAxisLabelColor: T.MUTED, valGridLine: { color: T.LINE, size: 0.75 }, catGridLine: { style: "none" }, showTitle: false, altText: c.title || "Biểu đồ", objectName: `BieuDo_${++D.uid}`, dataLabelFontFace: D.BODY };
      if (pie) Object.assign(op, { showPercent: true, showValue: false, dataLabelColor: "FFFFFF", dataLabelFontSize: 20, dataLabelFontBold: true, dataBorder: { pt: 2, color: "FFFFFF" } });
      else if (m === 1 ? c.labels.length <= 9 : m === 2 && c.labels.length <= (c.type === "bar" ? 6 : 4)) Object.assign(op, { showValue: true, dataLabelFontSize: 17, dataLabelFontBold: true, dataLabelColor: T.INK, dataLabelPosition: c.type === "line" ? "t" : "outEnd", dataLabelFormatCode: "#,##0.##" });
      if (c.type === "bar") Object.assign(op, { barGapWidthPct: m > 1 ? 55 : 70, barDir: "col" });
      if (c.type === "line") Object.assign(op, { lineSize: 3.5, lineDataSymbolSize: 9 });
      s.addChart(D.pptx.ChartType[c.type], c.series.map((x) => ({ name: x.name || c.title || "Số liệu", labels: c.labels, values: x.values })), op);
      if (c.source) D.capChu(s, "Nguồn: " + c.source, v.x + 0.2, v.y + v.h - 0.36, v.w - 0.4);
      return v.y + v.h;
    }
  };
  /* ===== công thức ===== */
  const texTho = (t) => String(t || "").replace(/^\$+|\$+$/g, "");
  K.formula = {
    cao: (D, b, w) => cChuc(b) + (w > 9 && arr(b.items).length ? Math.max(1.3 * Math.max(1, arr(b.tex || b.text).length), tong(caoHang(D, arr(b.items).map((x) => `**${txt(x.k || x.term || x.label)}**: ${txt(x.v || x.def || x.desc)}`), w * 0.44 - 0.35, M20, false)) + 0.15 * (arr(b.items).length - 1)) : 1.3 * Math.max(1, arr(b.tex || b.text).length) + (arr(b.items).length ? D.cao(arr(b.items).map((x) => `${txt(x.k || x.term || x.label)}: ${txt(x.v || x.def || x.desc)}`).join("\n"), w - 0.4, M20) + 0.4 : 0)) + (b.note ? 0.8 : 0),
    ve(D, s, b, v0, o = {}) {
      const v = chuc(D, s, b, v0), ct = arr(b.tex || b.text), kh = arr(b.items), T = D.T, rongV = v.w > 9 && kh.length;
      const w1 = rongV ? v.w * 0.56 : v.w, hn = b.note ? Math.min(1.1, D.cao(b.note, v.w - 0.4, 22) + 0.3) : 0, H1 = v.h - (hn ? hn + 0.18 : 0), hk = !rongV && kh.length ? Math.min(H1 * 0.55, D.cao(kh.map((x) => `${txt(x.k || x.term || x.label)}: ${txt(x.v || x.def || x.desc)}`).join("\n"), v.w - 0.4, 22) + 0.25) : 0, h1 = Math.min(ct.length > 1 ? 1.9 : 2.7, (H1 - (hk ? hk + 0.18 : 0) - 0.16 * (ct.length - 1)) / Math.max(1, ct.length));
      ct.forEach((t, i) => {
        const r = bac(D, s, i, o), y = v.y + i * (h1 + 0.16);
        D.rrect(s, v.x, y, w1, h1, { fill: i ? T.CARD : T.DARK, line: i ? T.LINE : T.GOLD, lw: i ? 1.25 : 2, bong: true, ten: r + "ct" });
        D.toan(s, texTho(t), v.x + 0.2, y + 0.06, w1 - 0.4, h1 - 0.12, { max: 44, c: i ? T.DARK : "FFFFFF", ten: r + "ct" });
      });
      if (kh.length) {
        const X = rongV ? v.x + w1 + 0.35 : v.x, W1 = rongV ? v.w - w1 - 0.35 : v.w, Y = rongV ? v.y : v.y + ct.length * (h1 + 0.16) + 0.02;
        const md = kh.map((x) => `**${txt(x.k || x.term || x.label)}**: ${txt(x.v || x.def || x.desc)}`);
        if (rongV) hang(D, s, md, { x: X, y: Y, w: W1, h: H1 }, { so: false, bam: false, max: 24 });
        else D.hop(s, md.join("\n"), X, Y, W1, hk, { max: 22, min: M20, nhan: T.CAM });
      }
      if (hn) D.hop(s, b.note, v.x, Math.min(v.y + v.h - hn, v.y + Math.max(rongV ? H1 : 0, ct.length * (h1 + 0.16) + (hk ? hk + 0.18 : 0)) + 0.04), v.w, hn, { max: 24, min: M20, fill: T.SOFT, line: T.GOLD, al: "c", ten: `A${D.bam(s)}_luuy`, nhan: T.MAIN });
      return v.y + v.h;
    }
  };
  /* ===== lời giải từng bước ===== */
  K.steps = {
    cao: (D, b, w) => cChuc(b) + (b.de ? D.cao(b.de, w - 1.75, M20) + 0.44 : 0) + tong(caoHang(D, arr(b.items).map(txt), w, M20)) + 0.13 * arr(b.items).length + (b.kq ? Math.max(0.7, D.cao(b.kq, w - 2.1, M20, { dam: true }) + 0.28) + 0.16 : 0),
    ve(D, s, b, v0, o = {}) {
      const v = chuc(D, s, b, v0), T = D.T, it = arr(b.items).map(txt);
      let y = v.y;
      if (b.de) {
        const chat = K.steps.cao(D, b, v0.w) > v0.h - 0.5, h = D.cao(b.de, v.w - 1.75, chat ? M20 : 22) + (chat ? 0.26 : 0.34);
        D.hop(s, b.de, v.x, y, v.w, h, { max: chat ? M20 : 23, min: M20, fill: T.SOFT, line: T.GOLD, le: [0.06, 0.18, 0.06, 1.5], ten: "De" });
        D.hop(s, "Đề bài", v.x, y, 1.32, h, { pt: 22, f: "H", dam: true, al: "c", c: "FFFFFF", fill: T.CAM, line: null, le: 0, ten: "De" });
        y += h + 0.18;
      }
      const hk = b.kq ? Math.max(0.7, D.cao(b.kq, v.w - 2.1, K.steps.cao(D, b, v0.w) > v0.h - 0.5 ? M20 : 24, { dam: true }) + 0.28) : 0;
      const y1 = hang(D, s, it, { x: v.x, y, w: v.w, h: v.y + v.h - y - (hk ? hk + 0.16 : 0) }, Object.assign({ g: 0.13, tuDau: 1 }, o));
      if (hk) {
        const r = `A${D.bam(s)}_kq`, Y = Math.max(y1 + 0.16, Math.min(v.y + v.h - hk, y1 + 0.4));
        D.hop(s, b.kq, v.x, Y, v.w, hk, { max: 26, min: M20, dam: true, c: "FFFFFF", fill: T.DARK, line: T.GOLD, lw: 1.5, le: [0.06, 0.2, 0.06, 1.75], toi: 1, nhan: T.GOLDD, ten: r });
        D.chu(s, "Kết quả", v.x + 0.15, Y, 1.5, hk, { f: "H", dam: true, pt: 24, c: T.GOLDD || T.GOLD, va: "m", ten: r, dau: 1 });
      }
      return v.y + v.h;
    }
  };
  /* ===== thí nghiệm ===== */
  K.experiment = {
    rong: 1,
    cao(D, b, w) {
      const l = w * 0.34, r = w - l - 0.35;
      return cChuc(b) + Math.max(3.2, (arr(b.tools).length ? D.cao(arr(b.tools).map((t) => "- " + txt(t)).join("\n"), l - 0.4, M20) + 0.8 : 0) + (b.safety ? D.cao(b.safety, l - 0.4, M20) + 0.85 : 0), tong(caoHang(D, arr(b.steps).map(txt), r, M20)) + 0.14 * arr(b.steps).length) + (b.observe ? 0.95 : 0);
    },
    ve(D, s, b, v0, o = {}) {
      const v = chuc(D, s, b, v0), T = D.T, hO = b.observe ? Math.max(0.8, D.cao(b.observe, v.w - 0.6, 22, { f: "H", dam: true }) + 0.46) : 0, canT = (z) => (arr(b.tools).length ? D.cao(arr(b.tools).map((t) => "- " + txt(t)).join("\n"), z - 0.34, M20, { ps: 3 }) + 0.68 : 0) + (b.safety ? D.cao(b.safety, z - 0.35, M20) + 0.84 : 0), l = v.w * ([0.34, 0.4, 0.46, 0.5].find((k) => canT(v.w * k) <= v.h - hO) || 0.5), r = v.w - l - 0.35, ho = b.observe ? Math.max(0.8, D.cao(b.observe, v.w - 0.6, 22, { f: "H", dam: true }) + 0.28) : 0, H1 = v.h - (ho ? ho + 0.18 : 0);
      const dc = arr(b.tools).map((t) => "- " + txt(t)).join("\n"), cs = b.safety ? D.cao(b.safety, l - 0.4, M20) + 0.8 : 0, h1 = H1 - (cs ? cs + 0.16 : 0);
      if (dc) {
        D.hop(s, dc, v.x, v.y + 0.4, l, h1 - 0.4, { max: 23, min: M20, va: "t", le: [0.28, 0.12, 0.08, 0.2], bong: true, ten: "Dung_cu", ps: 3 });
        D.hop(s, "Dụng cụ, hoá chất", v.x, v.y, l, 0.56, { pt: 22, f: "H", dam: true, al: "c", c: "FFFFFF", fill: T.CAM, line: null, le: 0, ten: "Dung_cu" });
      }
      if (cs) {
        const Y = v.y + h1 + 0.16;
        D.hop(s, b.safety, v.x, Y, l, cs, { max: 22, min: M20, le: [0.56, 0.15, 0.06, 0.18], fill: T.SOFT, line: T.MAIN, lw: 2, va: "t", ten: "An_toan" });
        D.ic(s, "khien", v.x + 0.16, Y + 0.12, 0.38, "m");
        D.chu(s, "An toàn", v.x + 0.62, Y + 0.1, l - 0.8, 0.42, { f: "H", dam: true, pt: 22, c: T.MAIN, va: "m", ten: "An_toan" });
      }
      hang(D, s, arr(b.steps).map(txt), { x: v.x + l + 0.35, y: v.y, w: r, h: H1 }, Object.assign({ g: 0.14 }, o));
      if (ho) D.dai(s, b.observe, v.x, v.y + v.h - ho, v.w, ho, { ten: `A${D.bam(s)}_quansat`, max: 24 });
      return v.y + v.h;
    }
  };
  /* ===== ngữ liệu đọc ===== */
  K.passage = {
    rong: 1,
    cao: (D, b, w) => cChuc(b) + (w > 9.5 && String(b.text).length > 620 ? D.cao(b.text, w / 2 - 0.6, M20, { f: "H", ps: 6 }) / 2 + 0.55 : D.cao(b.text, w - 0.8, M20, { f: "H", ps: 6 }) + 0.5) + (b.source ? 0.35 : 0),
    ve(D, s, b, v0) {
      const v = chuc(D, s, b, v0), T = D.T, t = gachDau(b.text), hai = v.w > 9.5 && t.join("").length > 620, hn = b.source ? 0.36 : 0;
      D.the(s, v.x, v.y, v.w, v.h, { ten: "Trang_giay" });
      D.rect(s, v.x, v.y, 0.12, v.h, { fill: T.GOLD, ten: "Trang_giay" });
      if (hai) {
        // chia hai cột theo câu cho cân
        const cau = t.join("\n").split(/(?<=[.!?…”])\s+|(?=\n)/), g = t.join("").length / 2;
        let a = "", i = 0;
        while (i < cau.length && a.length + cau[i].length / 2 < g) a += (a && cau[i][0] !== "\n" ? " " : "") + cau[i++];
        const c = [a.trim(), cau.slice(i).join(" ").replace(/ \n/g, "\n").trim()], w = (v.w - 1.1) / 2;
        const pt = Math.min(...c.map((x) => D.vua(x, w, v.h - 0.4 - hn, { f: "H", max: 25, min: M20, ps: 6 })));
        c.forEach((x, j) => D.chu(s, x, v.x + 0.4 + j * (w + 0.35), v.y + 0.2, w, v.h - 0.4 - hn, { f: "H", pt, ps: 6, ten: "Ngu_lieu", nhan: T.MAIN }));
        D.duong(s, v.x + 0.4 + w + 0.17, v.y + 0.3, v.x + 0.4 + w + 0.17, v.y + v.h - 0.3 - hn, { c: T.LINE, ten: "Trang_giay" });
      } else D.chu(s, t.join("\n"), v.x + 0.4, v.y + 0.2, v.w - 0.75, v.h - 0.4 - hn, { f: "H", max: 28, min: M20, ps: 7, va: "m", ten: "Ngu_lieu", nhan: T.MAIN });
      if (b.source) D.capChu(s, txt(b.source), v.x + 0.4, v.y + v.h - 0.42, v.w - 0.75, { al: "r" });
      return v.y + v.h;
    }
  };
  /* ===== hội thoại ===== */
  K.dialogue = {
    rong: 1,
    cao: (D, b, w) => cChuc(b) + tong(arr(b.lines).map((l) => Math.max(0.66, D.cao(txt(l.text), w * 0.72 - 0.4, M20) + 0.24))) + 0.12 * (arr(b.lines).length - 1),
    ve(D, s, b, v0, o = {}) {
      const v = chuc(D, s, b, v0), L = arr(b.lines), who = [...new Set(L.map((l) => txt(l.who)))], bw = v.w * 0.72, T = D.T;
      let pt = 24, hs;
      const can = (p) => L.map((l) => Math.max(0.66, D.cao(txt(l.text), bw - 0.4, p) + 0.24));
      for (hs = can(pt); pt > M20 && tong(hs) + 0.12 * (L.length - 1) > v.h; ) hs = can(--pt);
      const g = Math.min(0.28, 0.12 + Math.max(0, v.h - tong(hs) - 0.12 * (L.length - 1)) / L.length);
      let y = v.y;
      L.forEach((l, i) => {
        const k = who.indexOf(txt(l.who)), ph = k % 2, c = D.soi(k), r = bac(D, s, i, o), ten = txt(l.who) || String.fromCharCode(65 + k), nw = Math.min(v.w * 0.24, Math.max(0.8, D.rong(ten, M20, { dam: true }) + 0.35));
        const xb = ph ? v.x + v.w - nw - 0.12 - bw : v.x + nw + 0.12;
        D.hop(s, txt(l.text), xb, y, bw, hs[i], { pt, fill: ph ? T.SOFT : T.CARD, line: c, lw: 1.5, r: 0.2, ten: r + "loi", bong: true, nhan: T.MAIN });
        D.hop(s, ten, ph ? v.x + v.w - nw : v.x, y + (hs[i] - 0.52) / 2, nw, 0.52, { pt: M20, dam: true, al: "c", c: "FFFFFF", fill: c, line: null, r: 0.26, le: 0.03, ten: r + "loi", dau: 1 });
        y += hs[i] + g;
      });
      return y - g;
    }
  };
  /* ===== từ vựng: bấm từ để hiện nghĩa ===== */
  K.vocab = {
    rong: 1,
    cao(D, b, w) {
      const n = arr(b.items).length, m = w < 7 ? 1 : n > 4 ? 3 : 2, cw = (w - 0.25 * (m - 1)) / m;
      const h = Math.max(...arr(b.items).map((x) => 0.62 + (x.ipa || x.pos ? 0.36 : 0) + D.cao(txt(x.mean || x.def), cw - 0.4, M20) + (x.ex ? D.cao(txt(x.ex), cw - 0.4, M20) : 0) + 0.2));
      return cChuc(b) + Math.ceil(n / m) * (h + 0.2) - 0.2;
    },
    ve(D, s, b, v0) {
      const v = chuc(D, s, b, v0), it = arr(b.items), n = it.length, m = v.w < 7 ? 1 : n > 4 ? 3 : 2, g = 0.25, cw = (v.w - g * (m - 1)) / m, hg = Math.ceil(n / m), h = Math.min(2.6, (v.h - 0.2 * (hg - 1)) / hg), T = D.T;
      it.forEach((x, i) => {
        const X = v.x + (i % m) * (cw + g), Y = v.y + Math.floor(i / m) * (h + 0.2), c = D.soi(i), t = D.nutMoi(s), phu = [x.ipa, x.pos ? `(${x.pos})` : ""].filter(Boolean).join("  "), hd = phu ? 1.0 : 0.62;
        D.the(s, X, Y, cw, h, { line: c, lw: 1.5, ten: "The_tu" });
        const ds = PX.nghia(txt(x.word || x.term)).concat(phu ? [{ o: false, r: [{ t: phu, pt: M20, f: D.BODY }] }] : []);
        D.hop(s, ds, X, Y, cw, hd, { f: "H", dam: true, pt: D.vua(txt(x.word || x.term), cw - 0.3, 0.5, { f: "H", dam: true, max: 26, min: M20, dong: 1 }), al: "c", c: "FFFFFF", fill: c, line: null, le: 0.03, ten: `T${t}_btn_tu`, dau: 1 });
        D.chu(s, `**${txt(x.mean || x.def)}**${x.ex ? "\n*" + txt(x.ex).replace(/\*/g, "") + "*" : ""}`, X + 0.18, Y + hd + 0.05, cw - 0.36, h - hd - 0.1, { max: 24, min: M20, va: "m", al: "c", ten: `A${D.bam(s)}+T${t}_fx_nghia` });
      });
      return v.y + hg * h + 0.2 * (hg - 1);
    }
  };
  /* ===== mã lệnh ===== */
  K.code = {
    rong: 1,
    cao: (D, b) => cChuc(b) + 0.4 + gachDau0(b.text).length * 0.345 + (b.out ? 0.6 + gachDau0(b.out).length * 0.345 : 0),
    ve(D, s, b, v0) {
      const v = chuc(D, s, b, v0), T = D.T, L = gachDau0(b.text), out = b.out ? gachDau0(b.out) : [], ngang = out.length && v.w > 9.5, w1 = ngang ? v.w * 0.62 : v.w;
      const dai = Math.max(8, ...L.map((l) => l.length)), hc = ngang || !out.length ? v.h : v.h - 0.6 - out.length * 0.36;
      const pt = Math.max(18, Math.min(26, Math.floor(((w1 - 0.95) * 72) / (dai * 0.55)), Math.floor(((hc - 0.4) * 72) / (L.length * 1.22))));
      const ma = (t, x, y, w, h, op) => s.addText(t, Object.assign({ x, y, w, h, fontFace: "Consolas", fontSize: pt, color: "F3F6FF", align: "left", valign: "middle", margin: 0, isTextBox: true, objectName: `Ma_${++D.uid}` }, op));
      const h = Math.min(hc, Math.max(2.4, (L.length * pt * 1.22) / 72 + 0.5));
      D.rrect(s, v.x, v.y, w1, h, { fill: D.mix(T.DARK, "0B1020", 0.55), line: T.GOLD, lw: 1.5, r: 0.12, bong: true, ten: "Khung_ma" });
      ma(L.map((l, i) => ({ text: String(i + 1), options: { breakLine: i < L.length - 1 } })), v.x + 0.12, v.y, 0.5, h, { color: "8FA3C8", align: "right" });
      ma(L.map((l, i) => ({ text: l || " ", options: { breakLine: i < L.length - 1 } })), v.x + 0.82, v.y, w1 - 0.95, h);
      if (out.length) {
        const t = `A${D.bam(s)}_`, X = ngang ? v.x + w1 + 0.35 : v.x, Y = ngang ? v.y : v.y + h + 0.16, W1 = ngang ? v.w - w1 - 0.35 : v.w, H1 = ngang ? h : Math.max(0.9, v.y + v.h - Y);
        D.rrect(s, X, Y, W1, H1, { fill: T.VANGN, line: T.GOLD, lw: 2, ten: t + "ra" });
        D.chu(s, "Kết quả", X + 0.2, Y + 0.08, W1 - 0.4, 0.42, { f: "H", dam: true, pt: 22, c: T.CAM, ten: t + "ra" });
        ma(out.map((l, i) => ({ text: l || " ", options: { breakLine: i < out.length - 1 } })), X + 0.25, Y + 0.52, W1 - 0.4, H1 - 0.62, { color: T.INK, valign: "top", objectName: `${t}ra_${++D.uid}` });
      }
      return v.y + v.h;
    }
  };
  const gachDau0 = (t) => String(t || "").replace(/\r/g, "").replace(/\t/g, "    ").replace(/\n+$/, "").split("\n");
  /* ===== kết luận, câu hỏi, ghi chú trong trang ===== */
  K.conclusion = {
    cao: (D, b, w) => D.cao(b.text, w - 1.35, M20) + 0.42,
    ve(D, s, b, v, o = {}) {
      const T = D.T, h = Math.min(v.h, Math.max(D.cao(b.text, w1(v), 24) + 0.42, o.day ? v.h : 0.9)), r = o.bam === false ? "" : `A${D.bam(s)}_`;
      D.hop(s, b.text, v.x, v.y, v.w, h, { max: 25, min: M20, fill: T.VANGN, line: T.GOLD, lw: 2, le: [0.08, 0.2, 0.08, 1.05], nhan: T.MAIN, ten: r + "chot", ps: 4 });
      D.huy(s, "den", v.x + 0.2, v.y + (h - 0.64) / 2, 0.64, { fill: T.CAM, ten: r + "chot" });
      return v.y + h;
    }
  };
  const w1 = (v) => v.w - 1.35;
  K.note = K.conclusion;
  K.question = {
    cao: (D, b, w) => D.cao(b.text, w - 0.6, M20, { f: "H", dam: true }) + 0.36 + (b.dap ? D.cao(b.dap, w - 0.4, M20) + 0.3 : 0),
    ve(D, s, b, v, o = {}) {
      const ds = gachDau(b.text).map((x) => x.replace(/^[-•*]\s+/, "").replace(/^\d+[.)]\s+/, ""));
      if (ds.length > 1 && v.h > 1.8) return hang(D, s, ds, v, Object.assign({ max: 26 }, o));
      const hd = b.dap ? D.cao(b.dap, v.w - 0.4, 22) + 0.34 : 0, h = Math.min(v.h - hd, Math.max(0.85, D.cao(b.text, v.w - 0.6, o.max || 26, { f: "H", dam: true }) + 0.36)), H1 = o.day ? v.h - hd : h;
      const t = b.dap ? D.nutMoi(s) : 0;
      D.dai(s, b.text, v.x, v.y, v.w, H1, { ten: t ? `T${t}_btn_hoi` : `A${D.bam(s)}_hoi`, max: o.max || 28, phuDinh: 1 });
      if (hd) D.hop(s, b.dap, v.x, v.y + H1 + 0.08, v.w, hd - 0.08, { max: 23, min: M20, line: D.T.GOLD, lw: 1.75, ten: `A${D.bam(s)}+T${t}_fx_dap`, al: "c", nhan: D.T.MAIN });
      return v.y + H1 + hd;
    }
  };
  /* ===== video ===== */
  K.video = {
    nhin: 1,
    cao: () => 3.2,
    co: () => true,
    ve(D, s, b, v) {
      const T = D.T, V = L360.videoSource ? L360.videoSource(b) : { url: b.url || b.src }, url = V.page || V.url || b.url || b.src || "", c = capAnh(b) || V.title || "Xem video";
      let w = Math.min(v.w, ((v.h - 0.75) * 16) / 9), h = (w * 9) / 16;
      const x = v.x + (v.w - w) / 2;
      if (V.poster && D.anhGoc[V.poster]) D.anh(s, V.poster, x, v.y + 0.05, w, h, { phu: 1, ten: "Video" });
      else { D.rrect(s, x, v.y + 0.05, w, h, { fill: T.DARK, line: T.GOLD, lw: 2, bong: true, ten: "Khung_video" }); }
      const d = Math.min(1.5, h * 0.4);
      D.chu(s, "►", x + w / 2 - d / 2, v.y + 0.05 + h / 2 - d / 2, d, d, { hinh: D.S.ellipse, fill: T.MAIN, line: "FFFFFF", lw: 3, al: "c", pt: Math.round(d * 30), c: "FFFFFF", le: 0, dau: 1, link: /^https?:/.test(url) ? url : undefined, ten: "Nut_phat" });
      D.chu(s, c, v.x, v.y + h + 0.16, v.w, 0.5, { max: 24, min: M20, dam: true, al: "c", va: "m", c: s._toi ? "FFFFFF" : T.DARK, link: /^https?:/.test(url) ? url : undefined, ten: "Ten_video" });
      return v.y + h + 0.7;
    }
  };
  /* ==================== Khối dựng từ dữ liệu ==================== */
  const KHh = () => L360.KhoiHinh;
  const CAO_HINH = { hatvimo: 3.3, sodolai: 3.4, cochet: 3.5, luudo: 4.3, latcat: 3.3 };
  ["hinhve", "dothi", "luocdo", "mach", "santap"].forEach((k) => {
    K[k] = {
      nhin: 1,
      cao: () => 4.2,
      co: () => true,
      ve(D, s, b, v0, o = {}) {
        const v = chuc(D, s, b, v0), ld = k === "luocdo", cap = txt(b.caption) || (ld && b.nen !== "so-do" ? "Lược đồ vẽ trên nền Natural Earth" : ""), hc = cap ? 0.34 : 0;
        if (!ld) D.the(s, v.x, v.y, v.w, v.h - hc, { ten: "Khung_hinh" });
        const g = ld ? 0.06 : 0.14, r = KHh().ppt(D, s, b, { x: v.x + g, y: v.y + g, w: v.w - 2 * g, h: v.h - hc - 2 * g }, Object.assign({ neoY: 0.5 }, o));
        if (cap) D.capChu(s, cap, ld ? r.x : v.x, ld ? r.y + r.h + 0.08 : v.y + v.h - 0.3, Math.max(4, ld ? r.w : v.w));
        return v.y + v.h;
      }
    };
  });
  ["hatvimo", "sodolai", "cochet", "luudo", "latcat", "tiettau", "khuongnhac"].forEach((k) => {
    const nhac = k === "tiettau" || k === "khuongnhac";
    K[k] = {
      rong: 1,
      cao: (D, b, w) => cChuc(b) + (nhac ? Math.min(4.6, Math.ceil(arr(b.o).length / Math.max(1, Math.floor((w - 1.4) / 2.6))) * 1.75 + 0.2) : CAO_HINH[k]),
      ve(D, s, b, v0, o = {}) {
        const v = chuc(D, s, b, v0), khung = k !== "cochet" && k !== "luudo", g = khung ? 0.22 : 0;
        if (khung) D.the(s, v.x, v.y, v.w, v.h, { ten: "Khung_hinh" });
        KHh().ppt(D, s, b, { x: v.x + g, y: v.y + g, w: v.w - 2 * g, h: v.h - 2 * g }, o);
        return v.y + v.h;
      }
    };
  });
  /* ===== hình có đường dẫn chú thích ===== */
  K.hinhchuthich = {
    nhin: 1,
    rong: 1,
    cao: () => 4.4,
    co: () => true,
    ve(D, s, b, v, o = {}) {
      const T = D.T, P = arr(b.diem).filter((d) => d && txt(d)), im = D.anhGoc[b.src], n = P.length;
      const md = (d) => `**${txt(d)}**${d.vaitro ? ": " + txt(d.vaitro) : ""}`;
      if (!im) return hang(D, s, P.map(md), v, o);
      const w1 = Math.min(v.w * 0.56, v.h * D.tiLe(b.src) + 0.2), r = D.anh(s, b.src, v.x + 0.05, v.y + 0.05, w1 - 0.1, v.h - 0.1, { giu: 1, neoX: 0, alt: txt(b.title || b.query), ten: "Hinh" });
      const X = v.x + w1 + 0.75, w2 = v.x + v.w - X, g = 0.12, xep = P.map((d, i) => ({ d, i, y: so(d.y) })).sort((a, c) => a.y - c.y);
      let pt = 23;
      const can = (p) => xep.map((x) => Math.max(0.6, D.cao(md(x.d), w2 - 0.95, p) + 0.2));
      while (pt > M20 && tong(can(pt)) + g * (n - 1) > v.h) pt--;
      const hs = can(pt), them = Math.max(0, Math.min(0.3, (v.h - tong(hs) - g * (n - 1)) / n));
      let y = v.y;
      xep.forEach((x, j) => {
        const h = hs[j] + them, px = r.x + (r.w * so(x.d.x)) / 100, py = r.y + (r.h * so(x.d.y)) / 100, c = D.soi(j), a = bac(D, s, j, o);
        D.duong(s, px, py, X, y + h / 2, { c, lw: 2.25, ten: "Dan" });
        D.oval(s, px - 0.07, py - 0.07, 0.14, 0.14, { fill: c, line: "FFFFFF", lw: 1.5, ten: "Dan" });
        D.hop(s, md(x.d), X + 0.25, y, w2 - 0.25, h, { pt, le: [0.03, 0.12, 0.03, 0.42], line: c, lw: 1.5, bong: true, ten: a + "ten", nhan: T.DARK });
        D.so(s, j + 1, X, y + (h - 0.52) / 2, 0.52, { fill: c, pt: 22, ten: "Dan" });
        y += h + g;
      });
      return v.y + v.h;
    }
  };
  const so = (x) => { const n = Number(String(x == null ? 0 : x).replace(",", ".")); return isFinite(n) ? n : 0; };
  /* ===== bảng số liệu: máy tính cột, che ô để học sinh điền ===== */
  function bangSo(b) {
    const cot = arr(b.cot).map((c) => (typeof c === "object" && c ? c : { ten: txt(c) })), D0 = arr(b.dong).map((r) => arr(r).slice());
    const num = (v) => (v == null || v === "" ? null : typeof v === "number" ? v : isFinite(Number(String(v).replace(/\s/g, "").replace(",", "."))) ? Number(String(v).replace(/\s/g, "").replace(",", ".")) : null);
    const vn = (v, le) => (v == null ? "" : typeof v === "number" ? String(le != null ? v.toFixed(le) : Math.round(v * 1e6) / 1e6).replace(".", ",").replace(/^-/, "−") : txt(v));
    const tinhO = {};
    cot.forEach((c, j) => {
      if (!c.tinh) return;
      D0.forEach((r, i) => {
        if (r[j] != null && r[j] !== "") return;
        let thieu = false;
        const bt = String(c.tinh).replace(/\[([^\]]+)\]/g, (m, t) => { const k = cot.findIndex((x) => txt(x).trim() === t.trim()), v = k >= 0 ? num(r[k]) : null; if (v == null) thieu = true; return `(${v})`; });
        const f = !thieu && L360.KhoiHinh && L360.KhoiHinh.bieuThuc(bt), v = f ? f(0) : NaN;
        if (isFinite(v)) (r[j] = Number(v.toFixed(c.le == null ? 4 : c.le))), (tinhO[i + "," + j] = 1);
      });
    });
    const rows = D0.map((r) => cot.map((c, j) => vn(r[j], typeof r[j] === "number" && c.le != null ? c.le : null)));
    if (b.trungbinh) rows.push(cot.map((c, j) => { if (!j) return "Trung bình"; const v = D0.map((r) => num(r[j])); return v.length && v.every((x) => x != null) ? vn(v.reduce((a, x) => a + x, 0) / v.length, c.le == null ? 3 : c.le) : ""; }));
    const cotChe = /^cot:\d+$/.test(String(b.che)) ? Number(String(b.che).slice(4)) : cot.findIndex((c) => c.che), che = Array.isArray(b.che) ? b.che.map((x) => [Number(x[0]), Number(x[1])]) : cotChe >= 0 ? rows.map((_, i) => [i, cotChe]) : Object.keys(tinhO).map((k) => k.split(",").map(Number));
    return { columns: cot.map((c) => txt(c) + (c.donvi ? ` (${c.donvi})` : "")), rows, che: che.length ? che : undefined, so: D0, cot };
  }
  K.bangsolieu = {
    rong: 1,
    cao: (D, b, w) => { const x = bangSo(b); return cChuc(b) + doBang(D, x, w, M20).tong + (arr(b.yeuCau).length ? D.cao(arr(b.yeuCau).join("\n"), w - 0.6, M20) + 0.5 : 0) + (b.nguon ? 0.32 : 0); },
    ve(D, s, b, v0, o = {}) {
      const v = chuc(D, s, b, v0), x = bangSo(b), yc = arr(b.yeuCau).map(txt), dap = arr(b.dap).map(txt), bd = b.bieudo && v.w > 9;
      const hy = yc.length ? D.cao(yc.join("\n"), v.w - 0.6, 22) + 0.36 : 0, hn = b.nguon ? 0.34 : 0, w1 = bd ? v.w * 0.52 : v.w;
      const day = bang(D, s, x, { x: v.x, y: v.y, w: w1, h: v.h - (hy ? hy + 0.18 : 0) - hn }, Object.assign({ bam: x.rows.length <= 6 }, o));
      if (b.nguon) D.capChu(s, `Nguồn: ${txt(b.nguon)}${b.nam ? ", " + b.nam : ""}`, v.x, day + 0.06, w1);
      if (bd) {
        const q = b.bieudo, cX = Number(q.x) || 0, cY = arr(q.y).map(Number);
        K.chart.ve(D, s, { type: { duong: "line", tron: "pie" }[q.loai] || "bar", labels: x.rows.slice(0, x.so.length).map((r) => r[cX]), series: cY.map((j) => ({ name: x.columns[j], values: x.so.map((r) => so(r[j])) })) }, { x: v.x + w1 + 0.3, y: v.y, w: v.w - w1 - 0.3, h: v.h - (hy ? hy + 0.18 : 0) });
      }
      if (hy) hoiDap(D, s, [{ q: yc.join("\n"), dap: "" }], { x: v.x, y: v.y + v.h - hy, w: v.w, h: hy });
      if (dap.length) D.hop(s, dap.join("; "), v.x, v.y + v.h - hy - 0.02, v.w, hy || 0.8, { max: 24, min: M20, fill: D.T.VANGN, line: D.T.GOLD, lw: 2, nhan: D.T.MAIN, ten: `A${D.bam(s)}_dap` });
      return v.y + v.h;
    }
  };
  /* ===== lời giải hai cột Lời giải – Căn cứ, nhiều cách, lỗi hay gặp ===== */
  const buocCua = (c) => arr(c.buoc).map((x) => (typeof x === "object" ? { lam: txt(x.lam || x.text), vi: txt(x.vi) } : { lam: txt(x), vi: "" }));
  const caoGiai = (D, c, w, p) => { const co = buocCua(c).some((x) => x.vi), w1 = co ? w * 0.6 : w; return buocCua(c).map((x) => Math.max(0.6, D.cao(x.lam, w1 - 0.95, p) + 0.2, co && x.vi ? D.cao(x.vi, w - w1 - 0.35, Math.max(M20, p - 2)) + 0.2 : 0)); };
  K.loigiai = {
    rong: 1,
    cao(D, b, w) {
      const w1 = b.hinh ? w - 4.9 : w, c = arr(b.cach)[0] || { buoc: [] };
      return cChuc(b) + D.cao(txt(b.de), w1 - 1.7, M20) + 0.42 + tong(caoGiai(D, c, w1, M20)) + 0.1 * buocCua(c).length + (c.kq ? 0.86 : 0);
    },
    ve(D, s, b, v0, o = {}) {
      const v = chuc(D, s, b, v0), T = D.T, c = arr(b.cach)[0] || { buoc: [] }, w = b.hinh ? v.w - 4.9 : v.w;
      if (b.hinh && K[b.hinh.kind]) K[b.hinh.kind].ve(D, s, Object.assign({}, b.hinh), { x: v.x + w + 0.35, y: v.y, w: 4.55, h: v.h }, { bam: false });
      let y = v.y;
      if (b.de) { const h = D.cao(txt(b.de), w - 1.72, 22) + 0.32; D.hop(s, txt(b.de), v.x, y, w, h, { max: 23, min: M20, fill: T.SOFT, line: T.GOLD, le: [0.05, 0.16, 0.05, 1.46], ten: "De" }); D.hop(s, "Đề bài", v.x, y, 1.3, h, { pt: 23, f: "H", dam: true, al: "c", c: "FFFFFF", fill: T.CAM, line: null, le: 0, ten: "De" }); y += h + 0.16; }
      const hk = c.kq ? 0.74 : 0, H1 = v.y + v.h - y - (hk ? hk + 0.12 : 0), B = buocCua(c), co = B.some((x) => x.vi), w1 = co ? w * 0.6 : w;
      let pt = 25, hs;
      for (hs = caoGiai(D, c, w, pt); pt > M20 && tong(hs) + 0.1 * (B.length - 1) > H1; ) hs = caoGiai(D, c, w, --pt);
      const them = Math.max(0, Math.min(0.35, (H1 - tong(hs) - 0.1 * (B.length - 1)) / Math.max(1, B.length)));
      B.forEach((x, i) => { const h = hs[i] + them, r = bac(D, s, i, Object.assign({ tuDau: 1 }, o)); D.hop(s, x.lam, v.x + 0.28, y, w1 - 0.28, h, { pt, le: [0.03, 0.12, 0.03, 0.46], bong: true, ten: r + "buoc", nhan: T.MAIN }); if (x.vi) D.hop(s, x.vi, v.x + w1 + 0.08, y, w - w1 - 0.08, h, { pt: Math.max(M20, pt - 2), nghieng: true, fill: T.SOFT, line: null, c: T.MUTED, ten: r + "cancu" }); D.so(s, i + 1, v.x, y + (h - 0.54) / 2, 0.54, { fill: D.soi(i), pt: 22, ten: r + "so" }); y += h + 0.1; });
      if (hk) { const r = `A${D.bam(s)}_kq`; D.hop(s, txt(c.kq), v.x, v.y + v.h - hk, w, hk, { max: 26, min: M20, dam: true, c: "FFFFFF", fill: T.DARK, line: T.GOLD, lw: 1.5, le: [0.04, 0.2, 0.04, 1.6], toi: 1, nhan: T.GOLDD, ten: r }); D.chu(s, "Kết quả", v.x + 0.15, v.y + v.h - hk, 1.4, hk, { f: "H", dam: true, pt: 24, c: T.GOLDD || T.GOLD, va: "m", ten: r, dau: 1 }); }
      return v.y + v.h;
    }
  };
  // Lỗi hay gặp: lời giải sai, bấm để khoanh dòng sai và hiện cách sửa
  K.sailam = {
    rong: 1,
    cao: (D, b, w) => arr(b.loiGiai).length * 0.75 + 1.9,
    ve(D, s, b, v) {
      const T = D.T, L = arr(b.loiGiai).map(txt), n = L.length, hd = Math.max(1.3, D.cao(`${txt(b.vi)}\n${txt(b.sua)}`, v.w - 1.4, 22) + 0.4), h = Math.min(1.1, (v.h - hd - 0.25 - 0.12 * (n - 1)) / n), a = D.bam(s);
      L.forEach((t, i) => { const y = v.y + i * (h + 0.12), sai = i === Number(b.dongSai), k = D.nutMoi(s); D.hop(s, t, v.x + 0.28, y, v.w - 0.28, h, { max: 26, min: M20, le: [0.03, 0.8, 0.03, 0.48], bong: true, ten: `T${k}_btn_dong` }); if (sai) { D.hop(s, t, v.x + 0.28, y, v.w - 0.28, h, { max: 26, min: M20, le: [0.03, 0.8, 0.03, 0.48], fill: T.VANGN, line: T.MAIN, lw: 4, ten: `A${a}+T${k}_fx_sai` }); D.chu(s, "Sai", v.x + v.w - 0.85, y, 0.75, h, { f: "H", dam: true, pt: 24, c: T.MAIN, al: "c", va: "m", ten: `A${a}+T${k}_fx_sai`, dau: 1 }); } else D.chu(s, "✓", v.x + v.w - 0.7, y, 0.5, h, { dam: true, pt: 26, c: T.OK, al: "c", va: "m", ten: `T${k}_fx_dung`, dau: 1 }); D.so(s, i + 1, v.x, y + (h - 0.56) / 2, 0.56, { fill: T.DARK, pt: 22, ten: "Cap_so" }); });
      D.hop(s, `**Vì sao sai?** ${txt(b.vi)}\n**Sửa lại:** ${txt(b.sua)}`, v.x, v.y + v.h - hd, v.w, hd, { max: 25, min: M20, fill: T.SOFT, line: T.GOLD, lw: 2, nhan: T.CAM, ps: 5, ten: `A${a}_sua` });
      return v.y + v.h;
    }
  };
  /* ===== đọc văn bản: thơ, văn, đánh dấu, hỏi – đáp ===== */
  K.docvan = {
    rong: 1,
    cao(D, b, w) { const c = arr(b.cot).length ? b.cot : [{ dong: b.dong }], hd = dsHoi(b), dd = arr(b.danhDau); const w1 = hd.length || dd.length ? w * 0.56 : w; return cChuc(b) + Math.max(...c.map((x) => D.cao(arr(x.dong).map(txt).join("\n"), (w1 - 0.5) / c.length - 0.3, M20, { f: "H", ps: 4 }) + (x.ten ? 0.5 : 0))) + 0.7; },
    ve(D, s, b, v0) {
      const v = chuc(D, s, b, v0), T = D.T, C = arr(b.cot).length ? b.cot : [{ dong: b.dong }], hd = dsHoi(b), dd = arr(b.danhDau).map((x) => ({ chu: txt(x.chu || x), giai: txt(x.giai), loai: x.loai })).filter((x) => x.chu), ben = hd.length || dd.length, w1 = ben ? v.w * 0.56 : v.w;
      D.the(s, v.x, v.y, w1, v.h, { ten: "Trang_giay" }); D.rect(s, v.x, v.y, 0.12, v.h, { fill: T.GOLD, ten: "Trang_giay" });
      const ng = [b.tacgia, b.nguon].map(txt).filter(Boolean).join(", "), hn = ng ? 0.42 : 0.1, cw = (w1 - 0.6 - 0.3 * (C.length - 1)) / C.length, coTen = C.some((x) => x.ten);
      // chữ được đánh dấu: gạch chân, đậm ngay trong văn bản
      const danh = (t) => { let r = t; dd.forEach((x) => { const i = r.toLowerCase().indexOf(x.chu.toLowerCase()); if (i >= 0 && !/\*\*/.test(r)) r = r.slice(0, i) + "**" + r.slice(i, i + x.chu.length) + "**" + r.slice(i + x.chu.length); }); return r; };
      const md = C.map((x) => arr(x.dong).map((t) => txt(t)).join("\n")), H1 = v.h - 0.35 - hn - (coTen ? 0.55 : 0), pt = Math.min(...md.map((t) => D.vua(t, cw, H1, { f: "H", max: 28, min: M20, ps: 5 })));
      C.forEach((x, i) => { const X = v.x + 0.36 + i * (cw + 0.3); if (x.ten) D.chu(s, txt(x.ten), X, v.y + 0.15, cw, 0.46, { f: "H", dam: true, pt: 23, c: T.CAM, ten: "Ten_cot" }); D.chu(s, md[i], X, v.y + 0.2 + (coTen ? 0.5 : 0), cw, H1, { f: "H", pt, ps: 5, va: coTen ? "t" : "m", ten: "Van_ban" }); });
      if (ng) D.capChu(s, ng, v.x + 0.36, v.y + v.h - 0.46, w1 - 0.6, { al: "r" });
      if (ben) {
        const X = v.x + w1 + 0.35, w2 = v.w - w1 - 0.35, hD = dd.length ? tong(dd.map((x) => D.cao(`**${x.chu}**: ${x.giai}`, w2 - 0.4, M20) + 0.24)) + 0.12 * dd.length : 0, hq = hd.length ? caoHoi(D, hd, w2) : 0, can = hD + hq, du = Math.max(0, v.h - can - (hD && hq ? 0.15 : 0));
        let y = v.y; dd.forEach((x, i) => { const h = D.cao(`**${x.chu}**: ${x.giai}`, w2 - 0.4, M20) + 0.24 + (du * (hD / (can || 1))) / dd.length; D.hop(s, `**${x.chu}**: ${x.giai}`, X, y, w2, h, { max: 24, min: M20, line: D.soi(i), lw: 2, bong: true, nhan: T.MAIN, ten: `A${D.bam(s)}_danhdau` }); y += h + 0.12; });
        if (hd.length) hoiDap(D, s, hd, { x: X, y: y + (dd.length ? 0.03 : 0), w: w2, h: v.y + v.h - y - 0.03 });
      }
      return v.y + v.h;
    }
  };
  /* ===== chạy từng bước đoạn mã ===== */
  K.chaytungbuoc = {
    rong: 1,
    cao: (D, b) => cChuc(b) + Math.max(3.6, gachDau0(b.text).length * 0.36 + 0.6, (arr(b.vet).length + 1) * 0.55),
    ve(D, s, b, v0, o = {}) {
      const v = chuc(D, s, b, v0), T = D.T, L = gachDau0(b.text), w1 = v.w * 0.5, w2 = v.w - w1 - 0.35, X = v.x + w1 + 0.35, hd = b.out || arr(b.thu).length ? 0.8 : 0, H1 = v.h;
      K.code.ve(D, s, { text: b.text }, { x: v.x, y: v.y, w: w1, h: H1 });
      const bien = arr(b.bien).map(txt), vet = arr(b.vet), rows = vet.map((r) => [String(r.dong), ...bien.map((_, i) => txt(arr(r.gt)[i]))]);
      const day = rows.length ? bang(D, s, { columns: ["Dòng", ...bien], rows }, { x: X, y: v.y, w: w2, h: H1 - (hd ? hd + 0.15 : 0) }, o) : v.y;
      if (hd) D.hop(s, [b.out && `**Kết quả:** ${txt(b.out).replace(/\n/g, "; ")}`, arr(b.thu).length && `**Thử:** ${arr(b.thu).map((t) => `${txt(t.vao)} → ${txt(t.ra)}`).join("; ")}`].filter(Boolean).join("\n"), X, Math.max(day + 0.15, v.y + v.h - Math.max(hd, 0.8)), w2, Math.max(hd, 0.8), { max: 24, min: M20, fill: T.VANGN, line: T.GOLD, lw: 2, nhan: T.CAM, ten: `A${D.bam(s)}_ra` });
      return v.y + v.h;
    }
  };
  /* ===== điều luật ===== */
  K.dieuluat = { tam: 1, cao: (D, b, w) => D.cao(txt(b.trich), w - 1.2, 22, { f: "H" }) + 1.7, ve(D, s, b, v) { const T = D.T; D.the(s, v.x, v.y, v.w, v.h, { line: T.DARK, lw: 2, ten: "Khung_luat" }); D.hop(s, [txt(b.vanBan), b.so && `số ${txt(b.so)}`, b.nam && !String(b.vanBan).includes(b.nam) && `năm ${txt(b.nam)}`].filter(Boolean).join(", "), v.x, v.y, v.w, 0.72, { f: "H", dam: true, max: 26, min: M20, al: "c", c: "FFFFFF", fill: T.DARK, line: null, le: 0.06, ten: "Ten_luat" }); D.huy(s, "can", v.x + 0.18, v.y + 0.36 - 0.28, 0.56); if (b.dieu) D.chu(s, txt(b.dieu), v.x + 0.5, v.y + 0.9, v.w - 1, 0.5, { f: "H", dam: true, pt: 25, c: T.MAIN, ten: "Dieu" }); D.chu(s, `“${txt(b.trich).replace(/^[“"]|[”"]$/g, "")}”`, v.x + 0.5, v.y + 1.45, v.w - 1, v.h - 1.7, { f: "H", max: 30, min: M20, va: "m", ten: "Trich_luat" }); return v.y + v.h; } };
  /* ===== nghe ===== */
  K.nghe = {
    rong: 1,
    cao: (D, b, w) => Math.max(3, caoHoi(D, dsHoi(b), w * 0.6) + 0.2),
    ve(D, s, b, v) {
      const T = D.T, w1 = v.w * 0.34, hd = dsHoi(b), X = v.x + w1 + 0.4;
      D.rrect(s, v.x, v.y, w1, v.h, { fill: T.DARK, line: T.GOLD, lw: 2, bong: true, ten: "Nghe" }); const d = Math.min(1.9, v.h * 0.4);
      D.oval(s, v.x + w1 / 2 - d / 2, v.y + 0.45, d, d, { fill: T.MAIN, line: T.GOLD, lw: 4, ten: "Nghe" }); D.ic(s, "loa", v.x + w1 / 2 - d * 0.27, v.y + 0.45 + d * 0.23, d * 0.54, "w", { ten: "Nghe" });
      D.chu(s, `${txt(b.title) || "Nghe và trả lời"}\nNghe hai lần: lần 1 nắm ý chính, lần 2 trả lời câu hỏi.`, v.x + 0.25, v.y + d + 0.65, w1 - 0.5, v.h - d - 0.85, { max: 25, min: M20, al: "c", va: "m", c: "FFFFFF", ps: 6, ten: "Nghe" });
      if (hd.length) hoiDap(D, s, hd, { x: X, y: v.y, w: v.w - w1 - 0.4, h: v.h });
      return v.y + v.h;
    }
  };
  /* ===== khung nói ===== */
  K.khungnoi = { cao: (D, b, w) => cChuc(b) + (arr(b.tu).length ? 0.75 : 0) + tong(caoHang(D, arr(b.mau).map(txt), w, 22, false)) + 0.15 * arr(b.mau).length, ve(D, s, b, v0, o = {}) { const v = chuc(D, s, b, v0), tu = arr(b.tu).map(txt); let y = v.y, x = v.x; tu.forEach((t, i) => { const w = D.rong(t, 22, { dam: true }) + 0.55; if (x + w > v.x + v.w) (x = v.x), (y += 0.66); D.vien(s, t, x, y, w, 0.54, { pt: 22, fill: D.T.GOLD, c: D.T.DARK, ten: "Tu_goi_y" }); x += w + 0.16; }); if (tu.length) y += 0.72; return hang(D, s, arr(b.mau).map((t) => txt(t).replace(/_{2,}/g, "……")), { x: v.x, y, w: v.w, h: v.y + v.h - y }, Object.assign({ so: false, max: 28 }, o)); } };
  /* ===== động tác ===== */
  K.dongtac = {
    cao: (D, b, w) => 0.52 + tong(caoHang(D, arr(b.buoc).map((x) => txt(x.tt || x)), w, M20)) + 0.15 * arr(b.buoc).length + (arr(b.sai).length ? 0.6 + arr(b.sai).length * 0.62 : 0),
    ve(D, s, b, v0, o = {}) {
      const v = b.ten && !b._boTen ? chuc(D, s, { title: b.ten }, v0) : v0, T = D.T, B = arr(b.buoc), sai = arr(b.sai).map((x) => `**${txt(x.loi)}** → ${txt(x.sua)}`), L = b.luong, hS = sai.length ? tong(sai.map((t) => D.cao(t, v.w - 0.5, M20))) + 0.75 : 0, hL = L ? 0.62 : 0;
      hang(D, s, B.map((x) => txt(x.tt || x)), { x: v.x, y: v.y, w: v.w, h: v.h - (hS ? hS + 0.15 : 0) - (hL ? hL + 0.12 : 0) }, Object.assign({ ki: B.map((x, i) => txt(x.nhip).slice(0, 3) || i + 1) }, o));
      if (hS) D.hop(s, `**Sai thường gặp**\n${sai.join("\n")}`, v.x, v.y + v.h - hS - (hL ? hL + 0.12 : 0), v.w, hS, { max: 23, min: M20, fill: T.SOFT, line: T.GOLD, nhan: T.MAIN, ps: 3, ten: `A${D.bam(s)}_sai` });
      if (hL) D.hop(s, [L.lan && `${L.lan} lần mỗi tổ`, L.to && `${L.to} tổ`, L.nghi && `nghỉ ${L.nghi} giây`].filter(Boolean).join("  ·  "), v.x, v.y + v.h - hL, v.w, hL, { max: 24, min: M20, dam: true, al: "c", c: "FFFFFF", fill: T.DARK, line: T.GOLD, ten: "Luong_van_dong" });
      return v.y + v.h;
    }
  };
  /* ===== mở rộng: liên kết ===== */
  K.lienket = { cao: (D, b, w) => cChuc(b) + arr(b.items).length * 1.05, ve(D, s, b, v0) { const v = chuc(D, s, b, v0), it = arr(b.items), n = it.length || 1, h = Math.min(1.35, (v.h - 0.16 * (n - 1)) / n), T = D.T; it.forEach((x, i) => { const y = v.y + i * (h + 0.16), url = /^https?:/.test(txt(x.url)) ? txt(x.url) : undefined; D.the(s, v.x + 0.3, y, v.w - 0.3, h, { ten: "Mo_rong" }); D.huy(s, "lienket", v.x, y + h / 2 - 0.33, 0.66, { fill: D.soi(i), ten: "Mo_rong" }); D.chu(s, txt(x.ten || x.title), v.x + 0.85, y + 0.08, v.w - 1, 0.48, { dam: true, pt: 23, c: T.MAIN, link: url, ten: "Mo_rong" }); D.chu(s, txt(x.mota), v.x + 0.85, y + 0.55, v.w - 1, h - 0.62, { max: 22, min: M20, ten: "Mo_rong" }); }); return v.y + n * (h + 0.16); } };
  L360.PXK = { K, hang, caoHang, cot, doCot, vuaCot, bang, doBang, chuanBang, tam, caoTam, hoiDap, caoHoi, dsHoi, theDung, hangTu, docMoc, txt, tong, bac, chuc, cChuc, tachY, capAnh, gachDau, gachDau0, texTho, bangSo };
})();
