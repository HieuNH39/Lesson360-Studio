/* Ảnh / PDF → Word: đọc chữ tiếng Việt từ ảnh (Tesseract, chạy trên máy), sửa dấu theo từ điển + tần suất,
   dựng lại bố cục (dòng, đoạn, căn lề, phương án cùng dòng, bảng kẻ ô), nhận đáp án tô đỏ / gạch chân,
   xuất Word (.docx) kèm bảng đáp án cuối đề. PDF có chữ: lấy chữ trực tiếp; PDF ảnh: đọc như ảnh. */
(function () {
  const L360 = window.L360;
  const u = L360.u;
  const VENDOR = "js/vendor/tesseract/";

  /* ---------------- Bộ đọc chữ ---------------- */
  let worker = null, workerP = null;
  async function engine(onProg) {
    if (worker) return worker;
    if (workerP) return workerP;
    workerP = (async () => {
      await u.loadScript(VENDOR + "tesseract.min.js");
      const base = new URL(VENDOR, document.baseURI).href;
      const w = await window.Tesseract.createWorker("vie", 1, {
        workerPath: base + "worker.min.js",
        corePath: base + "core",
        langPath: base + "lang",
        gzip: true,
        logger: (m) => onProg && m && m.status && onProg(m)
      });
      await w.setParameters({ tessedit_pageseg_mode: "3", preserve_interword_spaces: "1" });
      worker = w;
      return w;
    })();
    try {
      return await workerP;
    } finally {
      workerP = null;
    }
  }

  /* ---------------- Dữ liệu tiếng Việt & sửa dấu ---------------- */
  const TONES = { "̀": 1, "́": 2, "̉": 3, "̃": 4, "̣": 5 };
  const MODS = "̛̂̆";
  // Đặt dấu thanh kiểu mới cho oa/oe/uy cuối âm tiết (hòa → hoà) để gộp hai cách viết khi tra.
  function canon(w) {
    let d = w.normalize("NFD");
    for (const [a, b] of [["o", "a"], ["o", "e"], ["u", "y"]])
      for (const t in TONES) if (d.endsWith(a + t + b) && !(a === "u" && d.length > 3 && d[d.length - 4] === "q")) d = d.slice(0, -3) + a + b + t;
    return d.normalize("NFC");
  }
  function parts(s) {
    const d = s.replace(/đ/g, "d").normalize("NFD");
    let tone = 0, mods = "", base = "";
    for (const ch of d) {
      if (TONES[ch]) tone = TONES[ch];
      else if (MODS.includes(ch)) mods += ch;
      else base += ch;
    }
    return { base, key: base + "|" + mods + "|" + tone + "|" + (s.match(/đ/g) || []).length, tone, mods, dd: (s.match(/đ/g) || []).length };
  }
  let LM = null, LMp = null;
  async function lm() {
    if (LM) return LM;
    if (LMp) return LMp;
    LMp = (async () => {
      const r = await fetch("data/vi/vilm.txt");
      if (!r.ok) throw new Error("Không tải được dữ liệu tiếng Việt.");
      const txt = await r.text();
      const U = new Map(), B = new Map(), DB = new Set(), OUT = new Map(), SK = new Map();
      let sec = 0, N = 1;
      for (const line of txt.split("\n")) {
        if (line.startsWith("#vilm")) {
          N = Number(line.split(" ")[2]) || 1;
          sec = 1;
          continue;
        }
        if (line === "#bi") {
          sec = 2;
          continue;
        }
        const t = line.split("\t");
        if (sec === 1) U.set(t[0], Number(t[1]));
        else if (sec === 2) {
          const v = Number(t[1]);
          B.set(t[0], v);
          if (t[2]) DB.add(t[0]);
          const a = t[0].slice(0, t[0].indexOf(" "));
          OUT.set(a, (OUT.get(a) || 0) + v);
        }
      }
      for (const k of U.keys()) {
        const sk = parts(k).base;
        if (!SK.has(sk)) SK.set(sk, []);
        SK.get(sk).push(k);
      }
      for (const v of SK.values()) v.sort((a, b) => U.get(b) - U.get(a));
      LM = { U, B, DB, OUT, SK, N };
      return LM;
    })();
    return LMp;
  }
  const P = { tone: 3.5, mod: 3.5, unk: 3, c0: 0.6, c1: 0.8, q: 8, k: 80, maxc: 14, hc: 90, ratio: 8 };
  const LETTERS = /^([^0-9A-Za-zÀ-ỹĐđ]*)([A-Za-zÀ-ỹĐđ]+)([^0-9A-Za-zÀ-ỹĐđ]*)$/;
  const isUp = (ch) => !!ch && ch !== ch.toLowerCase();
  // Sửa dấu trên một dòng: chọn chuỗi âm tiết hợp lí nhất (Viterbi) trong các âm tiết cùng khung chữ, có phạt khi đổi chữ đọc chắc chắn.
  function fixLine(words) {
    if (!LM) return;
    const { U, B, DB, OUT, SK, N } = LM;
    const emis = (o, c, conf) => {
      if (o === c) return U.has(o) ? 0 : -P.unk;
      const a = parts(o), b = parts(c);
      let cost = 0;
      if (a.tone !== b.tone) cost += P.tone;
      if (a.mods !== b.mods || a.dd !== b.dd) cost += P.mod;
      return -cost * (P.c0 + P.c1 * Math.pow(conf / 100, P.q));
    };
    const trans = (p, c) => {
      const pu = ((U.get(c) || 0) + 0.5) / N;
      if (p == null) return Math.log(pu);
      return Math.log(((B.get(p + " " + c) || 0) + P.k * pu) / ((OUT.get(p) || 0) + P.k));
    };
    const segs = [];
    let cur = [];
    words.forEach((w, i) => {
      const m = LETTERS.exec(w.t);
      const fixed = !m || (m[2].length === 1 && (/^[.)]/.test(m[3]) || /[A-ZĐ]/.test(m[2]))) || (m[2].length > 1 && m[2] === m[2].toUpperCase() && w.conf >= 90);
      if (fixed) {
        if (cur.length) segs.push(cur), (cur = []);
        return;
      }
      cur.push({ i, pre: m[1], core: m[2], post: m[3], conf: w.conf });
      if (/[,.;:!?)”"]/.test(m[3])) segs.push(cur), (cur = []);
    });
    if (cur.length) segs.push(cur);
    for (const seg of segs) {
      const cands = seg.map((s) => {
        const o = canon(s.core.toLowerCase());
        const po = parts(o).key;
        let cs = (SK.get(parts(o).base) || []).slice(0, P.maxc).filter((c) => c === o || parts(c).key !== po);
        if (!cs.includes(o)) cs = [o].concat(cs);
        return cs.map((c) => [c, emis(o, c, s.conf)]);
      });
      let V = [new Map(cands[0].map(([c, e]) => [c, [e + trans(null, c), null]]))];
      for (let t = 1; t < cands.length; t++) {
        const row = new Map();
        for (const [c, e] of cands[t]) {
          let best = -Infinity, arg = null;
          for (const [p, [sc]] of V[t - 1]) {
            const v = sc + trans(p, c);
            if (v > best) (best = v), (arg = p);
          }
          row.set(c, [best + e, arg]);
        }
        V.push(row);
      }
      let c = null, bv = -Infinity;
      for (const [k, [v]] of V[V.length - 1]) if (v > bv) (bv = v), (c = k);
      const path = [c];
      for (let t = V.length - 1; t > 0; t--) path.push((c = V[t].get(c)[1]));
      path.reverse();
      seg.forEach((s, j) => {
        const o = canon(s.core.toLowerCase());
        let c2 = path[j];
        if (c2 !== o && s.conf >= P.hc) {
          const p = j ? path[j - 1] : null, n = j + 1 < path.length ? path[j + 1] : null;
          const sc = (x) => (p ? B.get(p + " " + x) || 0 : 0) + (n ? B.get(x + " " + n) || 0 : 0);
          const db = (x) => (p && DB.has(p + " " + x)) || (n && DB.has(x + " " + n));
          if (isUp(s.core[0]) && j > 0 && !(db(c2) && !db(o))) c2 = o;
          else if (!(db(c2) && !db(o)) && sc(c2) < P.ratio * (sc(o) + 1)) c2 = o;
        } else if (c2 !== o && isUp(s.core[0]) && j > 0 && s.conf >= 85) {
          // tên riêng giữa câu: chỉ sửa khi thành từ có trong từ điển (Đồi mới → Đổi mới)
          const p = path[j - 1], n = j + 1 < path.length ? path[j + 1] : null;
          const db = (x) => (p && DB.has(p + " " + x)) || (n && DB.has(x + " " + n));
          if (!(db(c2) && !db(o))) c2 = o;
        }
        if (c2 !== o) {
          let out = c2;
          if (s.core.length > 1 && s.core === s.core.toUpperCase()) out = c2.toUpperCase();
          else if (isUp(s.core[0])) out = c2[0].toUpperCase() + c2.slice(1);
          const w = words[s.i];
          w.t = s.pre + out + s.post;
          w.fix = true;
        }
      });
    }
  }

  /* ---------------- Ảnh: tải, tiền xử lí, đọc màu ---------------- */
  async function loadImage(file) {
    const url = URL.createObjectURL(file);
    try {
      const img = new Image();
      img.src = url;
      await img.decode();
      return img;
    } catch (e) {
      throw new Error(/heic|heif/i.test(file.type + file.name) ? "Ảnh HEIC chưa đọc được trên trình duyệt này – chụp lại dạng JPG hoặc mở bằng Safari." : "Không mở được ảnh " + file.name + ".");
    } finally {
      setTimeout(() => URL.revokeObjectURL(url), 2000);
    }
  }
  // Vẽ ảnh lên khung: ảnh quá nhỏ phóng lên (~1300 px), quá lớn thu lại (~2200 px) – cỡ chữ hợp với bộ đọc.
  function toCanvas(src, w0, h0) {
    let s = 1;
    if (w0 < 1100) s = 1300 / w0;
    else if (w0 > 2400) s = 2200 / w0;
    const c = document.createElement("canvas");
    c.width = Math.round(w0 * s);
    c.height = Math.round(h0 * s);
    const g = c.getContext("2d", { willReadFrequently: true });
    g.fillStyle = "#fff";
    g.fillRect(0, 0, c.width, c.height);
    g.imageSmoothingQuality = "high";
    g.drawImage(src, 0, 0, c.width, c.height);
    return c;
  }
  // Bản đen trắng để đọc: chữ đỏ vẫn tối, hình mờ (watermark) và nền nhạt bỏ đi.
  function forOcr(c) {
    const o = document.createElement("canvas");
    o.width = c.width;
    o.height = c.height;
    const g = o.getContext("2d", { willReadFrequently: true });
    const d = c.getContext("2d", { willReadFrequently: true }).getImageData(0, 0, c.width, c.height);
    const p = d.data;
    for (let i = 0; i < p.length; i += 4) {
      let L = 0.299 * p[i] + 0.587 * p[i + 1] + 0.114 * p[i + 2];
      if (L > 185) L = 255;
      p[i] = p[i + 1] = p[i + 2] = L;
    }
    g.putImageData(d, 0, 0);
    return o;
  }
  function pix(c) {
    const d = c.getContext("2d", { willReadFrequently: true }).getImageData(0, 0, c.width, c.height);
    return { w: c.width, h: c.height, p: d.data };
  }
  const isInk = (p, k) => 0.299 * p[k] + 0.587 * p[k + 1] + 0.114 * p[k + 2] < 165;
  const isRed = (p, k) => {
    const m = Math.max(p[k + 1], p[k + 2]);
    return p[k] - m > 40 && p[k] > 1.35 * m;
  };
  // Màu chữ, độ đậm nét (để đoán chữ in đậm) và gạch chân của một từ.
  function styleOf(P, w) {
    const x0 = Math.max(0, Math.floor(w.x0)), x1 = Math.min(P.w - 1, Math.ceil(w.x1)), y0 = Math.max(0, Math.floor(w.y0)), y1 = Math.min(P.h - 1, Math.ceil(w.y1));
    let ink = 0, red = 0;
    for (let y = y0; y <= y1; y++)
      for (let x = x0; x <= x1; x++) {
        const k = (y * P.w + x) * 4;
        if (isInk(P.p, k)) {
          ink++;
          if (isRed(P.p, k)) red++;
        }
      }
    const area = Math.max(1, (x1 - x0 + 1) * (y1 - y0 + 1));
    // Gạch chân: một hàng điểm tối liền mạch dưới chân chữ, dài gần bằng từ nhưng không kéo dài quá xa (đường kẻ bảng).
    let ul = false;
    const hh = y1 - y0;
    const ww = x1 - x0;
    // Từ quá ngắn (một chữ số, nhãn “B.”) dễ nhầm nét ngang chân chữ với gạch chân – bỏ qua.
    const thinRow = (y) => {
      let n = 0;
      for (let x = x0; x <= x1; x++) if (isInk(P.p, (y * P.w + x) * 4)) n++;
      return n < ww * 0.5;
    };
    for (let y = y1 - Math.round(hh * 0.12); ww >= hh * 1.6 && y <= Math.min(P.h - 2, y1 + Math.round(hh * 0.3)) && !ul; y++) {
      let run = 0, best = 0, s0 = -1, bs = 0;
      for (let x = x0; x <= x1; x++) {
        const k = (y * P.w + x) * 4;
        if (isInk(P.p, k)) {
          if (!run) s0 = x;
          run++;
          if (run > best) (best = run), (bs = s0);
        } else run = 0;
      }
      if (best >= ww * 0.8 && (thinRow(y - 2) || thinRow(y - 3)) && thinRow(Math.min(P.h - 1, y + 3))) {
        // kéo dài bao xa ra hai bên?
        let ext = 0;
        for (let x = x1 + 1; x < Math.min(P.w, x1 + ww * 3 + 40); x++) {
          if (!isInk(P.p, (y * P.w + x) * 4)) break;
          ext++;
        }
        for (let x = bs - 1; x > Math.max(0, bs - ww * 3 - 40); x--) {
          if (!isInk(P.p, (y * P.w + x) * 4)) break;
          ext++;
        }
        if (ext < ww * 2.5 + 30) ul = true;
      }
    }
    return { red: ink ? red / ink : 0, dens: ink / area, ul };
  }

  /* ---------------- Đường kẻ bảng trên ảnh ---------------- */
  function rules(P) {
    const H = [], V = [];
    const minH = Math.max(60, P.w * 0.08), minV = Math.max(30, P.h * 0.015);
    const dark = (x, y) => {
      const k = (y * P.w + x) * 4;
      return 0.299 * P.p[k] + 0.587 * P.p[k + 1] + 0.114 * P.p[k + 2] < 140;
    };
    for (let y = 0; y < P.h; y++) {
      let run = 0;
      for (let x = 0; x <= P.w; x++) {
        if (x < P.w && dark(x, y)) run++;
        else {
          if (run >= minH) H.push({ y, x0: x - run, x1: x - 1 });
          run = 0;
        }
      }
    }
    for (let x = 0; x < P.w; x++) {
      let run = 0;
      for (let y = 0; y <= P.h; y++) {
        if (y < P.h && dark(x, y)) run++;
        else {
          if (run >= minV) V.push({ x, y0: y - run, y1: y - 1 });
          run = 0;
        }
      }
    }
    // Gộp các hàng/cột liền nhau (nét kẻ dày vài điểm ảnh).
    const merge = (A, k, a, b) => {
      A.sort((p, q) => p[k] - q[k] || p[a] - q[a]);
      const out = [];
      A.forEach((s) => {
        const m = out.find((o) => s[k] - o.last <= 2 && s[a] < o[b] + 3 && s[b] > o[a] - 3);
        if (m) (m.last = s[k]), (m[a] = Math.min(m[a], s[a])), (m[b] = Math.max(m[b], s[b]));
        else out.push(Object.assign({}, s, { first: s[k], last: s[k] }));
      });
      return out.map((o) => Object.assign(o, { [k]: (o.first + o.last) / 2, thick: o.last - o.first + 1 }));
    };
    return { H: merge(H, "y", "x0", "x1").filter((h) => h.thick <= 8), V: merge(V, "x", "y0", "y1").filter((v) => v.thick <= 8) };
  }
  // Bảng: nhóm đường ngang có ít nhất 2 đường dọc nối qua → lưới ô (ô gộp nhận theo đường kẻ thiếu).
  function findTables(R) {
    const tables = [];
    const used = new Set();
    const H = R.H.slice().sort((a, b) => a.y - b.y);
    for (let i = 0; i < H.length; i++) {
      if (used.has(i)) continue;
      const grp = [i];
      for (let j = i + 1; j < H.length; j++) {
        const a = H[grp[grp.length - 1]], b = H[j];
        if (Math.abs(b.x0 - a.x0) > 40 && Math.abs(b.x1 - a.x1) > 40) continue;
        const vs = R.V.filter((v) => v.y0 <= a.y + 4 && v.y1 >= b.y - 4 && v.x >= Math.min(a.x0, b.x0) - 4 && v.x <= Math.max(a.x1, b.x1) + 4);
        if (vs.length >= 2) grp.push(j);
        else if (b.y - a.y > 6) break;
      }
      if (grp.length < 2) continue;
      grp.forEach((g) => used.add(g));
      const hs = grp.map((g) => H[g]);
      const top = hs[0].y, bot = hs[hs.length - 1].y;
      const vs = R.V.filter((v) => v.y1 > top + 3 && v.y0 < bot - 3 && v.x >= hs[0].x0 - 6 && v.x <= hs[0].x1 + 6);
      if (vs.length < 2) continue;
      tables.push({ hs, vs, x0: Math.min(...hs.map((h) => h.x0)), x1: Math.max(...hs.map((h) => h.x1)), y0: top, y1: bot });
    }
    return tables;
  }
  function gridOf(t, words) {
    const ys = [...new Set(t.hs.map((h) => Math.round(h.y)))].sort((a, b) => a - b);
    const cover = (y, x0, x1) => {
      let tot = 0, end = x0;
      t.hs.filter((h) => Math.abs(h.y - y) < 4 && h.x1 > x0 && h.x0 < x1).map((h) => [Math.max(x0, h.x0), Math.min(x1, h.x1)]).sort((a, b) => a[0] - b[0])
        .forEach(([a, b]) => b > end && ((tot += b - Math.max(a, end)), (end = b)));
      return x1 > x0 ? tot / (x1 - x0) : 0;
    };
    const bands = [];
    for (let i = 0; i + 1 < ys.length; i++) {
      const a = ys[i], b = ys[i + 1];
      if (b - a < 8) continue;
      const xs = [...new Set(t.vs.filter((v) => v.y0 <= a + 6 && v.y1 >= b - 6).map((v) => Math.round(v.x)))].sort((p, q) => p - q).filter((x, k, A) => !k || x - A[k - 1] > 4);
      if (xs.length >= 2) bands.push({ a, b, xs });
    }
    if (!bands.length) return null;
    const cols = [...new Set(bands.flatMap((b) => b.xs))].sort((p, q) => p - q).filter((x, k, A) => !k || x - A[k - 1] > 6);
    const ci = (x) => cols.reduce((k, c, i) => (Math.abs(c - x) < Math.abs(cols[k] - x) ? i : k), 0);
    const owner = [], cells = [];
    bands.forEach((bd, bi) => {
      owner[bi] = [];
      for (let j = 0; j + 1 < bd.xs.length; j++) {
        const x0 = bd.xs[j], x1 = bd.xs[j + 1];
        const c0 = ci(x0), c1 = Math.max(c0 + 1, ci(x1));
        let cell = null;
        if (bi > 0 && cover(bd.a, x0 + 3, x1 - 3) < 0.6) {
          const up = owner[bi - 1][c0];
          if (up && Math.abs(up.x0 - x0) < 6 && Math.abs(up.x1 - x1) < 6) cell = up;
        }
        if (!cell) cells.push((cell = { c0, c1, x0, x1, y0: bd.a, y1: bd.b, r0: bi, r1: bi, words: [] }));
        cell.y1 = bd.b;
        cell.r1 = bi;
        for (let k = c0; k < c1; k++) owner[bi][k] = cell;
      }
    });
    words.forEach((w) => {
      const cx = (w.x0 + w.x1) / 2, cy = (w.y0 + w.y1) / 2;
      const c = cells.find((c) => cx > c.x0 && cx < c.x1 && cy > c.y0 && cy < c.y1);
      if (c) c.words.push(w), (w.inTable = true);
    });
    return { nr: bands.length, nc: cols.length - 1, cells, cols, x0: t.x0, x1: t.x1, y0: t.y0, y1: t.y1 };
  }

  /* ---------------- Từ (word) của một trang ---------------- */
  // Ảnh / trang PDF ảnh: đọc bằng Tesseract.
  async function ocrPage(canvas, onProg) {
    const w = await engine(onProg);
    const r = await w.recognize(forOcr(canvas), {}, { text: false, blocks: true });
    const words = [], tlines = [];
    (r.data.blocks || []).forEach((b) =>
      (b.paragraphs || []).forEach((p) =>
        (p.lines || []).forEach((l) => {
          const ws = (l.words || [])
            .filter((x) => x.text && x.text.trim())
            .map((x) => ({ t: x.text.normalize("NFC"), x0: x.bbox.x0, y0: x.bbox.y0, x1: x.bbox.x1, y1: x.bbox.y1, conf: x.confidence }));
          if (ws.length) tlines.push(ws), words.push(...ws);
        })
      )
    );
    return { words, tlines, ocr: true };
  }
  // PDF có lớp chữ: lấy chữ trực tiếp (không đọc lại), chia thành từ để nhận màu từng từ.
  async function pdfTextPage(page, vp, scale) {
    const tc = await page.getTextContent();
    const words = [];
    const H = vp.viewBox[3];
    const bold = {}, ital = {};
    // Nhiều PDF (Word xuất ra) vẽ một từ bằng vài mảnh chữ thuộc các phông khác nhau – chữ có dấu như “Ở”, “Ắ”
    // thường nằm trong phông riêng. Ghép các mảnh liền nhau trên cùng dòng thành một dải kí tự rồi mới tách từ,
    // để không sinh ra “S Ở GDĐT B Ắ C NINH”.
    let run = null;
    const flush = () => {
      if (!run) return;
      let cur = null;
      const push = () => {
        if (!cur) return;
        const nb = cur.filter((c) => c.b).length, ni = cur.filter((c) => c.i).length;
        words.push({ t: cur.map((c) => c.c).join("").normalize("NFC"), x0: cur[0].x0, x1: cur[cur.length - 1].x1, y0: run.yb - run.fs * scale * 0.82, y1: run.yb + run.fs * scale * 0.2, conf: 100, b: nb * 2 >= cur.length, i: ni * 2 >= cur.length, pdf: true });
        cur = null;
      };
      run.chars.forEach((ch) => {
        if (/\s/.test(ch.c)) return push();
        (cur = cur || []).push(ch);
      });
      push();
      run = null;
    };
    for (const it of tc.items) {
      if (!it.str) {
        if (it.hasEOL) flush();
        continue;
      }
      const fs = Math.hypot(it.transform[2], it.transform[3]) || 10;
      const x = it.transform[4] * scale, yb = (H - it.transform[5]) * scale;
      const chars = [...it.str.normalize("NFC")];
      const wTot = (it.width || chars.length * fs * 0.5) * scale;
      let fname = "";
      try {
        const f = page.commonObjs.has(it.fontName) ? page.commonObjs.get(it.fontName) : null;
        fname = (f && (f.name || f.loadedName)) || "";
      } catch (e) {}
      if (bold[it.fontName] == null) bold[it.fontName] = /bold|black|heavy|semibold|demi/i.test(fname);
      if (ital[it.fontName] == null) ital[it.fontName] = /italic|oblique/i.test(fname);
      const tol = fs * scale;
      const joins = run && Math.abs(yb - run.yb) < tol * 0.3 && x >= run.end - tol * 0.5 && x - run.end < tol * 0.1;
      if (!joins) {
        flush();
        run = { chars: [], yb, fs, end: x };
      }
      // Chia đều độ rộng theo số kí tự (đủ để lấy màu và vị trí từng từ).
      const per = wTot / Math.max(1, chars.length);
      chars.forEach((c, k) => run.chars.push({ c, x0: x + k * per, x1: x + (k + 1) * per, b: bold[it.fontName], i: ital[it.fontName] }));
      run.end = x + wTot;
      if (it.hasEOL) flush();
    }
    flush();
    return { words, tlines: null, ocr: false };
  }
  // Vị trí các ảnh vẽ trong trang PDF (theo ma trận biến đổi của từng lệnh vẽ ảnh) – toạ độ trên ảnh trang đã dựng.
  function imageBoxes(ol, OPS, vp) {
    const mul = (m, n) => [m[0] * n[0] + m[2] * n[1], m[1] * n[0] + m[3] * n[1], m[0] * n[2] + m[2] * n[3], m[1] * n[2] + m[3] * n[3], m[0] * n[4] + m[2] * n[5] + m[4], m[1] * n[4] + m[3] * n[5] + m[5]];
    let ctm = [1, 0, 0, 1, 0, 0];
    const stack = [];
    const out = [];
    const paint = new Set([OPS.paintImageXObject, OPS.paintInlineImageXObject, OPS.paintJpegXObject].filter((v) => v != null));
    ol.fnArray.forEach((fn, k) => {
      const a = ol.argsArray[k];
      if (fn === OPS.save) stack.push(ctm);
      else if (fn === OPS.restore) ctm = stack.pop() || ctm;
      else if (fn === OPS.transform) ctm = mul(ctm, a);
      else if (fn === OPS.paintFormXObjectBegin) {
        stack.push(ctm);
        if (a && Array.isArray(a[0]) && a[0].length === 6) ctm = mul(ctm, a[0]);
      } else if (fn === OPS.paintFormXObjectEnd) ctm = stack.pop() || ctm;
      else if (paint.has(fn)) {
        const pts = [[0, 0], [1, 0], [0, 1], [1, 1]].map(([x, y]) => vp.convertToViewportPoint(ctm[0] * x + ctm[2] * y + ctm[4], ctm[1] * x + ctm[3] * y + ctm[5]));
        const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]);
        out.push({ x0: Math.min(...xs), y0: Math.min(...ys), x1: Math.max(...xs), y1: Math.max(...ys) });
      }
    });
    return out;
  }

  /* ---------------- Bố cục trang ---------------- */
  const median = (a) => {
    if (!a.length) return 0;
    const s = a.slice().sort((x, y) => x - y);
    return s[Math.floor(s.length / 2)];
  };
  const pct = (a, q) => {
    if (!a.length) return 0;
    const s = a.slice().sort((x, y) => x - y);
    return s[Math.min(s.length - 1, Math.max(0, Math.floor(s.length * q)))];
  };
  // Dòng nhìn thấy: các từ cùng hàng (kể cả ở hai cột / phương án cùng dòng).
  function visualLines(words, units, inCell) {
    const lines = [];
    const fin = (l) => {
      l.words.sort((a, b) => a.x0 - b.x0);
      l.x0 = l.words[0].x0;
      l.x1 = Math.max(...l.words.map((w) => w.x1));
      l.y0 = Math.min(...l.words.map((w) => w.y0));
      l.y1 = Math.max(...l.words.map((w) => w.y1));
      l.h = median(l.words.map((w) => w.y1 - w.y0));
      l.cy = (l.y0 + l.y1) / 2;
      return l;
    };
    if (units) {
      // Dòng của bộ đọc (chịu được ảnh hơi nghiêng); gộp các dòng nằm cạnh nhau trên cùng một hàng.
      const us = units.map((ws) => ws.filter((w) => !w.inTable)).filter((ws) => ws.length).map((ws) => fin({ words: ws.slice() }));
      us.sort((a, b) => a.cy - b.cy);
      us.forEach((v) => {
        const m = lines.find((l) => {
          const ov = Math.min(l.y1, v.y1) - Math.max(l.y0, v.y0);
          const sideBySide = v.x0 > l.x1 - 2 || v.x1 < l.x0 + 2;
          return sideBySide && ov > Math.min(l.y1 - l.y0, v.y1 - v.y0) * 0.5;
        });
        if (m) m.words.push(...v.words), fin(m);
        else lines.push(v);
      });
      return lines.sort((a, b) => a.cy - b.cy);
    }
    const ws = words.filter((w) => inCell || !w.inTable).sort((a, b) => a.x0 - b.x0);
    ws.forEach((w) => {
      const h = w.y1 - w.y0;
      const cy = (w.y0 + w.y1) / 2;
      let best = null, bd = Infinity;
      for (const l of lines) {
        const last = l.words[l.words.length - 1];
        const lcy = (last.y0 + last.y1) / 2;
        const d = Math.abs(cy - lcy);
        if (d < Math.max(h, last.y1 - last.y0) * 0.5 && w.x0 > last.x0 && d < bd) (best = l), (bd = d);
      }
      if (best) best.words.push(w);
      else lines.push({ words: [w] });
    });
    lines.forEach(fin);
    return lines.sort((a, b) => a.cy - b.cy);
  }
  const LABEL_OPT = /^[A-D][.)]$/;
  const startsOpt = (t) => /^[A-D][.)](\s|$)/.test(t);
  // Tách dòng thành các cụm cách nhau một khoảng trống lớn (hai cột, phương án cùng dòng, mẫu “Họ và tên … Số báo danh …”).
  function segments(l, W) {
    const segs = [];
    let cur = null;
    const gapMin = Math.max(l.h * 2.6, W * 0.045);
    l.words.forEach((w, i) => {
      const prev = l.words[i - 1];
      const gap = prev ? w.x0 - prev.x1 : 0;
      const optBreak = prev && LABEL_OPT.test(w.t) && gap > l.h * 1.2 && !/^[A-D]$/.test(prev.t);
      if (!cur || gap > gapMin || optBreak) segs.push((cur = { words: [], x0: w.x0, x1: w.x1 }));
      cur.words.push(w);
      cur.x1 = Math.max(cur.x1, w.x1);
    });
    segs.forEach((s) => (s.text = s.words.map((w) => w.t).join(" ")));
    return segs;
  }
  const RX = {
    q: /^(Câu|Bài|Question)\s*\d+\s*[.:),]/i,
    part: /^(PHẦN|Phần)\s+([IVX]+|\d+)\b/,
    opt: /^[A-D][.)]\s/,
    stmt: /^[a-dđ]\)\s/,
    num: /^\(\d+\)\s/,
    bullet: /^([-–•+*]|\d+[.)])\s/
  };
  // Dựng các khối (đoạn văn, dòng có tab, bảng) của một trang.
  function layoutPage(pg) {
    const W0 = pg.w;
    const words = pg.words;
    const tables = (pg.tables || []).map((t) => gridOf(t, words)).filter(Boolean);
    const lines = visualLines(words, pg.units);
    if (!lines.length && !tables.length && !(pg.images || []).length) return { blocks: [], L: 0, R: W0 };
    const L = pct(lines.map((l) => l.x0), 0.1);
    const R = pct(lines.filter((l) => l.x1 - l.x0 > W0 * 0.4).map((l) => l.x1), 0.85) || pct(lines.map((l) => l.x1), 0.9);
    const W = Math.max(1, R - L);
    const hMed = median(lines.map((l) => l.h)) || 20;
    const gaps = [];
    for (let i = 1; i < lines.length; i++) gaps.push(lines[i].y0 - lines[i - 1].y1);
    const gMed = median(gaps.filter((g) => g > 0)) || hMed * 0.5;
    const firstQ = lines.findIndex((l) => RX.q.test(l.words.map((w) => w.t).join(" ")) || RX.part.test(l.words[0].t));
    const items = [];
    lines.forEach((l, i) => {
      l.segs = segments(l, W);
      l.text = l.words.map((w) => w.t).join(" ");
      l.top = firstQ < 0 ? i < 3 && lines.length > 6 : i < firstQ;
      items.push({ kind: "line", y: l.y0, l });
    });
    tables.forEach((t) => items.push({ kind: "table", y: t.y0, t }));
    (pg.images || []).forEach((im) => items.push({ kind: "img", y: im.y0, im }));
    items.sort((a, b) => a.y - b.y);
    const blocks = [];
    let para = null;
    const close = () => para && (blocks.push(para), (para = null));
    items.forEach((it, idx) => {
      if (it.kind === "table") {
        close();
        blocks.push({ type: "table", t: it.t, W, L });
        return;
      }
      if (it.kind === "img") {
        close();
        const im = it.im;
        const cx = (im.x0 + im.x1) / 2;
        blocks.push({ type: "img", src: im.src, ext: im.ext, w: im.w, h: im.h, frac: Math.min(1, (im.x1 - im.x0) / W), align: Math.abs(cx - (L + W / 2)) < W * 0.12 ? "center" : cx < L + W / 2 ? "left" : "right" });
        return;
      }
      const l = it.l;
      const multi = l.segs.length >= 2;
      const optRow = multi && l.segs.filter((s) => startsOpt(s.text)).length >= 2;
      const center = (l.x0 + l.x1) / 2;
      const short = l.x1 - l.x0 < W * 0.8;
      const isCenter = short && Math.abs(center - (L + W / 2)) < W * 0.045 && l.x0 - L > W * 0.06;
      const isRight = short && l.x1 > R - W * 0.03 && l.x0 - L > W * 0.3;
      if (multi && (optRow || l.top || l.segs.length >= 2)) {
        close();
        // Dòng có nhiều cụm: giữ vị trí bằng điểm dừng tab (cột tiêu đề căn giữa, phương án/biểu mẫu căn trái).
        const tabs = l.segs.map((s) => {
          const ctr = l.top && !optRow;
          // Cụm căn giữa chạm lề phải (dòng dài nhất của cột phải tiêu đề): căn phải theo lề để không tràn ra ngoài trang.
          if (ctr && s.x1 > R - W * 0.015 && s.x0 > L + W * 0.3) return { pos: 1, al: "right", words: s.words };
          let pos = ((ctr ? (s.x0 + s.x1) / 2 : s.x0) - L) / W;
          // Chừa khoảng an toàn để nửa phải của cụm căn giữa không vượt lề phải (chữ trong Word có thể rộng hơn bản gốc đôi chút).
          if (ctr) pos = Math.min(pos, 1 - ((s.x1 - s.x0) / (2 * W)) * 1.08);
          return { pos: Math.max(0, Math.min(1, pos)), al: ctr ? "center" : "left", words: s.words };
        });
        blocks.push({ type: "tabs", tabs, opt: optRow, top: l.top, y: l.y0, h: l.h });
        return;
      }
      const t = l.text;
      const marker = RX.q.test(t) || RX.part.test(t) || RX.opt.test(t) || RX.stmt.test(t) || RX.num.test(t) || RX.bullet.test(t);
      const prevLine = para && para.lastLine;
      const vgap = prevLine ? l.y0 - prevLine.y1 : 0;
      const contin =
        para && !marker && !para.center && !para.right && !isCenter && !isRight && prevLine && prevLine.x1 > R - W * 0.12 && vgap < Math.max(gMed * 2.2, hMed * 1.1) && Math.abs(l.x0 - para.contX) < W * 0.05;
      if (contin) {
        para.words.push(...l.words);
        para.lastLine = l;
        para.nLines++;
        return;
      }
      close();
      para = {
        type: "p",
        y: l.y0,
        words: l.words.slice(),
        lastLine: l,
        nLines: 1,
        center: isCenter,
        right: isRight,
        indent: !isCenter && !isRight ? Math.max(0, (l.x0 - L) / W) : 0,
        contX: L,
        gapBefore: vgap > Math.max(gMed * 2.4, hMed * 1.2),
        size: l.h / hMed,
        top: l.top
      };
      // Dòng sau (nếu nối) bắt đầu ở lề trái chung, dòng đầu có thể thụt vào.
      if (para.indent > 0.08 && !marker) para.contX = l.x0;
    });
    close();
    return { blocks, L, R, W, hMed };
  }

  // Chuẩn hoá vài lỗi đọc hay gặp ở đề: “Cầu 39” → “Câu 39”, “PHẢN II” → “PHẦN II”, “A.2” → “A.” “2”, “©)” → “c)”.
  function tidyWords(lines) {
    lines.forEach((ws) => {
      for (let i = 0; i < ws.length; i++) {
        const w = ws[i], nx = ws[i + 1];
        const bare = w.t.normalize("NFD").replace(/[\u0300-\u036f]/g, "");
        if (/^Cau$/i.test(bare) && nx && /^\d+[.:,)]?$/.test(nx.t)) w.t = w.t[0] === "c" ? "câu" : "Câu";
        if (bare === "PHAN" && nx && /^(I{1,3}|IV|V|\d)[.:]?$/.test(nx.t)) w.t = "PHẦN";
        if (i === 0 && /^[A-D],$/.test(w.t) && nx) w.t = w.t[0] + ".";
        if (i === 0 && /^_?[€©]\)?[.,]?$/.test(w.t)) w.t = "c)";
        if (/^C[âầấẩăạa]u(\d+[.:,)])$/i.test(w.t)) {
          const m = /^C[âầấẩăạa]u(\d+[.:,)])$/i.exec(w.t);
          const mid = w.x0 + (w.x1 - w.x0) * 0.55;
          ws.splice(i + 1, 0, Object.assign({}, w, { t: m[1], x0: mid }));
          Object.assign(w, { t: "Câu", x1: mid - 2 });
        }
        if (/^©\)?[,.]?$/.test(w.t)) w.t = w.t.replace("©)", "c)").replace("©", "c)");
        const g = /^([A-D])[.,]([^\s.,].*)$/.exec(w.t);
        if (g && !/^[A-D][.,][A-D][.,]?$/.test(w.t)) {
          const cut = w.x0 + Math.min(w.x1 - w.x0, (w.y1 - w.y0) * 0.9);
          ws.splice(i + 1, 0, Object.assign({}, w, { t: g[2], x0: cut + 2 }));
          Object.assign(w, { t: g[1] + ".", x1: cut });
        }
        // “Cc.3”, “C;3” giữa các phương án cùng dòng → “C.” “3”
        const g3 = /^([A-D])[a-z]?[.,:;](\S+)$/.exec(w.t);
        if (g3 && w.conf < 70 && ws.filter((x) => x !== w && /^[A-D][.)]/.test(x.t)).length >= 2) {
          const cut = w.x0 + (w.x1 - w.x0) * 0.5;
          ws.splice(i + 1, 0, Object.assign({}, w, { t: g3[2], x0: cut + 1 }));
          Object.assign(w, { t: g3[1] + ".", x1: cut, low: true });
        }
        const g2 = /^([A-D])(\d{1,2}[.,]?)$/.exec(w.t);
        if (g2 && ws.some((x) => x !== w && /^[A-D][.)]/.test(x.t))) {
          const cut = w.x0 + (w.x1 - w.x0) * 0.5;
          ws.splice(i + 1, 0, Object.assign({}, w, { t: g2[2], x0: cut + 1 }));
          Object.assign(w, { t: g2[1] + ".", x1: cut });
        }
      }
    });
  }

  // Nhãn phương án/ý bị đọc sai giữa hai nhãn đúng (B. … [rác] … D. → C.; b) … e) … d) → c)).
  function repairLabels(blocks) {
    const first = (b) => (b && b.type === "p" ? b.words[0] : null);
    const lab = (w, re) => (w ? (re.exec(w.t) || [])[1] : null);
    for (let i = 1; i + 1 < blocks.length; i++) {
      const a = first(blocks[i - 1]), w = first(blocks[i]), c = first(blocks[i + 1]);
      if (!w) continue;
      const pa = lab(a, /^([A-D])[.)]$/), pc = lab(c, /^([A-D])[.)]$/);
      if (pa && pc && pc.charCodeAt(0) - pa.charCodeAt(0) === 2 && !/^[A-D][.)]$/.test(w.t) && (w.conf < 60 || w.t.length <= 3)) {
        w.t = String.fromCharCode(pa.charCodeAt(0) + 1) + ".";
        w.low = true;
      }
      const na = lab(a, /^\((\d)\)$/), nc = lab(c, /^\((\d)\)$/);
      if (nc && Number(nc) >= 2) {
        const want = Number(nc) - 1;
        if ((na && Number(na) === want - 1 && w.t !== "(" + want + ")" && /^\(?\d?\)?$|^\S{1,2}$/.test(w.t)) || (!na && want === 1 && /^\S{1,3}$/.test(w.t) && !/^[A-Da-d][.)]$/.test(w.t) && w.conf < 80)) {
          w.t = "(" + want + ")";
          w.low = true;
        }
      }
      const sa = lab(a, /^([a-d])\)$/), sc = lab(c, /^([a-d])\)$/);
      if (sa && sc && sc.charCodeAt(0) - sa.charCodeAt(0) === 2 && !/^[a-d]\)$/.test(w.t) && (w.conf < 70 || w.t.length <= 2 || /^[a-z€©_9]{1,2}\)$/.test(w.t))) {
        w.t = String.fromCharCode(sa.charCodeAt(0) + 1) + ")";
        w.low = true;
      }
    }
  }

  /* ---------------- Một trang: đọc + phân tích ---------------- */
  async function analyzePage(canvas, raw, onProg) {
    const P0 = pix(canvas);
    const data = raw || (await ocrPage(canvas, onProg));
    const words = data.words;
    // Sửa dấu theo từng dòng của bộ đọc (giữ thứ tự đọc tự nhiên).
    if (data.ocr) {
      tidyWords(data.tlines || [words]);
      words.length = 0;
      (data.tlines || []).forEach((ws) => words.push(...ws));
      await lm();
      (data.tlines || [words]).forEach((ws) => fixLine(ws));
    }
    const dens = [];
    words.forEach((w) => {
      const s = styleOf(P0, w);
      w.rr = s.red;
      w.red = s.red >= 0.5;
      w.ul = s.ul;
      w.dens = s.dens;
      if (w.t.length >= 2) dens.push(s.dens);
      w.low = data.ocr && w.conf < 72;
      // Dòng kẻ chấm (Họ và tên: ……): bộ đọc trả về kí tự rác
      const nb = (k) => words[words.indexOf(w) + k];
      const lowRun = w.conf < 15 && ((nb(1) && nb(1).conf < 15) || (nb(-1) && nb(-1).conf < 15));
      if (data.ocr && w.conf < 55 && !/^[A-Da-d][.)]/.test(w.t) && (/[.…_]{4,}/.test(w.t) || lowRun || (!/[aeiouyàáảãạăâêôơưèéẻẽẹìíỉĩịòóỏõọùúủũụỳýỷỹỵ\d]/i.test(w.t) && w.t.length > 5))) {
        const m = w.t.match(/^([^.…_]*?[:])?/);
        w.t = (m && m[1] ? m[1] + " " : "") + "……………";
        w.low = false;
        w.dots = true;
      }
    });
    // Gộp các đoạn chấm liền nhau thành một
    if (data.ocr)
      (data.tlines || []).forEach((ws) => {
        for (let i = ws.length - 1; i > 0; i--)
          if (ws[i].dots && ws[i - 1].dots) {
            ws[i - 1].x1 = ws[i].x1;
            const j = words.indexOf(ws[i]);
            if (j >= 0) words.splice(j, 1);
            ws.splice(i, 1);
          }
      });
    // Chữ đậm: đoán theo cả dòng (độ đậm nét của từng từ không đủ tin cậy) – dòng mà hầu hết các từ đều đậm nét.
    const dMed = median(dens) || 0.2;
    if (data.ocr)
      (data.tlines || []).forEach((ws) => {
        const long = ws.filter((w) => w.t.length >= 2);
        const heavy = long.filter((w) => w.dens > dMed * 1.3).length;
        const bold = long.length >= 2 && heavy / long.length >= 0.75;
        ws.forEach((w) => (w.b = bold));
      });
    const imgs = (data.images || []).map((b) => {
      const w = Math.round(b.x1 - b.x0), h = Math.round(b.y1 - b.y0);
      const c = document.createElement("canvas");
      c.width = w;
      c.height = h;
      c.getContext("2d").drawImage(canvas, b.x0, b.y0, w, h, 0, 0, w, h);
      const png = w * h < 250000;
      return Object.assign({}, b, { w, h, src: c.toDataURL(png ? "image/png" : "image/jpeg", 0.9), ext: png ? "png" : "jpg" });
    });
    const inImg = (t) => imgs.some((im) => {
      const ix = Math.min(t.x1, im.x1) - Math.max(t.x0, im.x0), iy = Math.min(t.y1, im.y1) - Math.max(t.y0, im.y0);
      return ix > 0 && iy > 0 && ix * iy > 0.3 * (t.x1 - t.x0) * (t.y1 - t.y0);
    });
    const tables = findTables(rules(P0)).filter((t) => !inImg(t));
    const pg = { w: canvas.width, h: canvas.height, words, tables, units: data.tlines, images: imgs };
    const lay = layoutPage(pg);
    repairLabels(lay.blocks);
    return Object.assign(pg, lay, { ocr: data.ocr, conf: data.ocr ? Math.round(words.reduce((a, w) => a + w.conf, 0) / Math.max(1, words.length)) : 100 });
  }

  /* ---------------- Tệp đầu vào → các trang ---------------- */
  async function pagesOf(file, onStep) {
    const n = (file.name || "").toLowerCase();
    if (n.endsWith(".pdf") || file.type === "application/pdf") {
      await u.loadScript("js/vendor/pdfjs/pdf.min.js");
      const lib = window.pdfjsLib;
      lib.GlobalWorkerOptions.workerSrc = new URL("js/vendor/pdfjs/pdf.worker.min.js", document.baseURI).href;
      let pdf;
      try {
        pdf = await lib.getDocument({ data: new Uint8Array(await file.arrayBuffer()), isEvalSupported: false }).promise;
      } catch (e) {
        throw new Error(/password/i.test(e && e.name + e.message) ? "PDF có mật khẩu – mở khoá rồi tải lên lại." : "Không mở được tệp PDF " + file.name + ".");
      }
      const out = [];
      for (let i = 1; i <= pdf.numPages; i++) {
        const page = await pdf.getPage(i);
        const vp1 = page.getViewport({ scale: 1 });
        // Trang là ảnh chụp/quét: dựng đúng cỡ ảnh gốc (đọc chữ chính xác nhất), ảnh nhỏ phóng lên ~1300 px như ảnh thường.
        let imgW = 0, ol = null;
        try {
          ol = await page.getOperatorList();
          ol.fnArray.forEach((fn, k) => {
            if (fn === lib.OPS.paintImageXObject || fn === lib.OPS.paintJpegXObject) imgW = Math.max(imgW, Number(ol.argsArray[k][1]) || 0);
          });
        } catch (e) {}
        const target = imgW ? (imgW < 1100 ? 1300 : imgW > 2400 ? 2200 : imgW) : 1450;
        const scale = Math.min(3.5, Math.max(1, target / vp1.width));
        const vp = page.getViewport({ scale });
        const c = document.createElement("canvas");
        c.width = Math.round(vp.width);
        c.height = Math.round(vp.height);
        const g = c.getContext("2d", { willReadFrequently: true });
        g.fillStyle = "#fff";
        g.fillRect(0, 0, c.width, c.height);
        await page.render({ canvasContext: g, viewport: vp }).promise;
        const t = await pdfTextPage(page, vp1, scale);
        const chars = t.words.reduce((a, w) => a + w.t.length, 0);
        // Trang có lớp chữ: giữ lại các hình ảnh (ảnh tư liệu, sơ đồ…) để đưa vào Word đúng vị trí.
        if (ol && chars >= 60) {
          try {
            const pageA = c.width * c.height;
            t.images = imageBoxes(ol, lib.OPS, vp)
              .map((b) => ({ x0: Math.max(0, b.x0), y0: Math.max(0, b.y0), x1: Math.min(c.width, b.x1), y1: Math.min(c.height, b.y1) }))
              .filter((b) => b.x1 - b.x0 >= 28 * scale && b.y1 - b.y0 >= 28 * scale && (b.x1 - b.x0) * (b.y1 - b.y0) < pageA * 0.8);
          } catch (e) {
            t.images = [];
          }
        }
        out.push({ name: `${file.name} · trang ${i}`, canvas: c, raw: chars >= 60 ? t : null });
        onStep && onStep(i, pdf.numPages);
      }
      pdf.destroy && pdf.destroy();
      return out;
    }
    const img = await loadImage(file);
    return [{ name: file.name, canvas: toCanvas(img, img.naturalWidth, img.naturalHeight), raw: null }];
  }

  /* ---------------- Đề kiểm tra: câu hỏi, đáp án, thứ tự trang ---------------- */
  const txt = (ws) => ws.reduce((s, w, i) => s + (i && !w.d ? " " : "") + w.t, ""); // w.d: dính liền chữ trước (có ở bản đã sửa, xem js/core/suavanban.js)
  const blockText = (b) => (b.type === "p" ? txt(b.words) : b.type === "tabs" ? b.tabs.map((t) => txt(t.words)).join("  ") : "");
  function pageKey(pg) {
    const all = pg.blocks.map(blockText).join("\n");
    const head = /SỞ\s*GD|SỞ GIÁO DỤC|KHẢO SÁT|KIỂM TRA|ĐỀ THI|Họ và tên|Thời gian làm bài/i.test(pg.blocks.slice(0, 8).map(blockText).join(" "));
    const qs = [...all.matchAll(/(?:^|\n|\s{2})Câu\s*(\d+)\s*[.:),]/g)].map((m) => Number(m[1]));
    const tf = /(^|\n)\s*[a-d]\)\s/m.test(all) && !/(^|\n|\s{2})[A-D][.)]\s/.test(all);
    const partM = [...all.matchAll(/PHẦN\s+([IVX]+|\d+)/g)];
    const roman = { I: 1, II: 2, III: 3, IV: 4 };
    const firstPartPos = partM.length ? all.indexOf(partM[0][0]) : -1;
    const firstQPos = qs.length ? all.search(/Câu\s*\d+\s*[.:),]/) : -1;
    let part = 0;
    if (partM.length && (firstQPos < 0 || firstPartPos < firstQPos)) part = roman[partM[0][1]] || Number(partM[0][1]) || 1;
    return { head, firstQ: qs.length ? qs[0] : null, tf, part, qs };
  }
  // Xếp lại thứ tự ảnh theo phần và số câu (ảnh chụp thường bị lẫn thứ tự).
  function autoOrder(pages) {
    const keys = pages.map(pageKey);
    const exam = keys.filter((k) => k.qs.length).length >= Math.max(2, pages.length * 0.5);
    if (!exam || pages.length < 2) return { order: pages.map((_, i) => i), changed: false };
    const tfPart = Math.max(2, ...keys.filter((k) => k.part && k.tf).map((k) => k.part));
    const sk = keys.map((k, i) => {
      const part = k.head ? 0 : k.part || (k.tf ? tfPart : 1);
      return { i, a: k.head ? 0 : 1, part, q: k.firstQ == null ? 1e9 : k.firstQ };
    });
    const order = sk.slice().sort((x, y) => x.a - y.a || x.part - y.part || x.q - y.q || x.i - y.i).map((s) => s.i);
    return { order, changed: order.some((v, i) => v !== i) };
  }

  // Ghép các trang theo thứ tự, nối đoạn bị ngắt giữa hai trang, tách câu hỏi và nhận đáp án.
  // Dòng đầu trang / chân trang lặp lại ở nhiều trang (“Mã đề thi: 1117 – Trang 3/8”, số trang): không đưa vào thân văn bản.
  function runningHeads(pages) {
    if (pages.length < 2) return new Set();
    const key = (b) => blockText(b).toLowerCase().replace(/\d+/g, "#").replace(/\s+/g, " ").trim();
    const edge = (pg, b) => {
      const y = b.type === "p" ? b.y : b.y;
      return y == null || !pg.h ? true : y < pg.h * 0.1 || y > pg.h * 0.88;
    };
    const cand = new Map();
    pages.forEach((pg, pi) => {
      const bs = pg.blocks.filter((b) => b.type === "p" || b.type === "tabs");
      const ends = new Set(bs.slice(0, 2).concat(bs.slice(-2)));
      ends.forEach((b) => {
        const k = key(b);
        if (!k || k.length > 120 || !edge(pg, b)) return;
        if (!cand.has(k)) cand.set(k, { pages: new Set(), blocks: [] });
        cand.get(k).pages.add(pi);
        cand.get(k).blocks.push(b);
      });
    });
    const drop = new Set();
    cand.forEach((v) => {
      if (v.pages.size >= 2 && v.pages.size >= pages.length * 0.5) v.blocks.forEach((b) => drop.add(b));
    });
    return drop;
  }
  function buildDoc(pages, opt) {
    const blocks = [];
    const heads = runningHeads(pages);
    // Mỗi chữ nhớ mình thuộc trang nào, để lúc sửa còn chỉ lại đúng chỗ trên ảnh gốc
    pages.forEach((pg, pi) => pg.blocks.forEach((b) => (b.type === "p" ? b.words : b.type === "tabs" ? b.tabs.flatMap((t) => t.words) : b.type === "table" ? b.t.cells.flatMap((c) => c.words) : []).forEach((w) => (w.pg = pi))));
    pages.forEach((pg, pi) => {
      pg.blocks.filter((b) => !heads.has(b)).forEach((b, bi) => {
        const prev = blocks[blocks.length - 1];
        // Đoạn cuối trang trước tràn sang đầu trang sau (không bắt đầu bằng dấu hiệu câu/phương án).
        if (bi === 0 && pi > 0 && prev && prev.type === "p" && b.type === "p" && !b.center && !b.right) {
          const t = txt(b.words);
          const pt = txt(prev.words);
          const marker = RX.q.test(t) || RX.part.test(t) || RX.opt.test(t) || RX.stmt.test(t) || RX.num.test(t) || RX.bullet.test(t);
          if (!marker && !/[.?!:”"]$/.test(pt) && (/^[(“"]/.test(t) || (t[0] && t[0] !== t[0].toUpperCase()))) {
            prev.words = prev.words.concat(b.words);
            return;
          }
        }
        blocks.push(Object.assign({ page: pi }, b));
      });
    });
    const doc = { blocks, exam: laDe(blocks, opt.mode), answers: null, warn: [] };
    if (doc.exam) doc.answers = answersOf(blocks, doc.warn);
    return doc;
  }
  const laDe = (blocks, mode) => mode === "de" || (mode !== "vb" && blocks.map(blockText).filter((t) => RX.q.test(t)).length >= 3);

  /* ---------------- Bản để sửa trực tiếp ----------------
     Đổi văn bản vừa dựng sang dạng gọn cho js/core/suavanban.js: nhãn câu, phương án đã in đậm sẵn; ô bảng thành các đoạn; mỗi chữ mang chỗ của nó trên ảnh gốc. ma: mã của từng trang. */
  const gonChu = (ws, exam, ma) => {
    const V = L360.SuaVB;
    return V.chu(V.manh(styleExam(ws, exam).map((w) => {
      const o = { t: String(w.t).replace(/\u00a0/g, " ").replace(/[\u200b\ufeff]/g, "") };
      ["b", "i", "red", "ul", "d", "gc"].forEach((k) => w[k] && (o[k] = 1));
      if (w.low || w.fix) o.low = 1;
      if (w.g) o.g = w.g; else if (ma && w.pg != null && w.x0 != null) o.g = [ma[w.pg], Math.round(w.x0), Math.round(w.y0), Math.round(w.x1), Math.round(w.y1)];
      return o;
    }).filter((o) => o.t || !ma)));
  };
  function dungSua(doc, ma) {
    const W = (ws) => gonChu(ws, doc.exam, ma);
    doc.blocks = doc.blocks.map((b) => {
      const o = { type: b.type, id: L360.SuaVB.maMoi(), page: b.page, tr: ma[b.page], kieu: 1 };
      if (b.type === "p") return Object.assign(o, { words: W(b.words), center: !!b.center, right: !!b.right, indent: b.indent || 0, size: b.size || 1, gapBefore: !!b.gapBefore, nLines: b.nLines || 1 });
      if (b.type === "tabs") return Object.assign(o, { opt: !!b.opt, tabs: b.tabs.map((t) => ({ pos: t.pos, al: t.al, words: W(t.words) })) });
      if (b.type === "img") return Object.assign(o, { src: b.src, ext: b.ext, w: b.w, h: b.h, frac: b.frac, align: b.align });
      // Bảng: xếp ô theo hàng rồi cột, chỗ khuyết thêm ô trống để gõ được
      const t = b.t, cells = [], co = new Set();
      for (let r = 0; r < t.nr; r++)
        for (let c = 0; c < t.nc; c++) {
          const x = t.cells.find((y) => y.r0 <= r && y.r1 >= r && y.c0 <= c && y.c1 > c);
          if (x && co.has(x)) continue;
          if (x) co.add(x);
          const P = x ? cellParas(x).map(W) : [];
          cells.push({ r0: x ? x.r0 : r, r1: x ? x.r1 : r, c0: x ? x.c0 : c, c1: x ? x.c1 : c + 1, paras: P.length ? P : [[]] });
        }
      return Object.assign(o, { W: b.W, L: b.L, t: { nr: t.nr, nc: t.nc, cols: t.cols, cells } });
    });
    return doc;
  }
  /** Đổi “Đề kiểm tra / Văn bản thường” khi đã sửa: giữ mọi chỗ sửa, chỉ in đậm thêm nhãn câu, phương án nếu chuyển thành đề */
  function doiLoai(doc, mode) {
    const de = laDe(doc.blocks, mode);
    if (de && !doc.exam) doc.blocks = doc.blocks.map((b) => (b.type === "p" ? Object.assign({}, b, { words: gonChu(b.words, true) }) : b.type === "tabs" ? Object.assign({}, b, { tabs: b.tabs.map((t) => Object.assign({}, t, { words: gonChu(t.words, true) })) }) : b));
    doc.exam = de;
    return doc.blocks;
  }
  /** Tính lại đáp án và chỗ cần kiểm tra theo văn bản đang có.
      doc.da: ô đáp án thầy cô tự điền { "mc|PHẦN I|3|": "B" }, luôn thắng · doc.moKhoa: đề chưa có đáp án nhưng thầy cô mở bảng để điền */
  const khoaDa = (loai, x, k = "") => [loai, x.part || "", x.n, k].join("|");
  function tinhLai(doc) {
    const warn = [], A = (doc.answers = doc.exam ? answersOf(doc.blocks, warn) : null), da = doc.da || {}, tay = new Set();
    if (A) {
      if (A.none && (doc.moKhoa || Object.values(da).some(Boolean))) { A.none = false; warn.length = 0; A.tf.forEach((x) => x.v.forEach((y) => (y.v = ""))); }
      const lay = (loai, x, k, dat) => { const v = da[khoaDa(loai, x, k)]; if (v == null) return; dat(v); tay.add(`${x.part ? x.part + " – " : ""}Câu ${x.n}:`); };
      A.mc.forEach((x) => lay("mc", x, "", (v) => { x.ans = v; x.note = ""; }));
      A.tf.forEach((x) => x.v.forEach((y) => lay("tf", x, y.k, (v) => (y.v = v))));
      A.sa.forEach((x) => lay("sa", x, "", (v) => (x.ans = v)));
    }
    doc.warn = warn.filter((w) => !tay.has(w.slice(0, w.indexOf(":") + 1)));
    return doc;
  }
  /** Dòng mới gõ, mới tách bắt đầu bằng “Câu 5.”, “B.”, “a)”, “PHẦN II”: in đậm nhãn */
  const nhan = (ws) => styleExam(ws, true);
  // Chữ dính liền gộp làm một, bỏ dấu cách thừa: phần nhận câu, đáp án ở dưới chỉ xét từng chữ trọn vẹn
  const chuTron = (ws) => { const r = []; ws.forEach((w) => { if (!w.t) return; const c = r[r.length - 1]; if (c && w.d) { c.t += w.t; ["red", "ul"].forEach((k) => (w[k] || (k === "ul" && w.gc)) && (c[k] = 1)); } else r.push(Object.assign({}, w, w.gc ? { ul: 1 } : {})); }); return r; };
  // Đếm tỉ lệ chữ đỏ / gạch chân trong một nhóm từ (bỏ nhãn A. a) (1)).
  const share = (ws, k) => {
    const body = ws.filter((w, i) => !(i === 0 && /^([A-Da-d][.)]|\(\d+\))$/.test(w.t)));
    const n = body.reduce((a, w) => a + w.t.length, 0);
    return n ? body.filter((w) => w[k]).reduce((a, w) => a + w.t.length, 0) / n : 0;
  };
  function answersOf(blocks, warn) {
    const qs = [];
    let part = { name: "", idx: 0 }, q = null, nPart = 0;
    const units = []; // các đơn vị có nhãn: phương án, ý đúng/sai, nhận định, dòng đáp án
    blocks.forEach((b) => {
      if (b.type === "table" || b.type === "img") {
        if (q) q.units.push({ kind: b.type, b });
        return;
      }
      const chunks0 = (b.type === "p" ? [b.words] : b.tabs.map((t) => t.words)).map(chuTron);
      // Phương án viết liền trên một dòng (“A. … B. … C. … D. …” chỉ cách bằng dấu cách/tab ngắn) → tách từng phương án.
      const chunks = [];
      chunks0.forEach((ws) => {
        const cut = [];
        let want = null;
        ws.forEach((w, i) => {
          const m = /^([A-D])[.)]$/.exec(w.t);
          if (!m) return;
          if (want === null ? true : m[1] === want) {
            if (want === null && i > 0 && !/[.?:!)”"]$/.test(ws[i - 1].t)) return;
            cut.push(i);
            want = String.fromCharCode(m[1].charCodeAt(0) + 1);
          }
        });
        if (cut.length < 2) return chunks.push(ws);
        let prev = 0;
        cut.forEach((i) => {
          if (i > prev) chunks.push(ws.slice(prev, i));
          prev = i;
        });
        chunks.push(ws.slice(prev));
      });
      chunks.forEach((ws) => {
        const t = txt(ws);
        if (/^[-–—_*.\s]*HẾT[-–—_*.\s]*$/.test(t)) return void (q = null); // hết đề: phần sau không thuộc câu nào
        const pm = RX.part.exec(t);
        if (pm && b.type === "p") {
          nPart++;
          part = { name: t.match(/^PHẦN\s+[IVX\d]+/i)[0].toUpperCase(), idx: nPart, title: t };
          q = null;
          return;
        }
        const qm = /^(?:Câu|Bài|Question)\s*(\d+)\s*[.:),]/i.exec(t);
        if (qm) {
          q = { n: Number(qm[1]), part: part.name, pidx: part.idx, units: [], stem: [ws] };
          qs.push(q);
          // phương án có thể nằm ngay trên dòng câu hỏi
          return;
        }
        if (!q) return;
        const om = /^([A-D])[.)]/.exec(t), sm = /^([a-d])\)/.exec(t), nm = /^\((\d+)\)/.exec(t);
        if (om) q.units.push({ kind: "opt", key: om[1], ws });
        else if (sm) q.units.push({ kind: "stmt", key: sm[1], ws });
        else if (nm) q.units.push({ kind: "num", key: nm[1], ws });
        else {
          const last = q.units[q.units.length - 1];
          if (last && last.kind !== "table" && last.kind !== "img" && b.type === "p") last.ws = last.ws.concat(ws);
          else q.stem.push(ws);
        }
      });
    });
    const out = { mc: [], tf: [], sa: [] };
    qs.forEach((q) => {
      const opts = q.units.filter((x) => x.kind === "opt");
      const stm = q.units.filter((x) => x.kind === "stmt");
      const nums = q.units.filter((x) => x.kind === "num");
      const mark = (x) => share(x.ws, "red") >= 0.5 || share(x.ws, "ul") >= 0.6 || (x.ws[0] && (x.ws[0].red || x.ws[0].ul) && /^[A-Da-d][.)]$/.test(x.ws[0].t));
      const id = { part: q.part, pidx: q.pidx, n: q.n };
      if (opts.length >= 2) {
        const ok = opts.filter(mark).map((x) => x.key);
        let ans = ok.length === 1 ? ok[0] : "";
        let note = "";
        if (!ok.length && nums.length >= 2) {
          // “Số nhận định đúng/không đúng là” – đếm các nhận định tô đỏ (đúng).
          const stemT = q.stem.map(txt).join(" ") + " " + nums.map((x) => txt(x.ws)).join(" ");
          // Các nhận định đánh số liên tiếp (1)…(n): lấy n theo nhận định cuối (phòng khi bộ đọc bỏ sót một nhãn).
          const lastNo = Number(nums[nums.length - 1].key) || 0;
          const total = Math.max(nums.length, lastNo <= 9 ? lastNo : 0);
          const nTrue = nums.filter(mark).length, nFalse = total - nTrue;
          const want = /không\s+đúng|sai/i.test(stemT.slice(-200)) ? nFalse : /đúng/i.test(stemT.slice(-200)) ? nTrue : null;
          if (want != null && nTrue > 0) {
            const hit = opts.find((x) => Number((txt(x.ws).match(/\d+/) || [])[0]) === want);
            if (hit) (ans = hit.key), (note = `suy từ ${nTrue} nhận định tô đỏ`);
          }
        }
        if (ok.length > 1) warn.push(`${q.part ? q.part + " – " : ""}Câu ${q.n}: có ${ok.length} phương án được đánh dấu (${ok.join(", ")}).`);
        if (!ans && ok.length !== 1) warn.push(`${q.part ? q.part + " – " : ""}Câu ${q.n}: chưa thấy phương án nào tô đỏ / gạch chân – điền vào bảng đáp án ở cuối khung.`);
        out.mc.push(Object.assign(id, { ans, note }));
      } else if (stm.length >= 2) {
        const v = stm.map((x) => ({ k: x.key, v: mark(x) ? "Đ" : "S" }));
        if (!v.some((x) => x.v === "Đ")) warn.push(`${q.part ? q.part + " – " : ""}Câu ${q.n}: không ý nào tô đỏ – đang ghi tất cả là Sai, kiểm tra lại.`);
        out.tf.push(Object.assign(id, { v }));
      } else {
        // Trả lời ngắn / tự luận: phần chữ đỏ hoặc dòng “Đáp án: …”
        const allWs = q.stem.flat().concat(q.units.flatMap((x) => x.ws || []));
        const redT = allWs.filter((w) => w.red).map((w) => w.t).join(" ").trim();
        const dm = q.stem.concat(q.units.map((x) => x.ws || [])).map((ws) => /Đáp án\s*[:：]\s*(.+)$/i.exec(txt(ws))).find(Boolean);
        const ans = (dm && dm[1].trim()) || redT;
        if (ans || q.pidx) out.sa.push(Object.assign(id, { ans }));
      }
    });
    // Đề không có đánh dấu đáp án nào (bản đề phát cho học sinh): không sinh bảng đáp án “toàn ? / toàn S” gây hiểu nhầm.
    out.none = !out.mc.some((x) => x.ans) && !out.tf.some((x) => x.v.some((y) => y.v === "Đ")) && !out.sa.some((x) => x.ans);
    if (out.none && qs.length) {
      warn.length = 0;
      warn.push("Không thấy phương án nào được tô đỏ hoặc gạch chân – đây có vẻ là đề chưa có đáp án, nên tệp Word không kèm bảng đáp án.");
    }
    return out;
  }

  // Các dòng trong một ô bảng → đoạn (dòng bắt đầu bằng “-”, “+”, “•” mở đoạn mới, còn lại nối tiếp).
  function cellParas(cell) {
    if (cell.paras) return cell.paras;
    const out = [];
    visualLines(cell.words, null, true).forEach((l) => {
      if (!out.length || /^[-–+•*]/.test(l.words[0].t)) out.push(l.words.slice());
      else out[out.length - 1].push(...l.words);
    });
    return out;
  }

  /* ---------------- Đoạn chữ cùng kiểu ---------------- */
  function runsOf(ws, opt) {
    const runs = [];
    ws.forEach((w, i) => {
      const st = {
        b: !!w.b,
        it: !!w.i,
        red: !!w.red && opt.keepMarks,
        ul: (!!w.ul && opt.keepMarks) || !!w.gc,
        low: !!(w.low || w.fix)
      };
      const sp = i && !w.d ? " " : "";
      const last = runs[runs.length - 1];
      if (last && last.b === st.b && last.it === st.it && last.red === st.red && last.ul === st.ul && last.low === st.low) last.t += sp + w.t;
      else if (last && sp && st.ul && !last.ul) (last.t += sp), runs.push(Object.assign({ t: w.t }, st)); // dấu cách trước chữ gạch chân thì không gạch
      else runs.push(Object.assign({ t: (last ? sp : "") + w.t }, st));
    });
    return runs;
  }
  // Nhãn câu/phương án in đậm như đề chuẩn; dòng “PHẦN …” đậm đến hết phần ghi điểm.
  function styleExam(ws, exam) {
    if (!exam || !ws.length) return ws;
    const t = txt(ws);
    const out = ws.map((w) => Object.assign({}, w));
    if (RX.q.test(t)) {
      for (let i = 0; i < out.length && i < 3; i++) {
        out[i].b = true;
        if (/[.:)]$/.test(out[i].t)) break;
      }
    } else if (RX.opt.test(t) || RX.stmt.test(t) || RX.num.test(t)) out[0].b = true;
    else if (RX.part.test(t)) {
      for (let i = 0; i < out.length; i++) {
        out[i].b = true;
        if (/điểm\)\.?$/.test(out[i].t) || (i > 2 && /\.$/.test(out[i].t) && !/\d\.$/.test(out[i].t))) break;
      }
    }
    return out;
  }
  // Bảng đáp án ở cuối khung xem trước; ô nào cũng sửa được (js/pages/anhword.js lo phần gõ)
  function keyHtml(doc) {
    const A = doc.answers;
    if (!A || A.none || (!A.mc.length && !A.tf.length && !A.sa.length)) return "";
    const nhom = (arr) => arr.reduce((m, x) => (m.has(x.part) || m.set(x.part, []), m.get(x.part).push(x), m), new Map());
    const o = (loai, x, v, k, note) => `<input class="aw-da" data-loai="${loai}" data-da="${u.esc(khoaDa(loai, x, k))}" value="${u.esc(v || "")}" placeholder="?" autocomplete="off" autocorrect="off" spellcheck="false"${loai === "tf" ? ' inputmode="none"' : ""}${loai === "sa" ? ` size="${Math.max(8, String(v || "").length + 1)}"` : ""}${note ? ` title="${u.esc(note)}"` : ""} aria-label="Đáp án câu ${x.n}${k ? ` ý ${k}` : ""}">`;
    let h = `<h3 class="aw-keyh">ĐÁP ÁN</h3>`;
    nhom(A.mc).forEach((arr, p) => {
      h += `<p><b>${u.esc(p || "Trắc nghiệm nhiều phương án")}</b></p><table class="aw-tbl key"><tbody>`;
      for (let i = 0; i < arr.length; i += 10) {
        const s = arr.slice(i, i + 10);
        h += `<tr><th>Câu</th>${s.map((x) => `<th>${x.n}</th>`).join("")}</tr><tr><th>Đáp án</th>${s.map((x) => `<td>${o("mc", x, x.ans, "", x.note)}</td>`).join("")}</tr>`;
      }
      h += `</tbody></table>`;
    });
    nhom(A.tf).forEach((arr, p) => {
      h += `<p><b>${u.esc(p || "Trắc nghiệm đúng sai")}</b></p><table class="aw-tbl key"><tbody><tr><th>Câu</th><th>a)</th><th>b)</th><th>c)</th><th>d)</th></tr>`;
      arr.forEach((x) => (h += `<tr><th>${x.n}</th>${["a", "b", "c", "d"].map((k) => { const y = x.v.find((z) => z.k === k); return `<td>${y ? o("tf", x, y.v, k) : ""}</td>`; }).join("")}</tr>`));
      h += `</tbody></table>`;
    });
    nhom(A.sa).forEach((arr, p) => {
      if (!doc.moKhoa && !arr.some((x) => x.ans)) return;
      h += `<p><b>${u.esc(p || "Trả lời ngắn")}</b></p><table class="aw-tbl key"><tbody><tr><th>Câu</th><th>Đáp án</th></tr>${arr.map((x) => `<tr><th>${x.n}</th><td>${o("sa", x, x.ans)}</td></tr>`).join("")}</tbody></table>`;
    });
    return h;
  }

  /* ---------------- Xuất Word ---------------- */
  async function docx(doc, opt) {
    await u.loadScript("js/vendor/docx.umd.js");
    const D = window.docx;
    const FONT = "Times New Roman";
    const PAGE_W = 11906, ML = 1134, MR = 850; // A4, lề trái 2 cm, phải 1,5 cm
    const TW = PAGE_W - ML - MR;
    const runs = (ws, extra, kieu) =>
      runsOf(kieu ? ws : styleExam(ws, doc.exam), opt).map(
        (r) => new D.TextRun(Object.assign({ text: r.t, bold: r.b, italics: r.it || undefined, underline: r.ul ? {} : undefined, color: r.red ? "FF0000" : undefined, font: FONT, size: 24 }, extra || {}))
      );
    const kids = [];
    const P = (o) => new D.Paragraph(Object.assign({ spacing: { after: 40, line: 264 } }, o));
    doc.blocks.forEach((b) => {
      if (b.type === "p") {
        const al = b.center ? D.AlignmentType.CENTER : b.right ? D.AlignmentType.RIGHT : b.nLines > 1 ? D.AlignmentType.JUSTIFIED : D.AlignmentType.LEFT;
        const size = b.size > 1.25 ? 28 : 24;
        kids.push(
          P({
            alignment: al,
            indent: b.indent > 0.02 && !b.center && !b.right ? { firstLine: Math.round(Math.min(0.15, b.indent) * TW) } : undefined,
            spacing: { before: b.gapBefore ? 120 : 0, after: 40, line: 264 },
            children: runs(b.words, { size }, b.kieu)
          })
        );
      } else if (b.type === "img") {
        const bin = atob(b.src.split(",")[1]);
        const data = new Uint8Array(bin.length);
        for (let i = 0; i < bin.length; i++) data[i] = bin.charCodeAt(i);
        const wPx = Math.max(40, Math.round((Math.min(1, b.frac) * TW) / 15));
        kids.push(
          P({
            alignment: b.align === "center" ? D.AlignmentType.CENTER : b.align === "right" ? D.AlignmentType.RIGHT : D.AlignmentType.LEFT,
            // Đoạn chứa ảnh: không đặt giãn dòng cố định (nếu không ảnh bị cắt còn một dòng).
            spacing: { before: 60, after: 60 },
            children: [new D.ImageRun({ type: b.ext === "png" ? "png" : "jpg", data, transformation: { width: wPx, height: Math.round((wPx * b.h) / Math.max(1, b.w)) } })]
          })
        );
      } else if (b.type === "tabs") {
       xepPhuongAn(b, (ws) => runsOf(b.kieu ? ws : styleExam(ws, doc.exam), opt), TW / 15).forEach((b) => {
        const stops = b.tabs.map((t) => ({ type: t.al === "center" ? D.TabStopType.CENTER : t.al === "right" ? D.TabStopType.RIGHT : D.TabStopType.LEFT, position: Math.round(t.pos * TW) })).filter((s) => s.position > 20);
        const ch = [];
        b.tabs.forEach((t, i) => {
          if (i || t.pos * TW > 20) ch.push(new D.TextRun({ text: "\t", font: FONT, size: 24 }));
          ch.push(...runs(t.words, null, b.kieu));
        });
        kids.push(P({ tabStops: stops, children: ch }));
       });
      } else if (b.type === "table") {
        const t = b.t;
        // Bảng giữ đúng bề rộng so với lề như bản gốc (ô “Mã đề thi” nhỏ ở bên phải không bị kéo hết chiều ngang).
        const span0 = Math.max(1, t.cols[t.cols.length - 1] - t.cols[0]);
        const frac = b.W ? Math.min(1, span0 / b.W) : 1;
        const tblW = frac > 0.85 ? TW : Math.round(frac * TW);
        const midX = (t.cols[0] + t.cols[t.cols.length - 1]) / 2;
        const tAlign = frac > 0.85 || !b.W ? undefined : Math.abs(midX - (b.L + b.W / 2)) < b.W * 0.1 ? D.AlignmentType.CENTER : midX > b.L + b.W / 2 ? D.AlignmentType.RIGHT : undefined;
        const widths = [];
        for (let c = 0; c < t.nc; c++) widths.push(Math.max(300, Math.round(((t.cols[c + 1] - t.cols[c]) / span0) * tblW)));
        const rows = [];
        for (let r = 0; r < t.nr; r++) {
          const cells = [];
          for (let c = 0; c < t.nc; ) {
            const cell = t.cells.find((x) => x.r0 <= r && x.r1 >= r && x.c0 <= c && x.c1 > c);
            const span = cell ? cell.c1 - cell.c0 : 1;
            const w = widths.slice(c, c + span).reduce((a, x) => a + x, 0);
            const paras = cell && cell.r0 === r ? cellParas(cell).map((ws) => P({ children: runs(ws, null, b.kieu) })) : [P({ children: [] })];
            cells.push(
              new D.TableCell({
                children: paras.length ? paras : [P({ children: [] })],
                columnSpan: span > 1 ? span : undefined,
                verticalMerge: cell && cell.r1 > cell.r0 ? (cell.r0 === r ? D.VerticalMergeType.RESTART : D.VerticalMergeType.CONTINUE) : undefined,
                width: { size: w, type: D.WidthType.DXA }
              })
            );
            c += span;
          }
          rows.push(new D.TableRow({ children: cells }));
        }
        kids.push(new D.Table({ rows, columnWidths: widths, alignment: tAlign, width: { size: widths.reduce((a, x) => a + x, 0), type: D.WidthType.DXA } }));
        kids.push(P({ children: [] }));
      }
    });
    if (doc.exam && opt.key) kids.push(...keyDocx(doc, D, P, FONT, TW));
    const d = new D.Document({
      creator: "Lesson 360° Studio",
      styles: { default: { document: { run: { font: FONT, size: 24 } } } },
      sections: [{ properties: { page: { size: { width: PAGE_W, height: 16838 }, margin: { top: 850, bottom: 850, left: ML, right: MR } } }, children: kids }]
    });
    return u.sachDocx(await D.Packer.toBlob(d));
  }
  // Dòng nhiều phương án (A. … B. … C. … D. …) có phương án dài hơn cột của nó thì Word đẩy lệch cả dòng: xếp lại hai phương án một dòng, vẫn dài thì mỗi phương án một dòng
  let thuoc = null;
  const beRong = (runs, be) => { // so với bề ngang phần chữ của tờ giấy (be, tính bằng điểm ảnh)
    thuoc = thuoc || document.createElement("canvas").getContext("2d");
    return runs.reduce((a, r) => { thuoc.font = `${r.it ? "italic " : ""}${r.b ? "700 " : ""}16px "Times New Roman","Liberation Serif",Tinos,serif`; return a + thuoc.measureText(r.t).width; }, 0) / be;
  };
  function xepPhuongAn(b, runs, rongPx) {
    const T = b.tabs, dai = T.map((t) => beRong(runs(t.words), rongPx));
    if (T.length < 2 || T.some((t) => t.al !== "left" || !/^\s*[A-F][.)]/.test(txt(t.words))) || !T.some((t, i) => t.pos + dai[i] > (T[i + 1] ? T[i + 1].pos - 0.006 : 1.002))) return [b];
    const dau = T[0].pos, dong = (l) => Object.assign({}, b, { tabs: l });
    if (T.length > 2 && dai.every((x) => x < (1 - dau) / 2 - 0.01)) return T.reduce((r, t, i) => (i % 2 ? r[r.length - 1].push(Object.assign({}, t, { pos: dau + (1 - dau) / 2 })) : r.push([Object.assign({}, t, { pos: dau })]), r), []).map(dong);
    return T.map((t) => dong([Object.assign({}, t, { pos: dau })]));
  }
  function keyDocx(doc, D, P, FONT, TW) {
    const A = doc.answers;
    if (!A || A.none || (!A.mc.length && !A.tf.length && !A.sa.length)) return [];
    const out = [new D.Paragraph({ pageBreakBefore: true, alignment: D.AlignmentType.CENTER, spacing: { after: 160 }, children: [new D.TextRun({ text: "ĐÁP ÁN", bold: true, font: FONT, size: 28 })] })];
    const T = (t, o) => new D.TextRun(Object.assign({ text: String(t), font: FONT, size: 24 }, o || {}));
    const cell = (t, o) => new D.TableCell({ children: [new D.Paragraph({ alignment: D.AlignmentType.CENTER, children: [T(t, o)] })], width: (o && o.w) || undefined });
    const table = (rows, n) => {
      // cột đầu (“Câu”, “Đáp án”) rộng hơn để không xuống dòng
      const first = n > 2 ? Math.round(TW / (n + 0.8)) * 1.8 : Math.floor(TW / n);
      const w = Math.floor((TW - first) / (n - 1));
      const cols = [Math.round(first)].concat(new Array(n - 1).fill(w));
      return new D.Table({ rows, columnWidths: cols, width: { size: cols.reduce((a, x) => a + x, 0), type: D.WidthType.DXA } });
    };
    const groups = (arr) => {
      const m = new Map();
      arr.forEach((x) => (m.has(x.part) || m.set(x.part, []), m.get(x.part).push(x)));
      return m;
    };
    groups(A.mc).forEach((arr, p) => {
      out.push(new D.Paragraph({ spacing: { before: 120, after: 60 }, children: [T(p ? p + ". Trắc nghiệm nhiều phương án lựa chọn" : "Trắc nghiệm nhiều phương án lựa chọn", { bold: true })] }));
      const rows = [];
      for (let i = 0; i < arr.length; i += 10) {
        const s = arr.slice(i, i + 10);
        const pad = new Array(10 - s.length).fill(null);
        rows.push(new D.TableRow({ children: [cell("Câu", { bold: true })].concat(s.map((x) => cell(x.n, { bold: true })), pad.map(() => cell(""))) }));
        rows.push(new D.TableRow({ children: [cell("Đáp án", { bold: true })].concat(s.map((x) => cell(x.ans || "?", x.ans ? {} : { color: "C00000" })), pad.map(() => cell(""))) }));
      }
      out.push(table(rows, 11));
    });
    groups(A.tf).forEach((arr, p) => {
      out.push(new D.Paragraph({ spacing: { before: 200, after: 60 }, children: [T(p ? p + ". Trắc nghiệm đúng sai" : "Trắc nghiệm đúng sai", { bold: true })] }));
      const rows = [new D.TableRow({ children: ["Câu", "a)", "b)", "c)", "d)"].map((h) => cell(h, { bold: true })) })];
      arr.forEach((x) => rows.push(new D.TableRow({ children: [cell(x.n, { bold: true })].concat(["a", "b", "c", "d"].map((k) => cell((x.v.find((y) => y.k === k) || {}).v || ""))) })));
      out.push(table(rows, 5));
    });
    groups(A.sa).forEach((arr, p) => {
      if (!doc.moKhoa && !arr.some((x) => x.ans)) return;
      out.push(new D.Paragraph({ spacing: { before: 200, after: 60 }, children: [T(p ? p + ". Trả lời ngắn" : "Trả lời ngắn", { bold: true })] }));
      const rows = [new D.TableRow({ children: [cell("Câu", { bold: true }), cell("Đáp án", { bold: true })] })];
      arr.forEach((x) => rows.push(new D.TableRow({ children: [cell(x.n, { bold: true }), cell(x.ans || "?")] })));
      out.push(table(rows, 2));
    });
    return out;
  }

  L360.AnhWord = { engine, lm, pagesOf, analyzePage, autoOrder, buildDoc, dungSua, doiLoai, tinhLai, nhan, keyHtml, docx, fixLine, canon, _: { ocrPage, layoutPage, visualLines, rules, findTables, styleOf, pix, P } };
})();
