/* Hoạt động vui học: hình thức trò chơi cho Trắc nghiệm (Mảnh ghép bí ẩn, Hộp quà bí mật, Rung chuông vàng)
   và các loại hoạt động mới: Thẻ ghi nhớ lật, Vòng quay may mắn, Bày tỏ quan điểm (bốn góc), Bảng KWL.
   Mỗi loại chạy được trên lớp (máy giáo viên – màn chiếu – máy học sinh) và có trang PowerPoint tương ứng. */
(function () {
  const L360 = window.L360;
  const u = L360.u;
  const ui = L360.ui;
  const snd = L360.sound;
  const arr = (x) => (Array.isArray(x) ? x : x == null ? [] : [x]);
  const Man = L360.Man;
  const HS = L360.HS;
  const anhHS = (m) => (m && (m.image || m.src) ? `<figure class="hq-a"><img src="${u.esc(m.image || m.src)}" alt="${u.esc(m.caption || "")}" data-xem></figure>` : "");
  const gonAnh = (m) => (m && (m.image || m.src) ? { image: m.image || m.src, caption: m.caption || "", credit: m.credit || "" } : null);
  const HOP = '<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M8 26h48v32H8z" fill="currentColor"/><path d="M4 16h56v12H4z" fill="currentColor" opacity=".8"/><path d="M27 16h10v42H27z" fill="#fff" opacity=".85"/><path d="M32 16C20 16 14 4 23 4c6 0 9 7 9 12zm0 0c12 0 18-12 9-12-6 0-9 7-9 12z" fill="none" stroke="currentColor" stroke-width="4"/></svg>';
  const GC = ["#2F6FDB", "#E8930C", "#1E8E5A", "#D2453B", "#0C9A9A", "#8A5A2B", "#6B7A1F", "#C77700"];

  /* ================= Hình thức trò chơi cho Trắc nghiệm ================= */
  const Q = L360.types.quiz;
  const MODES = [
    ["classic", "Trắc nghiệm thường"],
    ["puzzle", "Mảnh ghép bí ẩn (mở mảnh – đoán bức tranh)"],
    ["gift", "Hộp quà bí mật (chọn hộp – trả lời)"],
    ["rcv", "Rung chuông vàng (sai là dừng cuộc chơi)"]
  ];
  const MODE_NAME = { classic: "Trắc nghiệm", puzzle: "Mảnh ghép bí ẩn", gift: "Hộp quà bí mật", rcv: "Rung chuông vàng" };
  L360.quizModes = MODES;
  L360.quizModeName = (s) => MODE_NAME[(s && s.mode) || "classic"] || MODE_NAME.classic;
  const modeOf = (s) => (MODE_NAME[s && s.mode] ? s.mode : "classic");
  Q.fields = [
    { key: "mode", label: "Hình thức trò chơi", kind: "select", options: MODES },
    { key: "image", label: "Ảnh bí ẩn (Mảnh ghép)", kind: "image", hint: "Đường dẫn ảnh; để trống thì ứng dụng tìm theo từ khoá" },
    { key: "query", label: "Từ khoá tìm ảnh bí ẩn", kind: "text", hint: "Tiếng Anh, ví dụ: Great Pyramid of Giza" },
    { key: "keyword", label: "Đáp án bức tranh / từ khoá", kind: "text" },
    { key: "keyClue", label: "Câu hỏi đoán bức tranh", kind: "text", hint: "Ví dụ: Bức tranh nói về công trình nào?" }
  ].concat(Q.fields.filter((f) => !["mode", "image", "query", "keyword", "keyClue"].includes(f.key)));
  Q.desc += " Có thể chơi theo hình thức Mảnh ghép bí ẩn (mỗi câu đúng mở một mảnh của bức tranh, cuối cùng đoán từ khoá), Hộp quà bí mật (lớp chọn hộp quà, mỗi hộp một câu hỏi) hoặc Rung chuông vàng (trả lời sai là dừng cuộc chơi, ai trụ đến cuối thắng).";
  const n0 = Q.normalize;
  Q.normalize = function (s) {
    n0.call(Q, s);
    s.mode = modeOf(s);
    s.keyword = String(s.keyword || "").trim();
    s.keyClue = String(s.keyClue || "").trim();
    // Mảnh ghép: câu cuối là câu đoán bức tranh (tự thêm nếu có từ khoá).
    if (s.mode === "puzzle" && s.keyword && !s.questions.some((q) => q.kw)) s.questions.push({ kind: "short", q: s.keyClue || "Bức tranh bí ẩn là gì?", answer: s.keyword, accept: [], explain: "", kw: true });
    if (s.mode !== "puzzle") s.questions = s.questions.filter((q) => !q.kw);
  };
  const v0 = Q.validate;
  Q.validate = function (s, err, warn) {
    v0.call(Q, s, err, warn);
    const n = tiles(s).length;
    if (s.mode === "puzzle") {
      if (!s.keyword) warn("Mảnh ghép bí ẩn nên có từ khoá/đáp án bức tranh (keyword).");
      if (n < 4 || n > 12) warn(`Mảnh ghép bí ẩn nên có 4–12 câu (hiện có ${n}).`);
    }
    if (s.mode === "gift" && (n < 3 || n > 12)) warn(`Hộp quà bí mật nên có 3–12 câu (hiện có ${n}).`);
  };
  // Câu thường (không tính câu đoán bức tranh) – mỗi câu là một mảnh ghép / một hộp quà.
  // Màn chiếu chỉ có thông tin công khai của bước (tl = vị trí các câu thường, kwq = vị trí câu đoán bức tranh).
  const tiles = (s) => (Array.isArray(s.questions) ? s.questions.map((q, i) => ({ q, i })).filter((x) => !x.q.kw) : arr(s.tl).map((i) => ({ q: {}, i })));
  const kwIndex = (s) => (Array.isArray(s.questions) ? s.questions.findIndex((q) => q.kw) : s.kwq == null ? -1 : s.kwq);
  const qCount = (s) => (Array.isArray(s.questions) ? s.questions.length : Number(s.count) || 0);
  Q.publicMeta = (s) => {
    const m = modeOf(s);
    if (m === "classic") return {};
    return { mode: m, keyClue: s.keyClue || "", tl: tiles(s).map((t) => t.i), kwq: kwIndex(s) };
  };
  const qKey = (s, i) => `${s.id}__q${i}`;
  const answered = (data, s, i) => !!(data && data.pub && data.pub.answers && data.pub.answers[qKey(s, i)]);
  const gridCols = (n) => (n <= 4 ? 2 : n <= 6 ? 3 : n <= 9 ? 3 : 4);

  // Rung chuông vàng: em nào trả lời sai (hoặc không trả lời) ở câu đã công bố thì dừng cuộc chơi.
  function rcvState(s, data, codes) {
    const out = {};
    const answers = (data.pub && data.pub.answers) || {};
    Array.from({ length: qCount(s) }, (_, i) => i).forEach((i) => {
      const a = answers[qKey(s, i)];
      if (!a) return;
      const subs = (data.subs && data.subs[qKey(s, i)]) || {};
      codes.forEach((c) => {
        if (out[c] != null) return;
        const v = subs[c] && subs[c].v;
        if (v == null || L360.quizPoints(a, v) < 100) out[c] = i;
      });
    });
    return { alive: codes.filter((c) => out[c] == null), out };
  }
  L360.rcvState = rcvState;

  function puzzleBoard(ctx, big) {
    const s = ctx.full || ctx.step;
    const data = ctx.data || {};
    const T = tiles(s);
    const kwq = kwIndex(s);
    const all = kwq >= 0 ? answered(data, s, kwq) : T.every((t) => answered(data, s, t.i));
    const kwAns = kwq >= 0 && all ? (data.pub.answers[qKey(s, kwq)] || {}).answer : s.keyword;
    const cur = ctx.state.q || 0;
    return `<div class="gh ${big ? "to" : ""}"><div class="gh-a">${s.image ? `<img src="${u.esc(s.image)}" alt="">` : `<div class="gh-k">?</div>`}
      <div class="gh-o" style="--c:${gridCols(T.length)}">${T.map((t, k) => `<div class="${all || answered(data, s, t.i) ? "mo" : ""} ${t.i === cur && ctx.state.phase !== "observe" ? "nay" : ""}"><b>${k + 1}</b></div>`).join("")}</div></div>
      ${all && kwAns ? `<p class="gh-t">${u.esc(kwAns)}</p>` : big ? `<p class="mc-ghi">${u.rich(s.keyClue || "Mỗi câu trả lời xong, một mảnh được mở. Bức tranh nói về điều gì?")}</p>` : ""}</div>`;
  }
  function giftBoard(ctx, big) {
    const s = ctx.full || ctx.step;
    const T = tiles(s);
    const cur = ctx.state.q || 0;
    return `<div class="hop ${big ? "to" : ""}" style="--c:${Math.min(T.length, big ? (T.length > 8 ? 6 : 4) : 4)}">${T.map((t, k) => {
      const mo = answered(ctx.data || {}, s, t.i);
      return `<div class="${mo ? "mo" : ""} ${t.i === cur && ctx.state.phase !== "observe" ? "nay" : ""}" style="--g:${GC[k % GC.length]}">${HOP}<b>${k + 1}</b></div>`;
    }).join("")}</div>`;
  }
  function rcvPanel(ctx) {
    const s = ctx.full || ctx.step;
    const codes = ctx.joinedCodes || [];
    const r = rcvState(s, ctx.data || {}, codes);
    const done = answered(ctx.data, s, qCount(s) - 1);
    const ten = r.alive.map((c) => (ctx.nameOf ? ctx.nameOf(c) : c));
    return `${Man.tong(r.alive.length, codes.length || 0, done ? "bạn trụ vững đến câu cuối" : "bạn còn trên sàn đấu")}${done && ten.length && ten.length <= 12 ? `<div class="rcv-t">${ten.map((n) => `<span>${u.esc(n)}</span>`).join("")}</div>` : ""}`;
  }
  const scr0 = Q.screen;
  Q.screen = function (el, ctx) {
    const s = ctx.full || ctx.step;
    const m = modeOf(s);
    const st = ctx.state;
    // Chưa mở câu: bảng trò chơi chiếm cả màn chiếu
    if (st.phase === "observe" && (m === "puzzle" || m === "gift")) return void (el.innerHTML = m === "puzzle" ? puzzleBoard(ctx, true) : `${giftBoard(ctx, true)}<p class="mc-ghi">Cả lớp chọn một hộp quà. Mỗi hộp giấu một câu hỏi.</p>`);
    scr0.call(Q, el, ctx);
    if (m === "classic" || st.phase !== "revealed") return;
    const h = m === "puzzle" ? puzzleBoard(ctx) : m === "gift" ? giftBoard(ctx) : rcvPanel(ctx);
    const p = u.$(".mk-ph", el);
    if (p) p.insertAdjacentHTML("afterbegin", h);
    else el.insertAdjacentHTML("beforeend", h);
  };
  const host0 = Q.host;
  Q.host = function (el, ctx) {
    host0.call(Q, el, ctx);
    const s = ctx.step;
    const m = modeOf(s);
    if (m === "rcv") {
      const r = rcvState(s, ctx.data || {}, ctx.joinedCodes || []);
      el.insertAdjacentHTML(
        "afterbegin",
        `<p class="small"><b>Rung chuông vàng:</b> còn <b>${r.alive.length}</b>/${(ctx.joinedCodes || []).length} em.${
          Object.keys(r.out).length ? ` Đã dừng: ${Object.entries(r.out).map(([c, i]) => `${u.esc(ctx.nameOf ? ctx.nameOf(c) : c)} (câu ${i + 1})`).join(", ")}.` : ""
        }</p>`
      );
    } else if (m !== "classic") {
      const T = tiles(s);
      const done = T.filter((t) => answered(ctx.data, s, t.i)).length;
      el.insertAdjacentHTML("afterbegin", `<p class="small"><b>${m === "gift" ? "Hộp quà" : "Mảnh ghép"}:</b> đã mở ${done}/${T.length}.${m === "puzzle" && s.keyword ? ` Từ khoá: <b>${u.esc(s.keyword)}</b>.` : ""}</p>`);
    }
  };
  const c0 = Q.controls;
  Q.controls = function (ctx) {
    const s = ctx.step;
    let c = c0.call(Q, ctx);
    if (modeOf(s) !== "gift") return c;
    const st = ctx.state;
    if (st.phase !== "observe" && st.phase !== "revealed") return c;
    const data = (ctx.host && ctx.host.data) || {};
    const T = tiles(s);
    const left = T.filter((t) => !answered(data, s, t.i) && !(t.i === (st.q || 0) && st.phase === "revealed"));
    c = c.filter((x) => !/Câu tiếp theo|Câu trước|Mở câu|Bảng xếp hạng/.test(x.label));
    left.forEach((t) => c.push({ label: `Hộp ${T.indexOf(t) + 1}`, cls: "primary", fn: () => ctx.host.setQ(t.i, true) }));
    if (!left.length) c.push({ label: "Bảng xếp hạng", cls: "primary", fn: () => ctx.host.setScreen("board") });
    return c;
  };

  /* ================= Thẻ ghi nhớ lật ================= */
  const flipOf = (st, s) => (st.flip && st.flip.id === s.id ? arr(st.flip.on) : []);
  L360.registerType({
    type: "flash",
    label: "Thẻ ghi nhớ lật",
    icon: "🂠",
    desc: "Thẻ hai mặt: mặt trước là thuật ngữ/câu hỏi/mốc thời gian, mặt sau là giải thích/đáp án. Giáo viên lật từng thẻ trên màn chiếu; học sinh tự lật thẻ trên máy, đánh dấu thẻ đã nhớ – màn chiếu cho biết thẻ nào cả lớp chưa nhớ để ôn lại.",
    fields: [
      { key: "question", label: "Yêu cầu", kind: "textarea" },
      { key: "pairs", label: "Các thẻ (mặt trước ↔ mặt sau)", kind: "pairs" },
      { key: "timer", label: "Thời gian (giây)", kind: "number" }
    ],
    template: () => ({
      type: "flash",
      phase: "luyen-tap",
      title: "Thẻ ghi nhớ",
      minutes: 4,
      question: "Nhìn mặt trước, nhớ lại mặt sau rồi lật thẻ để kiểm tra.",
      pairs: [
        { left: "Thuật ngữ 1", right: "Giải thích ngắn 1" },
        { left: "Thuật ngữ 2", right: "Giải thích ngắn 2" },
        { left: "Thuật ngữ 3", right: "Giải thích ngắn 3" },
        { left: "Thuật ngữ 4", right: "Giải thích ngắn 4" }
      ],
      timer: 120
    }),
    normalize(s) {
      s.pairs = arr(s.pairs || s.cards)
        .map((p) => (typeof p === "string" ? { left: p, right: "" } : { left: String(p.left || p.front || p.term || ""), right: String(p.right || p.back || p.def || "") }))
        .filter((p) => p.left.trim());
    },
    validate(s, err) {
      if (!s.pairs || s.pairs.length < 2) err("Cần ít nhất 2 thẻ.");
      if ((s.pairs || []).length > 12) err("Tối đa 12 thẻ.");
    },
    publicPayload: (s) => ({ question: s.question || "", fronts: s.pairs.map((p) => p.left), backs: s.pairs.map((p) => p.right) }),
    publicMeta: (s) => ({ question: s.question || "", pairs: s.pairs }),
    describe: (s, key, v) => (v && Array.isArray(v.known) ? `Nhớ ${v.known.filter((x) => x >= 0).length}/${s.pairs.length} thẻ` : ""),
    student: {
      bai: (ctx) => `Em đã nhớ <b>${arr((ctx.sub.v || {}).known).filter((x) => x >= 0).length}/${arr(ctx.item.fronts).length}</b> thẻ.`,
      input(el, ctx) {
        const it = ctx.item || {};
        const cu = ctx.nhap || (ctx.sub && ctx.sub.v) || {};
        const nho = new Set(arr(cu.known));
        const n = arr(it.fronts).length;
        el.innerHTML = HS.khung(ctx, { hoi: u.rich(it.question || "Lật thẻ để kiểm tra trí nhớ"), than: `<p class="hq-p">Chạm thẻ để lật. Nhớ đúng rồi thì bấm “Em đã nhớ”.</p><div class="tn-l">${arr(it.fronts).map((f, i) => `<div class="tn"><button class="tn-m" data-f="${i}"><i>${i + 1}</i><span class="tr-1">${u.rich(f)}</span><span class="tr-2">${u.rich(arr(it.backs)[i] || "")}</span></button><button class="tn-k" data-k="${i}">Em đã nhớ</button></div>`).join("")}</div>`, chi: "" });
        const lay = () => ({ known: [...nho].sort((a, b) => a - b), n: n });
        ctx.giu(() => (nho.size ? { known: lay().known } : null));
        const nut = u.$("[data-send]", el);
        const ve = () => (u.$$("[data-k]", el).forEach((b) => (b.classList.toggle("on", nho.has(+b.dataset.k)), b.setAttribute("aria-pressed", nho.has(+b.dataset.k)))), (nut.textContent = `Gửi (${nho.size}/${n} thẻ)`));
        u.$$("[data-f]", el).forEach((b) => (b.onclick = () => b.classList.toggle("lat")));
        u.$$("[data-k]", el).forEach((b) => (b.onclick = () => (nho.has(+b.dataset.k) ? nho.delete(+b.dataset.k) : nho.add(+b.dataset.k), ve())));
        nut.onclick = () => ctx.submit({ known: lay().known.length ? lay().known : [-1] });
        ve();
      },
      result(el, ctx) {
        const it = ctx.item || {};
        const k = new Set(arr(((ctx.sub && ctx.sub.v) || {}).known));
        const n = arr(it.fronts).filter((_, i) => k.has(i)).length;
        el.innerHTML = `<div class="hq hq-kq">${HS.dai("cho", `Em đã nhớ ${n}/${arr(it.fronts).length} thẻ`, "Đọc lại những thẻ chưa nhớ nhé.")}<div class="xs">${arr(it.fronts).map((f, i) => `<div class="xs-o ${k.has(i) ? "dung" : ""}"><div class="xs-t"><i>${i + 1}</i><span><b>${u.rich(f)}</b><br>${u.rich(arr(it.backs)[i] || "")}</span></div></div>`).join("")}</div></div>`;
      }
    },
    screen(el, ctx) {
      const s = ctx.full || ctx.step;
      const on = new Set(flipOf(ctx.state, s));
      const subs = u.vals(ctx.subs).map((x) => x.v).filter(Boolean);
      const ti = (i) => u.pct(subs.filter((v) => arr(v.known).includes(i)).length, subs.length);
      const n = s.pairs.length;
      el.innerHTML = `${Man.cau(u.rich(s.question || s.title), "nho")}<div class="tnm" style="--c:${n > 8 ? 4 : n > 4 ? Math.ceil(n / 2) : n}">${s.pairs.map((p, i) => `<div class="${on.has(i) ? "lat" : ""}"><i>${i + 1}</i><span>${u.rich(on.has(i) ? p.right : p.left)}</span>${subs.length && ctx.state.phase !== "open" ? `<em>${ti(i)}% bạn nhớ</em>` : ""}</div>`).join("")}</div>`;
    },
    host(el, ctx) {
      const s = ctx.step;
      const on = new Set(flipOf(ctx.state, s));
      const subs = u.vals(ctx.subs).map((x) => x.v).filter(Boolean);
      const set = (list) => ctx.host.patchState({ flip: { id: s.id, on: list } });
      el.innerHTML = `<p class="small muted">Bấm để lật thẻ trên màn chiếu.</p><div class="row" style="gap:6px;flex-wrap:wrap">${s.pairs
        .map((p, i) => `<button class="btn sm ${on.has(i) ? "primary" : ""}" data-fl="${i}">${i + 1}. ${/\$/.test(p.left) ? u.rich(p.left) : u.esc(String(p.left).slice(0, 24))}</button>`)
        .join("")}<button class="btn sm" data-fla="1">Lật tất cả</button><button class="btn sm ghost" data-fla="0">Úp tất cả</button></div>${ui.bars(
        s.pairs.map((p, i) => ({ label: `${i + 1}. ${u.rich(p.left)}`, value: subs.filter((v) => arr(v.known).includes(i)).length, correct: true })),
        { total: subs.length || 1 }
      )}`;
      u.$$("[data-fl]", el).forEach((b) => (b.onclick = () => {
        const i = Number(b.dataset.fl);
        set(on.has(i) ? [...on].filter((x) => x !== i) : [...on, i]);
      }));
      u.$$("[data-fla]", el).forEach((b) => (b.onclick = () => set(b.dataset.fla === "1" ? s.pairs.map((_, i) => i) : [])));
    }
  });

  /* ================= Vòng quay may mắn ================= */
  const wheelOf = (st, s) => (st.wheel && st.wheel.id === s.id ? st.wheel : null);
  function wheelSvg(items, size) {
    const n = Math.max(2, items.length);
    const R = size / 2;
    const a = (2 * Math.PI) / n;
    const pt = (t, r) => [R + r * Math.sin(t), R - r * Math.cos(t)];
    const segs = items
      .map((t, i) => {
        const [x1, y1] = pt(i * a - a / 2, R - 4);
        const [x2, y2] = pt(i * a + a / 2, R - 4);
        const [tx, ty] = pt(i * a, R * 0.62);
        // Trên vòng chỉ ghi số và nhãn ngắn, nội dung đầy đủ nằm ở danh sách bên cạnh
        const lab = `${i + 1}${String(t).length <= 14 ? ". " + t : ""}`;
        return `<path d="M${R},${R} L${x1},${y1} A${R - 4},${R - 4} 0 ${n <= 2 ? 1 : 0} 1 ${x2},${y2} Z" fill="${GC[i % GC.length]}" stroke="#fff" stroke-width="3"/>
          <text x="${tx}" y="${ty}" transform="rotate(${(i * 360) / n + (n > 4 ? 90 : 0)} ${tx} ${ty})" text-anchor="middle" dominant-baseline="middle" fill="#fff" font-weight="800" font-size="${lab.length < 4 ? size / 9 : Math.max(20, Math.min(34, (size / 16) * (10 / Math.max(10, lab.length)) * 1.6))}">${u.esc(lab)}</text>`;
      })
      .join("");
    return `<svg viewBox="0 0 ${size} ${size}" class="wh-svg">${segs}<circle cx="${R}" cy="${R}" r="${size * 0.08}" fill="#fff" stroke="#0F2742" stroke-width="4"/></svg>`;
  }
  L360.wheelSvg = wheelSvg;
  L360.registerType({
    type: "wheel",
    label: "Vòng quay may mắn",
    icon: "🎡",
    noSubmit: true,
    activity: true,
    releaseOnEnter: true,
    desc: "Vòng quay chia ô (câu hỏi, nhiệm vụ, chủ đề, phần thưởng…). Giáo viên bấm Quay, màn chiếu quay và dừng ngẫu nhiên ở một ô (không lặp ô đã ra); cả lớp cùng thực hiện nội dung của ô đó.",
    fields: [
      { key: "question", label: "Hướng dẫn", kind: "textarea" },
      { key: "items", label: "Các ô của vòng quay", kind: "list", hint: "4–10 ô, mỗi ô ngắn gọn" }
    ],
    template: () => ({ type: "wheel", phase: "khoi-dong", title: "Vòng quay may mắn", minutes: 4, question: "Quay vòng quay để chọn câu hỏi cho cả lớp.", items: ["Câu hỏi 1", "Câu hỏi 2", "Câu hỏi 3", "Câu hỏi 4", "Phần thưởng: +1 điểm", "Câu hỏi 5"] }),
    normalize(s) {
      s.items = arr(s.items)
        .map((x) => (typeof x === "string" ? x : x.text || x.label || ""))
        .map((x) => String(x).trim())
        .filter(Boolean)
        .slice(0, 12);
    },
    validate(s, err) {
      if ((s.items || []).length < 2) err("Vòng quay cần ít nhất 2 ô.");
    },
    publicPayload: (s) => ({ question: s.question || "", items: s.items }),
    publicMeta: (s) => ({ question: s.question || "", items: s.items }),
    student: {
      render(el, ctx) {
        const s = ctx.step;
        const it = ctx.item || {};
        const w = wheelOf(ctx.state, s);
        el.innerHTML = `<div class="hq"><div class="hq-c nho">${u.rich(it.question || "Nhìn vòng quay trên màn chiếu.")}</div>${w && w.r != null ? HS.dai("dung", u.esc(arr(it.items)[w.r] || ""), "Cả lớp cùng làm nội dung này.") : HS.dai("cho", "Chờ thầy cô quay", "")}
          <div class="xs">${arr(it.items).map((x, i) => `<div class="xs-o ${w && arr(w.hist).includes(i) ? "qua" : ""}"><div class="xs-t"><i>${i + 1}</i><span>${u.rich(x)}</span></div></div>`).join("")}</div></div>`;
      }
    },
    screen(el, ctx) {
      const s = ctx.step;
      const w = wheelOf(ctx.state, s);
      let box = el.querySelector(".wh-wrap");
      if (!box || box.dataset.id !== s.id) {
        el.innerHTML = `<div class="wh-wrap" data-id="${u.esc(s.id)}"><div class="wh-l">${Man.cau(u.rich(s.question || s.title), "nho")}<div class="wh-out"></div><ol class="wh-ds">${s.items.map((x) => `<li>${u.rich(x)}</li>`).join("")}</ol></div><div class="wh-r"><div class="wh-ptr"></div><div class="wh-rot">${wheelSvg(s.items, 600)}</div></div></div>`;
        box = el.querySelector(".wh-wrap");
        box._n = null;
      }
      const rot = box.querySelector(".wh-rot");
      const out = box.querySelector(".wh-out");
      const show = () => {
        out.innerHTML = w && w.r != null ? `<div class="wh-kq"><b>${w.r + 1}</b><span>${u.rich(s.items[w.r] || "")}</span></div>` : "";
        u.$$(".wh-ds li", box).forEach((x, i) => (x.classList.toggle("nay", !!w && w.r === i), x.classList.toggle("qua", !!w && arr(w.hist).includes(i) && w.r !== i)));
      };
      if (w && w.n !== box._n) {
        const first = box._n == null;
        box._n = w.n;
        const n = s.items.length;
        // Ô thứ r dừng đúng dưới kim (đỉnh vòng), lệch nhẹ trong ô cho tự nhiên; luôn quay tiếp theo chiều kim đồng hồ.
        const jit = ((u.hash(String(w.n)) % 1000) / 1000 - 0.5) * (360 / n) * 0.6;
        const base = Math.floor((Number(rot.dataset.deg) || 0) / 360) * 360 + 360;
        const to = base + 360 * 5 + ((360 - (w.r * 360) / n) % 360) + jit;
        rot.dataset.deg = to;
        if (first && Date.now() - w.n > 5000) {
          rot.style.transition = "none";
          rot.style.transform = `rotate(${to}deg)`;
          show();
        } else {
          rot.style.transition = "transform 4.2s cubic-bezier(.12,.6,.18,1)";
          rot.style.transform = `rotate(${to}deg)`;
          out.innerHTML = `<p class="mc-ghi">Đang quay…</p>`;
          if (ctx.state.sound !== false && snd) snd.drumroll(4);
          clearTimeout(box._t);
          box._t = setTimeout(show, 4300);
        }
      } else if (!w) show();
    },
    host(el, ctx) {
      const s = ctx.step;
      const w = wheelOf(ctx.state, s) || {};
      const hist = arr(w.hist);
      el.innerHTML = `<button class="btn primary lg" data-spin>Quay</button> <button class="btn sm ghost" data-reset>Làm lại từ đầu</button>
        ${w.r != null ? `<p style="margin-top:10px">Kết quả: <b>${u.rich(s.items[w.r] || "")}</b></p>` : ""}${hist.length ? `<p class="small muted">Đã ra: ${hist.map((i) => u.rich(s.items[i] || "")).join(" · ")}</p>` : ""}`;
      u.$("[data-spin]", el).onclick = () => {
        let pool = s.items.map((_, i) => i).filter((i) => !hist.includes(i));
        let h = hist;
        if (!pool.length) (pool = s.items.map((_, i) => i)), (h = []);
        const r = pool[Math.floor(Math.random() * pool.length)];
        ctx.host.patchState({ wheel: { id: s.id, n: Date.now(), r, hist: h.concat([r]) } });
      };
      u.$("[data-reset]", el).onclick = () => ctx.host.patchState({ wheel: { id: s.id, n: null, r: null, hist: [] } });
    }
  });

  /* ================= Bày tỏ quan điểm (bốn góc) ================= */
  L360.registerType({
    type: "stance",
    label: "Bày tỏ quan điểm (bốn góc)",
    icon: "⚖",
    desc: "Đưa ra một nhận định gây tranh luận; học sinh chọn quan điểm (đồng ý – phân vân – không đồng ý…) và nêu lí do. Màn chiếu hiện tỉ lệ mỗi góc và lập luận tiêu biểu để tranh luận, rồi giáo viên chốt.",
    fields: [
      { key: "question", label: "Nhận định", kind: "textarea" },
      { key: "options", label: "Các quan điểm (góc)", kind: "list", hint: "2–4 lựa chọn" },
      { key: "reasonPrompt", label: "Yêu cầu nêu lí do", kind: "text" },
      { key: "maxWords", label: "Giới hạn từ", kind: "number" },
      { key: "conclusion", label: "Giáo viên chốt sau tranh luận", kind: "textarea" },
      { key: "timer", label: "Thời gian (giây)", kind: "number" }
    ],
    template: () => ({
      type: "stance",
      phase: "khoi-dong",
      title: "Em đứng ở góc nào?",
      minutes: 5,
      question: "Nhận định: …",
      options: ["Hoàn toàn đồng ý", "Đồng ý một phần", "Không đồng ý"],
      reasonPrompt: "Vì sao em chọn như vậy?",
      maxWords: 30,
      conclusion: "",
      timer: 120
    }),
    normalize(s) {
      s.options = arr(s.options).map((x) => String(typeof x === "string" ? x : x.text || x.label || "").trim()).filter(Boolean).slice(0, 4);
      if (s.options.length < 2) s.options = ["Đồng ý", "Phân vân", "Không đồng ý"];
      s.maxWords = Number(s.maxWords) || 30;
    },
    validate(s, err) {
      if (!s.question) err("Chưa có nhận định.");
    },
    publicPayload: (s) => ({ question: s.question, options: s.options, reasonPrompt: s.reasonPrompt || "", maxWords: s.maxWords, media: gonAnh(s.media) }),
    publicMeta: (s) => ({ question: s.question, options: s.options, from: s.from || "" }),
    answerPayload: (s) => ({ conclusion: s.conclusion || "" }),
    describe: (s, key, v) => (v ? `${s.options[v.o] || ""}${v.text ? " | " + v.text : ""}` : ""),
    student: {
      bai: (ctx) => { const v = ctx.sub.v || {}; return `<b>${u.rich(arr(ctx.item.options)[v.o] || "")}</b>${v.text ? `<p>${u.esc(v.text)}</p>` : ""}`; },
      input(el, ctx) {
        const it = ctx.item || {};
        const truoc = ctx.step.from ? ctx.mine[ctx.step.from] : null;
        const cu = ctx.nhap || (ctx.sub && ctx.sub.v) || {};
        let o = cu.o == null ? null : Number(cu.o);
        el.innerHTML = HS.khung(ctx, {
          hoi: u.rich(it.question),
          tren: anhHS(it.media) + (truoc ? `<div class="hx-b"><small>Đầu giờ em chọn</small><div><b>${u.rich(arr(it.options)[truoc.o] || "")}</b>${truoc.text ? ` – ${u.esc(truoc.text)}` : ""}</div></div>` : ""),
          than: `<div class="gc" style="--c:${arr(it.options).length > 3 ? 2 : arr(it.options).length}">${arr(it.options).map((x, i) => `<button data-o="${i}" style="--g:${GC[i % GC.length]}">${u.rich(x)}</button>`).join("")}</div>${it.reasonPrompt ? `<label class="hq-ng"><span>${u.rich(it.reasonPrompt)}</span>${ui.textarea("ta", { value: cu.text || "", max: it.maxWords, rows: 3 })}</label>` : ""}`,
          chi: truoc ? "Nghe các bạn rồi, em giữ hay đổi ý?" : "Không có câu trả lời đúng hay sai. Em nêu ý của mình nhé."
        });
        ui.bindWordCount(el);
        const lay = () => ({ o, text: u.$("#ta", el) ? u.$("#ta", el).value.trim().slice(0, 1200) : "" });
        ctx.giu(() => (o == null ? null : lay()));
        const ve = () => (u.$$("[data-o]", el).forEach((b) => (b.classList.toggle("on", Number(b.dataset.o) === o), b.setAttribute("aria-pressed", Number(b.dataset.o) === o))), (u.$("[data-send]", el).disabled = o == null));
        u.$$("[data-o]", el).forEach((b) => (b.onclick = () => ((o = Number(b.dataset.o)), ve())));
        u.$("[data-send]", el).onclick = () => {
          const v = lay();
          if (it.reasonPrompt && !v.text) return u.toast("Em nêu thêm lí do nhé.", "bad");
          if (u.words(v.text) > it.maxWords) return u.toast(`Tối đa ${it.maxWords} từ.`, "bad");
          ctx.submit(v);
        };
        ve();
      },
      result(el, ctx) {
        const it = ctx.item || {};
        const v = (ctx.sub && ctx.sub.v) || null;
        el.innerHTML = `<div class="hq hq-kq">${HS.dai(ctx.featured ? "dung" : "cho", v ? (ctx.featured ? "Ý của em được chọn để chiếu" : "Đã nhận ý kiến của em") : "Em chưa chọn", "")}<div class="hq-c nho">${u.rich(it.question)}</div>${v ? `<div class="hx-b"><small>Em chọn</small><div><b>${u.rich(arr(it.options)[v.o] || "")}</b>${v.text ? `<p>${u.esc(v.text)}</p>` : ""}</div></div>` : ""}${ctx.answer && ctx.answer.conclusion ? HS.giai("Thầy cô chốt.", ui.md(ctx.answer.conclusion)) : ""}</div>`;
      }
    },
    screen(el, ctx) {
      const s = ctx.full || ctx.step;
      if (ctx.state.phase === "observe" && !ctx.item) return void (el.innerHTML = Man.mo(ctx, ["Chọn góc của em rồi nêu lí do", s.timer ? Man.gioY(s.timer) : ""]));
      const subs = u.vals(ctx.subs).map((x) => x.v).filter(Boolean);
      const truoc = s.from && ctx.data.subs ? u.vals(ctx.data.subs[s.from]).map((x) => x.v).filter(Boolean) : null;
      const show = ctx.mode === "live" || ctx.state.phase !== "open";
      const feat = u.vals(ctx.featured).filter((x) => typeof x === "string");
      const dem = (l, i) => l.filter((v) => Number(v.o) === i).length;
      const m = gonAnh(s.media);
      const chot = ctx.answer && ctx.answer.conclusion ? Man.giai("Chốt lại.", ui.md(ctx.answer.conclusion)) : "";
      if (!show) return void (el.innerHTML = `${Man.cau(u.rich(s.question))}${m ? `<div class="mc-ca">${Man.anh(m)}` : ""}<div class="gcm" style="--c:${m ? 1 : s.options.length > 3 ? 2 : s.options.length}">${s.options.map((o, i) => `<div style="--g:${GC[i % GC.length]}"><b>${u.rich(o)}</b></div>`).join("")}</div>${m ? "</div>" : ""}`);
      const trai = truoc && truoc.length
        ? `<div class="mk-l">${s.options.map((o, i) => `<div class="mk mv"><span class="k" style="background:${GC[i % GC.length]};color:#fff">${i + 1}</span><div class="mk-g"><div class="mk-t"><span>${u.rich(o)}</span></div><div class="mv-r"><small>Lần đầu</small><span><i style="width:${u.pct(dem(truoc, i), truoc.length)}%"></i></span><b>${dem(truoc, i)}</b></div><div class="mv-r r2"><small>Lần này</small><span><i style="width:${u.pct(dem(subs, i), subs.length)}%"></i></span><b>${dem(subs, i)}</b></div></div></div>`).join("")}</div>`
        : Man.hang(s.options.map((o, i) => ({ k: i + 1, t: u.rich(o), n: dem(subs, i) })), subs.length, { diem: false });
      el.innerHTML = Man.cau(u.rich(s.question), "nho") + Man.hai(trai, `${feat.slice(0, 3).map((t) => Man.goi("Ý của bạn.", `“${u.esc(t)}”`)).join("")}${chot}${feat.length ? "" : Man.anh(m)}`);
    },
    host(el, ctx) {
      const s = ctx.step;
      const { host, data, key } = ctx;
      const feats = (data.pub && data.pub.featured && data.pub.featured[key]) || {};
      const subs = u.vals(ctx.subs).map((x) => x.v).filter(Boolean);
      el.innerHTML =
        ui.bars(s.options.map((o, i) => ({ label: u.rich(o), value: subs.filter((v) => v.o === i).length })), { total: subs.length || 1 }) +
        `<h3 style="margin-top:14px">Lí do</h3>` +
        (u
          .entries(ctx.subs)
          .filter(([, x]) => x.v && x.v.text)
          .map(([c, x]) => `<div class="row nowrap" style="align-items:flex-start;margin-bottom:8px"><button class="btn sm ${feats[c] ? "primary" : ""}" data-feat="${u.esc(c)}" title="Đưa lên màn chiếu">★</button><div><b>${u.esc(ctx.nameOf(c))}</b> <span class="pill">${u.rich(s.options[x.v.o] || "")}</span> ${u.esc(x.v.text)}</div></div>`)
          .join("") || `<p class="muted small">Chưa có lí do.</p>`);
      u.$$("[data-feat]", el).forEach((b) => (b.onclick = () => host.feature(ctx.key, b.dataset.feat, `${s.options[ctx.subs[b.dataset.feat].v.o] || ""}: ${ctx.subs[b.dataset.feat].v.text}`)));
    }
  });

  /* ================= Bảng KWL ================= */
  const KWL = [
    ["k", "K – Em đã biết", "#2F6FDB"],
    ["w", "W – Em muốn biết", "#E8930C"],
    ["l", "L – Em đã học được", "#1E8E5A"]
  ];
  L360.KWL = KWL;
  L360.registerType({
    type: "kwl",
    label: "Bảng KWL",
    icon: "▥",
    desc: 'Kĩ thuật KWL: đầu giờ (stage "kw") học sinh ghi điều đã biết (K) và muốn biết (W) về chủ đề; cuối giờ (stage "l", trường "from" = id bước KWL đầu giờ) ghi điều đã học được (L). Màn chiếu hiện bảng ba cột bằng thẻ ghi chú của cả lớp.',
    fields: [
      { key: "question", label: "Chủ đề", kind: "textarea" },
      { key: "stage", label: "Thời điểm", kind: "select", options: [["kw", "Đầu giờ: K và W"], ["l", "Cuối giờ: L"]] },
      { key: "from", label: "Mã bước KWL đầu giờ (cho bước cuối giờ)", kind: "text" },
      { key: "maxWords", label: "Giới hạn từ mỗi ô", kind: "number" },
      { key: "timer", label: "Thời gian (giây)", kind: "number" }
    ],
    template: () => ({ type: "kwl", phase: "khoi-dong", title: "Bảng KWL", minutes: 4, question: "Chủ đề: …", stage: "kw", maxWords: 25, timer: 150 }),
    normalize(s) {
      s.stage = s.stage === "l" ? "l" : "kw";
      s.maxWords = Number(s.maxWords) || 25;
    },
    validate(s, err) {
      if (!s.question) err("Chưa có chủ đề.");
    },
    publicPayload: (s) => ({ question: s.question, stage: s.stage, maxWords: s.maxWords }),
    publicMeta: (s) => ({ question: s.question, stage: s.stage, from: s.from || "" }),
    describe: (s, key, v) => (v ? ["k", "w", "l"].filter((k) => v[k]).map((k) => `${k.toUpperCase()}: ${v[k]}`).join(" | ") : ""),
    student: {
      bai: (ctx) => KWL.filter(([k]) => (ctx.sub.v || {})[k]).map(([k, lab]) => `<p><b>${lab.replace(/^. – /, "")}:</b> ${u.esc(ctx.sub.v[k])}</p>`).join(""),
      input(el, ctx) {
        const it = ctx.item || {};
        const cu = ctx.nhap || (ctx.sub && ctx.sub.v) || {};
        const cols = it.stage === "l" ? KWL.slice(2) : KWL.slice(0, 2);
        el.innerHTML = HS.khung(ctx, { hoi: u.rich(it.question), than: cols.map(([k, lab]) => `<label class="hq-ng"><span>${lab.replace(/^. – /, "")}</span>${ui.textarea("kw-" + k, { value: cu[k] || "", max: it.maxWords, rows: 3 })}</label>`).join(""), chi: "Viết ngắn gọn, mỗi ô một ý. Hết giờ, máy tự nộp phần em đã viết." });
        ui.bindWordCount(el);
        const lay = () => {
          const v = {};
          cols.forEach(([k]) => { const t = u.$("#kw-" + k, el).value.trim().slice(0, 1200); if (t) v[k] = t; });
          return Object.keys(v).length ? v : null;
        };
        ctx.giu(lay);
        u.$("[data-send]", el).onclick = () => {
          const v = lay();
          if (!v) return u.toast("Em viết ít nhất một ô nhé.", "bad");
          if (Object.values(v).some((t) => u.words(t) > it.maxWords)) return u.toast(`Mỗi ô tối đa ${it.maxWords} từ.`, "bad");
          ctx.submit(v);
        };
      },
      result(el, ctx) {
        const v = (ctx.sub && ctx.sub.v) || {};
        el.innerHTML = `<div class="hq hq-kq">${HS.dai("cho", ctx.sub ? "Đã nhận bài của em" : "Em chưa nộp bài này", "Em nhìn lên màn chiếu nhé.")}<div class="hq-c nho">${u.rich((ctx.item || {}).question || "")}</div>${KWL.filter(([k]) => v[k]).map(([k, lab]) => `<div class="hx-b"><small>${lab.replace(/^. – /, "")}</small><div>${u.esc(v[k])}</div></div>`).join("")}</div>`;
      }
    },
    screen(el, ctx) {
      const s = ctx.full || ctx.step;
      if (ctx.state.phase === "observe" && !ctx.item) return void (el.innerHTML = Man.mo(ctx, [s.stage === "l" ? "Viết điều em đã học được" : "Viết điều em đã biết và muốn biết", s.timer ? Man.gioY(s.timer) : ""]));
      const mine = u.vals(ctx.subs).map((x) => x.v).filter(Boolean);
      const prev = s.from && ctx.data && ctx.data.subs ? u.vals(ctx.data.subs[s.from]).map((x) => x.v).filter(Boolean) : [];
      const src = { k: s.stage === "kw" ? mine : prev, w: s.stage === "kw" ? mine : prev, l: s.stage === "l" ? mine : [] };
      const show = ctx.mode === "live" || ctx.state.phase !== "open";
      const cot = s.stage === "kw" ? KWL.slice(0, 2) : prev.length ? KWL.slice(1) : KWL.slice(2);
      el.innerHTML = `${Man.cau(u.rich(s.question), "nho")}<div class="kwm" style="--c:${cot.length}">${cot.map(([k, lab, c]) => {
        const l = L360.Viec.gopTu(Object.fromEntries(src[k].map((v, i) => [i, { v: v[k] }])), 8); // ý trùng nhau gộp làm một, kèm số bạn
        const act = s.stage === "kw" || k === "l";
        return `<div style="--g:${c}"><h3>${lab.replace(/^. – /, "")}<b>${src[k].filter((v) => v[k]).length}</b></h3>${show || !act ? l.map((x) => `<p>${u.esc(x.t)}${x.n > 1 ? `<i>${x.n} bạn</i>` : ""}</p>`).join("") : `<p class="cho">Cả lớp đang viết</p>`}</div>`;
      }).join("")}</div>`;
    },
    host(el, ctx) {
      const subs = u.entries(ctx.subs).filter(([, x]) => x.v);
      el.innerHTML = `<p class="small muted">${subs.length} em đã gửi.</p>${subs.map(([c, x]) => `<div class="small" style="margin-bottom:6px"><b>${u.esc(ctx.nameOf(c))}</b>: ${["k", "w", "l"].filter((k) => x.v[k]).map((k) => `<b>${k.toUpperCase()}</b> ${u.esc(x.v[k])}`).join(" · ")}</div>`).join("")}`;
    }
  });
})();
