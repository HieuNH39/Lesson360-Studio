/* Gói bài học (lesson pack) – định dạng chung giữa trợ lý AI, Studio, thư viện và lớp học.
   Bản 2 (l360-pack/2): mỗi gói là MỘT TIẾT của một bài SGK (Bài X – Tiết Y/Z), có phong cách thiết kế,
   mỗi bước gắn một pha: khởi động – hình thành kiến thức – luyện tập – vận dụng. */
(function () {
  const L360 = window.L360;
  const u = L360.u;
  L360.types = {};
  L360.typeOrder = [];
  L360.registerType = (def) => {
    L360.types[def.type] = def;
    if (!L360.typeOrder.includes(def.type)) L360.typeOrder.push(def.type);
  };
  L360.packs = L360.packs || []; // bài mẫu đăng kí từ thư mục packs/

  const DEFAULT_GROUP_NAMES = ["Nhóm 1", "Nhóm 2", "Nhóm 3", "Nhóm 4", "Nhóm 5", "Nhóm 6"];
  const GROUP_COLORS = ["#2F6FDB", "#E8930C", "#1E8E5A", "#D2453B", "#0C9A9A", "#8A5A2B"];

  // Bốn pha của tiến trình dạy học (CV 5512).
  const PHASES = [
    { id: "khoi-dong", name: "Khởi động", short: "KĐ" },
    { id: "hinh-thanh", name: "Hình thành kiến thức", short: "HT" },
    { id: "luyen-tap", name: "Luyện tập", short: "LT" },
    { id: "van-dung", name: "Vận dụng", short: "VD" }
  ];
  const PH_IDX = Object.fromEntries(PHASES.map((p, i) => [p.id, i]));
  const PH_ALIAS = { "mo-dau": "khoi-dong", "khoi-dong": "khoi-dong", kd: "khoi-dong", "hinh-thanh-kien-thuc": "hinh-thanh", "hinh-thanh": "hinh-thanh", ht: "hinh-thanh", "luyen-tap": "luyen-tap", lt: "luyen-tap", "van-dung": "van-dung", vd: "van-dung" };
  L360.PHASES = PHASES;
  L360.phase = (id) => PHASES.find((p) => p.id === id) || PHASES[1];

  /* Rải đều đáp án đúng của câu nhiều lựa chọn (A/B/C/D) – trợ lý AI hay để đáp án ở A.
     Ổn định theo nội dung: gọi lại nhiều lần cho cùng kết quả, nên giáo án Word, PowerPoint và bài dạy online luôn khớp.
     Không xáo câu có phương án dẫn chiếu ("Cả A và B", "Tất cả các ý trên"); câu toàn số/năm thì xếp tăng dần. */
  const REF_OPT = /(cả\s+[A-H]\s*(và|,|lẫn)|[A-H]\s+và\s+[A-H]\b|(tất\s+)?cả\s+(các\s+)?(phương án|đáp án|ý|câu)\s*(trên|đều)|các\s+(phương án|đáp án|ý)\s+trên|không\s+(có\s+)?(phương án|đáp án|ý)\s+nào|tất cả đều|đều (đúng|sai)$)/i;
  const NUM_OPT = /^\s*(?:năm\s+|khoảng\s+|thế kỉ\s+)?[-–]?\d[\d.,]*(?:\s*(?:%|km²?|m|kg|tấn|năm|tuổi|người|triệu|nghìn|tỉ|lần|ngày))?\s*(?:TCN|SCN)?\s*\.?$/i;
  const numVal = (t) => {
    const m = String(t).replace(/\.(?=\d{3}\b)/g, "").replace(",", ".").match(/-?\d+(?:\.\d+)?/);
    const v = m ? Number(m[0]) : 0;
    return /TCN/i.test(t) ? -v : v;
  };
  L360.balanceMcq = (qs, seed) => {
    const list = (qs || []).filter((q) => {
      if (!q || typeof q !== "object" || (q.kind && q.kind !== "mcq") || !Array.isArray(q.options)) return false;
      const n = q.options.length;
      const a = Number(q.answer);
      return n >= 3 && n <= 6 && q.answer != null && q.answer !== "" && Number.isInteger(a) && a >= 0 && a < n && q.options.every((o) => typeof o === "string" && o.trim());
    });
    const rel = (q, map) => {
      if (typeof q.explain !== "string" || !q.explain) return;
      q.explain = q.explain.replace(/((?:[Đđ]áp án|[Pp]hương án|[Ll]ựa chọn|[Cc]họn|[Ýý])\s+)([A-H])(?![\p{L}\p{N}])/gu, (m, pre, L) => {
        const i = "ABCDEFGH".indexOf(L.toUpperCase());
        return map[i] != null ? pre + "ABCDEFGH"[map[i]] : m;
      });
    };
    const free = [];
    list.forEach((q) => {
      if (q.options.some((o) => REF_OPT.test(o))) return;
      if (q.options.every((o) => NUM_OPT.test(o))) {
        // Phương án là số/năm: xếp tăng dần (theo thói quen ra đề), đáp án đi theo.
        const idx = q.options.map((o, i) => i).sort((x, y) => numVal(q.options[x]) - numVal(q.options[y]) || x - y);
        const map = [];
        idx.forEach((oi, ni) => (map[oi] = ni));
        q.answer = map[Number(q.answer)];
        q.options = idx.map((i) => q.options[i]);
        rel(q, map);
        return;
      }
      free.push(q);
    });
    // Mỗi nhóm câu cùng số phương án: dãy vị trí đáp án là các khối hoán vị nối tiếp nhau (không lặp quá 2 lần liền).
    const byN = {};
    free.forEach((q) => (byN[q.options.length] = byN[q.options.length] || []).push(q));
    Object.entries(byN).forEach(([n, group]) => {
      n = Number(n);
      const targets = [];
      let b = 0;
      while (targets.length < group.length) {
        let blk = u.shuffle(Array.from({ length: n }, (_, i) => i), `${seed}|${n}|${b++}`);
        if (targets.length && blk[0] === targets[targets.length - 1]) blk = blk.slice(1).concat(blk[0]);
        targets.push(...blk);
      }
      group.forEach((q, qi) => {
        const a = Number(q.answer);
        const right = q.options[a];
        const others = q.options.map((o, i) => i).filter((i) => i !== a);
        others.sort((x, y) => u.hash(`${seed}|${q.options[x]}`) - u.hash(`${seed}|${q.options[y]}`) || x - y);
        const t = targets[qi];
        const order = others.slice(0, t).concat([a], others.slice(t));
        const map = [];
        order.forEach((oi, ni) => (map[oi] = ni));
        q.options = order.map((i) => q.options[i]);
        q.answer = t;
        if (right !== q.options[t]) q.answer = q.options.indexOf(right);
        rel(q, map);
      });
    });
    return qs;
  };
  // Mọi câu hỏi nhiều lựa chọn trong một gói tiết học (để rải đều đáp án khi nhập từ trợ lý AI).
  L360.packQuestions = (p) =>
    ((p && p.steps) || []).flatMap((s) => {
      if (!s || typeof s !== "object") return [];
      const qs = Array.isArray(s.questions) ? s.questions.slice() : [];
      if (s.type === "poll2" && s.answer != null) qs.push(s);
      return qs;
    });

  L360.subKey = (step, state) => {
    const t = L360.types[step.type];
    return t && t.subKey ? t.subKey(step, state || {}) : step.id;
  };
  // Bước là "một hoạt động" (khác trình chiếu thuần) – dùng cho quy tắc 1 khởi động / 1 luyện tập / 1 vận dụng.
  const isActivity = (s) => {
    const t = L360.types[s.type] || {};
    return !t.noSubmit || !!t.activity;
  };

  const Pack = {
    SCHEMA: "l360-pack/2",
    PHASES,
    normalize(raw) {
      const p = locDk(u.clone(raw) || {});
      p.schema = Pack.SCHEMA;
      p.title = String(p.title || "Bài học chưa đặt tên").trim();
      // Môn – lớp – bài – tiết
      p.subjectId = p.subjectId || (L360.Curr && L360.Curr.subjects.find((s) => s.name === p.subject) || {}).id || p.subjectId || "";
      p.grade = p.grade != null ? String(p.grade) : "";
      if (!p.subject && p.subjectId && L360.Curr) p.subject = L360.Curr.subjectName(p.subjectId, p.grade);
      p.subject = p.subject || "";
      const b = Object.assign({ key: "", so: "", ten: "" }, p.bai || {});
      if (!b.so && p.lessonRef) {
        const m = String(p.lessonRef).match(/Bài\s*(\d+[a-zA-Z]?)/i);
        if (m) b.so = m[1];
      }
      p.bai = b;
      const t = Object.assign({ so: 1, tong: 1 }, p.tiet || {});
      t.so = Math.max(1, Number(t.so) || 1);
      t.tong = Math.max(t.so, Number(t.tong) || 1);
      p.tiet = t;
      p.id = p.id || u.slug(`${p.subjectId || p.subject}-${p.grade}-${b.so ? "bai" + b.so + "-" : ""}tiet${t.so}-${p.title}`).slice(0, 80) || "bai-" + u.uid(6);
      p.duration = Number(p.duration) || 45;
      p.objectives = Array.isArray(p.objectives) ? p.objectives : p.objectives ? [String(p.objectives)] : [];
      p.design = Object.assign({}, p.design || {});
      if (L360.Design) {
        const r = L360.Design.resolve(p);
        p.design.style = r.id;
        p.design.palette = r.paletteId;
        p.theme = { accent: r.palette.accent, accent2: r.palette.accent2, bg: r.palette.bg };
      } else p.theme = Object.assign({ accent: "", bg: "" }, p.theme || {});
      if (!Array.isArray(p.groups) || !p.groups.length) p.groups = null;
      const seen = new Set();
      const n = (p.steps || []).length;
      p.steps = (Array.isArray(p.steps) ? p.steps : []).map((s, i) => {
        s = Object.assign({}, s);
        let id = String(s.id || `s${i + 1}`).replace(/[^A-Za-z0-9-]/g, "");
        if (!id || seen.has(id)) id = `s${i + 1}x${u.uid(3)}`;
        seen.add(id);
        s.id = id;
        s.type = s.type || "slide";
        s.title = String(s.title || `Hoạt động ${i + 1}`);
        s.minutes = Number(s.minutes) || 0;
        const ph = PH_ALIAS[u.slug(s.phase || "")];
        // Gói cũ không có pha: bước đầu là khởi động, hai bước cuối là luyện tập / vận dụng.
        s.phase = ph || (raw && raw.schema === "l360-pack/2" ? "hinh-thanh" : i === 0 ? "khoi-dong" : i === n - 1 ? "van-dung" : "hinh-thanh");
        if (s.ghiBai != null) s.ghiBai = String(s.ghiBai);
        // Đáp án ghi bằng chữ ("B", "Đúng"…) đổi về đúng kiểu trước khi từng loại hoạt động đọc.
        if (Array.isArray(s.questions)) s.questions = s.questions.map((q) => (q && typeof q === "object" && !["match", "order"].includes(kieuCau(q)) ? chuanCau(q) : q)).filter(Boolean);
        if (s.type === "poll2" && typeof s.answer === "string") s.answer = dapAn(s);
        const T = L360.types[s.type];
        if (T && T.normalize) T.normalize(s);
        return s;
      });
      p.meta = Object.assign({}, p.meta || {});
      return p;
    },
    // Nhãn ngắn "Bài 4 · Tiết 1/2".
    label(p) {
      const b = p.bai || {};
      const t = p.tiet || {};
      const bs = b.so ? (/^(CĐ|Chủ đề)/i.test(b.so) ? b.so : `Bài ${b.so}`) : "";
      return [bs, t.tong > 1 ? `Tiết ${t.so}/${t.tong}` : t.so ? `Tiết ${t.so}` : ""].filter(Boolean).join(" · ");
    },
    // Nhiệm vụ về nhà và chuẩn bị bài sau. Ưu tiên nội dung giáo viên/AI soạn (p.homework);
    // thiếu thì tự gợi ý từ hoạt động vận dụng và tiết kế tiếp trong Phụ lục 1.
    homework(p) {
      const h = p.homework && typeof p.homework === "object" ? p.homework : typeof p.homework === "string" ? { tasks: [p.homework] } : {};
      const clip = (t, n) => {
        t = String(t || "").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
        return t.length > n ? t.slice(0, n - 1).replace(/\s+\S*$/, "") + "…" : t;
      };
      const tasks = (Array.isArray(h.tasks) ? h.tasks : h.tasks ? [h.tasks] : []).map((x) => clip(x, 220)).filter(Boolean);
      let prepare = clip(h.prepare, 240);
      const auto = !tasks.length;
      if (auto) {
        tasks.push(p.steps.some((s) => s.ghiBai) ? "Học thuộc phần ghi vở; tự vẽ lại sơ đồ khái quát của tiết học bằng trí nhớ." : "Ôn lại các nội dung chính của tiết học.");
        const vd = p.steps.find((s) => s.phase === "van-dung" && isActivity(s));
        if (vd) {
          const what = clip(vd.instructions || vd.question || vd.prompt || "", 150);
          tasks.push(`Hoàn thành nhiệm vụ vận dụng “${clip(vd.title, 60)}”${what ? ": " + what : ""}.`.replace(/\.\.$/, "."));
        }
      }
      if (!prepare) {
        const sau = p.ppct && p.ppct.sau;
        const t = p.tiet || {};
        if (sau && sau.cungBai) prepare = `Đọc trước nội dung tiết sau của bài “${clip(sau.ten, 80)}”${sau.noiDung ? ": " + clip(sau.noiDung, 120) : ""}; ghi lại 1 câu hỏi em muốn hỏi.`;
        else if (sau) prepare = `Đọc trước bài “${clip(sau.ten, 90)}” trong SGK; ghi lại 1–2 điều em muốn tìm hiểu.`;
        else if (t.so < t.tong) prepare = `Đọc trước phần tiếp theo của bài “${clip((p.bai && p.bai.ten) || p.title, 90)}” (tiết ${t.so + 1}); ghi lại 1 câu hỏi em muốn hỏi.`;
        else prepare = "Đọc trước bài học tiếp theo trong SGK; ghi lại 1–2 điều em muốn tìm hiểu.";
      }
      return { tasks, prepare, sheet: clip(h.sheet, 200), auto };
    },
    // Thêm trang đề mục: trang "tên mục" trước mỗi bước bài giảng của phần hình thành kiến thức;
    // tiết 1 thêm trang "tên bài" (và trang "chủ đề" nếu là bài mở đầu chủ đề). Không thêm trùng.
    addHeadings(p, o = {}) {
      const has = (k) => p.steps.some((s) => (s.pages || []).some((pg) => (pg.blocks || []).some((b) => b.kind === k)));
      const ht = p.steps.filter((s) => s.phase === "hinh-thanh" && s.type === "slide");
      if (!ht.length) return 0;
      let added = 0;
      const boSo = (t) => String(t || "").replace(/^\s*\d+[.)]\s*/, "");
      // Gói dựng từ giáo án: mỗi nhiệm vụ một bước, tên mục đã có sẵn (s.muc) nên không thêm trang mục cho từng bước.
      const theoNv = p.steps.some((s) => s.nv);
      if (!theoNv)
        ht.forEach((s, i) => {
          s.pages = Array.isArray(s.pages) ? s.pages : [];
          if (s.pages.some((pg) => (pg.blocks || []).some((b) => b.kind === "muc"))) return;
          s.pages.unshift({ title: "", blocks: [{ kind: "muc", so: String(i + 1), ten: boSo(s.title) }] });
          added++;
        });
      const t = p.tiet || {};
      if ((Number(t.so) || 1) === 1 && !has("tenbai")) {
        const b = p.bai || {};
        const muc = [...new Set((theoNv ? p.steps.map((s) => s.muc) : ht.map((s) => s.title)).filter(Boolean).map(boSo))];
        ht[0].pages.unshift({
          title: "",
          blocks: [{ kind: "tenbai", so: b.so ? (/^(CĐ|Chủ đề|Unit)/i.test(b.so) ? b.so : "Bài " + b.so) : "", ten: b.ten || p.title, chude: o.chude || "", muc }]
        });
        added++;
        if (o.chude && !has("chude")) {
          const m = String(o.chude).match(/^((?:Chủ đề|Chương|Phần)\s*[\dIVX]+)[.:\s–-]*(.*)$/i);
          ht[0].pages.unshift({ title: "", blocks: [{ kind: "chude", so: m ? m[1] : "Chủ đề", ten: m ? m[2] || o.chude : o.chude }] });
          added++;
        }
      }
      return added;
    },
    phaseCount(p) {
      const c = { "khoi-dong": 0, "hinh-thanh": 0, "luyen-tap": 0, "van-dung": 0 };
      // Các bước cùng một hoạt động của giáo án (cùng "hd", ví dụ câu hỏi + trò chơi khởi động) tính là một hoạt động.
      const seen = new Set();
      p.steps.forEach((s) => {
        if (!isActivity(s)) return;
        const g = s.hd ? `${s.phase}|${s.hd}` : "";
        if (g && seen.has(g)) return;
        if (g) seen.add(g);
        c[s.phase] = (c[s.phase] || 0) + 1;
      });
      return c;
    },
    validate(raw) {
      const errors = [];
      const warnings = [];
      if (!raw || typeof raw !== "object") return { errors: ["Không đọc được nội dung gói bài học."], warnings };
      if (!raw.title) errors.push("Thiếu tên bài học (title).");
      if (!Array.isArray(raw.steps) || !raw.steps.length) errors.push("Gói bài học chưa có hoạt động nào (steps).");
      const p = Pack.normalize(raw);
      let total = 0;
      p.steps.forEach((s, i) => {
        const t = L360.types[s.type];
        const where = `Bước ${i + 1} (${s.title})`;
        if (!t) {
          errors.push(`${where}: loại hoạt động "${s.type}" không có trong thư viện.`);
          return;
        }
        total += s.minutes || 0;
        if (t.validate) t.validate(s, (m) => errors.push(`${where}: ${m}`), (m) => warnings.push(`${where}: ${m}`), p);
      });
      // Thứ tự pha và quy tắc "mỗi bài 1 khởi động, 1 luyện tập, 1 vận dụng".
      let last = 0;
      p.steps.forEach((s, i) => {
        const k = PH_IDX[s.phase];
        if (k < last) warnings.push(`Bước ${i + 1} (${s.title}) thuộc pha "${L360.phase(s.phase).name}" nhưng đứng sau pha muộn hơn – nên sắp lại theo thứ tự Khởi động → Hình thành → Luyện tập → Vận dụng.`);
        last = Math.max(last, k);
      });
      const c = Pack.phaseCount(p);
      ["khoi-dong", "luyen-tap", "van-dung"].forEach((ph) => {
        if (c[ph] > 1) errors.push(`Có ${c[ph]} hoạt động ${L360.phase(ph).name.toLowerCase()} – mỗi bài chỉ có 1 hoạt động ${L360.phase(ph).name.toLowerCase()} (có thể gộp thành một hoạt động nhiều câu).`);
      });
      const { so, tong } = p.tiet;
      if (tong > 1) {
        if (so > 1 && c["khoi-dong"]) errors.push(`Tiết ${so}/${tong}: hoạt động khởi động chỉ đặt ở tiết 1 của bài.`);
        if (so < tong && (c["luyen-tap"] || c["van-dung"])) errors.push(`Tiết ${so}/${tong}: luyện tập và vận dụng đặt ở tiết cuối (tiết ${tong}) của bài.`);
        if (so === tong && !c["luyen-tap"]) warnings.push(`Tiết cuối của bài nên có hoạt động luyện tập.`);
        if (so === tong && !c["van-dung"]) warnings.push(`Tiết cuối của bài nên có hoạt động vận dụng (có thể giao về nhà).`);
        if (so === 1 && !c["khoi-dong"]) warnings.push(`Tiết 1 của bài nên có hoạt động khởi động.`);
      } else {
        PHASES.forEach((ph) => !c[ph.id] && ph.id !== "hinh-thanh" && warnings.push(`Chưa có hoạt động ${ph.name.toLowerCase()}.`));
      }
      if (!p.steps.some((s) => s.phase === "hinh-thanh")) warnings.push("Chưa có phần hình thành kiến thức.");
      const visual = p.steps.filter((s) => s.phase === "hinh-thanh" && s.type === "slide");
      visual.forEach((s) => {
        const kinds = (s.pages || []).flatMap((pg) => (pg.blocks || []).map((b) => b.kind));
        if (!kinds.some((k) => ["image", "gallery", "map", "timeline", "mindmap", "compare", "flow", "cycle", "stats", "video"].includes(k)))
          warnings.push(`"${s.title}": phần hình thành kiến thức nên có hình ảnh hoặc sơ đồ trực quan.`);
        if (!kinds.includes("note") && !kinds.includes("conclusion")) warnings.push(`"${s.title}": nên có khung Kết luận hoặc Ghi vào vở.`);
      });
      if (total && total > p.duration + 2) warnings.push(`Tổng thời lượng các bước là ${total} phút, vượt ${p.duration} phút của tiết học.`);
      if (p.steps.filter((s) => s.type === "groupwork").length > 1) warnings.push("Có hơn 1 nhiệm vụ nhóm – nên giữ tối đa 1 nhiệm vụ nhóm mỗi bài.");
      return { errors, warnings, pack: p, totalMinutes: total };
    },
    // Đọc chuỗi JSON (chấp nhận cả khối ```json ... ``` do trợ lý AI trả về).
    parse(text) {
      const o = L360.DocAI.read(text).value;
      // Gói tiết học do AI soạn: rải đều đáp án đúng A/B/C/D.
      if (o && Array.isArray(o.steps)) L360.balanceMcq(L360.packQuestions(o), `${o.title || ""}|${(o.tiet && o.tiet.so) || 1}`);
      return o;
    },
    groups(pack, count) {
      const n = Math.max(2, Math.min(6, Number(count) || L360.cfg.defaultGroupCount || 4));
      const src = (pack && pack.groups) || [];
      const out = [];
      for (let i = 0; i < n; i++) {
        const g = src[i] || {};
        out.push({ id: "g" + (i + 1), name: g.name || DEFAULT_GROUP_NAMES[i], color: g.color || GROUP_COLORS[i] });
      }
      return out;
    },
    // Phần công khai: mọi học sinh thấy được, không chứa đáp án.
    publicMeta(p) {
      return {
        title: p.title,
        subject: p.subject,
        subjectId: p.subjectId || "",
        grade: p.grade,
        bai: p.bai || {},
        tiet: p.tiet || {},
        label: Pack.label(p),
        lessonRef: p.lessonRef || "",
        theme: p.theme,
        design: p.design || {},
        steps: p.steps.map((s) => {
          const t = L360.types[s.type] || {};
          return {
            id: s.id,
            type: s.type,
            title: s.title,
            phase: s.phase,
            minutes: s.minutes || 0,
            instructions: s.instructions || "",
            count: t.count ? t.count(s) : 1,
            pages: s.type === "slide" ? (s.pages || []).length : 0,
            noSubmit: !!t.noSubmit,
            groupMode: !!t.groupMode,
            ghiBai: !!(s.ghiBai || (s.pages || []).some((pg) => L360.blocks && L360.blocks.hasNote(pg))),
            // Thông tin công khai riêng của từng loại (không chứa đáp án) – để màn chiếu dựng bảng trò chơi, thẻ, vòng quay…
            ...(t.publicMeta ? t.publicMeta(s) : {})
          };
        })
      };
    },
    publicItem(step, state) {
      const t = L360.types[step.type];
      return t && t.publicPayload ? t.publicPayload(step, state || {}) : {};
    },
    answerItem(step, state) {
      const t = L360.types[step.type];
      return t && t.answerPayload ? t.answerPayload(step, state || {}) : null;
    },
    summary(p) {
      const byType = {};
      p.steps.forEach((s) => (byType[s.type] = (byType[s.type] || 0) + 1));
      return {
        steps: p.steps.length,
        minutes: p.steps.reduce((a, s) => a + (s.minutes || 0), 0),
        types: Object.keys(byType).map((k) => `${(L360.types[k] || {}).label || k} × ${byType[k]}`)
      };
    }
  };
  /* ==================== ĐÁP ÁN, LỜI GIẢNG, HIỆN DẦN (nhóm nội dung) ====================
     Một nơi duy nhất hiểu đáp án do AI hay giáo viên ghi, dùng cho Word, PowerPoint, tiết trực tiếp, trang soạn.
     Khuôn khối, thứ tự hiện dần: xem hợp đồng khuôn khối của nhóm giáo án. */
  const arr = (x) => (Array.isArray(x) ? x : x == null || x === "" ? [] : [x]);
  // Kí tự điều khiển (xuống dòng mềm của Word…) làm hỏng tệp xuất ra: lọc khi nạp gói.
  const DK = /[\u0000-\u0008\u000b\u000c\u000e-\u001f\ufffe\uffff]/;
  function locDk(x) {
    if (typeof x === "string") return DK.test(x) ? x.replace(/[\u000b\u000c]/g, "\n").replace(new RegExp(DK.source, "g"), "") : x;
    if (Array.isArray(x)) return x.map(locDk);
    if (x && typeof x === "object") for (const k in x) x[k] = locDk(x[k]);
    return x;
  }
  const gon = (t) => String(t == null ? "" : typeof t === "object" ? t.text || t.label || "" : t).normalize("NFC").replace(/\*\*/g, "").replace(/\s+/g, " ").trim();
  const thuong = (t) => gon(t).toLocaleLowerCase("vi").replace(/[.;:!?…]+$/, "").trim();
  const KIEU = { mcq: "mcq", "multiple-choice": "mcq", "trac-nghiem": "mcq", "nhieu-lua-chon": "mcq", "4-lua-chon": "mcq", single: "mcq", tf: "tf", "true-false": "tf", "dung-sai": "tf", short: "short", "short-answer": "short", "tra-loi-ngan": "short", numeric: "short", fill: "fill", cloze: "fill", "dien-khuyet": "fill", sort: "sort", classify: "sort", "phan-loai": "sort", "keo-tha": "sort", match: "match", matching: "match", "ghep-noi": "match", "ghep-cap": "match", order: "order", ordering: "order", "sap-xep": "order" };
  function kieuCau(q) {
    const k = KIEU[u.slug(q.kind || q.type || "")];
    if (k) return k;
    if (arr(q.statements).length) return "tf";
    if (arr(q.pairs).length) return "match";
    if (/\[\[.+?\]\]/.test(String(q.text || ""))) return "fill";
    if (arr(q.groups).length && arr(q.items).length) return "sort";
    if (arr(q.options).length) return "mcq";
    if (arr(q.items).length > 1) return "order";
    return "short";
  }
  // Phương án có sẵn nhãn "A. …", "B. …" đúng thứ tự → bỏ nhãn (ứng dụng tự ghi chữ cái).
  const boNhan = (ds) => (ds.length > 1 && ds.every((o, i) => new RegExp("^\\(?" + "ABCDEFGH"[i] + "\\s*[.):]\\s*\\S", "i").test(o)) ? ds.map((o) => o.replace(/^\(?[A-H]\s*[.):]\s*/i, "")) : ds);
  // → số thứ tự 0…n-1, hoặc null khi không hiểu hay mâu thuẫn (không bao giờ tự đoán là A).
  function dapAn(q) {
    if (!q || typeof q !== "object") return null;
    const goc = arr(q.options).map(gon);
    const op = boNhan(goc);
    const n = op.length;
    let a = [q.answer, q.dapAn, q.dapan, q.correct, q.correctAnswer, q.key].find((x) => x != null && x !== "");
    if (Array.isArray(a)) a = a.length === 1 ? a[0] : null;
    if (a && typeof a === "object") a = a.index != null ? a.index : a.text != null ? a.text : a.label;
    if (a == null || a === "" || typeof a === "boolean") return null;
    if (typeof a === "number") return Number.isInteger(a) && a >= 0 && a < n ? a : null;
    const s = gon(a).replace(/^(?:đáp án|phương án|lựa chọn|chọn|câu|ý|option|answer)\s*(?:đúng)?\s*(?:là)?\s*[:=]?\s*/i, "");
    const tim = (t) => {
      const v = thuong(t);
      const i = v ? op.findIndex((o) => thuong(o) === v) : -1;
      return i >= 0 && op.findIndex((o, j) => j > i && thuong(o) === v) < 0 ? i : -1;
    };
    const chu = tim(s);
    const so = /^\d+$/.test(s) ? Number(s) : null;
    if (so != null) {
      const i = so < n ? so : -1;
      if (chu >= 0 && i >= 0 && chu !== i) return null; // "2" vừa là số thứ tự vừa là nguyên văn một phương án khác
      return chu >= 0 ? chu : i >= 0 ? i : null;
    }
    if (chu >= 0) return chu;
    const m = s.match(/^\(?([A-Ha-h])\)?\s*(?:[.):–-]\s*(.*))?$/);
    if (m) {
      const i = "ABCDEFGH".indexOf(m[1].toUpperCase());
      if (i >= n) return null;
      const j = m[2] ? tim(m[2]) : -1;
      return j >= 0 && j !== i ? null : i;
    }
    return null;
  }
  // → true | false | null
  function dungSai(v) {
    if (v === true || v === false) return v;
    if (v && typeof v === "object") return dungSai([v.answer, v.dung, v.correct, v.value, v.dapAn].find((x) => x != null && x !== ""));
    if (v === 1 || v === 0) return !!v;
    const s = u.fold(gon(v)).replace(/ /g, "");
    if (/^(d|dung|true|t|yes|co|x)$/.test(s)) return true;
    if (/^(s|sai|false|f|no|khong)$/.test(s)) return false;
    return null;
  }
  // Chuẩn hoá trọn một câu hỏi. Có trường "loi" khi câu chưa dùng được (bộ soát báo đỏ, không tự chữa bằng cách đoán).
  function chuanCau(q0) {
    if (!q0 || typeof q0 !== "object" || Array.isArray(q0)) return null;
    const q = Object.assign({}, q0);
    delete q.loi;
    q.kind = kieuCau(q0);
    q.q = String(q.q != null ? q.q : q.question != null ? q.question : q.cau || "").trim();
    q.explain = String(q.explain != null ? q.explain : q.giaiThich || "");
    if (q.kind === "mcq") {
      q.options = boNhan(arr(q.options).map((o) => String(o && typeof o === "object" ? o.text || o.label || "" : o).trim()));
      const a = q.opinion || (q0.answer === null && q0.opinion !== false && q0.yKien) ? null : dapAn(q0);
      if (a == null && !q.opinion) q.loi = q.options.length < 2 ? "chưa đủ phương án" : `không hiểu đáp án “${gon(Array.isArray(q0.answer) ? q0.answer.join(", ") : q0.answer) || "để trống"}”`;
      else if (new Set(q.options.map(thuong)).size < q.options.length) q.loi = "có hai phương án giống nhau";
      q.answer = a;
    } else if (q.kind === "tf") {
      q.statements = arr(q.statements || q.y).map((x) => {
        const v = typeof x === "object" && x ? x : { text: x };
        return Object.assign({}, v, { text: String(v.text || v.label || "").replace(/^\s*[a-hA-H]\s*[).:]\s*/, "").trim(), answer: dungSai(v) });
      });
      const h = q.statements.findIndex((x) => x.answer == null);
      if (!q.statements.length) q.loi = "chưa có ý để xét đúng, sai";
      else if (h >= 0) q.loi = `ý ${"abcdefgh"[h]} chưa rõ Đúng hay Sai`;
    } else if (q.kind === "short") {
      if (Array.isArray(q.answer)) {
        q.accept = q.answer.slice(1).concat(arr(q.accept));
        q.answer = q.answer[0];
      }
      q.answer = q.answer == null ? "" : typeof q.answer === "number" ? String(q.answer).replace(".", ",") : String(q.answer).trim();
      q.accept = arr(q.accept).map((x) => (typeof x === "number" ? String(x).replace(".", ",") : String(x)));
      if (q.tol != null) q.tol = Math.abs(Number(String(q.tol).replace(",", "."))) || 0;
      if (!q.answer) q.loi = "chưa có đáp án";
    } else if (q.kind === "fill") {
      q.text = String(q.text || "");
      q.bank = arr(q.bank).map(String);
      if (!/\[\[.+?\]\]/.test(q.text)) q.loi = "chưa có chỗ trống [[ ]]";
    } else if (q.kind === "sort") {
      q.groups = arr(q.groups).map((g) => String(g && typeof g === "object" ? g.label || g.ten || g.name || "" : g));
      const nhom = (g) => {
        if (typeof g === "number") return Number.isInteger(g) && g >= 0 && g < q.groups.length ? g : null;
        const i = q.groups.findIndex((x) => thuong(x) === thuong(g));
        return i >= 0 ? i : /^\d+$/.test(String(g).trim()) && Number(g) < q.groups.length ? Number(g) : null;
      };
      q.items = arr(q.items).map((x) => ({ text: String((x && (x.text || x.label)) || x || ""), group: x && typeof x === "object" ? nhom(x.group != null ? x.group : x.nhom) : null }));
      if (q.groups.length < 2 || q.items.length < 2) q.loi = "chưa đủ nhóm hoặc mục";
      else if (q.items.some((x) => x.group == null)) q.loi = "có mục chưa rõ thuộc nhóm nào";
    }
    if (!q.q && q.kind !== "fill" && !q.loi) q.loi = "thiếu câu hỏi";
    return q;
  }
  /* Chấm câu trả lời ngắn: hiểu dấu phẩy, dấu chấm, phân số, luỹ thừa của 10, căn; bỏ "x =", đơn vị; dùng sai số "tol". */
  const MU = { "⁰": 0, "¹": 1, "²": 2, "³": 3, "⁴": 4, "⁵": 5, "⁶": 6, "⁷": 7, "⁸": 8, "⁹": 9, "⁻": "-" };
  const dvGon = (t) => String(t || "").toLowerCase().replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹⁻]/g, (c) => MU[c]).replace(/[\s^*·.$\\{}]|\\text/g, "").replace(/^độc$/, "°c");
  function soCua(t, donvi) {
    let s = String(t == null ? "" : t).trim().replace(/[−–]/g, "-").replace(/\$|\\,|\\;/g, "").replace(/\\(?:d|t)?frac\{([^{}]+)\}\{([^{}]+)\}/g, "$1/$2").replace(/\\sqrt\{([^{}]+)\}/g, "√$1").replace(/\\(?:cdot|times)/g, "×");
    s = s.replace(/^(?:đáp số|đáp án|kết quả)\s*:?\s*/i, "").replace(/^\(?[\p{L}][\p{L}\p{N}_'()]{0,6}\s*(?:=|≈|~|:)\s*/u, "").replace(/^[=≈~]\s*/, "");
    s = s.replace(/10([⁰¹²³⁴⁵⁶⁷⁸⁹⁻]+)/g, (m, e) => "10^" + [...e].map((c) => MU[c]).join(""));
    s = s.replace(/\s*[×x*·.]\s*10\s*\^\s*\{?\(?(-?\d+)\)?\}?/i, "e$1").replace(/^10\s*\^\s*\{?\(?(-?\d+)\)?\}?/, "1e$1");
    const m = s.match(/^([+-]?\s*(?:\d[\d ]*(?:[.,]\d+)*(?:e-?\d+)?)?)\s*(√\s*\d+(?:[.,]\d+)?)?\s*(?:\/\s*([+-]?\d+(?:[.,]\d+)?)(?![\p{L}]))?\s*(.*)$/iu);
    if (!m || (!m[1].trim().match(/\d/) && !m[2])) return null;
    const duoi = m[4].trim();
    if (duoi && /\d/.test(duoi.replace(/[a-zµω°%][\^-]{0,2}\d/gi, ""))) return null; // còn số lạ ở phía sau
    if (duoi && donvi && dvGon(duoi) !== dvGon(donvi) && !/^[.;,!]*$/.test(duoi)) return { sai: true };
    if (duoi && !donvi && /\s/.test(duoi) && duoi.split(/\s+/).length > 3) return null;
    const doc = (x) => {
      x = String(x).replace(/\s/g, "");
      const e = x.match(/e(-?\d+)$/i);
      const than = e ? x.slice(0, -e[0].length) : x;
      const ds = /^[+-]?\d{1,3}([.,]\d{3})+$/.test(than) ? [than.replace(/[.,]/g, "")] : [];
      const mot = than.replace(/[.,](?=\d*[.,])/g, "").replace(",", ".");
      if (/^[+-]?\d+(\.\d+)?$/.test(mot)) ds.unshift(mot);
      return ds.map((v) => Number(v) * (e ? Math.pow(10, Number(e[1])) : 1));
    };
    let v = m[1].trim() && /\d/.test(m[1]) ? doc(m[1]) : [/-/.test(m[1]) ? -1 : 1];
    if (m[2]) v = v.map((x) => x * Math.sqrt(doc(m[2].replace(/√\s*/, ""))[0]));
    if (m[3]) v = v.map((x) => x / doc(m[3])[0]);
    v = v.filter((x) => isFinite(x));
    return v.length ? { v, le: m[3] || m[2] ? -1 : ((m[1].match(/[.,](\d+)\s*(?:e|$)/i) || [])[1] || "").length } : null;
  }
  // Bỏ khác biệt chính tả cùng đúng: hoà/hòa, thuỷ/thủy, lí/lý, kỉ/kỷ.
  const DAU = "\u0300\u0301\u0303\u0309\u0323";
  const chuan = (t) =>
    gon(t).toLocaleLowerCase("vi").replace(/[.;:!?…"“”'’]+$/g, "").replace(/^["“”'’]+/, "").split(/([\s\-–/,()]+)/)
      .map((w) => {
        const d = w.normalize("NFD");
        const dau = [...d].filter((c) => DAU.includes(c)).join("");
        return [...d].filter((c) => !DAU.includes(c)).join("").normalize("NFC").replace(/^(qu|[bcdđghklmnprstvx]*)y$/, "$1i") + dau;
      }).join("").replace(/\s+/g, " ").trim();
  function dungNgan(q, go) {
    if (!q || go == null || String(go).trim() === "") return false;
    const ds = [q.answer].concat(arr(q.accept)).filter((x) => x != null && x !== "");
    const tol = Math.abs(Number(String(q.tol == null ? 0 : q.tol).replace(",", "."))) || 0;
    const a = soCua(go, q.donvi);
    return ds.some((d) => {
      if (chuan(d) === chuan(go)) return true;
      const b = soCua(d, q.donvi);
      if (!a || !b || a.sai || !a.v || !b.v) return false;
      return a.v.some((x) => b.v.some((y) => Math.abs(x - y) <= tol + Math.abs(y) * 1e-9 + 1e-12 || (!tol && b.le > 0 && (a.le < 0 || a.le > b.le) && Math.abs(Math.round(x * Math.pow(10, b.le)) / Math.pow(10, b.le) - y) < 1e-9)));
    });
  }
  // Lời giảng: chuỗi (bài cũ) hoặc đối tượng năm phần → [[nhãn, nội dung]].
  const NHAN_LOI = [["giang", "Lời giảng"], ["hoi", "Câu hỏi gợi mở"], ["duKien", "Học sinh hay vướng"], ["chot", "Chốt kiến thức"], ["chuyenY", "Chuyển ý"], ["thaoTac", "Thao tác"], ["luuY", "Lưu ý"]];
  const doanVan = (x) => (Array.isArray(x) ? x.map(doanVan).filter(Boolean).join("\n") : x && typeof x === "object" ? Object.values(x).map(doanVan).filter(Boolean).join(" ") : String(x == null ? "" : x).trim());
  function loi(x) {
    if (x == null || x === "") return [];
    if (typeof x !== "object" || Array.isArray(x)) return doanVan(x) ? [["Lời giảng", doanVan(x)]] : [];
    return NHAN_LOI.map(([k, n]) => [n, doanVan(x[k] != null ? x[k] : k === "thaoTac" ? x["thao-tac"] : k === "luuY" ? x.luuy : "")]).filter((v) => v[1]);
  }
  // Dấu nhắc giáo viên không bao giờ xuống màn học sinh.
  const GV = /\s*\[\s*GV\b[^\]]*\]/gi;
  const sachChu = (x) => (typeof x === "string" ? x.replace(GV, "") : Array.isArray(x) ? x.map(sachChu) : x && typeof x === "object" ? Object.fromEntries(Object.entries(x).map(([k, v]) => [k, sachChu(v)])) : x);
  const cat = (b, f, m) => Object.assign({}, b, { [f]: arr(b[f]).slice(0, m) });
  const hoiDs = (b) => (Array.isArray(b.hoi) ? b.hoi.map((h) => (h && typeof h === "object" ? h : { q: String(h) })) : b.hoi || b.dap ? [{ q: String(b.hoi || ""), dap: b.dap }] : []);
  const soDap = (b) => hoiDs(b).filter((h) => h.dap).length;
  // Trả lại khối chỉ còn m đáp án đầu của các câu hỏi đi kèm.
  const hoiToi = (b, m) => {
    let i = 0;
    const che = (h) => {
      if (!h || typeof h !== "object" || !h.dap) return h;
      if (i++ < m) return h;
      const c = Object.assign({}, h, { che: true });
      delete c.dap;
      return c;
    };
    if (Array.isArray(b.hoi)) return Object.assign({}, b, { hoi: b.hoi.map(che) });
    if (b.dap == null || b.dap === "" || m > 0) return b;
    const c = Object.assign({}, b, { che: b.che || true });
    delete c.dap;
    return c;
  };
  const oChe = (b) => {
    const c = b.che;
    if (typeof c === "string" && /^cot:\d+$/.test(c)) return [[-1, Number(c.slice(4))]];
    if (Array.isArray(c)) return c.map((x) => (Array.isArray(x) ? [Number(x[0]), Number(x[1])] : [-1, Number(x)])).filter((x) => isFinite(x[1]));
    return [];
  };
  const cotChe = (b) => [...new Set(oChe(b).map((x) => x[1]))];
  /* Mỗi khối: n = số nấc, t(b, m) = khối khi mới hiện m nấc (m ≥ 1), không kèm đáp án chưa tới. */
  const theo = (f) => ({ n: (b) => Math.max(1, arr(b[f]).length) + soDap(b), t: (b, m) => { const k = Math.max(1, arr(b[f]).length); return hoiToi(cat(b, f, m), m - k); } });
  const mot = { n: (b) => 1 + soDap(b), t: (b, m) => hoiToi(b, m - 1) };
  const NEN = { n: () => 0, t: (b) => b };
  const NAC = {
    image: NEN, gallery: NEN, map: NEN, video: NEN, chude: NEN, tenbai: NEN, muc: NEN,
    timeline: theo("items"), flow: theo("steps"), cycle: theo("items"), pyramid: theo("items"), mindmap: theo("branches"), cards: theo("items"), hatvimo: theo("trangthai"), cochet: theo("giaidoan"),
    compare: {
      n: (b) => (b.che ? 1 : 0) + Math.max(1, arr(b.rows).length),
      t: (b, m) => (b.che ? Object.assign({}, b, { rows: arr(b.rows).map((r, i) => (i < m - 1 ? r : arr(r).map((o, j) => (b.che === true ? j > 0 : arr(b.che).some((c) => c[0] === i && c[1] === j)) ? "" : o))), choHien: Math.max(0, arr(b.rows).length - (m - 1)) }) : cat(b, "rows", m))
    },
    steps: {
      n: (b) => (b.de ? 1 : 0) + arr(b.items).length + (b.kq ? 1 : 0) || 1,
      t: (b, m) => {
        const k = b.de ? m - 1 : m;
        const c = cat(b, "items", k);
        if (k <= arr(b.items).length) delete c.kq;
        return c;
      }
    },
    loigiai: {
      n: (b) => 1 + arr(b.cach).reduce((a, c) => a + arr(c.buoc).length + (c.kq ? 1 : 0), 0) + (b.saiLam ? 2 : 0),
      t: (b, m) => {
        let k = m - 1;
        const cach = [];
        arr(b.cach).forEach((c) => {
          if (k <= 0) return;
          const nb = arr(c.buoc).length;
          const x = Object.assign({}, c, { buoc: arr(c.buoc).slice(0, k) });
          k -= nb;
          if (c.kq) {
            if (k <= 0) delete x.kq;
            k--;
          }
          cach.push(x);
        });
        const r = Object.assign({}, b, { cach });
        if (b.saiLam) {
          if (k <= 0) delete r.saiLam;
          else if (k === 1) r.saiLam = { loiGiai: b.saiLam.loiGiai, che: true };
        }
        return r;
      }
    },
    bangsolieu: {
      n: (b) => 1 + cotChe(b).length + (b.bieudo ? 1 : 0) + arr(b.dap).length,
      t: (b, m) => {
        const cc = cotChe(b);
        const con = cc.slice(m - 1); // cột còn che
        const oc = oChe(b).filter((x) => con.includes(x[1]));
        const r = Object.assign({}, b, { che: oc.length ? oc : undefined });
        r.dong = arr(b.dong).map((h, i) => arr(h).map((v, j) => (oc.some((x) => x[1] === j && (x[0] < 0 || x[0] === i)) ? null : v)));
        r.cot = arr(b.cot).map((c, j) => {
          if (!oc.some((x) => x[1] === j) || !c || typeof c !== "object") return c;
          const y = Object.assign({}, c, { che: true });
          delete y.tinh;
          return y;
        });
        let k = m - 1 - cc.length;
        if (b.bieudo) {
          if (k <= 0) delete r.bieudo;
          k--;
        }
        r.dap = arr(b.dap).slice(0, Math.max(0, k));
        return r;
      }
    },
    luocdo: { n: (b) => 1 + arr(b.mui).length + soDap(b), t: (b, m) => hoiToi(cat(b, "mui", m - 1), m - 1 - arr(b.mui).length) },
    hinhve: { n: (b) => Math.max(1, arr(b.hien).length) + soDap(b), t: (b, m) => { const k = Math.max(1, arr(b.hien).length); return hoiToi(Object.assign({}, b, { nac: Math.min(m, k) }), m - k); } },
    luudo: { n: (b) => Math.max(1, arr(b.nut).length), t: (b, m) => Object.assign({}, b, { nac: m }) },
    sodolai: { n: (b) => 2 + soDap(b), t: (b, m) => hoiToi(Object.assign({}, b, m < 2 ? { che: true } : {}), m - 2) },
    hinhchuthich: { n: (b) => 1 + arr(b.diem).length, t: (b, m) => Object.assign({}, b, { diem: arr(b.diem).map((d, i) => (i < m - 1 ? d : { x: d.x, y: d.y, che: true })) }) },
    tulieu: mot, dothi: mot, mach: mot, latcat: mot, tiettau: mot, khuongnhac: mot, santap: mot, question: mot,
    docvan: { n: (b) => 1 + arr(b.danhDau).length + soDap(b), t: (b, m) => hoiToi(cat(b, "danhDau", m - 1), m - 1 - arr(b.danhDau).length) },
    chaytungbuoc: {
      n: (b) => 1 + arr(b.vet).length + (b.out ? 1 : 0) + (arr(b.thu).length ? 1 : 0),
      t: (b, m) => {
        const c = cat(b, "vet", m - 1);
        let k = m - 1 - arr(b.vet).length;
        if (b.out && k-- <= 0) delete c.out;
        if (arr(b.thu).length && k <= 0) c.thu = arr(b.thu).map((x) => ({ vao: x.vao, che: true }));
        return c;
      }
    },
    nghe: { n: (b) => 1 + soDap(b) + (arr(b.loi).length ? 1 : 0), t: (b, m) => { const c = hoiToi(b, m - 1); if (m - 1 <= soDap(b) && arr(b.loi).length) { c === b ? (b = Object.assign({}, b)) : (b = c); delete b.loi; b.cheLoi = true; return b; } return c; } },
    khungnoi: { n: (b) => (b.moDan ? Math.max(1, arr(b.mau).length) : 1), t: (b, m) => (b.moDan ? Object.assign({}, b, { mau: arr(b.mau).slice(0, Math.max(1, arr(b.mau).length - (m - 1))) }) : b) },
    dongtac: { n: (b) => Math.max(1, arr(b.buoc).length) + (arr(b.sai).length ? 1 : 0), t: (b, m) => { const c = cat(b, "buoc", m); if (m <= arr(b.buoc).length) delete c.sai; return c; } }
  };
  const nacKhoi = (b) => (NAC[b && b.kind] || mot).n(b);
  const RIENG_GV = ["loi", "loiGiang", "canKiemTra", "ghiChu", "script", "goiY"];
  function boGV(pg) {
    const x = Object.assign({}, pg);
    RIENG_GV.forEach((f) => delete x[f]);
    if (x.viec && typeof x.viec === "object") {
      x.viec = Object.assign({}, x.viec);
      delete x.viec.dapAn;
    }
    return sachChu(x);
  }
  // Tổng số nấc của trang: khối nền (ảnh, video) hiện ngay cùng nấc đầu.
  const nac = (pg) => (pg && pg.hien === "het" ? 1 : Math.max(1, arr(pg && pg.blocks).reduce((a, b) => a + nacKhoi(b), 0)));
  function toi(pg, n) {
    const x = boGV(pg);
    if (pg && pg.hien === "het") return x;
    let con = Math.max(1, Number(n) || 1);
    x.blocks = arr(x.blocks)
      .map((b) => {
        const k = nacKhoi(b);
        if (!k) return b;
        const m = Math.min(k, con);
        con -= k;
        return m > 0 ? (NAC[b.kind] || mot).t(b, m) : null;
      })
      .filter(Boolean);
    return x;
  }
  // Bản trang cho học sinh khi chưa mở đáp án: đủ nội dung quan sát, không kèm bất cứ đáp án nào.
  const DAP = { loigiai: ["cach", "saiLam"], steps: ["items", "kq"], bangsolieu: ["dap", "bieudo"], chaytungbuoc: ["vet", "out"], docvan: ["danhDau"], nghe: ["loi"] };
  function congKhai(pg) {
    const x = boGV(pg);
    x.blocks = arr(x.blocks).map((b) => {
      if (!b || typeof b !== "object") return b;
      let c = hoiToi(b, 0);
      (DAP[b.kind] || []).forEach((f) => f in c && ((c = Object.assign({}, c, { cheDap: true })), delete c[f]));
      if (["bangsolieu", "compare", "hinhchuthich", "sodolai"].includes(b.kind) && (b.kind !== "compare" || b.che)) c = Object.assign({}, NAC[b.kind].t(c, 1), c.cheDap ? { cheDap: true } : {});
      if (b.kind === "chaytungbuoc") c.thu = arr(b.thu).map((t) => ({ vao: t.vao, che: true }));
      return c;
    });
    return x;
  }
  // Mọi chỗ cần giáo viên soát trước giờ dạy: trường canKiemTra và dấu [GV …] còn sót → [{o: nơi, nd: việc}].
  function canKiemTra(p) {
    const out = [];
    const seen = new Set();
    const them = (o, nd) => {
      nd = gon(nd);
      const k = u.fold(nd);
      if (nd && !seen.has(k)) seen.add(k), out.push({ o: gon(o), nd });
    };
    const di = (x, o) => {
      if (typeof x === "string") (x.match(GV) || []).forEach((m) => them(o, `${m.replace(/[[\]]/g, "").trim()}: “${gon(x.replace(GV, "")).slice(0, 90)}”`));
      else if (Array.isArray(x)) x.forEach((y) => di(y, o));
      else if (x && typeof x === "object") Object.entries(x).forEach(([k, v]) => (k === "canKiemTra" ? arr(v).forEach((y) => them((y && y.o) || o, (y && y.nd) || y)) : k !== "khbd" && di(v, (typeof x.title === "string" && x.title) || (typeof x.tieuDe === "string" && x.tieuDe) || (typeof x.ten === "string" && x.ten) || o)));
    };
    di(p, "");
    return out;
  }
  Object.assign(Pack, { dapAn, dungSai, chuanCau, kieuCau, dungNgan, loi, nac, toi, congKhai, canKiemTra, sachChu, nacKhoi, locDk });
  /* ==================== hết phần của nhóm nội dung ==================== */
  L360.Pack = Pack;

  /* Bản nháp trên máy này (localStorage) + bài mẫu. Thư viện dùng chung ở js/core/library.js. */
  const LIB_KEY = "l360:library";
  L360.Local = {
    list() {
      try {
        return JSON.parse(localStorage.getItem(LIB_KEY) || "[]");
      } catch (e) {
        return [];
      }
    },
    samples() {
      return (L360.packs || []).map((p) => Object.assign(Pack.normalize(p), { _sample: true }));
    },
    all() {
      const mine = L360.Local.list();
      const ids = new Set(mine.map((p) => p.id));
      return mine.concat(L360.Local.samples().filter((p) => !ids.has(p.id)));
    },
    get(id) {
      return L360.Local.all().find((p) => p.id === id) || null;
    },
    save(pack) {
      const p = Pack.normalize(pack);
      delete p._sample;
      p.meta.updatedAt = Date.now();
      const list = L360.Local.list().filter((x) => x.id !== p.id);
      list.unshift(p);
      localStorage.setItem(LIB_KEY, JSON.stringify(list));
      return p;
    },
    remove(id) {
      localStorage.setItem(LIB_KEY, JSON.stringify(L360.Local.list().filter((x) => x.id !== id)));
    }
  };
  L360.Library = L360.Local; // tương thích mã cũ
})();
