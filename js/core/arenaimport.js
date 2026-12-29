/* 360° Arena – nhập câu hỏi từ Word (.docx), PDF có lớp chữ và Excel mẫu; nhận diện đáp án theo màu đỏ.
   Mọi xử lí chạy trên máy giáo viên. Kết quả: { qs: [câu…], stats, notes } để đưa vào màn hình rà soát. */
(function () {
  const L360 = window.L360;
  const u = L360.u;
  const I = {};

  /* ---------- Màu đỏ: cả dải đỏ, không chỉ FF0000 ---------- */
  function isRed(hex) {
    const m = /^#?([0-9a-f]{6})$/i.exec(String(hex || ""));
    if (!m) return false;
    const n = parseInt(m[1], 16);
    const r = n >> 16, g = (n >> 8) & 255, b = n & 255;
    const max = Math.max(r, g, b), min = Math.min(r, g, b);
    if (max !== r || r < 120 || r - Math.max(g, b) < 70) return false;
    const h = (60 * ((g - b) / (max - min || 1)) + 360) % 360;
    return (h <= 18 || h >= 340) && (max - min) / max >= 0.55;
  }
  I.isRed = isRed;

  /* ---------- Dòng chữ = danh sách kí tự có thuộc tính (đậm, nghiêng, gạch chân, đỏ) ---------- */
  // line: { s: chuỗi, f: mảng cờ từng kí tự, img: [], box: số thứ tự khung/bảng }
  const B = 1, IT = 2, U = 4, RED = 8;
  const mk = () => ({ s: "", f: [], img: [] });
  const add = (l, t, fl) => {
    for (const c of t.normalize("NFC")) {
      l.s += c;
      for (let k = 0; k < c.length; k++) l.f.push(fl);
    }
  };
  const cut = (l, a, b) => ({ s: l.s.slice(a, b), f: l.f.slice(a, b), img: [] });
  const trim = (l) => {
    let a = 0, b = l.s.length;
    while (a < b && /\s/.test(l.s[a])) a++;
    while (b > a && /\s/.test(l.s[b - 1])) b--;
    return Object.assign(cut(l, a, b), { img: l.img || [] });
  };
  // Tỉ lệ kí tự mang kiểu chữ `c` (gạch chân, đậm), không kể khoảng trắng
  const tiLe = (l, c) => {
    let n = 0, k = 0;
    for (let i = 0; i < l.s.length; i++) if (/\S/.test(l.s[i])) (n++, l.f[i] & c && k++);
    return n ? k / n : 0;
  };
  const redRatio = (l) => {
    let n = 0, r = 0;
    for (let i = 0; i < l.s.length; i++) if (!/\s/.test(l.s[i])) (n++, l.f[i] & RED && r++);
    return n ? r / n : 0;
  };
  // Dòng → HTML chỉ có b/i/u; màu đỏ bị bỏ để không lộ đáp án.
  function html(l) {
    let out = "", cur = 0;
    const tag = [[B, "b"], [IT, "i"], [U, "u"]];
    const close = () => {
      tag.slice().reverse().forEach(([m, t]) => cur & m && (out += `</${t}>`));
      cur = 0;
    };
    for (let i = 0; i < l.s.length; i++) {
      const f = l.f[i] & 7;
      if (f !== cur) {
        close();
        tag.forEach(([m, t]) => f & m && (out += `<${t}>`));
        cur = f;
      }
      out += l.s[i] === "\t" ? " " : u.esc(l.s[i]);
    }
    close();
    return out.replace(/ {2,}/g, " ");
  }
  // Cả đoạn in đậm (kiểu trình bày của đề) thì không cần giữ đậm.
  const htmlQ = (ls) => {
    const parts = ls.map(trim).filter((l) => l.s);
    const vis = parts.flatMap((l) => [...l.s].map((c, i) => (/\s/.test(c) ? null : l.f[i]))).filter((x) => x != null);
    [B, IT].forEach((m) => {
      if (vis.length && vis.filter((f) => f & m).length / vis.length > 0.9) parts.forEach((l) => (l.f = l.f.map((f) => f & ~m)));
    });
    return parts.map(html).join("<br>");
  };

  /* ---------- Công thức Word (OMML) → MathML; mỗi công thức giữ chỗ bằng một kí tự riêng khi tách câu ---------- */
  let MX = [];
  const slot = (h, t) => String.fromCharCode(0xe000 + MX.push([h, t]) - 1);
  const mrow = (x) => `<mrow>${x}</mrow>`;
  const mtext = (t) => (t.match(/\d+(?:[.,]\d+)*|\s+|[^\d\s]/gu) || []).map((k) => (/^\s/.test(k) ? "<mspace></mspace>" : /^\d/.test(k) ? `<mn>${k}</mn>` : /[\p{L}∞]/u.test(k) ? `<mi>${k}</mi>` : `<mo>${u.esc(k)}</mo>`)).join("");
  function omml(el) {
    const ch = (e, n) => [...(e ? e.children : [])].filter((c) => c.localName === n);
    const one = (e, n) => ch(e, n)[0];
    const all = (e) => [...(e ? e.children : [])].map(omml).join("");
    const g = (n) => mrow(all(one(el, n)));
    const at = (e) => (e ? [...e.attributes].find((a) => a.localName === "val") || {} : {}).value;
    const pr = (p, n, d) => {
      const x = one(one(el, p), n);
      return x ? at(x) || "" : d;
    };
    switch (el.localName) {
      case "r": {
        const t = ch(el, "t").map((x) => x.textContent).join("");
        const nor = one(one(el, "rPr"), "nor") || at(one(one(el, "rPr"), "sty")) === "p";
        return /\p{L}{2,}/u.test(t) && (nor || !/[+\-=*/<>≤≥]/.test(t)) ? `<mtext>${u.esc(t)}</mtext>` : mtext(t);
      }
      case "f": return pr("fPr", "type", "") === "lin" ? `${g("num")}<mo>/</mo>${g("den")}` : `<mfrac>${g("num")}${g("den")}</mfrac>`;
      case "sSup": return `<msup>${g("e")}${g("sup")}</msup>`;
      case "sSub": return `<msub>${g("e")}${g("sub")}</msub>`;
      case "sSubSup": return `<msubsup>${g("e")}${g("sub")}${g("sup")}</msubsup>`;
      case "sPre": return `<msubsup><mrow></mrow>${g("sub")}${g("sup")}</msubsup>${g("e")}`;
      case "rad": return all(one(el, "deg")) ? `<mroot>${g("e")}${g("deg")}</mroot>` : `<msqrt>${all(one(el, "e"))}</msqrt>`;
      case "d": {
        const e = ch(el, "e").map((x) => mrow(all(x)));
        return `<mrow><mo>${u.esc(pr("dPr", "begChr", "("))}</mo>${e.join(`<mo>${u.esc(pr("dPr", "sepChr", "|"))}</mo>`)}<mo>${u.esc(pr("dPr", "endChr", ")"))}</mo></mrow>`;
      }
      case "nary": return `<munderover><mo>${u.esc(pr("naryPr", "chr", "∫"))}</mo>${g("sub")}${g("sup")}</munderover>${g("e")}`;
      case "limLow": return `<munder>${g("e")}${g("lim")}</munder>`;
      case "limUpp": return `<mover>${g("e")}${g("lim")}</mover>`;
      case "acc": return `<mover>${g("e")}<mo>${{ "\u20d7": "→", "\u0302": "^", "\u0305": "¯", "\u0303": "~", "\u0307": "˙" }[pr("accPr", "chr", "\u0302")] || u.esc(pr("accPr", "chr", "^"))}</mo></mover>`;
      case "bar": return pr("barPr", "pos", "bot") === "top" ? `<mover>${g("e")}<mo>¯</mo></mover>` : `<munder>${g("e")}<mo>_</mo></munder>`;
      case "groupChr": return `<munder>${g("e")}<mo>${u.esc(pr("groupChrPr", "chr", "⏟"))}</mo></munder>`;
      case "func": return `${g("fName")}<mspace></mspace>${g("e")}`;
      case "m": return `<mtable>${ch(el, "mr").map((r) => `<mtr>${ch(r, "e").map((x) => `<mtd>${all(x)}</mtd>`).join("")}</mtr>`).join("")}</mtable>`;
      case "eqArr": return `<mtable>${ch(el, "e").map((x) => `<mtr><mtd>${all(x)}</mtd></mtr>`).join("")}</mtable>`;
      default: return /Pr$/.test(el.localName) ? "" : all(el);
    }
  }
  // Trả công thức về đúng chỗ trong câu hỏi đã tách
  const RXM = /[\ue000-\uf8ff]/g;
  const back = (h) => (typeof h === "string" ? h.replace(RXM, (c) => (MX[c.charCodeAt(0) - 0xe000] || [""])[0]) : h);
  function restore(q) {
    ["q", "mat", "exp", "guide"].forEach((k) => (q[k] = back(q[k])));
    ["opts", "exps"].forEach((k) => q[k] && (q[k] = q[k].map(back)));
    q.src = (q.src || []).map((l) => {
      let t = "", r = "";
      [...l.t].forEach((c, i) => {
        const x = /[\ue000-\uf8ff]/.test(c) ? (MX[c.charCodeAt(0) - 0xe000] || ["", ""])[1] : c;
        t += x;
        r += (l.r[i] || "0").repeat(x.length);
      });
      return { t, r };
    });
    if (/\[công thức dạng ảnh\]/.test(q.q + q.mat + q.opts.join(""))) q.warn.push("cong-thuc");
    return q;
  }

  /* ================= ĐỌC WORD ================= */
  const W = "http://schemas.openxmlformats.org/wordprocessingml/2006/main";
  const kids = (el, name) => (el ? [...el.children].filter((c) => c.localName === name) : []);
  const kid = (el, name) => (el ? [...el.children].find((c) => c.localName === name) || null : null);
  const val = (el, a = "val") => (el ? el.getAttributeNS(W, a) || el.getAttribute("w:" + a) : null);
  const onOff = (el) => el && !["0", "false", "none", "off"].includes(val(el) || "1");

  async function readDocx(buf) {
    const zip = await window.JSZip.loadAsync(buf);
    const xml = async (p) => (zip.file(p) ? new DOMParser().parseFromString(await zip.file(p).async("string"), "application/xml") : null);
    const doc = await xml("word/document.xml");
    if (!doc) throw new Error("Tệp không phải Word (.docx) hợp lệ.");
    const [styX, numX, relX] = await Promise.all([xml("word/styles.xml"), xml("word/numbering.xml"), xml("word/_rels/document.xml.rels")]);
    // Kiểu chữ
    const sty = {};
    if (styX) [...styX.getElementsByTagNameNS(W, "style")].forEach((s) => (sty[val(s, "styleId")] = { base: val(kid(s, "basedOn")), rPr: kid(s, "rPr"), pPr: kid(s, "pPr") }));
    const apply = (rPr, st) => {
      if (!rPr) return st;
      const o = Object.assign({}, st);
      const g = (n) => kid(rPr, n);
      if (g("b")) o.b = onOff(g("b"));
      if (g("i")) o.i = onOff(g("i"));
      if (g("u")) o.u = val(g("u")) !== "none";
      if (g("color")) o.red = isRed(val(g("color")));
      if (g("highlight")) o.hl = /^(red|darkRed)$/.test(val(g("highlight")));
      if (g("shd")) o.sh = isRed(val(g("shd"), "fill"));
      return o;
    };
    const chain = (id, seen = 0) => (id && sty[id] && seen < 12 ? chain(sty[id].base, seen + 1).concat(sty[id]) : []);
    const fromStyle = (id, st) => chain(id).reduce((a, s) => apply(s.rPr, a), st);
    const flag = (s) => (s.b ? B : 0) | (s.i ? IT : 0) | (s.u ? U : 0) | (s.red || s.hl || s.sh ? RED : 0);
    // Đánh số tự động
    const abs = {}, nums = {}, count = {};
    if (numX) {
      [...numX.getElementsByTagNameNS(W, "abstractNum")].forEach((a) => {
        const L = {};
        kids(a, "lvl").forEach((l) => (L[val(l, "ilvl")] = { fmt: val(kid(l, "numFmt")), txt: val(kid(l, "lvlText")) || "", start: Number(val(kid(l, "start")) || 1) }));
        abs[val(a, "abstractNumId")] = L;
      });
      [...numX.getElementsByTagNameNS(W, "num")].forEach((n) => {
        const ov = {};
        kids(n, "lvlOverride").forEach((o) => kid(o, "startOverride") && (ov[val(o, "ilvl")] = Number(val(kid(o, "startOverride")))));
        nums[val(n, "numId")] = { abs: val(kid(n, "abstractNumId")), ov };
      });
    }
    const fmtNum = (n, f) => (f === "upperLetter" ? String.fromCharCode(64 + n) : f === "lowerLetter" ? String.fromCharCode(96 + n) : f === "bullet" || f === "none" ? "" : String(n));
    function label(pPr, styId) {
      let np = kid(pPr, "numPr");
      if (!np) chain(styId).forEach((s) => kid(s.pPr, "numPr") && (np = kid(s.pPr, "numPr")));
      if (!np) return "";
      const id = val(kid(np, "numId")), lv = val(kid(np, "ilvl")) || "0";
      const N = nums[id];
      const L = N && abs[N.abs];
      if (!L || !L[lv] || id === "0") return "";
      const key = N.ov[lv] != null ? "n" + id : "a" + N.abs;
      const c = (count[key] = count[key] || {});
      c[lv] = c[lv] == null ? (N.ov[lv] != null ? N.ov[lv] : L[lv].start) : c[lv] + 1;
      Object.keys(c).forEach((k) => Number(k) > Number(lv) && delete c[k]);
      if (L[lv].fmt === "bullet") return "– ";
      return L[lv].txt.replace(/%(\d)/g, (m, d) => fmtNum(c[d - 1] || (L[d - 1] || {}).start || 1, (L[d - 1] || {}).fmt)) + " ";
    }
    // Ảnh
    const rel = {};
    if (relX) [...relX.getElementsByTagName("*")].forEach((r) => r.getAttribute("Id") && (rel[r.getAttribute("Id")] = r.getAttribute("Target")));
    const imgOf = async (id) => {
      const t = rel[id];
      const f = t && zip.file(t.startsWith("/") ? t.slice(1) : "word/" + t.replace(/^\.\//, ""));
      const ext = t && (t.split(".").pop() || "").toLowerCase();
      if (!f || !/^(png|jpe?g|gif|bmp|webp)$/.test(ext)) return null;
      return `data:image/${ext === "jpg" ? "jpeg" : ext};base64,${await f.async("base64")}`;
    };
    async function para(p) {
      const pPr = kid(p, "pPr");
      const pst = val(kid(pPr, "pStyle"));
      const base = fromStyle(pst, {});
      const lines = [mk()];
      const lb = label(pPr, pst);
      if (lb) add(lines[0], lb, flag(apply(kid(pPr, "rPr"), base)));
      const walk = async (el) => {
        for (const n of [...el.children]) {
          const k = n.localName;
          if (k === "r") {
            const rPr = kid(n, "rPr");
            const st = apply(rPr, fromStyle(val(kid(rPr, "rStyle")), base));
            if (rPr && onOff(kid(rPr, "vanish"))) continue;
            for (const c of [...n.children]) {
              const L = lines[lines.length - 1];
              const va = val(kid(rPr, "vertAlign"));
              if (c.localName === "t" && (va === "superscript" || va === "subscript") && c.textContent.trim()) add(L, slot(`<${va.slice(0, 3)}>${u.esc(c.textContent)}</${va.slice(0, 3)}>`, c.textContent), flag(st));
              else if (c.localName === "t") add(L, c.textContent, flag(st));
              else if (c.localName === "object") add(L, " [công thức dạng ảnh] ", flag(st));
              else if (c.localName === "tab" || c.localName === "ptab") add(L, "\t", 0);
              else if (c.localName === "noBreakHyphen") add(L, "-", flag(st));
              else if (c.localName === "br" || c.localName === "cr") {
                if (val(c, "type") !== "page") lines.push(mk());
              } else if (c.localName === "drawing" || c.localName === "pict" || c.localName === "AlternateContent") {
                const blip = [...c.getElementsByTagName("*")].find((x) => x.localName === "blip" || x.localName === "imagedata");
                const id = blip && [...blip.attributes].find((a) => a.localName === "embed" || (a.localName === "id" && a.prefix === "r"));
                const src = id && (await imgOf(id.value));
                if (src) L.img.push(src);
                const tx = [...c.getElementsByTagNameNS(W, "txbxContent")][0];
                if (tx) for (const q of kids(tx, "p")) lines.push(...(await para(q)), mk());
              }
            }
          } else if (["hyperlink", "ins", "smartTag", "sdt", "sdtContent", "fldSimple"].includes(k)) await walk(n);
          else if (k === "oMath" || k === "oMathPara") {
            const rp = [...n.getElementsByTagNameNS(W, "color")].some((x) => isRed(val(x)));
            add(lines[lines.length - 1], slot(`<math>${omml(n)}</math>`, n.textContent), flag(base) | (rp ? RED : 0));
          }
        }
      };
      await walk(p);
      return lines;
    }
    const out = [];
    async function block(el) {
      for (const n of [...el.children]) {
        if (n.localName === "p") out.push(...(await para(n)));
        else if (n.localName === "tbl") {
          const rows = [];
          for (const tr of kids(n, "tr")) {
            const r = [];
            for (const tc of kids(tr, "tc")) {
              const ls = [];
              const inner = async (e) => {
                for (const x of [...e.children]) {
                  if (x.localName === "p") ls.push(...(await para(x)));
                  else if (["tbl", "tr", "tc", "sdt", "sdtContent"].includes(x.localName)) await inner(x);
                }
              };
              await inner(tc);
              // Tô nền đỏ cả ô
              const sh = kid(kid(tc, "tcPr"), "shd");
              if (sh && isRed(val(sh, "fill"))) ls.forEach((l) => (l.f = l.f.map((f) => f | RED)));
              r.push(ls);
            }
            rows.push(r);
          }
          out.push({ tbl: rows });
        } else if (["sdt", "sdtContent"].includes(n.localName)) await block(n);
      }
    }
    await block(kid(doc.documentElement, "body"));
    return out;
  }

  /* ================= ĐỌC PDF (có lớp chữ) ================= */
  async function pdfLib() {
    if (!window.pdfjsLib) await u.loadScript("js/vendor/pdfjs/pdf.min.js");
    window.pdfjsLib.GlobalWorkerOptions.workerSrc = "js/vendor/pdfjs/pdf.worker.min.js";
    return window.pdfjsLib;
  }
  async function readPdf(buf, onProgress) {
    const lib = await pdfLib();
    const pdf = await lib.getDocument({ data: new Uint8Array(buf), isEvalSupported: false }).promise;
    const OPS = lib.OPS;
    const pages = [];
    let chars = 0;
    for (let pn = 1; pn <= pdf.numPages; pn++) {
      onProgress && onProgress(`Đang đọc trang ${pn}/${pdf.numPages}…`);
      const page = await pdf.getPage(pn);
      const [ops, tc] = await Promise.all([page.getOperatorList(), page.getTextContent({ disableCombineTextItems: false })]);
      // 1) Màu của từng kí tự theo thứ tự vẽ
      const seq = [];
      let col = "#000000", font = "";
      const stack = [];
      const hex = (a) => (typeof a[0] === "string" ? a[0] : "#" + [0, 1, 2].map((i) => u.pad(Math.round(a[i] <= 1 && a.some((x) => x > 0 && x < 1) ? a[i] * 255 : a[i]).toString(16))).join(""));
      ops.fnArray.forEach((fn, i) => {
        const a = ops.argsArray[i];
        if (fn === OPS.save) stack.push([col, font]);
        else if (fn === OPS.restore) [col, font] = stack.pop() || [col, font];
        else if (fn === OPS.setFillRGBColor) col = hex(a);
        else if (fn === OPS.setFillGray) col = "#000000";
        else if (fn === OPS.setFont) {
          font = "";
          try {
            font = (page.commonObjs.get(a[0]) || {}).name || "";
          } catch (e) {}
        } else if (fn === OPS.showText || fn === OPS.showSpacedText || fn === OPS.nextLineShowText) {
          const fl = (isRed(col) ? RED : 0) | (/bold|black|semi/i.test(font) ? B : 0) | (/ital|obli/i.test(font) ? IT : 0);
          (a[0] || []).forEach((g) => g && g.unicode && [...g.unicode.normalize("NFKC")].forEach((c) => /\s/.test(c) || seq.push([c, fl])));
        }
      });
      // 2) Ghép với toạ độ từng đoạn chữ
      let p = 0;
      const items = [];
      tc.items.forEach((it) => {
        if (!it.str || !it.str.trim()) return;
        const f = [];
        const str = it.str.normalize("NFKC");
        for (const c of str) {
          let fl = 0;
          if (!/\s/.test(c)) {
            let q = p;
            while (q < seq.length && q < p + 60 && seq[q][0] !== c) q++;
            if (q < seq.length && seq[q][0] === c) ((fl = seq[q][1]), (p = q + 1));
          }
          for (let k = 0; k < c.length; k++) f.push(fl);
        }
        const h = Math.abs(it.transform[3]) || it.height || 10;
        items.push({ s: str, f, x: it.transform[4], y: it.transform[5], w: it.width, h });
        chars += str.length;
      });
      // 3) Gom thành dòng
      items.sort((a, b) => b.y - a.y || a.x - b.x);
      const rows = [];
      items.forEach((it) => {
        const r = rows.find((q) => Math.abs(q.y - it.y) < Math.max(2.5, it.h * 0.35));
        r ? r.it.push(it) : rows.push({ y: it.y, it: [it] });
      });
      rows.sort((a, b) => b.y - a.y);
      pages.push(
        rows.map((r) => {
          r.it.sort((a, b) => a.x - b.x);
          const l = mk();
          let end = null;
          r.it.forEach((it) => {
            if (end != null) {
              const gap = it.x - end;
              if (gap > it.h * 0.9) (l.s += "\t"), l.f.push(0);
              else if (gap > it.h * 0.12 && !/\s$/.test(l.s) && !/^\s/.test(it.s)) (l.s += " "), l.f.push(0);
            }
            l.s += it.s;
            l.f.push(...it.f);
            end = it.x + it.w;
          });
          // chuẩn hoá NFC, giữ cờ
          const o = mk();
          const nf = l.s.normalize("NFC");
          if (nf.length === l.s.length) return Object.assign(o, { s: nf, f: l.f, img: [], pdf: true });
          let k = 0;
          for (const c of nf) {
            const len = c.normalize("NFD").length;
            o.s += c;
            for (let z = 0; z < c.length; z++) o.f.push(l.f[Math.min(k, l.f.length - 1)] || 0);
            k += l.s.slice(k, k + 1) === c ? 1 : len;
          }
          o.pdf = true;
          return o;
        })
      );
    }
    if (chars < 40 * Math.min(pdf.numPages, 3)) throw new Error("PDF này là ảnh quét (không có lớp chữ) nên không nhận diện được màu đáp án. Thầy cô hãy dùng tệp Word (.docx) gốc.");
    // Bỏ đầu trang/chân trang lặp lại và số trang
    const sig = (l) => l.s.replace(/\d+/g, "#").replace(/\s+/g, " ").trim();
    const cnt = {};
    pages.forEach((P) => [...new Set([...P.slice(0, 2), ...P.slice(-2)].map(sig))].forEach((s) => (cnt[s] = (cnt[s] || 0) + 1)));
    const drop = (l, i, P) => (i < 2 || i >= P.length - 2) && (/^(trang\s*)?#(\s*\/\s*#)?$/i.test(sig(l)) || (pages.length > 2 && cnt[sig(l)] >= pages.length * 0.6));
    return pages.flatMap((P) => P.filter((l, i) => !drop(l, i, P)));
  }

  /* ================= TÁCH CẤU TRÚC ================= */
  const RX = {
    part: /^\s*(PHẦN|Phần)\s+([IVX]+|\d+)\b/,
    sec: /^\s*(Bài|BÀI|Chủ đề|CHỦ ĐỀ|Chương|CHƯƠNG|Chuyên đề|CHUYÊN ĐỀ)\s+\d+\s*[.:–-]/,
    q: /^\s*(?:Câu|CÂU|câu)\s*(?:hỏi\s*)?(\d{1,3})\s*[.:)–-]*\s*/,
    qn: /^\s*(\d{1,3})\s*[.)]\s+/,
    sub: /^\s*([a-h])\s*[).]\s*/,
    keyHead: /^\s*(BẢNG\s+)?(ĐÁP ÁN|HƯỚNG DẪN CHẤM)\b|^\s*Bảng đáp án/i,
    guide: /^\s*(Hướng dẫn (trả lời|chấm|giải)|Gợi ý (trả lời|đáp án)|Đáp án|Trả lời)\s*[:.]?/i,
    exp: /^\s*(Giải thích|Lời giải(?: chi tiết)?|Vì)\s*[:.]/i,
    // "Đáp án: C", "Đáp án đúng là B.", "⇒ Chọn A", "Vậy chọn đáp án D"
    da: /^\s*(?:[-–=⇒→>*•➔]+\s*)?(?:Vậy\s+)?(?:Chọn(?:\s+(?:đáp án|phương án|câu|ý))?|(?:Đáp\s*án|Đáp\s*số|Đ\s*\/?\s*[AÁ]|Trả lời|Answer|Key)(?:\s+(?:đúng|là|cần chọn))*)\s*[:.\-–]?\s*/i,
    lv: /\s*\[\s*((?:NB|TH|VDC|VD|Biết|Hiểu|Vận dụng(?: cao)?)(?:\s*[+,/–-]\s*(?:NB|TH|VDC|VD|Biết|Hiểu|Vận dụng))*)\s*\]\s*$/i,
    ds: /[\s→\->–:([]*\s*(ĐÚNG|SAI|Đúng|Sai|Đ|S)\s*[)\].]?\s*$/,
    lead: /^\s*(["“”«]|Đọc|Cho (đoạn|các|bảng|thông tin|tư liệu)|Dựa vào|Quan sát|Tư liệu)/i
  };
  const LV = (t) => {
    const s = String(t).toLowerCase();
    if (/[+,/]/.test(s)) return "";
    return /^(nb|biết)/.test(s) ? "B" : /^(th|hiểu)/.test(s) ? "H" : /^(vd|vận)/.test(s) ? "V" : "";
  };
  // Vị trí các nhãn A. B. C. … trên một dòng (nhãn đầu tiên phải là chữ đang chờ).
  function optMarks(s, expect) {
    const out = [];
    const re = /(^|[\s\t])([A-H])\s?[.)]\s*(?=\S|$)/g;
    let m, want = expect;
    while ((m = re.exec(s))) {
      const at = m.index + m[1].length;
      if (!out.length && s.slice(0, at).trim()) continue;
      if (m[2] === String.fromCharCode(65 + want)) {
        out.push({ at, end: re.lastIndex, k: want });
        want++;
      }
      re.lastIndex = Math.max(re.lastIndex, at + 1);
    }
    return out;
  }
  const cellText = (c) => c.map((l) => l.s).join(" ").replace(/\s+/g, " ").trim();

  function parse(blocks, { pdf = false } = {}) {
    const qs = [];
    const S = { part: "", sec: "", cur: null, pend: [], pendImg: [], keyMode: false, usesCau: false, qStart: 0 };
    S.usesCau = blocks.some((b) => !b.tbl && RX.q.test(b.s)) || blocks.some((b) => b.tbl && b.tbl.some((r) => r.some((c) => c.some((l) => RX.q.test(l.s)))));
    const newQ = (no, line) => {
      const q = { no, part: S.part, sec: S.sec, stem: [], mat: S.pend.splice(0), opts: [], subs: [], exp: [], guide: [], img: S.pendImg.splice(0), raw: [], lv: "", tbl: null, key2: null, warn: [], closed: false };
      qs.push(q);
      if (S.keyMode && S.part2) q.part = S.part = S.part2;
      S.cur = q;
      S.keyMode = false;
      return q;
    };
    const rawOf = (l) => ({ t: l.s, r: l.f.map((f) => (f & RED ? 1 : 0)).join("") });
    const takeLv = (l) => {
      const m = RX.lv.exec(l.s);
      if (!m) return l;
      if (S.cur) S.cur.lv = LV(m[1]) || S.cur.lv;
      return cut(l, 0, m.index);
    };
    // Gán đáp án cho câu số `no`. Trong mục đáp án cuối đề: đúng loại (chữ cái cho câu có phương án, Đ/S cho câu có ý), đúng phần, từ trên xuống;
    // bảng nằm ngay dưới một nhóm câu thì thuộc các câu gần nhất.
    const soPhan = (t) => (/^\s*PHẦN\s+([IVX]+|\d+)/i.exec(t || "") || [])[1] || "";
    const setKey = (no, k) => {
      const loai = /^[A-H]+$/.test(k) ? "opts" : /^[01?]+$/.test(k) && k.length > 1 ? "subs" : "";
      let l = qs.filter((q) => q.no === no && !q.key2);
      const dung = loai ? l.filter((q) => q[loai].length) : [];
      if (dung.length) l = dung;
      const phan = S.keyMode && S.keyPart ? l.filter((q) => soPhan(q.part) === S.keyPart) : [];
      if (phan.length) l = phan;
      const q = S.keyMode ? l[0] : l[l.length - 1];
      if (q) q.key2 = k;
      return q;
    };
    const tfStr = (arr) => arr.map((x) => (/^(đ|đúng|t|true)$/i.test(x) ? "1" : /^(s|sai|f|false)$/i.test(x) ? "0" : "?")).join("");

    // Đọc một dòng ghi đáp án: { k: "C" | "AC" | "1010" } hoặc { ngan: "12,5" }; at: chỗ bắt đầu phần giải thích viết liền
    function dongDa(s, q) {
      const m = q && RX.da.exec(s);
      if (!m) return null;
      const r = s.slice(m[0].length);
      if (q.opts.length >= 2) {
        const k = /^([A-H](?:\s*(?:,|;|và|\+)\s*[A-H])*)(?![\p{L}\d])\s*[.):;–-]?\s*/u.exec(r);
        return k ? { k: [...new Set(k[1].match(/[A-H]/g))].sort().join(""), at: m[0].length + k[0].length } : null;
      }
      if (q.subs.length >= 2) {
        const v = [...r.matchAll(/(?:[a-h]\s*[).:–-]?\s*)?(Đúng|Sai|Đ|S)(?![\p{L}])/giu)].map((x) => x[1]), t = /^\s*([ĐS]{2,8})\s*[.]?\s*$/.exec(r);
        return v.length === q.subs.length ? { k: tfStr(v), at: s.length } : t && t[1].length === q.subs.length ? { k: tfStr([...t[1]]), at: s.length } : null;
      }
      const g = r.trim().replace(/\s*[.;]$/, "");
      if (g && g.length <= 40 && !q.guide.length && (/^[-–+]?\d+(?:[.,]\d+)?(?:\/\d+)?\s*%?$/.test(g) || /trả lời ngắn|điền (khuyết|từ|vào|số)/i.test(`${q.part} ${q.sec}`))) return { ngan: g, at: s.length };
      return null;
    }
    function text(l0, boxed) {
      let l = Object.assign(cut(l0, 0, l0.s.length), { img: l0.img || [] });
      const s = l.s;
      if (l.img.length) (S.cur && !S.cur.closed ? S.cur.img : S.pendImg).push(...l.img);
      if (!s.trim()) {
        if (S.cur && !pdf && (S.cur.opts.length >= 2 || S.cur.subs.length >= 2)) S.cur.closed = S.cur.opts.length >= 2;
        return;
      }
      if (S.keyMode && RX.part.test(s) && !/câu hỏi|đề/i.test(s)) {
        S.keyPart = soPhan(s);
        S.part2 = s.replace(/\s+/g, " ").trim();
        return;
      }
      if (RX.part.test(s)) {
        Object.assign(S, { part: s.replace(/\s+/g, " ").trim(), sec: "", cur: null, pend: [], pendImg: [], keyMode: false });
        return;
      }
      const mq = RX.q.exec(s) || (!S.usesCau ? RX.qn.exec(s) : null);
      // "Câu 1: a-Đ, b-S…" hoặc "1-A, 2-C…" = đáp án, không phải câu hỏi
      const kTf = /^\s*Câu\s*(\d+)\s*[:.]?\s*((?:[a-h]\s*[-–:.)]\s*(?:Đ|S|Đúng|Sai)\s*[,;]?\s*){2,})$/i.exec(s);
      if (kTf) {
        setKey(Number(kTf[1]), tfStr([...kTf[2].matchAll(/[a-h]\s*[-–:.)]\s*(Đúng|Sai|Đ|S)/gi)].map((m) => m[1])));
        S.cur = null;
        return;
      }
      const kAb = [...s.matchAll(/(?:^|[\s,;|])(?:Câu\s*)?(\d{1,3})\s*[-–.:)]?\s*([A-H](?:\s*,\s*[A-H](?![a-zà-ỹ.]))*)(?=$|[\s,;|.])/g)];
      if (kAb.length >= 2 && s.replace(/(?:Câu\s*)?\d{1,3}\s*[-–.:)]?\s*[A-H](\s*,\s*[A-H])*[\s,;|.]*/g, "").trim() === "") {
        kAb.forEach((m) => setKey(Number(m[1]), m[2].replace(/[\s,]/g, "")));
        S.cur = null;
        return;
      }
      if (S.keyMode) {
        const kd = /^\s*(?:Câu\s*)?(\d{1,3})\s*[-–.:)]?\s*(?:(?:Chọn|Đáp\s*án|Đ\/?A)(?:\s+(?:đúng|là|đáp án))*\s*[:.]?\s*)?([A-H](?:\s*,\s*[A-H])*)(?![\p{L}\d])\s*[.):–-]?\s*(.*)$/iu.exec(s);
        if (kd && /^[A-H]/.test(kd[2])) {
          S.giai = setKey(Number(kd[1]), kd[2].replace(/[\s,]/g, ""));
          if (S.giai && kd[3].trim()) S.giai.exp.push(cut(l, s.length - kd[3].length, s.length));
          return;
        }
        if (S.giai && !mq) return void S.giai.exp.push(l); // lời giải nằm dưới dòng đáp án
      }
      const mucDa = /^\s*(BẢNG\s+)?ĐÁP ÁN(\s+(ĐỀ|CHI TIẾT|VÀ)\b.*)?\s*[:.]?\s*$/.test(s); // dòng tiêu đề viết hoa riêng: chắc chắn là mục đáp án
      if (mucDa || (RX.keyHead.test(s) && !(S.cur && !S.cur.opts.length && RX.guide.test(s)) && !dongDa(s, S.cur))) {
        Object.assign(S, { cur: null, keyMode: true, keyPart: "", part2: "", pend: [], giai: null });
        return;
      }
      if (RX.sec.test(s) && !mq) {
        Object.assign(S, { sec: s.replace(/\s+/g, " ").trim(), cur: null, pend: [], pendImg: [], keyMode: false });
        return;
      }
      // PDF: hàng số câu / hàng đáp án của bảng
      let m = /^\s*Câu((?:\s+\d{1,3})+)\s*$/.exec(s);
      if (m) return void ((S.row = m[1].trim().split(/\s+/).map(Number)), (S.cur = null));
      m = /^\s*(?:Đ\.?\s*án|Đáp án|ĐA)((?:\s+[A-H])+)\s*$/i.exec(s);
      if (m && S.row) return void (m[1].trim().split(/\s+/).forEach((k, i) => S.row[i] && setKey(S.row[i], k)), (S.row = null));
      if (/^\s*Ý((?:\s+[a-h]\)?)+)\s*$/.test(s)) return;
      m = /^\s*Đúng\s*\/\s*Sai((?:\s+(?:Đ|S))+)\s*$/i.exec(s);
      if (m) return void (S.cur && ((S.cur.tbl = tfStr(m[1].trim().split(/\s+/))), (S.cur.closed = true)));

      if (mq) {
        newQ(Number(mq[1]), l);
        S.cur.raw.push(rawOf(l));
        l = takeLv(cut(l, mq[0].length, s.length));
        const inl = optInline(l); // phương án ngay trên dòng câu hỏi
        if (inl) {
          S.cur.stem.push(cut(l, 0, inl[0].at));
          pushOpts(l, inl);
        } else if (l.s.trim()) S.cur.stem.push(l);
        return;
      }
      const q = S.cur;
      if (!q) {
        if (!S.keyMode && RX.lead.test(s)) S.pend.push(l);
        else if (S.pend.length && pdf) S.pend.push(l);
        return;
      }
      const da = dongDa(s, q);
      if (da) {
        q.raw.push(rawOf(l));
        if (da.k) q.key2 = da.k;
        else q.ngan = da.ngan;
        q.co = 1;
        if (da.at < s.length && s.slice(da.at).trim()) q.exp.push(cut(l, da.at, s.length));
        q.closed = q.opts.length >= 2 || q.closed;
        return;
      }
      if (q.co && (RX.exp.test(s) || q.exp.length) && !RX.lead.test(s)) return void q.exp.push(l);
      if (q.closed && !optMarks(s, q.opts.length).length) {
        if (RX.exp.test(s) || RX.guide.test(s)) return void q.exp.push(l);
        if (RX.lead.test(s) || S.pend.length) S.pend.push(l);
        return;
      }
      q.raw.push(rawOf(l));
      if (q.guide.length || (!q.opts.length && RX.guide.test(s))) return void q.guide.push(l);
      // Phương án A, B, C, D
      if (!q.subs.length) {
        const om = optMarks(s, q.opts.length);
        if (om.length) return pushOpts(l, om);
      }
      // Ý a), b), c), d)
      const ms = !q.opts.length && RX.sub.exec(s);
      if (ms && ms[1].charCodeAt(0) - 97 === q.subs.length) {
        let body = cut(l, ms[0].length, s.length);
        const lm = RX.lv.exec(body.s);
        if (lm) body = cut(body, 0, lm.index);
        q.subs.push({ mark: cut(l, 0, ms[0].length), l: body, exp: [] });
        return;
      }
      if (q.subs.length) {
        const sb = q.subs[q.subs.length - 1];
        const marked = dsOf(sb.l) != null;
        if (/^\s*(Đúng|Sai)\s*[.:,–-]/.test(s) || RX.exp.test(s) || sb.exp.length) sb.exp.push(l);
        else if (marked) sb.exp.push(l);
        else joinTo(sb.l, l);
        return;
      }
      if (q.opts.length) {
        if (RX.exp.test(s) || q.exp.length) q.exp.push(l);
        else if (!pdf && RX.lead.test(s) && q.opts.length >= 4) (q.closed = true), S.pend.push(l);
        else joinTo(q.opts[q.opts.length - 1].l, l);
        return;
      }
      if (redRatio(l) > 0.8) return void q.guide.push(l); // tự luận: phần đỏ bên dưới là hướng dẫn chấm
      if (boxed) q.mat.push(l);
      else if (pdf && q.stem.length && !q.mat.length && !(/^\s*["“]/.test(s) && /[:.?]\s*$/.test(q.stem[q.stem.length - 1].s))) (joinTo(q.stem[q.stem.length - 1], l), (q.stem[q.stem.length - 1] = takeLv(q.stem[q.stem.length - 1])));
      else if (pdf && (q.mat.length || /^\s*["“]/.test(s))) q.mat.length && !/^\s*["“–]/.test(s) ? joinTo(q.mat[q.mat.length - 1], l) : q.mat.push(l);
      else q.stem.push(takeLv(l));
    }
    const joinTo = (a, b) => {
      const t = trim(b);
      a.s = a.s.replace(/\s+$/, "");
      a.f.length = a.s.length;
      a.s += " " + t.s;
      a.f.push(0, ...t.f);
    };
    function optInline(l) {
      const m = /(?:\t|\s{2,}|\s)A\s?[.)]\s*\S/.exec(l.s);
      if (!m) return null;
      const at = m.index + m[0].indexOf("A");
      const om = optMarks(l.s.slice(at), 0);
      return om.length >= 2 ? om.map((o) => ({ at: o.at + at, end: o.end + at, k: o.k })) : null;
    }
    function pushOpts(l, om) {
      om.forEach((o, i) => {
        const to = i + 1 < om.length ? om[i + 1].at : l.s.length;
        S.cur.opts.push({ mark: cut(l, o.at, o.end), l: cut(l, o.end, to) });
      });
    }

    function table(rows) {
      const T = rows.map((r) => r.map(cellText));
      const flat = T.flat().filter(Boolean);
      if (!flat.length && !rows.flat(2).some((l) => l.img.length)) return;
      if (flat.length === 1 && RX.part.test(flat[0])) return text({ s: flat[0], f: flat[0].split("").map(() => 0), img: [] });
      // Bảng đáp án 2 hàng: Câu | 1 | 2… – Đ.án | A | C…
      let hit = false;
      for (let i = 0; i + 1 < T.length; i++) {
        const a = T[i], b = T[i + 1];
        const nums = a.filter((x) => /^(Câu\s*)?\d{1,3}$/i.test(x)).length;
        const ans = b.filter((x) => /^[A-H](\s*,\s*[A-H])*$/.test(x)).length;
        const khop = a.filter((x, k) => /^(Câu\s*)?\d{1,3}$/i.test(x) && /^[A-H](\s*,\s*[A-H])*$/.test(b[k] || "")).length;
        if (khop && nums >= ans && (khop >= 2 || /câu/i.test(a[0]))) {
          a.forEach((x, k) => {
            const n = /^(?:Câu\s*)?(\d{1,3})$/i.exec(x);
            if (n && /^[A-H](\s*,\s*[A-H])*$/.test(b[k] || "")) setKey(Number(n[1]), b[k].replace(/[\s,]/g, ""));
          });
          hit = true;
          i++;
        }
      }
      // Bảng dọc: mỗi hàng "1 | C", có thể nhiều cặp cột cạnh nhau; hoặc mỗi ô "1.C"
      const cap = [], o1 = [];
      T.forEach((r) => {
        for (let k = 0; k + 1 < r.length; k++) if (/^(Câu\s*)?\d{1,3}\.?$/i.test(r[k]) && /^[A-H](\s*,\s*[A-H])*$/.test(r[k + 1])) cap.push([Number(/\d+/.exec(r[k])[0]), r[k + 1].replace(/[\s,]/g, "")]), k++;
        r.forEach((x) => { const m = /^(?:Câu\s*)?(\d{1,3})\s*[-–.:)]?\s*([A-H])$/i.exec(x); m && /[A-H]/.test(m[2]) && o1.push([Number(m[1]), m[2]]); });
      });
      const ct = cap.length >= 2 ? cap : o1.length >= 2 && o1.length >= flat.length * 0.6 ? o1 : null;
      if (!hit && ct) (ct.forEach(([n, k]) => setKey(n, k)), (hit = true));
      if (hit) return void ((S.cur = null), (S.pend = []));
      // Bảng Đúng/Sai của một câu: Ý | a) | b)… – Đúng/Sai | Đ | S…
      if (T.length === 2) {
        const ks = T[0].map((x, k) => (/^[a-h]\s*[).]?$/.test(x) ? k : -1)).filter((k) => k >= 0);
        if (ks.length >= 2 && ks.every((k) => /^(Đ|S|Đúng|Sai)$/i.test(T[1][k] || ""))) {
          const q = S.cur || qs[qs.length - 1];
          if (q) ((q.tbl = tfStr(ks.map((k) => T[1][k]))), (q.closed = true));
          return;
        }
      }
      // Bảng đáp án Đúng/Sai nhiều câu: Câu | a | b | c | d
      if (T.length >= 2 && /câu/i.test(T[0][0] || "") && T[0].slice(1).filter((x) => /^[a-h]\)?$/.test(x)).length >= 2) {
        T.slice(1).forEach((r) => {
          const n = /(\d{1,3})/.exec(r[0] || "");
          if (n) setKey(Number(n[1]), tfStr(r.slice(1).filter(Boolean)));
        });
        S.cur = null;
        return;
      }
      const lines = rows.flat(2);
      const hasQ = lines.some((l) => RX.q.test(l.s));
      const isOpt = S.cur && !S.cur.closed && !S.cur.subs.length && lines.some((l) => optMarks(l.s, S.cur.opts.length).length);
      if (hasQ || isOpt) {
        rows.forEach((r) => r.forEach((c) => c.forEach((l) => l.s.trim() && text(l))));
        return;
      }
      if (S.cur && !S.cur.opts.length && RX.guide.test(flat[0] || "")) {
        S.cur.raw.push(...lines.filter((l) => l.s.trim()).map(rawOf));
        S.cur.guide.push(...lines.filter((l) => l.s.trim()));
        S.cur.closed = true;
        return;
      }
      // Khung tư liệu: thuộc câu đang mở nếu chưa có phương án, nếu không thì thuộc câu kế tiếp
      const tgt = S.cur && !S.cur.opts.length && !S.cur.subs.length ? S.cur : null;
      lines.forEach((l) => {
        if (l.img.length) (tgt ? tgt.img : S.pendImg).push(...l.img);
        if (!l.s.trim()) return;
        (tgt ? tgt.mat : S.pend).push(l);
        if (tgt) tgt.raw.push(rawOf(l));
      });
      if (!tgt) S.cur = S.cur && S.cur.opts.length ? null : S.cur;
    }
    blocks.forEach((b) => (b.tbl ? table(b.tbl) : text(b)));
    return qs;
  }
  // Đúng/Sai ghi sau ý (chỉ tính khi phần đó tô đỏ, hoặc có mũi tên/ngoặc)
  function dsOf(l) {
    const m = RX.ds.exec(l.s);
    if (!m) return null;
    const at = l.s.lastIndexOf(m[1]);
    const red = l.f[at] & RED;
    const whole = redRatio(cut(l, 0, m.index)) > 0.6; // cả ý đỏ: không phải nhãn Đ/S
    const sign = /(→|->|[(\[])\s*$/.test(l.s.slice(0, at));
    if ((red && !whole) || sign) return { v: /^đ/i.test(m[1]) ? "1" : "0", at: m.index };
    return null;
  }

  /* ================= THÀNH CÂU HỎI + CẢNH BÁO ================= */
  const plain = (h) => String(h || "").replace(/<br>/g, " ").replace(/<[^>]+>/g, "").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/\s+/g, " ").trim();
  I.plain = plain;
  function finish(raw) {
    const out = raw.map((r) => {
      const q = { id: u.uid(8), type: "mcq", q: "", mat: "", opts: [], key: "", exp: "", lv: r.lv, tag: [r.part, r.sec].filter(Boolean).join(" › "), part: r.part, sec: r.sec, pt: 1, sec_: 0, img: r.img[0] || "", no: r.no, src: r.raw, warn: [] };
      delete q.sec_;
      q.mat = htmlQ(r.mat);
      if (r.opts.length) {
        const red = r.opts.map((o) => redRatio(o.mark) > 0.4 || redRatio(o.l) > 0.5);
        const ks = red.map((x, i) => (x ? i : -1)).filter((i) => i >= 0);
        q.q = htmlQ(r.stem);
        q.opts = r.opts.map((o) => htmlQ([o.l]));
        q.type = ks.length >= 2 ? "multi" : "mcq";
        q.key = ks.join(",");
        // Không có màu đỏ: nhận phương án gạch chân; hoặc in đậm nếu chỉ đúng một phương án đậm
        const khac = (c) => { const l = r.opts.map((o, i) => (tiLe(o.mark, c) > 0.4 || tiLe(o.l, c) > 0.6 ? i : -1)).filter((i) => i >= 0); return l.length && l.length < r.opts.length ? l : []; };
        const gach = ks.length ? [] : khac(U), dam = ks.length || gach.length ? [] : khac(B), kieu = gach.length ? gach : dam.length === 1 ? dam : [];
        const k2 = r.key2 && /^[A-H]+$/.test(r.key2) ? r.key2.split("").map((c) => c.charCodeAt(0) - 65).join(",") : null;
        if (!ks.length && k2 != null) {
          q.key = k2;
          q.type = k2.includes(",") ? "multi" : "mcq";
          q.lay = r.co ? "dong" : "bang";
          if (kieu.length && gach.length && kieu.join(",") !== k2) q.warn.push("mau-thuan");
        } else if (!ks.length && kieu.length) {
          q.key = kieu.join(",");
          q.type = kieu.length > 1 ? "multi" : "mcq";
          q.lay = gach.length ? "gach" : "dam";
          if (kieu.length > 1) q.warn.push("nhieu-do");
        } else if (!ks.length) q.warn.push("khong-do");
        else if (k2 != null && k2 !== q.key) q.warn.push("mau-thuan");
        if (ks.length >= 2) q.warn.push("nhieu-do");
        if (ks.length === r.opts.length) q.warn.push("tat-ca-do");
        if (q.opts.length < 4) q.warn.push("thieu-pa");
        if (q.opts.some((o) => !plain(o))) q.warn.push("pa-trong");
        q.exp = htmlQ(r.exp).replace(/^(?:<[bi]>)?(?:Giải thích|Lời giải(?: chi tiết)?)\s*[:.]\s*/i, "");
      } else if (r.subs.length >= 2) {
        const ds = r.subs.map((s) => dsOf(s.l));
        const whole = r.subs.map((s) => redRatio(s.mark) > 0.4 || redRatio(s.l) > 0.6);
        const byText = ds.some(Boolean);
        const isTf = byText || r.tbl || (r.key2 && /^[01?]+$/.test(r.key2)) || /đúng\s*[-–\/ ]+\s*sai/i.test(r.part) || (whole.some(Boolean) && !r.guide.length);
        if (isTf) {
          q.type = "tf";
          q.q = htmlQ(r.stem);
          q.opts = r.subs.map((s, i) => htmlQ([ds[i] ? cut(s.l, 0, ds[i].at) : s.l]));
          const col = r.subs.map((s, i) => (byText ? (ds[i] ? ds[i].v : "?") : whole[i] ? "1" : "0")).join("");
          const tb = r.tbl || (r.key2 && /^[01?]+$/.test(r.key2) ? r.key2 : null);
          const marked = byText || whole.some(Boolean);
          q.key = marked ? col : tb || "?".repeat(q.opts.length);
          if (marked && col.includes("?") && tb) q.key = [...col].map((c, i) => (c === "?" ? tb[i] || "?" : c)).join("");
          if (!marked && tb) q.lay = r.co ? "dong" : "bang";
          if (q.key.includes("?")) q.warn.push("khong-do");
          if (marked && tb && !tb.includes("?") && tb !== q.key) q.warn.push("mau-thuan");
          if (q.opts.length !== 4) q.warn.push("thieu-pa");
          q.exps = r.subs.map((s) => htmlQ(s.exp));
        } else {
          q.type = "essay";
          q.q = htmlQ(r.stem.concat(r.subs.map((s) => ({ s: s.mark.s + s.l.s, f: s.mark.f.concat(s.l.f) }))));
          q.guide = htmlQ(r.guide);
        }
      } else if (r.ngan != null) {
        // Câu trả lời ngắn: học sinh gõ số hoặc từ
        q.type = "dien";
        q.q = htmlQ(r.stem);
        q.opts = [u.esc(r.ngan)];
        q.exp = htmlQ(r.exp).replace(/^(?:<[bi]>)?(?:Giải thích|Lời giải(?: chi tiết)?)\s*[:.]\s*/i, "");
        q.lay = "dong";
      } else {
        q.type = "essay";
        q.q = htmlQ(r.stem);
        q.guide = htmlQ(r.guide);
        if (r.key2) q.warn.push("thieu-pa");
      }
      if (!plain(q.q)) {
        if (q.mat) ((q.q = q.mat), (q.mat = ""));
        else q.warn.push("de-trong");
      }
      if (r.img.length > 1) q.imgs = r.img.slice(1);
      return q;
    });
    // Trùng, nhảy số
    const seen = {};
    out.forEach((q, i) => {
      const k = u.fold(plain(q.mat) + plain(q.q) + q.opts.map(plain).join("|")).replace(/[^a-z0-9]/g, "");
      if (seen[k] != null) (q.warn.push("trung"), (q.dup = seen[k] + 1));
      else seen[k] = i;
      const p = out[i - 1];
      if (p && p.part === q.part && q.no !== p.no + 1 && q.no !== 1) q.warn.push("nhay-so");
    });
    return out;
  }
  // Đáp án lấy từ đâu, để báo một dòng cho thầy cô sau khi nhập
  I.LAY = { bang: "bảng đáp án", dong: "dòng “Đáp án” dưới câu hỏi", gach: "phương án gạch chân", dam: "phương án in đậm" };
  I.nguon = (qs) => {
    const c = {};
    qs.forEach((q) => q.lay && (c[q.lay] = (c[q.lay] || 0) + 1));
    return Object.keys(c).map((k) => `${c[k]} câu theo ${I.LAY[k]}`).join(", ");
  };
  I.WARN = {
    "cong-thuc": "Có công thức MathType: gõ lại bằng công cụ Phương trình của Word hoặc chụp ảnh",
    "khong-do": "Chưa thấy đáp án: thầy cô bấm chọn phương án đúng",
    "nhieu-do": "Nhiều phương án được đánh dấu: xác nhận đây là câu nhiều đáp án",
    "tat-ca-do": "Mọi phương án đều tô đỏ",
    "thieu-pa": "Thiếu hoặc khác 4 phương án/ý",
    "pa-trong": "Có phương án trống",
    "nhay-so": "Số câu nhảy cóc",
    trung: "Trùng với câu khác",
    "mau-thuan": "Phương án đánh dấu khác với đáp án ghi trong đề",
    "tu-bang": "Lấy đáp án từ bảng đáp án", // phiên bản cũ còn ghi nhãn này
    "de-trong": "Chưa đọc được đề"
  };

  /* ================= EXCEL MẪU ================= */
  const TYPES = { "trắc nghiệm": "mcq", "1 đáp án": "mcq", "nhiều đáp án": "multi", "đúng/sai": "tf", "đúng sai": "tf", "tự luận": "essay", "khảo sát": "khaosat", "thăm dò": "khaosat", "đám mây": "maytu" };
  async function readXlsx(buf) {
    if (!window.XLSX) await u.loadScript("js/vendor/xlsx.full.min.js");
    const wb = window.XLSX.read(buf, { type: "array" });
    const rows = window.XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]], { header: 1, defval: "", raw: false });
    const hi = rows.findIndex((r) => r.some((c) => /câu hỏi/i.test(c)));
    if (hi < 0) throw new Error("Không thấy cột “Câu hỏi”. Thầy cô dùng đúng tệp Excel mẫu.");
    const col = (rx) => rows[hi].findIndex((c) => rx.test(String(c)));
    const C = { q: col(/câu hỏi/i), t: col(/dạng/i), k: col(/đáp án/i), s: col(/thời gian/i), e: col(/giải thích/i), l: col(/mức/i) };
    const O = rows[hi].map((c, i) => (/phương án|^ý\s/i.test(String(c)) ? i : -1)).filter((i) => i >= 0);
    return rows.slice(hi + 1).filter((r) => String(r[C.q] || "").trim()).map((r, i) => {
      const opts = O.map((c) => String(r[c] || "").trim()).filter(Boolean).map(u.esc);
      const key = String(r[C.k] || "").trim();
      const t0 = String(r[C.t] || "").trim().toLowerCase();
      let type = Object.keys(TYPES).find((k) => t0.includes(k));
      type = type ? TYPES[type] : /^[đs\s,;-]+$/i.test(key) && opts.length ? "tf" : !opts.length ? "essay" : /[,;]/.test(key) ? "multi" : "mcq";
      const q = { id: u.uid(8), type, q: u.esc(String(r[C.q]).trim()).replace(/\n/g, "<br>"), mat: "", opts: type === "essay" || type === "maytu" ? [] : opts, key: "", exp: C.e >= 0 ? u.esc(String(r[C.e] || "")) : "", lv: C.l >= 0 ? LV(r[C.l]) : "", tag: "", part: "", sec: "", pt: 1, time: C.s >= 0 ? Number(r[C.s]) || 0 : 0, img: "", no: i + 1, src: [{ t: r.join(" | "), r: "" }], warn: [] };
      if (type === "tf") {
        const v = key.match(/đúng|sai|đ|s/gi) || [];
        q.key = opts.map((_, k) => (v[k] ? (/^đ/i.test(v[k]) ? "1" : "0") : "?")).join("");
        if (q.key.includes("?")) q.warn.push("khong-do");
      } else if ((type === "khaosat" || type === "maytu")) {
        if (type === "khaosat" && opts.length < 2) q.warn.push("thieu-pa");
      } else if (type !== "essay") {
        q.key = (key.toUpperCase().match(/[A-F1-6]/g) || []).map((x) => (/\d/.test(x) ? x - 1 : x.charCodeAt(0) - 65)).filter((x) => x < opts.length).join(",");
        if (!q.key) q.warn.push("khong-do");
        if (opts.length < 2) q.warn.push("thieu-pa");
      } else q.guide = u.esc(key);
      return q;
    });
  }

  /* ================= CỔNG VÀO ================= */
  I.read = async function (file, onProgress) {
    const name = file.name || "";
    const buf = await file.arrayBuffer();
    let qs;
    MX = [];
    if (/\.doc$/i.test(name)) throw new Error("Đây là tệp Word đời cũ (.doc). Thầy cô mở bằng Word, chọn Lưu thành → Word Document (.docx) rồi tải lại.");
    if (buf.byteLength > 30 * 1048576) throw new Error("Tệp lớn hơn 30 MB. Thầy cô nén ảnh trong Word rồi tải lại.");
    // Lỗi của thư viện đọc tệp là tiếng Anh: đổi sang lời chỉ cách sửa
    const doc = async (f, loai, sua) => {
      try {
        return await f();
      } catch (e) {
        console.warn(e);
        if (/[À-ỹ]/.test(String(e && e.message))) throw e;
        throw new Error(/memory|allocation|too large/i.test(String(e && e.message)) ? "Tệp quá nặng so với máy này. Thầy cô nén ảnh trong tệp hoặc tách thành hai tệp rồi tải lại." : `Không mở được tệp ${loai} này, có thể tệp bị hỏng hoặc đang đặt mật khẩu. ${sua}`);
      }
    };
    if (/\.docx$/i.test(name)) {
      if (!window.JSZip) await u.loadScript("js/vendor/jszip.min.js");
      onProgress && onProgress("Đang đọc tệp Word…");
      qs = await doc(async () => finish(parse(await readDocx(buf))), "Word", "Thầy cô mở tệp bằng Word, lưu lại thành .docx mới rồi tải lên.");
    } else if (/\.pdf$/i.test(name)) qs = await doc(async () => finish(parse(await readPdf(buf, onProgress), { pdf: true })), "PDF", "Thầy cô mở tệp gốc rồi xuất lại PDF, hoặc tải bản Word lên.");
    else if (/\.(xlsx|xls|csv)$/i.test(name)) qs = await doc(() => readXlsx(buf), "Excel", "Thầy cô tải lại tệp Excel mẫu, dán câu hỏi vào rồi tải lên.");
    else throw new Error("Chỉ nhận tệp Word (.docx), PDF có lớp chữ hoặc Excel mẫu.");
    if (!qs.length) throw new Error("Không tìm thấy câu hỏi nào. Câu hỏi cần bắt đầu bằng “Câu 1.” và phương án bằng “A.”, “B.”…");
    return qs.map(restore);
  };
  L360.ArenaImport = I;
})();
