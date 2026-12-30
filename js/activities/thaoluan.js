/* Hoạt động thảo luận, trải nghiệm: Ma trận 2 × 2, Kế hoạch – cam kết, Bảng kiểm, Tình huống rẽ nhánh, Tìm bước sai.
   Bốn loại đầu không chấm điểm, không xếp hạng; màn chiếu không ghi tên học sinh. */
(function () {
  const L360 = window.L360;
  const u = L360.u;
  const ui = L360.ui;
  const Man = L360.Man;
  const HS = L360.HS;
  const arr = (x) => (Array.isArray(x) ? x : x == null || x === "" ? [] : typeof x === "object" ? Object.values(x) : [x]);
  const chu = (x) => String(x && typeof x === "object" ? x.text || x.ten || x.viec || x.nhan || "" : x == null ? "" : x).trim();
  const MAU = ["#B3431F", "#1F5C7A", "#2F6B3A", "#6A3A8A", "#8A5A12", "#0F6E6A", "#A12B52", "#3A4FA5", "#5B6B1F", "#7A3420"];
  const tl = (n, t) => u.pct(n, t || 1);
  const bai = (ctx) => (ctx.sub && ctx.sub.v) || {};
  const nhan = (ctx, phu) => HS.dai("cho", ctx.sub ? "Đã nhận bài của em" : "Em chưa nộp bài này", phu || "Em nhìn lên màn chiếu nhé.");
  const F = (key, label, kind, hint) => ({ key, label, kind, hint });
  const GIO = F("timer", "Thời gian (giây)", "number");

  /* ---------------- Ma trận 2 × 2 ---------------- */
  // Trục ngang: trucX[0] bên trái, trucX[1] bên phải. Trục dọc: trucY[0] ở trên, trucY[1] ở dưới. Điểm đặt tính theo % (0–100).
  const o4 = (p) => (Number(p[1]) < 50 ? 0 : 2) + (Number(p[0]) < 50 ? 0 : 1);
  const tenO = (it, k) => `${it.trucY[k < 2 ? 0 : 1]}, ${String(it.trucX[k % 2]).toLowerCase()}`;
  const khungMT = (it, trong, cls = "") => `<div class="mt4 ${cls}"><span class="ax t">${u.rich(it.trucY[0])}</span><span class="ax b">${u.rich(it.trucY[1])}</span><span class="ax l">${u.rich(it.trucX[0])}</span><span class="ax r">${u.rich(it.trucX[1])}</span><div class="mt4-o" data-ban><i></i><i></i><i></i><i></i>${trong}</div></div>`;
  L360.registerType({
    type: "matran",
    label: "Ma trận 2 × 2",
    icon: "◰",
    khongDiem: true,
    desc: "Học sinh đặt từng việc vào ma trận hai trục (ví dụ Quan trọng – Gấp). Màn chiếu hiện chấm ẩn danh của cả lớp để cùng bàn; không có đáp án, không chấm điểm.",
    fields: [F("question", "Yêu cầu", "textarea"), F("trucX", "Trục ngang (trái, phải)", "list"), F("trucY", "Trục dọc (trên, dưới)", "list"), F("viec", "Các việc cần đặt", "list", "3–8 việc, mỗi việc ngắn gọn"), F("conclusion", "Kết luận", "textarea"), GIO],
    template: () => ({ type: "matran", phase: "luyen-tap", title: "Việc nào làm trước?", minutes: 5, question: "Đặt mỗi việc vào ô phù hợp với em.", trucX: ["Gấp", "Chưa gấp"], trucY: ["Quan trọng", "Ít quan trọng"], viec: ["Ôn bài kiểm tra ngày mai", "Tập thể dục", "Trả lời tin nhắn nhóm", "Đọc sách"], conclusion: "", timer: 150 }),
    normalize(s) {
      s.viec = arr(s.viec).map(chu).filter(Boolean).slice(0, 10);
      const t = (a, d) => (arr(a).map(chu).filter(Boolean).length > 1 ? arr(a).map(chu).slice(0, 2) : d);
      s.trucX = t(s.trucX, ["Gấp", "Chưa gấp"]);
      s.trucY = t(s.trucY, ["Quan trọng", "Ít quan trọng"]);
    },
    validate(s, err) {
      if (!s.viec || s.viec.length < 2) err("Cần ít nhất 2 việc để đặt vào ma trận.");
    },
    publicPayload: (s) => ({ question: s.question || "", trucX: s.trucX, trucY: s.trucY, viec: s.viec }),
    answerPayload: (s) => ({ conclusion: s.conclusion || "" }),
    describe: (s, key, v) => (v && v.p ? u.entries(v.p).map(([i, p]) => `${s.viec[i] || ""}: ${tenO(s, o4(arr(p)))}`).join("; ") : ""),
    student: {
      bai: (ctx) => u.entries(bai(ctx).p).map(([i, p]) => `<p><b>${u.rich(ctx.item.viec[i])}</b>: ${u.esc(tenO(ctx.item, o4(arr(p))))}</p>`).join(""),
      input(el, ctx) {
        const it = ctx.item || {};
        const cu = (ctx.nhap || bai(ctx)).p || {};
        const p = it.viec.map((_, i) => (cu[i] ? arr(cu[i]).map(Number) : null));
        let act = p.findIndex((x) => !x);
        el.innerHTML = HS.khung(ctx, { hoi: u.rich(it.question), than: `<div class="mt4-hs"><div class="mt4-v"></div><div class="mt4-k"></div></div>`, chi: "Chạm một việc, rồi chạm vào chỗ em muốn đặt trên bảng. Không có câu trả lời đúng hay sai." });
        const lay = () => {
          const o = {};
          p.forEach((x, i) => x && (o[i] = x));
          return Object.keys(o).length ? { p: o } : null;
        };
        ctx.giu(lay);
        const ve = () => {
          u.$(".mt4-v", el).innerHTML = it.viec.map((t, i) => `<button class="mt4-c ${act === i ? "act" : ""} ${p[i] ? "co" : ""}" data-i="${i}" style="--g:${MAU[i % 10]}"><i>${i + 1}</i><span>${u.rich(t)}</span></button>`).join("");
          u.$(".mt4-k", el).innerHTML = khungMT(it, p.map((x, i) => (x ? `<b style="left:${x[0]}%;top:${x[1]}%;--g:${MAU[i % 10]}">${i + 1}</b>` : "")).join(""));
          u.$$("[data-i]", el).forEach((b) => (b.onclick = () => ((act = Number(b.dataset.i)), ve())));
          u.$("[data-ban]", el).onclick = (e) => {
            if (act < 0) return u.toast("Em chọn một việc trước nhé.");
            const r = e.currentTarget.getBoundingClientRect();
            p[act] = [((e.clientX - r.left) / r.width) * 100, ((e.clientY - r.top) / r.height) * 100].map((x) => Math.round(Math.max(3, Math.min(97, x))));
            const n = p.findIndex((x) => !x);
            act = n < 0 ? act : n;
            ve();
          };
          u.$("[data-send]", el).disabled = p.some((x) => !x);
        };
        u.$("[data-send]", el).onclick = () => ctx.submit(lay());
        ve();
      },
      result(el, ctx) {
        const it = ctx.item || {};
        const p = bai(ctx).p || {};
        el.innerHTML = `<div class="hq hq-kq">${nhan(ctx)}<div class="hq-c nho">${u.rich(it.question)}</div><div class="mt4-k">${khungMT(it, u.entries(p).map(([i, x]) => `<b style="left:${Number(arr(x)[0]) || 0}%;top:${Number(arr(x)[1]) || 0}%;--g:${MAU[i % 10]}">${Number(i) + 1}</b>`).join(""))}</div><ol class="xs-b">${it.viec.map((t) => `<li>${u.rich(t)}</li>`).join("")}</ol>${ctx.answer && ctx.answer.conclusion ? HS.giai("Kết luận.", ui.md(ctx.answer.conclusion)) : ""}</div>`;
      }
    },
    screen(el, ctx) {
      const it = ctx.item;
      if (!it) return void (el.innerHTML = Man.mo(ctx, [ctx.full ? `${ctx.full.viec.length} việc cần đặt` : "", "Chấm trên màn chiếu không ghi tên ai"]));
      const l = u.vals(ctx.subs).map((x) => (x.v || {}).p).filter(Boolean);
      const hien = ctx.mode === "live" || ctx.state.phase !== "open";
      const diem = it.viec.map((_, i) => l.map((p) => (p[i] ? arr(p[i]).map(Number) : null)).filter((x) => x && isFinite(x[0]) && isFinite(x[1])));
      const tb = diem.map((d) => (d.length ? [u.avg(d.map((x) => x[0])), u.avg(d.map((x) => x[1]))] : null));
      const cham = hien ? diem.map((d, i) => d.map((x) => `<s style="left:${x[0]}%;top:${x[1]}%;--g:${MAU[i % 10]}"></s>`).join("")).join("") + tb.map((x, i) => (x ? `<b style="left:${x[0]}%;top:${x[1]}%;--g:${MAU[i % 10]}">${i + 1}</b>` : "")).join("") : "";
      const hang = it.viec.map((t, i) => {
        const c = [0, 0, 0, 0];
        diem[i].forEach((x) => c[o4(x)]++);
        const k = c.indexOf(Math.max(...c));
        return `<div style="--g:${MAU[i % 10]}"><i>${i + 1}</i><p>${u.rich(t)}${hien && diem[i].length ? `<small>${c[k]}/${diem[i].length} bạn: ${u.esc(tenO(it, k))}</small>` : ""}</p></div>`;
      }).join("");
      el.innerHTML = `${Man.cau(u.rich(it.question), "nho")}<div class="mt4-m">${khungMT(it, cham)}<div class="mt4-d">${hang}${ctx.answer && ctx.answer.conclusion ? Man.giai("Kết luận.", ui.md(ctx.answer.conclusion)) : ""}</div></div>`;
    },
    host(el, ctx) {
      const s = ctx.step;
      const l = u.vals(ctx.subs).map((x) => (x.v || {}).p).filter(Boolean);
      el.innerHTML = `<table class="t"><tr><th>Việc</th>${[0, 1, 2, 3].map((k) => `<th class="num">${u.esc(tenO(s, k))}</th>`).join("")}</tr>${s.viec.map((t, i) => { const c = [0, 0, 0, 0]; l.forEach((p) => p[i] && c[o4(arr(p[i]))]++); return `<tr><td>${i + 1}. ${u.rich(t)}</td>${c.map((n) => `<td class="num">${n || ""}</td>`).join("")}</tr>`; }).join("")}</table>`;
    }
  });

  /* ---------------- Kế hoạch – cam kết ---------------- */
  L360.registerType({
    type: "kehoach",
    label: "Kế hoạch – cam kết",
    icon: "✎",
    khongDiem: true,
    desc: "Học sinh điền kế hoạch của riêng mình theo khuôn gợi ý; bài tự vào Vở ghi. Chỉ em và thầy cô xem được, màn chiếu chỉ hiện số bạn đã viết xong.",
    fields: [F("question", "Yêu cầu", "textarea"), F("o", "Các ô cần điền", "json", '[{"nhan":"Mục tiêu","mau":"Nếu … thì …"}]'), F("rieng", "Chỉ em và thầy cô xem được", "bool"), GIO],
    template: () => ({ type: "kehoach", phase: "van-dung", title: "Kế hoạch của em", minutes: 5, question: "Viết kế hoạch em sẽ làm trong tuần này.", o: [{ nhan: "Mục tiêu", mau: "Trong tuần này em sẽ …" }, { nhan: "Khi nào, ở đâu", mau: "Mỗi ngày lúc … tại …" }, { nhan: "Nếu gặp khó", mau: "Nếu … thì em sẽ …" }], rieng: true, timer: 240 }),
    normalize(s) {
      s.o = arr(s.o).map((x) => (typeof x === "string" ? { nhan: x, mau: "" } : { nhan: chu(x), mau: String((x && x.mau) || "") })).filter((x) => x.nhan).slice(0, 8);
      s.rieng = s.rieng !== false;
    },
    validate(s, err) {
      if (!s.o || !s.o.length) err("Cần ít nhất 1 ô để điền.");
    },
    publicPayload: (s) => ({ question: s.question || "", o: s.o, rieng: s.rieng !== false }),
    describe: (s, key, v) => (v && v.o ? u.entries(v.o).map(([i, t]) => `${(s.o[i] || {}).nhan || ""}: ${t}`).join(" | ") : ""),
    student: {
      bai: (ctx) => ctx.item.o.map((x, i) => `<p><b>${u.rich(x.nhan)}:</b> ${u.esc((bai(ctx).o || {})[i] || "…")}</p>`).join(""),
      loiCho: () => "Kế hoạch đã vào Vở ghi của em. Chỉ em và thầy cô xem được.",
      input(el, ctx) {
        const it = ctx.item || {};
        const cu = (ctx.nhap || bai(ctx)).o || {};
        el.innerHTML = HS.khung(ctx, { hoi: u.rich(it.question), than: it.o.map((x, i) => `<label class="hq-ng"><span>${u.rich(x.nhan)}</span><textarea rows="2" maxlength="500" data-o="${i}" placeholder="${u.esc(x.mau)}">${u.esc(cu[i] || "")}</textarea></label>`).join(""), nut: "Lưu vào vở", chi: it.rieng ? "Chỉ em và thầy cô xem được bài này." : "" });
        const lay = () => {
          const o = {};
          u.$$("[data-o]", el).forEach((t) => t.value.trim() && (o[t.dataset.o] = t.value.trim().slice(0, 500)));
          return Object.keys(o).length ? { o } : null;
        };
        ctx.giu(lay);
        const nut = u.$("[data-send]", el);
        const ve = () => (nut.disabled = !lay());
        u.$$("[data-o]", el).forEach((t) => (t.oninput = ve));
        nut.onclick = () => {
          const v = lay();
          if (!v) return;
          if (ctx.ghiVo) ctx.ghiVo(ctx.step.title, it.o.map((x, i) => (v.o[i] ? `**${x.nhan}:** ${v.o[i]}` : "")).filter(Boolean).join("\n"));
          ctx.submit(v);
        };
        ve();
      },
      result(el, ctx) {
        el.innerHTML = `<div class="hq hq-kq">${HS.dai("cho", ctx.sub ? "Kế hoạch đã vào Vở ghi" : "Em chưa lưu kế hoạch", ctx.sub ? "Mở Vở ghi để xem lại bất cứ lúc nào." : "Em viết tiếp ở nhà nhé.")}${ctx.sub ? `<div class="hx-b">${L360.types.kehoach.student.bai(ctx)}</div>` : ""}</div>`;
      }
    },
    screen(el, ctx) {
      const it = ctx.item || (ctx.full && L360.types.kehoach.publicPayload(ctx.full));
      if (!it) return void (el.innerHTML = Man.mo(ctx, []));
      const n = Object.keys(ctx.subs || {}).length;
      const feat = it.rieng ? [] : u.vals(ctx.featured).filter((x) => typeof x === "string");
      el.innerHTML = `${Man.cau(u.rich(it.question))}${feat.length ? Man.noi(feat.slice(0, 3)) : `<div class="khm">${it.o.map((x) => `<div><b>${u.rich(x.nhan)}</b>${x.mau ? `<p>${u.rich(x.mau)}</p>` : ""}</div>`).join("")}</div>`}${ctx.state.phase === "open" ? "" : `<p class="mc-ghi">${n} bạn đã viết xong kế hoạch của mình.</p>`}`;
    },
    host(el, ctx) {
      const s = ctx.step;
      const feats = u.get(ctx.data, `pub/featured/${ctx.key}`) || {};
      el.innerHTML = u.entries(ctx.subs).map(([c, x]) => `<div class="gv-bai">${s.rieng ? "" : `<button class="btn sm ${feats[c] ? "primary" : ""}" data-feat="${u.esc(c)}">Chiếu</button>`}<div><b>${u.esc(ctx.nameOf(c))}</b>${u.entries((x.v || {}).o).map(([i, t]) => `<p class="small"><b>${u.esc((s.o[i] || {}).nhan || "")}:</b> ${u.esc(t)}</p>`).join("")}</div></div>`).join("") || `<p class="muted small">Chưa có bài.</p>`;
      u.$$("[data-feat]", el).forEach((b) => (b.onclick = () => ctx.host.feature(ctx.key, b.dataset.feat, s.o.map((o, i) => u.get(ctx.subs[b.dataset.feat], `v/o/${i}`)).filter(Boolean).join(". "))));
    }
  });

  /* ---------------- Bảng kiểm ---------------- */
  L360.registerType({
    type: "bangkiem",
    label: "Bảng kiểm",
    icon: "☑",
    khongDiem: true,
    desc: "Học sinh tự đánh giá hoặc đánh giá bạn theo tiêu chí và mức độ. Màn chiếu hiện tỉ lệ cả lớp ở từng tiêu chí, không ghi tên; giáo viên biết tiêu chí nào cần hỗ trợ thêm.",
    fields: [F("question", "Yêu cầu", "textarea"), F("tieuChi", "Các tiêu chí", "list"), F("muc", "Các mức", "list", "Từ thấp đến cao, 2–4 mức"), { key: "ai", label: "Ai được đánh giá", kind: "select", options: [["minh", "Tự đánh giá"], ["ban", "Đánh giá bạn cùng nhóm"]] }, GIO],
    template: () => ({ type: "bangkiem", phase: "van-dung", title: "Em làm được tới đâu?", minutes: 3, question: "Đối chiếu với từng tiêu chí và chọn mức phù hợp.", tieuChi: ["Nêu được ý chính của bài", "Lấy được ví dụ của mình", "Góp ý lịch sự khi thảo luận"], muc: ["Chưa đạt", "Đạt", "Tốt"], ai: "minh", timer: 90 }),
    normalize(s) {
      s.tieuChi = arr(s.tieuChi).map(chu).filter(Boolean).slice(0, 10);
      s.muc = arr(s.muc).map(chu).filter(Boolean).slice(0, 5);
      if (s.muc.length < 2) s.muc = ["Chưa đạt", "Đạt", "Tốt"];
      s.ai = s.ai === "ban" ? "ban" : "minh";
    },
    validate(s, err) {
      if (!s.tieuChi || !s.tieuChi.length) err("Bảng kiểm chưa có tiêu chí.");
    },
    publicPayload: (s) => ({ question: s.question || "", tieuChi: s.tieuChi, muc: s.muc, ai: s.ai }),
    describe: (s, key, v) => (v && v.s ? `${v.b ? `Đánh giá ${v.b}: ` : ""}${s.tieuChi.map((t, i) => `${t}: ${s.muc[u.get(v, `s/${i}`)] || "–"}`).join("; ")}` : ""),
    student: {
      bai: (ctx) => ctx.item.tieuChi.map((t, i) => `<p>${u.rich(t)}: <b>${u.esc(ctx.item.muc[(bai(ctx).s || {})[i]] || "–")}</b></p>`).join(""),
      input(el, ctx) {
        const it = ctx.item || {};
        const cu = ctx.nhap || bai(ctx);
        const s = it.tieuChi.map((_, i) => ((cu.s || {})[i] == null ? null : Number(cu.s[i])));
        const nhom = it.ai === "ban" ? (ctx.trongNhom || []).filter((x) => x.code !== ctx.code) : [];
        el.innerHTML = HS.khung(ctx, { hoi: u.rich(it.question), tren: nhom.length ? `<label class="hq-ng"><span>Em đánh giá bạn nào?</span><select id="bkB">${nhom.map((x) => `<option value="${u.esc(x.code)}" ${cu.b === x.code ? "selected" : ""}>${u.esc(x.name)}</option>`).join("")}</select></label>` : "", than: `<div class="hds">${it.tieuChi.map((t, i) => `<div class="hd-r bk"><span class="hd-t">${u.rich(t)}</span><span class="hd-n">${it.muc.map((m, k) => `<button data-i="${i}" data-k="${k}">${u.rich(m)}</button>`).join("")}</span></div>`).join("")}</div>`, nut: "Gửi", chi: it.ai === "ban" ? "Đánh giá công bằng, góp ý để bạn tiến bộ." : "Đánh giá thật với mình, không ai bị chấm điểm." });
        const lay = () => {
          const o = {};
          s.forEach((x, i) => x != null && (o[i] = x));
          const b = u.$("#bkB", el);
          return Object.keys(o).length ? Object.assign({ s: o }, b && b.value ? { b: b.value } : {}) : null;
        };
        ctx.giu(lay);
        const ve = () => (u.$$("[data-k]", el).forEach((b) => (b.classList.toggle("on", s[b.dataset.i] === Number(b.dataset.k)), b.setAttribute("aria-pressed", s[b.dataset.i] === Number(b.dataset.k)))), (u.$("[data-send]", el).disabled = s.some((x) => x == null)));
        u.$$("[data-k]", el).forEach((b) => (b.onclick = () => ((s[b.dataset.i] = Number(b.dataset.k)), ve())));
        u.$("[data-send]", el).onclick = () => ctx.submit(lay());
        ve();
      },
      result(el, ctx) {
        el.innerHTML = `<div class="hq hq-kq">${nhan(ctx, "Tiêu chí nào còn thấp, em đặt mục tiêu cho tuần này nhé.")}${ctx.sub ? `<div class="hx-b">${L360.types.bangkiem.student.bai(ctx)}</div>` : ""}</div>`;
      }
    },
    screen(el, ctx) {
      const it = ctx.item;
      if (!it) return void (el.innerHTML = Man.mo(ctx, [ctx.full ? `${ctx.full.tieuChi.length} tiêu chí` : "", "Không ghi tên, không chấm điểm"]));
      const l = u.vals(ctx.subs).map((x) => (x.v || {}).s).filter(Boolean);
      const hien = ctx.mode === "live" || ctx.state.phase !== "open";
      if (!hien) return void (el.innerHTML = Man.cau(u.rich(it.question), "nho") + Man.pa(it.tieuChi, { so: true, cot: it.tieuChi.length > 4 ? 2 : 1 }));
      const dem = it.tieuChi.map((_, i) => it.muc.map((_, k) => l.filter((s) => Number(s[i]) === k).length));
      const kem = dem.map((c, i) => [c[0], i]).sort((a, b) => b[0] - a[0])[0];
      el.innerHTML = `${Man.cau(u.rich(it.question), "nho")}<div class="bkm"><p class="bkm-c">${it.muc.map((m, k) => `<span class="m${Math.round((k / (it.muc.length - 1)) * 3)}">${u.rich(m)}</span>`).join("")}</p>${it.tieuChi.map((t, i) => `<div><b>${u.rich(t)}</b><p>${dem[i].map((n, k) => (n ? `<i class="m${Math.round((k / (it.muc.length - 1)) * 3)}" style="flex:${n}">${n}</i>` : "")).join("") || `<i class="m9" style="flex:1"></i>`}</p></div>`).join("")}</div>${l.length && kem && kem[0] ? Man.goi(`${kem[0]} bạn còn vướng ở tiêu chí ${kem[1] + 1}.`, "Bạn nào đã làm tốt chia sẻ cách của mình?") : ""}`;
    },
    host(el, ctx) {
      const s = ctx.step;
      el.innerHTML = `<table class="t"><tr><th>Học sinh</th>${s.tieuChi.map((t, i) => `<th title="${u.esc(t)}">${i + 1}</th>`).join("")}</tr>${u.entries(ctx.subs).map(([c, x]) => `<tr><td>${u.esc(ctx.nameOf(c))}${x.v && x.v.b ? ` <span class="small muted">→ ${u.esc(ctx.nameOf(String(x.v.b)))}</span>` : ""}</td>${s.tieuChi.map((_, i) => `<td class="small">${u.esc(s.muc[u.get(x, `v/s/${i}`)] || "")}</td>`).join("")}</tr>`).join("")}</table>`;
    }
  });

  /* ---------------- Tình huống rẽ nhánh ---------------- */
  L360.registerType({
    type: "tinhhuong",
    label: "Tình huống rẽ nhánh",
    icon: "⑂",
    khongDiem: true,
    desc: "Học sinh đọc tình huống, chọn cách xử lí, thấy hệ quả và được chọn lại. Màn chiếu so sánh lựa chọn đầu tiên với lựa chọn cuối của cả lớp.",
    fields: [F("ke", "Tình huống", "textarea"), F("chon", "Các cách xử lí", "json", '[{"viec":"…","heQua":"…","nhanXet":"…"}]'), F("conclusion", "Kết luận", "textarea"), GIO],
    template: () => ({ type: "tinhhuong", phase: "luyen-tap", title: "Em sẽ làm gì?", minutes: 5, ke: "Bạn cùng nhóm nhờ em làm hộ phần việc của bạn vì bạn bận xem phim.", chon: [{ viec: "Làm hộ bạn", heQua: "Bạn không học được gì, lần sau lại nhờ.", nhanXet: "Giúp như vậy chưa hẳn là giúp." }, { viec: "Từ chối và bỏ đi", heQua: "Bạn giận, nhóm thiếu một phần bài.", nhanXet: "Đúng ở chỗ từ chối, nhưng còn cách nói tốt hơn." }, { viec: "Từ chối nhẹ nhàng, hẹn giờ cùng làm", heQua: "Bạn làm được phần của mình, nhóm nộp đúng hạn.", nhanXet: "Vừa giữ trách nhiệm vừa giữ tình bạn." }], conclusion: "", timer: 180 }),
    normalize(s) {
      s.chon = arr(s.chon).map((x) => (typeof x === "string" ? { viec: x } : x || {})).map((x) => ({ viec: chu(x), heQua: String(x.heQua || ""), nhanXet: String(x.nhanXet || "") })).filter((x) => x.viec).slice(0, 5);
      s.ke = String(s.ke || s.question || "");
    },
    validate(s, err) {
      if (!s.ke) err("Chưa có tình huống.");
      if (!s.chon || s.chon.length < 2) err("Cần ít nhất 2 cách xử lí.");
    },
    publicPayload: (s) => ({ ke: s.ke, chon: s.chon }),
    answerPayload: (s) => ({ conclusion: s.conclusion || "" }),
    describe: (s, key, v) => (v && v.picks ? arr(v.picks).map((i) => (s.chon[i] || {}).viec || "").join(" → ") : ""),
    student: {
      bai: (ctx) => `Em chọn: <b>${u.rich((ctx.item.chon[bai(ctx).o] || {}).viec || "")}</b>`,
      input(el, ctx) {
        const it = ctx.item || {};
        const cu = ctx.nhap || bai(ctx);
        const lich = arr(cu.picks).map(Number);
        let o = lich.length ? lich[lich.length - 1] : null;
        el.innerHTML = HS.khung(ctx, { hoi: u.rich(it.ke), than: `<div class="th"></div>`, nut: "Gửi cách của em", chi: "Chọn một cách để xem điều gì xảy ra. Em được chọn lại trước khi gửi." });
        u.$(".hq-c", el).classList.add("dai");
        const lay = () => (o == null ? null : { o, picks: lich.slice(-8) });
        ctx.giu(lay);
        const ve = () => {
          const x = o == null ? null : it.chon[o];
          u.$(".th", el).innerHTML = `${HS.pa(it.chon.map((c) => c.viec), { chon: o })}${x ? `<div class="hx-b th-h"><small>Điều xảy ra tiếp theo</small><div>${u.rich(x.heQua)}</div>${x.nhanXet ? `<p>${u.rich(x.nhanXet)}</p>` : ""}</div>` : ""}`;
          u.$$("[data-opt]", el).forEach((b) => (b.onclick = () => ((o = Number(b.dataset.opt)), lich[lich.length - 1] !== o && lich.push(o), ve())));
          u.$("[data-send]", el).disabled = o == null;
        };
        u.$("[data-send]", el).onclick = () => ctx.submit(lay());
        ve();
      },
      result(el, ctx) {
        const it = ctx.item || {};
        const x = it.chon[bai(ctx).o];
        el.innerHTML = `<div class="hq hq-kq">${nhan(ctx)}<div class="hq-c nho">${u.rich(it.ke)}</div>${x ? `<div class="hx-b"><small>Em chọn</small><div><b>${u.rich(x.viec)}</b></div><p>${u.rich(x.heQua)}</p></div>` : ""}${ctx.answer && ctx.answer.conclusion ? HS.giai("Kết luận.", ui.md(ctx.answer.conclusion)) : ""}</div>`;
      }
    },
    screen(el, ctx) {
      const it = ctx.item;
      if (!it) return void (el.innerHTML = Man.mo(ctx, ["Chọn một cách xử lí, xem điều gì xảy ra", "Được chọn lại trước khi gửi"], null));
      const l = u.vals(ctx.subs).map((x) => x.v).filter((v) => v && v.o != null);
      const hien = ctx.mode === "live" || ctx.state.phase !== "open";
      if (!hien) return void (el.innerHTML = Man.cau(u.rich(it.ke), it.ke.length > 160 ? "nho" : "") + Man.pa(it.chon.map((c) => c.viec), { cot: it.chon.some((c) => c.viec.length > 44) ? 1 : 2 }));
      const c1 = it.chon.map((_, i) => l.filter((v) => Number(arr(v.picks)[0]) === i).length);
      const c2 = it.chon.map((_, i) => l.filter((v) => Number(v.o) === i).length);
      const mo = ctx.state.phase === "revealed";
      el.innerHTML = Man.cau(u.rich(it.ke), "nho") + Man.hai(`<div class="mk-l">${it.chon.map((x, i) => `<div class="mk mv"><span class="k">${u.letter(i)}</span><div class="mk-g"><div class="mk-t"><span>${u.rich(x.viec)}</span></div><div class="mv-r"><small>Lúc đầu</small><span><i style="width:${tl(c1[i], l.length)}%"></i></span><b>${c1[i]}</b></div><div class="mv-r r2"><small>Sau cùng</small><span><i style="width:${tl(c2[i], l.length)}%"></i></span><b>${c2[i]}</b></div>${mo ? `<p class="th-m">${u.rich(x.heQua)}</p>` : ""}</div></div>`).join("")}</div>`, mo ? `${ctx.answer && ctx.answer.conclusion ? Man.giai("Kết luận.", ui.md(ctx.answer.conclusion)) : ""}${Man.goi("Cùng bàn.", "Vì sao nhiều bạn đổi cách xử lí sau khi thấy hệ quả?")}` : "");
    },
    host(el, ctx) {
      const s = ctx.step;
      const l = u.vals(ctx.subs).map((x) => x.v).filter(Boolean);
      el.innerHTML = ui.bars(s.chon.map((x, i) => ({ label: `${u.letter(i)}. ${u.rich(x.viec)}`, value: l.filter((v) => Number(v.o) === i).length })), { total: l.length || 1 });
    }
  });

  /* ---------------- Tìm bước sai ---------------- */
  L360.registerType({
    type: "timloi",
    label: "Tìm bước sai",
    icon: "⌕",
    desc: "Cho một lời giải hoặc lập luận có đúng một dòng sai. Học sinh chạm dòng sai rồi viết cách sửa; màn chiếu cho thấy cả lớp nghi dòng nào và cách sửa đúng.",
    fields: [F("question", "Yêu cầu", "textarea"), F("dong", "Các dòng của lời giải", "list"), F("sai", "Dòng sai (số thứ tự từ 0)", "number"), F("sua", "Sửa lại cho đúng", "text"), F("explain", "Giải thích", "textarea"), GIO],
    template: () => ({ type: "timloi", phase: "luyen-tap", title: "Tìm bước sai", minutes: 4, question: "Lời giải sau sai ở dòng nào? Em sửa lại giúp bạn.", dong: ["2x + 6 = 10", "2x = 10 + 6", "2x = 16", "x = 8"], sai: 1, sua: "2x = 10 − 6", explain: "Chuyển vế phải đổi dấu.", timer: 120 }),
    normalize(s) {
      s.dong = arr(s.dong).map(chu).filter(Boolean).slice(0, 10);
      s.sai = Math.max(0, Math.min(s.dong.length - 1, Number(s.sai) || 0));
    },
    validate(s, err, warn) {
      if (!s.dong || s.dong.length < 2) err("Cần ít nhất 2 dòng.");
      if (!s.sua && warn) warn(`“${s.title}”: chưa ghi cách sửa đúng.`);
    },
    publicPayload: (s) => ({ question: s.question || "", dong: s.dong }),
    answerPayload: (s) => ({ sai: s.sai, sua: s.sua || "", explain: s.explain || "" }),
    isCorrect: (s, key, v) => (v ? Number(v.k) === s.sai : false),
    describe: (s, key, v) => (v ? `Dòng ${Number(v.k) + 1}${v.text ? `, sửa: ${v.text}` : ""}` : ""),
    student: {
      bai: (ctx) => `Em chọn dòng <b>${Number(bai(ctx).k) + 1}</b>${bai(ctx).text ? `, sửa thành: <b>${u.esc(bai(ctx).text)}</b>` : ""}`,
      input(el, ctx) {
        const it = ctx.item || {};
        const cu = ctx.nhap || bai(ctx);
        let k = cu.k == null ? null : Number(cu.k);
        el.innerHTML = HS.khung(ctx, { hoi: u.rich(it.question), than: `<div class="tlo">${it.dong.map((t, i) => `<button data-k="${i}"><i>${i + 1}</i><span>${u.rich(t)}</span></button>`).join("")}</div><label class="hq-ng"><span>Em sửa dòng đó thành</span><input type="text" id="tlS" maxlength="200" autocomplete="off" value="${u.esc(cu.text || "")}"></label>`, chi: "Chạm vào dòng em cho là sai, rồi viết cách sửa." });
        const lay = () => (k == null ? null : Object.assign({ k }, u.$("#tlS", el).value.trim() ? { text: u.$("#tlS", el).value.trim() } : {}));
        ctx.giu(lay);
        const ve = () => (u.$$("[data-k]", el).forEach((b) => (b.classList.toggle("on", Number(b.dataset.k) === k), b.setAttribute("aria-pressed", Number(b.dataset.k) === k))), (u.$("[data-send]", el).disabled = k == null));
        u.$$("[data-k]", el).forEach((b) => (b.onclick = () => ((k = Number(b.dataset.k)), ve())));
        u.$("[data-send]", el).onclick = () => ctx.submit(lay());
        ve();
      },
      result(el, ctx) {
        const it = ctx.item || {};
        const a = ctx.answer;
        const v = bai(ctx);
        const ok = a && ctx.sub && Number(v.k) === a.sai;
        el.innerHTML = `<div class="hq hq-kq">${!a ? nhan(ctx) : !ctx.sub ? HS.dai("cho", "Em chưa trả lời", "Xem cách sửa bên dưới nhé.") : ok ? HS.dai("dung", "Em tìm đúng dòng sai!", "") : HS.dai("sai", `Dòng sai là dòng ${a.sai + 1}`, "Xem vì sao ở bên dưới.")}<div class="tlo">${it.dong.map((t, i) => `<div class="${a && i === a.sai ? "loi" : ""} ${ctx.sub && Number(v.k) === i ? "on" : ""}"><i>${i + 1}</i><span>${a && i === a.sai ? `<s>${u.rich(t)}</s><b>${u.rich(a.sua)}</b>` : u.rich(t)}</span></div>`).join("")}</div>${v.text ? `<div class="hx-b"><small>Em sửa thành</small><div>${u.esc(v.text)}</div></div>` : ""}${a && a.explain ? HS.giai("Vì sao?", ui.md(a.explain)) : ""}</div>`;
      }
    },
    screen(el, ctx) {
      const it = ctx.item;
      if (!it) return void (el.innerHTML = Man.mo(ctx, ["Lời giải có đúng một dòng sai", "Tìm dòng sai và sửa lại"]));
      const a = ctx.answer;
      const l = u.vals(ctx.subs).map((x) => x.v).filter((v) => v && v.k != null);
      const dem = it.dong.map((_, i) => l.filter((v) => Number(v.k) === i).length);
      const hien = a || ctx.mode === "live";
      const dong = `<div class="tlm">${it.dong.map((t, i) => `<div class="${a && i === a.sai ? "loi" : ""}"><i>${i + 1}</i><span>${a && i === a.sai ? `<s>${u.rich(t)}</s><b>${u.rich(a.sua)}</b>` : u.rich(t)}</span>${hien ? `<em>${dem[i] ? `${dem[i]} bạn` : ""}</em>` : ""}</div>`).join("")}</div>`;
      const nham = a ? dem.map((n, i) => [n, i]).filter(([n, i]) => i !== a.sai && n).sort((x, y) => y[0] - x[0])[0] : null;
      el.innerHTML = Man.cau(u.rich(it.question), "nho") + (a ? Man.hai(`${ctx.khongDiem ? "" : Man.tong(dem[a.sai], l.length, "bạn tìm đúng dòng sai")}${dong}`, `${a.explain ? Man.giai("Vì sao?", ui.md(a.explain)) : ""}${nham ? Man.goi(`${nham[0]} bạn nghi dòng ${nham[1] + 1}.`, "Dòng này đúng. Bạn nào giải thích được?") : ""}`) : dong);
    },
    host(el, ctx) {
      const s = ctx.step;
      const l = u.entries(ctx.subs).filter(([, x]) => x.v);
      el.innerHTML = `${ui.bars(s.dong.map((t, i) => ({ label: `${i + 1}. ${u.rich(t)}`, value: l.filter(([, x]) => Number(x.v.k) === i).length, correct: i === s.sai })), { total: l.length || 1 })}<h3 style="margin-top:12px">Cách sửa của học sinh</h3>${l.filter(([, x]) => x.v.text).map(([c, x]) => `<p class="small"><b>${u.esc(ctx.nameOf(c))}</b> (dòng ${Number(x.v.k) + 1}): ${u.esc(x.v.text)}</p>`).join("") || `<p class="muted small">Chưa có.</p>`}`;
    }
  });
})();
