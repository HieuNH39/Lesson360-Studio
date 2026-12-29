/* Xuất bài giảng PowerPoint (.pptx) từ các tiết học, để dạy cả khi lớp không có thiết bị.
   Bộ nhận diện theo từng bài (js/core/nhandien.js), khung vẽ (pptxkhung.js), khối nội dung (pptxkhoi.js), hậu kì (pptxhauki.js).
   Mỗi hoạt động có trang nhiệm vụ, trang kết quả, trang chốt; mỗi mục có một trang GHI BÀI; lời giảng, câu hỏi, đáp án nằm ở ghi chú. */
(function () {
  const L360 = window.L360;
  const u = L360.u;
  const PX = L360.PX, XK = L360.PXK;
  const { W, H, MX, CW, Y0, Y1, arr, thuan } = PX;
  const { K, txt, tong } = XK;
  const M20 = 21;
  const LET = "ABCDEFGHIJ";
  const PHA = { "khoi-dong": "Khởi động", "hinh-thanh": "Hình thành kiến thức", "luyen-tap": "Luyện tập", "van-dung": "Vận dụng" };

  /* ---------- Làm sạch dữ liệu: giáo án có thể sai kiểu, thiếu trường, khối lạ ---------- */
  const DK = /[\u0000-\u0008\u000b\u000c\u000e-\u001f\ufffe\uffff]/g;
  const toStr = (v) => (v == null ? "" : typeof v === "string" ? v.replace(/\u000b|\u000c/g, "\n").replace(DK, "") : Array.isArray(v) ? v.map(toStr).filter((x) => x.trim()).join("\n") : typeof v === "object" ? toStr(v.text || v.label || v.title || v.ten || v.term || "") : String(v));
  const boGV = (t) => t.replace(/\s*\[(?:GV|Giáo viên|Kiểm tra|cần kiểm tra)[^\]]*\]/gi, "").replace(/[ \t]+([.,;:])/g, "$1");
  const STRF = ["md", "text", "title", "caption", "center", "left", "right", "bothLabel", "source", "nguon", "so", "ten", "mota", "chude", "label", "value", "desc", "time", "year", "term", "def", "alt", "query", "icon", "q", "explain", "question", "instructions", "task", "keyword", "keyClue", "clue", "placeholder", "mission", "script", "credit", "src", "commons", "url", "edu", "conclusion", "reasonPrompt", "de", "kq", "note", "observe", "safety"];
  function sachObj(o) {
    if (!o || typeof o !== "object" || Array.isArray(o)) return {};
    const x = Object.assign({}, o);
    STRF.forEach((k) => {
      if (k in x && x[k] != null && typeof x[k] !== "boolean") x[k] = boGV(toStr(x[k]));
    });
    return x;
  }
  const strs = (v) => arr(v).filter((x) => x != null).map((x) => boGV(toStr(x))).filter((x) => x.trim());
  const objs = (v, f) => arr(v).filter((x) => x != null && x !== "").map((x) => (typeof x === "object" && !Array.isArray(x) ? sachObj(x) : f(toStr(x))));
  const HINH_MOI = ["hinhve", "dothi", "luocdo", "hatvimo", "mach", "luudo", "hinhchuthich", "cochet", "sodolai", "latcat", "tiettau", "khuongnhac", "santap"];
  function sachKhoi(b) {
    if (b == null || b === "") return null;
    if (typeof b !== "object" || Array.isArray(b)) {
      const t = toStr(b);
      return t.trim() ? { kind: "text", md: t } : null;
    }
    const x = sachObj(b), k = x.kind;
    if (["chude", "tenbai", "muc"].includes(k)) return Object.assign(x, { muc: strs(b.muc), bai: strs(b.bai), y: strs(b.y) });
    if (!K[k] && !HINH_MOI.includes(k)) {
      const t = x.md || x.text || x.title || (L360.blocks.plain ? L360.blocks.plain(b) : "") || "";
      return String(t).trim() ? { kind: "text", md: String(t) } : null;
    }
    if (HINH_MOI.includes(k)) return x;
    if (k === "list" || k === "cycle") x.items = strs(arr(x.items).map((i) => (i && typeof i === "object" ? i.text || i.label || i.title : i)));
    else if (k === "keyterms") x.items = objs(x.items, (t) => ({ term: t, def: "" })).filter((i) => ((i.term || "") + (i.def || "")).trim());
    else if (k === "stats") x.items = objs(x.items, (t) => ({ value: t, label: "" })).filter((i) => ((i.value || "") + (i.label || "")).trim());
    else if (k === "timeline" || k === "pyramid" || k === "cards") x.items = objs(x.items, (t) => ({ label: t })).filter((i) => (i.label || i.title || i.time || i.desc || "").trim());
    else if (k === "vocab") x.items = arr(b.items).filter(Boolean).map((v) => (typeof v === "object" ? sachObj(v) : { word: toStr(v) }));
    else if (k === "dialogue") x.lines = arr(b.lines).filter(Boolean).map((v) => (typeof v === "object" ? { who: toStr(v.who || v.speaker || v.name), text: toStr(v.text || v.line) } : { who: "", text: toStr(v) }));
    else if (k === "mindmap") x.branches = arr(x.branches).filter((v) => v != null && v !== "").map((br) => (typeof br === "object" && !Array.isArray(br) ? Object.assign(sachObj(br), { items: strs(br.items) }) : { label: toStr(br), items: [] }));
    else if (k === "compare") {
      // Ô tiêu đề để trống vẫn là một cột: không được dồn cột.
      Object.assign(x, XK.chuanBang(Object.assign({}, b, { columns: arr(b.columns).map((c) => boGV(toStr(c))), rows: arr(b.rows).filter((r) => r != null).map((r) => (Array.isArray(r) ? r.map((c) => boGV(toStr(c))) : [toStr(r)])) })));
      if (!x.rows.length) return null;
    } else if (k === "flow") x.steps = arr(x.steps).filter((v) => v != null && v !== "").map((v) => (typeof v === "object" && !Array.isArray(v) ? sachObj(v) : { label: toStr(v) }));
    else if (k === "gallery") x.images = arr(x.images).filter((v) => v && typeof v === "object" && !Array.isArray(v)).map(sachObj);
    else if (k === "steps") x.items = strs(arr(x.items).map((i) => (i && typeof i === "object" ? i.text || i.label || i.nd : i)));
    else if (k === "venn") ["leftItems", "rightItems", "both"].forEach((f) => (x[f] = strs(x[f])));
    const co = { list: x.items, cycle: x.items, keyterms: x.items, stats: x.items, timeline: x.items, pyramid: x.items, cards: x.items, vocab: x.items, dialogue: x.lines, mindmap: x.branches, flow: x.steps, gallery: x.images, steps: x.items }[k];
    if (co && !co.length) return null;
    const dA = k === "text" && String(x.md || x.text || "").match(/^\s*\**(?:Đáp án|Gợi ý đáp án|Trả lời)\**\s*[:.]\s*([\s\S]+)$/i);
    if (dA) return { kind: "conclusion", text: dA[1], dap: 1 };
    if (["text", "quote", "tulieu", "passage", "conclusion", "note", "question", "code"].includes(k) && !(x.md || x.text || "").trim()) return null;
    return x;
  }
  function sachCau(q) {
    const x = L360.Pack.chuanCau ? L360.Pack.chuanCau(sachObj(q)) : sachObj(q);
    if (!x || (!(x.q || "").trim() && !x.text && !arr(x.options).length && !arr(x.statements).length)) return null;
    ["options", "groups", "bank"].forEach((f) => (x[f] = strs(x[f])));
    x.statements = arr(x.statements);
    x.items = arr(x.items);
    return x;
  }
  function sachBuoc(st) {
    const s = sachObj(st);
    s.minutes = Math.max(0, Math.round(Number(st.minutes) || 0));
    if ("pages" in st || s.type === "slide") s.pages = arr(st.pages).filter((pg) => pg && typeof pg === "object").map((pg) => Object.assign({}, pg, { title: boGV(toStr(pg.title)), blocks: arr(pg.blocks).map(sachKhoi).filter(Boolean) })).filter((pg) => pg.blocks.length);
    if ("questions" in st) s.questions = arr(st.questions).map(sachCau).filter(Boolean);
    if (s.type === "crossword") s.rows = arr(st.rows).filter((r) => r && typeof r === "object").map((r) => { const answer = toStr(r.answer).replace(/\s+/g, "").toUpperCase().slice(0, 16); return { answer, clue: toStr(r.clue), key: Math.max(0, Math.min(answer.length - 1, Number(r.key) || 0)) }; }).filter((r) => r.answer).slice(0, 10);
    ["options", "roles"].forEach((f) => f in st && (s[f] = strs(st[f])));
    ["cards", "items", "pairs", "fields", "resources", "groups"].forEach((f) => f in st && f !== "questions" && (s[f] = arr(st[f]).filter((x) => x != null && x !== "").map((x) => (typeof x === "object" && !Array.isArray(x) ? sachObj(x) : boGV(toStr(x))))));
    if (st.media) s.media = sachKhoi(st.media);
    return s;
  }
  function sachGoi(p) {
    const x = Object.assign({}, p);
    x.title = toStr(p.title) || "Bài học";
    x.objectives = strs(p.objectives);
    x.steps = arr(p.steps).filter((st) => st && typeof st === "object").map(sachBuoc);
    // Ảnh tìm tự động không đúng nội dung trang thì bỏ, trang chuyển sang hình vẽ của bài
    const mon = `${toStr(p.subject)} ${toStr(p.subjectId)}`, dia = /địa l[íý]|dia-li/i.test(mon) && !/khởi nghĩa|phong trào|chiến tranh|cách mạng|triều|vua|nhà nước|thế kỉ|kháng chiến|văn minh|đế quốc|trung đại|cổ đại/i.test(x.title + " " + x.steps.map((s) => toStr(s.title)).join(" "));
    const hop = (b, t) => dia || !L360.Images || !L360.Images.hopTrang || L360.Images.hopTrang(b, t, mon);
    x.steps.forEach((s) => (s.pages = Array.isArray(s.pages) ? s.pages.map((pg) => Object.assign({}, pg, { blocks: arr(pg.blocks).map((b) => {
      const t = `${toStr(pg.title)} ${toStr(b.title)}`;
      if (b.kind === "image" && !hop(b, t)) return Object.assign({}, b, { src: "" });
      if (b.kind === "gallery") return Object.assign({}, b, { images: arr(b.images).filter((im) => hop(im, t)) });
      return b;
    }) })) : s.pages));
    return x;
  }

  /* ---------- Chia trang ---------- */
  // Thước đo không cần tệp PowerPoint: chỉ dùng các hàm đo chữ.
  const THUOC = {};
  // Câu hỏi quan sát khai ngay trong khối hình tách thành ô hỏi riêng; bản đồ chỉ có ghim thành lược đồ; lỗi hay gặp thành trang riêng
  const TU_HOI = new Set(["tulieu", "docvan", "nghe", "bangsolieu", "question"]);
  function tachKhoi(b) {
    if (b.kind === "map" && !b.src && L360.KhoiHinh) b = L360.KhoiHinh.tuBanDo(b) || b;
    if (b.kind === "loigiai") {
      const c = arr(b.cach).length ? b.cach : [{}], out = c.map((x, i) => Object.assign({}, b, { cach: [x], title: [i ? "" : txt(b.title), c.length > 1 ? txt(x.ten) || `Cách ${i + 1}` : ""].filter(Boolean).join(" · "), saiLam: undefined }));
      if (b.saiLam && arr(b.saiLam.loiGiai).length) out.push(Object.assign({ kind: "sailam" }, b.saiLam));
      return out;
    }
    // Văn bản nhiều cột: trang đầu để đọc trọn văn bản, trang sau tìm hiểu từ ngữ, trả lời câu hỏi
    if (b.kind === "docvan" && arr(b.cot).length > 1 && (arr(b.danhDau).length || XK.dsHoi(b).length)) return [Object.assign({}, b, { danhDau: [], hoi: undefined, dap: undefined }), Object.assign({}, b, { cot: [b.cot[b.cot.length - 1]], title: "" })];
    if (TU_HOI.has(b.kind) || !(b.hoi || b.dap)) return [b];
    const h = XK.dsHoi(b);
    return [Object.assign({}, b, { hoi: undefined, dap: undefined })].concat(h.map((x) => ({ kind: "question", text: x.q, dap: x.dap })));
  }
  const thuocCua = (font) => (THUOC[font || ""] = THUOC[font || ""] || PX.Deck({ ShapeType: {} }, { T: { SERIES: ["#000000"] } }, { font }));
  const DAU = ["chude", "tenbai", "muc"];
  const laHoi = (b) => b.kind === "question", laChot = (b) => b.kind === "conclusion" || b.kind === "note";
  const laNhin = (b) => !!(K[b.kind] && K[b.kind].nhin);
  const RONG = (b) => (K[b.kind] && K[b.kind].rong) || (b.kind === "timeline" && arr(b.items).length > 5) || (b.kind === "flow" && arr(b.steps).length > 5) || (b.kind === "steps" && arr(b.items).length > 3) || (b.kind === "keyterms" && arr(b.items).length > 5);
  const G = 0.2;
  const canCao = (M, bl, w) => tong(bl.map((b) => (K[b.kind] ? K[b.kind].cao(M, b, w) : 1))) + G * Math.max(0, bl.length - 1);
  const HTR = (t, w) => Y1 - Y0 - (PX.haiDong(t || "", w) ? 0.28 : 0);
  // Khối dài hơn một trang: chia theo ý, theo hàng, theo đoạn; không thu nhỏ chữ.
  function cheKhoi(M, b, w, H1) {
    if (canCao(M, [b], w) <= H1 + 0.03) return [b];
    // Tư liệu quá dài: câu hỏi sau sang trang kế, khung trích giữ nguyên
    if (b.kind === "tulieu" && Array.isArray(b.hoi) && b.hoi.length > 1) { const n = Math.ceil(b.hoi.length / 2); return [Object.assign({}, b, { hoi: b.hoi.slice(0, n) }), Object.assign({}, b, { hoi: b.hoi.slice(n), giaiNghia: [] })]; }
    const F = { list: "items", keyterms: "items", steps: "items", vocab: "items", timeline: "items", cards: "items", stats: "items", compare: "rows", dialogue: "lines", flow: "steps", code: "text", passage: "text", text: "md", note: "text", conclusion: "text", question: "text" }[b.kind];
    if (!F) return [b];
    const f = F === "md" && b.md == null ? "text" : F, ds = Array.isArray(b[f]) ? b[f].slice() : String(b[f] || "").split("\n").filter((x) => x.trim() || b.kind === "code");
    let L = ds;
    if (L.length < 2 && !Array.isArray(b[f])) L = String(b[f] || "").split(/(?<=[.!?…])\s+/);
    if (L.length < 2) return [b];
    const noi = b.kind === "code" ? "\n" : ds.length < 2 ? " " : "\n";
    const mk = (xs) => Object.assign({}, b, { [f]: Array.isArray(b[f]) ? xs : xs.join(noi) });
    const out = [];
    let cur = [];
    L.forEach((x) => {
      if (cur.length && canCao(M, [mk(cur.concat([x]))], w) > H1) out.push(cur), (cur = [x]);
      else cur.push(x);
    });
    if (cur.length) out.push(cur);
    const z = out.length;
    if (z > 1 && out[z - 1].length === 1 && out[z - 2].length > 2 && canCao(M, [mk([out[z - 2][out[z - 2].length - 1], ...out[z - 1]])], w) <= H1) out[z - 1].unshift(out[z - 2].pop());
    return out.map((xs, i) => {
      const y = mk(xs);
      if (b.kind === "steps") (i ? delete y.de : 0, i < z - 1 ? delete y.kq : 0), (y._tu = tong(out.slice(0, i).map((q) => q.length)));
      if (b.kind === "code" && i < z - 1) delete y.out;
      if (i) delete y.title;
      return y;
    });
  }
  const W2 = 5.35; // cột chữ khi có hình bên cạnh
  function chiaTrang(M, pg) {
    const t = pg.title, H1 = HTR(t);
    let bl = pg.blocks;
    const rRieng = bl.filter((b) => b.kind === "sailam");
    if (rRieng.length && bl.length > rRieng.length) return chiaTrang(M, Object.assign({}, pg, { blocks: bl.filter((b) => b.kind !== "sailam") })).concat(rRieng.map((b) => Object.assign({}, pg, { title: "Bạn này sai ở đâu?", blocks: [b] })));
    const anhs = bl.filter((b) => b.kind === "image");
    if (anhs.length > 1) bl = bl.filter((b) => b.kind !== "image").concat([{ kind: "gallery", images: anhs }]);
    // Ảnh chưa tìm được thì coi như không có; chỉ giữ khi trang không còn gì khác
    const coHinh = (b) => laNhin(b) && (!["image", "map"].includes(b.kind) || b.src) && (b.kind !== "gallery" || arr(b.images).some((x) => x.src));
    if (bl.some((b) => !laNhin(b) || coHinh(b))) bl = bl.filter((b) => !laNhin(b) || coHinh(b));
    const nhin = bl.filter(laNhin), hoi = bl.filter(laHoi), chot = bl.filter(laChot), chu = bl.filter((b) => !laNhin(b) && !laHoi(b) && !laChot(b));
    const mk = (blocks, them) => Object.assign({}, pg, { blocks }, them);
    const out = [];
    // Hình vẽ rộng (hạt vi mô, lưu đồ, nhạc…) coi như khối nội dung đứng riêng
    const xepDoc = (ds) => {
      // xếp chồng theo chiều cao, tối đa hai khối nội dung một trang
      const phu = hoi.concat(chot);
      let cur = [];
      const lon = ds.flatMap((b) => cheKhoi(M, b, CW, H1));
      const trang = [];
      lon.forEach((b) => {
        if (cur.length && (canCao(M, cur.concat([b]), CW) > H1 || cur.length >= 3 || (RONG(b) && cur.some(RONG)))) trang.push(cur), (cur = [b]);
        else cur.push(b);
      });
      if (cur.length) trang.push(cur);
      if (!trang.length) trang.push([]);
      phu.forEach((b) => {
        const z = trang[trang.length - 1];
        if (!z.length || canCao(M, z.concat([b]), CW) <= H1) z.push(b);
        else trang.push([b]);
      });
      return trang.filter((x) => x.length).map((x) => mk(x));
    };
    if (!nhin.length) return xepDoc(chu);
    // Có hình: hình đứng cạnh chữ nếu chữ vừa cột; khối rộng thì sang trang riêng.
    const n0 = nhin[0], conLai = nhin.slice(1);
    const canh = [], rieng = [];
    let con = n0.kind === "gallery" ? 0 : H1;
    const thu = (b) => {
      const c = canCao(M, [b], W2) + (canh.length ? G : 0);
      if (!RONG(b) && c <= con) canh.push(b), (con -= c);
      else rieng.push(b);
    };
    chu.concat(hoi, chot).forEach(thu);
    if (n0.kind === "gallery") {
      const day = hoi.concat(chot).slice(0, 1).filter((b) => canCao(M, [b], CW) <= 1.4);
      out.push(mk([n0].concat(day)));
      const r = chu.concat(hoi, chot).filter((b) => !day.includes(b));
      if (r.length) out.push(...chiaTrang(M, mk(r)));
    } else {
      // Mọi khối chữ đều dài: chia nhỏ khối đầu để trang có hình vẫn có chữ đi kèm
      out.push(mk([n0].concat(canh)));
      if (rieng.length) out.push(...chiaTrang(M, mk(rieng)));
    }
    conLai.forEach((b) => out.push(mk([b])));
    // Trang nhiều chữ đứng trước hình nếu trong giáo án chữ đứng trước
    if (rieng.length && bl.indexOf(rieng[0]) < bl.indexOf(n0) && !canh.length) out.push(out.shift());
    return out;
  }
  // Phần ghi vở → các dòng [nhãn, nội dung]
  function dongVo(b) {
    const L = String(b.text || "").split("\n").map((x) => x.replace(/^\s*[-•*+]\s*/, "").trim()).filter(Boolean);
    return L.map((x) => {
      const m = x.match(/^(\*\*)?([^:*]{2,40}?)\1?\s*:\1?\s+(.+)$/s);
      return m && !/\$/.test(m[2]) ? [m[2].trim(), m[3].trim()] : ["", x];
    });
  }
  function caoVo(M, ds, pt) {
    const nh = ds.filter((x) => x[0]).length >= ds.length / 2, w1 = 2.55, w2 = nh ? 8.05 : 10.7;
    return ds.map(([a, t]) => Math.max(nh && a ? M.cao(a, w1, pt, { f: "H", dam: true }) : 0, M.cao(nh ? t : a ? `**${a}**: ${t}` : t, w2, pt)) + 0.24);
  }
  function chiaVo(M, b) {
    const ds = dongVo(b), out = [];
    let cur = [];
    ds.forEach((d) => {
      if (cur.length && tong(caoVo(M, cur.concat([d]), 21)) > 5.05) out.push(cur), (cur = [d]);
      else cur.push(d);
    });
    if (cur.length) out.push(cur);
    return out;
  }
  const loiCua = (x) => {
    if (!x) return [];
    try {
      return L360.Pack.loi ? L360.Pack.loi(x) : [["Lời giảng", toStr(x)]];
    } catch (e) {
      return [["Lời giảng", toStr(x)]];
    }
  };
  const mucLoi = (x, re) => (loiCua(x).find(([k]) => re.test(k)) || [])[1] || "";
  // Rút 2–4 câu chốt ngắn từ đoạn chốt dài
  function cauChot(t) {
    const L = String(t || "").replace(/^GV[^:]*:\s*/gm, "").split(/\n+|(?<=[.!?])\s+(?=[\p{Lu}“"\d])/u).map((x) => x.replace(/^\s*[-•*]\s*/, "").trim()).filter((x) => x.length > 12 && !/^(GV|HS|Các em|Vậy)\b/.test(x));
    const out = [];
    for (const x of L) if (out.length < 4 && x.length <= 150 && (x.length >= 34 || /\d/.test(x))) out.push(x);
    return out;
  }
  // Câu hỏi dẫn trong lời giảng: mục "Câu hỏi", không có thì câu cuối cùng kết thúc bằng dấu hỏi
  function cauHoiLoi(x) {
    const h = mucLoi(x, /hỏi/i).split("\n")[0].trim();
    if (h) return h.length <= 170 ? h : (h.match(/[^.?!]*\?/) || [""])[0].trim();
    const L = (loiCua(x).filter(([k]) => /giảng|dẫn/i.test(k)).map(([, t]) => t).join(" ").match(/[^.?!…:]*\?/g) || []).map((t) => t.replace(/^[\s”"]+/, "").trim()).filter((t) => t.length > 14 && t.length <= 150);
    if (L.length) return L[L.length - 1].charAt(0).toUpperCase() + L[L.length - 1].slice(1);
    // Câu hỏi cụt ("Vì sao?"): lấy cả câu đứng trước cho đủ ý
    const c = loiCua(x).filter(([k]) => /giảng|dẫn/i.test(k)).map(([, t]) => t).join(" ").match(/([^.?!:]{12,120}[.!])\s+((?:Vì sao|Tại sao|Để làm gì|Nhằm mục đích gì|Như thế nào)[^.?!]*\?)/);
    return c ? `${c[1].trim()} ${c[2]}` : "";
  }
  // Đáp án nằm trong lời giảng: "Đáp án: …" (bấm mới hiện)
  function dapLoi(x) {
    const m = loiCua(x).map(([, t]) => t).join("\n").match(/Đáp án\s*:\s*([^\n]+)/i);
    return m && m[1].length <= 190 ? m[1].trim().replace(/[.;]\s*$/, "") : "";
  }
  const nhieuNhom = (M, q) => q.groups.length > 3 || q.items.length > 8 || q.items.some((x) => M.rong(txt(x), M20) > 5.4) || (q.groups.length === 3 && q.items.length > 6);
  const NGAN = (t) => { const x = thuan(t).trim(); return x.length <= 28 && !/\n/.test(x); };
  const dapNgan = (q) => (q.kind === "mcq" ? (q.answer != null ? txt(q.options[q.answer]) : "") : q.kind === "short" ? txt(q.answer) : "");
  // Trò thắp sáng gọn trên một trang: câu hỏi và đáp án đều ngắn, không cần phương án
  const gonThap = (M, qs) => qs.length >= 3 && qs.length <= 6 && qs.every((q) => dapNgan(q) && NGAN(dapNgan(q)) && !/nào sau đây|dưới đây|which of|ý nào|phát biểu nào|đâu là/i.test(q.q) && M.cao(q.q, CW / qs.length - 0.45, M20, { dam: true }) <= 2.1);
  function chuMat(tu, n) {
    // Chia từ khoá thành n mảnh: theo từ nếu vừa, không thì theo chữ cái
    const t = String(tu || "").trim().toUpperCase(), w = t.split(/\s+/).filter(Boolean);
    if (!t) return Array(n).fill("");
    if (w.length === n) return w;
    const c = [...t.replace(/\s+/g, "")], out = [];
    if (c.length < n) return c.concat(Array(n - c.length).fill("★"));
    let i = 0;
    for (let k = 0; k < n; k++) {
      const l = Math.ceil((c.length - i) / (n - k));
      out.push(c.slice(i, i + l).join(""));
      i += l;
    }
    return out;
  }
  // Trang "Nối bài" đầu tiết sau: PowerPoint đã có trang "Tiết trước – Hôm nay" nên không lặp lại
  const laNoiBai = (pg) => !!pg && (pg.noiBai === true || (txt(pg.title) === "Nối bài" && arr(pg.blocks).length === 1 && pg.blocks[0].kind === "question"));
  function plan(packs, opt = {}) {
    const M = thuocCua(opt.font);
    packs = arr(packs).map((p) => sachGoi(p.schema === "l360-pack/2" && p.steps ? p : L360.Pack.normalize(sachGoi(p)))).sort((a, b) => ((a.tiet || {}).so || 1) - ((b.tiet || {}).so || 1));
    const slides = [], range = {};
    const add = (o) => (slides.push(o), o);
    let hanhTrinh = false;
    const mucCa = packs.flatMap((p) => p.steps.flatMap((s) => arr(s.pages).flatMap((pg) => pg.blocks.filter((b) => b.kind === "muc")))).filter((b, i, a) => a.findIndex((x) => txt(x.ten) === txt(b.ten)) === i);
    packs.forEach((p, pi) => {
      add(pi ? { k: "noibai", p, truoc: packs[pi - 1] } : { k: "bia", p, packs });
      let nMuc = slides.filter((x) => x.k === "momuc").length;
      p.steps.forEach((s, si) => {
        const tu = slides.length + 1, T = s.type;
        const trang = (o) => add(Object.assign({ p, s }, o));
        const chotRieng = () => {
          const c = cauChot(mucLoi(s.loi || s.script, /chốt/i));
          const sau = p.steps[si + 1];
          if (c.length >= 2 && !(sau && sau.vai === "chot")) trang({ k: "chot", y: c.slice(0, 3) });
        };
        if (T === "slide") {
          arr(s.pages).forEach((pg) => {
            if (pi && laNoiBai(pg)) return;
            const nd = [];
            pg.blocks.forEach((b) => {
              if (b.kind === "tenbai" || b.kind === "chude") {
                if (!hanhTrinh && b.kind === "tenbai" && (mucCa.length > 1 || arr(b.muc).length > 1 || arr(p.objectives).length > 1)) trang({ k: "hanhtrinh", pg, muc: mucCa });
                hanhTrinh = hanhTrinh || b.kind === "tenbai";
              } else if (b.kind === "muc") trang({ k: "momuc", pg, b, i: nMuc++, nhom: p.steps.filter((x) => x.muc && x.muc === s.muc) });
              else if (b.kind === "note") chiaVo(M, b).forEach((ds, i, a) => trang({ k: "ghibai", pg, b, ds, phan: a.length > 1 ? i + 1 : 0, muc: s.muc }));
              else nd.push(...tachKhoi(b));
            });
            if (nd.length) chiaTrang(M, Object.assign({}, pg, { blocks: nd })).forEach((q, i, a) => trang({ k: "trang", pg: q, i, n: a.length }));
          });
        } else if (T === "quiz" || T === "video" || T === "poll2") {
          if (T === "video") trang({ k: "trang", pg: { title: s.title || "Xem và suy nghĩ", blocks: [Object.assign({ kind: "video" }, s.source || {}, { url: (s.source || {}).url || s.url }), s.question ? { kind: "question", text: s.question } : null].filter(Boolean) } });
          const qs = T === "poll2" ? [{ kind: "mcq", q: s.question, options: strs(s.options), answer: typeof s.answer === "number" ? s.answer : null, explain: s.explain || s.conclusion || "", opinion: s.answer == null }] : arr(s.questions);
          const thap = T === "quiz" && ["puzzle", "gift"].includes(s.mode);
          if (thap && gonThap(M, qs)) trang({ k: "thap", qs });
          else qs.forEach((q, i) => { trang({ k: "cau", q, i, n: qs.length, thap }); if (q.kind === "sort" && nhieuNhom(M, q)) trang({ k: "nhomthe", q, i, n: qs.length }); });
          if (thap && !gonThap(M, qs) && s.keyword) trang({ k: "matlenh", qs });
        } else if (T === "match") {
          const ps = arr(s.pairs).filter((x) => txt(x.left) && txt(x.right));
          chiaGhep(M, ps, txt(s.question)).reduce((i, x) => (trang({ k: "ghep", ps: x, i }), i + x.length), 0);
        } else if (T === "order") {
          trang({ k: "xep" });
          trang({ k: "xepkq" });
          chotRieng();
        } else if (T === "groupwork") {
          trang({ k: "nhom" });
          if (arr(s.fields).length) trang({ k: "nhomkq" });
          chotRieng();
        } else if (T === "flash") {
          const ps = arr(s.pairs).length ? arr(s.pairs) : arr(s.cards).map((c) => ({ left: c.title || c.front, right: c.text || c.back }));
          for (let i = 0; i < ps.length; i += 6) trang({ k: "flash", ps: ps.slice(i, i + 6) });
        } else if (T === "crossword") trang({ k: "ochu" });
        else if (["wheel", "stance", "kwl"].includes(T)) {
          trang({ k: T });
          if (T === "stance") chotRieng();
        } else if (T === "cards" || T === "auction") trang({ k: "the" });
        else {
          trang({ k: "viec" });
          chotRieng();
        }
        if (slides.length >= tu) range[s.id] = [tu, slides.length];
      });
      const hw = L360.Pack.homework ? L360.Pack.homework(p) : p.homework || {};
      if (arr(hw.tasks).length || hw.prepare) add({ k: "venha", p, hw });
    });
    if (packs.some((p) => p.steps.some((s) => arr(s.pages).some((pg) => pg.blocks.some((b) => b.src || arr(b.images).some((x) => x.src)))))) add({ k: "nguon", p: packs[packs.length - 1], packs });
    return { slides, range, packs };
  }

  /* ---------- Ảnh: tải trước về dạng dữ liệu (tránh lỗi CORS khi đóng gói) ---------- */
  async function loadImage(src) {
    if (!src) return null;
    try {
      let data = src;
      if (!/^data:/.test(src)) {
        const ctl = new AbortController();
        const to = setTimeout(() => ctl.abort(), 12000);
        const r = await fetch(src, { signal: ctl.signal, mode: "cors" });
        clearTimeout(to);
        if (!r.ok) return null;
        const blob = await r.blob();
        if (!/^image\//.test(blob.type)) return null;
        data = await new Promise((res) => {
          const fr = new FileReader();
          fr.onload = () => res(fr.result);
          fr.readAsDataURL(blob);
        });
      }
      const dim = await new Promise((res) => {
        const im = new Image();
        im.onload = () => res({ w: im.naturalWidth || 4, h: im.naturalHeight || 3 });
        im.onerror = () => res(null);
        im.src = data;
      });
      if (!dim) return null;
      // Ảnh webp/svg → chuyển sang PNG cho PowerPoint.
      if (!/^data:image\/(png|jpe?g|gif)/i.test(data)) {
        const c = document.createElement("canvas");
        c.width = Math.min(1600, dim.w);
        c.height = Math.round((c.width * dim.h) / dim.w);
        const im = new Image();
        await new Promise((r) => ((im.onload = r), (im.onerror = r), (im.src = data)));
        c.getContext("2d").drawImage(im, 0, 0, c.width, c.height);
        data = c.toDataURL("image/png");
      } else if (dim.w > 1920 || data.length > 1600000) {
        // Ảnh quá lớn → thu về 1600 px để tệp nhẹ, mở nhanh trên máy chiếu.
        const c = document.createElement("canvas");
        c.width = Math.min(1600, dim.w);
        c.height = Math.round((c.width * dim.h) / dim.w);
        const im = new Image();
        await new Promise((r) => ((im.onload = r), (im.onerror = r), (im.src = data)));
        const g = c.getContext("2d");
        const png = /^data:image\/png/i.test(data);
        if (!png) {
          g.fillStyle = "#FFFFFF";
          g.fillRect(0, 0, c.width, c.height);
        }
        g.drawImage(im, 0, 0, c.width, c.height);
        const d2 = png ? c.toDataURL("image/png") : c.toDataURL("image/jpeg", 0.86);
        if (d2.length < data.length) data = d2;
      }
      return { data, w: dim.w, h: dim.h };
    } catch (e) {
      return null;
    }
  }
  function dsAnh(packs) {
    const out = new Set();
    const them = (b) => {
      if (!b) return;
      if (b.src && ["image", "map", "hinhchuthich"].includes(b.kind || "image")) out.add(b.src);
      arr(b.images).forEach((im) => im.src && out.add(im.src));
      if (b.kind === "video") {
        const v = L360.videoSource ? L360.videoSource(b) : {};
        if (v.poster) out.add(v.poster);
      }
    };
    packs.forEach((p) => p.steps.forEach((s) => {
      arr(s.pages).forEach((pg) => pg.blocks.forEach(them));
      arr(s.questions).forEach((q) => (q.image && out.add(typeof q.image === "string" ? q.image : q.image.src), them(q.hinh)));
      if (s.image) out.add(s.image);
      them(s.media);
      arr(s.items).forEach((x) => x && x.image && out.add(x.image));
      if (s.type === "video") {
        const v = L360.videoSource ? L360.videoSource(s.source || {}) : {};
        if (v.poster) out.add(v.poster);
      }
    }));
    return [...out].filter(Boolean);
  }

  /* ==================== Dựng từng loại trang ==================== */
  const R = {};
  let EN = false;
  const L_ = (vi, en) => (EN ? en : vi);
  const monCua = (p) => {
    const t = (L360.Curr && L360.Curr.subjectName && L360.Curr.subjectName(p.subjectId, p.grade)) || "", ten = t.length > 8 || !p.subject || p.subject.length <= t.length ? t || p.subject || "" : p.subject;
    return ten.replace(/^Lịch sử và Địa lí\s*–\s*phân môn\s*/i, "").replace(/ – phân môn.*$/, "").replace(/^(Hoạt động trải nghiệm).*$/i, "$1");
  };
  const phanCua = (d) => (d.s ? (d.s.phase === "hinh-thanh" && d.s.muc ? d.s.muc : PHA[d.s.phase] || "Bài học") : d.k === "bia" ? "Mở đầu" : d.k === "venha" || d.k === "nguon" ? "Về nhà" : `Tiết ${((d.p || {}).tiet || {}).so || ""}`.trim());
  const tenHoat = (d, md) => {
    const t = txt(d.s && d.s.title).replace(/^(Câu hỏi|Ghi vở|Nhiệm vụ)\s*[–.:-]\s*/i, "").replace(/\s*\(khởi động\)\s*/i, "").trim();
    const pha = PHA[d.s && d.s.phase] || "";
    if (!t || /^(mở đầu|luyện tập|vận dụng|câu hỏi)$/i.test(t)) return md || pha || "Câu hỏi";
    return t;
  };
  const chuThuong = (t) => { const x = thuan(t); return x === x.toUpperCase() && x.length > 3 ? x.charAt(0) + x.slice(1).toLowerCase() : x; };

  R.bia = (D, d) => {
    const { p } = d, T = D.T, s = D.trang("bia", { phan: "Mở đầu" }), sang = D.nd.sang, c1 = sang ? T.DARK : "FFFFFF", N = L360.NhanDien;
    const B0 = L360.HT.bo[D.nd.bo], k = W / 1600;
    arr(B0.roi).forEach(([v, x, y, tl, goc]) => {
      const q = N.cao(D.nd, v), g = D.hoa["roi:" + v] || D.hoa[v];
      if (!q || !g) return;
      const w = q.w * tl * k, h = q.h * tl * k;
      D.hinh(s, D.du(D.hoa["roi:" + v] ? "vat:roi:" + v : "vat:" + v), x * k - w / 2, y * k - h + 10 * tl * k, w, h, { xoay: goc || undefined, alt: "Tranh minh hoạ", ten: "Canh_" + v });
    });
    const b = p.bai || {}, mon = monCua(p), n = d.packs.length;
    const nhan = [mon && p.grade ? `${mon} ${p.grade}` : mon, n > 1 ? `${n} tiết` : (p.tiet || {}).tong > 1 ? `Tiết ${p.tiet.so}` : ""].filter(Boolean).join(" · ").toUpperCase();
    const pw = Math.min(7, D.rong(nhan, 20, { dam: true }) + 0.7);
    if (nhan) D.vien(s, nhan, MX, 0.95, pw, 0.52, { fill: null, line: sang ? T.MAIN : T.GOLD, lw: 1.75, c: sang ? T.MAIN : "FFE9BF", ten: "Nhan" });
    let ten = thuan(b.ten || p.title).replace(/^\s*(BÀI|Bài|CHỦ ĐỀ|Chủ đề)\s*\d*\s*[.:–-]\s*/, "").trim();
    const so = b.so ? (/^(CĐ|Chủ đề|Chuyên đề)/i.test(b.so) ? String(b.so) : `Bài ${b.so}`) : "";
    const dauTen = ten.match(/^((?:Đọc hiểu|Đọc|Văn bản|Thực hành|Viết|Nói và nghe|Ôn tập|Unit \d+|Lesson \d+|Chủ đề|Tiết \d+)[^:]{0,32})\s*[:–]\s+(.{4,})$/i), dMo = dauTen ? dauTen[1] : "";
    if (dauTen) ten = dauTen[2];
    const ngoac = ten.match(/^(.{4,}?)\s*\(([^()]{4,80})\)\s*$/);
    let phuDe = ngoac ? ngoac[2] : "", tuGoi = false;
    if (ngoac) ten = ngoac[1];
    const phan = !phuDe && ten.match(/^(.{4,}?)\s+[–-]\s+((?:Lesson|Tiết|Part|Phần|Period|Skills|A closer look|Getting started|Quản lí|Chủ đề)[\s\S]{4,})$/i);
    if (phan) (ten = phan[1]), (phuDe = phan[2]);
    const gon = (t) => thuan(t || "").toLowerCase().replace(/[^\p{L}\d]+/gu, " ").trim(), g1 = gon(b.ten), g2 = gon(p.title);
    if (!phuDe && !dMo && g1 && g2 && !g1.includes(g2) && !g2.includes(g1) && g2.length <= 70 && !g2.split(" ").every((w) => g1.includes(w))) (phuDe = thuan(p.title).trim()), (tuGoi = true);
    const TEN = ten.length <= 60 ? ten.toUpperCase() : ten;
    let y = 1.75;
    if (so) (D.chu(s, so.toUpperCase(), MX, y, 5, 0.62, { f: "H", dam: true, pt: 34, c: sang ? T.CAM : T.GOLDD || T.GOLD, ten: "So_bai", va: "m" }), (y += 0.62));
    if (dMo) (D.chu(s, dMo.toUpperCase(), MX, y, 6.8, 0.5, { f: "H", dam: true, max: 26, min: M20, c: sang ? T.CAM : T.GOLDD || T.GOLD, ten: "Mo_ten", va: "m" }), (y += 0.55));
    const trai = arr(B0.roi).map(([v, x, yy, tl]) => { const q = N.cao(D.nd, v); return q ? [(x - (q.w * tl) / 2) * k, (yy - q.h * tl) * k] : null; }).filter((q) => q && q[1] < 4.3 && q[0] < 8.1).map((q) => q[0]);
    const wT = Math.max(4.9, Math.min(7.3, ...trai.map((z) => z - MX - 0.1)));
    let pt = D.vua(TEN, wT, phuDe ? 2.3 : 2.9, { f: "H", dam: true, max: 58, min: 34, ls: 0.95 });
    // Chữ ở bìa dừng trên đỉnh các hình đứng bên trái: thu tên bài, bỏ phụ đề lấy từ gói bài nếu vẫn chật
    const dinh = Math.min(7, ...arr(B0.roi).map(([v, x, yy, tl]) => { const q = N.cao(D.nd, v); return q && (x - (q.w * tl) / 2) * k < MX + 4.9 && (x + (q.w * tl) / 2) * k > MX ? (yy - q.h * tl + Math.min(110, q.h * tl * 0.28)) * k : 9; }).filter((z) => z > 3.6));
    const day = (z) => y + D.cao(TEN, wT, z, { f: "H", dam: true, ls: 0.95 }) + 0.24 + (phuDe ? D.cao(phuDe, 6.8, 26, { f: "H" }) + 0.1 : 0) + 0.95;
    while (pt > 34 && day(pt) > dinh) pt--;
    if (tuGoi && day(pt) > dinh) phuDe = "";
    const hT = D.cao(TEN, wT, pt, { f: "H", dam: true, ls: 0.95 }) + 0.12;
    D.tua(s, D.canDong(TEN, wT, pt), { x: MX, y, w: wT, h: hT, fontSize: pt, lineSpacingMultiple: 0.95 });
    y += hT + 0.12;
    if (phuDe) { const h = D.cao(phuDe, 6.8, 26, { f: "H" }) + 0.1; D.chu(s, phuDe, MX, y, 6.8, h, { f: "H", nghieng: true, pt: 26, c: sang ? T.INK : T.KEMD, ten: "Phu_de" }); y += h; }
    y += 0.1;
    const gv = D.o.author ? `**${L_("Giáo viên", "Teacher")}: ${D.o.author}**` : "", tr = D.o.truong || "";
    if (gv || tr) D.chu(s, [gv, tr].filter(Boolean).join("\n"), MX, y, 6.8, 0.9, { pt: 21, c: c1, ten: "Giao_vien" });
    return s;
  };
  R.hanhtrinh = (D, d) => {
    const { p } = d, T = D.T, s = D.trang("sang", { phan: phanCua(d) });
    D.dau(s, L_("Hành trình bài học", "Our lesson map"), "co");
    const m = d.muc.length ? d.muc : arr((d.pg.blocks.find((b) => b.kind === "tenbai") || {}).muc).map((t, i) => ({ so: String(i + 1), ten: t }));
    const lon = txt((p.kichBan || {}).cauHoiLon) || "";
    const n = Math.max(1, m.length), nay = new Set(p.steps.flatMap((x) => arr(x.pages).flatMap((pg) => pg.blocks.filter((b) => b.kind === "muc").map((b) => txt(b.ten)))));
    const hD = lon ? 1.15 : 0, y0 = s._y0 + 0.1, H1 = Y1 - y0 - (hD ? hD + 0.25 : 0);
    if (n < 2) {
      // Bài chỉ có một mục: nêu điều em làm được sau bài, tranh của bài ở bên
      const mt = arr(p.objectives).map((t) => thuan(t).replace(/\s*\([^)]*\)/g, "").replace(/[.;]\s*$/, "").trim()).filter(Boolean).slice(0, 4);
      D.chu(s, L_("Sau bài học, em có thể", "By the end of the lesson, you can"), MX, y0 - 0.1, 7.7, 0.55, { f: "H", dam: true, pt: 26, c: T.CAM, va: "m", ten: "Cap_nhan" });
      XK.hang(D, s, mt, { x: MX, y: y0 + 0.6, w: 7.7, h: H1 - 0.6 }, {});
      D.tranh(s, MX + 8.15, y0, CW - 8.15, H1);
    } else if (n <= 5) {
      // Đường đi lượn sóng qua từng mục
      const g = 0.28, cw = Math.min(3.6, (CW - g * (n - 1)) / n), x0 = MX + (CW - cw * n - g * (n - 1)) / 2;
      const cx = (i) => x0 + i * (cw + g) + cw / 2, cy = (i) => y0 + (i % 2 ? 1.12 : 0.62);
      const P = [[x0 - 0.2, cy(1) + 0.1]];
      for (let i = 0; i < n; i++) { const [px, py] = i ? [cx(i - 1), cy(i - 1)] : P[0], dx = (cx(i) - px) / 2; P.push([px + dx, py, cx(i) - dx, cy(i), cx(i), cy(i)]); }
      D.net(s, P, { line: T.GOLD, lw: 5, dash: "dash", ten: "Cap_duong" });
      const pt = Math.min(...m.map((x) => D.vua(chuThuong(x.ten), cw - 0.36, H1 - 3.05, { f: "H", dam: true, max: 26, min: M20 })));
      const hh = Math.min(H1 - 1.955, Math.max(...m.map((x) => D.cao(chuThuong(x.ten), cw - 0.36, pt, { f: "H", dam: true }))) + 0.7);
      const vt = L360.NhanDien.vat(D.nd);
      m.forEach((x, i) => {
        const X = x0 + i * (cw + g), co = nay.has(txt(x.ten)) || d.muc.length === nay.size, r = i ? `A${D.bam(s)}_` : "";
        D.duong(s, cx(i), cy(i) + 0.4, cx(i), y0 + 1.95, { c: T.GOLD, lw: 2.5, ten: "Cap_duong" });
        D.so(s, txt(x.so) || i + 1, cx(i) - 0.5, cy(i) - 0.5, 1.0, { fill: D.soi(i), line: T.GOLD, lw: 3, pt: 34, ten: r + "so" });
        D.hop(s, chuThuong(x.ten), X, y0 + 1.95, cw, hh, { pt, f: "H", dam: true, al: "c", c: T.DARK, line: D.soi(i), lw: 2, bong: true, fill: co ? T.CARD : T.SOFT, ten: r + "muc", le: [0.1, 0.16, 0.1, 0.16] });
      });
      const du = H1 - 1.95 - hh;
      if (!hD && du > 0.9) {
        // Mục tiêu rút gọn, mỗi ý một thẻ; không vừa thì thay bằng hàng vật của bài
        const ngan = arr(p.objectives).map((t) => thuan(t).replace(/\s*\([^)]*\)/g, "").replace(/^(.{24,}?):\s.*$/s, "$1").replace(/[.;]\s*$/, "").trim()).filter(Boolean);
        let xong = false;
        for (let k = Math.min(3, ngan.length); k > 0 && !xong; k--) {
          const w = (CW - 0.25 * (k - 1)) / k, L = ngan.slice().sort((a, b) => a.length - b.length).slice(0, k).sort((a, b) => ngan.indexOf(a) - ngan.indexOf(b)), h = Math.max(...L.map((t) => D.cao(t, w - 1.05, M20))) + 0.28;
          if (h > du - 0.62) continue;
          const y1 = Y1 - h;
          D.chu(s, L_("Sau bài học, em có thể", "By the end of the lesson, you can"), MX, y1 - 0.56, CW, 0.5, { f: "H", dam: true, pt: 24, c: T.CAM, va: "m", ten: "Muc_tieu" });
          L.forEach((t, i) => {
            const X = MX + i * (w + 0.25);
            D.hop(s, t, X, y1, w, h, { max: 22, min: M20, fill: T.SOFT, line: T.GOLD, le: [0.05, 0.14, 0.05, 0.8], ten: "Muc_tieu" });
            D.oval(s, X + 0.15, y1 + h / 2 - 0.25, 0.5, 0.5, { fill: T.OK, ten: "Muc_tieu" });
            D.ic(s, "tich", X + 0.27, y1 + h / 2 - 0.13, 0.26, "w", { ten: "Muc_tieu" });
          });
          xong = true;
        }
        if (!xong) D.hangVat(s, y0 + 1.95 + hh + 0.3, 7.32);
      }
    } else {
      XK.hang(D, s, m.map((x) => chuThuong(x.ten)), { x: MX, y: y0, w: 7.9, h: H1 }, { ki: m.map((x, i) => txt(x.so) || i + 1) });
      D.tranh(s, MX + 8.35, y0, CW - 8.35, H1);
    }
    if (hD) {
      D.dai(s, lon, MX, Y1 - hD + 0.1, CW, hD - 0.1, { max: 28, ten: `A${D.bam(s)}_chl`, le: [0.2, 0.3, 0.05, 0.3] });
      D.vien(s, "CÂU HỎI LỚN", W / 2 - 1.35, Y1 - hD - 0.14, 2.7, 0.5, { fill: T.GOLD, c: T.DARK, ten: `A${s._b}_chl` });
    }
    return s;
  };
  R.noibai = (D, d) => {
    const { p, truoc } = d, T = D.T, s = D.trang("toi", { phan: `Tiết ${p.tiet.so}` });
    D.dau(s, `Tiết ${p.tiet.so} · ${txt(p.tenTiet) || "Nối tiếp hành trình"}`, "co");
    const mucCua = (q) => q.steps.flatMap((x) => arr(x.pages).flatMap((pg) => pg.blocks.filter((b) => b.kind === "muc"))).map((b) => `${txt(b.so) ? txt(b.so) + ". " : ""}${chuThuong(b.ten)}`);
    const cu = txt(p.noiBai) ? [txt(p.noiBai)] : mucCua(truoc), moi = mucCua(p).length ? mucCua(p) : [...new Set(p.steps.map((x) => PHA[x.phase]))].filter(Boolean);
    const w = (CW - 0.9) / 2, y = s._y0, h = Y1 - y;
    const cotN = (ten, ds, x, c, so, r) => {
      D.hop(s, ten, x, y, w, 0.7, { pt: 26, f: "H", dam: true, al: "c", c: so ? T.DARK : "FFFFFF", fill: c, line: null, ten: r + "cot" });
      XK.hang(D, s, ds, { x, y: y + 0.9, w, h: h - 0.9 }, { max: 26, so: !!so, bam: false });
    };
    const tong2 = cu.length;
    D.the(s, MX, y, w, h, { fill: D.mix(T.DARK, "FFFFFF", 0.08), line: T.GOLD, ten: "Khung" });
    D.hop(s, "Tiết trước", MX, y, w, 0.7, { pt: 26, f: "H", dam: true, al: "c", c: "FFFFFF", fill: T.MAIN, line: T.GOLD, ten: "Truoc" });
    D.chu(s, cu.map((t) => (tong2 > 1 && !/^\d/.test(t) ? "- " : "") + t).join("\n"), MX + 0.3, y + 0.9, w - 0.6, h - 1.1, { max: 28, min: M20, c: "FFFFFF", va: "m", ps: 10, ten: "Truoc" });
    D.muiTen(s, MX + w + 0.14, y + h / 2 - 0.35, 0.62, 0.7, { ten: `A1_nay` });
    const x2 = MX + w + 0.9;
    s._b = 1;
    D.the(s, x2, y, w, h, { fill: T.CARD, line: T.GOLD, lw: 2.5, ten: "A1_nay" });
    D.hop(s, "Hôm nay", x2, y, w, 0.7, { pt: 26, f: "H", dam: true, al: "c", c: T.DARK, fill: T.GOLD, line: T.GOLD, ten: "A1_nay" });
    D.chu(s, moi.map((t) => (moi.length > 1 && !/^\d/.test(t) ? "- " : "") + t).join("\n"), x2 + 0.3, y + 0.9, w - 0.6, h - 1.1, { max: 28, min: M20, dam: true, c: T.DARK, va: "m", ps: 10, ten: "A1_nay" });
    return s;
  };
  // Hai số liệu nổi bật của mục (từ khối số liệu hoặc phần mở đầu do giáo án khai)
  function soLieuMuc(d) {
    const md = d.b.moDau || {};
    if (arr(md.soLieu).length) return arr(md.soLieu).slice(0, 2).map((x) => [txt(x.so || x.value), txt(x.nhan || x.label)]);
    const st = arr(d.nhom).flatMap((s) => arr(s.pages).flatMap((pg) => pg.blocks)).find((b) => b.kind === "stats");
    return st ? arr(st.items).slice(-2).map((x) => [txt(x.value), txt(x)]) : [];
  }
  function cauHoiMuc(d) {
    const md = d.b.moDau || {};
    if (md.hoi) return txt(md.hoi);
    const pg = arr(d.nhom).flatMap((s) => arr(s.pages)).filter((x) => !laNoiBai(x));
    const t = pg.map((x) => txt(x.title)).find((x) => /\?\s*$/.test(x));
    const q = pg.flatMap((x) => x.blocks).find((b) => b.kind === "question");
    return t || (q ? thuan(q.text).split("\n")[0] : "");
  }
  // Ảnh đứng ở trang mở mục phải nói đúng mục: tranh, tượng, di tích; hoặc tên ảnh trùng ít nhất hai từ với tên mục
  const tuNgu = (t) => new Set((thuan(t).toLowerCase().match(/[\p{L}\d]{2,}/gu) || []).filter((w) => !/^(các|của|những|một|trong|với|cho|và|đến|theo|khi|là|được|về|ở|từ|có|bài|mục|sự|cuộc)$/.test(w)));
  const anhMuc = (b, muc) => { const a = tuNgu(muc); return (L360.Images && L360.Images.laVatSu && L360.Images.laVatSu(b)) || [...tuNgu(`${b.caption || ""}`)].filter((w) => a.has(w)).length > 1; };
  R.momuc = (D, d) => {
    const T = D.T, s = D.trang("muc", { phan: phanCua(d) }), k = d.i % 4, trai = k === 1;
    const vis = arr(d.nhom).flatMap((x) => arr(x.pages).flatMap((pg) => pg.blocks)).find((b) => b.kind === "image" && D.anhGoc[b.src] && D.tiLe(b.src) < 1.9 && !/lược đồ|bản đồ|sơ đồ|biểu đồ|mô hình|trận|diagram|\bmap\b|\.svg|hình vẽ|cấu tạo/i.test(`${b.caption || ""} ${b.alt || ""} ${b.src} ${b.moTaAnh || ""}`) && anhMuc(b, txt(d.b.ten || d.b.title)));
    // Tranh: cửa vòm, khung tròn; mục nào có ảnh thật thì ảnh nằm trong khung cửa vòm
    const x = trai ? MX + 6.2 : MX, wT = 6.1;
    if (k === 2) D.hinh(s, D.du("canhTron"), 7.15, 0.98, 5.75, 5.75, { alt: "Tranh mở mục", ten: "Tranh" });
    else if (vis && k !== 0) {
      const X = trai ? 0.75 : 7.55;
      D.rrect(s, X - 0.12, 1.0, 5.14, 5.95, { hinh: 1, r: 0, fill: null, line: null, ten: "Cap_x" });
      D.anh(s, vis.src, X, 1.05, 4.9, 5.75, { phu: 1, khung: "vom", vien: 6, mauVien: T.GOLD, ten: "Tranh", alt: txt(vis.caption) });
    } else D.hinh(s, D.du("canh" + (k % 3)), trai ? 0.45 : 7.2, 0.82, 5.83, 6.1, { alt: "Tranh mở mục", ten: "Tranh" });
    const vt = L360.NhanDien.vat(D.nd), v = vt[(d.i * 3 + 1) % vt.length];
    const so = txt(d.b.so) || String(d.i + 1), ten = chuThuong(d.b.ten || d.b.title);
    D.chu(s, so, x, 0.95, 3.4, 1.5, { f: "H", dam: true, pt: 100, c: T.GOLDD || T.GOLD, va: "m", ten: "So_muc", dau: 1 });
    const pt = D.vua(ten, wT, 1.75, { f: "H", dam: true, max: 40, min: 30 }), hT = D.cao(ten, wT, pt, { f: "H", dam: true }) + 0.1;
    D.tua(s, D.canDong(ten, wT, pt), { x, y: 2.5, w: wT, h: hT, fontSize: pt });
    let y = 2.5 + hT + 0.3;
    const sl = soLieuMuc(d);
    let hoi = cauHoiMuc(d);
    if (hoi && D.cao(hoi, 4.75, M20) + 0.3 > 1.7) hoi = (hoi.match(/[^.?!]+\?/g) || hoi.match(/[^.?!]+[.?!]/g) || [hoi]).pop().trim();
    const hq = hoi ? Math.min(1.7, D.cao(hoi, 4.75, 22) + 0.34) : 0;
    if (sl.length && y + 1.2 + hq < 6.8) {
      sl.forEach(([a, b], i) => {
        const X = x + i * 3.05;
        D.chu(s, a, X, y, 2.95, 0.72, { f: "H", dam: true, max: 40, min: 24, c: i ? T.GOLDD || T.GOLD : "FFFFFF", ten: "So_lieu", dong: 1 });
        D.chu(s, b, X, y + 0.7, 2.8, 0.72, { max: 21, min: M20, c: T.KEMD, ten: "So_lieu" });
      });
      y += 1.55;
    } else {
      const sach = (t) => thuan(txt(t)).replace(/^(Câu hỏi|Nhiệm vụ)\s*[–.:-]\s*/i, "").trim(), khac = (t) => t && t.toLowerCase() !== ten.toLowerCase() && t !== hoi;
      let viec = [...new Set(arr(d.nhom).filter((z) => z.vai !== "chot").map((z) => sach(z.title)))].filter(khac);
      if (viec.length < 2) viec = [...new Set(viec.concat(arr(d.nhom).filter((z) => z.vai !== "chot").flatMap((z) => arr(z.pages).map((pg) => sach(pg.title)))))].filter(khac);
      viec = viec.slice(0, 3);
      const md = viec.map((t) => "- " + t).join("\n"), hv = D.cao(md, wT - 0.2, 21, { ps: 4 }) + 0.15;
      if (viec.length > 1 && y + hv + hq < 6.8) (D.chu(s, md, x, y, wT, hv, { pt: 21, c: T.KEMD, ps: 4, ten: "Chang" }), (y += hv + 0.2));
    }
    if (hoi) D.chu(s, hoi, x, Math.min(y + 0.05, 6.85 - hq), 5.2, hq, { max: 23, min: M20, line: T.GOLD, lw: 1.75, c: "FFFFFF", le: [0.06, 0.2, 0.06, 0.2], ten: `A${D.bam(s)}_hoi`, toi: 1, nhan: T.GOLDD });
    if (!vis || k === 0 || k === 2) (() => { const q = D.hoa[v], m = Math.min(1.6, (1.9 * q.h) / q.w); D.vat(s, v, trai ? 5.0 : 6.05, 6.95 - m, m, { ten: "Vat" }); })();
    return s;
  };
  R.ghibai = (D, d) => {
    const T = D.T, s = D.trang("vo", { phan: phanCua(d) });
    D.hinh(s, D.du("vo"), MX, 1.62, CW, 5.45, { ten: "Vo", alt: "Trang vở" });
    D.ic(s, "but", MX, 0.78, 0.44, "c", { ten: "Cap_but" });
    D.chu(s, L_("GHI BÀI", "NOTES"), MX + 0.52, 0.72, 1.8, 0.56, { pt: 22, dam: true, c: T.CAM, va: "m", cs: 1, ten: "Cap_nhan", cap: true });
    let t = txt(d.b.title).trim() || txt(d.muc) || "Kiến thức cần nhớ";
    if (/^ghi (vào )?vở$/i.test(t)) t = txt(d.muc) || t;
    t = thuan(t) + (d.phan > 1 ? " (tiếp)" : "");
    const w = 9.78;
    let pt = 32;
    while (pt > 24 && L360.DoChu.rong(t, pt, "camb") > w) pt--;
    D.tua(s, pt <= 24 ? D.canDong(t, w, 24) : t, pt < 32 ? { x: 2.95, y: 0.6, w, h: 0.92, fontSize: pt } : null);
    const ds = d.ds, nh = ds.filter((x) => x[0]).length >= ds.length / 2;
    let p = ds.length < 4 ? 30 : 27, hs;
    for (hs = caoVo(D, ds, p); p > M20 && (tong(hs) > 4.95 || (nh && ds.some(([a]) => a && a.split(/\s+/).some((z) => D.rong(z, p, { f: "H", dam: true }) > 2.5)))); ) hs = caoVo(D, ds, --p);
    const them = Math.min(ds.length < 3 ? 1.35 : ds.length < 4 ? 1 : 0.6, (5.05 - tong(hs)) / ds.length);
    let y = 1.8;
    ds.forEach(([a, x], i) => {
      const r = i ? `A${D.bam(s)}_` : "", h = hs[i] + them;
      if (nh && a) D.chu(s, a, 1.62, y, 2.6, h, { f: "H", dam: true, pt: p, c: T.MAIN, va: "m", ten: r + "ghi" });
      D.chu(s, nh ? x : a ? `**${a}**: ${x}` : x, nh ? 4.4 : 1.7, y, nh ? 8.1 : 10.8, h, { pt: p, c: T.DARK, nhan: T.MAIN, va: "m", ten: r + "ghi" });
      y += h;
    });
    return s;
  };

  /* ===== Trang nội dung: chọn bố cục theo loại khối, lượng chữ, có hình hay không ===== */
  R.trang = (D, d) => {
    const T = D.T, pg = d.pg;
    let bl = pg.blocks.flatMap((b) => { if (b.kind === "map" && !D.anhGoc[b.src] && L360.KhoiHinh) { const l = L360.KhoiHinh.tuBanDo(b); if (l) return [l]; } return [b]; }).filter((b) => !laNhin(b) || !K[b.kind].co || K[b.kind].co(D, b));
    const mat = bl.length < pg.blocks.length; // có ảnh không tải được: đổi bố cục, không để khung trống
    bl.forEach((b) => (b._boTen = (b.title || b.ten) && [b.title, b.ten].some((t) => t && thuan(t).toLowerCase().replace(/[?.!]/g, "") === thuan(pg.title).toLowerCase().replace(/[?.!]/g, ""))));
    const nhin = bl.filter(laNhin), hoi = bl.filter(laHoi);
    let chot = bl.filter(laChot), chu = bl.filter((b) => !laNhin(b) && !laHoi(b) && !laChot(b));
    if (!nhin.length && !chu.length && chot.length) (chu = chot.map((b) => ({ kind: "text", md: b.text }))), (chot = []);
    if (!bl.length) {
      // Ảnh không tải được và trang không còn gì: dùng địa danh, câu hỏi hoặc ý chính trong lời giảng
      const ghim = pg.blocks.flatMap((b) => arr(b.pins).map(txt)).filter(Boolean), y = cauChot(mucLoi(pg.loi, /chốt/i) || mucLoi(pg.loi, /giảng/i) || toStr(pg.loi)).slice(0, 3);
      if (ghim.length > 1) chu = [{ kind: "list", items: ghim }];
      else if (y.length) chu = [{ kind: "list", items: y }];
      else hoi.push({ kind: "question", text: mucLoi(pg.loi, /hỏi/i).split("\n")[0] || pg.blocks.map((b) => txt(b.caption || b.alt)).filter(Boolean)[0] || txt(pg.title) });
    }
    const ten = txt(pg.title) || (chu[0] && txt(chu[0].title)) || (hoi[0] ? tenHoat(d, "Câu hỏi") : tenHoat(d, "Nội dung"));
    const loai0 = (chu[0] || nhin[0] || hoi[0] || chot[0] || {}).kind;
    const hoiLoi = hoi.length || chot.length ? "" : cauHoiLoi(pg.loi);
    const icon = PX.chonIcon(ten, loai0);
    /* Trang toàn cảnh: ít chữ, dạng cột. Mỗi bộ tệp dùng vài lần để không lặp. */
    const b1 = chu[0], cotDuoc = !nhin.length && chu.length === 1 && ["timeline", "flow", "keyterms", "stats", "cards"].includes(b1.kind) && (b1.items || b1.steps).length <= 5 && (b1.items || b1.steps).length >= 2;
    const phu = hoi.concat(chot);
    const hPhu0 = phu.length ? canCao(D, phu, CW) : 0;
    if (cotDuoc && !phu.length && !PX.haiDong(ten) && D._bang !== d.p && K[b1.kind].cao(D, b1, CW) <= 2.35 && (b1.kind !== "stats" || true)) {
      D._bang = d.p;
      const s = D.trang("canh", { phan: phanCua(d) });
      D.dau(s, ten, icon);
      const h = Math.max(2.3, Math.min(2.75, K[b1.kind].cao(D, b1, CW) + 0.35));
      K[b1.kind].ve(D, s, b1, { x: MX, y: Y1 + 0.05 - h, w: CW, h }, { bang: 1, neo: 1 });
      return s;
    }
    const chiHoi = !nhin.length && !chu.length && hoi.length && !chot.length;
    const s = D.trang(chiHoi ? "toi" : "sang", { phan: phanCua(d) });
    D.dau(s, ten, icon);
    const y0 = s._y0, H1 = Y1 - y0, N = L360.NhanDien, vt = N.vat(D.nd), chonVat = () => vt[(D.uid * 7 + 3) % vt.length];
    // chỉ có câu hỏi: hỏi lớn giữa trang, vật của bài đứng cạnh
    if (chiHoi) {
      const q = hoi.map((b) => b.text).join("\n"), dap = hoi.map((b) => b.dap).filter(Boolean).join("\n");
      D.vatGiua(s, chonVat(), MX + 1.75, y0 + H1 / 2, 3.2, { ten: "Vat" });
      K.question.ve(D, s, { kind: "question", text: q, dap }, { x: MX + 4, y: y0 + 0.4, w: CW - 4, h: H1 - 0.8 }, { day: 1, max: 34 });
      return s;
    }
    const doc = (ds, v, o1 = {}) => {
      // xếp chồng trong khung v; khối cuối ăn hết phần còn lại
      const can = ds.map((b) => K[b.kind].cao(D, b, v.w)), g = 0.22, du = Math.max(0, v.h - tong(can) - g * (ds.length - 1));
      const nang = ds.map((b) => (laHoi(b) ? 0.35 : laChot(b) ? 0.3 : 1)), tn = tong(nang);
      let y = v.y;
      ds.forEach((b, i) => {
        const h = Math.max(0.8, can[i] + (du * nang[i]) / tn), cuoi = i === ds.length - 1;
        const h2 = cuoi ? v.y + v.h - y : h;
        const day = K[b.kind].ve(D, s, b, { x: v.x, y: cuoi && (laHoi(b) || laChot(b)) ? Math.max(y, v.y + v.h - Math.max(can[i] + 0.3, 0.9)) : y, w: v.w, h: cuoi && (laHoi(b) || laChot(b)) ? Math.min(h2, Math.max(can[i] + 0.3, 0.9)) : h2 }, Object.assign({}, o1, laHoi(b) || laChot(b) ? { day: 1 } : { neo: ds.length === 1 && v.h - can[i] < 1.6 ? 0.3 : 0 }));
        y = (laHoi(b) || laChot(b) ? Math.max(day, y + h) : Math.min(Math.max(day, y + can[i]), y + h)) + g;
      });
      return y - g;
    };
    if (nhin.length && nhin[0].kind !== "gallery") {
      const n0 = nhin[0], phai = chu.concat(chot, hoi), r = n0.src ? D.tiLe(n0.src) : 1.35;
      if (!phai.length) {
        // Một hình đứng riêng: hình lớn, bên phải là câu hỏi quan sát hoặc tên hình
        const w = r > 1.7 ? 8.6 : r < 0.95 ? 5.2 : 7.7, dao = D.uid % 2;
        const X = dao ? MX + CW - w : MX, X2 = dao ? MX : MX + w + 0.45, w2 = CW - w - 0.45;
        K[n0.kind].ve(D, s, n0, { x: X, y: y0, w, h: H1 }, {});
        const dh = XK.dsHoi(n0)[0] || {}, dl = dapLoi(pg.loi), q = dh.q || hoiLoi, y4 = (t) => t.charAt(0).toUpperCase() + t.slice(1);
        const yDap = !q && dl ? dl.split(/\s*[;,]\s+/).filter(Boolean).map(y4) : [], dd = arr(n0.diem).map((x) => txt(x && (x.ten || x))).filter(Boolean);
        const ds = yDap.length > 1 && yDap.length < 5 && yDap.every((t) => t.length < 60) ? yDap : !q && n0.kind === "luocdo" && dd.length > 1 ? dd.slice(0, 5) : [];
        if (ds.length) {
          // Không có câu hỏi riêng: ý trả lời cho tên trang, hoặc các địa danh cần tìm, bấm hiện từng ý
          const nh = ds === yDap ? (/\?\s*$/.test(ten) ? "Trả lời" : "Ghi nhớ") : "Tìm trên lược đồ";
          D.chu(s, L_(nh, "Key points"), X2, y0, w2, 0.55, { f: "H", dam: true, pt: 26, c: D.T.MAIN, va: "m", ten: "Cap_nhan" });
          const cc = XK.caoHang(D, ds, w2 - 0.45, 24, false), dc = tong(cc) + 0.16 * (ds.length - 1), con = H1 - 0.7;
          K.steps.ve(D, s, { kind: "steps", items: ds.map((t) => ({ text: t })) }, { x: X2, y: y0 + 0.7, w: w2, h: Math.min(con, Math.max(dc + 0.4, con * (ds.length > 2 ? 1 : 0.7))) }, {});
          return s;
        }
        const vh = 2.5;
        D.vatGiua(s, chonVat(), X2 + w2 / 2, y0 + vh / 2 + 0.05, Math.min(vh, w2 - 0.5), { ten: "Vat" });
        if (q) K.question.ve(D, s, { kind: "question", text: q, dap: dh.dap || dl }, { x: X2, y: y0 + vh + 0.25, w: w2, h: H1 - vh - 0.25 }, { day: 1, max: 28 });
        else D.dai(s, XK.capAnh(n0) || ten, X2, y0 + vh + 0.25, w2, H1 - vh - 0.25, { max: 30 });
        return s;
      }
      const can2 = canCao(D, phai, W2);
      const w = Math.min(CW - W2 - 0.45, r && r < 0.95 ? 4.7 : r > 1.6 && can2 < 3 ? 7.0 : 6.4), dao = chu.length && D.uid % 3 === 0;
      const X = dao ? MX + CW - w : MX, X2 = dao ? MX : MX + w + 0.45, w2 = CW - w - 0.45;
      const day = K[n0.kind].ve(D, s, n0, { x: X, y: y0, w, h: H1 }, {});
      if (chu.length || phai.length > 1) doc(phai, { x: X2, y: y0, w: w2, h: H1 });
      else {
        // chỉ có một câu hỏi hoặc một kết luận cạnh hình
        const b = phai[0], h = Math.min(H1, Math.max(2.4, K[b.kind].cao(D, b, w2) + 0.9)), vh = H1 - h - 0.2;
        if (vh > 1.1) D.vatGiua(s, chonVat(), X2 + w2 / 2, y0 + vh / 2, Math.min(vh, 2.6), { ten: "Vat" });
        K[b.kind].ve(D, s, b, { x: X2, y: y0 + H1 - h, w: w2, h }, { day: 1, max: 30, bam: undefined });
      }
      return s;
    }
    if (nhin.length) {
      const q = phu[0] || (hoiLoi && { kind: "question", text: hoiLoi }), hq = q ? Math.min(1.35, K[q.kind].cao(D, q, CW) + 0.15) : 0;
      K.gallery.ve(D, s, nhin[0], { x: MX, y: y0, w: CW, h: H1 - (hq ? hq + 0.18 : 0) }, {});
      if (hq) K[q.kind].ve(D, s, q, { x: MX, y: Y1 - hq, w: CW, h: hq }, { day: 1 });
      return s;
    }
    const tat = chu.concat(chot, hoi);
    let can = canCao(D, tat, CW);
    if (hoiLoi && chu.length && can < H1 - 1.5 && hoiLoi.length < 150) {
      const q = { kind: "question", text: hoiLoi };
      tat.push(q);
      can = canCao(D, tat, CW);
    }
    // Ít chữ, dạng hàng: đặt tranh cửa vòm hoặc vật của bài ở một bên cho trang đầy đặn
    const hangChu = chu.length && chu.every((b) => ["text", "list", "keyterms", "steps", "quote"].includes(b.kind) || (b.kind === "compare" && b.columns.length <= 2));
    if (hangChu && can < H1 * 0.62) {
      const w = 7.7, c2 = canCao(D, tat, w);
      if (c2 <= H1 && !(chu.length === 1 && chu[0].kind === "keyterms" && chu[0].items.length <= 4)) {
        const dao = D.uid % 2, X = dao ? MX + CW - w : MX, X2 = dao ? MX : MX + w + 0.45, w2 = CW - w - 0.45;
        D.tranh(s, X2, y0, w2, H1);
        doc(tat, { x: X, y: y0, w, h: H1 });
        return s;
      }
    }
    const cuoi = doc(tat, { x: MX, y: y0, w: CW, h: H1 });
    if (Y1 - cuoi > 1.15 && !tat.some((b) => laHoi(b) || laChot(b))) D.hangVat(s, cuoi + 0.25, 7.32);
    return s;
  };

  /* ===== Câu hỏi ===== */
  const TEN_CAU = { "khoi-dong": "Khởi động", "hinh-thanh": "Câu hỏi nhanh", "luyen-tap": "Luyện tập", "van-dung": "Vận dụng" };
  const rutGon = (D, t, w, h) => {
    // Giải thích dài: giữ các câu đầu vừa khung, bản đủ nằm ở ghi chú
    t = String(t || "").trim();
    if (!t || D.cao(t, w, M20) <= h) return t;
    let out = "";
    for (const c of t.split(/(?<=[.!?;])\s+/)) {
      if (D.cao(out + " " + c, w, M20) > h) break;
      out += (out ? " " : "") + c;
    }
    return out;
  };
  function tienDo(D, s, i, n, t) {
    // Dãy vật báo tiến độ ở góc phải: đã qua thì sáng, câu đang làm sáng khi trả lời đúng
    const d = 0.62, m = Math.min(n, 10), g = Math.min(0.62, 4.2 / m), x0 = W - MX - g * m;
    const k = D.hoa.tiendo;
    for (let j = 0; j < m; j++) {
      const X = x0 + j * g;
      D.vatGiua(s, j < i ? "tiendo" : "tiendo-tat", X + g / 2, 1.09, d, { ten: "Cap_tiendo" });
      if (j === i && t) D.vatGiua(s, "tiendo", X + g / 2, 1.09, d * 1.12, { ten: `A1+T${t}_fx_tiendo` });
    }
    return g * m + 0.2;
  }
  R.cau = (D, d) => {
    const { q, s: st } = d, T = D.T, s = D.trang("sang", { phan: phanCua(d) }), n = d.n;
    const md = L_(TEN_CAU[st.phase] || "Câu hỏi", { "khoi-dong": "Warm-up", "hinh-thanh": "Quick check", "luyen-tap": "Practice", "van-dung": "Your turn" }[st.phase] || "Question"), t0 = tenHoat(d, md);
    const ten = t0 === md || st.type === "poll2" || (st.type === "quiz" && st.phase !== "hinh-thanh") ? t0 : md;
    const nOp = q.kind === "mcq" ? q.options.length : 0;
    const tDung = q.kind === "mcq" && q.answer != null ? q.answer + 1 : 1;
    let phai = 0;
    if (d.thap) phai = tienDo(D, s, d.i, n, tDung);
    else if (n > 1) (D.vien(s, `${L_("Câu", "No.")} ${d.i + 1}/${n}`, W - MX - 1.62, 0.84, 1.62, 0.5, { fill: T.SOFT, c: T.CAM, ten: "Cap_cau" }), (phai = 1.8));
    else phai = D.gio(s, st.minutes);
    D.dau(s, ten, st.mode === "rcv" ? "chuong" : d.thap ? "den" : st.phase === "luyen-tap" ? "bangkiem" : "hoi", { phai });
    s._t = Math.max(s._t, 0);
    const y0 = s._y0, im = typeof q.image === "string" ? q.image : (q.image || {}).src || (q.hinh && q.hinh.kind === "image" ? q.hinh.src : ""), coAnh = im && D.anhGoc[im], hinh = q.hinh && q.hinh.kind !== "image" && K[q.hinh.kind];
    const wq = CW, hq = Math.min(q.kind === "short" ? 2.4 : 1.9, Math.max(0.95, D.cao(q.q || "Điền vào chỗ trống", wq - 0.7, 26, { f: "H", dam: true, phuDinh: 1 }) + 0.36));
    D.dai(s, q.q || "Chọn từ thích hợp điền vào chỗ trống", MX, y0, wq, hq, { max: 28, phuDinh: 1, ten: "Cau_hoi", le: [0.06, 0.35, 0.06, 0.35] });
    let y = y0 + hq + 0.22, X = MX, w = CW;
    if (coAnh || hinh) {
      const wi = 4.6;
      if (coAnh) D.anh(s, im, MX, y + 0.05, wi, Y1 - y - 0.1, { ten: "Anh" });
      else K[q.hinh.kind].ve(D, s, q.hinh, { x: MX, y, w: wi, h: Y1 - y }, { bam: false });
      X = MX + wi + 0.35;
      w = CW - wi - 0.35;
    }
    const kt = Object.assign({ t: tDung }, {});
    if (q.kind === "mcq") {
      const moi = q.answer == null, cot1 = nOp > 4 && w > 9 && q.options.every((o) => D.cao(o, (w - 0.4) / 3 - 1.8, 24, { dam: true }) < (24 / 72) * 2.6) ? 3 : 2;
      let gt = moi ? "" : rutGon(D, q.explain, w - 0.5, 1.2), hg = gt ? D.cao(`**${L_("Vì sao?", "Why?")}** ${gt}`, w - 0.4, 22) + 0.24 : 0;
      const H1 = Y1 - y - (hg ? hg + 0.18 : 0), g = 0.2;
      // hai cột nếu vừa; phương án dài thì xếp một cột
      const caoO = (wo, p) => Math.max(...q.options.map((o) => D.cao(o, wo - 1.8, p, { dam: true }))) + 0.24;
      let m = nOp === 3 ? (q.options.every((o) => D.rong(o, 24, { dam: true }) < (w - 2 * g) / 3 - 1.8) ? 3 : 1) : cot1, wo = (w - g * (m - 1)) / m, hg2 = Math.ceil(nOp / m);
      if (hg2 * Math.max(0.8, caoO(wo, 21)) + g * (hg2 - 1) > H1 || w < 7) (m = 1), (wo = w), (hg2 = nOp);
      if (m === 1 && w > 9 && hg2 * Math.max(0.7, caoO(wo, 21)) + g * (hg2 - 1) > H1) (m = 2), (wo = (w - g) / 2), (hg2 = Math.ceil(nOp / 2));
      let p = 27;
      while (p > M20 && hg2 * caoO(wo, p) + g * (hg2 - 1) > H1) p--;
      const ho = Math.min(Math.max(1.55, caoO(wo, p)), (H1 - g * (hg2 - 1)) / hg2), dy = Math.max(0, (H1 - ho * hg2 - g * (hg2 - 1)) / 2);
      const vePA = (o, i, dung) => {
        const x = X + (i % m) * (wo + g), Y = y + dy + Math.floor(i / m) * (ho + g), t = i + 1, d1 = Math.min(0.72, ho - 0.14);
        const pre = dung ? `A1+T${t}_fxok` : `T${t}_btn`;
        D.hop(s, o, x, Y, wo, ho, { pt: p, dam: true, le: [0.04, 0.78, 0.04, 0.98], fill: dung ? T.VANGN : T.CARD, line: dung ? T.GOLD : T.LINE, lw: dung ? 4 : 1.5, bong: !dung, ten: pre + "_pa", nhan: T.INK });
        D.so(s, LET[i], x + 0.14, Y + (ho - d1) / 2, d1, { fill: dung ? T.MAIN : T.DARK, line: null, pt: 25, ten: (dung ? `A1+T${t}_fx` : "Cap") + "_chu" });
        if (dung) {
          D.oval(s, x + wo - 0.68, Y + ho / 2 - 0.26, 0.52, 0.52, { fill: T.OK, line: "FFFFFF", lw: 2, ten: `A1+T${t}_fx_dung` });
          D.ic(s, "tich", x + wo - 0.56, Y + ho / 2 - 0.14, 0.28, "w", { ten: `A1+T${t}_fx_dung` });
        } else if (!moi && i !== q.answer) D.chu(s, "✕", x + wo - 0.62, Y, 0.5, ho, { pt: 26, dam: true, c: "9A8F9E", al: "c", va: "m", ten: `T${t}_fxno_sai`, dau: 1 });
      };
      q.options.forEach((o, i) => vePA(o, i, false));
      s._t = Math.max(s._t, nOp);
      if (!moi) {
        vePA(q.options[q.answer], q.answer, true);
        if (gt) D.hop(s, `**${L_("Vì sao?", "Why?")}** ${gt}`, X, Y1 - hg, w, hg, { pt: 22, fill: T.SOFT, line: T.GOLD, lw: 1, nhan: T.CAM, ten: `A1+T${tDung}_fx_visao` });
      } else {
        const ly = st.reasonPrompt || "Em chọn phương án nào? Vì sao?";
        if (Y1 - (y + dy + hg2 * ho + (hg2 - 1) * g) > 0.7) D.chu(s, ly, X, Y1 - 0.55, w, 0.5, { max: 24, min: M20, al: "c", nghieng: true, c: T.MUTED, va: "m", ten: "Goi_y" });
      }
    } else if (q.kind === "tf") {
      const L = q.statements, g = 0.13, bw = 1.9;
      const can = (z) => L.map((o) => Math.max(0.62, D.cao(o.text, w - bw - 1.25, z) + 0.22));
      const con = Y1 - y - tong(can(M20)) - g * (L.length - 1) - 0.16;
      const gt = con > 0.6 ? rutGon(D, q.explain, w - 0.5, Math.min(1.1, con - 0.24)) : "", hg = gt ? D.cao(`**${L_("Giải thích.", "Explanation.")}** ${gt}`, w - 0.4, M20) + 0.24 : 0, H1 = Y1 - y - (hg ? hg + 0.16 : 0);
      let p = 26, hs;
      for (hs = can(p); p > M20 && tong(hs) + g * (L.length - 1) > H1; ) hs = can(--p);
      const them = Math.max(0, Math.min(0.35, (H1 - tong(hs) - g * (L.length - 1)) / L.length));
      let Y = y;
      L.forEach((o, i) => {
        const h = hs[i] + them, t = D.nutMoi(s), n1 = D.bam(s);
        D.hop(s, o.text, X, Y, w - bw - 0.12, h, { pt: p, le: [0.04, 0.12, 0.04, 0.85], bong: true, ten: "Y", nhan: T.MAIN });
        D.so(s, "abcdefgh"[i], X + 0.12, Y + (h - 0.56) / 2, 0.56, { fill: T.DARK, line: null, pt: 23, ten: "Y" });
        D.hop(s, "?", X + w - bw, Y, bw, h, { pt: 26, f: "H", dam: true, al: "c", c: T.MUTED, dash: "dash", line: T.LINE, lw: 1.75, ten: `T${t}_btn_ds`, dau: 1 });
        D.hop(s, o.answer ? L_("Đúng", "True") : L_("Sai", "False"), X + w - bw, Y, bw, h, { pt: 26, f: "H", dam: true, al: "c", c: o.answer ? "FFFFFF" : T.INK, fill: o.answer ? T.OK : "E3DEE6", line: o.answer ? T.OK : "9A8F9E", lw: 1.75, ten: `A${n1}+T${t}_fx_ds`, dau: 1 });
        Y += h + g;
      });
      if (gt) D.hop(s, `**${L_("Giải thích.", "Explanation.")}** ${gt}`, X, Y1 - hg, w, hg, { pt: M20, fill: T.SOFT, line: T.GOLD, lw: 1, nhan: T.CAM, ten: `A${D.bam(s)}_gt` });
    } else if (q.kind === "fill") {
      const tr = String(q.text || ""), trong = tr.replace(/\[\[(.+?)\]\]/g, (m, a) => "……" + "…".repeat(Math.min(6, Math.round(a.length / 3)))), du = tr.replace(/\[\[(.+?)\]\]/g, "**$1**"), dung = [...tr.matchAll(/\[\[(.+?)\]\]/g)].map((m) => m[1]), bank = tron([...new Set(q.bank.concat(dung))], tr);
      let bx = MX, by = y;
      bank.forEach((b, i) => {
        const bw = D.rong(b, 22, { dam: true }) + 0.55;
        if (bx + bw > MX + CW) (bx = MX), (by += 0.66);
        D.vien(s, b, bx, by, bw, 0.54, { pt: 22, fill: T.GOLD, c: T.DARK, ten: "Tu_" + i });
        bx += bw + 0.18;
      });
      const Y = by + 0.78, gt = rutGon(D, q.explain, w - 0.5, 0.8), hg = gt ? D.cao(gt, w - 0.4, 21) + 0.24 : 0, h = Y1 - Y - (hg ? hg + 0.16 : 0), t = D.nutMoi(s), pt = D.vua(du, CW - 0.8, h - 0.3, { max: 30, min: M20, ls: 1.15 });
      D.hop(s, trong, MX, Y, CW, h, { pt, ls: 1.15, le: [0.1, 0.35, 0.1, 0.35], bong: true, ten: `T${t}_btn_cho` });
      D.hop(s, du, MX, Y, CW, h, { pt, ls: 1.15, le: [0.1, 0.35, 0.1, 0.35], fill: T.VANGN, line: T.GOLD, lw: 3, nhan: T.MAIN, ten: `A${D.bam(s)}+T${t}_fxok_du` });
      if (gt) D.hop(s, gt, MX, Y1 - hg, CW, hg, { pt: 21, fill: T.SOFT, line: T.GOLD, lw: 1, ten: `A${s._b}+T${t}_fx_gt` });
    } else if (q.kind === "sort") {
      const gr = q.groups, it = q.items.map((x) => ({ text: txt(x), g: x.group })), xao = L360.u.shuffle ? tron(it, q.q) : it, m = xao.length > 6 ? 4 : 3, cw = (CW - 0.18 * (m - 1)) / m;
      const hc = Math.max(...xao.map((x) => D.cao(x.text, cw - 0.3, M20))) + 0.2, hg = Math.ceil(xao.length / m);
      xao.forEach((x, i) => D.hop(s, x.text, MX + (i % m) * (cw + 0.18), y + Math.floor(i / m) * (hc + 0.12), cw, hc, { max: 22, min: M20, al: "c", bong: true, ten: "The" }));
      if (nhieuNhom(D, q)) {
        // Trang nhiệm vụ: tên nhóm ở dưới, kết quả nằm ở trang sau
        const Yg = y + hg * (hc + 0.12) + 0.2, m2 = gr.length > 3 ? 4 : gr.length, gw2 = (CW - 0.2 * (m2 - 1)) / m2;
        gr.forEach((g, i) => D.hop(s, g, MX + (i % m2) * (gw2 + 0.2), Math.max(Yg, Y1 - 1.35), gw2, 1.2, { max: 26, min: M20, f: "H", dam: true, al: "c", c: "FFFFFF", fill: D.soi(i), line: T.GOLD, lw: 1.5, le: 0.08, ten: "Nhom" }));
        return s;
      }
      const Y = y + hg * (hc + 0.12) + 0.12, gw = (CW - 0.3 * (gr.length - 1)) / gr.length, h = Y1 - Y, hN = Math.min(1.1, Math.max(0.62, ...gr.map((g) => D.cao(txt(g), gw - 0.14, 22, { f: "H", dam: true }) + 0.14)));
      gr.forEach((g, i) => {
        const x = MX + i * (gw + 0.3), t = D.nutMoi(s);
        D.hop(s, " ", x, Y + hN - 0.12, gw, h - hN + 0.12, { line: D.soi(i), lw: 2, ten: "Nhom", dau: 1 });
        D.hop(s, g, x, Y, gw, hN, { max: 24, min: M20, f: "H", dam: true, al: "c", c: "FFFFFF", fill: D.soi(i), line: null, le: 0.05, ten: `T${t}_btn_nhom` });
        D.chu(s, it.filter((z) => z.g === i).map((z) => "- " + z.text).join("\n"), x + 0.2, Y + hN + 0.1, gw - 0.4, h - hN - 0.23, { max: 24, min: M20, va: "t", ps: 3, ten: `A${D.bam(s)}+T${t}_fx_nhom` });
      });
    } else {
      // Trả lời ngắn: ô đáp án che, bấm để lật
      const dv = q.donvi ? " " + q.donvi : "", dap = txt(q.answer) + (dv && !txt(q.answer).includes(q.donvi) ? dv : ""), gt = rutGon(D, q.explain, 7.6, 1.6), t = D.nutMoi(s);
      const h = Y1 - y, vt = L360.NhanDien.vat(D.nd), x2 = X + (w > 9 ? 3.6 : 0), w2 = w - (w > 9 ? 3.6 : 0), ha = Math.min(1.9, h * (gt ? 0.5 : 0.7)), y1 = y + Math.max(0, (h - ha - (gt ? 1.4 : 0)) * 0.35);
      if (w > 9) D.vatGiua(s, vt[(D.uid * 5) % vt.length], X + 1.6, y + h / 2, Math.min(3.1, h - 0.3), { ten: "Vat" });
      D.hop(s, "?", x2, y1, w2, ha, { pt: 60, f: "H", dam: true, al: "c", c: T.MUTED, dash: "dash", line: T.LINE, lw: 2, ten: `T${t}_btn_dap`, dau: 1 });
      D.hop(s, dap, x2, y1, w2, ha, { f: "H", dam: true, max: 48, min: M20, al: "c", fill: T.VANGN, line: T.GOLD, lw: 4, c: T.MAIN, ten: `A1+T${t}_fxok_dap` });
      s._b = 1;
      if (gt) D.chu(s, `**${L_("Vì sao?", "Why?")}** ${gt}`, x2, y1 + ha + 0.2, w2, Math.min(1.7, Y1 - y1 - ha - 0.2), { max: 24, min: M20, nhan: T.CAM, ten: `A1+T${t}_fx_visao` });
    }
    return s;
  };
  // Kết quả phân loại: bấm tên nhóm (hoặc bấm trang) để hiện các thẻ của nhóm
  R.nhomthe = (D, d) => {
    const { q } = d, s = D.trang("sang", { phan: phanCua(d) }), gr = q.groups, m = gr.length > 3 ? 2 : gr.length, hg = Math.ceil(gr.length / m), g = 0.25;
    D.dau(s, L_("Kết quả · Xếp đúng nhóm", "Answer key"), "tich");
    const gt = rutGon(D, q.explain, CW - 0.5, 0.8), he = gt ? D.cao(gt, CW - 0.4, 22) + 0.26 : 0, H1 = Y1 - s._y0 - (he ? he + 0.18 : 0), w = (CW - g * (m - 1)) / m, h = (H1 - g * (hg - 1)) / hg;
    gr.forEach((ten, i) => {
      const X = MX + (i % m) * (w + g), Y = s._y0 + Math.floor(i / m) * (h + g), t = D.nutMoi(s);
      D.hop(s, " ", X, Y + 0.5, w, h - 0.5, { line: D.soi(i), lw: 2, ten: "Nhom", dau: 1 });
      D.hop(s, ten, X, Y, w, 0.62, { max: 25, min: M20, f: "H", dam: true, al: "c", c: "FFFFFF", fill: D.soi(i), line: null, le: 0.05, ten: `T${t}_btn_nhom` });
      D.chu(s, q.items.filter((z) => z.group === i).map((z) => "- " + txt(z)).join("\n"), X + 0.22, Y + 0.7, w - 0.44, h - 0.8, { max: 27, min: M20, va: "m", ps: 4, ten: `A${D.bam(s)}+T${t}_fx_nhom` });
    });
    if (gt) D.hop(s, gt, MX, Y1 - he, CW, he, { pt: 22, fill: D.T.SOFT, line: D.T.GOLD, ten: `A${D.bam(s)}_gt` });
    return s;
  };
  function tron(list, seed) {
    let h = 0;
    String(seed).split("").forEach((c) => (h = (h * 31 + c.charCodeAt(0)) >>> 0));
    const a = list.slice();
    for (let i = a.length - 1; i > 0; i--) {
      h = (h * 1103515245 + 12345) >>> 0;
      const j = h % (i + 1);
      [a[i], a[j]] = [a[j], a[i]];
    }
    if (a.length > 1 && a.every((x, i) => x === list[i])) a.push(a.shift());
    return a;
  }

  /* ===== Trò chơi thắp sáng, đọc mật lệnh (mọi bài, vật báo tiến độ theo bộ nhận diện) ===== */
  const hoaDau = (t) => t.charAt(0).toUpperCase() + t.slice(1);
  R.thap = (D, d) => {
    const T = D.T, qs = d.qs, n = qs.length, s = D.trang("toi", { phan: phanCua(d) }), vatTen = D.nd.tienDo || "ngọn đèn", ml = chuMat(d.s.keyword, n), coML = !!d.s.keyword;
    D.dau(s, `${tenHoat(d, "Trò chơi")}${EN ? "" : ` · Thắp ${vatTen}${coML ? ", đọc mật lệnh" : ""}`}`, "den", { phai: D.gio(s, d.s.minutes) });
    s._t = Math.max(s._t, 10);
    const g = 0.24, w = Math.min(2.7, (CW - g * (n - 1)) / n), x0 = MX + (CW - w * n - g * (n - 1)) / 2, y0 = s._y0 + 0.05, hM = coML ? 0.86 : 0;
    const pt = Math.min(24, ...qs.map((q) => D.vua(q.q, w - 0.14, 2.0, { dam: true, max: 23, min: 20 }))), hq = Math.max(...qs.map((q) => D.cao(q.q, w - 0.14, pt, { dam: true }))) + 0.24;
    const ha = Math.max(0.62, ...qs.map((q) => D.cao(dapNgan(q), w - 0.2, 21, { dam: true }) + 0.2)), yq = Y1 - ha - 0.12 - hq, cao = yq - (y0 + hM) - 0.1;
    qs.forEach((q, i) => {
      const x = x0 + i * (w + g), t = s._t + 1 + i, cx = x + w / 2;
      if (coML) {
        D.hop(s, "?", x, y0, w, hM, { pt: 30, f: "H", dam: true, al: "c", c: T.KEMD, fill: D.mix(T.DARK, "FFFFFF", 0.12), line: T.KEMD, dash: "dash", ten: "Cho_trong", le: 0, dau: 1 });
        D.hop(s, ml[i], x, y0, w, hM, { max: 34, min: M20, f: "H", dam: true, al: "c", c: T.DARK, fill: T.GOLD, line: "FFF1CE", lw: 2, ten: `A${i + 1}+T${t}_fx_mat`, le: 0.03 });
      }
      D.vatGiua(s, "tiendo-tat", cx, y0 + hM + cao / 2 + 0.04, Math.min(cao, w + 0.3), { ten: "Vat_tat" });
      D.vatGiua(s, "tiendo", cx, y0 + hM + cao / 2 + 0.04, Math.min(cao, w + 0.3), { ten: `A${i + 1}+T${t}_fxok_sang` });
      D.hop(s, q.q, x, yq, w, hq, { pt, dam: true, al: "c", c: T.DARK, line: T.GOLD, lw: 1.5, le: [0.05, 0.05, 0.05, 0.05], bong: true, ten: `T${t}_btn_cau` });
      D.hop(s, dapNgan(q), x, Y1 - ha, w, ha, { pt: 21, dam: true, al: "c", c: "FFFFFF", fill: T.MAIN, line: T.GOLD, le: [0.03, 0.08, 0.03, 0.08], ten: `A${i + 1}+T${t}_fx_dap`, toi: 1 });
    });
    s._b = n;
    return s;
  };
  R.matlenh = (D, d) => {
    const T = D.T, s = D.trang("toi", { phan: phanCua(d) }), tu = txt(d.s.keyword).toUpperCase(), n = d.qs.length, vat = D.nd.tienDo || "ngọn đèn";
    D.dau(s, "Mật lệnh đã hiện ra", "khoa");
    const m = Math.min(n, 10), g = Math.min(1.5, CW / m), x0 = W / 2 - (g * m) / 2;
    for (let i = 0; i < m; i++) D.vatGiua(s, "tiendo", x0 + g * (i + 0.5), 2.65, Math.min(1.9, g * 1.15), { ten: "Vat" });
    D.hop(s, tu, MX + 1, 3.95, CW - 2, 1.5, { f: "H", dam: true, max: 66, min: 30, al: "c", c: T.DARK, fill: T.GOLD, line: "FFF1CE", lw: 3, bong: true, ten: "A1_mat" });
    s._b = 1;
    if (d.s.keyClue) D.chu(s, d.s.keyClue, MX + 1, 5.75, CW - 2, 1.1, { max: 30, min: M20, al: "c", va: "m", c: "FFFFFF", f: "H", ten: "Goi_y" });
    return s;
  };

  /* ===== Hoạt động khác ===== */
  // Bề ngang hai cột: chữ bên trái ngắn thì nhường chỗ cho bên phải
  const cotGhep = (D, ps) => { const a = Math.max(...ps.map((x) => D.rong(x.left, 23, { dam: true }))) * 1.06 + 1.05, wl = Math.max(2.7, Math.min(CW * 0.43, a)); return [wl, Math.min(CW - wl - 1.75, Math.max(CW * 0.42, Math.min(7.6, Math.max(...ps.map((x) => D.rong(x.right, 23))) * 1.06 + 1.1)))]; };
  const caoGhep = (D, ps, z) => { const [wl, wr] = cotGhep(D, ps); return Math.max(...ps.map((x) => Math.max(D.cao(x.left, wl - 1.0, z, { dam: true }), D.cao(x.right, wr - 1.0, z)))) + 0.2; };
  function chiaGhep(D, ps, q) {
    const H1 = Y1 - PX.Y0 - (q ? Math.max(0.6, D.cao(q, CW - 0.6, 23, { dam: true }) + 0.2) + 0.2 : 0);
    let out = [ps];
    for (let m = Math.min(6, ps.length); m > 1; m--) {
      const k = Math.ceil(ps.length / m), it = Math.floor(ps.length / k), du = ps.length % k;
      out = [];
      for (let i = 0, a = 0; i < k; i++) { const c = it + (i < du ? 1 : 0); out.push(ps.slice(a, a + c)); a += c; }
      if (out.every((x) => (caoGhep(D, x, M20) - 0.15) * x.length + 0.15 * (x.length - 1) <= H1)) break;
    }
    return out.filter((x) => x.length);
  }
  R.ghep = (D, d) => {
    const T = D.T, ps = d.ps, n = ps.length, s = D.trang("sang", { phan: phanCua(d) });
    D.dau(s, tenHoat(d, "Ghép đôi"), "manh", { phai: d.i ? 0 : D.gio(s, d.s.minutes) });
    let y = s._y0;
    const q = txt(d.s.question);
    if (q) { const h = Math.max(0.6, D.cao(q, CW - 0.6, 23, { dam: true }) + 0.2); D.hop(s, q, MX, y, CW, h, { max: 24, min: M20, dam: true, fill: T.SOFT, line: T.GOLD, al: "c", nhan: T.MAIN, ten: "Yeu_cau" }); y += h + 0.2; }
    const xao = tron(ps.map((_, i) => i), (d.s.id || "") + q + d.i), [wl, wr] = cotGhep(D, ps), g = 0.15, H1 = Y1 - y, xr = MX + CW - wr;
    let p = 25;
    const can = (z) => caoGhep(D, ps, z);
    while (p > M20 && can(p) * n + g * (n - 1) > H1) p--;
    const h = Math.min(1.1, (H1 - g * (n - 1)) / n), dy = (H1 - h * n - g * (n - 1)) / 2, Y = (i) => y + dy + i * (h + g), t0 = s._t;
    ps.forEach((x, i) => {
      const j = xao.indexOf(i), c = D.soi(i), t = t0 + i + 1, r = `A${i + 1}+T${t}_fx_noi`;
      D.hop(s, x.left, MX, Y(i), wl, h, { pt: p, dam: true, le: [0.03, 0.12, 0.03, 0.82], line: c, lw: 2, bong: true, ten: `T${t}_btn_trai`, nhan: T.INK });
      D.so(s, i + 1, MX + 0.12, Y(i) + (h - 0.56) / 2, 0.56, { fill: c, line: null, pt: 23, ten: "Cap_so" });
      D.hop(s, x.right, xr, Y(j), wr, h, { pt: p, le: [0.03, 0.82, 0.03, 0.16], bong: true, ten: "Phai", nhan: T.INK });
      D.so(s, LET[j], xr + wr - 0.68, Y(j) + (h - 0.56) / 2, 0.56, { fill: T.DARK, line: null, pt: 23, ten: "Phai" });
      D.duong(s, MX + wl, Y(i) + h / 2, xr, Y(j) + h / 2, { c, lw: 5, ten: r, dau: "oval", cuoi: "oval" });
    });
    s._t = t0 + n;
    s._b = n;
    return s;
  };
  R.xep = (D, d) => {
    const T = D.T, s = D.trang("sang", { phan: phanCua(d) }), it = arr(d.s.items).map(txt);
    D.dau(s, tenHoat(d, "Sắp xếp"), "vong", { phai: D.gio(s, d.s.minutes) });
    const q = txt(d.s.question) || "Sắp xếp theo đúng thứ tự", hq = Math.min(1.5, Math.max(0.9, D.cao(q, CW - 0.7, 26, { f: "H", dam: true }) + 0.32));
    D.dai(s, q, MX, s._y0, CW, hq, { max: 27 });
    const y = s._y0 + hq + 0.25, xao = tron(it, (d.s.id || "") + q), n = xao.length, m = n > 3 ? 2 : 1, hg = Math.ceil(n / m), g = 0.2, w = (CW - g * (m - 1)) / m, h = Math.min(1.35, (Y1 - y - 0.75 - g * (hg - 1)) / hg);
    const pt = Math.min(...xao.map((t) => D.vua(t, w - 1.2, h - 0.16, { max: 26, min: M20, dam: true })));
    xao.forEach((t, i) => {
      const X = MX + (i % m) * (w + g), Y = y + Math.floor(i / m) * (h + g);
      D.hop(s, t, X, Y, w, h, { pt, dam: true, le: [0.04, 0.15, 0.04, 1.0], bong: true, ten: "The", nhan: T.INK });
      D.so(s, LET[i], X + 0.16, Y + (h - 0.66) / 2, 0.66, { fill: D.soi(i), line: null, pt: 25, ten: "The" });
    });
    D.chu(s, "Thứ tự của em: " + xao.map(() => "……").join("  →  "), MX, Y1 - 0.55, CW, 0.5, { max: 24, min: M20, dam: true, al: "c", va: "m", c: T.CAM, ten: "Tra_loi" });
    return s;
  };
  R.xepkq = (D, d) => {
    const s = D.trang("sang", { phan: phanCua(d) }), it = arr(d.s.items).map(txt), T = D.T, gt = rutGon(D, d.s.explain, CW - 1.4, 0.9), hg = gt ? D.cao(gt, CW - 1.4, 22) + 0.42 : 0;
    D.dau(s, L_("Kết quả · Thứ tự đúng", "Answer key"), "tich");
    const v = { x: MX, y: s._y0, w: CW, h: Y1 - s._y0 - (hg ? hg + 0.2 : 0) };
    if (it.length > 3) K.text.ve(D, s, { kind: "list", items: it }, v, {});
    else XK.hang(D, s, it, v, {});
    if (gt) K.conclusion.ve(D, s, { text: gt }, { x: MX, y: Y1 - hg, w: CW, h: hg }, { day: 1 });
    return s;
  };
  R.chot = (D, d) => {
    const s = D.trang("sang", { phan: phanCua(d) });
    D.dau(s, "Chốt kiến thức", "den");
    const y = d.y, w = 8.1;
    D.tranh(s, MX + w + 0.45, s._y0, CW - w - 0.45, Y1 - s._y0);
    XK.hang(D, s, y, { x: MX, y: s._y0, w, h: Y1 - s._y0 }, { max: 26, gian: 0.6 });
    return s;
  };
  R.flash = (D, d) => {
    const T = D.T, s = D.trang("sang", { phan: phanCua(d) }), ps = d.ps, n = ps.length, m = n > 4 ? 3 : n > 1 ? 2 : 1, hg = Math.ceil(n / m), g = 0.28;
    D.dau(s, tenHoat(d, "Lật thẻ"), "manh", { phai: D.gio(s, d.s.minutes) });
    const w = (CW - g * (m - 1)) / m, h = Math.min(2.6, (Y1 - s._y0 - g * (hg - 1)) / hg), t0 = s._t;
    ps.forEach((x, i) => {
      const X = MX + (i % m) * (w + g), Y = s._y0 + Math.floor(i / m) * (h + g), t = t0 + i + 1;
      D.hop(s, x.right, X, Y, w, h, { max: 28, min: M20, al: "c", line: D.soi(i), lw: 3, le: 0.2, bong: true, ten: "Mat_sau", nhan: T.MAIN });
      D.hop(s, x.left, X, Y, w, h, { max: 32, min: M20, f: "H", dam: true, al: "c", c: "FFFFFF", fill: D.soi(i), line: T.GOLD, lw: 2, le: 0.2, ten: `Z${i + 1}+T${t}_btnout_mat_truoc`, toi: 1 });
    });
    s._t = t0 + n;
    s._b = n;
    return s;
  };
  function banhXe(D, items) {
    const N = Math.max(2, items.length), S0 = 1000, R0 = S0 / 2, c = document.createElement("canvas");
    c.width = c.height = S0;
    const g = c.getContext("2d"), a = (2 * Math.PI) / N;
    for (let i = 0; i < N; i++) {
      const st = -Math.PI / 2 + i * a - a / 2;
      g.beginPath();
      g.moveTo(R0, R0);
      g.arc(R0, R0, R0 - 14, st, st + a);
      g.closePath();
      g.fillStyle = "#" + D.soi(i);
      g.fill();
      g.lineWidth = 6;
      g.strokeStyle = "#FFFFFF";
      g.stroke();
      g.save();
      g.translate(R0, R0);
      g.rotate(st + a / 2);
      g.fillStyle = "#FFFFFF";
      g.textAlign = "center";
      g.textBaseline = "middle";
      g.font = "bold 96px Cambria, serif";
      g.fillText(String(i + 1), R0 * 0.66, 0);
      g.restore();
    }
    g.beginPath();
    g.arc(R0, R0, R0 - 9, 0, 2 * Math.PI);
    g.lineWidth = 16;
    g.strokeStyle = "#" + D.T.GOLD;
    g.stroke();
    return c.toDataURL("image/png");
  }
  R.wheel = (D, d) => {
    const T = D.T, s = D.trang("sang", { phan: phanCua(d) }), it = arr(d.s.items).map(txt), sz = 4.7, wx = W - MX - sz - 0.1, wy = s._y0 || 1.95;
    D.dau(s, tenHoat(d, "Vòng quay may mắn"), "vong", { phai: D.gio(s, d.s.minutes) });
    const q = txt(d.s.question), hq = q ? Math.max(0.7, D.cao(q, 6.5, 23, { dam: true }) + 0.24) : 0, t = D.nutMoi(s), y0 = s._y0;
    if (q) D.dai(s, q, MX, y0, 6.8, hq, { max: 25 });
    XK.hang(D, s, it, { x: MX, y: y0 + (hq ? hq + 0.2 : 0), w: 6.8, h: Y1 - y0 - (hq ? hq + 0.2 : 0) }, { bam: false, max: 24 });
    const Y = y0 + 0.55, quay = Array.from({ length: 10 }, (_, j) => `T${t}s${j}_quay${1080 + (u.hash(`${d.s.id}|${j}`) % 360) + 17}`).join("+");
    D.hinh(s, banhXe(D, it), wx, Y, sz, sz, { ten: quay + "_banhxe", alt: "Vòng quay" });
    D.shape(s, D.S.triangle, wx + sz / 2 - 0.3, Y - 0.38, 0.6, 0.6, { fill: T.MAIN, line: "FFFFFF", lw: 2, up: 1, ten: "Cap_kim" });
    D.chu(s, "Quay", wx + sz / 2 - 0.62, Y + sz / 2 - 0.62, 1.24, 1.24, { hinh: D.S.ellipse, fill: T.DARK, line: T.GOLD, lw: 3, al: "c", pt: 24, f: "H", dam: true, c: "FFFFFF", le: 0, ten: `T${t}_btn_quay`, dau: 1 });
    return s;
  };
  R.stance = (D, d) => {
    const T = D.T, s = D.trang("sang", { phan: phanCua(d) }), op = strs(d.s.options), n = op.length || 1;
    D.dau(s, tenHoat(d, "Em nghĩ sao?"), "can", { phai: D.gio(s, d.s.minutes) });
    const y0 = s._y0, q = txt(d.s.question), hq = Math.min(2.2, Math.max(1.5, D.cao(q, CW - 1.8, 30, { f: "H", dam: true }) + 0.5));
    D.dai(s, q, MX, y0, CW, hq, { max: 32, le: [0.1, 0.5, 0.1, 0.5] });
    const kl = txt(d.s.conclusion), hk = kl ? Math.max(1, D.cao(kl, CW - 1.35, 23) + 0.42) : 0, y = y0 + hq + 0.25, g = 0.3, w = (CW - g * (n - 1)) / n, h = Math.min(1.7, Y1 - y - (hk ? hk + 0.25 : 0) - (d.s.reasonPrompt ? 0.6 : 0));
    const MAU = [T.OK, T.CAM, T.MAIN, T.THEM];
    op.forEach((o, i) => D.hop(s, o, MX + i * (w + g), y, w, h, { max: 32, min: M20, f: "H", dam: true, al: "c", c: "FFFFFF", fill: MAU[i % 4], line: "FFFFFF", lw: 2, bong: true, ten: "Phuong_an", toi: 1 }));
    if (d.s.reasonPrompt) D.chu(s, txt(d.s.reasonPrompt), MX, y + h + 0.1, CW, 0.5, { max: 24, min: M20, nghieng: true, al: "c", va: "m", c: T.MUTED, ten: "Goi_y" });
    if (kl) K.conclusion.ve(D, s, { text: kl }, { x: MX, y: Y1 - hk, w: CW, h: hk }, { day: 1 });
    return s;
  };
  R.kwl = (D, d) => {
    const T = D.T, s = D.trang("sang", { phan: phanCua(d) }), g = 0.28, w = (CW - 2 * g) / 3, q = txt(d.s.question);
    D.dau(s, tenHoat(d, "Bảng K – W – L"), "bangkiem", { phai: D.gio(s, d.s.minutes) });
    let y = s._y0;
    if (q) (D.dai(s, q, MX, y, CW, 0.85, { max: 27 }), (y += 1.05));
    [["K", "Em đã biết"], ["W", "Em muốn biết"], ["L", "Em đã học được"]].forEach(([c, t], i) => {
      const X = MX + i * (w + g), nay = d.s.stage === "l" ? i === 2 : i < 2;
      D.the(s, X, y, w, Y1 - y, { line: nay ? T.GOLD : T.LINE, lw: nay ? 3 : 1.25, ten: "Cot" });
      D.hop(s, `${c} · ${t}`, X, y, w, 0.72, { pt: 25, f: "H", dam: true, al: "c", c: "FFFFFF", fill: nay ? D.soi(i) : T.MUTED, line: null, ten: "Cot", le: 0.03 });
      const m = Math.floor((Y1 - y - 1.2) / 0.62);
      for (let k = 1; k <= m; k++) D.duong(s, X + 0.25, y + 0.85 + k * 0.62, X + w - 0.25, y + 0.85 + k * 0.62, { c: T.LINE, lw: 1.25, dash: "dash", ten: "Cot" });
    });
    return s;
  };
  R.ochu = (D, d) => {
    const T = D.T, s = D.trang("sang", { phan: phanCua(d) }), R0 = arr(d.s.rows), n = R0.length, tr = Math.max(...R0.map((r) => r.key)), ph = Math.max(...R0.map((r) => r.answer.length - 1 - r.key)), m = tr + ph + 1;
    D.dau(s, tenHoat(d, "Ô chữ"), "manh", { phai: D.gio(s, d.s.minutes) });
    const hB = 1.0, H1 = Y1 - s._y0 - hB - 0.2, o = Math.min(0.62, H1 / n, (CW - 0.8) / m), W1 = o * m + 0.75, x0 = MX + (CW - W1) / 2, y0 = s._y0 + (H1 - o * n) / 2, t0 = s._t;
    D.hop(s, "Bấm số thứ tự để đọc gợi ý, bấm lần nữa để mở hàng chữ", MX, Y1 - hB, CW, hB, { max: 24, min: M20, al: "c", fill: T.SOFT, line: T.GOLD, c: T.INK, ten: "Goi_y" });
    R0.forEach((r, i) => {
      const t = t0 + i + 1, y = y0 + i * o, lech = tr - r.key;
      [...r.answer].forEach((c, j) => {
        const x = x0 + 0.75 + (lech + j) * o, khoa = j === r.key;
        D.rect(s, x, y, o - 0.03, o - 0.03, { fill: khoa ? T.VANGN : T.CARD, line: khoa ? T.GOLD : D.mix(T.LINE, T.DARK, 0.25), lw: khoa ? 2 : 1, ten: "O" });
        D.chu(s, c, x, y, o - 0.03, o - 0.03, { pt: Math.max(20, Math.min(26, Math.round(o * 44))), dam: true, f: "H", al: "c", va: "m", c: khoa ? T.MAIN : T.DARK, ten: `A${i + 1}+T${t}s1_fx_chu`, dau: 1 });
      });
      D.so(s, i + 1, x0 + 0.1, y + (o - 0.03 - Math.min(0.54, o - 0.05)) / 2, Math.min(0.54, o - 0.05), { fill: D.soi(i), line: null, pt: 20, ten: `T${t}_btn_so` });
      D.hop(s, `**${i + 1}.** ${r.clue}`, MX, Y1 - hB, CW, hB, { max: 27, min: M20, al: "c", fill: T.DARK, line: T.GOLD, c: "FFFFFF", nhan: T.GOLDD, ten: `T${t}_fx+T${t}s1_out_goiy`, toi: 1 });
    });
    s._t = t0 + n;
    s._b = n;
    if (d.s.keyword) D.hop(s, `**${txt(d.s.keyword).toUpperCase()}**${d.s.keyClue ? " · " + txt(d.s.keyClue) : ""}`, MX, Y1 - hB, CW, hB, { max: 30, min: M20, f: "H", al: "c", fill: T.GOLD, line: "FFFFFF", lw: 2, c: T.DARK, nhan: T.MAIN, ten: `A${D.bam(s)}_khoa` });
    return s;
  };
  R.the = (D, d) => {
    const T = D.T, s = D.trang("sang", { phan: phanCua(d) }), it = (arr(d.s.cards).length ? arr(d.s.cards) : arr(d.s.items)).map((x) => (typeof x === "object" ? { h: txt(x.title || x.ten || x.label), t: txt(x.text || x.desc || x.nd), gia: x.price || x.gia } : { h: txt(x), t: "" }));
    D.dau(s, tenHoat(d, d.s.type === "auction" ? "Đấu giá" : "Chọn thẻ"), d.s.type === "auction" ? "cup" : "manh", { phai: D.gio(s, d.s.minutes) });
    let y = s._y0;
    const q = txt(d.s.question || d.s.instructions);
    if (q) { const h = Math.max(0.8, D.cao(q, CW - 0.7, 25, { f: "H", dam: true }) + 0.28); D.dai(s, q, MX, y, CW, h, { max: 26 }); y += h + 0.25; }
    const b = { items: it.map((x) => ({ term: x.h + (x.gia ? ` · ${x.gia}` : ""), def: x.t })) };
    if (it.every((x) => !x.t)) K.text.ve(D, s, { kind: "list", items: it.map((x) => x.h) }, { x: MX, y, w: CW, h: Y1 - y }, { bam: false });
    else K.keyterms.ve(D, s, b, { x: MX, y, w: CW, h: Y1 - y }, { bam: false });
    return s;
  };
  R.nhom = (D, d) => {
    const T = D.T, st = d.s, s = D.trang("sang", { phan: phanCua(d) });
    D.dau(s, "Nhiệm vụ nhóm · " + tenHoat(d, "Cùng làm"), "nhom", { phai: D.gio(s, st.minutes) });
    const vu = txt(st.task || st.mission || st.question || st.instructions), vai = strs(st.roles), tl = arr(st.resources).map((r) => txt(r.title || r.ten || r)).filter(Boolean), nh = arr(st.groups).filter((x) => typeof x === "object").map((x) => ({ term: txt(x.name || x.ten || x.title), def: txt(x.task || x.nd || x.text) })).filter((x) => x.term || x.def), f = arr(st.fields).map((x) => txt(x));
    let y = s._y0;
    const h = Math.min(2.2, Math.max(1.1, D.cao(vu, CW - 1.9, 26, { f: "H", dam: true }) + 0.4));
    D.dai(s, vu, MX, y, CW, h, { al: "l", max: 28, le: [0.08, 0.3, 0.08, 1.35] });
    D.huy(s, "co", MX + 0.28, y + h / 2 - 0.4, 0.8);
    y += h + 0.25;
    const v = { x: MX, y, w: CW, h: Y1 - y };
    if (nh.length) K.keyterms.ve(D, s, { items: nh }, v, { bam: false });
    else if (vai.length || tl.length) {
      const hai = vai.length && tl.length, w = hai ? (CW - 0.4) / 2 : CW;
      const khoi = (t, ds, X) => { D.chu(s, t, X, y, w, 0.46, { f: "H", dam: true, pt: 24, c: T.CAM, va: "m", ten: "De_muc" }); (w > 9 && ds.length > 3 ? K.text.ve(D, s, { kind: "list", items: ds }, { x: X, y: y + 0.55, w, h: Y1 - y - 0.55 }, { bam: false }) : XK.hang(D, s, ds, { x: X, y: y + 0.55, w, h: Y1 - y - 0.55 }, { bam: false })); };
      const chat = (ds) => ds.reduce((a, t) => a + Math.max(0.5, D.cao(t, w - 1.0, M20) + 0.1) + 0.08, 0) > Y1 - y - 0.55;
      const gop = (t, ds, X) => { D.chu(s, t, X, y, w, 0.46, { f: "H", dam: true, pt: 24, c: T.CAM, va: "m", ten: "De_muc" }); D.hop(s, ds.map((z) => "- " + z).join("\n"), X, y + 0.55, w, Y1 - y - 0.55, { max: 24, min: M20, va: "m", ten: "Gop" }); };
      if (vai.length) (chat(vai) && w < 9 ? gop : khoi)("Vai trò trong nhóm", vai, MX);
      if (tl.length) (chat(tl) && w < 9 ? gop : khoi)("Tư liệu", tl, hai ? MX + w + 0.4 : MX);
    } else if (f.length) K.text.ve(D, s, { kind: "list", title: "Sản phẩm cần có", items: f }, v, { bam: false });
    return s;
  };
  R.nhomkq = (D, d) => {
    const st = d.s, s = D.trang("sang", { phan: phanCua(d) }), gy = arr(st.goiY), T = D.T;
    const f = arr(st.fields).map((x, i) => { const g = gy.find((z) => z && (z.key === x.key || z.label === x.label)) || gy[i] || {}; return { q: txt(x), dap: txt(x.goiY || (typeof g === "object" ? g.goiY || g.text : g)) }; });
    const co = f.some((x) => x.dap);
    D.dau(s, co ? "Kết quả thảo luận" : "Phiếu học tập của nhóm", co ? "tich" : "but");
    const v = { x: MX, y: s._y0, w: CW, h: Y1 - s._y0 };
    if (co) {
      const n = f.length;
      if (n > 3) { const k = Math.ceil(n / 2), w = (CW - 0.35) / 2; XK.hoiDap(D, s, f.slice(0, k), { x: MX, y: v.y, w, h: v.h }); XK.hoiDap(D, s, f.slice(k), { x: MX + w + 0.35, y: v.y, w, h: v.h }, { mau: k }); }
      else XK.hoiDap(D, s, f, v);
      return s;
    }
    const n = f.length, m = n > 3 ? 2 : 1, hg = Math.ceil(n / m), g = 0.22, w = (CW - g * (m - 1)) / m, h = Math.min(2.4, (v.h - g * (hg - 1)) / hg);
    f.forEach((x, i) => {
      const X = MX + (i % m) * (w + g), Y = v.y + Math.floor(i / m) * (h + g);
      D.the(s, X, Y, w, h, { ten: "O_phieu" });
      const hq = Math.min(h - 0.3, D.cao(x.q, w - 1.1, 22, { dam: true }) + 0.16);
      D.so(s, i + 1, X + 0.14, Y + 0.14, 0.56, { fill: D.soi(i), line: null, pt: 23, ten: "O_phieu" });
      D.chu(s, x.q, X + 0.85, Y + 0.12, w - 1.0, hq, { max: 23, min: M20, dam: true, va: "m", ten: "O_phieu" });
      for (let y = Y + hq + 0.62; y < Y + h - 0.12; y += 0.5) D.duong(s, X + 0.3, y, X + w - 0.3, y, { c: T.LINE, dash: "dash", ten: "O_phieu" });
    });
    return s;
  };
  R.viec = (D, d) => {
    const st = d.s, T = D.T, s = D.trang("sang", { phan: phanCua(d) });
    D.dau(s, tenHoat(d, PHA[st.phase]), PX.chonIcon(txt(st.title), "question"), { phai: D.gio(s, st.minutes) });
    const q = txt(st.question || st.task || st.mission || st.instructions), y0 = s._y0, H1 = Y1 - y0;
    const buoc = String(st.content || "").split(/\n|\|/).map((x) => x.trim()).filter(Boolean), ds = buoc.length > 1 ? buoc : strs(arr(st.options).length ? st.options : arr(st.hints));
    const im = st.media && st.media.src && D.anhGoc[st.media.src];
    const w = 7.9, h = ds.length ? Math.min(2.2, Math.max(1.1, D.cao(q, w - 0.7, 26, { f: "H", dam: true }) + 0.36)) : Math.min(H1, Math.max(2.8, D.cao(q, w - 0.7, 30, { f: "H", dam: true }) + 0.8));
    const y = ds.length ? y0 : y0 + (H1 - h) * 0.3, wq = ds.length && !q ? 0 : h;
    if (q) D.dai(s, q, MX, y, w, h, { max: 34, ten: "Nhiem_vu" });
    if (ds.length) XK.hang(D, s, ds, { x: MX, y: y0 + (wq ? wq + 0.22 : 0), w, h: H1 - (wq ? wq + 0.22 : 0) }, {});
    else if (txt(st.url)) D.vien(s, "Mở trang thực hành", MX, y + h + 0.25, 3.6, 0.62, { fill: T.GOLD, c: T.DARK, pt: 22, link: /^https?:/.test(st.url) ? st.url : undefined, ten: "Lien_ket" });
    if (im) D.anh(s, st.media.src, MX + w + 0.45, y0 + 0.1, CW - w - 0.45, H1 - 0.6, { ten: "Anh" });
    else D.tranh(s, MX + w + 0.45, y0, CW - w - 0.45, H1);
    return s;
  };
  R.venha = (D, d) => {
    const T = D.T, s = D.trang("sang", { phan: "Về nhà" }), t = strs(d.hw.tasks), pr = txt(d.hw.prepare);
    D.dau(s, L_("Về nhà · Tiếp nối bài học", "Homework"), "nha");
    const y0 = s._y0, H1 = Y1 - y0, canV = (z) => tong(XK.caoHang(D, t, z, M20)) + 0.15 * t.length + (pr ? D.cao(pr, z - 0.5, 22) + 1.1 : 0), w = canV(7.9) <= H1 ? 7.9 : CW, hp = pr ? Math.min(2.8, D.cao(pr, w - 0.5, 22) + 0.85) : 0;
    if (t.length) XK.hang(D, s, t, { x: MX, y: y0, w, h: H1 - (hp ? hp + 0.25 : 0) }, { bam: false, max: 26 });
    if (pr) {
      D.hop(s, pr, MX, Y1 - hp, w, hp, { max: 24, min: M20, fill: T.SOFT, line: T.GOLD, lw: 1.75, le: [0.6, 0.2, 0.08, 0.22], va: "t", ten: "Chuan_bi", nhan: T.MAIN });
      D.chu(s, L_("Chuẩn bị cho tiết sau", "Prepare for the next lesson"), MX + 0.22, Y1 - hp + 0.1, w - 0.4, 0.46, { f: "H", dam: true, pt: 24, c: T.CAM, va: "m", ten: "Chuan_bi" });
    }
    if (w < CW) D.tranh(s, MX + w + 0.45, y0, CW - w - 0.45, H1);
    return s;
  };
  function nguonAnh(D, packs) {
    const L = [];
    packs.forEach((p) => p.steps.forEach((x) => arr(x.pages).forEach((pg) => pg.blocks.forEach((b) => (b.kind === "gallery" ? arr(b.images) : [b]).forEach((im) => im.src && D.anhGoc[im.src] && L.push(`${thuan(L360.shortCap ? L360.shortCap(im.caption || im.alt || "Ảnh") : im.caption || "Ảnh")}: ${thuan(L360.Images && L360.Images.tacGia ? L360.Images.tacGia(im.credit || im.source || "") : im.credit || im.source || "").trim() || "giáo viên cung cấp"}`))))));
    return [...new Set(L)];
  }
  R.nguon = (D, d) => {
    const s = D.trang("sang", { phan: "Về nhà" }), ds = nguonAnh(D, d.packs);
    D.dau(s, L_("Nguồn ảnh trong bài", "Image credits"), "mat");
    const hai = ds.length > 11, k = Math.ceil(ds.length / (hai ? 2 : 1)), w = hai ? (CW - 0.8) / 2 : CW - 0.6;
    const md0 = ds.map((t) => "- " + t).join("\n"), hN = hai ? Y1 - s._y0 : Math.min(Y1 - s._y0, D.cao(md0, w, 20, { ps: 5 }) + 0.6);
    D.the(s, MX, s._y0, CW, hN, { ten: "Khung" });
    [ds.slice(0, k), ds.slice(k)].forEach((x, i) => x.length && D.chu(s, x.map((t) => "- " + t).join("\n"), MX + 0.3 + i * (w + 0.2), s._y0 + 0.2, w, hN - 0.4, { cap: true, max: 20, min: 13, ps: 5, ten: "Nguon" }));
    return s;
  };

  /* ===== Ghi chú cho giáo viên: lời giảng, câu hỏi, đáp án, cách bấm ===== */
  function ghiChu(d) {
    const out = [], s = d.s, M = L360.Math;
    if (s && s.minutes && (d.i == null || d.i === 0)) out.push(`Thời lượng: ${s.minutes} phút`);
    const loi = d.pg && d.pg.loi ? d.pg.loi : ["trang", "momuc", "hanhtrinh", "ghibai"].includes(d.k) ? "" : s && (s.loi || s.script);
    if (d.k !== "cau" || d.i === 0 || d.i == null) loiCua(loi).forEach(([k, t]) => t && out.push(`${k}: ${t}`));
    if (d.k === "bia") (arr(d.p.objectives).length && out.push("Mục tiêu của bài:\n" + d.p.objectives.map((x) => "- " + x).join("\n")), arr(d.p.canKiemTra).length && out.push("Cần xem lại trước khi dạy:\n" + arr(d.p.canKiemTra).map((x) => `- ${[x.o, x.nd].filter(Boolean).join(": ")}`).join("\n")));
    if (s && s.instructions && d.k !== "viec") out.push("Việc của học sinh: " + txt(s.instructions));
    if (d.k === "momuc" && cauHoiMuc(d)) out.push("Câu hỏi dẫn vào mục: " + cauHoiMuc(d));
    if (d.k === "cau" && L360.Khbd) {
      out.push("Đáp án: " + L360.Khbd.qLine(d.q, d.i) + (d.q.explain ? "\nGiải thích: " + d.q.explain : ""));
      out.push(d.q.kind === "mcq" ? "Bấm vào phương án học sinh chọn để xem đúng hay chưa đúng; bấm trang (hoặc phím mũi tên) thì hiện ngay đáp án." : "Bấm vào ô dấu hỏi để hiện đáp án.");
    }
    if (d.k === "thap") (out.push(`Trả lời đúng câu nào thì bấm vào câu đó: ${d.p ? "vật báo tiến độ" : ""} sáng lên, đáp án và một phần mật lệnh hiện ra.`), d.qs.forEach((q, i) => out.push(L360.Khbd ? L360.Khbd.qLine(q, i) : "")), s.keyword && out.push("Mật lệnh: " + s.keyword));
    if (d.k === "ghep") out.push("Đáp án: " + d.ps.map((x, i) => `${i + 1}) ${txt(x.left)} – ${txt(x.right)}`).join("; ") + (s.explain ? "\n" + s.explain : ""));
    if (d.k === "xep") out.push("Thứ tự đúng: " + arr(s.items).map(txt).join(" → "));
    if (d.k === "ochu") out.push("Đáp án: " + arr(s.rows).map((r, i) => `${i + 1}) ${r.answer}`).join("; ") + (s.keyword ? `. Từ khoá: ${s.keyword}` : ""));
    if (d.k === "wheel") out.push("Bấm nút Quay để quay, dừng ở ô khác nhau trong mười lượt.");
    if (d.k === "stance" && s.conclusion) out.push("Định hướng: " + s.conclusion);
    if (d.k === "trang") {
      arr(d.pg.blocks).forEach((b) => {
        XK.dsHoi(b).forEach((x) => x.dap && out.push(`Hỏi: ${x.q}\nĐáp án: ${x.dap}`));
        if (b.kind === "question" && b.dap) out.push(`Đáp án: ${b.dap}`);
        (b.kind === "gallery" ? arr(b.images) : [b]).forEach((im) => im.credit && out.push(`Nguồn ảnh: ${txt(im.caption) || "Ảnh"}, ${im.credit}`));
      });
    }
    const t = out.filter(Boolean).join("\n").replace(/\*\*/g, "");
    return (M ? M.plain(t) : t).replace(DK, "");
  }

  async function build(packsIn, opt = {}) {
    await u.loadScript("js/vendor/pptxgen.bundle.js");
    const pl = plan(packsIn, opt), packs = pl.packs, N = L360.NhanDien;
    const nd = N.chon(packsIn[0] && packsIn[0].design ? Object.assign({}, packs[0], { design: packsIn[0].design }) : packs[0]);
    const pptx = new window.PptxGenJS();
    pptx.layout = "LAYOUT_WIDE";
    const meta = (t) => String(t || "").replace(/&/g, "và").replace(/[<>"]/g, "").replace(DK, "");
    const D = PX.Deck(pptx, nd, opt);
    D.o = { author: opt.author || (L360.Auth && L360.Auth.teacher && L360.Auth.teacher.name) || "", truong: opt.truong || (L360.cfg && L360.cfg.school) || "" };
    D._bang = null;
    EN = packs[0].subjectId === "tieng-anh";
    pptx.author = meta(D.o.author);
    pptx.company = meta(D.o.truong);
    pptx.title = meta(packs[0].title);
    pptx.theme = { headFontFace: D.HEAD, bodyFontFace: D.BODY };
    const srcs = dsAnh(packs);
    let xong = 0;
    await Promise.all(srcs.map(async (x) => {
      if (PX._anhNode) return void (PX._anhNode[x] && (D.anhGoc[x] = Object.assign(PX._anhNode[x], { naturalWidth: PX._anhNode[x].w, naturalHeight: PX._anhNode[x].h })));
      const im = await loadImage(x);
      if (im) {
        const e = await PX.taiAnh(im.data);
        if (e) ((e._trong = /^data:image\/png/i.test(im.data)), (D.anhGoc[x] = e));
      }
      xong++;
      opt.onProgress && opt.onProgress(`Đang tải ảnh ${xong}/${srcs.length}…`);
    }));
    if (L360.KhoiHinh && L360.KhoiHinh.san) await L360.KhoiHinh.san(packs, D.T);
    opt.onProgress && opt.onProgress("Đang vẽ hoạ tiết của bài…");
    await D.nap();
    for (const [v] of arr(L360.HT.bo[nd.bo].roi)) await D.napVat(v);
    // Không ảnh nào dùng được thì thôi trang nguồn ảnh
    if (!nguonAnh(D, pl.packs).length) pl.slides = pl.slides.filter((d) => d.k !== "nguon");
    D.nhan = { gio: L_("Hết giờ", "Time’s up"), phut: L_("phút", "min") };
    for (let i = 0; i < pl.slides.length; i++) {
      if (opt.only && !opt.only.includes(i)) continue;
      const d = pl.slides[i];
      let s;
      const truoc = D.loai.length;
      try {
        s = R[d.k](D, d);
      } catch (e) {
        console.warn("PPT slide lỗi", d.k, e);
        L360.Pptx._loi = (L360.Pptx._loi || []).concat([`${i + 1} ${d.k}: ${e.message} ${String(e.stack || "").split("\n")[1] || ""}`]);
        if (D.loai.length === truoc) s = D.trang("sang", {});
      }
      const g = ghiChu(d);
      if (s && g) s.addNotes(g);
      if (i % 12 === 11) await new Promise((r) => setTimeout(r));
    }
    L360.Pptx._bao = D.bao;
    return { pptx, count: pl.slides.length, D };
  }
  async function blobOf(packs, opt = {}) {
    const { pptx, count, D } = await build(packs, opt);
    opt.onProgress && opt.onProgress("Đang đóng gói tệp…");
    const buf = await pptx.write({ outputType: "arraybuffer" });
    const r = await PX.hauKi(buf, D, { sounds: await PX.amThanh() });
    r.blob.count = count;
    return r.blob;
  }
  function fileName(packs) {
    const p = plan(packs).packs[0], b = p.bai || {};
    const cut = (t, n) => (t.length <= n ? t : t.slice(0, n).replace(/\s+\S*$/, "").replace(/[\s.,;:–-]+$/, ""));
    return `${b.so ? "Bài " + b.so + " - " : ""}${cut(thuan(b.ten || p.title).replace(/\s*[:|]\s*/g, " - ").replace(/[\\/*?"<>]+/g, " ").replace(/\s+/g, " "), 90)}${packs.length === 1 && (p.tiet || {}).tong > 1 ? ` - Tiết ${p.tiet.so}` : ""}.pptx`;
  }
  async function download(packs, opt = {}) {
    const blob = await blobOf(packs, opt);
    u.downloadBlob(opt.fileName || fileName(packs), blob);
    return blob.count;
  }
  L360.Pptx = { plan, build, blob: blobOf, fileName, download };
})();
