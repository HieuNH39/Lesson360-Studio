/* Mẫu hoạt động theo nhóm: Nhiệm vụ nhóm (hồ sơ chuyên gia), Triển lãm – nhận xét chéo, Lựa chọn / đấu giá của nhóm. */
(function () {
  const L360 = window.L360;
  const u = L360.u;
  const ui = L360.ui;
  const Man = L360.Man;
  const HS = L360.HS;
  const nhanMuc = (t) => (/[?!:…]\s*$/.test(String(t || "")) ? u.rich(t) : `${u.rich(t)}:`);
  const nhanNhom = (g) => (g ? `<span class="nh-n" style="--g:${u.esc(g.color)}">${u.esc(g.name)}</span>` : "");

  const resFor = (s, gIndex) => (s.resources || []).filter((r) => !r.for || !r.for.length || r.for.includes(gIndex + 1));
  const resHtml = (list) =>
    list.length
      ? list
          .map(
            (r) => `<div class="hx-b gw-tl"><h3>${u.rich(r.title || "Tư liệu")}</h3>${ui.media({
              image: r.image,
              caption: r.caption,
              credit: r.credit,
              link: r.link,
              linkTitle: r.linkTitle
            })}<div class="md">${ui.md(r.body || r.text || "")}</div></div>`
          )
          .join("")
      : `<p class="hq-p">Nhóm em dùng sách giáo khoa và tư liệu thầy cô phát.</p>`;

  /* ---------------- Nhiệm vụ nhóm – hồ sơ chuyên gia ---------------- */
  L360.registerType({
    type: "groupwork",
    label: "Nhiệm vụ nhóm (hồ sơ)",
    icon: "◫",
    desc: "Mỗi nhóm có tư liệu riêng, phân vai, thành viên gửi đóng góp, Thư kí soạn hồ sơ theo các mục A, B, C… rồi nộp. Giáo viên theo dõi tiến độ từng nhóm.",
    groupMode: true,
    fields: [
      { key: "task", label: "Nhiệm vụ của nhóm", kind: "textarea" },
      { key: "roles", label: "Các vai trong nhóm (vai đầu tiên là Thư kí)", kind: "list" },
      { key: "fields", label: "Các mục của hồ sơ", kind: "fieldsList" },
      { key: "resources", label: "Tư liệu (JSON nâng cao)", kind: "json", hint: '[{"title":"…","body":"…","image":"","credit":"","for":[1]}] – "for" là số thứ tự nhóm, để trống = mọi nhóm' },
      { key: "timer", label: "Thời gian (giây)", kind: "number" }
    ],
    template: () => ({
      type: "groupwork",
      title: "Nghiên cứu nhóm",
      minutes: 12,
      task: "Đọc tư liệu, thảo luận và hoàn thành hồ sơ nhóm.",
      roles: ["Thư kí", "Trưởng nhóm", "Người tìm tư liệu", "Người thuyết trình"],
      fields: [
        { key: "A", label: "Thông tin chính" },
        { key: "B", label: "Ý nghĩa" }
      ],
      resources: [{ title: "Tư liệu chung", body: "Đọc SGK trang …" }],
      timer: 600
    }),
    normalize(s) {
      s.roles = (s.roles || ["Thư kí"]).map(String);
      s.fields = (s.fields || []).map((f, i) => (typeof f === "string" ? { key: u.letter(i), label: f } : Object.assign({ key: u.letter(i) }, f)));
      s.timer = Number(s.timer) || 600;
    },
    validate(s, err, warn) {
      if (!s.fields || !s.fields.length) err("Hồ sơ cần ít nhất 1 mục.");
      if (!s.task) warn("Chưa ghi nhiệm vụ của nhóm.");
    },
    keys: (s) => [{ key: s.id, label: s.title }],
    publicPayload: (s) => ({ task: s.task || "", roles: s.roles, fields: s.fields.map((f) => ({ key: f.key, label: f.label, hint: f.hint || "" })), resources: s.resources || [] }),
    answerPayload: () => null,
    describe: (s, key, v) => (v && v.fields ? s.fields.map((f) => `${f.key}. ${f.label}: ${(v.fields || {})[f.key] || ""}`).join(" | ") : ""),
    student: {
      render(el, ctx) {
        const it = ctx.item || {};
        const gi = ctx.groups.findIndex((g) => g.id === (ctx.group && ctx.group.id));
        const st = ctx.state;
el.innerHTML = `<div class="hq"><div class="hq-c dai">${u.rich(it.task)}</div>
          <div class="tabs gw-tab" role="tablist"><button class="tab on" data-tab="res">Tư liệu</button><button class="tab" data-tab="role">Vai trò</button><button class="tab" data-tab="dos">Hồ sơ của nhóm</button></div>
          <div data-pane="res">${resHtml(resFor(it, gi))}</div>
          <div data-pane="role" class="hidden"><div data-live="roles"></div></div>
          <div data-pane="dos" class="hidden"><div data-live="dos"></div></div></div>`;
        u.$$("[data-tab]", el).forEach(
          (b) =>
            (b.onclick = () => {
              u.$$("[data-tab]", el).forEach((x) => x.classList.toggle("on", x === b));
              u.$$("[data-pane]", el).forEach((p) => p.classList.toggle("hidden", p.dataset.pane !== b.dataset.tab));
            })
        );
        el._gw = { tab: "res", drafts: {} };
        L360.types.groupwork.student.update(el, ctx, true);
        if (st.phase !== "open") u.$$("input,textarea,button[data-act]", el).forEach((x) => (x.disabled = true));
      },
      update(el, ctx, first) {
        if (!ctx.item) return;
        const it = ctx.item;
        const gw = ctx.gwork || {};
        const roles = gw.roles || {};
        const sec = gw.sec || "";
        const isSec = sec === ctx.code;
        const open = ctx.state.phase === "open";
        const submitted = ctx.gsub && ctx.gsub.v;
        // Vai trò
        const rEl = u.$('[data-live="roles"]', el);
        if (rEl) {
          rEl.innerHTML = `<p class="small muted">Chọn vai của em. Vai “${u.esc(it.roles[0])}” do một bạn đảm nhận để soạn và nộp hồ sơ.</p>
            <div class="pas dai">${it.roles
              .map((r, i) => {
                const who = Object.keys(roles).filter((c) => roles[c] === i);
                const mine = roles[ctx.code] === i;
                const holder = i === 0 ? (sec ? [sec] : []) : who;
                return `<button class="pa ${mine || (i === 0 && isSec) ? "chon" : ""}" data-act="role" data-r="${i}" ${!open ? "disabled" : ""}><span class="k">${i + 1}</span><span class="grow">${u.esc(r)}</span><small>${holder.map((c) => u.esc(ctx.nameOf(c))).join(", ")}</small></button>`;
              })
              .join("")}</div>`;
          u.$$('[data-act="role"]', rEl).forEach(
            (b) =>
              (b.onclick = async () => {
                const r = Number(b.dataset.r);
                if (r === 0) {
                  if (sec && sec !== ctx.code) return u.toast(`${ctx.nameOf(sec)} đang là ${it.roles[0]}.`);
                  await ctx.gworkSet("sec", ctx.code);
                }
                await ctx.gworkSet(`roles/${ctx.code}`, r);
              })
          );
        }
        // Hồ sơ
        const dEl = u.$('[data-live="dos"]', el);
        if (!dEl) return;
        const contrib = u.entries(gw.contrib).sort((a, b) => (a[1].t || 0) - (b[1].t || 0));
        const draft = gw.draft || {};
        if (submitted) {
          const h = `${HS.dai("dung", "Nhóm đã nộp hồ sơ", "Chuẩn bị để báo cáo nhé.")}${it.fields.map((f) => `<div class="hx-b gw-muc"><b>${u.esc(f.key)}. ${u.rich(f.label)}</b><div>${u.esc((submitted.fields || {})[f.key] || "Chưa có")}</div></div>`).join("")}`;
          if (dEl._h !== h) dEl.innerHTML = dEl._h = h;
          delete dEl.dataset.sec;
          delete dEl.dataset.mem;
          return;
        }
        if (isSec) {
          // Thư kí: giữ nguyên ô đang gõ, chỉ cập nhật danh sách đóng góp.
          if (!dEl.dataset.sec) {
            dEl.dataset.sec = "1";
            dEl.innerHTML = `<p class="small">Em là <b>${u.esc(it.roles[0])}</b>: soạn hồ sơ từ đóng góp của các bạn rồi bấm Nộp.</p>
              ${it.fields
                .map(
                  (f) => `<label class="hq-ng"><span>${u.esc(f.key)}. ${u.rich(f.label)}${f.hint ? ` <small>${u.esc(f.hint)}</small>` : ""}</span>
                <textarea rows="3" maxlength="2900" data-f="${u.esc(f.key)}">${u.esc(draft[f.key] || "")}</textarea></label>`
                )
                .join("")}
              <h3 style="margin-top:16px">Đóng góp của thành viên</h3><div data-live="contrib"></div>
              <button class="btn primary lg block" style="margin-top:14px" data-act="send">Nộp hồ sơ nhóm</button>`;
            // Mỗi mục một bộ hẹn lưu riêng: gõ mục A rồi sang ngay mục B thì mục A vẫn được lưu
            u.$$("[data-f]", dEl).forEach((ta) => {
              const save = u.debounce(() => ctx.gworkSet(`draft/${ta.dataset.f}`, ta.value), 700);
              ta.addEventListener("input", save);
            });
            // Hết giờ mà Thư kí chưa bấm nộp: máy tự nộp phần đã soạn
            if (ctx.giuNhom) ctx.giuNhom(() => {
              const f = {};
              u.$$("[data-f]", dEl).forEach((ta) => ta.value.trim() && (f[ta.dataset.f] = ta.value.trim().slice(0, 2900)));
              return Object.keys(f).length ? { fields: f } : null;
            }, (v) => ctx.gsubmit(v, true));
            u.$('[data-act="send"]', dEl).onclick = async () => {
              const fields = {};
              u.$$("[data-f]", dEl).forEach((ta) => (fields[ta.dataset.f] = ta.value.trim().slice(0, 2900)));
              const empty = it.fields.filter((f) => !fields[f.key]).map((f) => f.key);
              if (empty.length && !(await u.confirm(`Mục ${empty.join(", ")} còn trống. Vẫn nộp hồ sơ?`, "Nộp"))) return;
              await ctx.gsubmit({ fields });
              u.toast("Đã nộp hồ sơ nhóm.", "ok");
            };
          }
          const cEl = u.$('[data-live="contrib"]', dEl);
          cEl.innerHTML = contrib.length
            ? contrib
                .map(
                  ([id, c]) => `<div class="hx-b gw-dg"><span><b>${u.esc(ctx.nameOf(c.code))}</b>, mục ${u.esc(c.field)}: ${u.esc(c.text)}</span><button class="btn sm" data-ins="${u.esc(id)}">Chèn vào mục ${u.esc(c.field)}</button></div>`
                )
                .join("")
            : `<p class="muted small">Chưa có đóng góp.</p>`;
          u.$$("[data-ins]", cEl).forEach(
            (b) =>
              (b.onclick = () => {
                const c = gw.contrib[b.dataset.ins];
                const ta = u.$$("[data-f]", dEl).find((x) => x.dataset.f === c.field);
                if (!ta) return;
                ta.value = (ta.value ? ta.value.trim() + "\n" : "") + c.text;
                ta.dispatchEvent(new Event("input"));
              })
          );
        } else {
          if (!dEl.dataset.mem) {
            dEl.dataset.mem = "1";
            dEl.innerHTML = `<p class="small">${sec ? `<b>${u.esc(ctx.nameOf(sec))}</b> là ${u.esc(it.roles[0])} của nhóm.` : `Nhóm chưa có ${u.esc(it.roles[0])} – vào tab Vai trò để nhận.`} Gửi ý của em vào một mục:</p>
              <div class="row"><select data-cf style="max-width:140px">${it.fields.map((f) => `<option value="${u.esc(f.key)}">Mục ${u.esc(f.key)}</option>`).join("")}</select>
              <span class="small muted grow" data-cl></span></div>
              <textarea rows="3" data-ct style="margin-top:8px" placeholder="Ý của em…"></textarea>
              <button class="btn primary block" style="margin-top:8px" data-act="contrib">Gửi đóng góp</button>
              <h3 style="margin-top:16px">Bản hồ sơ nhóm đang soạn</h3><div data-live="draft"></div>`;
            const sel = u.$("[data-cf]", dEl);
            const lab = () => (u.$("[data-cl]", dEl).textContent = (it.fields.find((f) => f.key === sel.value) || {}).label || "");
            sel.onchange = lab;
            lab();
            u.$('[data-act="contrib"]', dEl).onclick = async () => {
              const t = u.$("[data-ct]", dEl).value.trim();
              if (!t) return;
              await ctx.gworkPush("contrib", { code: ctx.code, field: sel.value, text: t.slice(0, 600), t: L360.store.TS });
              u.$("[data-ct]", dEl).value = "";
              u.toast("Đã gửi cho Thư kí.", "ok");
            };
          }
          const pv = u.$('[data-live="draft"]', dEl);
          pv.innerHTML = it.fields.map((f) => `<div class="hx-b gw-muc"><b>${u.esc(f.key)}. ${u.rich(f.label)}</b><div>${u.esc(draft[f.key] || "…")}</div></div>`).join("");
        }
        if (!open) u.$$("textarea,select,button[data-act]", el).forEach((x) => (x.disabled = true));
      }
    },
    screen(el, ctx) {
      const s = ctx.step;
      const it = ctx.item;
      if (!it) return void (el.innerHTML = Man.mo(ctx, [ctx.full ? `${ctx.full.fields.length} mục trong hồ sơ, bạn Thư kí nộp` : "", ctx.full && ctx.full.timer ? Man.gioY(ctx.full.timer) : ""]));
      const gws = (ctx.data.gwork && ctx.data.gwork[s.id]) || {};
      const fields = it.fields || [];
      const nop = Object.keys(ctx.gsubs || {}).length;
      el.innerHTML = `${Man.cau(u.rich(it.task || s.instructions || ""), "nho")}<div class="nhs" style="--c:${Math.min(4, ctx.groups.length)}">${ctx.groups.map((g) => {
        const gw = gws[g.id] || {};
        const sub = ctx.gsubs && ctx.gsubs[g.id];
        const co = (f) => ((sub && sub.v && sub.v.fields) || gw.draft || {})[f.key];
        const n = Object.keys(gw.contrib || {}).length;
        return `<div class="nh ${sub ? "xong" : ""}" style="--g:${u.esc(g.color)}"><h3>${u.esc(g.name)}</h3><div class="nh-m">${fields.map((f) => `<i class="${co(f) ? "co" : ""}">${u.esc(f.key)}</i>`).join("")}</div><p>${sub ? `<b>Đã nộp hồ sơ</b>` : n ? `<b>${n}</b> ý đã góp` : "Đang đọc tư liệu"}</p></div>`;
      }).join("")}</div>${ctx.state.phase === "open" ? "" : `<p class="mc-ghi">${nop}/${ctx.groups.length} nhóm đã nộp hồ sơ.</p>`}`;
    },
    host(el, ctx) {
      const F = ctx.step.fields || [];
      el.innerHTML = `<div class="gv-nhs">${ctx.groups.map((g) => {
        const gw = ((ctx.data.gwork && ctx.data.gwork[ctx.step.id]) || {})[g.id] || {};
        const sub = ctx.gsubs && ctx.gsubs[g.id];
        const d = (sub && sub.v && sub.v.fields) || gw.draft || {};
        return `<details class="card flat" ${sub ? "open" : ""}><summary>${ui.gbadge(g)} ${sub ? `<span class="pill ok">Đã nộp${sub.n ? " (máy nộp bản đang soạn)" : ""}</span>` : `<span class="pill">${Object.keys(gw.contrib || {}).length} ý đã góp</span>`}</summary>${F.map((f) => `<p class="small"><b>${u.esc(f.key)}. ${nhanMuc(f.label)}</b> ${u.esc(d[f.key] || "…")}</p>`).join("")}</details>`;
      }).join("")}</div>`;
      const s = ctx.step;
      const gws = (ctx.data.gwork && ctx.data.gwork[s.id]) || {};
      el.insertAdjacentHTML(
        "beforeend",
        `<h3 style="margin-top:14px">Đổi Thư kí</h3><div class="row">${ctx.groups
          .map((g) => {
            const mem = ctx.joinedCodes.filter((c) => (ctx.data.roster[c] || {}).group === g.id);
            return `<label class="field small" style="min-width:140px">${u.esc(g.name)}<select data-sec="${u.esc(g.id)}"><option value="">–</option>${mem
              .map((c) => `<option value="${u.esc(c)}" ${(gws[g.id] || {}).sec === c ? "selected" : ""}>${u.esc(ctx.nameOf(c))}</option>`)
              .join("")}</select></label>`;
          })
          .join("")}</div>`
      );
      u.$$("[data-sec]", el).forEach((sel) => (sel.onchange = () => sel.value && ctx.host.setSecretary(s.id, sel.dataset.sec, sel.value)));
    },
    controls(ctx) {
      const { host, state } = ctx;
      const c = [];
      if (state.phase === "observe") c.push({ label: "▶ Mở nhiệm vụ", cls: "primary", fn: () => host.open() });
      if (state.phase === "open")
        c.push({ label: "■ Khoá nộp bài", cls: "dark", fn: () => host.lock() }, { label: "+30 giây", fn: () => host.addTime(30) }, { label: "+1 phút", fn: () => host.addTime(60) });
      if (state.phase === "locked") c.push({ label: "↻ Mở lại", fn: () => host.reopen() });
      return c;
    }
  });

  /* ---------------- Triển lãm – nhận xét chéo ---------------- */
  const DEFAULT_CRIT = ["Nội dung chính xác", "Trình bày rõ ràng", "Có điểm mới, sáng tạo"];
  L360.registerType({
    type: "expo",
    label: "Triển lãm – nhận xét chéo",
    icon: "◩",
    desc: "Lần lượt chiếu hồ sơ của từng nhóm (mặc định 75 giây/nhóm); các bạn nhóm khác chấm 3 tiêu chí và đặt câu hỏi.",
    releaseOnEnter: false,
    nenSang: true, // cả lớp nghe báo cáo: giữ nền sáng, dành hết chỗ cho hồ sơ
    fields: [
      { key: "source", label: "Lấy hồ sơ từ bước (id)", kind: "text", hint: "Để trống: nhiệm vụ nhóm gần nhất phía trước" },
      { key: "perGroupSec", label: "Giây cho mỗi nhóm", kind: "number" },
      { key: "criteria", label: "Tiêu chí chấm (1–5 sao)", kind: "list" },
      { key: "askQuestion", label: "Cho đặt câu hỏi", kind: "bool" }
    ],
    template: () => ({ type: "expo", title: "Triển lãm hồ sơ", minutes: 7, perGroupSec: 75, criteria: DEFAULT_CRIT.slice(), askQuestion: true }),
    normalize(s) {
      s.perGroupSec = Number(s.perGroupSec) || 75;
      s.criteria = s.criteria && s.criteria.length ? s.criteria : DEFAULT_CRIT.slice();
    },
    count: () => 0,
    subKey: (s, st) => `${s.id}__g${st.q || 0}`,
    keys: (s, meta) => ((meta && meta.groups) || []).map((g, i) => ({ key: `${s.id}__g${i}`, label: `${s.title} – ${g.name}` })),
    timerFor: (s) => s.perGroupSec,
    async onEnter(host, s) {
      const src = s.source ? host.pack.steps.find((x) => x.id === s.source) : host.pack.steps.slice(0, host.state.step).reverse().find((x) => x.type === "groupwork");
      if (!src) return;
      const gsubs = (host.data.gsubs && host.data.gsubs[src.id]) || {};
      const gws = (host.data.gwork && host.data.gwork[src.id]) || {};
      const out = { fields: src.fields, groups: {} };
      (host.meta.groups || []).forEach((g) => {
        const sub = gsubs[g.id];
        out.groups[g.id] = (sub && sub.v && sub.v.fields) || (gws[g.id] && gws[g.id].draft) || {};
      });
      await L360.store.set(`rooms/${host.room}/pub/expo/${s.id}`, out);
    },
    publicPayload: (s, st) => ({ g: st.q || 0, criteria: s.criteria, askQuestion: !!s.askQuestion }),
    answerPayload: () => null,
    describe: (s, key, v) => (v ? `${(v.scores || []).join("/")}${v.q ? ` | Hỏi: ${v.q}` : ""}` : ""),
    manDau: (ctx) => {
      const g = ctx.groups && ctx.groups[ctx.state.q || 0];
      return ctx.state.phase === "observe" || !g ? {} : { tieuDe: `${g.name} báo cáo` };
    },
    student: {
      bai: (ctx) => { const v = ctx.sub.v || {}; return `${((ctx.item && ctx.item.criteria) || []).map((c, i) => `<p>${u.rich(c)}: <b>${u.vals(v.scores)[i] || "–"}/5</b></p>`).join("")}${v.q ? `<p>Em hỏi: ${u.esc(v.q)}</p>` : ""}`; },
      render(el, ctx) {
        const st = ctx.state;
        const expo = ctx.expo || { groups: {}, fields: [] };
        if (st.phase === "observe") return void (el.innerHTML = HS.cho("Triển lãm sắp bắt đầu", "Các nhóm lần lượt báo cáo. Em nghe và chấm nhóm bạn theo tiêu chí.", ctx));
        const g = ctx.groups[st.q || 0] || {};
        const ho = (expo.groups || {})[g.id] || {};
        const the = `<details class="hx-b gw-ho" ${ctx.cham && innerWidth < 760 ? "" : "open"}><summary>${nhanNhom(g)} Hồ sơ của nhóm</summary>${u.vals(expo.fields).map((f) => `<p><b>${u.esc(f.key)}. ${nhanMuc(f.label)}</b> ${u.esc(ho[f.key] || "…")}</p>`).join("")}</details>`;
        if (ctx.group && ctx.group.id === g.id) return void (el.innerHTML = `<div class="hq">${HS.dai("cho", "Nhóm em đang báo cáo", "Các bạn nhóm khác đang nghe, chấm và đặt câu hỏi.")}${the}</div>`);
        if (ctx.sub || st.phase !== "open") return void (el.innerHTML = `<div class="hq">${ctx.sub ? HS.dai("cho", "Đã gửi nhận xét", "Em nghe tiếp nhóm sau nhé.") : HS.dai("cho", "Đã hết lượt chấm nhóm này", "")}${the}</div>`);
        const it = ctx.item;
        if (!it) return void (el.innerHTML = `<div class="hq">${HS.dai("cho", "Lắng nghe nhóm bạn báo cáo", "")}${the}</div>`);
        const cu = ctx.nhap || {};
        const sc = u.vals(it.criteria).map((_, i) => u.vals(cu.scores)[i] || 0);
        el.innerHTML = HS.khung(ctx, {
          tren: the,
          than: `${u.vals(it.criteria).map((c, i) => `<div class="sao-r"><span>${u.esc(c)}</span><div class="sao" data-i="${i}">${[1, 2, 3, 4, 5].map((n) => `<button data-n="${n}" aria-label="${n} trên 5">★</button>`).join("")}</div></div>`).join("")}
          ${it.askQuestion ? `<label class="hq-ng"><span>Câu hỏi cho nhóm bạn (không bắt buộc)</span><input type="text" id="q" maxlength="160" value="${u.esc(cu.q || "")}"></label>` : ""}`,
          nut: "Gửi nhận xét", chi: "Chấm đủ các tiêu chí rồi gửi."
        });
        const lay = () => { const q = u.$("#q", el); return Object.assign({ scores: sc.slice() }, q && q.value.trim() ? { q: q.value.trim() } : {}); };
        ctx.giu(() => (sc.every(Boolean) ? lay() : null));
        const ve = () => {
          u.$$(".sao", el).forEach((r) => u.$$("button", r).forEach((b) => b.classList.toggle("on", Number(b.dataset.n) <= sc[Number(r.dataset.i)])));
          u.$("[data-send]", el).disabled = sc.some((x) => !x);
        };
        u.$$(".sao button", el).forEach((b) => (b.onclick = () => ((sc[Number(b.parentElement.dataset.i)] = Number(b.dataset.n)), ve())));
        u.$("[data-send]", el).onclick = () => ctx.submit(lay());
        ve();
      }
    },
    screen(el, ctx) {
      const st = ctx.state;
      const s = ctx.step;
      const expo = (ctx.data.pub && ctx.data.pub.expo && ctx.data.pub.expo[s.id]) || { groups: {}, fields: [] };
      if (st.phase === "observe") return void (el.innerHTML = Man.mo(ctx, [`${ctx.groups.length} nhóm lần lượt báo cáo`, "Các nhóm khác chấm sao theo tiêu chí và đặt câu hỏi"]));
      const g = ctx.groups[st.q || 0] || {};
      const ho = (expo.groups || {})[g.id] || {};
      const subs = u.vals(ctx.subs).map((x) => x.v || {});
      const crit = u.vals((ctx.item && ctx.item.criteria) || DEFAULT_CRIT);
      const hoi = subs.filter((x) => x.q).slice(-2);
      const F = u.vals(expo.fields);
      el.innerHTML = `<div class="tl-l"><div class="tl-h" style="--g:${u.esc(g.color)};--c:${F.length > 3 ? 2 : 1}">${F.map((f) => `<div><b><i>${u.esc(f.key)}</i>${u.rich(f.label)}</b><p>${u.esc(ho[f.key] || "Nhóm chưa ghi mục này")}</p></div>`).join("")}</div>
        <div class="tl-p"><h3>Nhận xét của các bạn <small>${subs.length} lượt</small></h3>${crit.map((c, i) => { const d = subs.length ? u.round1(u.avg(subs.map((x) => Number(u.vals(x.scores)[i]) || 0))) : 0; return `<div class="tl-s"><p><span>${u.rich(c)}</span><b>${d || "–"}</b></p><i><u style="width:${d * 20}%"></u></i></div>`; }).join("")}${hoi.map((x) => Man.goi("Bạn hỏi:", u.esc(x.q))).join("")}</div></div>`;
    },
    host(el, ctx) {
      const s = ctx.step;
      const d = ctx.data;
      el.innerHTML = `<table class="t"><tr><th>Nhóm</th>${s.criteria.map((c) => `<th class="num">${u.rich(c)}</th>`).join("")}<th class="num">Lượt</th></tr>${ctx.groups
        .map((g, i) => {
          const subs = u.vals(d.subs && d.subs[`${s.id}__g${i}`]);
          return `<tr><td>${ui.gbadge(g)}</td>${s.criteria.map((c, k) => `<td class="num">${subs.length ? u.round1(u.avg(subs.map((x) => Number(u.vals(x.v && x.v.scores)[k]) || 0))) : "–"}</td>`).join("")}<td class="num">${subs.length}</td></tr>`;
        })
        .join("")}</table>`;
    },
    controls(ctx) {
      const { host, state, groups } = ctx;
      const q = state.q || 0;
      const c = [];
      if (state.phase === "observe") c.push({ label: "Mời nhóm đầu tiên ›", cls: "primary", fn: () => host.setQ(0, true) });
      else {
        if (q < groups.length - 1) c.push({ label: `Nhóm tiếp theo (${groups[q + 1].name}) ›`, cls: "primary", fn: () => host.setQ(q + 1, true) });
        else if (state.phase === "open") c.push({ label: "Kết thúc triển lãm", cls: "dark", fn: () => host.lock() });
        if (state.phase === "open") c.push({ label: "+30 giây", fn: () => host.addTime(30) });
      }
      return c;
    }
  });

  /* ---------------- Lựa chọn của nhóm / đấu giá ---------------- */
  L360.registerType({
    type: "auction",
    label: "Lựa chọn của nhóm (đấu giá)",
    icon: "⚖",
    desc: "Mỗi nhóm chọn 1 mục (di sản, phương án, giả thuyết…), đặt mức ưu tiên/giá trong ngân sách và nêu lí do; giáo viên trao quyền cho nhóm thuyết phục nhất.",
    groupMode: true,
    fields: [
      { key: "question", label: "Yêu cầu", kind: "textarea" },
      { key: "items", label: "Các mục để chọn (JSON nâng cao)", kind: "json", hint: '[{"title":"…","text":"…","image":"","credit":""}]' },
      { key: "budget", label: "Ngân sách tối đa", kind: "number" },
      { key: "min", label: "Mức tối thiểu", kind: "number" },
      { key: "stepBy", label: "Bước giá", kind: "number" },
      { key: "timer", label: "Thời gian (giây)", kind: "number" }
    ],
    template: () => ({
      type: "auction",
      title: "Phiên đấu giá",
      minutes: 5,
      question: "Nhóm em chọn mục nào? Đặt giá và nêu lí do.",
      items: [{ title: "Mục 1", text: "" }, { title: "Mục 2", text: "" }, { title: "Mục 3", text: "" }],
      budget: 100,
      min: 10,
      stepBy: 5,
      timer: 120
    }),
    normalize(s) {
      s.items = (s.items || []).map((x) => (typeof x === "string" ? { title: x } : Object.assign({}, x)));
      s.budget = Number(s.budget) || 100;
      s.min = Number(s.min) || 10;
      s.stepBy = Number(s.stepBy) || 5;
    },
    validate(s, err) {
      if (!s.items || s.items.length < 2) err("Cần ít nhất 2 mục để chọn.");
    },
    keys: (s) => [{ key: s.id, label: s.title }],
    publicPayload: (s) => ({ question: s.question || "", items: s.items.map((x) => ({ title: x.title || "", text: x.text || "", image: x.image || "", credit: x.credit || "" })), budget: s.budget, min: s.min, stepBy: s.stepBy, truongNhom: s.truongNhom !== false }),
    answerPayload: () => null,
    describe: (s, key, v) => (v ? `${(s.items[v.item] || {}).title || ""} – ${v.amount} – ${v.reason || ""}` : ""),
    student: {
      /* Chỉ trưởng nhóm đặt giá; các bạn khác bấm đề xuất để trưởng nhóm thấy ý kiến của cả nhóm */
      render(el, ctx) {
        const it = ctx.item || {};
        const st = ctx.state;
        const g = ctx.group || {};
        const cur = ctx.gsub && ctx.gsub.v;
        const award = ctx.awards && ctx.awards[ctx.step.id];
        const truong = ctx.truong[g.id];
        const la = it.truongNhom === false || truong === ctx.code;
        const the = (o = {}) => `<div class="dg">${it.items.map((x, i) => `<button class="dg-o ${o.sel === i ? "on" : ""}" data-i="${i}" ${o.tat ? "disabled" : ""}>${x.image ? `<img src="${u.esc(x.image)}" alt="">` : ""}<b>${u.rich(x.title)}</b>${x.text ? `<span>${u.rich(x.text)}</span>` : ""}<small data-yk="${i}"></small></button>`).join("")}</div>`;
        if (st.phase !== "open") {
          const tr = award && ctx.groups.find((x) => x.id === award);
          el.innerHTML = `<div class="hq hq-kq">${tr ? HS.dai(award === g.id ? "dung" : "cho", award === g.id ? "Nhóm em được trao quyền!" : `Quyền giới thiệu: ${u.esc(tr.name)}`, award === g.id ? "Cả nhóm chuẩn bị trình bày nhé." : "") + (ctx.answer && ctx.answer.nd && ctx.answer.g === g.id ? `<div class="hx-b"><small>Nội dung nhóm em nghiên cứu</small><div>${u.rich(ctx.answer.nd)}</div></div>` : "") : HS.dai("cho", cur ? "Đã nhận lựa chọn của nhóm em" : "Nhóm em chưa gửi lựa chọn", "Chờ thầy cô công bố.")}<div class="hq-c nho">${u.rich(it.question)}</div>${the({ sel: cur ? Number(cur.item) : null, tat: true })}${cur ? `<div class="hx-b"><small>Nhóm em</small><div><b>${u.rich((it.items[cur.item] || {}).title || "")}</b>, mức giá ${Number(cur.amount) || 0}. ${u.esc(cur.reason || "")}</div></div>` : ""}</div>`;
          return;
        }
        if (!la) {
          let y = u.vals([(ctx.gwork && ctx.gwork.yk && ctx.gwork.yk[ctx.code])])[0];
          el.innerHTML = `<div class="hq"><div class="hq-c nho">${u.rich(it.question)}</div><p class="hq-l">Bàn với nhóm rồi chạm mục em đề xuất. <b>${u.esc(truong ? ctx.nameOf(truong) : "Trưởng nhóm")}</b> thay mặt nhóm đặt giá.</p>${the({ sel: y })}<div data-live="gs"></div></div>`;
          u.$$("[data-i]", el).forEach((b) => (b.onclick = () => {
            y = Number(b.dataset.i);
            u.$$("[data-i]", el).forEach((x) => x.classList.toggle("on", x === b));
            ctx.gworkSet(`yk/${ctx.code}`, y);
          }));
          return void L360.types.auction.student.update(el, ctx);
        }
        const cu = cur || ctx.nhap || {};
        let item = cu.item == null ? null : Number(cu.item);
        el.innerHTML = HS.khung(ctx, {
          hoi: u.rich(it.question),
          nhan: it.truongNhom === false ? "" : "Em là trưởng nhóm: hỏi ý kiến các bạn rồi đặt giá",
          than: `${the({ sel: item })}<div class="dg-g"><span>Mức giá</span><button class="btn" data-g="-1" aria-label="Giảm">−</button><b id="amv">${Number(cu.amount) || it.min}</b><button class="btn" data-g="1" aria-label="Tăng">+</button><input type="range" id="am" min="${it.min}" max="${it.budget}" step="${it.stepBy}" value="${Number(cu.amount) || it.min}" aria-label="Mức giá từ ${it.min} đến ${it.budget}"></div>
          <label class="hq-ng"><span>Vì sao nhóm em chọn mục này?</span><textarea id="rs" rows="2" maxlength="300">${u.esc(cu.reason || "")}</textarea></label><div data-live="gs"></div>`,
          nut: cur ? "Đặt lại giá" : "Đặt giá", chi: `Giá từ ${it.min} đến ${it.budget}`
        });
        const am = u.$("#am", el);
        const lay = () => ({ item, amount: Number(am.value), reason: u.$("#rs", el).value.trim().slice(0, 300) });
        ctx.giuNhom(() => (item == null ? null : lay()), (v) => ctx.gsubmit(v, true));
        const ve = () => ((u.$("#amv", el).textContent = am.value), u.$$("[data-i]", el).forEach((x) => x.classList.toggle("on", Number(x.dataset.i) === item)), (u.$("[data-send]", el).disabled = item == null));
        u.$$("[data-i]", el).forEach((b) => (b.onclick = () => ((item = Number(b.dataset.i)), ve())));
        am.oninput = ve;
        u.$$("[data-g]", el).forEach((b) => (b.onclick = () => ((am.value = Number(am.value) + Number(b.dataset.g) * it.stepBy), ve())));
        u.$("[data-send]", el).onclick = async () => {
          const v = lay();
          if (!v.reason) return u.toast("Nhóm nêu lí do trước khi đặt giá nhé.", "bad");
          if (await ctx.gsubmit(v)) u.toast("Đã đặt giá cho cả nhóm.", "ok");
        };
        ve();
        L360.types.auction.student.update(el, ctx);
      },
      update(el, ctx) {
        const box = u.$('[data-live="gs"]', el);
        const it = ctx.item || {};
        const cur = ctx.gsub && ctx.gsub.v;
        const yk = u.vals(ctx.gwork && ctx.gwork.yk);
        u.$$("[data-yk]", el).forEach((x) => { const n = yk.filter((y) => Number(y) === Number(x.dataset.yk)).length; x.textContent = n ? `${n} bạn đề xuất` : ""; });
        const h = cur ? HS.dai("dung", "Nhóm đã đặt giá", `${u.rich((it.items[cur.item] || {}).title || "")}, mức ${Number(cur.amount) || 0}`) : "";
        if (box && box._h !== h) box.innerHTML = box._h = h;
      }
    },
    screen(el, ctx) {
      const it = ctx.item;
      const s = ctx.step;
      if (!it) return void (el.innerHTML = Man.mo(ctx, [ctx.full ? `${ctx.full.items.length} mục để chọn` : "", ctx.full && ctx.full.truongNhom === false ? "" : "Trưởng nhóm đặt giá, cả nhóm cùng bàn", ctx.full && ctx.full.timer ? Man.gioY(ctx.full.timer) : ""]));
      const award = ctx.data.pub && ctx.data.pub.awards && ctx.data.pub.awards[s.id];
      const bids = ctx.gsubs || {};
      const mo = ctx.state.phase === "open";
      const so = (g) => Number(bids[g.id] && bids[g.id].v && bids[g.id].v.amount) || 0;
      const n = it.items.length;
      el.innerHTML = `${Man.cau(u.rich(it.question), "nho")}<div class="dgm" style="--c:${Math.min(n, n > 4 ? 3 : 4)}">${it.items.map((x, i) => {
        const on = ctx.groups.filter((g) => bids[g.id] && bids[g.id].v && Number(bids[g.id].v.item) === i).sort((a, b) => so(b) - so(a));
        return `<div class="dgm-o ${on.some((g) => g.id === award) ? "thang" : ""}">${x.image ? `<img src="${u.esc(x.image)}" alt="">` : ""}<div><h3>${u.rich(x.title)}</h3>${on.map((g) => `<p style="--g:${u.esc(g.color)}"><i>${u.esc(g.name)}</i><b>${so(g)}</b>${award === g.id ? `<em>Được trao quyền</em>` : ""}</p>${mo ? "" : `<q>${u.esc((bids[g.id].v || {}).reason || "")}</q>`}`).join("")}</div></div>`;
      }).join("")}</div>`;
    },
    host(el, ctx) {
      const s = ctx.step;
      const bids = ctx.gsubs || {};
      const award = ctx.data.pub && ctx.data.pub.awards && ctx.data.pub.awards[s.id];
      const yk = (g) => u.vals(((ctx.data.gwork && ctx.data.gwork[s.id]) || {})[g.id] && ctx.data.gwork[s.id][g.id].yk).length;
      el.innerHTML = `<table class="t"><tr><th>Nhóm</th><th>Trưởng nhóm</th><th>Chọn</th><th class="num">Giá</th><th>Lí do</th><th></th></tr>${ctx.groups.map((g) => {
        const b = bids[g.id] && bids[g.id].v;
        const t = ctx.host.truong[g.id];
        const m = ctx.joinedCodes.filter((c) => (ctx.data.roster[c] || {}).group === g.id);
        return `<tr><td>${ui.gbadge(g)}</td><td><select data-tr="${u.esc(g.id)}" aria-label="Trưởng nhóm ${u.esc(g.name)}">${m.map((c) => `<option value="${u.esc(c)}" ${c === t ? "selected" : ""}>${u.esc(ctx.nameOf(c))}</option>`).join("")}</select></td><td>${b ? u.rich((s.items[b.item] || {}).title || "") : `<span class="muted small">${yk(g)} đề xuất</span>`}</td><td class="num"><b>${b ? Number(b.amount) || 0 : ""}</b></td><td class="small">${b ? u.esc(b.reason || "") : ""}</td>
          <td><button class="btn sm ${award === g.id ? "ok" : ""}" data-aw="${u.esc(g.id)}">${award === g.id ? "Đã trao" : "Trao quyền"}</button></td></tr>`;
      }).join("")}</table>`;
      u.$$("[data-aw]", el).forEach((b) => (b.onclick = () => ctx.host.award(s.id, b.dataset.aw, null, (() => { const x = s.items[u.get(ctx.gsubs[b.dataset.aw] || {}, "v/item")]; return x && x.nd ? { g: b.dataset.aw, nd: String(x.nd) } : null; })())));
      u.$$("[data-tr]", el).forEach((b) => (b.onchange = () => ctx.host.datTruong(b.dataset.tr, b.value)));
    }
  });
})();
