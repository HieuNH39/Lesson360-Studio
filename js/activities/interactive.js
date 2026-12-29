/* Mẫu hoạt động tương tác: Chọn thẻ + giả thuyết, Ghép nối, Sắp xếp trình tự. */
(function () {
  const L360 = window.L360;
  const u = L360.u;
  const ui = L360.ui;
  const Man = L360.Man;
  const HS = L360.HS;
  const B = L360.blocks;
  const anhHS = (m) => (m && (m.image || m.src) ? `<figure class="hq-a"><img src="${u.esc(m.image || m.src)}" alt="${u.esc(m.caption || "")}" data-xem></figure>` : "");
  const gon = (m) => (m && (m.image || m.src) ? { image: m.image || m.src, caption: m.caption || "", credit: m.credit || "" } : null);
  const baiVan = (ctx) => (ctx.sub && ctx.sub.v) || {};
  const nhanXet = (ctx) => HS.dai(ctx.sub ? (ctx.featured ? "dung" : "cho") : "cho", ctx.sub ? (ctx.featured ? "Bài của em được chọn để chiếu" : "Đã nhận bài của em") : "Em chưa nộp bài này", ctx.answer ? "" : "Em nhìn lên màn chiếu nhé.");
  // Ghép bảng kết quả với hình, kết luận ở cột phải
  const haiCot = (trai, it, ans, nhan, them = "") => Man.hai(trai, `${Man.anh(it.media)}${ans && (ans.conclusion || ans.explain) ? Man.giai(nhan, ui.md(ans.conclusion || ans.explain)) : ""}${them}`);

  void B;
  // Thứ tự xáo trộn cố định theo bước (mọi máy giống nhau), không trùng thứ tự gốc.
  const perm = (s, n) => {
    const idx = Array.from({ length: n }, (_, i) => i);
    let p = u.shuffle(idx, `${s.id}|${s.title}|${n}`);
    if (n > 1 && p.every((v, i) => v === i)) p = p.slice(1).concat(p[0]);
    return p; // p[pos] = chỉ số gốc
  };

  /* ---------------- Chọn thẻ + giả thuyết ---------------- */
  L360.registerType({
    type: "cards",
    label: "Chọn thẻ + giả thuyết",
    icon: "▦",
    desc: "Học sinh chọn tối đa N thẻ (yếu tố, nguyên nhân, đặc điểm…) và viết giả thuyết ngắn; màn chiếu hiện tần suất các thẻ.",
    fields: [
      { key: "question", label: "Câu hỏi", kind: "textarea" },
      { key: "cards", label: "Các thẻ", kind: "list" },
      { key: "maxPick", label: "Số thẻ tối đa được chọn", kind: "number" },
      { key: "textPrompt", label: "Yêu cầu viết (để trống nếu không cần)", kind: "text" },
      { key: "maxWords", label: "Giới hạn từ", kind: "number" },
      { key: "conclusion", label: "Kết luận công bố cuối hoạt động", kind: "textarea" },
      { key: "timer", label: "Thời gian (giây)", kind: "number" }
    ],
    template: () => ({
      type: "cards",
      title: "Chọn thẻ",
      minutes: 3,
      question: "Những yếu tố nào…?",
      cards: ["Yếu tố 1", "Yếu tố 2", "Yếu tố 3", "Yếu tố 4"],
      maxPick: 3,
      textPrompt: "Viết giả thuyết của em",
      maxWords: 30,
      conclusion: "",
      timer: 90
    }),
    normalize(s) {
      s.cards = (s.cards || []).map((c) => (typeof c === "string" ? c : c.text || ""));
      s.maxPick = Number(s.maxPick) || Math.min(3, s.cards.length);
      s.maxWords = Number(s.maxWords) || 30;
    },
    validate(s, err) {
      if (!s.question) err("Chưa có câu hỏi.");
      if (!s.cards || s.cards.length < 2) err("Cần ít nhất 2 thẻ.");
    },
    publicPayload: (s) => ({ question: s.question, cards: s.cards, maxPick: s.maxPick, textPrompt: s.textPrompt || "", maxWords: s.maxWords, media: gon(s.media) }),
    answerPayload: (s) => ({ conclusion: s.conclusion || "" }),
    describe: (s, key, v) => (v ? `${u.vals(v.picks).map((i) => s.cards[i]).join("; ")}${v.text ? ` | ${v.text}` : ""}` : ""),
    student: {
      bai: (ctx) => `${u.vals(baiVan(ctx).picks).map((i) => `<span class="the on">${u.rich(ctx.item.cards[i])}</span>`).join(" ")}${baiVan(ctx).text ? `<p>${u.esc(baiVan(ctx).text)}</p>` : ""}`,
      input(el, ctx) {
        const it = ctx.item || {};
        const cu = ctx.nhap || baiVan(ctx);
        let picks = u.vals(cu.picks).slice();
        el.innerHTML = HS.khung(ctx, {
          hoi: u.rich(it.question),
          tren: anhHS(it.media),
          than: `<p class="hq-l">Chọn tối đa ${it.maxPick} thẻ</p><div class="thes">${it.cards.map((c, i) => `<button class="the" data-c="${i}">${u.rich(c)}</button>`).join("")}</div>
          ${it.textPrompt ? `<label class="hq-ng"><span>${u.rich(it.textPrompt)}</span>${ui.textarea("ta", { value: cu.text || "", max: it.maxWords, rows: 3 })}</label>` : ""}`,
          chi: it.textPrompt ? "Chọn thẻ và viết ý của em rồi gửi. Hết giờ, máy tự nộp phần em đã làm." : ""
        });
        ui.bindWordCount(el);
        const lay = () => ({ picks: picks.slice().sort((a, b) => a - b), text: u.$("#ta", el) ? u.$("#ta", el).value.trim().slice(0, 1200) : "" });
        const ve = () => {
          u.$$("[data-c]", el).forEach((b) => (b.classList.toggle("on", picks.includes(Number(b.dataset.c))), b.setAttribute("aria-pressed", picks.includes(Number(b.dataset.c)))));
          u.$("[data-send]", el).disabled = !picks.length;
        };
        ctx.giu(() => (picks.length || lay().text ? lay() : null));
        u.$$("[data-c]", el).forEach((b) => (b.onclick = () => {
          const i = Number(b.dataset.c);
          if (picks.includes(i)) picks = picks.filter((x) => x !== i);
          else if (picks.length < it.maxPick) picks.push(i);
          else return u.toast(`Em chỉ chọn tối đa ${it.maxPick} thẻ. Chạm lại thẻ đã chọn để bỏ.`);
          ve();
        }));
        u.$("[data-send]", el).onclick = () => {
          const v = lay();
          if (it.textPrompt && !v.text) return u.toast("Em viết thêm ý của mình nhé.", "bad");
          if (u.words(v.text) > it.maxWords) return u.toast(`Tối đa ${it.maxWords} từ.`, "bad");
          ctx.submit(v);
        };
        ve();
      },
      result(el, ctx) {
        const it = ctx.item || {};
        const v = baiVan(ctx);
        el.innerHTML = `<div class="hq hq-kq">${nhanXet(ctx)}<div class="hq-c nho">${u.rich(it.question)}</div>
          <div class="thes">${(it.cards || []).map((c, i) => `<span class="the ${u.vals(v.picks).includes(i) ? "on" : ""}">${u.rich(c)}</span>`).join("")}</div>
          ${v.text ? `<div class="hx-b"><small>Em viết</small><div>${u.esc(v.text)}</div></div>` : ""}${ctx.answer && ctx.answer.conclusion ? HS.giai("Kết luận.", ui.md(ctx.answer.conclusion)) : ""}</div>`;
      }
    },
    screen(el, ctx) {
      const it = ctx.item;
      if (!it) return void (el.innerHTML = Man.mo(ctx, [ctx.full ? `Chọn tối đa ${ctx.full.maxPick} thẻ` : "", ctx.full && ctx.full.textPrompt ? "Viết một câu nêu ý của em" : "", ctx.full && ctx.full.timer ? Man.gioY(ctx.full.timer) : ""]));
      const cnt = Array(it.cards.length).fill(0);
      const subs = u.vals(ctx.subs);
      subs.forEach((s) => u.vals(s.v && s.v.picks).forEach((i) => cnt[i] != null && cnt[i]++));
      const feat = u.vals(ctx.featured).filter((x) => typeof x === "string");
      const show = ctx.mode === "live" || ctx.state.phase !== "open";
      if (!show) return void (el.innerHTML = Man.cau(u.rich(it.question), it.cards.length > 6 ? "nho" : "") + (it.media && it.cards.length < 5 ? `<div class="mc-ca">${Man.anh(it.media)}${Man.pa(it.cards, { cot: 1, so: true })}</div>` : Man.pa(it.cards, { so: true })));
      const l = cnt.map((n, i) => ({ k: i + 1, t: u.rich(it.cards[i]), n })); // giữ thứ tự thẻ trong bài để lời kết “ba thẻ đầu…” khớp với màn chiếu
      el.innerHTML = Man.cau(u.rich(it.question), "nho") + haiCot(Man.hang(l, subs.length, { diem: false }), it, ctx.answer, "Kết luận.", feat.length ? feat.slice(0, 2).map((t) => Man.goi("Ý của bạn.", `“${u.esc(t)}”`)).join("") : "");
    },
    host(el, ctx) {
      const s = ctx.step;
      const { host, data, key } = ctx;
      const feats = (data.pub && data.pub.featured && data.pub.featured[key]) || {};
      const cnt = Array(s.cards.length).fill(0);
      u.vals(ctx.subs).forEach((x) => u.vals(x.v && x.v.picks).forEach((i) => cnt[i] != null && cnt[i]++));
      el.innerHTML =
        ui.bars(
          s.cards.map((c, i) => ({ label: u.rich(c), value: cnt[i] })),
          { total: Object.keys(ctx.subs).length || 1 }
        ) +
        `<h3 style="margin-top:14px">Bài viết của học sinh</h3>` +
        (u
          .entries(ctx.subs)
          .filter(([, x]) => x.v && x.v.text)
          .map(
            ([c, x]) =>
              `<div class="row nowrap" style="align-items:flex-start;margin-bottom:8px"><button class="btn sm ${feats[c] ? "primary" : ""}" data-feat="${u.esc(c)}" title="Đưa lên màn chiếu">★</button><div><b>${u.esc(ctx.nameOf(c))}</b>: ${u.esc(x.v.text)}</div></div>`
          )
          .join("") || `<p class="muted small">Chưa có bài viết.</p>`);
      u.$$("[data-feat]", el).forEach((b) => (b.onclick = () => host.feature(ctx.key, b.dataset.feat, ctx.subs[b.dataset.feat].v.text)));
    }
  });

  /* ---------------- Ghép nối ---------------- */
  L360.registerType({
    type: "match",
    label: "Ghép nối",
    icon: "⇋",
    desc: "Ghép mỗi ý ở cột trái với một ý ở cột phải (thứ tự cột phải được xáo trộn); có thể yêu cầu viết 1 câu giải thích.",
    fields: [
      { key: "question", label: "Yêu cầu", kind: "textarea" },
      { key: "pairs", label: "Các cặp đúng (trái – phải)", kind: "pairs" },
      { key: "whyPrompt", label: "Yêu cầu giải thích (để trống nếu không cần)", kind: "text" },
      { key: "explain", label: "Giải thích sau khi công bố", kind: "textarea" },
      { key: "timer", label: "Thời gian (giây)", kind: "number" }
    ],
    template: () => ({
      type: "match",
      title: "Ghép nối",
      minutes: 4,
      question: "Ghép mỗi … với … phù hợp.",
      pairs: [
        { left: "Ý trái 1", right: "Ý phải 1" },
        { left: "Ý trái 2", right: "Ý phải 2" },
        { left: "Ý trái 3", right: "Ý phải 3" }
      ],
      whyPrompt: "",
      explain: "",
      timer: 120
    }),
    validate(s, err) {
      if (!s.pairs || s.pairs.length < 2) err("Cần ít nhất 2 cặp.");
      (s.pairs || []).forEach((p, i) => (!p.left || !p.right) && err(`Cặp ${i + 1} thiếu nội dung.`));
    },
    publicPayload(s) {
      const p = perm(s, s.pairs.length);
      return { question: s.question || "", lefts: s.pairs.map((x) => x.left), rights: p.map((i) => s.pairs[i].right), whyPrompt: s.whyPrompt || "", media: gon(s.media) };
    },
    answerPayload(s) {
      const p = perm(s, s.pairs.length);
      // map[trái i] = vị trí của vế phải đúng trong danh sách đã xáo
      return { map: s.pairs.map((_, i) => p.indexOf(i)), explain: s.explain || "" };
    },
    isCorrect(s, key, v) {
      if (!v || !v.m) return false;
      const p = perm(s, s.pairs.length);
      return s.pairs.every((_, i) => u.vals(v.m)[i] === p.indexOf(i));
    },
    describe(s, key, v) {
      if (!v || !v.m) return "";
      return u.vals(v.m).map((r, i) => `${i + 1}→${r == null || r < 0 ? "?" : u.letter(r)}`).join("; ") + (v.why ? ` | ${v.why}` : "");
    },
    student: {
      bai: (ctx) => ctx.item.lefts.map((l, i) => `<p>${u.rich(l)} → <b>${(u.vals(baiVan(ctx).m)[i]) >= 0 ? u.rich(ctx.item.rights[u.vals(baiVan(ctx).m)[i]]) : "chưa ghép"}</b></p>`).join(""),
      input(el, ctx) {
        const it = ctx.item || {};
        const cu = ctx.nhap || baiVan(ctx);
        const m = it.lefts.map((_, i) => (u.vals(cu.m)[i] >= 0 ? u.vals(cu.m)[i] : -1));
        let act = m.findIndex((x) => x < 0);
        el.innerHTML = HS.khung(ctx, {
          hoi: u.rich(it.question),
          tren: anhHS(it.media),
          than: `<div class="gn"></div>${it.whyPrompt ? `<label class="hq-ng"><span>${u.rich(it.whyPrompt)}</span><textarea id="why" rows="2" maxlength="600">${u.esc(cu.why || "")}</textarea></label>` : ""}`,
          chi: "Chạm một ô bên trái, rồi chạm ý phù hợp. Chạm ô đã ghép để đổi."
        });
        const lay = () => {
          const v = { m: m.slice() };
          const w = u.$("#why", el);
          if (w && w.value.trim()) v.why = w.value.trim().slice(0, 600);
          return v;
        };
        ctx.giu(() => (m.some((x) => x >= 0) ? lay() : null));
        const ve = () => {
          const con = it.rights.map((r, j) => [r, j]).filter(([, j]) => !m.includes(j));
          u.$(".gn", el).innerHTML = `<div class="gn-t">${it.lefts.map((l, i) => `<button class="gn-o ${act === i ? "act" : ""} ${m[i] >= 0 ? "co" : ""}" data-i="${i}"><i>${i + 1}</i><span>${u.rich(l)}</span><b>${m[i] >= 0 ? u.rich(it.rights[m[i]]) : "?"}</b></button>`).join("")}</div>
            <div class="gn-p">${con.map(([r, j]) => `<button class="dd-chip" data-j="${j}">${u.rich(r)}</button>`).join("") || `<p class="hq-p">Đã ghép hết. Kiểm tra lại rồi gửi.</p>`}</div>`;
          u.$$("[data-i]", el).forEach((b) => (b.onclick = () => ((act = Number(b.dataset.i)), (m[act] = -1), ve())));
          u.$$("[data-j]", el).forEach((b) => (b.onclick = () => {
            if (act < 0) return;
            m[act] = Number(b.dataset.j);
            act = m.findIndex((x) => x < 0);
            ve();
          }));
          u.$("[data-send]", el).disabled = m.some((x) => x < 0);
        };
        u.$("[data-send]", el).onclick = () => ctx.submit(lay());
        ve();
      },
      result(el, ctx) {
        const it = ctx.item || {};
        const m = u.vals(baiVan(ctx).m);
        const ans = ctx.answer;
        const n = ans ? it.lefts.filter((_, i) => m[i] === ans.map[i]).length : 0;
        el.innerHTML = `<div class="hq hq-kq">${ans && ctx.sub && !ctx.khongDiem ? HS.dai(n === it.lefts.length ? "dung" : n ? "phan" : "sai", `Em ghép đúng ${n}/${it.lefts.length} cặp`, n === it.lefts.length ? "Chính xác cả bài!" : "Xem lại những cặp chưa khớp nhé.") : nhanXet(ctx)}<div class="hq-c nho">${u.rich(it.question)}</div><div class="gn-t">${it.lefts.map((l, i) => {
          const ok = ans && ctx.sub ? m[i] === ans.map[i] : null;
          return `<div class="gn-o co ${ok == null ? "" : ok ? "dung" : "sai"}"><i>${i + 1}</i><span>${u.rich(l)}</span><b>${ans && !ctx.sub ? u.rich(it.rights[ans.map[i]]) : m[i] >= 0 ? u.rich(it.rights[m[i]]) : "chưa ghép"}${ans && ctx.sub && !ok ? `<em>Đúng: ${u.rich(it.rights[ans.map[i]])}</em>` : ""}</b></div>`;
        }).join("")}</div>${ans && ans.explain ? HS.giai("Vì sao?", ui.md(ans.explain)) : ""}</div>`;
      }
    },
    screen(el, ctx) {
      const it = ctx.item;
      if (!it) return void (el.innerHTML = Man.mo(ctx, [ctx.full ? `${ctx.full.pairs.length} cặp cần ghép` : "", ctx.full && ctx.full.timer ? Man.gioY(ctx.full.timer) : ""]));
      const subs = u.vals(ctx.subs).filter((s) => s.v && s.v.m);
      const ans = ctx.answer;
      if (!ans) return void (el.innerHTML = `${Man.cau(u.rich(it.question), it.lefts.length > 4 ? "nho" : "")}<div class="mc-gh"><div>${it.lefts.map((l, i) => `<div class="mc-o"><span class="k">${i + 1}</span><span>${u.rich(l)}</span></div>`).join("")}</div><div>${it.rights.map((r, j) => `<div class="mc-o"><span class="k">${u.letter(j)}</span><span>${u.rich(r)}</span></div>`).join("")}</div></div>`);
      const dung = it.lefts.map((_, i) => subs.filter((s) => u.vals(s.v.m)[i] === ans.map[i]).length);
      const ca = subs.filter((s) => it.lefts.every((_, i) => u.vals(s.v.m)[i] === ans.map[i])).length;
      const kem = dung.map((n, i) => [n, i]).sort((a, b) => a[0] - b[0])[0];
      el.innerHTML = Man.cau(u.rich(it.question), "nho") + haiCot(`${ctx.khongDiem ? "" : Man.tong(ca, subs.length, "bạn ghép đúng cả bài")}${Man.hang(it.lefts.map((l, i) => ({ k: i + 1, t: `${u.rich(l)} <span class="mk-m">→</span> <span class="mk-dd">${u.rich(it.rights[ans.map[i]])}</span>`, n: dung[i] })), subs.length, { diem: false })}`, it, ans, "Vì sao?", kem && subs.length && kem[0] < subs.length ? Man.goi(`${subs.length - kem[0]} bạn nhầm cặp ${kem[1] + 1}.`, `Vì sao “${u.rich(it.lefts[kem[1]])}” đi với “${u.rich(it.rights[ans.map[kem[1]]])}”?`) : "");
    },
    host(el, ctx) {
      const s = ctx.step;
      const p = perm(s, s.pairs.length);
      const subs = u.vals(ctx.subs);
      el.innerHTML = `<p class="small muted">Đáp án: ${s.pairs.map((_, i) => `${i + 1}→${u.letter(p.indexOf(i))}`).join(" · ")}</p>${ui.bars(
        s.pairs.map((x, i) => ({ label: `${i + 1}. ${u.rich(x.left)}`, value: subs.filter((v) => v.v && v.v.m && u.vals(v.v.m)[i] === p.indexOf(i)).length, correct: true })),
        { total: subs.length || 1 }
      )}`;
    }
  });

  /* ---------------- Sắp xếp trình tự ---------------- */
  L360.registerType({
    type: "order",
    label: "Sắp xếp trình tự",
    icon: "↕",
    desc: "Sắp xếp sự kiện, bước, giai đoạn theo đúng thứ tự (trục thời gian, quy trình). Nhập các mục theo thứ tự ĐÚNG; hệ thống tự xáo trộn.",
    fields: [
      { key: "question", label: "Yêu cầu", kind: "textarea" },
      { key: "items", label: "Các mục theo thứ tự đúng", kind: "list" },
      { key: "explain", label: "Giải thích sau khi công bố", kind: "textarea" },
      { key: "timer", label: "Thời gian (giây)", kind: "number" }
    ],
    template: () => ({ type: "order", title: "Sắp xếp trình tự", minutes: 3, question: "Sắp xếp các sự kiện theo trình tự thời gian.", items: ["Sự kiện 1", "Sự kiện 2", "Sự kiện 3", "Sự kiện 4"], explain: "", timer: 90 }),
    validate(s, err) {
      if (!s.items || s.items.length < 3) err("Cần ít nhất 3 mục.");
    },
    publicPayload(s) {
      const p = perm(s, s.items.length);
      return { question: s.question || "", items: p.map((i) => s.items[i]), media: gon(s.media) };
    },
    answerPayload(s) {
      const p = perm(s, s.items.length);
      return { seq: s.items.map((_, i) => p.indexOf(i)), explain: s.explain || "" };
    },
    isCorrect(s, key, v) {
      if (!Array.isArray(v)) return false;
      const p = perm(s, s.items.length);
      return v.length === s.items.length && v.every((pos, k) => p[pos] === k);
    },
    describe: (s, key, v) => (Array.isArray(v) ? v.map((x) => u.letter(x)).join("-") : ""),
    student: {
      bai: (ctx) => `<ol class="xs-b">${(Array.isArray(ctx.sub.v) ? ctx.sub.v : []).map((p) => `<li>${u.rich(ctx.item.items[p])}</li>`).join("")}</ol>`,
      input(el, ctx) {
        const it = ctx.item || {};
        const cu = Array.isArray(ctx.nhap) ? ctx.nhap : ctx.sub && Array.isArray(ctx.sub.v) ? ctx.sub.v : null;
        const seq = cu && cu.length === it.items.length ? cu.slice() : it.items.map((_, i) => i);
        let chon = -1;
        let doi = !!cu;
        el.innerHTML = HS.khung(ctx, { hoi: u.rich(it.question), tren: anhHS(it.media), than: `<div class="xs"></div>`, chi: "Chạm hai mục để đổi chỗ, hoặc dùng mũi tên. Mục trên cùng là đầu tiên." });
        ctx.giu(() => (doi ? seq.slice() : null));
        const ve = () => {
          u.$(".xs", el).innerHTML = seq.map((p, k) => `<div class="xs-o ${chon === k ? "act" : ""}"><button class="xs-t" data-k="${k}"><i>${k + 1}</i><span>${u.rich(it.items[p])}</span></button><button class="xs-n" data-d="-1" data-k="${k}" ${k ? "" : "disabled"} aria-label="Chuyển lên">▲</button><button class="xs-n" data-d="1" data-k="${k}" ${k < seq.length - 1 ? "" : "disabled"} aria-label="Chuyển xuống">▼</button></div>`).join("");
          u.$$(".xs button", el).forEach((b) => (b.onclick = () => {
            const k = Number(b.dataset.k);
            if (b.dataset.d) tro(k, k + Number(b.dataset.d));
            else if (chon < 0) chon = k;
            else if (chon === k) chon = -1;
            else tro(chon, k);
            ve();
          }));
        };
        const tro = (a, c) => (([seq[a], seq[c]] = [seq[c], seq[a]]), (chon = -1), (doi = true));
        u.$("[data-send]", el).onclick = () => ctx.submit(seq.slice());
        ve();
      },
      result(el, ctx) {
        const it = ctx.item || {};
        const v = Array.isArray(ctx.sub && ctx.sub.v) ? ctx.sub.v : [];
        const ans = ctx.answer;
        const n = ans ? ans.seq.filter((p, k) => v[k] === p).length : 0;
        el.innerHTML = `<div class="hq hq-kq">${ans && ctx.sub && !ctx.khongDiem ? HS.dai(n === it.items.length ? "dung" : n ? "phan" : "sai", n === it.items.length ? "Đúng cả thứ tự!" : `Đúng vị trí ${n}/${it.items.length} mục`, "") : nhanXet(ctx)}<div class="hq-c nho">${u.rich(it.question)}</div>
          <div class="xs">${(ans ? ans.seq : v).map((p, k) => `<div class="xs-o ${ans && ctx.sub ? (v[k] === p ? "dung" : "sai") : ""}"><div class="xs-t"><i>${k + 1}</i><span>${u.rich(it.items[p])}${ans && v[k] !== p && v[k] != null ? `<em>Em đặt: ${u.rich(it.items[v[k]])}</em>` : ""}</span></div></div>`).join("")}</div>${ans && ans.explain ? HS.giai("Vì sao?", ui.md(ans.explain)) : ""}</div>`;
      }
    },
    screen(el, ctx) {
      const it = ctx.item;
      if (!it) return void (el.innerHTML = Man.mo(ctx, [ctx.full ? `${ctx.full.items.length} mục cần xếp` : "", ctx.full && ctx.full.timer ? Man.gioY(ctx.full.timer) : ""]));
      const ans = ctx.answer;
      const subs = u.vals(ctx.subs).map((s) => s.v).filter(Array.isArray);
      if (!ans) return void (el.innerHTML = Man.cau(u.rich(it.question), it.items.length > 5 ? "nho" : "") + (it.media ? `<div class="mc-ca">${Man.anh(it.media)}${Man.pa(it.items, { cot: 1 })}</div>` : Man.pa(it.items, {})));
      const dung = ans.seq.map((p, k) => subs.filter((v) => v[k] === p).length);
      const ca = subs.filter((v) => ans.seq.every((p, k) => v[k] === p)).length;
      const kem = dung.map((n, i) => [n, i]).sort((a, b) => a[0] - b[0])[0];
      el.innerHTML = Man.cau(u.rich(it.question), "nho") + haiCot(`${ctx.khongDiem ? "" : Man.tong(ca, subs.length, "bạn xếp đúng cả thứ tự")}${Man.hang(ans.seq.map((p, k) => ({ k: k + 1, t: u.rich(it.items[p]), n: dung[k] })), subs.length, { diem: false })}`, it, ans, "Vì sao?", kem && subs.length && kem[0] < subs.length ? Man.goi(`Vị trí ${kem[1] + 1} nhiều bạn nhầm nhất.`, `Vì sao “${u.rich(it.items[ans.seq[kem[1]]])}” đứng ở đây?`) : "");
    },
    host(el, ctx) {
      const s = ctx.step;
      const subs = u.vals(ctx.subs);
      const ok = subs.filter((x) => L360.types.order.isCorrect(s, s.id, x.v)).length;
      el.innerHTML = `<p class="small muted">Thứ tự đúng: ${s.items.map((t, i) => `${i + 1}. ${u.rich(t)}`).join(" · ")}</p>${ui.bars([{ label: "Sắp xếp đúng hoàn toàn", value: ok, correct: true }], {
        total: subs.length || 1
      })}`;
    }
  });
})();
