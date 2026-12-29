/* EXPLORE – Di sản 360: nhiệm vụ khám phá di tích qua ứng dụng Heritage Lens – Kinh Bắc Ký Sự.
   Học sinh mở đúng trang di tích (quét QR hoặc bấm nút), đọc/nghe thuyết minh, rồi trả lời nhiệm vụ. */
(function () {
  const L360 = window.L360;
  const u = L360.u;
  const ui = L360.ui;
  const SITES = window.L360_HERITAGE || [];
  const base = () => (L360.cfg.heritageLensUrl || "").replace(/\/?$/, "/");
  const siteUrl = (s) => (s.url ? s.url : s.siteId ? `${base()}#/site/${s.siteId}` : base());
  const siteName = (s) => s.siteName || (SITES.find((x) => x.id === s.siteId) || {}).name || "Heritage Lens – Kinh Bắc Ký Sự";

  L360.registerType({
    type: "explore",
    label: "Khám phá di sản (Heritage Lens)",
    icon: "⌖",
    desc: "Mở trang di tích trong ứng dụng Heritage Lens (31 di tích Kinh Bắc, có thuyết minh, ảnh, câu đố), rồi hoàn thành nhiệm vụ: trả lời ngắn hoặc trắc nghiệm.",
    releaseOnEnter: true,
    fields: [
      { key: "siteId", label: "Di tích", kind: "site" },
      { key: "url", label: "Hoặc đường dẫn khác", kind: "text", hint: "Để trống để dùng trang di tích trong Heritage Lens" },
      { key: "mission", label: "Nhiệm vụ khám phá", kind: "textarea" },
      { key: "answerType", label: "Kiểu trả lời", kind: "select", options: [["text", "Viết ngắn"], ["choice", "Trắc nghiệm"]] },
      { key: "options", label: "Phương án (nếu trắc nghiệm)", kind: "options" },
      { key: "maxWords", label: "Giới hạn từ (nếu viết)", kind: "number" },
      { key: "explain", label: "Giải thích / kết luận sau khi công bố", kind: "textarea" },
      { key: "timer", label: "Thời gian (giây)", kind: "number" }
    ],
    template: () => ({
      type: "explore",
      title: "Khám phá di sản",
      minutes: 6,
      siteId: "phat-tich",
      mission: "Mở trang di tích, nghe thuyết minh và cho biết một chi tiết chứng tỏ giá trị lịch sử của di tích.",
      answerType: "text",
      maxWords: 40,
      timer: 300
    }),
    normalize(s) {
      s.answerType = s.answerType === "choice" ? "choice" : "text";
      s.maxWords = Number(s.maxWords) || 40;
      if (s.answerType === "choice") s.options = s.options || [];
    },
    validate(s, err, warn) {
      if (!s.mission) err("Chưa có nhiệm vụ.");
      if (s.siteId && !SITES.find((x) => x.id === s.siteId)) warn(`Không thấy di tích "${s.siteId}" trong danh sách Heritage Lens.`);
      if (s.answerType === "choice" && (!s.options || s.options.length < 2)) err("Trắc nghiệm cần ít nhất 2 phương án.");
    },
    publicPayload: (s) => ({
      siteId: s.siteId || "",
      siteName: siteName(s),
      url: siteUrl(s),
      mission: s.mission,
      answerType: s.answerType,
      options: s.answerType === "choice" ? s.options : null,
      maxWords: s.maxWords
    }),
    answerPayload: (s) => ({ answer: s.answerType === "choice" ? s.answer : null, explain: s.explain || "" }),
    isCorrect: (s, key, v) => (s.answerType === "choice" && s.answer != null ? (v && v.choice) === s.answer : null),
    describe: (s, key, v) => (v ? (v.choice != null ? u.letter(v.choice) : v.text || "") : ""),
    student: {
      render(el, ctx) {
        const it = ctx.item || {};
        const st = ctx.state;
        const v = ctx.sub && ctx.sub.v;
        const ans = ctx.answer;
        const HS = L360.HS;
        const dau = `<div class="hx-b"><small>${u.esc(it.siteName)}</small><div>${u.rich(it.mission)}</div><p><a class="btn primary" href="${u.esc(it.url)}" target="_blank" rel="noopener" data-allow-leave>Mở Heritage Lens</a></p><p class="hq-p">Đọc, nghe thuyết minh, xem ảnh của di tích, rồi quay lại trang này để trả lời.</p></div>`;
        if (st.phase !== "open" || (v && !el._editing)) {
          const bai = !v ? "" : it.answerType === "choice" ? HS.pa(it.options || [], { chon: v.choice, dung: ans && ans.answer != null ? ans.answer : null, tat: true }) : `<div class="hx-b"><small>Bài của em</small><div>${u.esc(v.text)}</div></div>`;
          el.innerHTML = `<div class="hq hq-kq">${dau}${v ? "" : HS.dai("cho", st.phase === "observe" ? "Khám phá trước đã" : "Em chưa trả lời", st.phase === "observe" ? "Thầy cô sẽ mở phần trả lời sau." : "")}${bai}${ans && ans.explain ? HS.giai("Vì sao?", ui.md(ans.explain)) : ""}${v && st.phase === "open" ? `<p class="center"><button class="btn" data-edit>Sửa câu trả lời</button></p>` : ""}</div>`;
          const e = u.$("[data-edit]", el);
          if (e) e.onclick = () => ((el._editing = true), L360.types.explore.student.render(el, ctx));
          return;
        }
        const cu = ctx.nhap || v || {};
        let sel = cu.choice != null ? cu.choice : null;
        const chon = it.answerType === "choice";
        el.innerHTML = HS.khung(ctx, { tren: dau, than: chon ? HS.pa(it.options || [], { chon: sel }) : ui.textarea("ta", { value: cu.text || "", max: it.maxWords, rows: 4 }) });
        ui.bindWordCount(el);
        const lay = () => (chon ? (sel == null ? null : { choice: sel }) : u.$("#ta", el).value.trim() ? { text: u.$("#ta", el).value.trim().slice(0, 2000) } : null);
        ctx.giu(lay);
        u.$$("[data-opt]", el).forEach((b) => (b.onclick = () => ((sel = Number(b.dataset.opt)), u.$$("[data-opt]", el).forEach((x) => x.classList.toggle("chon", x === b)))));
        u.$("[data-send]", el).onclick = () => {
          const t = lay();
          if (!t) return u.toast(chon ? "Em chọn một phương án nhé." : "Em viết câu trả lời nhé.", "bad");
          if (t.text && u.words(t.text) > it.maxWords) return u.toast(`Tối đa ${it.maxWords} từ.`, "bad");
          el._editing = false;
          ctx.submit(t);
        };
      }
    },
    screen(el, ctx) {
      const Man = L360.Man;
      const it = ctx.item || {};
      const subs = u.vals(ctx.subs);
      const ans = ctx.answer;
      let kq = "";
      if (ctx.mode === "live" || ctx.state.phase !== "open") {
        if (it.answerType === "choice") {
          const c = (it.options || []).map(() => 0);
          subs.forEach((s) => s.v && c[s.v.choice] != null && c[s.v.choice]++);
          if (subs.length) kq = Man.hang((it.options || []).map((o, i) => ({ k: u.letter(i), t: u.rich(o), n: c[i], dung: !!ans && ans.answer === i })), subs.length, { diem: !!ans });
        } else kq = Man.noi(u.vals(ctx.featured).filter((x) => typeof x === "string").slice(0, 3)) || (subs.length ? `<p class="mc-ghi">${subs.length} bạn đã gửi câu trả lời.</p>` : "");
      }
      el.innerHTML = Man.hai(`${Man.cau(`${u.esc(it.siteName || "")}`)}<div class="mk-giai">${u.rich(it.mission)}</div>${kq}${ans && ans.explain ? Man.giai("Vì sao?", ui.md(ans.explain)) : ""}`, `<div class="qr-t"><div>${u.qr(it.url || base(), 6)}</div><p>Quét mã để mở Heritage Lens</p></div>`, "rong");
    },
    host(el, ctx) {
      const s = ctx.step;
      const subs = u.entries(ctx.subs);
      el.innerHTML = `<p class="small"><a href="${u.esc(siteUrl(s))}" target="_blank" rel="noopener">${u.esc(siteName(s))} ↗</a></p>${
        subs.length
          ? subs
              .map(([c, x]) => `<div class="small" style="border-bottom:1px solid var(--line);padding:6px 0"><b>${u.esc(ctx.nameOf(c))}</b>: ${u.esc(L360.types.explore.describe(s, s.id, x.v))}</div>`)
              .join("")
          : `<p class="muted small">Chưa có câu trả lời.</p>`
      }`;
    }
  });
  L360.heritage = { SITES, siteUrl, siteName, base };
})();
