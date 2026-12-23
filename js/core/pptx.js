/* Xuất bài giảng PowerPoint (.pptx) từ các tiết học – để dạy cả khi lớp không có thiết bị.
   Mỗi tiết khoảng 20–40 trang chiếu: trang bìa, mục tiêu, trang chuyển pha, từng trang bài giảng
   (ảnh, dòng thời gian, sơ đồ tư duy, bảng so sánh…), câu hỏi kèm trang đáp án, ô chữ, phiếu nhóm, ghi nhớ.
   Màu sắc và hoạ tiết theo phong cách thiết kế của tiết học; lời dẫn của giáo viên nằm trong phần ghi chú. */
(function () {
  const L360 = window.L360;
  const u = L360.u;
  const arr = (x) => (Array.isArray(x) ? x : x == null ? [] : [x]);
  const W = 13.333;
  const H = 7.5;
  const MX = 0.6;
  const PH = { "khoi-dong": "E8930C", "hinh-thanh": "2F6FDB", "luyen-tap": "1E8E5A", "van-dung": "D2453B" };
  const PH_NAME = { "khoi-dong": "KHỞI ĐỘNG", "hinh-thanh": "HÌNH THÀNH KIẾN THỨC", "luyen-tap": "LUYỆN TẬP", "van-dung": "VẬN DỤNG" };
  const LET = "ABCDEFGH";
  const hex = (c) => String(c || "").replace("#", "").toUpperCase() || "2563EB";
  // Chữ thuần để vẽ: đối tượng thì lấy tiêu đề/nội dung (không bao giờ in "[object Object]").
  const plain = (s) =>
    String(s == null ? "" : typeof s === "object" ? (Array.isArray(s) ? s.map((x) => (x && typeof x === "object" ? x.title || x.text || x.label || "" : x)).join(", ") : s.title || s.text || s.label || s.ten || s.term || "") : s)
      .replace(/\*\*([^*]+)\*\*/g, "$1")
      .replace(/(^|\s)\*([^*\s$][^*$]*)\*/g, "$1$2")
      .replace(/^#+\s*/gm, "")
      .trim();

  // Xáo trộn ổn định theo hạt giống (để kế hoạch slide và tệp xuất luôn khớp nhau).
  function shuffle(list, seed) {
    let h = 0;
    String(seed).split("").forEach((c) => (h = (h * 31 + c.charCodeAt(0)) >>> 0));
    const a = list.map((x, i) => [x, i]);
    for (let i = a.length - 1; i > 0; i--) {
      h = (h * 1103515245 + 12345) >>> 0;
      const j = h % (i + 1);
      [a[i], a[j]] = [a[j], a[i]];
    }
    if (a.length > 1 && a.every((x, i) => x[1] === i)) a.push(a.shift());
    return a;
  }

  /* ---------- Kế hoạch trang chiếu ---------- */
  /* ---------- Làm sạch dữ liệu đầu vào: giáo án do AI soạn có thể sai kiểu, thiếu trường, khối lạ.
     Mọi trường được ép về đúng kiểu để bộ dựng không bao giờ dừng giữa chừng. ---------- */
  const toStr = (v) =>
    v == null ? "" : typeof v === "string" ? v : Array.isArray(v) ? v.map(toStr).filter((x) => x.trim()).join("\n") : typeof v === "object" ? toStr(v.text || v.label || v.title || v.ten || v.term || "") : String(v);
  const STRF = ["md", "text", "title", "caption", "center", "left", "right", "bothLabel", "source", "so", "ten", "mota", "chude", "label", "value", "desc", "time", "year", "term", "def", "alt", "query", "icon", "q", "explain", "question", "instructions", "task", "keyword", "keyClue", "clue", "placeholder", "mission", "script", "credit", "src", "commons", "url", "edu"];
  function cleanObj(o) {
    if (!o || typeof o !== "object" || Array.isArray(o)) return {};
    const x = Object.assign({}, o);
    STRF.forEach((k) => {
      if (k in x && typeof x[k] !== "string") x[k] = toStr(x[k]);
    });
    return x;
  }
  const BKINDS = new Set(["formula", "steps", "chart", "experiment", "passage", "dialogue", "vocab", "code", "text", "list", "image", "gallery", "timeline", "mindmap", "compare", "flow", "cycle", "venn", "pyramid", "stats", "quote", "map", "keyterms", "question", "conclusion", "note", "video", "chude", "tenbai", "muc"]);
  const strs = (v) => arr(v).filter((x) => x != null).map(toStr).filter((x) => x.trim());
  const objs = (v, f) => arr(v).filter((x) => x != null && x !== "").map((x) => (typeof x === "object" && !Array.isArray(x) ? cleanObj(x) : f(toStr(x))));
  function cleanBlock(b) {
    if (b == null || b === "") return null;
    if (typeof b !== "object" || Array.isArray(b)) {
      const t = toStr(b);
      return t.trim() ? { kind: "text", md: t } : null;
    }
    const x = cleanObj(b);
    if (!BKINDS.has(x.kind)) {
      const t = x.md || x.text || x.title || "";
      return t.trim() ? { kind: "text", md: t } : null;
    }
    const k = x.kind;
    // Khối đặc thù môn: giữ nguyên cấu trúc, bỏ khối rỗng.
    if (["formula", "steps", "chart", "experiment", "passage", "dialogue", "vocab", "code"].includes(k)) {
      if (k === "vocab") x.items = arr(b.items).filter(Boolean).map((v) => (typeof v === "object" ? cleanObj(v) : { word: toStr(v) }));
      if (k === "dialogue") x.lines = arr(b.lines).filter(Boolean).map((v) => (typeof v === "object" ? { who: toStr(v.who || v.speaker || v.name), text: toStr(v.text || v.line) } : { who: "", text: toStr(v) }));
      return PLAIN(x).trim() ? x : null;
    }
    if (k === "list" || k === "cycle") x.items = strs(arr(x.items).map((i) => (i && typeof i === "object" ? i.text || i.label || i.title : i)));
    else if (k === "keyterms") x.items = objs(x.items, (t) => ({ term: t, def: "" })).filter((i) => ((i.term || "") + (i.def || "")).trim());
    else if (k === "stats") x.items = objs(x.items, (t) => ({ value: t, label: "" })).filter((i) => ((i.value || "") + (i.label || "")).trim());
    else if ("items" in x || k === "timeline" || k === "pyramid") x.items = objs(x.items, (t) => ({ label: t })).filter((i) => (i.label || i.title || i.time || i.desc || "").trim());
    if (k === "mindmap") x.branches = arr(x.branches).filter((v) => v != null && v !== "").map((br) => (typeof br === "object" && !Array.isArray(br) ? Object.assign(cleanObj(br), { items: strs(br.items) }) : { label: toStr(br), items: [] }));
    if (k === "compare") {
      x.columns = strs(x.columns);
      x.rows = arr(x.rows).filter((r) => r != null).map((r) => (Array.isArray(r) ? r.map(toStr) : [toStr(r)]));
      const nc = Math.max(x.columns.length, ...x.rows.map((r) => r.length), 1);
      while (x.columns.length < nc) x.columns.push("");
      x.rows = x.rows.map((r) => r.slice(0, nc).concat(Array(Math.max(0, nc - r.length)).fill("")));
    }
    if (k === "flow") x.steps = arr(x.steps).filter((v) => v != null && v !== "").map((v) => (typeof v === "object" && !Array.isArray(v) ? cleanObj(v) : { label: toStr(v) }));
    if (k === "gallery") x.images = arr(x.images).filter((v) => v && typeof v === "object" && !Array.isArray(v)).map(cleanObj);
    if (k === "map") x.pins = arr(x.pins).filter((v) => v && typeof v === "object").map((v) => Object.assign(cleanObj(v), { x: Math.min(100, Math.max(0, Number(v.x) || 0)), y: Math.min(100, Math.max(0, Number(v.y) || 0)) }));
    ["leftItems", "rightItems", "both", "bai", "muc", "y"].forEach((f) => f in x && (x[f] = strs(x[f])));
    return x;
  }
  function cleanQ(q) {
    if (!q || typeof q !== "object" || Array.isArray(q)) return null;
    const x = cleanObj(q);
    x.kind = ["mcq", "tf", "short", "fill", "sort"].includes(q.kind) ? q.kind : "mcq";
    x.options = strs(q.options);
    x.statements = arr(q.statements).filter((v) => v != null).map((v) => (typeof v === "object" ? { text: toStr(v.text), answer: !!v.answer } : { text: toStr(v), answer: false }));
    x.groups = strs(q.groups);
    x.items = arr(q.items).filter((v) => v != null).map((v) => (typeof v === "object" ? { text: toStr(v.text || v.label), group: Math.max(0, Math.min(Math.max(0, x.groups.length - 1), Number(v.group) || 0)) } : { text: toStr(v), group: 0 }));
    x.bank = strs(q.bank);
    x.accept = strs(q.accept);
    if (x.kind === "mcq") x.answer = Math.max(0, Math.min(Math.max(0, x.options.length - 1), Number(q.answer) || 0));
    else if (x.kind === "short") x.answer = toStr(q.answer);
    if (!(x.q || "").trim() && !x.text && !x.options.length && !x.statements.length) return null;
    return x;
  }
  function cleanStep(st) {
    const s = cleanObj(st);
    s.minutes = Math.max(0, Math.round(Number(st.minutes) || 0));
    if ("pages" in st || s.type === "slide")
      s.pages = arr(st.pages)
        .filter((pg) => pg && typeof pg === "object")
        .map((pg) => Object.assign({}, pg, { title: toStr(pg.title), layout: ["split", "stack"].includes(pg.layout) ? pg.layout : undefined, blocks: arr(pg.blocks).map(cleanBlock).filter(Boolean) }))
        .filter((pg) => pg.blocks.length);
    if ("questions" in st) s.questions = arr(st.questions).map(cleanQ).filter(Boolean);
    if ("rows" in st && s.type === "crossword")
      s.rows = arr(st.rows)
        .filter((r) => r && typeof r === "object")
        .map((r) => {
          const answer = toStr(r.answer).replace(/\s+/g, "").toUpperCase().slice(0, 14);
          return { answer, clue: toStr(r.clue), key: Math.max(0, Math.min(answer.length - 1, Number(r.key) || 0)) };
        })
        .filter((r) => r.answer)
        .slice(0, 10);
    ["options", "roles"].forEach((f) => f in st && (s[f] = strs(st[f])));
    // Giữ nguyên kiểu từng phần tử (chuỗi vẫn là chuỗi, đối tượng được làm sạch) – mỗi loại hoạt động đọc theo cách riêng.
    ["cards", "items", "pairs", "fields", "resources", "groups"].forEach((f) => f in st && (s[f] = arr(st[f]).filter((x) => x != null && x !== "").map((x) => (typeof x === "object" && !Array.isArray(x) ? cleanObj(x) : toStr(x)))));
    return s;
  }
  function cleanPack(p) {
    const x = Object.assign({}, p);
    x.title = toStr(p.title) || "Bài học";
    x.objectives = strs(p.objectives);
    x.steps = arr(p.steps).filter((st) => st && typeof st === "object").map(cleanStep);
    return x;
  }
  function plan(packs) {
    packs = arr(packs)
      .map((p) => cleanPack(p.schema === "l360-pack/2" && p.steps ? p : L360.Pack.normalize(cleanPack(p))))
      .sort((a, b) => a.tiet.so - b.tiet.so);
    const slides = [];
    const range = {};
    const add = (o) => slides.push(o);
    packs.forEach((p, pi) => {
      add({ k: "title", p });
      if (p.objectives.length) add({ k: "goals", p });
      let prev = "";
      let notes = [];
      p.steps.forEach((s) => {
        const b0 = arr(((s.pages || [])[0] || {}).blocks)[0];
        // "Hình thành kiến thức" mở ngay bằng trang tên bài/chủ đề (có danh sách mục) → không cần thêm trang mở phần.
        if (s.phase !== prev && b0 && ["chude", "tenbai"].includes(b0.kind)) prev = s.phase;
        if (s.phase !== prev) {
          add({ k: "phase", p, phase: s.phase, steps: p.steps.filter((x) => x.phase === s.phase) });
          prev = s.phase;
        }
        const from = slides.length + 1;
        const T = s.type;
        if (T === "slide") {
          const pages = (s.pages || []).flatMap(splitPage);
          pages.forEach((pg, i) => {
            const bl = arr(pg.blocks);
            const hero = bl.length === 1 && HEROK.includes(bl[0].kind);
            // Chỉ có câu hỏi/tư liệu: trang tối nhấn mạnh; còn lại trang sáng.
            const nhan = !hero && bl.length && bl.every((b) => ["question"].includes(b.kind));
            add({ k: "page", p, s, pg, i, n: pages.length, hero, nhan });
          });
        }
        else if (T === "quiz" && (s.mode === "puzzle" || s.mode === "gift") && (s.questions || []).some((q) => !q.kw)) {
          // Mảnh ghép / Hộp quà: một trang trò chơi – bấm mảnh/hộp hiện thẻ câu hỏi, bấm thẻ hiện đáp án rồi mở mảnh.
          const qs = (s.questions || []).filter((q) => !q.kw);
          for (let i = 0; i < qs.length; i += 12) add({ k: s.mode, p, s, qs: qs.slice(i, i + 12), off: i, last: i + 12 >= qs.length });
        } else if (T === "quiz" || T === "video") {
          if (T === "video") add({ k: "video", p, s });
          if (T === "quiz" && s.mode === "rcv") add({ k: "rcv", p, s });
          const qs = s.questions || [];
          // Mỗi câu một trang; đáp án và giải thích hiện ra khi giáo viên bấm (hiệu ứng), không cần trang đáp án riêng.
          qs.forEach((q, i) => add({ k: "q", p, s, q, i, n: qs.length }));
        } else if (T === "flash") {
          const ps = s.pairs || [];
          for (let i = 0; i < ps.length; i += 8) add({ k: "flash", p, s, off: i, part: ps.length > 8 ? `${i / 8 + 1}/${Math.ceil(ps.length / 8)}` : "" });
        } else if (["wheel", "stance", "kwl"].includes(T)) add({ k: T, p, s }); else if (T === "poll2") {
          const q = { kind: "mcq", q: s.question, options: s.options || [], answer: s.answer, explain: s.explain, opinion: s.answer == null };
          add({ k: "q", p, s, q, i: 0, n: 1 });
        } else if (T === "crossword") add({ k: "cw", p, s });
        else if (T === "match" || T === "order") add({ k: T, p, s });
        else if (T === "groupwork") {
          add({ k: "group", p, s });
          if (arr(s.roles).length > 3 && arr(s.resources).length) add({ k: "tulieu", p, s });
          add({ k: "sheet", p, s });
        } else if (T === "cards" || T === "auction") add({ k: T, p, s });
        else add({ k: "task", p, s });
        range[s.id] = [from, slides.length];
        const d = L360.describeStep ? L360.describeStep(s) : { notes: [] };
        notes = notes.concat(d.notes.filter(Boolean));
      });
      // Ghi nhớ: chia trang theo độ dài (tối đa 5 ý, ~11 dòng chữ 20 pt mỗi trang) để chữ to, rõ khi chiếu.
      const NL = (t) => Math.max(1, Math.ceil(t.length / 66));
      const items = [];
      const rieng = notes.flatMap((x) => plain(x).split(/\n+/).map((l) => l.replace(/^\s*[-•]\s*/, "").trim()).filter(Boolean));
      if (rieng.length <= 8) notes = rieng;
      notes.forEach((x) => {
        // Nhiều dòng trong một ý ghi vở → nối bằng dấu chấm phẩy (không dính chữ).
        const t = plain(x)
          .split(/\n+/)
          .map((l) => l.replace(/^\s*[-•]\s*/, "").trim())
          .filter(Boolean)
          .reduce((a, l) => (a ? a + (/[.;:!?]$/.test(a) ? " " : "; ") + l : l), "");
        if (!t) return;
        if (NL(t) <= 5) return items.push(t);
        let cur = "";
        t.split(/(?<=[.;!?])\s+/).forEach((sx) => {
          if (cur && NL(cur + " " + sx) > 5) {
            items.push(cur);
            cur = sx;
          } else cur = cur ? cur + " " + sx : sx;
        });
        if (cur) items.push(cur);
      });
      const chunks = [];
      let cur = [];
      let lines = 0;
      items.forEach((t) => {
        if (cur.length && (cur.length >= 5 || lines + NL(t) > 9)) {
          chunks.push(cur);
          cur = [];
          lines = 0;
        }
        cur.push(t);
        lines += NL(t);
      });
      if (cur.length) chunks.push(cur);
      chunks.forEach((c, i) => add({ k: "recap", p, notes: c, part: chunks.length > 1 ? `${i + 1}/${chunks.length}` : "" }));
      if (pi === packs.length - 1) add({ k: "end", p, vd: p.steps.find((s) => s.phase === "van-dung"), hw: L360.Pack.homework(p) });
    });
    return { slides, range, packs };
  }

  // Loại chuyển cảnh của từng trang chiếu.
  const GAME_K = ["cw", "match", "order", "cards", "auction", "puzzle", "gift", "flash", "wheel", "stance", "kwl"];
  function transKind(d) {
    if (["title", "goals", "phase", "recap", "end"].includes(d.k)) return d.k;
    if (d.k === "page") {
      const bl = arr(d.pg && d.pg.blocks);
      if (bl.length && bl.every((b) => ["chude", "tenbai", "muc"].includes(b.kind))) return "hero";
      return d.i ? "page" : "page1";
    }
    if (d.k === "q") return d.s && d.s.mode === "rcv" ? "game" : "q";
    if (GAME_K.includes(d.k)) return "game";
    return "task";
  }
  /* ---------- Đo chữ (ước lượng để chữ không tràn khung) ---------- */
  function fit(text, w, h, max = 24, min = 11, k = 0.52) {
    const paras = (L360.Math ? L360.Math.plain(text || "") : String(text || "")).split("\n");
    for (let s = max; s > min; s--) {
      const cpl = Math.max(4, Math.floor((w - 0.15) / ((s * k) / 72)));
      const lines = paras.reduce((n, p) => n + Math.max(1, Math.ceil(p.length / cpl)), 0);
      if ((lines * s * 1.22) / 72 + ((paras.length - 1) * s * 0.3) / 72 <= h - 0.12) return s;
    }
    return min;
  }
  // Mục đã có số thứ tự sẵn (I., 1., a), Bài 1…) thì không đánh số thêm.
  const numbered = (x) => /^\s*(?:(?:[IVXLC]+|\d+(?:\.\d+)*|[a-zđ])[.)]\s|(?:Bài|Chủ đề|Chuyên đề|Mục|Phần)\s)/i.test(String(x || ""));
  /* ---------- Chiều cao tối thiểu của mỗi khối (chữ ≥ 14 pt khi chiếu) – dùng để chia trang, không để chữ bị thu nhỏ ---------- */
  const PLAIN = (b) => (L360.blocks && L360.blocks.plain ? L360.blocks.plain(b) : "") || "";
  function linesAt(text, w, pt) {
    const cpl = Math.max(8, Math.floor((w - 0.2) / ((pt * 0.52) / 72)));
    return (L360.Math ? L360.Math.plain(text || "") : String(text || ""))
      .split("\n")
      .reduce((n, p) => n + Math.max(1, Math.ceil(p.length / cpl)), 0);
  }
  const lineH = (n, pt) => (n * pt * 1.3) / 72;
  const VISK = ["image", "gallery", "map", "video", "chart"];
  const HEROK = ["chude", "tenbai", "muc"];
  const PT = 19; // cỡ chữ nhỏ nhất khi chia trang (chữ trên màn chiếu luôn to, rõ)
  function minH(b, w) {
    const hang = (list, pt, bw, dem) => list.reduce((a, t) => a + Math.max(0.56, lineH(linesAt(plain(t), w - bw, pt), pt) + dem) + 0.1, 0);
    const chu = (md) => {
      const L = String(md || "").split("\n").map((x) => x.trim()).filter(Boolean);
      const it = L.filter((x) => /^[-•*]\s+/.test(x));
      const ld = L.filter((x) => !/^[-•*]\s+/.test(x)).join("\n");
      return it.length >= 2 ? hang(it, PT, 1.0, 0.2) + (ld ? lineH(linesAt(plain(ld), w, 21), 21) + 0.24 : 0) : 0.62 + lineH(linesAt(plain(md), w - 0.9, PT), PT);
    };
    switch (b.kind) {
      case "image":
      case "map":
        return 2.4;
      case "gallery":
        return 2.7;
      case "video":
        return 1.6;
      case "timeline":
        return w < 7.5 ? arr(b.items).length * 0.82 : 3.7;
      case "mindmap":
        return 4.1;
      case "cycle":
      case "venn":
      case "chart":
        return 3.6;
      case "pyramid":
        return 0.4 + arr(b.items).length * 0.72;
      case "flow":
        return w < 7.5 ? arr(b.steps).length * 0.88 : arr(b.steps).length > 5 ? 4.0 : 2.4;
      case "stats":
        return w < 7 && arr(b.items).length > 2 ? 3.4 : 1.9;
      case "compare": {
        const nc = Math.max(1, arr(b.columns).length);
        const cw = (w * (nc > 2 ? 0.72 : 0.64)) / Math.max(1, nc - 1);
        return 0.7 + (b.title ? 0.5 : 0) + arr(b.rows).reduce((a, r) => a + 0.09 + Math.max(0.5, ...arr(r).map((c, i) => lineH(linesAt(plain(c), (i ? cw : w * 0.28) - 0.34, 17), 17) + 0.14)), 0);
      }
      case "quote":
        return 1.4 + lineH(linesAt(PLAIN(b), w - 1.0, 18), 18);
      case "passage":
        return 1.5 + lineH(linesAt(String(b.text || ""), w - 1.0, 18), 18);
      case "question":
      case "conclusion":
        return 1.15 + lineH(linesAt(plain(b.text), w - 0.75, PT), PT);
      case "note":
        // Ghi vào vở: chữ to (≥ 20 pt) để cả lớp chép rõ.
        return 1.2 + lineH(linesAt(plain(b.text), w - 0.75, 20), 20) * 1.18;
      case "keyterms":
        return (b.title ? 0.5 : 0) + arr(b.items).reduce((a, x) => a + Math.max(0.7, lineH(linesAt(plain(x.def), w > 9 ? w - 3.8 : w - 0.5, 18), 18) + (w > 9 ? 0.2 : 0.65)) + 0.18, 0) / (w < 7 || arr(b.items).length <= 3 ? 1 : 2);
      case "vocab":
        return Math.ceil(arr(b.items).length / (w < 7 ? 1 : arr(b.items).length > 4 ? 3 : 2)) * 1.35;
      case "formula":
        return 1.3 * Math.max(1, arr(b.tex || b.text).length) + (arr(b.items).length ? 0.7 : 0) + (b.note ? 0.55 : 0);
      case "steps":
        return (b.title ? 0.5 : 0) + (b.de ? lineH(linesAt(plain(b.de), w - 1.9, PT), PT) + 0.4 : 0) + hang(arr(b.items).map((x) => (typeof x === "string" ? x : x.text || "")), PT, 1.0, 0.2) + (b.kq ? 0.8 : 0);
      case "experiment":
        return 4.3;
      case "code":
        return Math.min(4.9, 0.8 + String(b.text || "").split("\n").length * 0.31 + (b.out ? 0.9 : 0));
      case "dialogue":
        return arr(b.lines).reduce((a, l) => a + lineH(linesAt(plain(l.text), w * 0.74 - 0.5, 18), 18) + 0.6, 0);
      case "list":
        return (b.title ? 0.5 : 0) + chu(arr(b.items).map((x) => "- " + (typeof x === "string" ? x : x.text)).join("\n"));
      default:
        return (b.title ? 0.5 : 0) + chu(b.md || b.text || PLAIN(b));
    }
  }
  // Tách một khối chữ quá dài thành nhiều khối (theo dòng/ý) để không phải thu nhỏ chữ.
  function splitLong(b, w, avail) {
    if (minH(b, w) <= avail) return [b];
    const key = ["list", "keyterms", "steps", "vocab"].includes(b.kind) ? "items" : b.kind === "compare" ? "rows" : b.kind === "dialogue" ? "lines" : ["note", "conclusion", "question"].includes(b.kind) ? "text" : b.md != null ? "md" : b.text != null ? "text" : "";
    if (!key) return [b];
    const parts = Array.isArray(b[key]) ? b[key].slice() : String(b[key] || "").split("\n");
    if (parts.length < 2) return [b];
    const out = [];
    let cur = [];
    const mk = (xs) => Object.assign({}, b, { [key]: Array.isArray(b[key]) ? xs : xs.join("\n") });
    parts.forEach((x) => {
      const t = mk(cur.concat([x]));
      if (cur.length && minH(t, w) > avail) {
        out.push(mk(cur));
        cur = [x];
      } else cur.push(x);
    });
    if (cur.length) out.push(mk(cur));
    // Không để trang cuối chỉ còn một ý lẻ: chuyển bớt một ý từ trang trước sang.
    const z = out.length;
    if (z > 1 && !["md", "text"].includes(key) && out[z - 1][key].length === 1 && out[z - 2][key].length > 2) out[z - 1][key].unshift(out[z - 2][key].pop());
    // Lời giải nhiều trang: đề bài ở trang đầu, kết luận ở trang cuối.
    if (b.kind === "steps" && z > 1) out.forEach((x, i) => (i ? delete x.de : 0, i < z - 1 ? delete x.kq : 0));
    return out.map((x, i) => (i ? Object.assign(x, { title: b.title ? b.title + " (tiếp)" : x.title }) : x));
  }
  // Một trang trong gói có thể thành nhiều trang chiếu khi nhiều khối: mỗi khối luôn đủ chỗ, chữ không bị thu nhỏ.
  const AVAIL = 7.5 - 1.85 - 0.62;
  function splitPage(pg) {
    const bl = arr(pg.blocks);
    if (!bl.length) return [pg];
    // Trang chủ đề/tên bài/tên mục luôn đứng một mình; khối khác đi cùng thì tách ra trang riêng.
    if (bl.some((b) => HEROK.includes(b.kind))) {
      if (bl.every((b) => HEROK.includes(b.kind)) && bl.length === 1) return [pg];
      const out = [];
      let run = [];
      const flush = () => {
        if (run.length) out.push(...splitPage(Object.assign({}, pg, { blocks: run })));
        run = [];
      };
      bl.forEach((b) => {
        if (HEROK.includes(b.kind)) {
          flush();
          out.push(Object.assign({}, pg, { title: "", blocks: [b] }));
        } else run.push(b);
      });
      flush();
      return out;
    }
    const CW = 13.333 - 2 * 0.6;
    const vis = bl.filter((b) => VISK.includes(b.kind));
    const rest = bl.filter((b) => !VISK.includes(b.kind));
    // Sơ đồ rộng (tư duy, vòng, bảng, thí nghiệm…) kèm ảnh: ảnh và sơ đồ mỗi thứ một trang để đều đủ lớn.
    const RONG = ["mindmap", "cycle", "venn", "experiment", "vocab", "code"];
    if (vis.length && rest.some((b) => RONG.includes(b.kind) || (b.kind === "compare" && arr(b.columns).length > 2) || (b.kind === "timeline" && arr(b.items).length > 5) || (b.kind === "steps" && arr(b.items).length > 3))) {
      const r0 = rest.filter((b) => ["text", "question", "quote", "list"].includes(b.kind));
      const r1 = rest.filter((b) => !r0.includes(b));
      return [].concat(splitPage(Object.assign({}, pg, { layout: undefined, blocks: vis.concat(r0) })), splitPage(Object.assign({}, pg, { layout: undefined, blocks: r1 })));
    }
    const split = (pg.layout || (vis.length && rest.length ? "split" : "stack")) === "split" && vis.length && rest.length;
    const w = split ? CW - CW * 0.46 - 0.35 : CW;
    const visFirst = split ? vis.slice(0, 2) : [];
    const list = (split ? rest : bl).flatMap((b) => splitLong(b, w, AVAIL));
    const visMore = split ? vis.slice(2) : [];
    const pages = [];
    let cur = [];
    let used = 0;
    list.forEach((b) => {
      // Trang đầu (có ảnh) dùng cột phải; trang tiếp theo dùng cả chiều ngang.
      const m = Math.min(minH(b, pages.length ? CW : w), AVAIL);
      if (cur.length && used + 0.18 + m > AVAIL) {
        pages.push(cur);
        cur = [];
        used = 0;
      }
      used += (cur.length ? 0.18 : 0) + m;
      cur.push(b);
    });
    if (cur.length) pages.push(cur);
    // Ảnh thứ 3 trở đi: sang trang riêng, mỗi trang tối đa 2 ảnh.
    for (let i = 0; i < visMore.length; i += 2) pages.push(visMore.slice(i, i + 2));
    if (pages.length <= 1 && list.length === bl.length - visFirst.length) return [pg];
    return pages.map((c, i) => Object.assign({}, pg, { blocks: i === 0 && split ? visFirst.concat(c) : c, title: pg.title, layout: i === 0 && split ? "split" : "stack" }));
  }
  // Markdown nhẹ → các đoạn chữ PptxGenJS (đậm, gạch đầu dòng).
  function runs(md, base = {}) {
    const out = [];
    String(md || "")
      .replace(/\r/g, "")
      .split("\n")
      .filter((l, i, a) => l.trim() || (i && a[i - 1].trim()))
      .forEach((line) => {
        let t = line.trim();
        const bullet = /^[-•*]\s+/.test(t);
        if (bullet) t = t.replace(/^[-•*]\s+/, "");
        t = t.replace(/^#+\s*/, "");
        const parts = t.split(/(\*\*[^*]+\*\*)/).filter((x) => x !== "");
        if (!parts.length) parts.push(" ");
        parts.forEach((part, i) => {
          const bold = /^\*\*[^*]+\*\*$/.test(part);
          out.push({
            text: bold ? part.slice(2, -2) : part.replace(/(^|\s)\*([^*\s][^*]*)\*/g, "$1$2"),
            options: Object.assign({}, base, bold ? { bold: true } : {}, bullet && i === 0 ? { bullet: { indent: 16 } } : {}, i === parts.length - 1 ? { breakLine: true } : {})
          });
        });
      });
    if (out.length) delete out[out.length - 1].options.breakLine;
    return out;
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
  // Vòng quay may mắn: vẽ thành ảnh PNG (để quay bằng hiệu ứng PowerPoint).
  function wheelPng(items) {
    try {
      const N = Math.max(2, items.length);
      const S0 = 1000, R0 = S0 / 2;
      const c = document.createElement("canvas");
      c.width = c.height = S0;
      const g = c.getContext("2d");
      const COL = ["#2F6FDB", "#E8930C", "#1E8E5A", "#D2453B", "#0C9A9A", "#8A5A2B", "#6B7A1F", "#C77700"];
      const a = (2 * Math.PI) / N;
      for (let i = 0; i < N; i++) {
        const st = -Math.PI / 2 + i * a - a / 2;
        g.beginPath();
        g.moveTo(R0, R0);
        g.arc(R0, R0, R0 - 6, st, st + a);
        g.closePath();
        g.fillStyle = COL[i % COL.length];
        g.fill();
        g.lineWidth = 6;
        g.strokeStyle = "#FFFFFF";
        g.stroke();
        g.save();
        g.translate(R0, R0);
        g.rotate(st + a / 2);
        g.fillStyle = "#FFFFFF";
        g.textAlign = "right";
        g.textBaseline = "middle";
        let t = String(items[i] || "");
        if (t.length > 24) t = t.slice(0, 23) + "…";
        let fs = Math.min(56, Math.max(22, 760 / Math.max(6, t.length)), (a * R0 * 0.62) / 1.1);
        g.font = `bold ${fs}px Arial, sans-serif`;
        while (g.measureText(t).width > R0 * 0.72 && fs > 16) g.font = `bold ${--fs}px Arial, sans-serif`;
        g.fillText(t, R0 - 34, 0);
        g.restore();
      }
      g.beginPath();
      g.arc(R0, R0, R0 - 3, 0, 2 * Math.PI);
      g.lineWidth = 6;
      g.strokeStyle = "#0F2742";
      g.stroke();
      return { data: c.toDataURL("image/png"), w: S0, h: S0 };
    } catch (e) {
      return null;
    }
  }
  function imageSrcs(packs) {
    const out = new Set();
    packs.forEach((p) =>
      p.steps.forEach((s) => {
        (s.pages || []).forEach((pg) =>
          (pg.blocks || []).forEach((b) => {
            if ((b.kind === "image" || b.kind === "map") && b.src) out.add(b.src);
            if (b.kind === "gallery") (b.images || []).forEach((im) => im.src && out.add(im.src));
            if (b.kind === "video") {
              const v = L360.videoSource ? L360.videoSource(b) : {};
              if (v.poster) out.add(v.poster);
            }
          })
        );
        (s.questions || []).forEach((q) => q.image && out.add(q.image));
        if (s.type === "quiz" && s.mode === "puzzle" && s.image) out.add(s.image);
        if (s.type === "auction") (s.items || []).forEach((x) => x.image && out.add(x.image));
        if (s.type === "video") {
          const v = L360.videoSource ? L360.videoSource(s.source || {}) : {};
          if (v.poster) out.add(v.poster);
        }
      })
    );
    return [...out];
  }

  /* ---------- Dựng tệp ---------- */
  const ICONS = ["ghiBai", "ketLuan", "cauHoi", "tuLieu", "sgk", "video", "dice", "clock", "users", "star", "pin", "spark", "flag", "book", "check", "chev", "arrow", "image", "layers", "globe", "edit", "trophy", "home", "grid", "chart", "play", "doc", "bell", "mic", "eye", "gear", "search", "repeat", "soundOn"];
  const PH_IC = { "khoi-dong": "spark", "hinh-thanh": "book", "luyen-tap": "trophy", "van-dung": "flag" };
  async function build(packsIn, opt = {}) {
    await u.loadScript("js/vendor/pptxgen.bundle.js");
    const Mau = L360.PptMau;
    const pl = plan(packsIn);
    const packs = pl.packs;
    const p0 = packs[0];
    const D = L360.Design.resolve(p0);
    const dark = !!(D.style && D.style.dark);
    const t0 = Mau.theme(D.palette, dark);
    // Một tông màu cho cả bài. accent: nền đặt chữ trắng; accent2: chữ nhấn; fill2: nền đậm.
    const col = {
      accent: t0.accOn,
      accent2: dark ? Mau.mix(t0.acc, "FFFFFF", 0.66) : t0.acc2,
      fill2: t0.acc2,
      glow: t0.glow,
      deep: t0.deep,
      deep2: t0.deep2,
      soft: dark ? Mau.mix(t0.deep, t0.acc, 0.3) : t0.soft,
      pale: dark ? t0.card : t0.pale,
      bg: dark ? t0.deep : "FFFFFF",
      ink: t0.ink,
      muted: t0.muted,
      card: t0.card,
      line: t0.line,
      ok: t0.ok,
      no: t0.no,
      gold: t0.gold
    };
    const FONT = opt.font || "Arial";
    const HFONT = opt.font || "Arial";
    const SERIF = opt.font && opt.font !== "Arial" ? opt.font : "Cambria";
    const monId = p0.subjectId || "";
    const monTen = (L360.Curr && L360.Curr.subjectName(p0.subjectId, p0.grade)) || p0.subject || "";
    const A = await Mau.assets(t0, monId, ICONS);

    const imgs = {};
    const LOGO_A = "assets/img/logo-l360-ngang-trong.png";
    const LOGO_B = "assets/img/logo-hsh-goc.png";
    const srcs = imageSrcs(packs).concat([LOGO_A, LOGO_B]);
    let done = 0;
    await Promise.all(
      srcs.map(async (s) => {
        imgs[s] = await loadImage(s);
        done++;
        opt.onProgress && opt.onProgress(`Đang tải ảnh ${done}/${srcs.length}…`);
      })
    );
    packs.forEach((p) => p.steps.forEach((s) => s.type === "wheel" && (imgs["__wheel__" + s.id] = wheelPng(arr(s.items)))));

    const pptx = new window.PptxGenJS();
    pptx.layout = "LAYOUT_WIDE";
    // PptxGenJS không thoát kí tự XML trong thuộc tính tệp (&, <, >) → làm sạch trước.
    const meta = (t) => String(t || "").replace(/&/g, "và").replace(/[<>"]/g, "");
    pptx.author = meta(opt.author || (L360.Auth && L360.Auth.teacher && L360.Auth.teacher.name));
    pptx.company = meta(L360.cfg && L360.cfg.school);
    pptx.title = meta(p0.title);
    [["SANG", A.nenSang], ["TOI", A.nenToi], ["MO", A.nenMo]].forEach(([title, data]) => pptx.defineSlideMaster({ title, background: { data } }));
    const S = pptx.ShapeType;
    const total = pl.slides.length;

    /* --- tiện ích vẽ --- */
    const maths = []; // công thức trong bài: đổi thành công thức gốc của PowerPoint khi đóng gói
    const grads = []; // tô chuyển sắc: mã màu đánh dấu FE00xx → gradFill khi đóng gói
    const G = (c1, c2, ang = 45, a1 = 100, a2 = 100) => {
      const k = [c1, c2, ang, a1, a2].join("|");
      let i = grads.indexOf(k);
      if (i < 0) i = grads.push(k) - 1;
      return "FE00" + i.toString(16).padStart(2, "0").toUpperCase();
    };
    const gAcc = () => G(Mau.mix(col.accent, "FFFFFF", 0.1), t0.acc2, 60);
    const gDeep = () => G(t0.deep2, t0.deep, 50);
    const gOk = () => G("1FAF70", "0F7A4B", 60);
    const gGold = () => G("F2B233", "C97F00", 60);
    const gNo = () => G("E4655A", "B1352C", 60);
    const has = (t) => L360.Math && L360.Math.has(t);
    const toRuns = (text, o) => {
      const one = (r) => {
        const s0 = String(r.text == null ? "" : r.text);
        const s = s0.replace(/(\d) (?=(?:m|cm|mm|km|nm|kg|g|mg|s|h|l|L|ml|mL|N|J|W|V|A|K|Pa|M|m²|m³|km²|ha|%|giờ|phút|giây|tấn|triệu|tỉ|nghìn)(?![\p{L}\d]))/gu, "$1\u00A0");
        if (!has(s)) return [s === s0 ? r : Object.assign({}, r, { text: s })];
        const seg = L360.Math.split(s);
        if (!seg.some((x) => x.tex != null)) return [r];
        const op = r.options || {};
        return seg.filter((x) => x.tex != null || x.s).map((x, i, a) => {
          const q = Object.assign({}, op);
          if (i < a.length - 1) delete q.breakLine;
          if (i) delete q.bullet;
          return { text: x.tex != null ? `\uE010${maths.push(x.tex) - 1}\uE011` : x.s, options: q };
        });
      };
      if (Array.isArray(text)) return text.flatMap(one);
      const q = one({ text, options: {} });
      return q.length === 1 ? q[0].text : q;
    };
    const T = (sl, text, o) => sl.addText(toRuns(text), Object.assign({ fontFace: FONT, color: col.ink, margin: 0.04, valign: "top", isTextBox: !(o && o.shape) }, o));
    const shadow = (k = 1) => ({ type: "outer", blur: 16 * k, offset: 5 * k, angle: 90, color: t0.deep, opacity: 0.16 });
    // Thẻ kính: nền trắng, viền sáng, bóng mềm.
    const box = (sl, x, y, w, h, o = {}) =>
      sl.addShape(S.roundRect, Object.assign({ x, y, w, h, rectRadius: Math.min(o.r == null ? 0.18 : o.r, Math.min(w, h) / 2), fill: Object.assign({ color: o.fill || col.card }, o.tr ? { transparency: o.tr } : {}), line: o.line ? { color: o.line, width: o.lw || 1, dashType: o.dash || "solid" } : { type: "none" } }, o.shadow ? { shadow: shadow(o.shadow === true ? 1 : o.shadow) } : {}, o.name ? { objectName: o.name } : {}));
    const card = (sl, x, y, w, h, o = {}) => box(sl, x, y, w, h, Object.assign({ shadow: true, line: dark ? col.line : "FFFFFF", lw: 1.25 }, o));
    const pic = (sl, data, x, y, w, h, o = {}) => data && sl.addImage(Object.assign({ data: data.replace(/^data:/, ""), x, y, w, h }, o));
    const ic = (sl, name, x, y, d, c = "w") => pic(sl, A.ic[name + c], x, y, d, d);
    // Biểu tượng trong vòng tròn chuyển sắc.
    const dot = (sl, name, x, y, d, fill) => {
      sl.addShape(S.ellipse, { x, y, w: d, h: d, fill: { color: fill || gAcc() }, line: { type: "none" }, shadow: shadow(0.5) });
      ic(sl, name, x + d * 0.23, y + d * 0.23, d * 0.54);
    };
    // Số thứ tự trong vòng tròn.
    const so = (sl, n, x, y, d, fill, c) =>
      T(sl, String(n), { shape: S.ellipse, x, y, w: d, h: d, fill: { color: fill || gAcc() }, line: { type: "none" }, fontSize: Math.round(d * 32), bold: true, color: c || "FFFFFF", align: "center", valign: "middle", margin: 0 });
    const pill = (sl, text, x, y, color, o = {}) => {
      text = String(text || "").replace(/\s+/g, " ").trim();
      const maxW = Math.max(1.1, (o.maxW || W - MX) - x);
      const cw = 0.125 * ((o.size || 12) / 11);
      if (cw * text.length + 0.44 > maxW) text = text.slice(0, Math.max(4, Math.floor((maxW - 0.44) / cw) - 1)).trim() + "…";
      const w = Math.min(maxW, Math.max(1.0, cw * text.length + 0.44));
      T(sl, text, { shape: S.roundRect, rectRadius: (o.h || 0.36) / 2, x, y, w, h: o.h || 0.36, fill: Object.assign({ color }, o.tr ? { transparency: o.tr } : {}), line: o.line ? { color: o.line, width: 1 } : { type: "none" }, fontSize: o.size || 12, bold: true, color: o.color || "FFFFFF", align: "center", valign: "middle", margin: 0, charSpacing: o.cs == null ? 1 : o.cs });
      return w;
    };
    // Ảnh trong khung bo góc, viền sáng, bóng mềm. Ảnh chụp: phủ kín khung; bản đồ, sơ đồ: giữ trọn hình.
    const KHONG_CAT = /lược đồ|bản đồ|sơ đồ|biểu đồ|\bmap\b|diagram|chart|hình vẽ|đồ thị|atlat|logo|document|văn bản|bản thảo/i;
    const img = (sl, src, x, y, w, h, o = {}) => {
      const im = imgs[src];
      const r0 = o.r == null ? 0.2 : o.r;
      if (!im) {
        // Chưa có ảnh: khung chờ gọn để giáo viên chèn ảnh.
        box(sl, x, y, w, h, { fill: G(col.soft, col.pale, 45), line: col.line, dash: "dash", r: r0 });
        const d = Math.min(0.9, h * 0.34);
        ic(sl, "image", x + w / 2 - d / 2, y + h / 2 - d * 0.72, d, "a");
        T(sl, plain(o.alt || "") || "Chèn ảnh minh hoạ", { x: x + 0.2, y: y + h / 2 + d * 0.34, w: w - 0.4, h: 0.5, fontSize: 12, color: col.muted, align: "center" });
        return { x, y, w, h };
      }
      const r = im.w / im.h, R0 = w / h;
      const cat = r > R0 ? 1 - R0 / r : 1 - r / R0; // phần ảnh bị cắt nếu phủ kín
      const cover = o.cover === true || (o.cover !== false && !KHONG_CAT.test(`${o.alt || ""} ${src}`) && cat < 0.34);
      const alt = (rr) => `L360F|${rr.toFixed(4)}|${o.vien === 0 ? 0 : 1}|${o.bong === 0 ? 0 : 1}|${plain(o.alt || "").replace(/[|"<>&]/g, " ").slice(0, 120)}`;
      const nm = o.name ? { objectName: o.name } : {};
      if (cover) {
        const k = Math.max(w / im.w, h / im.h);
        sl.addImage(Object.assign({ data: im.data.replace(/^data:/, ""), x, y, w: im.w * k, h: im.h * k, sizing: { type: "cover", w, h }, altText: alt(r0 / Math.min(w, h)) }, nm));
        return { x, y, w, h };
      }
      let iw = w, ih = w / r;
      if (ih > h) (ih = h), (iw = h * r);
      const ix = x + (w - iw) / 2, iy = y + (h - ih) / 2;
      sl.addImage(Object.assign({ data: im.data.replace(/^data:/, ""), x: ix, y: iy, w: iw, h: ih, altText: alt(Math.min(r0, 0.14) / Math.min(iw, ih)) }, nm));
      return { x: ix, y: iy, w: iw, h: ih };
    };
    // Chú thích ảnh: dải kính mờ nằm ngay trên ảnh.
    const capChip = (sl, text, r, o = {}) => {
      const c = L360.shortCap ? L360.shortCap(plain(text || "")) : plain(text || "");
      if (!c) return;
      const w = Math.min(r.w - 0.3, Math.max(1.4, 0.112 * c.length + 0.5));
      const hh = c.length * 0.112 + 0.4 > r.w - 0.3 ? 0.62 : 0.4;
      T(sl, c, { shape: S.roundRect, rectRadius: 0.2, x: r.x + 0.15, y: r.y + r.h - hh - 0.15, w, h: hh, fill: { color: t0.deep, transparency: 22 }, line: { color: "FFFFFF", width: 0.75, transparency: 60 }, fontSize: o.size || 14, color: "FFFFFF", bold: true, align: "center", valign: "middle", margin: 4 });
    };
    /* --- hiệu ứng (đánh dấu hình bằng tên; sau khi đóng gói sẽ dựng phần <p:timing> cho PowerPoint) --- */
    const click = (sl) => ++sl._click;
    const trig = (sl) => ++sl._trig;
    // Một hình nhiều vai: vừa là nút bấm, vừa có hiệu ứng trong các chuỗi khác nhau. list: [[khoá, hiệu ứng, thời lượng]…]
    const roles = (sl, list, fn) => {
      const prev = sl._roles;
      sl._roles = list;
      try {
        return fn();
      } finally {
        sl._roles = prev;
      }
    };
    const anim = (sl, k, fx, fn, dur) => {
      const prev = sl._an;
      sl._an = k ? { k, fx: fx || "fade", dur: dur || 0 } : null;
      try {
        return fn();
      } finally {
        sl._an = prev;
      }
    };
    // Vào trang: các phần nổi lên lần lượt, cách nhau một nhịp ngắn (không cần bấm).
    const vao = (sl, i, fn, fx) => (sl._an ? fn() : anim(sl, -1, fx || "rise", fn, i * 130));
    // Từng phần của sơ đồ: phần đầu hiện cùng khối, các phần sau hiện khi bấm.
    const tung = (sl, i, fx, fn) => (!sl._sub ? fn() : i === 0 ? vao(sl, 0, fn, fx) : anim(sl, click(sl), fx, fn));
    // Vùng bấm trong suốt phủ lên một phương án/ô: là "nút" (trigger) của chuỗi hiệu ứng riêng.
    const hitArea = (sl, x, y, w, h, fn) => {
      const t = trig(sl);
      anim(sl, `T${t}`, "button", () => sl.addShape(S.rect, { x, y, w, h, fill: { color: "FFFFFF", transparency: 100 }, line: { type: "none" } }));
      fn(t);
      return t;
    };
    // Đồng hồ hoạt động chạy offline: bấm nút "► Bắt đầu" thì thanh rút ngắn dần trong N phút, hết giờ hiện "Hết giờ!".
    // Đồng hồ là một chuỗi hiệu ứng riêng gắn với nút (trigger): bấm tiếp để hiện nội dung khác không làm đồng hồ nhảy tới cuối.
    const timerBar = (sl, minutes) => {
      const m = Math.round(Number(minutes) || 0);
      if (m < 1) return;
      const y = H - 0.8;
      const x = MX + 1.95;
      const w = W - 2 * MX - 1.95 - 1.45;
      const t = trig(sl);
      anim(sl, `T${t}`, "button", () => T(sl, `►  ${m} phút`, { shape: S.roundRect, rectRadius: 0.21, x: MX, y: y - 0.14, w: 1.75, h: 0.42, fill: { color: gAcc() }, line: { type: "none" }, color: "FFFFFF", fontSize: 14, bold: true, align: "center", valign: "middle", margin: 0, shadow: shadow(0.5) }));
      sl.addShape(S.roundRect, { x, y, w, h: 0.14, rectRadius: 0.07, fill: { color: sl._toi ? "FFFFFF" : col.line, transparency: sl._toi ? 75 : 0 }, line: { type: "none" } });
      anim(sl, `T${t}.0`, "timer", () => sl.addShape(S.roundRect, { x, y, w, h: 0.14, rectRadius: 0.07, fill: { color: G(t0.glow, col.accent, 0) }, line: { type: "none" } }), m * 60000);
      // vạch chia từng phút để đọc nhanh số phút còn lại
      if (m > 1 && m <= 30) for (let i = 1; i < m; i++) sl.addShape(S.rect, { x: x + (w * i) / m - 0.01, y, w: 0.02, h: 0.14, fill: { color: "FFFFFF" }, line: { type: "none" } });
      anim(sl, `T${t}.0`, "after", () => T(sl, "Hết giờ!", { shape: S.roundRect, rectRadius: 0.21, x: W - MX - 1.3, y: y - 0.14, w: 1.3, h: 0.42, fill: { color: gNo() }, line: { type: "none" }, fontSize: 14, bold: true, color: "FFFFFF", align: "center", valign: "middle", margin: 0 }));
    };
    // Hai quầng sáng trôi nhẹ giữa các trang (Morph nối hình cùng tên) – tạo cảm giác chuyển động liền mạch.
    const quang = (sl, n) => {
      const h = u.hash(`${p0.id || p0.title}|${n}`);
      const d1 = 4.2 + (h % 7) * 0.2, d2 = 3.2 + ((h >> 5) % 6) * 0.2;
      const q = sl._toi ? A.quangToi : A.quang;
      pic(sl, q, W - 3.4 + ((h >> 3) % 9) * 0.22, -2.1 + ((h >> 7) % 7) * 0.24, d1, d1, { objectName: "!!quang1", transparency: sl._toi ? 45 : 35 });
      pic(sl, q, -1.9 + ((h >> 9) % 9) * 0.24, H - 1.9 + ((h >> 11) % 5) * 0.16, d2, d2, { objectName: "!!quang2", transparency: sl._toi ? 55 : 45 });
    };
    const footer = (sl, p, n) => {
      const b = p.bai || {};
      const bai = b.so ? (/^(CĐ|Chủ đề|Chuyên đề)/i.test(b.so) ? b.so : `Bài ${b.so}`) : "";
      let lbl = [monTen && p.grade ? `${monTen.replace(/ – phân môn.*$/, "")} ${p.grade}` : monTen, bai, plain(b.ten || p.title)].filter(Boolean).join("  ·  ").replace(/\s+/g, " ").trim();
      if (lbl.length > 96) lbl = lbl.slice(0, 94).replace(/\s+\S*$/, "") + "…";
      const c = sl._toi ? "FFFFFF" : col.muted;
      T(sl, lbl, { x: MX, y: H - 0.42, w: 9.5, h: 0.28, fontSize: 10, color: c, transparency: sl._toi ? 35 : 10, objectName: "!!chan" });
      T(sl, String(n), { x: W - MX - 0.8, y: H - 0.42, w: 0.8, h: 0.28, fontSize: 10, bold: true, color: c, transparency: sl._toi ? 25 : 0, align: "right", objectName: "!!sotrang" });
      // Tiến độ bài học: thanh mảnh trượt dần sang phải.
      sl.addShape(S.rect, { x: 0, y: H - 0.055, w: Math.max(0.2, (W * n) / total), h: 0.055, fill: { color: G(t0.glow, col.accent, 0) }, line: { type: "none" }, objectName: "!!tiendo" });
    };
    const header = (sl, ph, title, o = {}) => {
      quang(sl, sl._no || 1);
      const eb = [PH_NAME[ph] || o.label || "", o.chip].filter(Boolean).join("   ·   ").toUpperCase();
      const right = o.ghi ? 2.35 : 0.75;
      T(sl, eb, { x: MX, y: 0.38, w: W - 2 * MX - right, h: 0.32, fontSize: 12.5, bold: true, color: sl._toi ? t0.glow : dark ? t0.glow : t0.accOn, charSpacing: 3, valign: "middle", objectName: "!!pha" });
      const t = plain(title);
      T(sl, t, { x: MX, y: 0.72, w: W - 2 * MX - right, h: 0.95, fontFace: HFONT, fontSize: fit(t, W - 2 * MX - right, 0.95, 34, 20, 0.56), bold: true, color: sl._toi ? "FFFFFF" : col.ink, valign: "middle", objectName: "!!tieude" });
      if (o.ghi) {
        T(sl, "        GHI VÀO VỞ", { shape: S.roundRect, rectRadius: 0.23, x: W - MX - 2.25, y: 0.62, w: 2.25, h: 0.46, fill: { color: gGold() }, line: { type: "none" }, fontSize: 13, bold: true, color: "FFFFFF", align: "center", valign: "middle", margin: 0, shadow: shadow(0.5) });
        ic(sl, "ghiBai", W - MX - 2.08, 0.71, 0.28);
      } else {
        sl.addShape(S.ellipse, { x: W - MX - 0.56, y: 0.5, w: 0.56, h: 0.56, fill: { color: gAcc() }, line: { type: "none" }, shadow: shadow(0.5), objectName: "!!mon" });
        ic(sl, o.icon || PH_IC[ph] || "book", W - MX - 0.42, 0.64, 0.28);
      }
    };

    /* --- khối nội dung trong một vùng --- */
    const VIS = ["image", "gallery", "map", "video", "chart"];
    const Y0 = 1.85;
    const HB = H - Y0 - 0.62; // chiều cao vùng nội dung
    const weight = (b) => {
      const t = PLAIN(b);
      switch (b.kind) {
        case "image":
        case "gallery":
        case "map":
          return 5;
        case "mindmap":
        case "cycle":
        case "venn":
        case "chart":
          return 4.2;
        case "timeline":
        case "pyramid":
        case "experiment":
          return 3.2;
        case "flow":
        case "steps":
        case "formula":
          return 2.4;
        case "stats":
          return 1.9;
        case "compare":
          return 1 + arr(b.rows).length * 0.7;
        case "video":
          return 1.6;
        default:
          return 1 + Math.min(4, t.length / 90) + (b.title ? 0.3 : 0);
      }
    };
    function blockTitle(sl, b, x, y, w, def) {
      let t = plain(b.title || def || "").replace(/\s+/g, " ").trim();
      if (!t) return 0;
      const tmax = Math.floor(w / 0.155);
      if (t.length > tmax) t = t.slice(0, tmax - 1).replace(/\s+\S*$/, "") + "…";
      T(sl, t, { x, y, w, h: 0.42, fontSize: 19, bold: true, color: sl._toi ? t0.glow : col.accent2, valign: "middle" });
      return 0.5;
    }
    // Tách dòng: câu dẫn + các ý gạch đầu dòng.
    const tach = (md) => {
      const L = String(md || "").replace(/\r/g, "").split("\n").map((x) => x.trim()).filter(Boolean);
      const isB = (x) => /^[-•*]\s+/.test(x) && !/^\*\*[^*]+\*\*/.test(x);
      const items = L.filter(isB).map((x) => x.replace(/^[-•*]\s+/, ""));
      return { L, items, lead: L.filter((x) => !isB(x)) };
    };
    const PTB = 24; // cỡ chữ nội dung mong muốn
    // Các ý xếp hàng: mỗi ý một thẻ, chiều cao theo số dòng.
    function hangY(sl, items, x, y, w, h, o = {}) {
      const n = items.length;
      const gap = n > 5 ? 0.09 : 0.13;
      const free = h - gap * (n - 1);
      let pt = o.max || (n <= 2 ? 29 : n === 3 ? 26 : PTB);
      const need = (p) => items.map((t) => Math.max(0.56, lineH(linesAt(plain(t), w - 1.0, p), p) + 0.2));
      while (pt > 15 && need(pt).reduce((a, b) => a + b, 0) > free) pt--;
      const nd = need(pt);
      const sum = nd.reduce((a, b) => a + b, 0);
      const them = Math.max(0, Math.min((free - sum) / n, 0.42));
      let cy = y + (o.top ? 0 : Math.max(0, (free - sum - them * n) / 2) * 0.5);
      items.forEach((t, i) => {
        const hh = Math.min(nd[i] + them, free);
        const yy = cy;
        (o.bam ? tung : vao)(sl, i, o.bam ? "riseR" : () => veHang(sl, t, i, x, yy, w, hh, pt, o), o.bam ? () => veHang(sl, t, i, x, yy, w, hh, pt, o) : "riseR");
        cy += hh + gap;
      });
    }
    function veHang(sl, t, i, x, y, w, h, pt, o) {
      card(sl, x, y, w, h, { r: 0.16, shadow: 0.7, fill: o.fill });
      const d = 0.42;
      if (o.so) so(sl, i + 1, x + 0.16, y + h / 2 - d / 2, d);
      else dot(sl, o.icon || "chev", x + 0.16, y + h / 2 - d / 2, d);
      T(sl, runs(t), { x: x + 0.74, y, w: w - 0.92, h, fontSize: pt, valign: "middle", color: col.ink });
    }
    // Các ý ngắn xếp cột: thẻ đứng có số lớn.
    function cotY(sl, items, x, y, w, h) {
      const n = items.length;
      const gap = 0.28;
      const cw = (w - gap * (n - 1)) / n;
      const pt = Math.min(24, ...items.map((t) => fit(plain(t), cw - 0.5, h - 1.55, 24, 17, 0.55)));
      const hh = Math.min(h, Math.max(2.6, 1.5 + Math.max(...items.map((t) => lineH(linesAt(plain(t), cw - 0.5, pt), pt))) + 0.35));
      const yy = y + (h - hh) / 2;
      items.forEach((t, i) =>
        vao(sl, i, () => {
          const cx = x + i * (cw + gap);
          card(sl, cx, yy, cw, hh, { r: 0.24, shadow: 1.2 });
          so(sl, i + 1, cx + 0.28, yy + 0.28, 0.78);
          T(sl, runs(t), { x: cx + 0.25, y: yy + 1.25, w: cw - 0.5, h: hh - 1.45, fontSize: pt, color: col.ink, valign: "top", lineSpacingMultiple: 1.05 });
        })
      );
    }
    function drawText(sl, md, x, y, w, h, b) {
      const { L, items, lead } = tach(md);
      if (items.length >= 2) {
        let ty = 0;
        if (lead.length) {
          const lt = lead.join("\n");
          ty = Math.min(h * 0.4, lineH(linesAt(plain(lt), w, 22), 22) + 0.12);
          vao(sl, 0, () => T(sl, runs(lt), { x, y, w, h: ty, fontSize: fit(plain(lt), w, ty, 23, 17, 0.55), bold: true, color: sl._toi ? "FFFFFF" : col.ink, valign: "middle" }), "fade");
          ty += 0.12;
        }
        if (w > 9 && h - ty > 2.6 && items.length <= 4 && items.every((t) => plain(t).length <= 95)) cotY(sl, items, x, y + ty, w, h - ty);
        else hangY(sl, items, x, y + ty, w, h - ty, { so: /câu hỏi|nhiệm vụ|trả lời|yêu cầu/i.test(`${lead.join(" ")} ${(b && b.title) || ""}`) });
        return;
      }
      // Một đoạn ngắn: thẻ phát biểu lớn.
      const t = L.map((x) => x.replace(/^[-•*]\s+/, "")).join("\n");
      const pt = fit(plain(t), w - 0.9, h - 0.4, w > 9 ? 30 : 24, 16, 0.54);
      const hh = Math.min(h, Math.max(1.0, lineH(linesAt(plain(t), w - 0.9, pt), pt) + 0.6));
      const yy = y + (h - hh) / 2;
      vao(sl, 0, () => {
        card(sl, x, yy, w, hh, { r: 0.22 });
        T(sl, runs(t), { x: x + 0.4, y: yy, w: w - 0.8, h: hh, fontSize: pt, color: col.ink, valign: "middle", lineSpacingMultiple: 1.08 });
      });
    }
    // Khung màu có biểu tượng: câu hỏi, kết luận, tư liệu, ghi vở…
    function khung(sl, x, y, w, h, o) {
      card(sl, x, y, w, h, { r: 0.22, fill: o.fill, line: o.line, lw: o.lw, shadow: 1.1 });
      const d = 0.52;
      dot(sl, o.icon, x + 0.24, y + 0.22, d, o.dot);
      T(sl, o.title, { x: x + 0.9, y: y + 0.22, w: w - 1.1, h: d, fontSize: 15, bold: true, color: o.tc, valign: "middle", charSpacing: 2 });
      return 0.84;
    }
    const cut = (t, w, k = 0.14) => {
      t = plain(t).replace(/\s+/g, " ").trim();
      const m = Math.floor(w / k);
      return t.length > m ? t.slice(0, m - 1).replace(/\s+\S*$/, "") + "…" : t;
    };
    function drawBlock(sl, b, x, y, w, h) {
      const k = b.kind;
      if (k === "image") {
        const r = img(sl, b.src, x, y, w, h, { alt: b.alt || b.query || b.caption, name: sl._anh ? undefined : "!!anh" });
        sl._anh = 1;
        if (imgs[b.src]) capChip(sl, b.caption, r);
        return;
      }
      if (k === "gallery") {
        const ims = arr(b.images).slice(0, 4);
        const n = ims.length || 1;
        const g = 0.2;
        // Ghép ảnh kiểu tạp chí: 2 ảnh cạnh nhau; 3 ảnh: một lớn, hai nhỏ; 4 ảnh: hai hàng.
        const o3 = w > 7;
        const cells =
          n === 1 ? [[0, 0, 1, 1]] : n === 2 ? (w / h > 1.25 ? [[0, 0, 0.5, 1], [0.5, 0, 0.5, 1]] : [[0, 0, 1, 0.5], [0, 0.5, 1, 0.5]]) : n === 3 ? (o3 ? [[0, 0, 0.56, 1], [0.56, 0, 0.44, 0.5], [0.56, 0.5, 0.44, 0.5]] : [[0, 0, 1, 0.54], [0, 0.54, 0.5, 0.46], [0.5, 0.54, 0.5, 0.46]]) : w / h > 2.9 ? [0, 1, 2, 3].map((i) => [i / 4, 0, 0.25, 1]) : [[0, 0, 0.5, 0.5], [0.5, 0, 0.5, 0.5], [0, 0.5, 0.5, 0.5], [0.5, 0.5, 0.5, 0.5]];
        const ty = blockTitle(sl, b, x, y, w);
        const hh = h - ty;
        ims.forEach((im, i) =>
          vao(sl, i, () => {
            const [cx, cy, cw, ch] = cells[i];
            const X = x + cx * w + (cx > 0.01 ? g / 2 : 0), Y = y + ty + cy * hh + (cy > 0.01 ? g / 2 : 0);
            const WW = cw * w - (cx > 0.01 ? g / 2 : 0) - (cx + cw < 0.99 ? g / 2 : 0), HH = ch * hh - (cy > 0.01 ? g / 2 : 0) - (cy + ch < 0.99 ? g / 2 : 0);
            // Bốn ảnh ngang trong khung rộng: thu khung về gần tỉ lệ ảnh, dồn vào giữa để không cắt ảnh quá nhiều.
            const io = imgs[im.src];
            const Wm = n === 4 && io ? Math.min(WW, Math.max(HH, (HH * Math.max(io.w / io.h, 1.35)) / 0.72)) : WW;
            const Xm = cx > 0.01 && cx < 0.9 ? X : X + WW - Wm;
            const r = img(sl, im.src, n === 4 && w / h <= 2.9 ? Xm : X, Y, n === 4 && w / h <= 2.9 ? Wm : WW, HH, { alt: im.alt || im.query || im.caption });
            if (imgs[im.src]) capChip(sl, im.caption, r, { size: 13 });
          }, "grow")
        );
        return;
      }
      if (k === "map") {
        const pins = arr(b.pins);
        const legW = pins.length ? Math.min(3.6, w * 0.34) : 0;
        const r = img(sl, b.src, x, y, w - legW - (legW ? 0.25 : 0), h, { alt: b.query || "Bản đồ", cover: false, name: "!!anh" });
        if (imgs[b.src]) capChip(sl, b.caption, r);
        pins.forEach((p, i) => tung(sl, i, "pop", () => {
          const px = r.x + (r.w * (Number(p.x) || 0)) / 100 - 0.19, py = r.y + (r.h * (Number(p.y) || 0)) / 100 - 0.19;
          if (imgs[b.src]) T(sl, String(i + 1), { shape: S.ellipse, x: px, y: py, w: 0.38, h: 0.38, fill: { color: gNo() }, line: { color: "FFFFFF", width: 2 }, fontSize: 13, bold: true, color: "FFFFFF", align: "center", valign: "middle", margin: 0, shadow: shadow(0.5) });
          const rh = Math.min(0.72, (h - 0.1 * (pins.length - 1)) / pins.length), ry = y + i * (rh + 0.1);
          card(sl, x + w - legW, ry, legW, rh, { r: 0.14, shadow: 0.6 });
          so(sl, i + 1, x + w - legW + 0.12, ry + rh / 2 - 0.18, 0.36);
          T(sl, plain(p.label), { x: x + w - legW + 0.58, y: ry, w: legW - 0.68, h: rh, fontSize: fit(plain(p.label), legW - 0.68, rh, 18, 13), valign: "middle", bold: true });
        }));
        return;
      }
      if (k === "video") {
        const v = L360.videoSource ? L360.videoSource(b) : { url: b.src };
        const has2 = v.poster && imgs[v.poster];
        const vh = h, vw = Math.min(w, has2 && w > 7 ? (vh * 16) / 9 : w);
        const vx = x + (w - vw) / 2;
        if (has2) img(sl, v.poster, vx, y, vw, vh, { cover: true, alt: "video" });
        else card(sl, vx, y, vw, vh, { fill: gDeep(), line: "FFFFFF" });
        const d = Math.min(1.1, vh * 0.42);
        dot(sl, "play", vx + vw / 2 - d / 2, y + vh / 2 - d / 2 - (vh > 2 ? 0.15 : 0), d, gNo());
        const ct = cut(b.caption || v.title || "Xem video", vw - 0.8, 0.125);
        T(sl, [{ text: ct, options: { bold: true, hyperlink: v.page || v.url ? { url: v.page || v.url, tooltip: "Mở video" } : undefined } }], { shape: S.roundRect, rectRadius: 0.2, x: vx + 0.2, y: y + vh - 0.6, w: vw - 0.4, h: 0.44, fill: { color: t0.deep, transparency: 20 }, line: { type: "none" }, fontSize: 15, color: "FFFFFF", align: "center", valign: "middle", margin: 0 });
        return;
      }
      if (k === "timeline") {
        const it = arr(b.items).slice(0, 8);
        const ty = blockTitle(sl, b, x, y, w);
        const n = Math.max(1, it.length);
        const hh = h - ty, y1 = y + ty;
        const lab = (t) => plain(t.label || t.title || "");
        if (w < 7.5) {
          // Cột hẹp: trục dọc.
          const rh = hh / n;
          sl.addShape(S.roundRect, { x: x + 0.2, y: y1 + rh / 2, w: 0.06, h: Math.max(0.1, hh - rh), rectRadius: 0.03, fill: { color: G(t0.glow, col.accent, 90) }, line: { type: "none" } });
          const pt = Math.min(20, ...it.map((t) => fit(`${lab(t)}${t.desc ? "\n" + plain(t.desc) : ""}`, w - 2.35, rh - 0.12, 20, 13)));
          it.forEach((t, i) => tung(sl, i, "riseR", () => {
            const cy = y1 + i * rh;
            sl.addShape(S.ellipse, { x: x + 0.1, y: cy + rh / 2 - 0.13, w: 0.26, h: 0.26, fill: { color: "FFFFFF" }, line: { color: col.accent, width: 3.5 } });
            card(sl, x + 0.52, cy + 0.05, w - 0.52, rh - 0.1, { r: 0.14, shadow: 0.6 });
            const tm = plain(t.time || t.year || "");
            T(sl, tm, { x: x + 0.62, y: cy + 0.05, w: 1.5, h: rh - 0.1, fontSize: fit(tm, 1.5, rh - 0.1, 20, 12, 0.6), bold: true, color: col.accent2, valign: "middle", align: "center" });
            T(sl, [{ text: lab(t), options: { bold: true, breakLine: !!t.desc } }].concat(t.desc ? [{ text: plain(t.desc), options: { color: col.muted, fontSize: Math.max(13, pt - 2) } }] : []), { x: x + 2.15, y: cy + 0.05, w: w - 2.3, h: rh - 0.1, fontSize: pt, valign: "middle" });
          }));
          return;
        }
        // Trục ngang, thẻ so le trên – dưới: mỗi thẻ rộng gần hai nhịp nên chữ to.
        const ly = y1 + hh / 2;
        const cw = w / n;
        const kw = Math.min(n > 1 ? cw * 1.72 : w, 4.4);
        const kh = Math.min(2.05, hh / 2 - 0.42);
        const pt = Math.min(24, ...it.map((t) => fit(`${lab(t)}${t.desc ? "\n" + plain(t.desc) : ""}`, kw - 0.3, kh - 0.52, 24, 13, 0.55)));
        sl.addShape(S.roundRect, { x, y: ly - 0.04, w, h: 0.08, rectRadius: 0.04, fill: { color: G(t0.glow, col.accent, 0) }, line: { type: "none" } });
        it.forEach((t, i) => tung(sl, i, i % 2 ? "rise" : "fall", () => {
          const cx = x + (i + 0.5) * cw;
          const kx = Math.min(x + w - kw, Math.max(x, cx - kw / 2));
          const up = i % 2 === 0;
          const ky = up ? ly - 0.34 - kh : ly + 0.34;
          sl.addShape(S.rect, { x: cx - 0.015, y: up ? ly - 0.34 : ly + 0.1, w: 0.03, h: 0.26, fill: { color: col.accent }, line: { type: "none" } });
          sl.addShape(S.ellipse, { x: cx - 0.15, y: ly - 0.15, w: 0.3, h: 0.3, fill: { color: "FFFFFF" }, line: { color: col.accent, width: 4 } });
          card(sl, kx, ky, kw, kh, { r: 0.18 });
          const tm = plain(t.time || t.year || "");
          T(sl, tm, { x: kx + 0.15, y: ky + 0.08, w: kw - 0.3, h: 0.42, fontSize: fit(tm, kw - 0.3, 0.42, 21, 13, 0.6), bold: true, color: col.accent2, valign: "middle" });
          T(sl, [{ text: lab(t), options: { bold: true, breakLine: !!t.desc } }].concat(t.desc ? [{ text: plain(t.desc), options: { color: col.muted, fontSize: Math.max(13, pt - 2) } }] : []), { x: kx + 0.15, y: ky + 0.48, w: kw - 0.3, h: kh - 0.54, fontSize: pt, valign: "top" });
        }));
        return;
      }
      if (k === "mindmap") {
        const br = arr(b.branches).slice(0, 6);
        const cw = Math.min(2.9, w * 0.27);
        const chh = 1.15;
        const cx = x + w / 2, cy = y + h / 2;
        // Quy ước: nhánh 1 ở góc trên bên phải, đánh số theo chiều kim đồng hồ; mỗi nhánh một màu.
        const MMC = ["2F6FDB", "D97F06", "15915A", "D2453B", "0C8A8A", "8A5A2B"];
        br.forEach((bb, i) => (br[i] = Object.assign({}, bb, { _n: i + 1, _c: MMC[i % 6] })));
        const nr = Math.ceil(br.length / 2);
        const right = br.slice(0, nr), left = br.slice(nr).reverse();
        const bw = Math.min(4.3, (w - cw) / 2 - 0.55);
        const side = (list, isR) => {
          const bh = Math.min(1.95, (h - (list.length - 1) * 0.2) / Math.max(1, list.length));
          const tot = list.length * bh + (list.length - 1) * 0.2;
          (isR ? list.map((bb, i) => [bb, i]) : list.map((bb, i) => [bb, i]).reverse()).forEach(([bb, i]) => tung(sl, bb._n - 1, isR ? "riseR" : "riseL", () => {
            const bx = isR ? x + w - bw : x;
            const by = cy - tot / 2 + i * (bh + 0.2);
            const c = bb._c;
            // Nhánh cong mềm nối tâm với thẻ.
            const xa = isR ? cx + cw / 2 - 0.08 : bx + bw, xb = isR ? bx : cx - cw / 2 + 0.08;
            const yT = by + bh / 2, dw = xb - xa;
            const top = Math.min(yT, cy), dh = Math.max(0.02, Math.abs(yT - cy));
            const p1 = isR ? cy - top : yT - top, p2 = isR ? yT - top : cy - top;
            sl.addShape(S.custGeom, { x: xa, y: top, w: dw, h: dh, line: { color: c, width: 3.5 }, points: [{ x: 0, y: p1, moveTo: true }, { x: dw, y: p2, curve: { type: "cubic", x1: dw * 0.55, y1: p1, x2: dw * 0.45, y2: p2 } }] });
            card(sl, bx, by, bw, bh, { r: 0.18, line: c, lw: 1.75, shadow: 0.8 });
            const items = arr(bb.items).map((s) => plain(s));
            const lbT = `${bb.icon ? plain(bb.icon) + " " : ""}${plain(bb.label)}`;
            const lh = Math.min(0.62, bh * 0.4);
            so(sl, bb._n, bx + 0.14, by + 0.13, 0.4, c);
            T(sl, lbT, { x: bx + 0.62, y: by + 0.05, w: bw - 0.72, h: lh, fontSize: fit(lbT, bw - 0.72, lh, 20, 14, 0.57), bold: true, color: dark ? "FFFFFF" : c, valign: "middle" });
            if (items.length) {
              const it2 = items.join("\n");
              const f2 = fit(it2, bw - 0.55, bh - lh - 0.12, 18, 13);
              T(sl, items.map((s, j) => ({ text: s, options: { bullet: { indent: 13 }, breakLine: j < items.length - 1 } })), { x: bx + 0.2, y: by + lh + 0.04, w: bw - 0.32, h: bh - lh - 0.12, fontSize: f2, valign: "middle", color: col.ink });
            }
          }));
        };
        side(right, true);
        side(left, false);
        const ct = plain(b.center || b.title || "");
        T(sl, ct, { shape: S.roundRect, rectRadius: 0.5, x: cx - cw / 2, y: cy - chh / 2, w: cw, h: chh, fill: { color: gAcc() }, line: { color: "FFFFFF", width: 3 }, shadow: shadow(1.2), fontSize: fit(ct, cw - 0.3, chh, 22, 13, 0.57), bold: true, color: "FFFFFF", align: "center", valign: "middle", margin: 6 });
        return;
      }
      if (k === "compare") {
        const cols = arr(b.columns);
        const rows = arr(b.rows);
        const ty = blockTitle(sl, b, x, y, w);
        const nc = Math.max(1, cols.length), nr = rows.length;
        const c0 = nc > 2 ? Math.min(0.3, 0.24 + (Math.max(...rows.map((r) => plain(r[0]).length), 4) > 22 ? 0.05 : 0)) : 0.36;
        const ws = nc === 1 ? [w] : [w * c0].concat(Array(nc - 1).fill((w * (1 - c0)) / (nc - 1)));
        const hh = h - ty;
        const headH = 0.6;
        const gx = 0.1, gy = 0.09;
        const need = (pt) => rows.map((r) => Math.max(0.5, ...r.map((c, i) => lineH(linesAt(plain(c), ws[i] - gx - 0.24, pt), pt) + 0.14)));
        let pt = 25;
        while (pt > 13 && need(pt).reduce((a, q) => a + q + gy, headH) > hh) pt--;
        const nd = need(pt);
        const sum = nd.reduce((a, q) => a + q + gy, headH);
        const add = nr ? Math.max(0, Math.min(0.55, (hh - sum) / nr)) : 0;
        const over = sum > hh ? (hh - headH - gy * nr) / nd.reduce((a, q) => a + q, 0) : 1;
        const xs = ws.map((_, i) => x + ws.slice(0, i).reduce((a, q) => a + q, 0));
        cols.forEach((c, i) => {
          const t = plain(c);
          T(sl, t, { shape: S.roundRect, rectRadius: 0.14, x: xs[i], y: y + ty, w: ws[i] - gx, h: headH, fill: { color: i === 0 && nc > 2 ? gDeep() : gAcc() }, line: { type: "none" }, fontSize: fit(t, ws[i] - gx - 0.1, headH, 20, 13, 0.57), bold: true, color: "FFFFFF", align: "center", valign: "middle", margin: 3, shadow: shadow(0.5) });
        });
        let cy = y + ty + headH + gy;
        rows.forEach((r, ri) => {
          const rh = nd[ri] * over + add;
          const yy = cy;
          tung(sl, ri, "rise", () =>
            Array.from({ length: nc }, (_, ci) => ci).forEach((ci) => {
              card(sl, xs[ci], yy, ws[ci] - gx, rh, { r: 0.12, shadow: 0.45, fill: ci === 0 && nc > 1 ? (dark ? col.soft : col.pale) : undefined });
              T(sl, runs(String(r[ci] || "").replace(/;\s+/g, ";\n")).length && plain(r[ci]).length < 1 ? "" : runs(r[ci] || ""), { x: xs[ci] + 0.1, y: yy, w: ws[ci] - gx - 0.2, h: rh, fontSize: pt, bold: ci === 0, color: ci === 0 ? col.accent2 : col.ink, valign: "middle", align: ci === 0 ? "left" : "left" });
            })
          );
          cy += rh + gy;
        });
        return;
      }
      if (k === "flow") {
        const st = arr(b.steps).slice(0, 8).map((s) => (typeof s === "string" ? { label: s } : s));
        const ty = blockTitle(sl, b, x, y, w);
        const n = Math.max(1, st.length);
        const hh = h - ty;
        const doc = w < 7.5 || (n > 5 && w < 9);
        if (doc) {
          const rh = Math.min(1.35, hh / n), y1 = y + ty + (hh - rh * n) / 2;
          const pt = Math.min(20, ...st.map((s) => fit(plain(s.label) + (s.desc ? "\n" + plain(s.desc) : ""), w - 1.0, rh - 0.16, 20, 13)));
          st.forEach((s, i) => tung(sl, i, "riseR", () => {
            const cy = y1 + i * rh;
            if (i) sl.addShape(S.rect, { x: x + 0.36, y: cy - 0.1, w: 0.05, h: 0.2, fill: { color: col.accent }, line: { type: "none" } });
            card(sl, x, cy + 0.06, w, rh - 0.12, { r: 0.16, shadow: 0.7 });
            so(sl, i + 1, x + 0.14, cy + rh / 2 - 0.24, 0.48);
            T(sl, [{ text: plain(s.label), options: { bold: true, breakLine: !!s.desc } }].concat(s.desc ? [{ text: plain(s.desc), options: { color: col.muted, fontSize: Math.max(13, pt - 2) } }] : []), { x: x + 0.76, y: cy + 0.06, w: w - 0.9, h: rh - 0.12, fontSize: pt, valign: "middle" });
          }));
          return;
        }
        const per = n > 5 ? Math.ceil(n / 2) : n, nrow = n > 5 ? 2 : 1;
        const gap = 0.5;
        const bw = (w - gap * (per - 1)) / per;
        const mh = (hh - (nrow - 1) * 0.35) / nrow;
        const txt = (s) => plain(s.label) + (s.desc ? "\n" + plain(s.desc) : "");
        const pt = Math.min(26, ...st.map((s) => fit(txt(s), bw - 0.35, Math.min(mh, 3.3) - 0.95, 26, 13)));
        const bh = Math.min(mh, Math.max(1.7, 0.95 + Math.max(...st.map((s) => lineH(linesAt(txt(s), bw - 0.35, pt), pt))) + 0.25));
        const y1 = y + ty + (hh - nrow * bh - (nrow - 1) * 0.35) / 2;
        st.forEach((s, i) => tung(sl, i, "riseR", () => {
          const bx = x + (i % per) * (bw + gap), by = y1 + Math.floor(i / per) * (bh + 0.35);
          if (i % per) ic(sl, "arrow", bx - gap / 2 - 0.17, by + bh / 2 - 0.17, 0.34, sl._toi ? "w" : "a");
          card(sl, bx, by, bw, bh, { r: 0.2 });
          so(sl, i + 1, bx + 0.18, by + 0.18, 0.56);
          T(sl, [{ text: plain(s.label), options: { bold: true, breakLine: !!s.desc } }].concat(s.desc ? [{ text: plain(s.desc), options: { color: col.muted, fontSize: Math.max(13, pt - 2) } }] : []), { x: bx + 0.17, y: by + 0.84, w: bw - 0.34, h: bh - 0.95, fontSize: pt, valign: "top" });
        }));
        return;
      }
      if (k === "cycle") {
        const st = arr(b.items).slice(0, 6).map((s) => (typeof s === "string" ? { label: s } : s));
        const ty = blockTitle(sl, b, x, y, w);
        const n = Math.max(1, st.length);
        const cx = x + w / 2, cy = y + ty + (h - ty) / 2;
        const nw = Math.min(3.7, w * 0.31), nh = 1.05;
        const Rx = Math.min(w / 2 - nw / 2, 3.9), Ry = (h - ty) / 2 - nh / 2;
        sl.addShape(S.ellipse, { x: cx - Rx, y: cy - Ry, w: 2 * Rx, h: 2 * Ry, fill: { color: "FFFFFF", transparency: 55 }, line: { color: col.accent, width: 3, dashType: "dash" } });
        if (b.center) T(sl, plain(b.center), { shape: S.ellipse, x: cx - 1.15, y: cy - 0.68, w: 2.3, h: 1.36, fill: { color: gAcc() }, line: { color: "FFFFFF", width: 2.5 }, shadow: shadow(), fontSize: fit(plain(b.center), 1.9, 1.0, 20, 13, 0.57), bold: true, align: "center", valign: "middle", color: "FFFFFF", margin: 2 });
        st.forEach((s, i) => tung(sl, i, "grow", () => {
          const a = -Math.PI / 2 + (2 * Math.PI * i) / n;
          const nx = cx + Rx * Math.cos(a) - nw / 2, ny = cy + Ry * Math.sin(a) - nh / 2;
          card(sl, nx, ny, nw, nh, { r: 0.2, line: col.accent, lw: 1.5 });
          so(sl, i + 1, nx + 0.12, ny + nh / 2 - 0.21, 0.42);
          T(sl, plain(s.label), { x: nx + 0.6, y: ny, w: nw - 0.7, h: nh, fontSize: fit(plain(s.label), nw - 0.7, nh, 23, 13, 0.56), bold: true, valign: "middle" });
        }));
        return;
      }
      if (k === "venn") {
        const ty = blockTitle(sl, b, x, y, w);
        const hh = h - ty, cy = y + ty;
        const cw = Math.min(w * 0.6, hh * 1.75);
        const lx = x + w / 2 - cw * 0.84, rx = x + w / 2 - cw * 0.16;
        sl.addShape(S.ellipse, { x: lx, y: cy, w: cw, h: hh, fill: { color: col.accent, transparency: 80 }, line: { color: col.accent, width: 2.5 } });
        const L = [plain(b.left || "A")].concat(arr(b.leftItems).map(plain));
        const Rr = [plain(b.right || "B")].concat(arr(b.rightItems).map(plain));
        const M = [plain(b.bothLabel || "Giống nhau")].concat(arr(b.both).map(plain));
        const tw = cw * 0.5;
        const fs = Math.min(...[L, Rr, M].map((q) => fit(q.join("\n"), tw, hh * 0.74, 19, 13)));
        const ve = (lines, bx, color, ww) => T(sl, lines.map((t, i) => ({ text: t, options: { bold: i === 0, fontSize: i === 0 ? fs + 1 : fs, color: i === 0 ? color : col.ink, breakLine: i < lines.length - 1, paraSpaceAfter: 4 } })), { x: bx, y: cy + hh * 0.12, w: ww || tw, h: hh * 0.76, valign: "middle", align: "center" });
        ve(L, lx + cw * 0.08, col.accent2);
        anim(sl, sl._sub ? click(sl) : 0, "fade", () => (sl.addShape(S.ellipse, { x: rx, y: cy, w: cw, h: hh, fill: { color: "D97F06", transparency: 80 }, line: { color: "D97F06", width: 2.5 } }), ve(Rr, rx + cw - tw - cw * 0.08, "A85D00")));
        anim(sl, sl._sub ? click(sl) : 0, "grow", () => ve(M, x + w / 2 - cw * 0.15, col.ok, cw * 0.3));
        return;
      }
      if (k === "pyramid") {
        const it = arr(b.items).slice(0, 6).map((t) => (typeof t === "string" ? { label: t } : t));
        const ty = blockTitle(sl, b, x, y, w);
        const n = Math.max(1, it.length);
        const hasD = it.some((t) => t.desc);
        const pyW = hasD ? Math.min(w * 0.5, 6.2) : Math.min(w, 8.5);
        const gap = 0.09;
        const lh = Math.min(1.1, (h - ty - (n - 1) * gap) / n);
        const top = y + ty + (h - ty - (n * lh + (n - 1) * gap)) / 2;
        const px0 = hasD ? x : x + (w - pyW) / 2;
        const f = (i) => 0.4 + (0.6 * (i + 1)) / n;
        const fsL = Math.min(...it.map((t, i) => fit(plain(t.label), pyW * f(i) * 0.7, lh - 0.04, 26, 13, 0.57)));
        const dW = w - pyW - 0.45;
        const fsD = hasD ? Math.min(...it.map((t) => fit(plain(t.desc || ""), dW - 0.3, lh, 24, 13))) : 0;
        it.forEach((t, i) => tung(sl, i, "rise", () => {
          const pw = pyW * f(i), px = px0 + (pyW - pw) / 2, py = top + i * (lh + gap);
          sl.addShape(S.trapezoid, { x: px, y: py, w: pw, h: lh, fill: { color: G(Mau.mix(t0.glow, t0.accOn, i / Math.max(1, n - 1)), Mau.mix(t0.accOn, t0.acc2, i / Math.max(1, n - 1)), 90) }, line: { type: "none" }, shadow: shadow(0.5) });
          T(sl, plain(t.label), { x: px + pw * 0.15, y: py, w: pw * 0.7, h: lh, fontSize: fsL, bold: true, color: i === 0 && n > 2 && Mau.contrast(t0.glow, "FFFFFF") < 2.4 ? t0.deep : "FFFFFF", align: "center", valign: "middle", margin: 0 });
          if (t.desc) {
            card(sl, x + pyW + 0.45, py + 0.04, dW, lh - 0.08, { r: 0.14, shadow: 0.5 });
            T(sl, plain(t.desc), { x: x + pyW + 0.6, y: py, w: dW - 0.3, h: lh, fontSize: fsD, color: col.ink, valign: "middle" });
          }
        }));
        return;
      }
      if (k === "stats") {
        const it = arr(b.items).slice(0, 4);
        const ty = blockTitle(sl, b, x, y, w);
        const n = Math.max(1, it.length);
        const g = 0.25;
        const two = w < 7 && n > 2;
        const nc = two ? (n === 3 ? 1 : 2) : n, nr = Math.ceil(n / nc);
        const cw = (w - (nc - 1) * g) / nc, ch = Math.min(2.7, (h - ty - (nr - 1) * g) / nr);
        const y1 = y + ty + (h - ty - nr * ch - (nr - 1) * g) / 2;
        const fv = Math.min(...it.map((s) => fit(plain(s.value), cw - 0.3, ch * 0.5, 54, 20, 0.62)));
        const fl = Math.min(...it.map((s) => fit(plain(s.label), cw - 0.4, ch * 0.42, 19, 13)));
        it.forEach((s, i) => vao(sl, i, () => {
          const sx = x + (i % nc) * (cw + g), sy = y1 + Math.floor(i / nc) * (ch + g);
          card(sl, sx, sy, cw, ch, { r: 0.22, shadow: 1.1 });
          T(sl, plain(s.value), { x: sx + 0.15, y: sy + ch * 0.08, w: cw - 0.3, h: ch * 0.5, fontSize: fv, bold: true, color: col.accent2, align: "center", valign: "middle" });
          T(sl, plain(s.label), { x: sx + 0.2, y: sy + ch * 0.56, w: cw - 0.4, h: ch * 0.4, fontSize: fl, align: "center", color: col.ink, valign: "top" });
        }, "grow"));
        return;
      }
      if (k === "keyterms" || k === "vocab") {
        const it = arr(b.items);
        const vo = k === "vocab";
        const ty = b.title ? blockTitle(sl, b, x, y, w) : 0;
        const n = it.length;
        const nc = w < 7 ? 1 : n <= 3 && !vo ? 1 : vo && n > 4 ? 3 : 2;
        const nr = Math.ceil(n / nc);
        const g = 0.18;
        const cw = (w - (nc - 1) * g) / nc, ch = Math.min(vo ? 2.3 : 1.9, (h - ty - (nr - 1) * g) / Math.max(1, nr));
        const y1 = y + ty + Math.max(0, h - ty - nr * ch - (nr - 1) * g) / 2;
        const body = (t) => (vo ? `${plain(t.mean || t.def)}${t.ex ? "\n" + plain(t.ex) : ""}` : plain(t.def));
        const wide = nc === 1 && w > 9 && !vo;
        const tw = wide ? 3.2 : 0;
        const ptD = Math.min(23, ...it.map((t) => fit(body(t), cw - (wide ? tw + 0.6 : 0.5), wide ? ch - 0.1 : ch - 0.62, 23, 13)));
        it.forEach((t, i) => (vo ? vao : (s2, j, f2) => tung(s2, j, "rise", f2))(sl, i, () => {
          const cx = x + (i % nc) * (cw + g), cy = y1 + Math.floor(i / nc) * (ch + g);
          card(sl, cx, cy, cw, ch, { r: 0.18, shadow: 0.8 });
          const term = plain(t.term || t.word);
          if (wide) {
            T(sl, term, { shape: S.roundRect, rectRadius: 0.16, x: cx + 0.1, y: cy + 0.1, w: tw, h: ch - 0.2, fill: { color: gAcc() }, line: { type: "none" }, fontSize: fit(term, tw - 0.2, ch - 0.2, 22, 14, 0.57), bold: true, color: "FFFFFF", align: "center", valign: "middle", margin: 4 });
            T(sl, runs(t.def || ""), { x: cx + tw + 0.3, y: cy, w: cw - tw - 0.5, h: ch, fontSize: ptD, valign: "middle" });
            return;
          }
          const head = [{ text: term, options: { bold: true, color: col.accent2, fontSize: fit(term + (vo ? (t.ipa || "") + (t.pos || "") : ""), cw - 0.45, 0.5, 26, 14, 0.5) } }];
          if (vo && t.ipa) head.push({ text: "  " + plain(t.ipa), options: { fontSize: 14, color: col.muted } });
          if (vo && t.pos) head.push({ text: `  (${plain(t.pos)})`, options: { fontSize: 14, italic: true, color: col.muted } });
          T(sl, head, { x: cx + 0.22, y: cy + 0.08, w: cw - 0.4, h: 0.5, valign: "middle" });
          T(sl, vo ? [{ text: plain(t.mean || t.def), options: { breakLine: !!t.ex } }].concat(t.ex ? [{ text: plain(t.ex), options: { italic: true, color: col.muted, fontSize: Math.max(13, ptD - 3) } }] : []) : runs(t.def || ""), { x: cx + 0.22, y: cy + 0.56, w: cw - 0.4, h: ch - 0.62, fontSize: ptD, valign: "top" });
        }));
        return;
      }
      if (k === "quote" || k === "passage") {
        const dai = k === "passage";
        const txt = plain(b.text);
        const src = plain(b.source || "");
        const pt = fit(txt, w - 1.0, h - (src ? 1.3 : 0.95), dai ? 26 : 34, 15, 0.52);
        const hh = Math.min(h, Math.max(1.9, lineH(linesAt(txt, w - 1.0, pt), pt) * 1.06 + (src ? 1.35 : 1.0)));
        const yy = y + (h - hh) / 2;
        card(sl, x, yy, w, hh, { r: 0.24, shadow: 1.2 });
        if (dai) khungTieuDe(sl, x, yy, w, b.title || "Thông tin", "book");
        else T(sl, "“", { x: x + 0.14, y: yy - 0.12, w: 1.3, h: 1.3, fontSize: 96, bold: true, fontFace: "Georgia", color: col.accent, transparency: 55, margin: 0 });
        if (!dai && b.title) T(sl, cut(b.title, w - 1.6), { x: x + 1.2, y: yy + 0.16, w: w - 1.5, h: 0.4, fontSize: 15, bold: true, color: col.accent2, valign: "middle", charSpacing: 1 });
        T(sl, dai ? runs(b.text) : txt, { x: x + 0.5, y: yy + (dai ? 0.82 : 0.72), w: w - 1.0, h: hh - (src ? 1.25 : 0.95), fontSize: pt, italic: !dai, fontFace: SERIF, color: col.ink, valign: "middle", lineSpacingMultiple: 1.06 });
        if (src) T(sl, "— " + src, { x: x + 0.5, y: yy + hh - 0.52, w: w - 1.0, h: 0.38, fontSize: fit(src, w - 1.0, 0.38, 15, 11), color: col.muted, align: "right", valign: "middle" });
        return;
      }
      if (k === "question" || k === "conclusion" || k === "note") {
        const cf =
          k === "question"
            ? { fill: sl._toi ? "FFFFFF" : gDeep(), line: "FFFFFF", icon: "cauHoi", dot: gAcc(), title: plain(b.title || "Câu hỏi"), tc: sl._toi ? t0.acc2 : t0.glow, tx: sl._toi ? Mau.mix(t0.deep, "000000", 0.2) : "FFFFFF", max: 30 }
            : k === "conclusion"
            ? { fill: gAcc(), line: "FFFFFF", icon: "ketLuan", dot: G(t0.deep2, t0.deep, 45), title: plain(b.title || "Kết luận"), tc: "FFFFFF", tx: "FFFFFF", max: 27 }
            : { fill: dark ? "2E2A16" : "FFFDF5", line: "E9B949", lw: 2, icon: "ghiBai", dot: gGold(), title: plain(b.title || "Ghi vào vở"), tc: dark ? "FFD97A" : "8A5A00", tx: dark ? "FFF4D6" : "33270A", max: 30 };
        const txt = String(b.text || "");
        const tpt = plain(txt);
        const min = k === "note" ? 18 : 15;
        const dam = k === "question" ? 0.9 : 1; // chữ đậm chiếm chỗ hơn
        const pt = fit(tpt, (w - 0.75) * dam, h - 1.15, cf.max, min, 0.53);
        const hh = Math.min(h, Math.max(1.75, lineH(linesAt(tpt, (w - 0.75) * dam, pt), pt) * (k === "note" ? 1.18 : 1.05) + 1.28));
        const yy = y + (h - hh) / 2;
        const ty = khung(sl, x, yy, w, hh, Object.assign({}, cf, { title: cut(cf.title, w - 1.3, 0.165).toUpperCase() }));
        T(sl, runs(txt, { color: cf.tx }), { x: x + 0.32, y: yy + ty, w: w - 0.64, h: hh - ty - 0.18, fontSize: pt, bold: k === "question" && tpt.length < 160, color: cf.tx, valign: "middle", paraSpaceAfter: k === "note" ? 8 : 4, lineSpacingMultiple: k === "note" ? 1.08 : 1.04 });
        return;
      }
      /* --- khối đặc thù môn --- */
      if (k === "formula") {
        const tx = arr(b.tex || b.text).map((t) => String(t).replace(/^\$+|\$+$/g, ""));
        const its = arr(b.items);
        const ty = blockTitle(sl, b, x, y, w);
        const legH = its.length ? Math.min(1.7, 0.62 * Math.ceil(its.length / (w > 8 ? 3 : 1)) + 0.1) : 0;
        const nh = b.note ? 0.55 : 0;
        const hh = h - ty - legH - nh;
        const each = Math.min((hh - 0.2) / tx.length, tx.length > 1 ? 1.75 : 2.3);
        const pt = Math.min(56, ...tx.map((t) => { const p = L360.Math.text(t); return Math.min(/\\d?frac|\\sum|\\int|cases|matrix/.test(t) ? (each * 72) / 2.35 : (each * 72) / 1.5, ((w - 0.8) * 72) / (Math.max(4, p.length) * 0.56)); }));
        const ch = Math.min(hh, each * tx.length + 0.2);
        const yy = y + ty + Math.max(0, hh - ch) * 0.42;
        const y2 = yy + ch; // chú giải kí hiệu và ghi chú nằm ngay dưới thẻ công thức
        card(sl, x, yy, w, ch, { r: 0.26, shadow: 1.3 });
        tx.forEach((t, i) => tung(sl, i, "grow", () => T(sl, `$${t}$`, { x: x + 0.2, y: yy + 0.1 + i * ((ch - 0.2) / tx.length), w: w - 0.4, h: (ch - 0.2) / tx.length, fontSize: Math.max(16, Math.round(pt)), color: col.accent2, align: "center", valign: "middle" })));
        const nc = w > 8 ? Math.min(3, its.length) : 1;
        its.forEach((q, i) => vao(sl, i, () => {
          const g = 0.15, cw = (w - (nc - 1) * g) / nc, cx = x + (i % nc) * (cw + g), cy = y2 + 0.18 + Math.floor(i / nc) * 0.62;
          const kk = String(q.k || q.term || q.label || ""), vv = plain(q.v || q.def || q.desc || "");
          box(sl, cx, cy, cw, 0.54, { fill: col.soft, r: 0.27 });
          T(sl, [{ text: kk, options: { bold: true, color: col.accent2 } }, { text: ":  " + vv }], { x: cx + 0.15, y: cy, w: cw - 0.3, h: 0.54, fontSize: fit(`${kk}: ${vv}`, cw - 0.3, 0.54, 20, 12), valign: "middle", align: "center" });
        }));
        if (b.note) T(sl, runs(b.note), { x, y: y2 + legH + 0.12, w, h: nh, fontSize: fit(plain(b.note), w, nh, 21, 13), italic: true, color: sl._toi ? "FFFFFF" : col.muted, align: "center", valign: "middle" });
        return;
      }
      if (k === "steps") {
        const its = arr(b.items).map((q) => (typeof q === "string" ? q : q.text || q.label || ""));
        const ty = blockTitle(sl, b, x, y, w);
        let cy = y + ty;
        let hh = h - ty;
        const kqH = b.kq ? Math.max(0.62, lineH(linesAt(plain(b.kq), w - 2.0, 21), 21) + 0.22) : 0;
        if (b.de) {
          const dt = plain(b.de);
          const dh = Math.min(hh * 0.34, Math.max(0.72, lineH(linesAt(dt, w - 1.9, 20), 20) + 0.24));
          card(sl, x, cy, w, dh, { fill: gDeep(), r: 0.18 });
          T(sl, "ĐỀ BÀI", { shape: S.roundRect, rectRadius: 0.17, x: x + 0.2, y: cy + dh / 2 - 0.18, w: 1.12, h: 0.36, fill: { color: gAcc() }, line: { type: "none" }, fontSize: 12, bold: true, color: "FFFFFF", align: "center", valign: "middle", margin: 0 });
          T(sl, runs(b.de, { color: "FFFFFF" }), { x: x + 1.5, y: cy, w: w - 1.7, h: dh, fontSize: fit(dt, w - 1.7, dh, 22, 14, 0.54), bold: true, color: "FFFFFF", valign: "middle" });
          cy += dh + 0.15;
          hh -= dh + 0.15;
        }
        const sub0 = sl._sub;
        if (b.de) sl._sub = false;
        const goi = () => hangY(sl, its, x, cy, w, hh - (kqH ? kqH + 0.15 : 0), { so: true, bam: true, top: true });
        sl._sub = sub0;
        // Có đề bài: bước 1 cũng chờ bấm (học sinh tự nghĩ trước).
        if (b.de && sub0) anim(sl, click(sl), "riseR", goi);
        else goi();
        if (b.kq) anim(sl, sub0 ? click(sl) : 0, "growOk", () => {
          const ky = y + h - kqH;
          card(sl, x, ky, w, kqH, { fill: gOk(), r: 0.18 });
          dot(sl, "check", x + 0.18, ky + kqH / 2 - 0.22, 0.44, G("FFFFFF", "E3F6EC", 45));
          ic(sl, "check", x + 0.28, ky + kqH / 2 - 0.12, 0.24, "a");
          T(sl, runs(b.kq, { color: "FFFFFF" }), { x: x + 0.8, y: ky, w: w - 1.0, h: kqH, fontSize: fit(plain(b.kq), w - 1.0, kqH, 23, 14, 0.56), bold: true, color: "FFFFFF", valign: "middle" });
        });
        return;
      }
      if (k === "chart") {
        const c = L360.blocks.CHART(b);
        const src = c.source ? 0.34 : 0;
        card(sl, x, y, w, h, { r: 0.24, shadow: 1.2 });
        const ty = c.title || c.unit ? 0.62 : 0.15;
        if (ty > 0.2) T(sl, [{ text: c.title || "Biểu đồ", options: { bold: true, color: col.accent2 } }].concat(c.unit ? [{ text: `   (${c.unit})`, options: { color: col.muted, fontSize: 14 } }] : []), { x: x + 0.3, y: y + 0.1, w: w - 0.6, h: 0.5, fontSize: fit(c.title + c.unit, w - 0.8, 0.5, 20, 13, 0.57), valign: "middle" });
        if (c.labels.length && c.series.length) {
          const COLS = [col.accent, "D97F06", "15915A", "D2453B", "0C8A8A", "8A5A2B"];
          const data = c.series.map((s2) => ({ name: s2.name || c.title || "Số liệu", labels: c.labels, values: s2.values }));
          const nhieu = c.series.length > 1;
          const chung = { x: x + 0.2, y: y + ty, w: w - 0.4, h: h - ty - src - 0.12, catAxisLabelFontSize: c.labels.length > 8 ? 12 : 15, valAxisLabelFontSize: 13, catAxisLabelColor: dark ? "D9E4F5" : "33415A", valAxisLabelColor: dark ? "B4C3D9" : "66728A", catAxisLabelFontFace: FONT, valAxisLabelFontFace: FONT, valGridLine: { color: dark ? "3A4A66" : "E3E8F1", size: 0.75 }, catGridLine: { style: "none" }, showLegend: nhieu || c.type === "pie", legendPos: c.type === "pie" ? "r" : "b", legendFontSize: 15, legendFontFace: FONT, legendColor: dark ? "D9E4F5" : "33415A", dataLabelFontSize: 14, dataLabelFontBold: true, dataLabelFontFace: FONT, dataLabelColor: dark ? "FFFFFF" : "1F2A3D", dataLabelFormatCode: c.series.some((s2) => s2.values.some((v) => v % 1)) ? "#,##0.##" : "#,##0" };
          if (c.type === "pie") sl.addChart(pptx.ChartType.doughnut, data, Object.assign(chung, { holeSize: 52, chartColors: COLS.slice(0, Math.max(c.labels.length, 1)), showPercent: true, showValue: false, dataLabelFormatCode: "0%", dataLabelFontSize: 17, dataLabelColor: "FFFFFF", dataBorder: { pt: 2, color: "FFFFFF" } }));
          else if (c.type === "line") sl.addChart(pptx.ChartType.line, data, Object.assign(chung, { chartColors: COLS.slice(0, c.series.length), lineSize: 3.5, lineDataSymbolSize: 10, showValue: !nhieu && c.labels.length < 10, dataLabelPosition: "t" }));
          else sl.addChart(pptx.ChartType.bar, data, Object.assign(chung, { barDir: "col", barGapWidthPct: 55, ...(c.series.every((s2) => s2.values.every((v) => v >= 0)) ? { valAxisMinVal: 0 } : {}), chartColors: COLS.slice(0, c.series.length), showValue: c.labels.length * c.series.length <= 16, dataLabelPosition: "outEnd" }));
        }
        if (src) T(sl, "Nguồn: " + c.source, { x: x + 0.3, y: y + h - 0.4, w: w - 0.6, h: 0.3, fontSize: 12, italic: true, color: col.muted, align: "right" });
        return;
      }
      if (k === "experiment") {
        const ty = blockTitle(sl, b, x, y, w, "Thí nghiệm");
        const S1 = arr(b.steps).map((q) => (typeof q === "string" ? q : q.text || q.label || ""));
        const TL = arr(b.tools).map((q) => (typeof q === "string" ? q : q.text || q.label || ""));
        const hh = h - ty, y1 = y + ty;
        const hep = w < 8;
        const lw = hep ? w : w * 0.36;
        const sH = b.safety ? 1.15 : 0;
        const oH = b.observe ? 1.15 : 0;
        const tH = hep ? Math.min(1.3, hh * 0.28) : hh - (sH ? sH + 0.15 : 0);
        const kt = (ttl, icn, xx, yy, ww, h2, fill, tc) => (card(sl, xx, yy, ww, h2, { r: 0.18, fill }), dot(sl, icn, xx + 0.16, yy + 0.14, 0.42, tc === "FFFFFF" ? G(t0.glow, t0.accOn, 45) : undefined), T(sl, ttl, { x: xx + 0.68, y: yy + 0.14, w: ww - 0.8, h: 0.42, fontSize: 16, bold: true, color: tc || col.accent2, valign: "middle" }));
        kt("Dụng cụ, hoá chất", "layers", x, y1, lw, tH);
        const tt = TL.join("\n");
        T(sl, TL.map((q, i) => ({ text: plain(q), options: { bullet: { indent: 14 }, breakLine: i < TL.length - 1 } })), { x: x + 0.25, y: y1 + 0.62, w: lw - 0.4, h: tH - 0.72, fontSize: fit(plain(tt), lw - 0.65, tH - 0.72, 19, 13), valign: "top" });
        const rx = hep ? x : x + lw + 0.2, rw = hep ? w : w - lw - 0.2, ry = hep ? y1 + tH + 0.15 : y1;
        const rh = (hep ? hh - tH - 0.15 - (sH ? sH + 0.12 : 0) : hh) - (oH ? oH + 0.12 : 0);
        hangY(sl, S1, rx, ry, rw, rh, { so: true, bam: true, top: true });
        if (oH) anim(sl, sl._sub ? click(sl) : 0, "rise", () => {
          const oy = ry + rh + 0.12;
          card(sl, rx, oy, rw, oH, { fill: gDeep(), r: 0.18 });
          dot(sl, "eye", rx + 0.18, oy + oH / 2 - 0.25, 0.5);
          T(sl, runs(b.observe, { color: "FFFFFF" }), { x: rx + 0.85, y: oy, w: rw - 1.05, h: oH, fontSize: fit(plain(b.observe), rw - 1.05, oH, 20, 14, 0.54), bold: true, color: "FFFFFF", valign: "middle" });
        });
        if (sH) {
          const sy = hep ? y1 + hh - sH : y1 + tH + 0.15;
          card(sl, x, sy, lw, sH, { fill: gNo(), r: 0.18 });
          T(sl, [{ text: "An toàn: ", options: { bold: true, color: "FFFFFF" } }, { text: plain(b.safety), options: { color: "FFFFFF" } }], { x: x + 0.2, y: sy, w: lw - 0.4, h: sH, fontSize: fit("An toàn: " + plain(b.safety), lw - 0.4, sH, 18, 12), valign: "middle" });
        }
        return;
      }
      if (k === "code") {
        const lines = String(b.text || "").replace(/\r/g, "").replace(/\n+$/, "").split("\n").slice(0, 22);
        const ty = blockTitle(sl, b, x, y, w);
        const outT = String(b.out || "").trim();
        const oh = outT ? Math.min((h - ty) * 0.36, 0.62 + outT.split("\n").length * 0.3) : 0;
        const hh = h - ty - (oh ? oh + 0.15 : 0);
        const mx = Math.max(...lines.map((l) => l.length), 10);
        const pt = Math.max(12, Math.min(25, Math.floor(((w - 1.1) * 72) / (mx * 0.602)), Math.floor(((hh - 0.75) * 72) / (lines.length * 1.24))));
        card(sl, x, y + ty, w, hh, { fill: G("16233B", "0B1424", 60), r: 0.2, line: "33507A" });
        ["FF5F57", "FEBC2E", "28C840"].forEach((c, i) => sl.addShape(S.ellipse, { x: x + 0.25 + i * 0.24, y: y + ty + 0.18, w: 0.15, h: 0.15, fill: { color: c }, line: { type: "none" } }));
        T(sl, plain(b.lang || "Python"), { x: x + w - 2.3, y: y + ty + 0.08, w: 2.1, h: 0.34, fontSize: 12, color: "8FB0E0", align: "right", valign: "middle" });
        sl.addText(lines.map((l, i) => ({ text: String(i + 1), options: { breakLine: i < lines.length - 1 } })), { x: x + 0.12, y: y + ty + 0.5, w: 0.6, h: hh - 0.6, fontSize: pt, fontFace: "Courier New", color: "5F7DAA", align: "right", valign: "top", margin: 0, isTextBox: true });
        sl.addText(lines.map((l, i) => ({ text: l.replace(/ /g, "\u00A0") || "\u00A0", options: { breakLine: i < lines.length - 1, color: /^\s*#/.test(l) ? "7FA98A" : /^\s*(def|for|while|if|elif|else|return|import|from|class|print|int|#include)\b/.test(l) ? "FFD479" : "EAF2FF" } })), { x: x + 0.88, y: y + ty + 0.5, w: w - 1.0, h: hh - 0.6, fontSize: pt, bold: true, fontFace: "Courier New", valign: "top", margin: 0, isTextBox: true });
        if (oh) anim(sl, sl._sub ? click(sl) : 0, "rise", () => {
          card(sl, x, y + h - oh, w, oh, { r: 0.18, fill: "FFFFFF" });
          T(sl, "Kết quả", { x: x + 0.25, y: y + h - oh + 0.06, w: 3, h: 0.34, fontSize: 14, bold: true, color: col.ok, valign: "middle" });
          sl.addText(outT, { x: x + 0.25, y: y + h - oh + 0.4, w: w - 0.5, h: oh - 0.46, fontSize: Math.min(19, pt), fontFace: "Courier New", bold: true, color: "1F2A3D", valign: "top", margin: 0, isTextBox: true });
        });
        return;
      }
      if (k === "dialogue") {
        const L = arr(b.lines).slice(0, 8);
        const ty = blockTitle(sl, b, x, y, w);
        const who = [...new Set(L.map((l) => plain(l.who)))];
        const bwM = w * 0.74;
        let pt = 25;
        const need = (p) => L.map((l) => lineH(linesAt(plain(l.text), bwM - 0.5, p), p) + 0.5);
        while (pt > 13 && need(pt).reduce((a, q) => a + q + 0.1, 0) > h - ty) pt--;
        const nd = need(pt);
        let cy = y + ty + Math.max(0, (h - ty - nd.reduce((a, q) => a + q + 0.1, 0)) / 2);
        L.forEach((l, i) => {
          const phai = who.indexOf(plain(l.who)) % 2 === 1;
          const yy = cy;
          tung(sl, i, phai ? "riseR" : "riseL", () => {
            const bw = Math.min(bwM, Math.max(2.6, 0.155 * plain(l.text).length * (pt / 21) + 0.7));
            const bx = phai ? x + w - bw - 0.62 : x + 0.62;
            so(sl, (plain(l.who) || "?").slice(0, 1).toUpperCase(), phai ? x + w - 0.5 : x, yy + nd[i] / 2 - 0.25, 0.5, phai ? gDeep() : gAcc());
            card(sl, bx, yy, bw, nd[i], { r: 0.2, shadow: 0.7, fill: phai ? (dark ? col.soft : col.pale) : undefined });
            T(sl, [{ text: plain(l.who), options: { bold: true, fontSize: 13, color: col.accent2, breakLine: true } }].concat(runs(l.text)), { x: bx + 0.18, y: yy, w: bw - 0.36, h: nd[i], fontSize: pt, valign: "middle" });
          });
          cy += nd[i] + 0.1;
        });
        return;
      }
      // text, list và mặc định
      const ty = blockTitle(sl, b, x, y, w);
      const md = k === "list" ? arr(b.items).map((it) => "- " + (typeof it === "string" ? it : it.text)).join("\n") : b.md || b.text || L360.blocks.plain(b) || "";
      drawText(sl, md, x, y + ty, w, h - ty, b);
    }
    function khungTieuDe(sl, x, y, w, title, icon) {
      dot(sl, icon, x + 0.24, y + 0.2, 0.46);
      T(sl, cut(title, w - 1.2, 0.15), { x: x + 0.85, y: y + 0.2, w: w - 1.1, h: 0.46, fontSize: 17, bold: true, color: col.accent2, valign: "middle" });
    }
    const SUB = ["timeline", "mindmap", "flow", "cycle", "venn", "pyramid", "compare", "keyterms", "steps", "formula", "map", "experiment", "dialogue", "code"];
    const BLOCK_FX = { note: "rise", conclusion: "grow", question: "rise", text: "rise", list: "rise", keyterms: "rise", stats: "grow", quote: "fade", passage: "fade", image: "grow", gallery: "fade", map: "fade", video: "grow" };
    function stackBlocks(sl, list, x, y, w, h, o = {}) {
      if (!list.length) return;
      const gap = 0.2;
      const ws = list.map(weight);
      const sum = ws.reduce((a, b) => a + b, 0);
      const free = h - gap * (list.length - 1);
      const mins = list.map((b) => Math.min(minH(b, w), free));
      const ms = mins.reduce((a, b) => a + b, 0);
      const hs = ms >= free ? mins.map((m) => (m * free) / ms) : mins.map((m, i) => m + ((free - ms) * ws[i]) / sum);
      let cy = y;
      list.forEach((b, i) => {
        const bh = hs[i];
        // Khối đầu tự nổi lên khi vào trang; các khối sau hiện lần lượt khi bấm. Sơ đồ hiện từng nhánh/mốc.
        const k = o.anim && i > 0 ? click(sl) : 0;
        sl._sub = o.anim && SUB.includes(b.kind);
        const co = ["image", "map", "chart"].includes(b.kind);
        if (k) anim(sl, k, BLOCK_FX[b.kind] || "rise", () => drawBlock(sl, b, x, cy, w, bh));
        else if (["question", "conclusion", "note", "quote", "passage", "video"].includes(b.kind)) anim(sl, -1, BLOCK_FX[b.kind], () => drawBlock(sl, b, x, cy, w, bh), 120);
        else drawBlock(sl, b, x, cy, w, bh, co);
        sl._sub = false;
        cy += bh + gap;
      });
    }

    /* --- các loại trang chiếu --- */
    const R = {};
    const MONIC = { "lich-su": "flag", "dia-li": "globe", "ngu-van": "book", toan: "chart", "tin-hoc": "grid", "am-nhac": "soundOn", "mi-thuat": "image", "tieng-anh": "mic", "cong-nghe": "gear", gdtc: "trophy", "sinh-hoc": "eye", hdtn: "users" };
    const monIc = MONIC[monId] || "spark";
    // Ảnh đầu tiên phù hợp làm nền: ảnh chụp ngang, đủ nét, không phải lược đồ/sơ đồ.
    const anhCua = (steps, bo) => {
      const ds = [];
      steps.forEach((s) => (s.pages || []).forEach((pg) => (pg.blocks || []).forEach((b) => (b.kind === "image" ? ds.push(b) : b.kind === "gallery" ? ds.push(...arr(b.images)) : null))));
      const ok = ds.filter((b) => imgs[b.src] && !KHONG_CAT.test(`${b.caption || ""} ${b.query || ""} ${b.alt || ""} ${b.src}`) && b.src !== bo);
      return (ok.find((b) => imgs[b.src].w >= 900 && imgs[b.src].w / imgs[b.src].h > 1.15) || ok[0] || {}).src || null;
    };
    const anhNen = (sl, src, zoom) => {
      if (!src) return false;
      const im = imgs[src];
      const k = Math.max(W / im.w, H / im.h);
      const ve = () => sl.addImage({ data: im.data.replace(/^data:/, ""), x: 0, y: 0, w: im.w * k, h: im.h * k, sizing: { type: "cover", w: W, h: H } });
      // Ảnh nền phóng rất chậm: trang tĩnh vẫn có chuyển động.
      if (zoom) anim(sl, -1, "kb", ve);
      else ve();
      pic(sl, A.phuTrai, 0, 0, W, H);
      return true;
    };
    const kinh = (sl, x, y, w, h, o = {}) => box(sl, x, y, w, h, Object.assign({ fill: "FFFFFF", tr: 86, line: "FFFFFF", lw: 0.75, r: 0.2 }, o));
    let anhBia = null;
    // Ảnh cho trang chuyển phần: lần lượt lấy các ảnh khác nhau của bài.
    const daDung = {};
    const anhPhan = (steps, p) => {
      const tat = [];
      p.steps.forEach((s) => (s.pages || []).forEach((pg) => (pg.blocks || []).forEach((b) => (b.kind === "image" ? tat.push(b) : b.kind === "gallery" ? tat.push(...arr(b.images)) : null))));
      const ok = tat.filter((b) => imgs[b.src] && b.src !== anhBia && !KHONG_CAT.test(`${b.caption || ""} ${b.query || ""} ${b.alt || ""} ${b.src}`)).map((b) => b.src);
      const src = anhCua(steps, anhBia) || ok.find((x) => !daDung[x]) || null;
      if (src) daDung[src] = 1;
      return src;
    };
    R.title = (sl, d) => {
      const p = d.p;
      anhBia = anhCua(p.steps) || anhCua(packs.flatMap((q) => q.steps));
      const coAnh = anhNen(sl, anhBia, true);
      const b = p.bai || {};
      const big = plain(b.ten || p.title);
      const tw = coAnh ? 8.0 : 8.6;
      const bai = b.so ? (/^(CĐ|Chủ đề|Chuyên đề)/i.test(b.so) ? String(b.so) : "Bài " + b.so) : "";
      const phan = packs.length > 1 && packs.indexOf(p) > 0 ? `Phần ${packs.indexOf(p) + 1}` : "";
      anim(sl, -2, "rise", () => {
        dot(sl, monIc, MX, 0.95, 0.62);
        T(sl, `${monTen.toUpperCase()}${p.grade ? "   ·   LỚP " + p.grade : ""}`, { x: MX + 0.8, y: 0.95, w: 7, h: 0.62, fontSize: 16, bold: true, color: t0.glow, charSpacing: 3, valign: "middle" });
      });
      const sub = b.ten && p.title && plain(p.title) !== plain(b.ten) ? plain(p.title) : "";
      if (bai || phan) anim(sl, -2, "rise", () => pill(sl, [bai, phan].filter(Boolean).join(" · ").toUpperCase(), MX, 2.0, gAcc(), { size: 17, h: 0.5 }), 120);
      anim(sl, -2, "rise", () => T(sl, big, { x: MX, y: 2.62, w: tw, h: 2.3, fontFace: HFONT, fontSize: fit(big, tw, 2.3, 56, 28, 0.58), bold: true, color: "FFFFFF", valign: "middle", lineSpacingMultiple: 0.98 }), 240);
      if (sub) anim(sl, -2, "rise", () => T(sl, sub, { x: MX, y: 5.0, w: tw, h: 0.6, fontSize: fit(sub, tw, 0.6, 22, 14), color: "FFFFFF", transparency: 8, valign: "middle" }), 360);
      const gv = plain(opt.author || pptx.author);
      const tr = (L360.cfg && L360.cfg.school) || "";
      if (gv || tr)
        anim(sl, -2, "rise", () => {
          const ww = Math.min(8, Math.max(3.6, 0.125 * Math.max(gv.length + 11, tr.length * 0.86) + 1.0));
          kinh(sl, MX, 5.85, ww, 0.86, { r: 0.24 });
          ic(sl, "user", MX + 0.24, 6.1, 0.36);
          T(sl, [gv ? { text: "Giáo viên: " + gv, options: { bold: true, fontSize: 16, breakLine: !!tr } } : null, tr ? { text: tr, options: { fontSize: 13 } } : null].filter(Boolean), { x: MX + (A.ic.userw ? 0.75 : 0.3), y: 5.85, w: ww - 0.9, h: 0.86, color: "FFFFFF", valign: "middle" });
        }, 480);
    };
    R.goals = (sl, d, n) => {
      header(sl, "", "Sau bài học này, em có thể", { label: "Mục tiêu", icon: "flagOn" in A.ic ? "flag" : "star" });
      const g = d.p.objectives.slice(0, 6);
      if (g.length <= 3 && g.every((x) => plain(x).length <= 110)) cotY(sl, g, MX, Y0, W - 2 * MX, HB);
      else hangY(sl, g, MX, Y0, W - 2 * MX, HB, { so: true, max: 23 });
      footer(sl, d.p, n);
    };
    R.phase = (sl, d) => {
      const idx = ["khoi-dong", "hinh-thanh", "luyen-tap", "van-dung"].indexOf(d.phase) + 1;
      const src = anhPhan(d.steps, d.p);
      const coAnh = anhNen(sl, src, true);
      anim(sl, -2, "rise", () => {
        T(sl, "0" + idx, { x: MX, y: 0.85, w: 3.4, h: 1.7, fontSize: 110, bold: true, color: t0.glow, fontFace: HFONT, valign: "middle", margin: 0 });
      });
      anim(sl, -2, "rise", () => T(sl, PH_NAME[d.phase] || "", { x: MX, y: 2.55, w: coAnh ? 8.6 : 9, h: 1.0, fontSize: 48, bold: true, color: "FFFFFF", fontFace: HFONT, charSpacing: 1, valign: "middle" }), 130);
      // Gộp các bước trùng tên (ví dụ trang chiếu + câu hỏi của cùng một hoạt động).
      const CHUNG = /^(mở đầu|khởi động|luyện tập|vận dụng|hình thành kiến thức.*|củng cố|tổng kết|câu hỏi)( \(.*\))?$/i;
      const list = [...new Set(d.steps.flatMap((s) => {
        const t = plain(s.title).trim();
        if (/^(Câu hỏi|Củng cố) – /.test(t) && d.phase === "hinh-thanh") return [];
        const t2 = t.replace(/^(Câu hỏi|Củng cố) – /, "");
        if (!CHUNG.test(t2)) return [t2];
        const pt = (s.pages || []).map((pg) => plain(pg.title)).filter((x) => x && !CHUNG.test(x) && !/^Ghi vào vở/.test(x));
        if (pt.length) return pt;
        const nq = arr(s.questions).length;
        return nq > 1 ? [`${nq} câu hỏi`] : nq ? ["Câu hỏi nhanh"] : [];
      }).filter(Boolean))].slice(0, 6);
      const two = list.length > 4;
      const cw = two ? 4.35 : 7.6, rh = two ? 0.78 : 0.66;
      const pt = Math.min(20, ...list.map((t) => fit(t, cw - 0.85, rh, 20, 13, 0.56)));
      list.forEach((t, i) => anim(sl, -2, "riseR", () => {
        const x = MX + (two ? (i % 2) * (cw + 0.18) : 0), y = 3.85 + (two ? Math.floor(i / 2) : i) * (rh + 0.14);
        kinh(sl, x, y, cw, rh);
        ic(sl, "chev", x + 0.2, y + rh / 2 - 0.15, 0.3);
        T(sl, t, { x: x + 0.62, y, w: cw - 0.75, h: rh, fontSize: pt, bold: true, color: "FFFFFF", valign: "middle" });
      }, 260 + i * 110));
    };
    // Trang chủ đề / tên bài / tên mục: thiết kế toàn trang, có nhắc ghi vở.
    function hero(sl, b, d, n) {
      const ghi = (y) => anim(sl, -2, "rise", () => {
        T(sl, "        Ghi vào vở", { shape: S.roundRect, rectRadius: 0.24, x: MX, y, w: 2.3, h: 0.48, fill: { color: gGold() }, line: { type: "none" }, fontSize: 15, bold: true, color: "FFFFFF", align: "center", valign: "middle", margin: 0 });
        ic(sl, "ghiBai", MX + 0.2, y + 0.09, 0.3);
      }, 420);
      const src = b.kind === "tenbai" ? anhCua(d.p.steps, anhBia) || anhBia : anhCua([d.s], anhBia);
      const coAnh = anhNen(sl, src, true);
      const tw = coAnh ? 8.2 : 9;
      const t = plain(b.ten || b.title || "");
      const ds = b.kind === "chude" ? arr(b.bai).slice(0, 4) : b.kind === "tenbai" ? arr(b.muc).slice(0, 5) : arr(b.y).slice(0, 4);
      const tenTr = b.kind === "chude" ? plain(b.so || "Chủ đề") : b.kind === "tenbai" ? plain(b.so || "Bài học") : `Mục ${plain(b.so || "")}`;
      const ys = ds.length ? 0.85 : 1.75;
      if (b.kind === "muc") {
        anim(sl, -2, "grow", () => T(sl, plain(b.so || ""), { shape: S.roundRect, rectRadius: 0.42, x: MX, y: ys, w: 1.55, h: 1.55, fill: { color: gAcc() }, line: { color: "FFFFFF", width: 2.5 }, shadow: shadow(1.4), fontFace: HFONT, fontSize: 66, bold: true, color: "FFFFFF", align: "center", valign: "middle", margin: 0 }));
      } else {
        anim(sl, -2, "rise", () => pill(sl, tenTr.toUpperCase(), MX, ys + 0.45, gAcc(), { size: 18, h: 0.54, cs: 2 }));
        if (b.chude) anim(sl, -2, "rise", () => T(sl, plain(b.chude), { x: MX, y: ys - 0.05, w: tw, h: 0.42, fontSize: 15, bold: true, color: t0.glow, valign: "middle" }));
      }
      const ty = ys + (b.kind === "muc" ? 1.7 : 1.1);
      const th = ds.length ? 1.75 : 2.3;
      anim(sl, -2, "rise", () => T(sl, t, { x: MX, y: ty, w: tw, h: th, fontFace: HFONT, fontSize: fit(t, tw, th, 50, 26, 0.58), bold: true, color: "FFFFFF", valign: "middle", lineSpacingMultiple: 0.98 }), 140);
      let y = ty + th + 0.1;
      if (b.mota) anim(sl, -2, "rise", () => T(sl, plain(b.mota), { x: MX, y, w: tw, h: 0.6, fontSize: fit(plain(b.mota), tw, 0.6, 19, 13), color: "FFFFFF", transparency: 10 }), 200), (y += 0.65);
      const rh = Math.min(0.56, (6.1 - y) / Math.max(1, ds.length) - 0.1);
      ds.forEach((x, i) => {
        const tx = plain(x);
        const yy = y;
        anim(sl, -2, "riseR", () => {
          const cw = Math.min(tw, Math.max(3.5, 0.135 * tx.length + 0.95));
          kinh(sl, MX, yy, cw, rh, { r: 0.16 });
          if (!numbered(tx)) so(sl, i + 1, MX + 0.1, yy + rh / 2 - 0.17, 0.34);
          T(sl, tx, { x: MX + (numbered(tx) ? 0.22 : 0.56), y: yy, w: cw - 0.66, h: rh, fontSize: fit(tx, cw - 0.66, rh, 19, 12, 0.56), bold: true, color: "FFFFFF", valign: "middle" });
        }, 240 + i * 100);
        y += rh + 0.1;
      });
      ghi(Math.max(ds.length ? 6.2 : 5.9, Math.min(y + 0.05, 6.45)));
      footer(sl, d.p, n);
    }
    R.page = (sl, d, n) => {
      const pg = d.pg;
      const bl = arr(pg.blocks);
      if (d.hero) return hero(sl, bl[0], d, n);
      const ghi = bl.some((b) => b.kind === "note");
      const nt = bl.length === 1 && ghi && /^Ghi vào vở/i.test(pg.title || "") && plain(bl[0].title) && !/^Ghi vào vở/i.test(plain(bl[0].title)) ? plain(bl[0].title) : "";
      if (nt) bl[0] = Object.assign({}, bl[0], { title: "Ghi vào vở" });
      const vis = bl.filter((b) => VIS.includes(b.kind));
      const rest = bl.filter((b) => !VIS.includes(b.kind));
      header(sl, d.s.phase, nt || pg.title || d.s.title, { ghi });
      if (d.nhan) {
        const L = bl.map((b) => plain(b.text)).filter(Boolean);
        const tx = L.join("\n");
        const pt = fit(tx, W - 2 * MX - 2.6, HB - 0.9, 40, 20, 0.57);
        anim(sl, -1, "rise", () => {
          kinh(sl, MX, Y0 + 0.1, W - 2 * MX, HB - 0.2, { r: 0.3, tr: 90 });
          dot(sl, "cauHoi", MX + 0.45, Y0 + HB / 2 - 0.65, 1.3);
          T(sl, runs(bl.map((b) => b.text).join("\n"), { color: "FFFFFF" }), { x: MX + 2.1, y: Y0 + 0.2, w: W - 2 * MX - 2.6, h: HB - 0.4, fontSize: pt, bold: true, color: "FFFFFF", valign: "middle", lineSpacingMultiple: 1.05, paraSpaceAfter: 6 });
        }, 100);
        return footer(sl, d.p, n);
      }
      const layout = pg.layout || (vis.length && rest.length ? "split" : "stack");
      const CW = W - 2 * MX;
      if (layout === "split" && vis.length && rest.length) {
        // Ảnh đứng thì khung hẹp hơn; các trang nối tiếp đổi bên cho đỡ đơn điệu.
        const im = vis.length === 1 && imgs[vis[0].src];
        const lw = CW * (vis.length === 1 && im && im.w / im.h < 0.85 ? 0.33 : vis[0].kind === "chart" ? 0.56 : 0.46);
        const phai = d.i % 2 === 1;
        const vx = phai ? W - MX - lw : MX, tx = phai ? MX : MX + lw + 0.35;
        anim(sl, -1, "grow", () => stackBlocks(sl, vis, vx, Y0, lw, HB));
        stackBlocks(sl, rest, tx, Y0, CW - lw - 0.35, HB, { anim: true });
      } else if (vis.length === bl.length && bl.length > 1) {
        const w = (CW - 0.3) / 2;
        bl.slice(0, 2).forEach((b, i) => vao(sl, i, () => drawBlock(sl, b, MX + i * (w + 0.3), Y0, w, HB), "grow"));
      } else stackBlocks(sl, bl, MX, Y0, CW, HB, { anim: true });
      footer(sl, d.p, n);
    };
    R.video = (sl, d, n) => {
      header(sl, d.s.phase, d.s.title, { chip: "Video", icon: "video" });
      const v = L360.videoSource ? L360.videoSource(d.s.source || {}) : {};
      const qs = arr(d.s.questions);
      const lw = qs.length ? 7.4 : W - 2 * MX;
      anim(sl, -1, "grow", () => drawBlock(sl, { kind: "video", src: (d.s.source || {}).url, url: (d.s.source || {}).url, edu: (d.s.source || {}).edu, caption: v.title || d.s.title }, MX, Y0, lw, HB - 0.35));
      if (qs.length) {
        T(sl, "Vừa xem vừa trả lời", { x: MX + lw + 0.35, y: Y0, w: W - 2 * MX - lw - 0.35, h: 0.45, fontSize: 19, bold: true, color: col.accent2, valign: "middle" });
        hangY(sl, qs.map((q) => plain(q.q)), MX + lw + 0.35, Y0 + 0.55, W - 2 * MX - lw - 0.35, HB - 0.95, { so: true, top: true, max: 20 });
      }
      timerBar(sl, d.s.minutes);
      footer(sl, d.p, n);
    };
    const DUNG = "0F7A4B";
    R.q = (sl, d, n) => {
      const q = d.q;
      header(sl, d.s.phase, d.s.title, { chip: d.n > 1 ? `Câu ${d.i + 1} / ${d.n}` : "Câu hỏi", icon: d.s.mode === "rcv" ? "bell" : "cauHoi" });
      const qt = plain(q.q);
      const hasImg = q.image && imgs[q.image];
      const qw = hasImg ? 7.9 : W - 2 * MX;
      const gt = q.explain && !q.opinion;
      const dkText = Mau.mix(t0.deep, "000000", 0.15);
      // Khung câu hỏi co theo độ dài; phần đáp án chiếm phần còn lại, chừa chỗ cho dòng giải thích.
      const qpt = fit(qt, qw - 0.7, qt.length > 170 ? 1.75 : 1.3, 28, 17, 0.56);
      const qh = Math.min(1.85, Math.max(0.85, lineH(linesAt(qt, qw - 0.7, qpt), qpt) * 1.02 + 0.3));
      const optTop = Y0 + qh + 0.22;
      const optBottom = H - (gt ? 1.42 : 0.72);
      const ow = hasImg ? qw : W - 2 * MX;
      anim(sl, -1, "rise", () => {
        box(sl, MX, Y0, qw, qh, { fill: "FFFFFF", r: 0.22, shadow: 1.2 });
        T(sl, runs(q.q), { x: MX + 0.35, y: Y0, w: qw - 0.7, h: qh, fontSize: qpt, bold: true, color: dkText, valign: "middle" });
      });
      if (hasImg) anim(sl, -1, "grow", () => img(sl, q.image, MX + qw + 0.3, Y0, W - 2 * MX - qw - 0.3, optBottom - Y0, { alt: "ảnh câu hỏi" }), 100);
      if (q.kind === "tf") {
        const st = arr(q.statements);
        const g = 0.13;
        const rh = Math.min(1.0, (optBottom - optTop - g * (st.length - 1)) / Math.max(1, st.length));
        const pt = Math.min(21, ...st.map((x) => fit(plain(x.text), ow - 2.7, rh - 0.04, 21, 13)));
        const ds = (i, j) => ({ x: MX + ow - 1.62 + j * 0.78, y: optTop + i * (rh + g) + rh / 2 - 0.26, w: 0.66, h: 0.52 });
        st.forEach((x, i) => {
          const y = optTop + i * (rh + g);
          vao(sl, i + 1, () => {
            box(sl, MX, y, ow, rh, { fill: "FFFFFF", r: 0.16, shadow: 0.7 });
            so(sl, "abcd"[i], MX + 0.16, y + rh / 2 - 0.22, 0.44);
            T(sl, runs(String(x.text).replace(/^[a-d]\)\s*/i, "")), { x: MX + 0.78, y, w: ow - 2.6, h: rh, fontSize: pt, color: dkText, valign: "middle" });
            ["Đ", "S"].forEach((lab, j) => T(sl, lab, Object.assign({ shape: S.roundRect, rectRadius: 0.12, fill: { color: col.pale === "FFFFFF" || dark ? "EEF2F9" : t0.soft }, line: { type: "none" }, fontSize: 17, bold: true, align: "center", valign: "middle", color: t0.acc2, margin: 0 }, ds(i, j))));
          });
          // Bấm thẳng vào ô Đ hoặc S: đúng thì xanh + tiếng vỗ tay, sai thì đỏ + tiếng "rè".
          ["Đ", "S"].forEach((lab, j) => {
            const good = (j === 0) === !!x.answer;
            const r = ds(i, j);
            hitArea(sl, r.x, r.y, r.w, r.h, (t) => anim(sl, `T${t}.0`, good ? "popOk" : "popNo", () => T(sl, good ? "✓" : "✗", Object.assign({ shape: S.roundRect, rectRadius: 0.12, fill: { color: good ? gOk() : gNo() }, line: { type: "none" }, fontSize: 18, bold: true, align: "center", valign: "middle", color: "FFFFFF", margin: 0 }, r))));
          });
        });
        // Bấm: hiện đáp án từng ý (ô Đ/S đúng tô xanh).
        const kA = click(sl);
        st.forEach((x, i) => anim(sl, kA, "grow", () => T(sl, x.answer ? "Đ" : "S", Object.assign({ shape: S.roundRect, rectRadius: 0.12, fill: { color: gOk() }, line: { color: "FFFFFF", width: 1.5 }, fontSize: 17, bold: true, align: "center", valign: "middle", color: "FFFFFF", margin: 0 }, ds(i, x.answer ? 0 : 1))), i * 90));
      } else if (q.kind === "fill") {
        // Điền khuyết: đoạn văn có chỗ trống đánh số, hàng "từ gợi ý"; bấm: hiện đáp án từng chỗ trống.
        const f = L360.fillParse(q.text);
        const passage = f.parts.map((t, i) => [{ text: plain(t) }].concat(i < f.blanks.length ? [{ text: ` (${i + 1}) …………… `, options: { bold: true, color: t0.acc2 } }] : [])).flat();
        const ph = optBottom - optTop - 1.0;
        const ptxt = passage.map((r) => r.text).join("");
        vao(sl, 1, () => {
          box(sl, MX, optTop, ow, ph, { fill: "FFFFFF", r: 0.2, shadow: 1 });
          T(sl, passage, { x: MX + 0.35, y: optTop + 0.05, w: ow - 0.7, h: ph - 0.1, fontSize: fit(ptxt, ow - 0.7, (ph - 0.1) / 1.12, 26, 15, 0.52), color: dkText, valign: "middle", lineSpacingMultiple: 1.25 });
        });
        const words = f.blanks.map((b) => b.answer).concat(arr(q.bank)).map(plain).sort((a, b) => a.localeCompare(b, "vi"));
        const by = optBottom - 0.8;
        T(sl, "Từ gợi ý", { x: MX, y: by, w: 1.3, h: 0.6, fontSize: 16, bold: true, color: t0.glow, valign: "middle" });
        let cx = MX + 1.35;
        words.forEach((w) => {
          const cw = Math.min(4, 0.14 * w.length + 0.5);
          if (cx + cw > MX + ow) return;
          T(sl, w, { shape: S.roundRect, rectRadius: 0.24, x: cx, y: by + 0.06, w: cw, h: 0.48, fill: { color: "FFFFFF", transparency: 84 }, line: { color: "FFFFFF", width: 1 }, fontSize: 16, bold: true, color: "FFFFFF", align: "center", valign: "middle", margin: 0 });
          cx += cw + 0.13;
        });
        const kF = click(sl);
        const at = f.blanks.map((b, i) => `(${i + 1}) ${plain(b.answer)}`).join("    ");
        anim(sl, kF, "riseOk", () => T(sl, at, { shape: S.roundRect, rectRadius: 0.2, x: MX, y: by - 0.04, w: ow, h: 0.7, fill: { color: gOk() }, line: { color: "FFFFFF", width: 1.25 }, fontSize: fit(at, ow - 0.5, 0.7, 21, 12, 0.56), bold: true, color: "FFFFFF", align: "center", valign: "middle", margin: 4 }));
      } else if (q.kind === "sort") {
        // Kéo thả phân loại: các mục ở trên, cột nhóm ở dưới; bấm: các mục hiện vào đúng cột.
        const groups = arr(q.groups).map(plain);
        const items = arr(q.items);
        const ng = Math.max(1, groups.length);
        let cx = MX, cy = optTop;
        items.forEach((it, i) => {
          const t = `${i + 1}. ${plain(it.text)}`;
          const cw = Math.min(6, 0.125 * t.length + 0.45);
          if (cx + cw > MX + ow) (cx = MX), (cy += 0.56);
          const [X, Y] = [cx, cy];
          vao(sl, 1 + i * 0.4, () => T(sl, t, { shape: S.roundRect, rectRadius: 0.22, x: X, y: Y, w: cw, h: 0.46, fill: { color: "FFFFFF" }, line: { type: "none" }, shadow: shadow(0.5), fontSize: 15, bold: true, color: dkText, align: "center", valign: "middle", margin: 0 }));
          cx += cw + 0.12;
        });
        const gy = cy + 0.68;
        const gh = optBottom - gy;
        const gw = (ow - (ng - 1) * 0.2) / ng;
        groups.forEach((g, gi) => {
          const gx = MX + gi * (gw + 0.2);
          box(sl, gx, gy, gw, gh, { fill: "FFFFFF", tr: 88, line: "FFFFFF", dash: "dash", r: 0.2 });
          T(sl, g, { shape: S.roundRect, rectRadius: 0.18, x: gx + 0.08, y: gy + 0.08, w: gw - 0.16, h: 0.52, fill: { color: gAcc() }, line: { type: "none" }, fontSize: fit(g, gw - 0.3, 0.52, 19, 12, 0.57), bold: true, color: "FFFFFF", align: "center", valign: "middle", margin: 0 });
        });
        const kS = click(sl);
        let firstS = true;
        groups.forEach((g, gi) => {
          const its = items.map((it, i) => ({ t: `${i + 1}. ${plain(it.text)}`, g: Number(it.group) || 0 })).filter((x) => x.g === gi);
          if (!its.length) return;
          const gx = MX + gi * (gw + 0.2);
          anim(sl, kS, firstS ? "riseOk" : "rise", () => {
            firstS = false;
            T(sl, its.map((x, j) => ({ text: x.t, options: { breakLine: j < its.length - 1, paraSpaceAfter: 4 } })), { x: gx + 0.18, y: gy + 0.66, w: gw - 0.36, h: gh - 0.74, fontSize: fit(its.map((x) => x.t).join("\n"), gw - 0.36, gh - 0.74, 19, 11), bold: true, color: "FFFFFF" });
          }, gi * 150);
        });
      } else if (q.kind === "short") {
        const y = optTop + Math.max(0.1, (optBottom - optTop - 1.5) / 2);
        vao(sl, 1, () => {
          box(sl, MX, y, ow, 1.4, { fill: "FFFFFF", tr: 86, line: "FFFFFF", dash: "dash", lw: 1.5, r: 0.24 });
          T(sl, `Đáp án của em${q.unit ? " (" + q.unit + ")" : ""}:  ……………………………`, { x: MX + 0.4, y, w: ow - 0.8, h: 1.4, fontSize: 24, color: "FFFFFF", valign: "middle" });
        });
        const at = (q.answer == null ? "" : String(q.answer)) + (q.unit ? " " + q.unit : "");
        anim(sl, click(sl), "growOk", () => {
          T(sl, at, { shape: S.roundRect, rectRadius: 0.24, x: MX, y, w: ow, h: 1.4, fill: { color: gOk() }, line: { color: "FFFFFF", width: 2 }, fontSize: fit(at, ow - 1, 1.3, 44, 18, 0.6), bold: true, align: "center", valign: "middle", color: "FFFFFF" });
        });
      } else {
        const op = arr(q.options);
        const two = op.length > 2 && op.every((o) => plain(o).length < (hasImg ? 48 : 95));
        const cols = two ? 2 : 1;
        const rows = Math.ceil(op.length / cols);
        const g = 0.2;
        const ohh = Math.min(1.3, (optBottom - optTop - (rows - 1) * g) / rows);
        const cw = (ow - (cols - 1) * 0.25) / cols;
        // Mọi phương án cùng một cỡ chữ (cỡ nhỏ nhất vừa khung của cả 4 phương án).
        const ofs = Math.max(14, Math.min(...op.map((o) => fit(plain(o), cw - 1.35, ohh - 0.06, 27, 14))));
        const oy0 = optTop + Math.max(0, (optBottom - optTop - rows * ohh - (rows - 1) * g) / 2) * 0.6;
        const at = (i) => ({ x: MX + (i % cols) * (cw + 0.25), y: oy0 + Math.floor(i / cols) * (ohh + g) });
        const ai = Number(q.answer);
        const hasAns = !q.opinion && q.answer != null && ai >= 0 && ai < op.length;
        const ve = (i, fill, tx, bad, sign) => {
          const { x, y } = at(i);
          box(sl, x, y, cw, ohh, { fill, r: 0.2, shadow: 0.9 });
          T(sl, sign || LET[i], { shape: S.roundRect, rectRadius: 0.14, x: x + 0.15, y: y + ohh / 2 - 0.31, w: 0.62, h: 0.62, fill: { color: bad }, line: { type: "none" }, fontSize: 22, bold: true, color: "FFFFFF", align: "center", valign: "middle", margin: 0 });
          T(sl, runs(op[i], { color: tx }), { x: x + 0.95, y, w: cw - 1.1, h: ohh, fontSize: ofs, bold: fill !== "FFFFFF", color: tx, valign: "middle" });
        };
        op.forEach((o, i) => vao(sl, i + 1, () => ve(i, "FFFFFF", dkText, gAcc())));
        // Học sinh chọn – giáo viên bấm thẳng vào phương án đó: đúng thì cả ô chuyển xanh + tiếng đúng, sai thì đỏ + tiếng sai.
        const mark = (i, good, k, fx) => anim(sl, k, fx, () => ve(i, good ? gOk() : gNo(), "FFFFFF", good ? DUNG : "9B2B23", good ? "✓" : "✗"));
        if (hasAns)
          op.forEach((o, i) => {
            const { x, y } = at(i);
            hitArea(sl, x, y, cw, ohh, (t) => mark(i, i === ai, `T${t}.0`, i === ai ? "growOk" : "growNo"));
          });
        // Hoặc bấm ra ngoài (lần bấm tiếp theo của trang): tô xanh đáp án đúng.
        if (hasAns) mark(ai, true, click(sl), "growOk");
      }
      // Bấm tiếp: giải thích.
      if (gt)
        anim(sl, click(sl), "rise", () => {
          const ex = plain(q.explain);
          const eh = 0.82;
          box(sl, MX, H - 1.3, W - 2 * MX, eh, { fill: "FFFFFF", r: 0.18, shadow: 1, line: "1FAF70", lw: 2 });
          dot(sl, "ketLuan", MX + 0.16, H - 1.3 + eh / 2 - 0.23, 0.46, gOk());
          T(sl, runs(q.explain), { x: MX + 0.8, y: H - 1.3, w: W - 2 * MX - 1.0, h: eh, fontSize: fit(ex, W - 2 * MX - 1.0, eh, 19, 12), color: "0F3A28", valign: "middle" });
        });
      footer(sl, d.p, n);
    };
    R.cards = (sl, d, n) => {
      const s = d.s;
      header(sl, s.phase, s.title, { chip: `Chọn tối đa ${s.maxPick || 3} thẻ` });
      const qt = plain(s.question);
      T(sl, qt, { x: MX, y: Y0 - 0.05, w: W - 2 * MX, h: 0.85, fontSize: fit(qt, W - 2 * MX, 0.85, 24, 15, 0.56), bold: true, valign: "middle" });
      const cards = arr(s.cards);
      const cols = cards.length > 6 ? 4 : cards.length < 4 ? Math.max(1, cards.length) : cards.length === 4 ? 4 : 3;
      const g = 0.22;
      const cw = (W - 2 * MX - (cols - 1) * g) / cols;
      const rows = Math.ceil(cards.length / cols);
      const top = Y0 + 0.95, bot = H - (s.textPrompt ? 1.62 : 1.12);
      const ch = Math.min(1.75, (bot - top - (rows - 1) * g) / Math.max(1, rows));
      const y1 = top + (bot - top - rows * ch - (rows - 1) * g) / 2;
      const ct = (c) => plain(typeof c === "object" ? c.title || c.text || c.label || "" : c);
      const pt = Math.min(21, ...cards.map((c) => fit(ct(c), cw - 0.3, ch - 0.15, 21, 13, 0.56)));
      cards.forEach((c, i) => vao(sl, i * 0.7, () => {
        const x = MX + (i % cols) * (cw + g), y = y1 + Math.floor(i / cols) * (ch + g);
        card(sl, x, y, cw, ch, { r: 0.2 });
        T(sl, ct(c), { x: x + 0.15, y, w: cw - 0.3, h: ch, fontSize: pt, align: "center", valign: "middle", bold: true, color: col.accent2 });
      }, "grow"));
      if (s.textPrompt) T(sl, plain(s.textPrompt), { x: MX, y: H - 1.55, w: W - 2 * MX, h: 0.5, fontSize: 18, italic: true, color: col.muted, valign: "middle" });
      timerBar(sl, d.s.minutes);
      footer(sl, d.p, n);
    };
    R.auction = (sl, d, n) => {
      const s = d.s;
      header(sl, s.phase, s.title, { chip: `Ngân sách ${s.budget || 100}`, icon: "trophy" });
      const aq = plain(s.question).replace(/\s+/g, " ").trim();
      T(sl, aq, { x: MX, y: Y0 - 0.1, w: W - 2 * MX, h: 0.62, fontSize: fit(aq, W - 2 * MX, 0.62, 21, 14, 0.56), bold: true, valign: "middle" });
      const it = arr(s.items);
      const g = 0.22, top = Y0 + 0.62, ch = H - 1.12 - top;
      const cw = (W - 2 * MX - (it.length - 1) * g) / Math.max(1, it.length);
      const tfs = Math.min(20, ...it.map((x) => fit(plain(x.title), cw - 0.3, 0.7, 20, 13, 0.57)));
      const co = it.some((x) => x.image && imgs[x.image]);
      const bpt = Math.min(18, ...it.map((x) => fit(plain(x.text || ""), cw - 0.4, ch - (co ? 2.95 : 1.1), 18, 12)));
      it.forEach((x, i) => vao(sl, i, () => {
        const bx = MX + i * (cw + g);
        card(sl, bx, top, cw, ch, { r: 0.24, shadow: 1.2 });
        if (co && !(x.image && imgs[x.image])) {
          box(sl, bx + 0.14, top + 0.14, cw - 0.28, 1.85, { fill: gAcc(), r: 0.16 });
          ic(sl, ["star", "spark", "trophy", "layers", "globe"][i % 5], bx + cw / 2 - 0.45, top + 0.62, 0.9);
        } else if (co) img(sl, x.image, bx + 0.14, top + 0.14, cw - 0.28, 1.85, { cover: true, alt: x.title, r: 0.16, bong: 0, vien: 0 });
        else so(sl, i + 1, bx + 0.2, top + 0.2, 0.55);
        const ty = top + (co ? 2.08 : 0.85);
        T(sl, plain(x.title), { x: bx + 0.15, y: ty, w: cw - 0.3, h: 0.7, fontSize: tfs, bold: true, color: col.accent2, valign: "middle" });
        T(sl, plain(x.text || ""), { x: bx + 0.2, y: ty + 0.74, w: cw - 0.4, h: top + ch - ty - 0.86, fontSize: bpt });
      }, "rise"));
      timerBar(sl, d.s.minutes);
      footer(sl, d.p, n);
    };
    R.group = (sl, d, n) => {
      const s = d.s;
      header(sl, s.phase, s.title, { chip: "Làm việc nhóm", icon: "users" });
      const task = plain(s.task || s.instructions || "");
      const roles = arr(s.roles);
      const nhieu = roles.length > 3 && arr(s.resources).length;
      const resL = nhieu ? [] : arr(s.resources).map((r) => plain(r.title) || plain(r.body).slice(0, 80)).filter(Boolean).slice(0, 7);
      const co = roles.length || resL.length;
      const th = co ? 1.45 : 3.2;
      anim(sl, -1, "rise", () => {
        card(sl, MX, Y0, W - 2 * MX, th, { fill: gDeep(), r: 0.22 });
        dot(sl, "users", MX + 0.3, Y0 + th / 2 - 0.36, 0.72);
        T(sl, runs(s.task || s.instructions || "", { color: "FFFFFF" }), { x: MX + 1.25, y: Y0, w: W - 2 * MX - 1.55, h: th, fontSize: fit(task, W - 2 * MX - 1.55, th - 0.1, 25, 14, 0.55), bold: true, color: "FFFFFF", valign: "middle" });
      });
      const y1 = Y0 + th + 0.2, hh = H - 1.1 - y1;
      const hai = roles.length && resL.length;
      const lw = hai ? (W - 2 * MX - 0.3) * 0.56 : W - 2 * MX;
      const luoi = (list, x, w, ttl, icn, delay) => {
        T(sl, ttl, { x, y: y1, w, h: 0.42, fontSize: 18, bold: true, color: col.accent2, valign: "middle" });
        const nc = w > 9 ? Math.min(4, list.length) : list.length > 3 ? 2 : 1;
        const nr = Math.ceil(list.length / nc), g = 0.13;
        const cw = (w - (nc - 1) * g) / nc, ch = Math.min(0.85, (hh - 0.5 - (nr - 1) * g) / nr);
        const pt = Math.min(18, ...list.map((t) => fit(plain(t), cw - 0.75, ch, 18, 12, 0.54)));
        list.forEach((t, i) => vao(sl, delay + i * 0.6, () => {
          const cx = x + (i % nc) * (cw + g), cy = y1 + 0.5 + Math.floor(i / nc) * (ch + g);
          card(sl, cx, cy, cw, ch, { r: 0.15, shadow: 0.6 });
          dot(sl, icn, cx + 0.12, cy + ch / 2 - 0.19, 0.38);
          T(sl, plain(t), { x: cx + 0.6, y: cy, w: cw - 0.68, h: ch, fontSize: pt, valign: "middle" });
        }));
      };
      if (roles.length) luoi(roles, MX, lw, "Vai trò trong nhóm", "user" in A.ic ? "user" : "users", 1);
      if (resL.length) luoi(resL, hai ? MX + lw + 0.3 : MX, hai ? W - 2 * MX - lw - 0.3 : lw, "Tư liệu (đọc trên máy)", "doc", 2);
      timerBar(sl, d.s.minutes);
      footer(sl, d.p, n);
    };
    // Tư liệu cho các nhóm: mỗi tư liệu một thẻ.
    R.tulieu = (sl, d, n) => {
      const s = d.s;
      header(sl, s.phase, "Tư liệu cho các nhóm", { chip: s.title, icon: "tuLieu" });
      const L = arr(s.resources).slice(0, 6);
      const g = 0.22, nc = L.length < 4 ? L.length : 3, nr = Math.ceil(L.length / nc);
      const cw = (W - 2 * MX - (nc - 1) * g) / nc, ch = (HB - (nr - 1) * g) / nr;
      const gon = (t, m) => { t = plain(t).replace(/^\s*[-•]\s*/gm, "").replace(/\s+/g, " "); return t.length > m ? t.slice(0, m).replace(/\s+\S*$/, "") + "…" : t; };
      const m = nr > 1 ? 150 : 330;
      const p1 = Math.min(20, ...L.map((r) => fit(plain(r.title), cw - 0.95, 0.72, 20, 13, 0.57)));
      const p2 = Math.min(19, ...L.map((r) => fit(gon(r.body || r.text || "", m), cw - 0.5, ch - 1.1, 19, 13)));
      L.forEach((r, i) => vao(sl, i, () => {
        const x = MX + (i % nc) * (cw + g), y = Y0 + Math.floor(i / nc) * (ch + g);
        card(sl, x, y, cw, ch, { r: 0.22 });
        so(sl, i + 1, x + 0.2, y + 0.2, 0.5);
        T(sl, plain(r.title), { x: x + 0.82, y: y + 0.1, w: cw - 0.95, h: 0.72, fontSize: p1, bold: true, color: col.accent2, valign: "middle" });
        T(sl, gon(r.body || r.text || "", m), { x: x + 0.25, y: y + 0.9, w: cw - 0.5, h: ch - 1.05, fontSize: p2 });
      }));
      footer(sl, d.p, n);
    };
    R.sheet = (sl, d, n) => {
      const s = d.s;
      header(sl, s.phase, "Phiếu học tập của nhóm", { chip: s.title, icon: "edit" });
      const f = arr(s.fields);
      const g = 0.16;
      const nc = f.length > 3 ? 2 : 1, nr = Math.ceil(f.length / nc) || 1;
      const cw = (W - 2 * MX - (nc - 1) * g) / nc, ch = Math.min(1.6, (HB - (nr - 1) * g) / nr);
      const pt = Math.min(20, ...f.map((x) => fit(plain(x.label), cw - 0.95, ch * 0.62, 20, 13, 0.56)));
      f.forEach((x, i) => vao(sl, i * 0.8, () => {
        const cx = MX + (i % nc) * (cw + g), cy = Y0 + Math.floor(i / nc) * (ch + g);
        card(sl, cx, cy, cw, ch, { r: 0.18, shadow: 0.8 });
        so(sl, plain(x.key || i + 1).slice(0, 2), cx + 0.18, cy + 0.17, 0.5);
        T(sl, plain(x.label), { x: cx + 0.82, y: cy + 0.08, w: cw - 0.95, h: ch * 0.62, fontSize: pt, bold: true, valign: "middle" });
        sl.addShape(S.line, { x: cx + 0.82, y: cy + ch - 0.24, w: cw - 1.05, h: 0, line: { color: col.line, width: 1.25, dashType: "dash" } });
      }));
      footer(sl, d.p, n);
    };
    R.task = (sl, d, n) => {
      const s = d.s;
      const t = L360.types[s.type] || {};
      header(sl, s.phase, s.title, { chip: t.label || "", icon: { text: "edit", expo: "eye", explore: "globe", web: "dice" }[s.type] || "spark" });
      const main = plain(s.question || s.mission || s.task || s.instructions || s.prompt || s.title || "");
      const sub = [s.question && s.instructions].map(plain).filter((x) => x && x !== main);
      const src = s.type === "text" ? plain(s.source || "") : ""; // các loại khác: "source" là mã bước
      const bh = H - 1.1 - Y0;
      const mh = src ? bh * 0.42 : Math.min(bh, 3.4);
      if (src) anim(sl, -1, "fade", () => drawBlock(sl, { kind: "quote", text: src, source: s.sourceRef || "" }, MX, Y0, W - 2 * MX, bh - mh - 0.2));
      const my = src ? Y0 + bh - mh : Y0 + (bh - mh) / 2 - (sub.length && !src ? 0.3 : 0);
      anim(sl, -1, "rise", () => {
        card(sl, MX, my, W - 2 * MX, mh, { fill: gDeep(), r: 0.26, shadow: 1.3 });
        dot(sl, { text: "edit", expo: "eye", explore: "globe", web: "dice" }[s.type] || "cauHoi", MX + 0.4, my + mh / 2 - 0.45, 0.9);
        T(sl, runs(s.question || s.mission || s.task || s.instructions || s.prompt || s.title || "", { color: "FFFFFF" }), { x: MX + 1.65, y: my, w: W - 2 * MX - 2.05, h: mh, fontSize: fit(main, W - 2 * MX - 2.05, mh - 0.2, 32, 15, 0.56), bold: true, color: "FFFFFF", valign: "middle" });
      }, 120);
      const meta = [s.maxWords ? `Tối đa ${s.maxWords} chữ` : "", s.selfAssess ? "Tự đánh giá mức độ hiểu bài" : ""].filter(Boolean).concat(!src && sub[0] ? [sub[0]] : []).join("   ·   ");
      if (meta) T(sl, meta, { x: MX, y: Math.min(my + mh + 0.12, H - 1.5), w: W - 2 * MX, h: 0.5, fontSize: fit(meta, W - 2 * MX, 0.5, 18, 12), color: col.muted, italic: true, align: "center", valign: "middle" });
      if (s.type === "explore" && L360.cfg && L360.cfg.heritageLensUrl) T(sl, [{ text: "Mở Heritage Lens ↗", options: { hyperlink: { url: L360.cfg.heritageLensUrl }, bold: true, color: col.accent2 } }], { x: MX, y: H - 1.55, w: 5, h: 0.4, fontSize: 16 });
      if (s.type === "web" && s.url) T(sl, [{ text: "Mở trò chơi ↗", options: { hyperlink: { url: s.url }, bold: true, color: col.accent2 } }], { x: MX, y: H - 1.55, w: 5, h: 0.4, fontSize: 16 });
      timerBar(sl, d.s.minutes);
      footer(sl, d.p, n);
    };
    R.recap = (sl, d, n) => {
      header(sl, "", "Ghi nhớ", { ghi: true, label: "Tổng kết", chip: d.part || "" });
      const t = d.notes.map((x) => plain(x).replace(/^\s*-\s*/gm, "").replace(/\n+/g, " ")).filter(Boolean);
      hangY(sl, t, MX, Y0, W - 2 * MX, HB, { so: true, max: t.length <= 2 ? 29 : 26 });
      footer(sl, d.p, n);
    };
    // Trang kết: nhiệm vụ về nhà, chuẩn bị tiết sau, logo ứng dụng.
    R.end = (sl, d) => {
      const coAnh = anhNen(sl, anhBia, true);
      if (coAnh) pic(sl, A.phuTrai, 0, 0, W, H, { transparency: 35 });
      T(sl, "HẸN GẶP LẠI", { x: MX, y: 0.75, w: 5, h: 0.4, fontSize: 14, bold: true, color: t0.glow, charSpacing: 4, valign: "middle" });
      anim(sl, -2, "rise", () => T(sl, "Cảm ơn các em!", { x: MX, y: 1.12, w: 6.6, h: 1.1, fontFace: HFONT, fontSize: 50, bold: true, color: "FFFFFF", valign: "middle" }));
      const hw = d.hw || {};
      const tasks = arr(hw.tasks).map(plain).filter(Boolean);
      if (!tasks.length && d.vd) tasks.push(plain(d.vd.question || d.vd.task || d.vd.instructions || d.vd.title));
      const prep = plain(hw.prepare || "");
      const ww = 8.1;
      const nl = tasks.slice(0, 4);
      const h1 = Math.min(prep ? 2.5 : 3.5, 1.0 + lineH(linesAt(nl.join("\n"), ww - 1.0, 20), 20) + 0.08 * nl.length + 0.15);
      const y1 = 2.42;
      anim(sl, -2, "rise", () => {
        box(sl, MX, y1, ww, h1, { fill: "FFFFFF", r: 0.24, shadow: 1.2 });
        dot(sl, "home", MX + 0.24, y1 + 0.2, 0.5);
        T(sl, "Nhiệm vụ về nhà", { x: MX + 0.9, y: y1 + 0.2, w: ww - 1.2, h: 0.5, fontSize: 21, bold: true, color: t0.acc2, valign: "middle" });
        const list = tasks.slice(0, 4);
        T(sl, list.length ? list.map((t, i) => ({ text: t, options: { bullet: { type: "number" }, breakLine: i < list.length - 1, paraSpaceAfter: 4 } })) : "Ôn lại nội dung đã ghi vở.", { x: MX + 0.35, y: y1 + 0.76, w: ww - 0.65, h: h1 - 0.9, fontSize: fit(list.join("\n"), ww - 1.0, h1 - 0.9, 20, 13), color: Mau.mix(t0.deep, "000000", 0.1), valign: "top" });
      }, 140);
      if (prep)
        anim(sl, -2, "rise", () => {
          const y2 = y1 + h1 + 0.18, h2 = 1.05;
          kinh(sl, MX, y2, ww, h2, { r: 0.22, tr: 82 });
          dot(sl, "arrow", MX + 0.24, y2 + h2 / 2 - 0.25, 0.5);
          T(sl, [{ text: "Chuẩn bị cho tiết sau", options: { bold: true, breakLine: true, color: t0.glow } }, { text: prep }], { x: MX + 0.9, y: y2, w: ww - 1.1, h: h2, fontSize: fit("Chuẩn bị cho tiết sau\n" + prep, ww - 1.1, h2 - 0.06, 18, 12), color: "FFFFFF", valign: "middle" });
        }, 260);
      // Logo ứng dụng và thương hiệu giáo viên.
      const la = imgs[LOGO_A], lb = /hữu hiệu/i.test(plain(opt.author || pptx.author) || "") ? imgs[LOGO_B] : null;
      if (la || lb) {
        const ly = H - 0.95;
        box(sl, MX, ly, la && lb ? 5.5 : 2.95, 0.72, { fill: "FFFFFF", r: 0.2 });
        const logo = (im, x, w, maxH) => {
          let lw = w, lh = (w * im.h) / im.w;
          if (lh > maxH) (lh = maxH), (lw = (maxH * im.w) / im.h);
          sl.addImage({ data: im.data.replace(/^data:/, ""), x, y: ly + (0.72 - lh) / 2, w: lw, h: lh });
        };
        if (la) logo(la, MX + 0.22, 2.5, 0.5);
        if (la && lb) sl.addShape(S.line, { x: MX + 2.9, y: ly + 0.13, w: 0, h: 0.46, line: { color: "DCE2EA", width: 1 } });
        if (lb) logo(lb, MX + 3.08, 2.2, 0.54);
      }
    };
    R.cw = (sl, d, n) => {
      const s = d.s;
      const rows = arr(s.rows);
      header(sl, s.phase, s.title, { chip: `${rows.length} hàng ngang` });
      const keyCol = Math.max(0, ...rows.map((r) => (r.key >= 0 ? r.key : 0)));
      const left = rows.map((r) => keyCol - Math.max(0, r.key));
      const width = Math.max(...rows.map((r, i) => left[i] + r.answer.length), 1);
      // Ô chữ dùng tối đa phần ngang còn lại (chừa ≥ 3,9 inch cho gợi ý); ô không nhỏ hơn 0,34 inch.
      const cell = Math.max(0.34, Math.min(0.62, (W - 2 * MX - 0.5 - 4.2) / (width + 0.5), 4.75 / Math.max(rows.length, 1)));
      const gx = MX + 0.5;
      const gy = Y0 + 0.05;
      const CX = Math.max(5.2, Math.min(7.6, gx + width * cell + 0.35));
      rows.forEach((r, i) => {
        T(sl, String(i + 1), { x: gx - 0.5, y: gy + i * cell, w: 0.4, h: cell, fontSize: Math.max(10, Math.min(14, cell * 26)), bold: true, color: col.accent2, align: "right", valign: "middle" });
        r.answer.split("").forEach((ch, j) => {
          const isKey = left[i] + j === keyCol;
          sl.addShape(S.rect, { x: gx + (left[i] + j) * cell, y: gy + i * cell, w: cell, h: cell, fill: { color: isKey ? "FFE3A3" : "FFFFFF" }, line: { color: t0.accOn, width: 1.25 } });
        });
      });
      const cl = rows.map((r, i) => `${i + 1}. ${plain(r.clue)}`).join("\n") + (s.keyClue ? `\nTừ khoá: ${plain(s.keyClue)}` : "");
      card(sl, CX - 0.05, Y0, W - CX - MX + 0.05, 4.05, { r: 0.2 });
      T(sl, rows.map((r, i) => ({ text: `${i + 1}. ${plain(r.clue)}`, options: { breakLine: true } })).concat(s.keyClue ? [{ text: `Từ khoá: ${plain(s.keyClue)}`, options: { bold: true, color: col.accent2 } }] : []), { x: CX + 0.12, y: Y0 + 0.05, w: W - CX - MX - 0.25, h: 3.95, fontSize: fit(cl, W - CX - MX - 0.3, 3.9, 19, 12), paraSpaceAfter: 5, valign: "middle" });
      // Mỗi lần bấm lật một hàng ngang; lần bấm cuối hiện từ khoá.
      rows.forEach((r, i) =>
        anim(sl, click(sl), "wipeL", () =>
          r.answer.split("").forEach((ch, j) => {
            const isKey = left[i] + j === keyCol;
            sl.addShape(S.rect, { x: gx + (left[i] + j) * cell, y: gy + i * cell, w: cell, h: cell, fill: { color: isKey ? gGold() : t0.pale === "FFFFFF" ? "FFFFFF" : Mau.mix(t0.soft, "FFFFFF", 0.35) }, line: { color: t0.accOn, width: 1.25 } });
            T(sl, ch, { x: gx + (left[i] + j) * cell, y: gy + i * cell, w: cell, h: cell, fontSize: Math.max(10, Math.min(20, cell * 30)), bold: true, align: "center", valign: "middle", color: isKey ? "FFFFFF" : t0.deep, margin: 0 });
          })
        )
      );
      const kK = click(sl);
      anim(sl, kK, "growOk", () => T(sl, `Từ khoá:  ${s.keyword}`, { shape: S.roundRect, rectRadius: 0.2, x: CX - 0.05, y: 6.02, w: W - CX - MX + 0.05, h: 0.62, fill: { color: gOk() }, line: { color: "FFFFFF", width: 1.5 }, fontSize: 22, bold: true, color: "FFFFFF", align: "center", valign: "middle", margin: 0, shadow: shadow() }));
      timerBar(sl, s.minutes);
      footer(sl, d.p, n);
    };
    R.match = (sl, d, n) => {
      const s = d.s;
      const pairs = arr(s.pairs);
      header(sl, s.phase, s.title, { chip: "Ghép nối", icon: "layers" });
      const qt = plain(s.question);
      T(sl, qt, { x: MX, y: Y0 - 0.1, w: W - 2 * MX, h: 0.55, fontSize: fit(qt, W - 2 * MX, 0.55, 20, 13), bold: true, color: col.muted, valign: "middle" });
      const order = shuffle(pairs.map((p) => p.right), s.id);
      const top = Y0 + 0.55, bot = H - (s.explain ? 1.25 : 0.65);
      const g = 0.13;
      const rh = Math.min(1.0, (bot - top - g * (pairs.length - 1)) / Math.max(1, pairs.length));
      const cw = (W - 2 * MX - 1.35) / 2;
      const pL = Math.min(20, ...pairs.map((p) => fit(plain(p.left), cw - 0.9, rh, 20, 12, 0.56))), pR = Math.min(20, ...pairs.map((p) => fit(plain(p.right), cw - 0.9, rh, 20, 12)));
      pairs.forEach((p, i) => vao(sl, i * 0.8, () => {
        const y = top + i * (rh + g);
        card(sl, MX, y, cw, rh, { r: 0.16, shadow: 0.7, fill: dark ? col.soft : col.pale });
        so(sl, i + 1, MX + 0.15, y + rh / 2 - 0.22, 0.44);
        T(sl, runs(p.left), { x: MX + 0.75, y, w: cw - 0.9, h: rh, fontSize: pL, valign: "middle", bold: true });
        const x2 = MX + cw + 1.35;
        card(sl, x2, y, cw, rh, { r: 0.16, shadow: 0.7 });
        so(sl, LET[i], x2 + 0.15, y + rh / 2 - 0.22, 0.44, gDeep());
        T(sl, runs(order[i][0]), { x: x2 + 0.75, y, w: cw - 0.9, h: rh, fontSize: pR, valign: "middle" });
      }));
      // Mỗi lần bấm hiện đáp án của một cặp.
      pairs.forEach((p, i) =>
        anim(sl, click(sl), "grow", () => {
          const y = top + i * (rh + g);
          const L = LET[order.findIndex((o) => o[1] === i)];
          T(sl, "→ " + L, { shape: S.roundRect, rectRadius: 0.24, x: MX + cw + 0.2, y: y + rh / 2 - 0.25, w: 0.95, h: 0.5, fill: { color: gOk() }, line: { type: "none" }, fontSize: 19, bold: true, color: "FFFFFF", align: "center", valign: "middle", margin: 0, shadow: shadow(0.5) });
        })
      );
      if (s.explain) anim(sl, click(sl), "rise", () => T(sl, plain(s.explain), { shape: S.roundRect, rectRadius: 0.18, x: MX, y: H - 1.15, w: W - 2 * MX, h: 0.62, fill: { color: gDeep() }, line: { type: "none" }, fontSize: fit(plain(s.explain), W - 2 * MX - 0.4, 0.62, 18, 11), color: "FFFFFF", valign: "middle", margin: 8 }));
      footer(sl, d.p, n);
    };
    R.order = (sl, d, n) => {
      const s = d.s;
      const items = arr(s.items).map((x) => (typeof x === "string" ? x : x.text));
      header(sl, s.phase, s.title, { chip: "Sắp xếp", icon: "layers" });
      const qt = plain(s.question);
      T(sl, qt, { x: MX, y: Y0 - 0.1, w: W - 2 * MX, h: 0.55, fontSize: fit(qt, W - 2 * MX, 0.55, 20, 13), bold: true, color: col.muted, valign: "middle" });
      const list = shuffle(items, s.id);
      const top = Y0 + 0.55, g = 0.13;
      const rh = Math.min(0.95, (H - 0.65 - top - g * (list.length - 1)) / Math.max(1, list.length));
      const cw = W - 2 * MX - 1.0;
      const pt = Math.min(21, ...list.map(([t]) => fit(plain(t), cw - 1.0, rh, 21, 12)));
      list.forEach(([t], i) => vao(sl, i * 0.8, () => {
        const y = top + i * (rh + g);
        card(sl, MX, y, cw, rh, { r: 0.16, shadow: 0.7 });
        so(sl, LET[i], MX + 0.16, y + rh / 2 - 0.23, 0.46, gDeep());
        T(sl, runs(t), { x: MX + 0.82, y, w: cw - 1.0, h: rh, fontSize: pt, valign: "middle" });
      }));
      // Bấm theo thứ tự đúng: số thứ tự hiện cạnh từng mục.
      items.forEach((t, pos) =>
        anim(sl, click(sl), "grow", () => {
          const i = list.findIndex((x) => x[1] === pos);
          const y = top + i * (rh + g);
          so(sl, pos + 1, W - MX - 0.75, y + rh / 2 - 0.34, 0.68, gOk());
        })
      );
      footer(sl, d.p, n);
    };
    /* --- Trò chơi trên một trang: Mảnh ghép bí ẩn, Hộp quà bí mật --- */
    // Sắc độ của cùng một bảng màu cho các ô trò chơi.
    const GCOL = [0, 1, 2, 3].map((i) => G(Mau.mix(t0.glow, t0.accOn, 0.45 + i * 0.18), Mau.mix(t0.accOn, t0.acc2, 0.3 + i * 0.23), 60));
    // Nội dung thẻ câu hỏi (để hiện trên thẻ bật lên) và dòng đáp án.
    function qCard(q) {
      const k = q.kind || "mcq";
      const lines = [];
      let ans = "";
      if (k === "tf") {
        arr(q.statements).forEach((x, j) => lines.push(`${"abcd"[j]}) ${plain(x.text).replace(/^[a-d]\)\s*/i, "")}`));
        ans = arr(q.statements).map((x, j) => `${"abcd"[j]}) ${x.answer ? "Đúng" : "Sai"}`).join("   ");
      } else if (k === "short") {
        ans = String(q.answer == null ? "" : q.answer) + (q.unit ? " " + q.unit : "");
      } else if (k === "fill") {
        const f = L360.fillParse(q.text);
        lines.push(f.parts.map((t, i) => plain(t) + (i < f.blanks.length ? ` (${i + 1}) ……… ` : "")).join(""));
        ans = f.blanks.map((b, i) => `(${i + 1}) ${plain(b.answer)}`).join("   ");
      } else if (k === "sort") {
        lines.push("Các mục: " + arr(q.items).map((x, i) => `${i + 1}. ${plain(x.text)}`).join("; "));
        lines.push("Nhóm: " + arr(q.groups).map(plain).join(" | "));
        ans = arr(q.groups).map((g, gi) => `${plain(g)}: ${arr(q.items).map((x, i) => (Number(x.group) === gi ? i + 1 : null)).filter((x) => x != null).join(", ")}`).join("   ");
      } else {
        arr(q.options).forEach((o, j) => lines.push(`${LET[j]}. ${plain(o)}`));
        const a = Number(q.answer) || 0;
        ans = `${LET[a]}. ${plain(arr(q.options)[a] || "")}`;
      }
      return { q: plain(q.q || ""), lines, ans };
    }
    // Thẻ câu hỏi bật lên: bấm mảnh/hộp (nút tt) → thẻ hiện; bấm thẻ lần 1 → đáp án (tiếng đúng); lần 2 → thẻ, đáp án và mảnh/hộp cùng biến mất.
    function popCard(sl, q, no, tt, ct, title) {
      const c = qCard(q);
      const cx = MX + 0.25, cy = 1.7, cw = W - 2 * MX - 0.5, ch = 4.25;
      const body = [{ text: `${title} ${no}`, options: { bold: true, color: t0.acc2, fontSize: 15, breakLine: true } }, { text: c.q, options: { bold: true, fontSize: 26, breakLine: !!c.lines.length } }].concat(
        c.lines.map((t, i) => ({ text: t, options: { fontSize: 21, breakLine: i < c.lines.length - 1, paraSpaceBefore: 4 } }))
      );
      const allTxt = [c.q].concat(c.lines).join("\n");
      const fs = fit(allTxt, cw - 0.6, ch - 0.9, 24, 12);
      roles(sl, [[`T${tt}.0`, "zoom"], [`T${ct}`, "button"], [`T${ct}.1`, "out"]], () =>
        T(sl, body.map((r, i) => (i === 0 ? r : Object.assign({}, r, { options: Object.assign({}, r.options, { fontSize: Math.min(r.options.fontSize, i === 1 ? fs + 2 : fs) }) }))), {
          shape: S.roundRect,
          rectRadius: 0.18,
          x: cx,
          y: cy,
          w: cw,
          h: ch,
          fill: { color: "FFFFFF" },
          line: { color: t0.glow, width: 4 },
          shadow: shadow(2.2),
          margin: 18,
          valign: "top",
          color: Mau.mix(t0.deep, "000000", 0.15)
        })
      );
      roles(sl, [[`T${ct}.0`, "zoomOk"], [`T${ct}.1`, "out"]], () =>
        T(sl, [{ text: "Đáp án:  ", options: { bold: true, color: "FFFFFF" } }, { text: c.ans, options: { bold: true, color: "FFFFFF" } }], {
          shape: S.roundRect,
          rectRadius: 0.14,
          x: cx,
          y: cy + ch + 0.1,
          w: cw,
          h: 0.62,
          fill: { color: gOk() },
          line: { type: "none" },
          fontSize: fit("Đáp án:  " + c.ans, cw - 0.4, 0.62, 20, 11),
          valign: "middle",
          margin: 10
        })
      );
    }
    R.puzzle = (sl, d, n) => {
      const s = d.s;
      header(sl, s.phase, s.title, { chip: "Mảnh ghép bí ẩn", icon: "grid" });
      const qs = d.qs;
      const nT = qs.length;
      const cols = nT <= 4 ? 2 : nT <= 6 ? 3 : nT <= 9 ? 3 : 4;
      const rows = Math.ceil(nT / cols);
      const bx = MX, by = Y0, bw = 7.9, bh = H - Y0 - 0.62;
      if (s.image && imgs[s.image]) img(sl, s.image, bx, by, bw, bh, { cover: true, r: 0.12 });
      else {
        box(sl, bx, by, bw, bh, { fill: gDeep(), line: "FFFFFF" });
        T(sl, "?", { x: bx, y: by, w: bw, h: bh, fontSize: 160, bold: true, color: "FFFFFF", transparency: 60, align: "center", valign: "middle" });
      }
      const kEnd = s.keyword && d.last ? 1 : 0;
      const tw = bw / cols, th = bh / Math.max(1, rows);
      const ts = qs.map((q, i) => ({ q, i, tt: trig(sl), ct: trig(sl) }));
      ts.forEach(({ i, tt, ct }) => {
        const x = bx + (i % cols) * tw, y = by + Math.floor(i / cols) * th;
        roles(sl, [[`T${tt}`, "button"], [`T${ct}.1`, "out"]].concat(kEnd ? [[kEnd, "out"]] : []), () =>
          T(sl, String(d.off + i + 1), { shape: S.rect, x, y, w: tw, h: th, fill: { color: GCOL[i % GCOL.length] }, line: { color: "FFFFFF", width: 3 }, fontSize: Math.min(60, th * 34), bold: true, color: "FFFFFF", align: "center", valign: "middle", margin: 0 })
        );
      });
      const rx = bx + bw + 0.35, rw = W - MX - rx;
      
      if (s.keyword || s.keyClue) {
        box(sl, rx, Y0, rw, 2.9, { fill: "FFFFFF", tr: 86, line: "FFFFFF", r: 0.24 });
        dot(sl, "image", rx + rw / 2 - 0.4, Y0 + 0.25, 0.8);
        const kc = plain(s.keyClue || "Bức tranh bí ẩn là gì?");
        T(sl, kc, { x: rx + 0.2, y: Y0 + 1.15, w: rw - 0.4, h: 1.6, fontSize: fit(kc, rw - 0.4, 1.6, 24, 14, 0.56), bold: true, color: "FFFFFF", align: "center", valign: "middle" });
      }
      if (kEnd) {
        const kw = plain(s.keyword);
        roles(sl, [[kEnd, "zoomOk"]], () =>
          T(sl, kw, { shape: S.roundRect, rectRadius: 0.16, x: bx + 0.5, y: by + bh / 2 - 0.55, w: bw - 1.0, h: 1.1, fill: { color: gOk() }, line: { color: "FFFFFF", width: 3 }, fontSize: fit(kw, bw - 1.2, 1.1, 36, 16), bold: true, color: "FFFFFF", align: "center", valign: "middle" })
        );
      }
      ts.forEach(({ q, i, tt, ct }) => popCard(sl, q, d.off + i + 1, tt, ct, "MẢNH GHÉP SỐ"));
      footer(sl, d.p, n);
    };
    R.gift = (sl, d, n) => {
      const s = d.s;
      header(sl, s.phase, s.title, { chip: "Hộp quà bí mật", icon: "star" });
      const qs = d.qs;
      const nB = qs.length;
      const cols = nB <= 4 ? nB : nB <= 8 ? 4 : nB <= 10 ? 5 : 6;
      const rows = Math.ceil(nB / cols);
      const gap = 0.3;
      const top = Y0, avH = H - top - 0.7;
      const bs = Math.min((W - 2 * MX - (cols - 1) * gap) / cols, (avH - (rows - 1) * gap) / rows);
      const x0 = (W - (cols * bs + (cols - 1) * gap)) / 2;
      const ts = qs.map((q, i) => ({ q, i, tt: trig(sl), ct: trig(sl) }));
      ts.forEach(({ i, tt, ct }) => {
        const x = x0 + (i % cols) * (bs + gap), y = top + Math.floor(i / cols) * (bs + gap);
        // Dưới hộp: dấu đã mở (hiện ra khi hộp biến mất).
        box(sl, x, y, bs, bs, { fill: "FFFFFF", tr: 88, line: "FFFFFF", dash: "dash", r: 0.2 });
        T(sl, `✓ ${d.off + i + 1}`, { x, y, w: bs, h: bs, fontSize: Math.min(32, bs * 16), bold: true, color: "7FE0AE", align: "center", valign: "middle" });
        roles(sl, [[`T${tt}`, "button"], [`T${ct}.1`, "out"]], () =>
          T(sl, [{ text: "🎁", options: { fontSize: Math.min(54, bs * 26), breakLine: true } }, { text: String(d.off + i + 1), options: { fontSize: Math.min(34, bs * 17), bold: true } }], {
            shape: S.roundRect,
            rectRadius: 0.18,
            x,
            y,
            w: bs,
            h: bs,
            fill: { color: GCOL[i % GCOL.length] },
            line: { color: "FFFFFF", width: 3 },
            shadow: shadow(1.2),
            color: "FFFFFF",
            align: "center",
            valign: "middle",
            margin: 0
          })
        );
      });
      ts.forEach(({ q, i, tt, ct }) => popCard(sl, q, d.off + i + 1, tt, ct, "HỘP QUÀ SỐ"));
      footer(sl, d.p, n);
    };
    R.rcv = (sl, d, n) => {
      const s = d.s;
      quang(sl, n);
      anim(sl, -1, "grow", () => {
        sl.addShape(S.ellipse, { x: W - 5.1, y: 1.45, w: 4.3, h: 4.3, fill: { color: gGold() }, line: { color: "FFE9B8", width: 6 }, shadow: shadow(2.5) });
        ic(sl, "bell", W - 4.2, 2.35, 2.5);
      });
      anim(sl, -2, "rise", () => T(sl, "RUNG CHUÔNG VÀNG", { x: MX, y: 0.85, w: 7.6, h: 1.1, fontFace: HFONT, fontSize: 48, bold: true, color: "FFD36B", valign: "middle" }));
      const qn = arr(s.questions).length;
      const rules = [`${qn} câu hỏi, mỗi câu ${Number(s.timer) || 20} giây`, "Hết giờ cùng giơ đáp án", "Sai thì dừng cuộc chơi và cổ vũ các bạn", "Người trụ lại cuối cùng rung chuông vàng"];
      rules.forEach((t, i) => anim(sl, -2, "riseR", () => {
        const y = 2.3 + i * 0.98;
        kinh(sl, MX, y, 7.2, 0.82);
        so(sl, i + 1, MX + 0.18, y + 0.17, 0.48, gGold());
        T(sl, t, { x: MX + 0.88, y, w: 6.2, h: 0.82, fontSize: 21, bold: true, color: "FFFFFF", valign: "middle" });
      }, 140 + i * 120));
      footer(sl, d.p, n);
    };
    R.flash = (sl, d, n) => {
      const s = d.s;
      header(sl, s.phase, s.title, { chip: `Thẻ ghi nhớ${d.part ? " " + d.part : ""}`, icon: "repeat" });
      const ps = arr(s.pairs).slice(d.off, d.off + 8);
      if (s.question) T(sl, plain(s.question), { x: MX, y: Y0 - 0.1, w: W - 2 * MX, h: 0.5, fontSize: fit(plain(s.question), W - 2 * MX, 0.5, 20, 13), bold: true, color: col.muted, valign: "middle" });
      const cols = ps.length <= 3 ? ps.length : 4;
      const rows = Math.ceil(ps.length / cols);
      const gap = 0.25, top = 2.4, avH = H - top - 0.7;
      const cw = (W - 2 * MX - (cols - 1) * gap) / cols, chh = (avH - (rows - 1) * gap) / rows;
      ps.forEach((p, i) => {
        const x = MX + (i % cols) * (cw + gap), y = top + Math.floor(i / cols) * (chh + gap);
        const t = trig(sl);
        const back = plain(p.right);
        roles(sl, [[`T${t}.0`, "zoom"]], () =>
          T(sl, back, { shape: S.roundRect, rectRadius: 0.16, x, y, w: cw, h: chh, fill: { color: "FFFFFF" }, line: { color: t0.accOn, width: 2.5 }, shadow: shadow(0.8), fontSize: fit(back, cw - 0.3, chh - 0.2, 22, 13), bold: true, color: t0.deep, align: "center", valign: "middle", margin: 8 })
        );
        const front = plain(p.left);
        roles(sl, [[`T${t}`, "button"], [`T${t}.0`, "out"]], () =>
          T(sl, [{ text: `${d.off + i + 1}\n`, options: { fontSize: 12, color: "FFFFFF" } }, { text: front, options: { bold: true } }], {
            shape: S.roundRect,
            rectRadius: 0.16,
            x,
            y,
            w: cw,
            h: chh,
            fill: { color: GCOL[i % GCOL.length] },
            line: { color: "FFFFFF", width: 2 },
            shadow: shadow(),
            fontSize: fit(front, cw - 0.3, chh - 0.5, 28, 14),
            color: "FFFFFF",
            align: "center",
            valign: "middle",
            margin: 8
          })
        );
      });
      footer(sl, d.p, n);
    };
    R.wheel = (sl, d, n) => {
      const s = d.s;
      header(sl, s.phase, s.title, { chip: "Vòng quay may mắn", icon: "repeat" });
      const items = arr(s.items);
      const lw = 5.6;
      const q = plain(s.question || "Bấm vào vòng quay để quay.");
      T(sl, q, { x: MX, y: Y0 - 0.05, w: lw, h: 0.85, fontSize: fit(q, lw, 0.85, 22, 13, 0.56), bold: true, valign: "middle" });
      hangY(sl, items.map((t) => plain(t)), MX, Y0 + 0.9, lw, HB - 0.95, { so: true, top: true, max: 20 });
      const sz = 4.9, wx = W - MX - sz - 0.4, wy = 2.0;
      const im = imgs["__wheel__" + s.id];
      // Mỗi lần bấm quay thêm một góc khác nhau → dừng ở ô khác nhau (10 lượt).
      const spins = Array.from({ length: 10 }, (_, j) => 360 * 3 + (u.hash(`${s.id}|${j}`) % 360) + 17);
      const t = trig(sl);
      if (im) roles(sl, spins.map((deg, j) => [`T${t}.${j}`, "spin", deg]), () => sl.addImage({ data: im.data.replace(/^data:/, ""), x: wx, y: wy, w: sz, h: sz }));
      else box(sl, wx, wy, sz, sz, { fill: col.soft });
      sl.addShape(S.triangle, { x: wx + sz / 2 - 0.28, y: wy - 0.3, w: 0.56, h: 0.55, rotate: 180, fill: { color: "D2453B" }, line: { color: "FFFFFF", width: 2 } });
      sl.addShape(S.ellipse, { x: wx + sz / 2 - 0.3, y: wy + sz / 2 - 0.3, w: 0.6, h: 0.6, fill: { color: "FFFFFF" }, line: { color: "0F2742", width: 3 } });
      anim(sl, `T${t}`, "button", () => sl.addShape(S.ellipse, { x: wx, y: wy, w: sz, h: sz, fill: { color: "FFFFFF", transparency: 100 }, line: { type: "none" } }));
      footer(sl, d.p, n);
    };
    R.stance = (sl, d, n) => {
      const s = d.s;
      header(sl, s.phase, s.title, { chip: "Bày tỏ quan điểm", icon: "users" });
      const q = plain(s.question);
      anim(sl, -1, "rise", () => {
        card(sl, MX, Y0, W - 2 * MX, 1.75, { fill: gDeep(), r: 0.24, shadow: 1.2 });
        T(sl, "“", { x: MX + 0.2, y: Y0 - 0.08, w: 1.1, h: 1.2, fontSize: 84, bold: true, fontFace: "Georgia", color: t0.glow, margin: 0 });
        T(sl, runs(s.question, { color: "FFFFFF" }), { x: MX + 1.2, y: Y0, w: W - 2 * MX - 1.6, h: 1.75, fontSize: fit(q, W - 2 * MX - 1.6, 1.65, 30, 15, 0.56), bold: true, color: "FFFFFF", valign: "middle" });
      });
      const op = arr(s.options);
      const g = 0.25;
      const cw = (W - 2 * MX - (op.length - 1) * g) / Math.max(1, op.length);
      const pt = Math.min(28, ...op.map((o) => fit(plain(o), cw - 0.4, 1.3, 28, 14, 0.58)));
      op.forEach((o, i) => vao(sl, i + 1, () => T(sl, plain(o), { shape: S.roundRect, rectRadius: 0.24, x: MX + i * (cw + g), y: Y0 + 2.0, w: cw, h: 1.45, fill: { color: GCOL[i % GCOL.length] }, line: { color: "FFFFFF", width: 1.5 }, shadow: shadow(), fontSize: pt, bold: true, color: "FFFFFF", align: "center", valign: "middle" }), "grow"));
      if (s.reasonPrompt) T(sl, plain(s.reasonPrompt), { x: MX, y: Y0 + 3.6, w: W - 2 * MX, h: 0.55, fontSize: 21, italic: true, color: col.muted, align: "center", valign: "middle" });
      if (s.conclusion) anim(sl, click(sl), "riseOk", () => {
        const c = plain(s.conclusion);
        T(sl, runs(s.conclusion, { color: "FFFFFF" }), { shape: S.roundRect, rectRadius: 0.24, x: MX, y: Y0 + 2.0, w: W - 2 * MX, h: 2.15, fill: { color: gOk() }, line: { color: "FFFFFF", width: 2 }, shadow: shadow(1.4), fontSize: fit(c, W - 2 * MX - 0.9, 2.0, 27, 14, 0.56), bold: true, valign: "middle", color: "FFFFFF", margin: 20 });
      });
      timerBar(sl, s.minutes);
      footer(sl, d.p, n);
    };
    R.kwl = (sl, d, n) => {
      const s = d.s;
      header(sl, s.phase, s.title, { chip: "Bảng KWL", icon: "grid" });
      const q = plain(s.question);
      T(sl, q, { x: MX, y: Y0 - 0.1, w: W - 2 * MX, h: 0.6, fontSize: fit(q, W - 2 * MX, 0.6, 23, 14, 0.56), bold: true, valign: "middle" });
      const K = [["K", "Em đã biết", "search"], ["W", "Em muốn biết", "cauHoi"], ["L", "Em đã học được", "ketLuan"]];
      const act = (i) => (s.stage === "l" ? i === 2 : i < 2);
      const g = 0.25, cw = (W - 2 * MX - 2 * g) / 3, y1 = Y0 + 0.65, ch = H - 1.1 - y1;
      K.forEach(([c, t, icn], i) => vao(sl, i, () => {
        const x = MX + i * (cw + g);
        card(sl, x, y1, cw, ch, { r: 0.24, shadow: act(i) ? 1.2 : 0.5, tr: act(i) ? 0 : 35 });
        T(sl, c, { shape: S.roundRect, rectRadius: 0.2, x: x + 0.22, y: y1 + 0.22, w: 0.8, h: 0.8, fill: { color: act(i) ? gAcc() : "AEB9C9" }, line: { type: "none" }, fontSize: 34, bold: true, color: "FFFFFF", align: "center", valign: "middle", margin: 0 });
        T(sl, t, { x: x + 1.15, y: y1 + 0.22, w: cw - 1.3, h: 0.8, fontSize: 21, bold: true, color: act(i) ? col.accent2 : col.muted, valign: "middle" });
        for (let k = 0; k < 4; k++) sl.addShape(S.line, { x: x + 0.3, y: y1 + 1.6 + (k * (ch - 1.95)) / 3, w: cw - 0.6, h: 0, line: { color: col.line, width: 1.25, dashType: "dash" } });
      }, "rise"));
      timerBar(sl, s.minutes);
      footer(sl, d.p, n);
    };

    // Ghi chú cho giáo viên (lời dẫn, đáp án).
    function notes(d) {
      const s = d.s;
      const out = [];
      if (s) {
        if (s.minutes) out.push(`Thời lượng: ${s.minutes} phút.`);
        const loi = d.pg && d.pg.loi;
        if (loi) out.push("Lời giảng: " + plain(loi));
        else if (s.script) out.push("Lời giảng: " + plain(s.script));
        if (s.instructions) out.push("Nhiệm vụ HS: " + plain(s.instructions));
      }
      if (d.k === "q" && L360.Khbd) out.push("Đáp án: " + L360.Khbd.qLine(d.q, d.i) + (d.q.explain ? "\nGiải thích: " + plain(d.q.explain) : ""));
      if ((d.k === "puzzle" || d.k === "gift") && L360.Khbd) {
        out.push(d.k === "puzzle" ? "Cách chơi: bấm mảnh ghép → thẻ câu hỏi hiện ra; bấm thẻ → đáp án; bấm thẻ lần nữa → mở mảnh ghép. Bấm ra ngoài (khi đã mở hết) → hiện từ khoá." : "Cách chơi: bấm hộp quà → thẻ câu hỏi; bấm thẻ → đáp án; bấm thẻ lần nữa → hộp được mở.");
        d.qs.forEach((q, i) => out.push(L360.Khbd.qLine(q, d.off + i)));
        if (d.s.keyword) out.push("Từ khoá bức tranh: " + plain(d.s.keyword));
      }
      if (d.k === "flash") out.push("Bấm vào từng thẻ để lật. " + arr(d.s.pairs).map((x, i) => `${i + 1}) ${plain(x.left)} – ${plain(x.right)}`).join("; "));
      if (d.k === "wheel") out.push("Bấm vào vòng quay để quay (mỗi lần bấm một lượt, 10 lượt khác nhau).");
      if (d.k === "page") L360.blocks.notes(d.pg).forEach((x) => out.push(`${x.title}: ${plain(x.text)}`));
      // Nguồn ảnh ghi trong phần ghi chú (không chèn lên trang chiếu).
      if (d.k === "page") {
        const cr = [];
        arr(d.pg.blocks).forEach((b) => (b.kind === "gallery" ? arr(b.images) : [b]).forEach((im) => im.credit && cr.push(`${plain(L360.shortCap ? L360.shortCap(im.caption || "Ảnh") : im.caption || "Ảnh")} – ${plain(im.credit)}`)));
        if (cr.length) out.push("Nguồn ảnh: " + cr.join("; "));
      }
      if (d.k === "cw" && !d.reveal) out.push("Đáp án: " + arr(s.rows).map((r, i) => `${i + 1}) ${r.answer}`).join("; ") + `; từ khoá ${s.keyword}`);
      if (s && s.ghiBai) out.push("HS ghi vở: " + plain(s.ghiBai));
      return L360.Math ? L360.Math.plain(out.join("\n")) : out.join("\n");
    }

    let animSeq = 0;
    pl.slides.forEach((d, i) => {
      if (opt.only && !opt.only.includes(i)) return;
      const mo = ["title", "phase", "end"].includes(d.k) || d.hero;
      const toi = mo || dark || d.nhan || ["q", "puzzle", "gift", "rcv"].includes(d.k);
      const sl = pptx.addSlide({ masterName: mo ? "MO" : toi ? "TOI" : "SANG" });
      sl._toi = toi;
      sl._no = i + 1;
      sl._click = 0;
      sl._trig = 0;
      sl._an = null;
      sl._roles = null;
      // Gắn tên đánh dấu hiệu ứng vào hình được vẽ khi đang trong anim(…).
      const tag = (o) =>
        sl._roles
          ? Object.assign({}, o, { objectName: `L360M|${sl._roles.map((r) => `${r[0]},${r[1]},${r[2] || 0}`).join(";")}|${++animSeq}` })
          : sl._an
          ? Object.assign({}, o, { objectName: `L360A|${sl._an.k}|${sl._an.fx}|${sl._an.dur}|${++animSeq}` })
          : o;
      ["addText", "addShape"].forEach((fn) => {
        const f = sl[fn].bind(sl);
        sl[fn] = (a, o) => f(a, tag(o || {}));
      });
      const fi = sl.addImage.bind(sl);
      sl.addImage = (o) => fi(tag(o));
      try {
        R[d.k](sl, d, i + 1);
      } catch (e) {
        console.warn("PPT slide lỗi", d.k, e);
        L360.Pptx._loi = (L360.Pptx._loi || []).concat([`${d.k}: ${e.message}`]);
        T(sl, "(Không dựng được trang này)", { x: MX, y: 3, w: 8, h: 1, fontSize: 18 });
      }
      const nt = notes(d);
      if (nt) sl.addNotes(nt);
    });
    // Loại chuyển cảnh cho từng trang (theo thứ tự trang trong tệp).
    const trans = pl.slides.filter((d, i) => !opt.only || opt.only.includes(i)).map(transKind);
    return { pptx, count: pl.slides.length, trans, maths, grads };
  }

  /* ---------- Hiệu ứng PowerPoint: dựng <p:transition> + <p:timing> từ các hình đã đánh dấu ----------
     Khoá hiệu ứng (k): số dương = lần bấm trên trang; số âm = tự chạy khi mở trang (-1, -2… nối tiếp nhau);
     "Tn.m" = chuỗi riêng của nút bấm (trigger) n, bước m (bấm nút lần 1 → bước 0, lần 2 → bước 1…).
     Hiệu ứng có hậu tố Ok/No phát tiếng đúng/sai (tệp WAV nhúng trong bài). */
  const DUR = { rise: 600, riseR: 600, riseL: 600, fall: 600, grow: 520, kb: 14000, fade: 500, wipe: 500, wipeL: 500, fly: 500, float: 700, zoom: 450, split: 500, wheel: 700, appear: 1, after: 1, out: 400, pop: 450 };
  const SND = { ok: { file: "l360-dung.wav", name: "dung.wav", rid: "rIdL360snd1" }, no: { file: "l360-sai.wav", name: "sai.wav", rid: "rIdL360snd2" } };
  const fxBase = (fx) => String(fx).replace(/(Ok|No)$/, "");
  const fxSnd = (fx) => (/Ok$/.test(fx) ? "ok" : /No$/.test(fx) ? "no" : "");
  function timingXml(items, buttons = {}) {
    // Mỗi hiệu ứng trên cùng một hình là một nhóm dựng riêng (grpId 0, 1, 2…) – như PowerPoint ghi.
    const gcount = {};
    items.forEach((it) => (it.grp = gcount[it.id] = gcount[it.id] == null ? 0 : gcount[it.id] + 1));
    let id = 2;
    const nid = () => ++id;
    const tgt = (spid) => `<p:tgtEl><p:spTgt spid="${spid}"/></p:tgtEl>`;
    const vis = (spid, val, delay) =>
      `<p:set><p:cBhvr><p:cTn id="${nid()}" dur="1" fill="hold"><p:stCondLst><p:cond delay="${delay || 0}"/></p:stCondLst></p:cTn>${tgt(spid)}<p:attrNameLst><p:attrName>style.visibility</p:attrName></p:attrNameLst></p:cBhvr><p:to><p:strVal val="${val}"/></p:to></p:set>`;
    const tav = (spid, attr, from, to, dur) =>
      `<p:anim calcmode="lin" valueType="num"><p:cBhvr additive="base"><p:cTn id="${nid()}" dur="${dur}" decel="100000" fill="hold"/>${tgt(spid)}<p:attrNameLst><p:attrName>${attr}</p:attrName></p:attrNameLst></p:cBhvr><p:tavLst><p:tav tm="0"><p:val>${from}</p:val></p:tav><p:tav tm="100000"><p:val>${to}</p:val></p:tav></p:tavLst></p:anim>`;
    const sv = (v) => `<p:strVal val="${v}"/>`;
    const filt = (spid, dir, filter, dur) => `<p:animEffect transition="${dir}" filter="${filter}"><p:cBhvr><p:cTn id="${nid()}" dur="${dur}"/>${tgt(spid)}</p:cBhvr></p:animEffect>`;
    const audio = (snd) => {
      const S = SND[snd];
      return S ? `<p:subTnLst><p:audio><p:cMediaNode vol="80000" showWhenStopped="0"><p:cTn id="${nid()}" display="0" masterRel="sameClick"><p:stCondLst><p:cond delay="0"/></p:stCondLst></p:cTn><p:tgtEl><p:sndTgt r:embed="${S.rid}" name="${S.name}"/></p:tgtEl></p:cMediaNode></p:audio></p:subTnLst>` : "";
    };
    const effect = (it, node) => {
      const fx = fxBase(it.fx);
      // Hiệu ứng vào trang: "dur" là độ trễ (ms) để các phần nối nhịp nhau.
      const tre = fx === "timer" || fx === "spin" ? 0 : Math.max(0, it.dur || 0);
      const head = (preset, cls, sub) => `<p:par><p:cTn id="${nid()}" presetID="${preset}" presetClass="${cls}" presetSubtype="${sub}" fill="hold" grpId="${it.grp || 0}" nodeType="${node}"><p:stCondLst><p:cond delay="${tre}"/></p:stCondLst><p:childTnLst>`;
      const tail = `</p:childTnLst>${audio(fxSnd(it.fx))}</p:cTn></p:par>`;
      const d = it.id;
      if (fx === "timer") {
        const ms = Math.max(1000, it.dur || 60000);
        return head(22, "exit", 2) + filt(d, "out", "wipe(right)", ms) + vis(d, "hidden", ms - 1) + tail;
      }
      if (fx === "spin") {
        // Vòng quay: quay thêm (dur) độ trong 3,2 giây, chậm dần rồi dừng.
        const by = Math.round((it.dur || 1440) * 60000);
        return `<p:par><p:cTn id="${nid()}" presetID="8" presetClass="emph" presetSubtype="0" fill="hold" grpId="${it.grp || 0}" nodeType="${node}"><p:stCondLst><p:cond delay="0"/></p:stCondLst><p:childTnLst><p:animRot by="${by}"><p:cBhvr><p:cTn id="${nid()}" dur="3200" decel="85000" fill="hold"/>${tgt(d)}<p:attrNameLst><p:attrName>r</p:attrName></p:attrNameLst></p:cBhvr></p:animRot></p:childTnLst>${audio(fxSnd(it.fx))}</p:cTn></p:par>`;
      }
      if (fx === "out") return head(10, "exit", 0) + filt(d, "out", "fade", DUR.out) + vis(d, "hidden", DUR.out - 1) + tail;
      if (fx === "appear" || fx === "after") return head(1, "entr", 0) + vis(d, "visible") + tail;
      if (fx === "kb")
        return `<p:par><p:cTn id="${nid()}" presetID="6" presetClass="emph" presetSubtype="0" fill="hold" grpId="${it.grp || 0}" nodeType="${node}"><p:stCondLst><p:cond delay="0"/></p:stCondLst><p:childTnLst><p:animScale><p:cBhvr><p:cTn id="${nid()}" dur="${DUR.kb}" fill="hold"/>${tgt(d)}</p:cBhvr><p:by x="110000" y="110000"/></p:animScale></p:childTnLst></p:cTn></p:par>`;
      if (["rise", "riseR", "riseL", "fall"].includes(fx)) {
        const ax = fx === "riseR" ? "#ppt_x+.045" : fx === "riseL" ? "#ppt_x-.045" : "#ppt_x", ay = fx === "rise" ? "#ppt_y+.06" : fx === "fall" ? "#ppt_y-.06" : "#ppt_y";
        return head(42, "entr", 0) + vis(d, "visible") + filt(d, "in", "fade", DUR.rise) + tav(d, "ppt_x", sv(ax), sv("#ppt_x"), DUR.rise) + tav(d, "ppt_y", sv(ay), sv("#ppt_y"), DUR.rise) + tail;
      }
      if (fx === "grow")
        return head(53, "entr", 16) + vis(d, "visible") + tav(d, "ppt_w", sv("#ppt_w*0.82"), sv("#ppt_w"), DUR.grow) + tav(d, "ppt_h", sv("#ppt_h*0.82"), sv("#ppt_h"), DUR.grow) + filt(d, "in", "fade", DUR.grow) + tail;
      if (fx === "wipe") return head(22, "entr", 4) + vis(d, "visible") + filt(d, "in", "wipe(down)", DUR.wipe) + tail;
      if (fx === "wipeL") return head(22, "entr", 8) + vis(d, "visible") + filt(d, "in", "wipe(left)", DUR.wipeL) + tail;
      if (fx === "split") return head(16, "entr", 21) + vis(d, "visible") + filt(d, "in", "barn(inVertical)", DUR.split) + tail;
      if (fx === "wheel") return head(21, "entr", 1) + vis(d, "visible") + filt(d, "in", "wheel(1)", DUR.wheel) + tail;
      if (fx === "fly") return head(2, "entr", 4) + vis(d, "visible") + tav(d, "ppt_x", sv("#ppt_x"), sv("#ppt_x"), DUR.fly) + tav(d, "ppt_y", sv("1+#ppt_h/2"), sv("#ppt_y"), DUR.fly) + tail;
      if (fx === "float")
        return head(42, "entr", 0) + vis(d, "visible") + filt(d, "in", "fade", DUR.float) + tav(d, "ppt_x", sv("#ppt_x"), sv("#ppt_x"), DUR.float) + tav(d, "ppt_y", sv("#ppt_y+.1"), sv("#ppt_y"), DUR.float) + tail;
      if (fx === "zoom" || fx === "pop")
        return head(53, "entr", 16) + vis(d, "visible") + tav(d, "ppt_w", `<p:fltVal val="0"/>`, sv("#ppt_w"), DUR.zoom) + tav(d, "ppt_h", `<p:fltVal val="0"/>`, sv("#ppt_h"), DUR.zoom) + filt(d, "in", "fade", DUR.zoom) + tail;
      return head(10, "entr", 0) + vis(d, "visible") + filt(d, "in", "fade", DUR.fade) + tail;
    };
    const len = (g) => Math.max(1, ...g.map((x) => (fxBase(x.fx) === "timer" ? Math.max(1000, x.dur || 60000) : fxBase(x.fx) === "spin" ? 3200 : fxBase(x.fx) === "kb" ? 200 : (DUR[fxBase(x.fx)] || 500) + (x.dur || 0))));
    // Một nhóm bấm: các hiệu ứng chạy ngay (bấm/cùng lúc) rồi các hiệu ứng "sau" (chờ hiệu ứng trước xong).
    const group = (g, start) => {
      const now = g.filter((x) => x.fx !== "after");
      const later = g.filter((x) => x.fx === "after");
      const outer = nid();
      let inner = "";
      if (now.length) inner += `<p:par><p:cTn id="${nid()}" fill="hold"><p:stCondLst><p:cond delay="0"/></p:stCondLst><p:childTnLst>${now.map((x, i) => effect(x, i ? "withEffect" : "clickEffect")).join("")}</p:childTnLst></p:cTn></p:par>`;
      if (later.length) {
        const wait = now.length ? len(now) : 0;
        inner += `<p:par><p:cTn id="${nid()}" fill="hold"><p:stCondLst><p:cond delay="${wait}"/></p:stCondLst><p:childTnLst>${later.map((x, i) => effect(x, i ? "withEffect" : now.length ? "afterEffect" : "clickEffect")).join("")}</p:childTnLst></p:cTn></p:par>`;
      }
      return `<p:par><p:cTn id="${outer}" fill="hold"><p:stCondLst><p:cond delay="${start}"/></p:stCondLst><p:childTnLst>${inner}</p:childTnLst></p:cTn></p:par>`;
    };
    // Chuỗi tự chạy khi mở trang: các nhóm nối tiếp nhau (sau hiệu ứng trước).
    const autoChain = (groups) => {
      let t = 0;
      const pars = groups
        .map((g) => {
          const x = `<p:par><p:cTn id="${nid()}" fill="hold"><p:stCondLst><p:cond delay="${t}"/></p:stCondLst><p:childTnLst>${g.map((e, i) => effect(e, i ? "withEffect" : "afterEffect")).join("")}</p:childTnLst></p:cTn></p:par>`;
          t += len(g);
          return x;
        })
        .join("");
      return `<p:par><p:cTn id="${nid()}" fill="hold"><p:stCondLst><p:cond delay="indefinite"/><p:cond evt="onBegin" delay="0"><p:tn val="2"/></p:cond></p:stCondLst><p:childTnLst>${pars}</p:childTnLst></p:cTn></p:par>`;
    };
    const byK = {};
    const byT = {};
    items.forEach((it) => {
      const m = String(it.k).match(/^T(\d+)\.(\d+)$/);
      if (m) {
        if (!buttons[m[1]]) return;
        const t = (byT[m[1]] = byT[m[1]] || {});
        (t[m[2]] = t[m[2]] || []).push(it);
      } else (byK[it.k] = byK[it.k] || []).push(it);
    });
    const keys = Object.keys(byK).map(Number);
    const autoK = keys.filter((k) => k < 0).sort((a, b) => b - a);
    const clickK = keys.filter((k) => k > 0).sort((a, b) => a - b);
    const mainXml =
      autoK.length || clickK.length
        ? `<p:seq concurrent="1" nextAc="seek"><p:cTn id="2" dur="indefinite" nodeType="mainSeq"><p:childTnLst>${autoK.length ? autoChain(autoK.map((k) => byK[k])) : ""}${clickK.map((k) => group(byK[k], "indefinite")).join("")}</p:childTnLst></p:cTn><p:prevCondLst><p:cond evt="onPrev" delay="0"><p:tgtEl><p:sldTgt/></p:tgtEl></p:cond></p:prevCondLst><p:nextCondLst><p:cond evt="onNext" delay="0"><p:tgtEl><p:sldTgt/></p:tgtEl></p:cond></p:nextCondLst></p:seq>`
        : "";
    // Mỗi nút bấm là một chuỗi riêng: bấm nút lần 1 chạy bước 0, lần 2 chạy bước 1…
    const trigXml = Object.keys(byT)
      .sort((a, b) => a - b)
      .map((t) => {
        const b = `<p:tgtEl><p:spTgt spid="${buttons[t]}"/></p:tgtEl>`;
        const steps = Object.keys(byT[t]).map(Number).sort((a, c) => a - c);
        return `<p:seq concurrent="1" nextAc="seek"><p:cTn id="${nid()}" restart="whenNotActive" fill="hold" evtFilter="cancelBubble" nodeType="interactiveSeq"><p:stCondLst><p:cond evt="onClick" delay="0">${b}</p:cond></p:stCondLst><p:endSync evt="end" delay="0"><p:rtn val="all"/></p:endSync><p:childTnLst>${steps
          .map((st, i) => group(byT[t][st], i ? "indefinite" : "0"))
          .join("")}</p:childTnLst></p:cTn><p:nextCondLst><p:cond evt="onClick" delay="0">${b}</p:cond></p:nextCondLst></p:seq>`;
      })
      .join("");
    // Mỗi hình có chữ được hiệu ứng xuất hiện/nhấn mạnh: một mục bldP (không trùng).
    const bld = items.filter((x) => x.sp && !["spin", "kb"].includes(fxBase(x.fx))).map((x) => `<p:bldP spid="${x.id}" grpId="${x.grp || 0}" animBg="1"/>`);
    return `<p:timing><p:tnLst><p:par><p:cTn id="1" dur="indefinite" restart="never" nodeType="tmRoot"><p:childTnLst>${mainXml}${trigXml}</p:childTnLst></p:cTn></p:par></p:tnLst>${
      bld.length ? `<p:bldLst>${bld.join("")}</p:bldLst>` : ""
    }</p:timing>`;
  }
  /* Chuyển cảnh theo loại trang: hiệu ứng PowerPoint 2010+ (p14), bản PowerPoint cũ/LibreOffice dùng hiệu ứng dự phòng. */
  // Trong cùng một mạch bài: Morph (PowerPoint 2019, 365) – tiêu đề, ảnh, quầng sáng, thanh tiến độ trượt liền mạch sang trang sau.
  // Mở phần mới: chuyển cảnh riêng. Bản PowerPoint cũ và phần mềm khác tự dùng hiệu ứng mờ dần/đẩy trang.
  const TRANS = {
    title: ["fade"],
    goals: ["morph", 900],
    phase: ["reveal", ' dir="r"', 1100, "fade"],
    hero: ["pan", ' dir="l"', 900, "push"],
    page1: ["morph", 1000],
    page: ["morph", 900],
    q: ["morph", 800],
    game: ["flythrough", "", 900, "fade"],
    task: ["morph", 900],
    recap: ["morph", 1000],
    end: ["fade"]
  };
  const FALLBACK = { fade: "<p:fade/>", push: '<p:push dir="l"/>' };
  const MC = 'xmlns:mc="http://schemas.openxmlformats.org/markup-compatibility/2006"', P14 = 'xmlns:p14="http://schemas.microsoft.com/office/powerpoint/2010/main"';
  function transitionXml(kind) {
    const t = TRANS[kind] || ["fade"];
    if (t[0] === "fade") return `<mc:AlternateContent ${MC}><mc:Choice ${P14} Requires="p14"><p:transition spd="med" p14:dur="900"><p:fade/></p:transition></mc:Choice><mc:Fallback><p:transition spd="med"><p:fade/></p:transition></mc:Fallback></mc:AlternateContent>`;
    if (t[0] === "morph") return `<mc:AlternateContent ${MC}><mc:Choice xmlns:p159="http://schemas.microsoft.com/office/powerpoint/2015/09/main" Requires="p159"><p:transition spd="slow" ${P14} p14:dur="${t[1]}"><p159:morph option="byObject"/></p:transition></mc:Choice><mc:Fallback><p:transition spd="med"><p:fade/></p:transition></mc:Fallback></mc:AlternateContent>`;
    return `<mc:AlternateContent ${MC}><mc:Choice ${P14} Requires="p14"><p:transition spd="slow" p14:dur="${t[2]}"><p14:${t[0]}${t[1]}/></p:transition></mc:Choice><mc:Fallback><p:transition spd="med">${FALLBACK[t[3]] || FALLBACK.fade}</p:transition></mc:Fallback></mc:AlternateContent>`;
  }
  async function soundData() {
    const out = {};
    await Promise.all(
      Object.entries({ ok: "assets/sound/dung.wav", no: "assets/sound/sai.wav" }).map(async ([k, src]) => {
        try {
          const r = await fetch(src);
          if (r.ok) out[k] = await r.arrayBuffer();
        } catch (e) {}
      })
    );
    return out;
  }
  // Tô chuyển sắc (mã đánh dấu FE00xx) và khung ảnh bo góc, viền sáng, bóng mềm (đánh dấu trong mô tả ảnh).
  function trangTri(xml, grads) {
    const gradXml = (k) => {
      const [c1, c2, ang, a1, a2] = (grads[parseInt(k, 16)] || "888888|888888|0|100|100").split("|");
      const st = (p, c, a) => `<a:gs pos="${p}"><a:srgbClr val="${c}">${Number(a) < 100 ? `<a:alpha val="${a * 1000}"/>` : ""}</a:srgbClr></a:gs>`;
      return `<a:gradFill rotWithShape="1"><a:gsLst>${st(0, c1, a1)}${st(100000, c2, a2)}</a:gsLst><a:lin ang="${Number(ang) * 60000}" scaled="0"/></a:gradFill>`;
    };
    xml = xml.replace(/<a:solidFill><a:srgbClr val="FE00([0-9A-F]{2})"(?:\/>|>[\s\S]*?<\/a:srgbClr>)<\/a:solidFill>/g, (m, k) => gradXml(k));
    return xml.replace(/<p:pic>[\s\S]*?<\/p:pic>/g, (pic) => {
      const m = pic.match(/descr="L360F\|([\d.]+)\|(\d)\|(\d)\|([^"]*)"/);
      if (!m) return pic;
      const adj = Math.min(50000, Math.round(Number(m[1]) * 100000));
      const ln = m[2] === "1" ? `<a:ln w="38100"><a:solidFill><a:srgbClr val="FFFFFF"/></a:solidFill></a:ln>` : "";
      const sh = m[3] === "1" ? `<a:effectLst><a:outerShdw blurRad="215900" dist="76200" dir="5400000" algn="t" rotWithShape="0"><a:srgbClr val="0B1220"><a:alpha val="26000"/></a:srgbClr></a:outerShdw></a:effectLst>` : "";
      return pic
        .replace(m[0], `descr="${m[4]}"`)
        .replace(/<a:prstGeom prst="rect">\s*<a:avLst\/>\s*<\/a:prstGeom>/, `<a:prstGeom prst="roundRect"><a:avLst><a:gd name="adj" fmla="val ${adj}"/></a:avLst></a:prstGeom>${ln}${sh}`);
    });
  }
  // Công thức: thay chỗ đánh dấu bằng công thức gốc của PowerPoint (sửa được); máy không hỗ trợ thì hiện dạng chữ thường.
  function congThuc(xml, maths) {
    if (!maths.length || xml.indexOf("\uE010") < 0) return xml;
    const RUN = /<a:r>\s*(<a:rPr[\s\S]*?(?:<\/a:rPr>|\/>))?\s*<a:t>([^<]*)<\/a:t>\s*<\/a:r>/g;
    const chu = (s) => s.replace(/\uE010(\d+)\uE011/g, (m, i) => u.esc(L360.Math.text(maths[Number(i)])));
    const goc = (shape) =>
      shape.replace(RUN, (m, rpr, t) => {
        const k = t.match(/^\uE010(\d+)\uE011$/);
        if (!k) return m;
        const r = rpr || "";
        const sz = (r.match(/ sz="(\d+)"/) || [])[1] || "2000";
        const b = / b="1"/.test(r) ? ' b="1"' : "";
        const fill = (r.match(/<a:solidFill>[\s\S]*?<\/a:solidFill>/) || [""])[0];
        const p = `<a:rPr lang="en-US" sz="${sz}"${b}>${fill}<a:latin typeface="Cambria Math" panose="02040503050406030204" pitchFamily="18" charset="0"/></a:rPr>`;
        const om = L360.Math.omml(maths[Number(k[1])]).replace(/<m:r>((?:<m:rPr>[\s\S]*?<\/m:rPr>)?)/g, (q, mr) => `<m:r>${mr}${p}`);
        return `<a14:m><m:oMath xmlns:m="http://schemas.openxmlformats.org/officeDocument/2006/math">${om}</m:oMath></a14:m>`;
      });
    return xml.replace(/<p:sp>[\s\S]*?<\/p:sp>|<p:graphicFrame>[\s\S]*?<\/p:graphicFrame>/g, (sp) =>
      sp.indexOf("\uE010") < 0 ? sp : `<mc:AlternateContent ${MC}><mc:Choice xmlns:a14="http://schemas.microsoft.com/office/drawing/2010/main" Requires="a14">${goc(sp)}</mc:Choice><mc:Fallback>${chu(sp)}</mc:Fallback></mc:AlternateContent>`
    );
  }
  // Ảnh trùng (nền, biểu tượng, quầng sáng dùng nhiều trang) chỉ lưu một lần → tệp nhẹ, mở nhanh.
  async function gopAnh(zip) {
    const seen = {};
    const doi = {};
    for (const f of Object.keys(zip.files).filter((x) => /^ppt\/media\/.+\.(png|jpe?g|gif)$/i.test(x))) {
      const d = await zip.file(f).async("uint8array");
      let h = 2166136261 ^ d.length;
      const step = Math.max(1, Math.floor(d.length / 20000));
      for (let i = 0; i < d.length; i += step) h = Math.imul(h ^ d[i], 16777619);
      const k = `${d.length}|${h >>> 0}|${f.split(".").pop().toLowerCase()}`;
      if (seen[k]) (doi[f.replace("ppt/", "../")] = seen[k].replace("ppt/", "../")), zip.remove(f);
      else seen[k] = f;
    }
    if (!Object.keys(doi).length) return;
    for (const f of Object.keys(zip.files).filter((x) => /^ppt\/(slides|slideLayouts|slideMasters)\/_rels\/.+\.rels$/.test(x))) {
      const x = await zip.file(f).async("string");
      const y = x.replace(/Target="(\.\.\/media\/[^"]+)"/g, (m, t) => (doi[t] ? `Target="${doi[t]}"` : m));
      if (y !== x) zip.file(f, y);
    }
  }
  async function animateZip(buf, opt = {}) {
    const zip = await window.JSZip.loadAsync(buf);
    await gopAnh(zip);
    const files = Object.keys(zip.files)
      .filter((f) => /^ppt\/slides\/slide\d+\.xml$/.test(f))
      .sort((a, b) => Number(a.match(/(\d+)\.xml$/)[1]) - Number(b.match(/(\d+)\.xml$/)[1]));
    const sounds = opt.sounds || {};
    const usedSnd = new Set();
    let total = 0;
    for (const f of files) {
      const no = Number(f.match(/(\d+)\.xml$/)[1]);
      let xml = await zip.file(f).async("string");
      // Id hình phải duy nhất trong một trang (PptxGenJS đôi khi cấp trùng id cho bảng) – trùng là PowerPoint báo lỗi cần sửa tệp.
      let nid = 0;
      xml = xml.replace(/<p:cNvPr id="\d+"/g, () => `<p:cNvPr id="${++nid}"`);
      xml = xml.replace(/<a:p>[\s\S]*?<\/a:p>/g, (q) => { let i = 0; return q.replace(/<a:pPr(?:\s[^>]*)?(?:\/>|>[\s\S]*?<\/a:pPr>)/g, (m, o) => (i++ === 0 && o === 5 ? m : "")); });
      xml = trangTri(xml, opt.grads || []);
      const items = [];
      const buttons = {};
      xml = xml.replace(/<p:cNvPr id="(\d+)" name="L360A\|([\w.-]+)\|(\w+)\|(\d+)\|(\d+)"/g, (m, id, k, fx, dur, seq, off) => {
        // PowerPoint chỉ ghi bldP cho hình có chữ; hình không có chữ, ảnh, đường nối thì không.
        const before = xml.slice(Math.max(0, off - 400), off);
        const isSp = before.lastIndexOf("<p:sp>") > Math.max(before.lastIndexOf("<p:pic>"), before.lastIndexOf("<p:cxnSp>"));
        const end = xml.indexOf("</p:sp>", off);
        const body = isSp && end > 0 ? xml.slice(off, end) : "";
        const sp = isSp && /<a:t>[^<]*\S[^<]*<\/a:t>/.test(body) && body.indexOf("<p:pic>") < 0;
        if (fx === "button") {
          const t = String(k).replace(/^T/, "");
          buttons[t] = id;
          return `<p:cNvPr id="${id}" name="Nút bấm ${t}"`;
        }
        items.push({ id, k, fx, dur: Number(dur), sp });
        if (fxSnd(fx) && sounds[fxSnd(fx)]) usedSnd.add(fxSnd(fx));
        return `<p:cNvPr id="${id}" name="${/^T/.test(k) ? "Nút " + String(k).replace(/^T/, "") : "Hiệu ứng " + k}.${seq}"`;
      });
      xml = xml.replace(/<p:cNvPr id="(\d+)" name="L360M\|([^"|]+)\|(\d+)"/g, (m, id, list, seq, off) => {
        const before = xml.slice(Math.max(0, off - 400), off);
        const isSp = before.lastIndexOf("<p:sp>") > Math.max(before.lastIndexOf("<p:pic>"), before.lastIndexOf("<p:cxnSp>"));
        const end = xml.indexOf("</p:sp>", off);
        const body = isSp && end > 0 ? xml.slice(off, end) : "";
        const sp = isSp && /<a:t>[^<]*\S[^<]*<\/a:t>/.test(body) && body.indexOf("<p:pic>") < 0;
        let nm = "";
        list.split(";").forEach((r) => {
          const [k, fx, dur] = r.split(",");
          if (fx === "button") {
            buttons[String(k).replace(/^T/, "")] = id;
            nm = nm || `Nút bấm ${String(k).replace(/^T/, "")}`;
          } else {
            items.push({ id, k, fx, dur: Number(dur) || 0, sp });
            if (fxSnd(fx) && sounds[fxSnd(fx)]) usedSnd.add(fxSnd(fx));
          }
        });
        return `<p:cNvPr id="${id}" name="${nm || "Hình động"} ${seq}"`;
      });
      // Âm thanh: chỉ giữ hiệu ứng có tệp âm thanh thật; gắn quan hệ âm thanh vào trang.
      const need = [...new Set(items.map((x) => fxSnd(x.fx)).filter((x) => x && sounds[x]))];
      items.forEach((x) => fxSnd(x.fx) && !sounds[fxSnd(x.fx)] && (x.fx = fxBase(x.fx)));
      if (need.length) {
        const rf = `ppt/slides/_rels/slide${no}.xml.rels`;
        let rels = zip.file(rf) ? await zip.file(rf).async("string") : `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"></Relationships>`;
        need.forEach((k) => {
          if (rels.indexOf(`Id="${SND[k].rid}"`) < 0) rels = rels.replace("</Relationships>", `<Relationship Id="${SND[k].rid}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/audio" Target="../media/${SND[k].file}"/></Relationships>`);
        });
        zip.file(rf, rels);
      }
      xml = congThuc(xml, opt.maths || []);
      const tr = transitionXml(opt.trans ? opt.trans[no - 1] : "");
      const tm = items.length ? timingXml(items, buttons) : "";
      total += items.length;
      xml = xml.replace(/<\/p:clrMapOvr>/, `</p:clrMapOvr>${tr}${tm}`);
      zip.file(f, xml);
    }
    if (usedSnd.size) {
      usedSnd.forEach((k) => zip.file(`ppt/media/${SND[k].file}`, sounds[k]));
      const ct = "[Content_Types].xml";
      let x = await zip.file(ct).async("string");
      if (!/Extension="wav"/i.test(x)) x = x.replace(/<Types([^>]*)>/, `<Types$1><Default Extension="wav" ContentType="audio/wav"/>`);
      zip.file(ct, x);
    }
    // Bỏ các mục thư mục trong gói (một số dịch vụ đám mây không mở được tệp có mục thư mục).
    Object.keys(zip.files).forEach((k) => zip.files[k].dir && delete zip.files[k]);
    return { blob: await zip.generateAsync({ type: "blob", mimeType: "application/vnd.openxmlformats-officedocument.presentationml.presentation", compression: "DEFLATE" }), total };
  }

  async function blobOf(packs, opt = {}) {
    const { pptx, count, trans, maths, grads } = await build(packs, opt);
    const buf = await pptx.write({ outputType: "arraybuffer" });
    const { blob } = await animateZip(buf, { trans, maths, grads, sounds: await soundData() });
    return { blob, count };
  }
  function fileName(packs) {
    const p = plan(packs).packs[0];
    const b = p.bai || {};
    const cut = (t, n) => (t.length <= n ? t : t.slice(0, n).replace(/\s+\S*$/, "").replace(/[\s.,;:–-]+$/, ""));
    return `${b.so ? "Bài " + b.so + " - " : ""}${cut((b.ten || p.title).replace(/[\\/:*?"<>|]+/g, " "), 90)}${packs.length === 1 && p.tiet.tong > 1 ? ` - Tiết ${p.tiet.so}` : ""}.pptx`;
  }
  async function download(packs, opt = {}) {
    const { blob, count } = await blobOf(packs, opt);
    u.downloadBlob(opt.fileName || fileName(packs), blob);
    return count;
  }

  L360.Pptx = { plan, build, blob: (p, o) => blobOf(p, o).then((r) => r.blob), fileName, download, fit, animateZip, timingXml, transitionXml, soundData };
})();
