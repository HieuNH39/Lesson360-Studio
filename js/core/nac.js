/* Hiện dần từng ý của trang bài giảng (L360.Nac).
   - Mỗi trang chia thành các "nấc": một gạch đầu dòng, một hàng bảng, một mốc, một bước, kết luận, phần ghi vở…
   - Ảnh, bản đồ, câu hỏi, tư liệu hiện ngay khi mở trang; phần còn lại chờ giáo viên bấm "Tiếp".
   - Máy học sinh chỉ nhận phần đã hiện (cat): phần chưa tới nấc bị để trống ngay từ dữ liệu.
   - Khung trang (trang): xếp hình lớn bên trái, chữ bên phải, dùng chung cho màn chiếu, máy học sinh, máy giáo viên. */
(function () {
  const L360 = window.L360;
  const u = L360.u;
  const B = L360.blocks;
  const P = () => L360.Pack || {};
  const arr = (x) => (Array.isArray(x) ? x : x == null || x === "" ? [] : [x]);
  const HEAD = ["chude", "tenbai", "muc"];

  // Khối hình: chiếm phần lớn trang, hiện ngay.
  const HINH = ["image", "gallery", "map", "video", "chart"];
  const laHinh = (b) => HINH.includes(b.kind) || !!(L360.KhoiHinh && L360.KhoiHinh.co && L360.KhoiHinh.co(b.kind));
  // Khối hiện ngay khi mở trang (không phải bấm).
  const NGAY = ["image", "gallery", "map", "video", "question", "quote", "passage", "code", "tulieu", "dieuluat"].concat(HEAD);
  // Khối cũ: phần hiện dần ↔ phần tử trên trang. [trường dữ liệu, bộ chọn, cách làm trống (khung = vẫn thấy ô "?")]
  const bo = (keys) => (x, khung) => (typeof x === "object" && x ? Object.assign({}, x, Object.fromEntries(keys.map((k) => [k, Array.isArray(x[k]) ? [] : ""]))) : khung ? "" : "");
  const PHAN = {
    list: [["items", ".blk-ul>li", bo(["text"])]],
    timeline: [["items", ".tl-it", (x, k) => Object.assign({}, x, { label: "", title: "", desc: "" }, k ? {} : { time: "", year: "" })]],
    mindmap: [["branches", ".mm-b", bo(["label", "title", "items", "icon"]), 6]],
    compare: [["rows", "tbody>tr", (r) => arr(r).map((c, i) => (i === 0 ? c : ""))]],
    flow: [["steps", ".fl-s", (x, k) => (typeof x === "object" && x ? (k && x.desc ? Object.assign({}, x, { desc: "\u00a0" }) : Object.assign({}, x, { label: " ", title: "", desc: "" })) : " ")]],
    cycle: [["items", ".cyc-i", bo(["label"]), 6]],
    pyramid: [["items", ".py-t", bo(["label", "desc"]), 6]],
    stats: [["items", ".st-i", bo(["value", "label"])]],
    keyterms: [["items", ".kt", (x, k) => Object.assign({}, x, { def: "" }, k ? {} : { term: "" })]],
    steps: [["items", ".km-st>li", bo(["text", "label", "nd"])], ["kq", ".km-kq", () => ""]],
    vocab: [["items", ".km-vo>div", bo(["word", "term", "ipa", "pos", "mean", "def", "ex"])]],
    dialogue: [["lines", ".km-dl>div", bo(["who", "text"])]],
    venn: [["leftItems", ".vn-l", () => [], 0], ["rightItems", ".vn-r", () => [], 0], ["both", ".vn-m", () => [], 0]]
  };
  // Khối mới có quy ước nấc riêng (Pack.nac / Pack.toi của phần soạn bài): hỏi thẳng hàm đó.
  const rieng = (b) => !PHAN[b.kind] && !HEAD.includes(b.kind) && !["image", "gallery", "video", "text", "conclusion", "note", "quote", "passage", "code", "formula", "chart", "experiment"].includes(b.kind) && typeof P().nac === "function" && typeof P().toi === "function";
  const nacRieng = (b) => {
    try {
      return Math.max(1, Math.min(24, Number(P().nac({ title: "", blocks: [b] })) || 1));
    } catch (e) {
      return 1;
    }
  };

  // Danh sách nấc của trang: [{b: số khối, f: trường, j: thứ tự trong trường, c: cả khối}]
  function ds(pg) {
    const bl = arr(pg && pg.blocks);
    if (!bl.length || bl.every((b) => HEAD.includes(b.kind)) || (pg && pg.hienDan === false)) return [];
    const out = [];
    let coNgay = false;
    bl.forEach((b, i) => {
      if (rieng(b)) {
        const n = nacRieng(b);
        coNgay = coNgay || laHinh(b) || NGAY.includes(b.kind) || n > 1;
        // Nấc đầu của khối (đề, hình, bảng trống) hiện cùng khối; hình thì hiện ngay khi mở trang
        for (let j = laHinh(b) || NGAY.includes(b.kind) ? 1 : 0; j < n; j++) out.push({ b: i, r: j + 1 });
        return;
      }
      const ph = PHAN[b.kind];
      if (ph) {
        // Đề bài, tên cột đã nhìn thấy: không hiện sẵn bước giải hay hàng bảng nào
        coNgay = coNgay || !!(b.kind === "steps" && b.de) || (b.kind === "compare" && arr(b.columns).some(Boolean));
        ph.forEach(([f, , , max]) => {
          const v = b[f];
          if (max === 0) return arr(v).length && out.push({ b: i, f, j: 0, ca: 1 });
          if (f === "kq") return v && out.push({ b: i, f, j: 0, ca: 1 });
          arr(v).slice(0, max || 99).forEach((_, j) => out.push({ b: i, f, j }));
        });
        return;
      }
      if (NGAY.includes(b.kind) || (b.kind === "text" && i === 0)) return void (coNgay = true);
      out.push({ b: i, c: 1 });
    });
    // Trang chỉ có chữ: ý đầu tiên hiện sẵn để mở trang không bị trống
    const n0 = coNgay ? 0 : 1;
    return out.slice(Math.min(n0, out.length));
  }
  const tong = (pg) => ds(pg).length;

  // Bảng so sánh có tên cột: khung bảng và cột tiêu chí hiện sẵn, ô trả lời hiện dần theo hàng
  const coKhung = (b) => b.kind === "compare" && arr(b.columns).some(Boolean);
  const danh = (b, e, lop, an) => (b.kind === "compare" && lop === "nac-an" ? [...e.children].slice(1) : [e]).forEach((x) => x.classList.toggle(lop, an));

  // Tính với hien nấc đã bấm: khối nào chưa bắt đầu, trường nào mở tới đâu.
  function trangThai(pg, hien) {
    const d = ds(pg);
    const an = d.slice(Math.max(0, hien));
    const t = {};
    an.forEach((x, k) => {
      const o = (t[x.b] = t[x.b] || { an: {}, k: Math.max(0, hien) + k });
      if (x.c) o.c = 1;
      else if (x.r) o.r = Math.min(o.r == null ? 99 : o.r, x.r - 1);
      else o.an[x.f] = Math.min(o.an[x.f] == null ? 999 : o.an[x.f], x.j);
    });
    // Khối chưa hiện ý nào: ẩn cả tiêu đề khối
    Object.keys(t).forEach((i) => {
      const cua = d.filter((x) => x.b === Number(i));
      const conAn = an.filter((x) => x.b === Number(i)).length;
      const b = pg.blocks[i];
      const dau = d.length && ds0(pg, i) > cua.length; // đã có ý hiện sẵn
      t[i].het = conAn === cua.length && !dau && !laHinh(b) && !NGAY.includes(b.kind) && !coKhung(b);
    });
    return t;
  }
  // Tổng số ý của khối i khi chưa bớt ý hiện sẵn
  function ds0(pg, i) {
    const b = pg.blocks[i];
    const ph = PHAN[b.kind];
    if (rieng(b)) return nacRieng(b);
    if (!ph) return 1;
    return ph.reduce((a, [f, , , max]) => a + (max === 0 || f === "kq" ? (arr(b[f]).length ? 1 : 0) : arr(b[f]).slice(0, max || 99).length), 0);
  }

  /* Bản trang gửi xuống máy học sinh: chỉ còn phần đã hiện. khung: giữ ô "?" để đoán (đoán rồi lật). */
  function cat(pg, hien, o = {}) {
    const p = u.clone(pg) || {};
    const t = trangThai(pg, hien);
    p.blocks = arr(p.blocks).map((b, i) => {
      const x = t[i];
      if (!x) return b;
      const kh = o.khung === i;
      if (x.het && !kh) return { kind: b.kind, _an: 1 };
      if (x.c) return { kind: b.kind, _an: 1 };
      if (x.r != null) return motKhoi(b, x.r);
      (PHAN[b.kind] || []).forEach(([f, , trong, max]) => {
        const tu = x.an[f];
        if (tu == null) return;
        if (max === 0) b[f] = [];
        else if (f === "kq") b[f] = "";
        else b[f] = arr(b[f]).map((it, j) => (j >= tu ? trong(it, kh) : it));
      });
      b._mo = x.an;
      return b;
    });
    return p;
  }
  const motKhoi = (b, n) => {
    try {
      const x = P().toi({ title: "", blocks: [b] }, Math.max(1, n));
      return Object.assign({}, (x && x.blocks && x.blocks[0]) || b, n < 1 ? { _an: 1 } : {});
    } catch (e) {
      return { kind: b.kind, _an: 1 };
    }
  };

  /* Khối môn học trên màn chiếu: hình giữ nguyên khung và cỡ; mũi tên, nét vẽ rồi tới câu trả lời hiện dần theo nấc. */
  function ganRieng(w, b, n) {
    const tra = () => u.$$(".kh-hd>span,.kh-dap", w);
    const than = nacRieng(b) - tra().length; // số nấc của thân khối, trước các câu trả lời
    const K = L360.KhoiHinh;
    if (n < than) {
      const v = w.querySelector(".kh-svg");
      if (["luocdo", "hinhve", "luudo"].includes(b.kind) && K && v) v.outerHTML = K.svg(b, { css: 1, nac: Math.max(1, n) });
      else if (!w.querySelector(".kh-cho")) w.innerHTML = B.one(motKhoi(b, n), { mode: "screen" });
    }
    tra().forEach((e, j) => e.classList.toggle("nac-an", j >= n - than));
    w._than = than;
  }

  /* Đánh dấu phần tử theo nấc trên trang đã vẽ: ẩn phần chưa hiện, đánh dấu ý vừa hiện để màn chiếu cuộn tới. */
  function gan(root, pg, hien, o = {}) {
    const d = ds(pg);
    const t = trangThai(pg, hien);
    arr(pg && pg.blocks).forEach((b, i) => {
      const w = root.querySelector(`[data-b="${i}"]`);
      if (!w) return;
      const x = t[i];
      const kh = o.khung === i;
      w.classList.toggle("nac-an", !!(x && (x.c || x.het) && !kh));
      if (rieng(b)) return void ganRieng(w, b, x && x.r != null ? x.r : nacRieng(b));
      if (!x || !PHAN[b.kind]) return;
      PHAN[b.kind].forEach(([f, sel, , max]) => {
        const els = u.$$(sel, w);
        const tu = x.an[f];
        els.forEach((e, j) => {
          const an = tu != null && (max === 0 || f === "kq" ? true : j >= tu);
          danh(b, e, kh ? "nac-hoi" : "nac-an", an);
        });
      });
    });
    // Ý vừa hiện
    const moi = d[hien - 1];
    if (moi) {
      const w = root.querySelector(`[data-b="${moi.b}"]`);
      const ph = w && moi.f && (PHAN[(pg.blocks[moi.b] || {}).kind] || []).find((y) => y[0] === moi.f);
      const e = ph ? u.$$(ph[1], w)[moi.ca ? 0 : moi.j] : moi.r && w ? (moi.r > w._than ? u.$$(".kh-hd>span,.kh-dap", w)[moi.r - w._than - 1] : moi.r === 1 ? w : null) : w;
      if (e) (ph && pg.blocks[moi.b].kind === "compare" ? [...e.children].slice(1) : [e]).forEach((x) => x.classList.add("nac-moi"));
    }
    return d.length;
  }

  /* Trang học sinh (đã cắt): ẩn các ô trống theo dấu _mo; khung = giữ ô "?" để đoán. */
  function ganHS(root, pg, o = {}) {
    arr(pg && pg.blocks).forEach((b, i) => {
      const w = root.querySelector(`[data-b="${i}"]`);
      if (!w || !b._mo || !PHAN[b.kind]) return;
      PHAN[b.kind].forEach(([f, sel, , max]) => {
        const tu = b._mo[f];
        if (tu == null) return;
        u.$$(sel, w).forEach((e, j) => (max === 0 || f === "kq" || j >= tu) && danh(b, e, o.khung === i ? "nac-hoi" : "nac-an", true));
      });
    });
  }

  /* Khung một trang: khối hình lớn và khối chữ. mode: screen | student | host */
  function trang(pg, o = {}) {
    const bl = arr(pg && pg.blocks).map((b, i) => [b, i]).filter(([b]) => b && b.kind && !boQua(b));
    if (bl.length && bl.every(([b]) => HEAD.includes(b.kind))) return `<div class="tr tr-dau">${bl.map(([b, i]) => boc(b, i, o)).join("")}</div>`;
    const hinh = bl.filter(([b]) => laHinh(b));
    const chu = bl.filter(([b]) => !laHinh(b));
    const ve = (l) => l.map(([b, i]) => boc(b, i, o)).join("");
    const kieu = hinh.length && chu.length ? "hc" : hinh.length ? "h" : "c";
    const rong = kieu === "hc" && (pg.layout === "stack" || hinh.some(([b]) => b.kind === "gallery" && arr(b.images).length > 2));
    return `<div class="tr tr-${kieu} ${rong ? "tr-doc" : ""}" data-kieu="${kieu}">${hinh.length ? `<div class="tr-h">${ve(hinh)}</div>` : ""}${chu.length ? `<div class="tr-c">${ve(chu)}</div>` : ""}</div>`;
  }
  // Ảnh chưa có tệp: bỏ khối, phần chữ dùng cả trang (không in từ khoá tìm ảnh ra màn chiếu)
  const boQua = (b) => (["image", "map"].includes(b.kind) && !b.src) || (b.kind === "gallery" && !arr(b.images).some((x) => x && x.src));
  const boc = (b, i, o) => {
    if (b._an) return `<div class="tr-b nac-an" data-b="${i}"></div>`;
    const x = b.kind === "gallery" ? Object.assign({}, b, { images: arr(b.images).filter((y) => y && y.src) }) : b;
    return `<div class="tr-b tr-k-${b.kind}" data-b="${i}">${B.one(x, o)}</div>`;
  };

  L360.Nac = { ds, tong, cat, gan, ganHS, trang, laHinh, boQua, PHAN, HEAD, laDau: (pg) => arr(pg && pg.blocks).length > 0 && arr(pg.blocks).every((b) => HEAD.includes(b.kind)) };
})();
