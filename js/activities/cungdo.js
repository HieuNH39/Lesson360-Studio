/* Hoạt động đo – thử – làm: Cả lớp cùng đo, Kéo điểm trên hình, Gắn tên lên hình, Cân bằng phương trình, Gõ nhịp. */
(function () {
  const L360 = window.L360;
  const u = L360.u;
  const ui = L360.ui;
  const Man = L360.Man;
  const HS = L360.HS;
  const arr = (x) => (Array.isArray(x) ? x : x == null || x === "" ? [] : typeof x === "object" ? Object.values(x) : [x]);
  const bai = (ctx) => (ctx.sub && ctx.sub.v) || {};
  const F = (key, label, kind, hint) => ({ key, label, kind, hint });
  const GIO = F("timer", "Thời gian (giây)", "number");
  const nhan = (ctx, phu) => HS.dai("cho", ctx.sub ? "Đã nhận bài của em" : "Em chưa nộp bài này", phu || "Em nhìn lên màn chiếu nhé.");
  const so = (t) => {
    const x = Number(String(t == null ? "" : t).trim().replace(/\s/g, "").replace(/−/g, "-").replace(",", "."));
    return String(t == null ? "" : t).trim() === "" || !isFinite(x) ? null : x;
  };
  const vn = (x, n = 2) => (x == null || !isFinite(x) ? "–" : String(Math.round(x * 10 ** n) / 10 ** n).replace(".", ",").replace("-", "−"));

  /* ---------- Tính biểu thức (không dùng eval): số, + − * / ^, ngoặc, hàm, biến ---------- */
  function tinh(bt, env = {}) {
    const s = String(bt || "").replace(/\s+/g, "").replace(/−/g, "-").replace(/[×·]/g, "*").replace(/:/g, "/").replace(/π/g, "pi");
    let i = 0;
    const HAM = { sqrt: Math.sqrt, sin: Math.sin, cos: Math.cos, tan: Math.tan, abs: Math.abs, ln: Math.log, log: Math.log10, exp: Math.exp };
    const cong = () => {
      let a = nhanV();
      while (s[i] === "+" || s[i] === "-") a = s[i++] === "+" ? a + nhanV() : a - nhanV();
      return a;
    };
    const nhanV = () => {
      let a = dau();
      for (;;) {
        if (s[i] === "*") i++, (a *= dau());
        else if (s[i] === "/") i++, (a /= dau());
        else if (s[i] === "(" || /[a-zA-Z]/.test(s[i] || "")) a *= dau(); // 2x, 3(x+1)
        else return a;
      }
    };
    const dau = () => (s[i] === "-" ? (i++, -dau()) : s[i] === "+" ? (i++, dau()) : mu());
    const mu = () => {
      const a = nguyen();
      return s[i] === "^" ? (i++, Math.pow(a, dau())) : a;
    };
    const nguyen = () => {
      if (s[i] === "(") {
        i++;
        const a = cong();
        if (s[i++] !== ")") throw new Error("thiếu ngoặc");
        return a;
      }
      const m = /^\d+(?:[.,]\d+)?/.exec(s.slice(i));
      if (m) return (i += m[0].length), Number(m[0].replace(",", "."));
      const t = /^[A-Za-z]+/.exec(s.slice(i));
      if (!t) throw new Error("biểu thức sai");
      const ten = t[0];
      i += ten.length;
      if (s[i] === "(" && (HAM[ten] || (env.ham && env.ham[ten]))) {
        const j = s.indexOf(")", i);
        if (env.ham && env.ham[ten]) {
          const th = s.slice(i + 1, j).split(",");
          i = j + 1;
          return env.ham[ten](...th);
        }
        i++;
        const a = cong();
        if (s[i++] !== ")") throw new Error("thiếu ngoặc");
        return HAM[ten](a);
      }
      if (ten === "pi") return Math.PI;
      if (env[ten] != null) return Number(env[ten]);
      throw new Error("không rõ " + ten);
    };
    const r = cong();
    if (i < s.length) throw new Error("dư kí tự");
    return r;
  }
  const thu = (bt, env) => {
    try {
      const r = tinh(bt, env);
      return isFinite(r) ? r : null;
    } catch (e) {
      return null;
    }
  };
  L360.tinhBT = tinh;

  /* ---------------- Cả lớp cùng đo ---------------- */
  const tron = (m) => { const p = Math.pow(10, Math.floor(Math.log10(m || 1))); return [1, 2, 2.5, 5, 10].map((k) => k * p).find((x) => x >= m) || m; };
  function bieuDo(it, diem, o = {}) {
    // diem: [{x, y, c (màu), lech}]
    const W = 900, H = 560, L = 96, B = 74, T = 18, R = 24;
    const xs = diem.map((d) => d.x), ys = diem.map((d) => d.y);
    if (o.bt) xs.forEach((x) => { const y = thu(o.bt, { x }); if (y != null) ys.push(y); });
    const x0 = Math.min(0, ...xs), y0 = Math.min(0, ...ys);
    const bx = tron((Math.max(...xs, 1e-9) - x0) / 5), by = tron((Math.max(...ys, 1e-9) - y0) / 5);
    const x1 = x0 + bx * 5.4, y1 = y0 + by * 5.4;
    const X = (x) => L + ((x - x0) / (x1 - x0)) * (W - L - R), Y = (y) => H - B - ((y - y0) / (y1 - y0)) * (H - B - T);
    let s = "";
    for (let i = 0; i <= 5; i++) {
      s += `<path d="M${X(x0 + bx * i)} ${T}V${H - B}M${L} ${Y(y0 + by * i)}H${W - R}" class="lk"/><text x="${X(x0 + bx * i)}" y="${H - B + 34}" text-anchor="middle">${vn(x0 + bx * i, 3)}</text><text x="${L - 12}" y="${Y(y0 + by * i) + 9}" text-anchor="end">${vn(y0 + by * i, 3)}</text>`;
    }
    const duong = (f, cls) => {
      let d = "";
      for (let i = 0; i <= 80; i++) {
        const x = x0 + ((x1 - x0) * i) / 80, y = f(x);
        if (y == null || !isFinite(y) || y < y0 - by || y > y1 + by) continue;
        d += `${d ? "L" : "M"}${X(x).toFixed(1)} ${Y(y).toFixed(1)}`;
      }
      return `<path d="${d}" class="${cls}"/>`;
    };
    if (o.khop && diem.length > 1) s += duong((x) => o.khop.a * x + o.khop.b, "kh");
    if (o.bt) s += duong((x) => thu(o.bt, { x }), "ch");
    s += diem.map((d) => `${d.lech ? `<circle cx="${X(d.x)}" cy="${Y(d.y)}" r="19" class="le"/>` : ""}<circle cx="${X(d.x)}" cy="${Y(d.y)}" r="9" fill="${d.c || "var(--n-chinh)"}" class="di"/>`).join("");
    const ten = (t) => u.esc(`${t.ten || ""}${t.donvi ? ` (${t.donvi})` : ""}`);
    return `<svg class="bd" viewBox="0 0 ${W} ${H}" role="img" aria-label="Đồ thị số đo của cả lớp"><clipPath id="bdc"><rect x="${L}" y="${T}" width="${W - L - R}" height="${H - B - T}"/></clipPath><g>${s}</g><path d="M${L} ${T}V${H - B}H${W - R}" class="tr"/><text x="${(L + W - R) / 2}" y="${H - 8}" text-anchor="middle" class="tt">${ten(it.x)}</text><text transform="translate(24 ${(T + H - B) / 2}) rotate(-90)" text-anchor="middle" class="tt">${ten(it.y)}</text></svg>`;
  }
  // Đường khớp bình phương tối thiểu
  const khop = (d, kieu) => {
    if (d.length < 2 || !kieu) return null;
    if (/goc/.test(kieu)) return { a: d.reduce((s, p) => s + p.x * p.y, 0) / (d.reduce((s, p) => s + p.x * p.x, 0) || 1), b: 0 };
    const mx = u.avg(d.map((p) => p.x)), my = u.avg(d.map((p) => p.y));
    const a = d.reduce((s, p) => s + (p.x - mx) * (p.y - my), 0) / (d.reduce((s, p) => s + (p.x - mx) ** 2, 0) || 1);
    return { a, b: my - a * mx };
  };
  const diemLop = (ctx) => {
    const s = ctx.full || ctx.step;
    const g = Object.fromEntries((ctx.groups || []).map((x) => [x.id, x.color]));
    const out = [];
    u.entries(ctx.subs).forEach(([c, x]) => {
      const v = x.v || {};
      const r = (ctx.data.roster || {})[c] || {};
      Object.keys(v.x || {}).forEach((i) => {
        const a = Number(v.x[i]), b = Number((v.y || {})[i]);
        if (isFinite(a) && isFinite(b)) out.push({ x: a, y: b, c: g[r.group], code: c });
      });
    });
    const bt = s.chuan && s.chuan.bt, tol = Number(s.chuan && s.chuan.tol) || 0.15;
    if (bt) out.forEach((d) => { const y = thu(bt, { x: d.x }); d.lech = y != null && Math.abs(d.y - y) > Math.abs(y || 1) * tol; });
    else if (out.length > 5) {
      const k = khop(out, s.khop || "bac-nhat");
      const du = out.map((d) => Math.abs(d.y - k.a * d.x - k.b)).sort((a, b) => a - b);
      const m = du[Math.floor(du.length / 2)] || 0;
      out.forEach((d) => (d.lech = Math.abs(d.y - k.a * d.x - k.b) > Math.max(m * 4, Math.abs(k.a * d.x + k.b) * 0.12)));
    }
    return out;
  };
  L360.registerType({
    type: "cungdo",
    label: "Cả lớp cùng đo",
    icon: "◬",
    desc: "Mỗi em (hoặc mỗi nhóm) nhập vài cặp số đo; màn chiếu vẽ chung một đồ thị, khoanh các điểm lệch nhiều và vẽ đường khớp để cả lớp nhận xét quy luật.",
    fields: [F("question", "Yêu cầu", "textarea"), F("x", "Đại lượng trục ngang", "json", '{"ten":"Thời gian","donvi":"s"}'), F("y", "Đại lượng trục dọc", "json", '{"ten":"Quãng đường","donvi":"m"}'), F("soDong", "Số lần đo", "number"), { key: "khop", label: "Đường khớp", kind: "select", options: [["", "Không vẽ"], ["qua-goc", "Đường thẳng qua gốc toạ độ"], ["bac-nhat", "Đường thẳng"]] }, F("chuan", "Công thức lí thuyết", "json", '{"bt":"0.5*9.8*x^2","tol":0.1}'), F("conclusion", "Kết luận", "textarea"), GIO],
    template: () => ({ type: "cungdo", phase: "hinh-thanh", title: "Cả lớp cùng đo", minutes: 8, question: "Đo và nhập số liệu của em. Hai đại lượng liên hệ thế nào?", x: { ten: "Khối lượng vật treo", donvi: "g" }, y: { ten: "Độ giãn lò xo", donvi: "cm" }, soDong: 3, khop: "qua-goc", mau: [], conclusion: "", timer: 300 }),
    normalize(s) {
      const t = (a, d) => (typeof a === "string" ? { ten: a, donvi: "" } : { ten: String((a && a.ten) || d), donvi: String((a && a.donvi) || "") });
      s.x = t(s.x, "x");
      s.y = t(s.y, "y");
      s.soDong = Math.max(1, Math.min(8, Number(s.soDong) || 3));
      s.khop = s.khop === true ? "bac-nhat" : String(s.khop || "");
    },
    validate(s, err, warn) {
      if (!s.question) err("Chưa có yêu cầu đo.");
      if (s.chuan && s.chuan.bt && thu(s.chuan.bt, { x: 1.5 }) == null && warn) warn(`“${s.title}”: không đọc được công thức “${s.chuan.bt}”.`);
    },
    publicPayload: (s) => ({ question: s.question || "", x: s.x, y: s.y, soDong: s.soDong }),
    answerPayload: (s) => ({ conclusion: s.conclusion || "" }),
    describe: (s, key, v) => (v ? Object.keys(v.x || {}).map((i) => `(${vn(v.x[i])}; ${vn((v.y || {})[i])})`).join(" ") : ""),
    student: {
      bai: (ctx) => Object.keys(bai(ctx).x || {}).map((i) => `${u.esc(ctx.item.x.ten)} ${vn(bai(ctx).x[i])} ${u.esc(ctx.item.x.donvi)} – ${u.esc(ctx.item.y.ten)} ${vn((bai(ctx).y || {})[i])} ${u.esc(ctx.item.y.donvi)}`).join("<br>"),
      input(el, ctx) {
        const it = ctx.item || {};
        const cu = ctx.nhap || bai(ctx);
        const t = (d) => `${u.rich(d.ten)}${d.donvi ? ` (${u.rich(d.donvi)})` : ""}`;
        el.innerHTML = HS.khung(ctx, { hoi: u.rich(it.question), than: `<table class="cd"><tr><th>Lần</th><th>${t(it.x)}</th><th>${t(it.y)}</th></tr>${Array.from({ length: it.soDong }, (_, i) => `<tr><td>${i + 1}</td>${["x", "y"].map((k) => `<td><input type="text" inputmode="decimal" autocomplete="off" maxlength="12" data-${k}="${i}" aria-label="${u.esc(it[k].ten)} lần ${i + 1}" value="${cu[k] && cu[k][i] != null ? vn(cu[k][i], 6) : ""}"></td>`).join("")}</tr>`).join("")}</table><p class="hq-p" data-loi></p>`, nut: "Gửi số đo", chi: "Nhập đủ từng cặp số. Dùng dấu phẩy cho số thập phân." });
        const lay = () => {
          const x = {}, y = {};
          for (let i = 0; i < it.soDong; i++) {
            const a = so(u.$(`[data-x="${i}"]`, el).value), b = so(u.$(`[data-y="${i}"]`, el).value);
            if (a != null && b != null) (x[i] = a), (y[i] = b);
          }
          return Object.keys(x).length ? { x, y } : null;
        };
        ctx.giu(lay);
        const ve = () => {
          const sai = u.$$("input", el).some((i) => i.value.trim() && so(i.value) == null);
          u.$("[data-loi]", el).textContent = sai ? "Có ô chưa phải là số, em xem lại nhé." : "";
          u.$("[data-send]", el).disabled = sai || !lay();
        };
        u.$$("input", el).forEach((i) => (i.oninput = ve));
        u.$("[data-send]", el).onclick = () => ctx.submit(lay());
        ve();
      },
      result(el, ctx) {
        el.innerHTML = `<div class="hq hq-kq">${nhan(ctx, "Tìm số đo của em trên đồ thị chung nhé.")}${ctx.sub ? `<div class="hx-b"><small>Số đo của em</small><div>${L360.types.cungdo.student.bai(ctx)}</div></div>` : ""}${ctx.answer && ctx.answer.conclusion ? HS.giai("Kết luận.", ui.md(ctx.answer.conclusion)) : ""}</div>`;
      }
    },
    screen(el, ctx) {
      const it = ctx.item;
      const s = ctx.full || {};
      if (!it) return void (el.innerHTML = Man.mo(ctx, [ctx.full ? `Mỗi bạn đo ${ctx.full.soDong} lần` : "", "Số đo của cả lớp hiện trên một đồ thị"]));
      const d = diemLop(ctx);
      const mo = ctx.state.phase === "revealed";
      const k = ctx.state.phase !== "open" ? khop(d.filter((x) => !x.lech), s.khop) : null;
      const le = d.filter((x) => x.lech).length;
      const pt = k ? `${u.esc(it.y.ten)} ≈ ${vn(k.a, 3)} × ${u.esc(it.x.ten)}${Math.abs(k.b) > 1e-6 ? ` ${k.b < 0 ? "−" : "+"} ${vn(Math.abs(k.b), 2)}` : ""}` : "";
      el.innerHTML = `${Man.cau(u.rich(it.question), "nho")}<div class="cdm"><div class="cdm-b">${d.length ? bieuDo(it, d, { khop: k, bt: mo && s.chuan ? s.chuan.bt : "" }) : `<p class="mc-trong">Đang chờ số đo đầu tiên</p>`}</div><div class="mk-ph">${Man.tong(d.length, Object.keys(ctx.subs || {}).length * (it.soDong || 1), "cặp số đo của cả lớp").replace(/\/\d+/, "")}${pt ? Man.giai("Đường khớp.", pt) : ""}${le && ctx.state.phase !== "open" ? Man.goi(`${le} điểm lệch nhiều.`, "Do đo, do đọc số hay do tính? Bạn nào kiểm tra lại giúp lớp?") : ""}${ctx.answer && ctx.answer.conclusion ? Man.giai("Kết luận.", ui.md(ctx.answer.conclusion)) : ""}</div></div>`;
    },
    host(el, ctx) {
      const d = diemLop(ctx);
      const le = d.filter((x) => x.lech);
      el.innerHTML = `<p class="small">${d.length} cặp số đo${le.length ? `, <b>${le.length} điểm lệch</b>: ${le.slice(0, 12).map((x) => `${u.esc(ctx.nameOf(x.code))} (${vn(x.x)}; ${vn(x.y)})`).join(", ")}` : ""}.</p>${arr(ctx.step.mau).length ? `<p class="small muted">Số liệu mẫu để đối chiếu: ${arr(ctx.step.mau).map((p) => `(${vn(arr(p)[0])}; ${vn(arr(p)[1])})`).join(" ")}</p>` : ""}`;
    }
  });

  /* ---------------- Kéo điểm trên hình ---------------- */
  const ti = (t) => { const m = /^\s*(-?[\d.,]+)\s*\/\s*([\d.,]+)\s*$/.exec(String(t)); return m ? Number(m[1].replace(",", ".")) / Number(m[2].replace(",", ".")) : Number(String(t).replace(",", ".")); };
  // Toạ độ mọi điểm của khối hinhve (theo đúng quy ước ở khuôn khối)
  function toaDo(h, ghiDe = {}) {
    const D = h.diem || {}, R = {}, dang = {};
    const giao = (a, b, c, d) => { const x1 = b[0] - a[0], y1 = b[1] - a[1], x2 = d[0] - c[0], y2 = d[1] - c[1], m = x1 * y2 - y1 * x2; const t = ((c[0] - a[0]) * y2 - (c[1] - a[1]) * x2) / (m || 1e-9); return [a[0] + t * x1, a[1] + t * y1]; };
    const kc = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
    const lay = (k) => {
      if (R[k]) return R[k];
      if (dang[k]) return [0, 0];
      dang[k] = 1;
      const v = ghiDe[k] || D[k];
      const P = (x) => lay(x);
      let r = [0, 0];
      if (Array.isArray(v)) r = v.map(Number);
      else if (v && v.tren) { const [a, b] = v.tren.map(P), t = ti(v.ti == null ? 0.5 : v.ti); r = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; }
      else if (v && v.songsong) { const q = P(v.qua), [a, b] = v.songsong.map(P), [c, d] = v.cat.map(P); r = giao(q, [q[0] + b[0] - a[0], q[1] + b[1] - a[1]], c, d); }
      else if (v && v.giua) { const [a, b] = v.giua.map(P); r = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; }
      else if (v && v.chan) { const p = P(v.chan), [a, b] = v.xuong.map(P), t = ((p[0] - a[0]) * (b[0] - a[0]) + (p[1] - a[1]) * (b[1] - a[1])) / (kc(a, b) ** 2 || 1); r = [a[0] + t * (b[0] - a[0]), a[1] + t * (b[1] - a[1])]; }
      else if (v && v.giao) { const [m, n] = v.giao; r = giao(P(m[0]), P(m[1]), P(n[0]), P(n[1])); }
      else if (v && v.trongtam) { const t = v.trongtam.map(P); r = [0, 1].map((i) => u.avg(t.map((p) => p[i]))); }
      else if (v && v.ngoaitiep) { const [a, b, c] = v.ngoaitiep.map(P), d = 2 * (a[0] * (b[1] - c[1]) + b[0] * (c[1] - a[1]) + c[0] * (a[1] - b[1])) || 1e-9, q = (p) => p[0] ** 2 + p[1] ** 2; r = [(q(a) * (b[1] - c[1]) + q(b) * (c[1] - a[1]) + q(c) * (a[1] - b[1])) / d, (q(a) * (c[0] - b[0]) + q(b) * (a[0] - c[0]) + q(c) * (b[0] - a[0])) / d]; }
      else if (v && v.noitiep) { const [a, b, c] = v.noitiep.map(P), x = kc(b, c), y = kc(a, c), z = kc(a, b), t = x + y + z || 1; r = [0, 1].map((i) => (x * a[i] + y * b[i] + z * c[i]) / t); }
      else if (v && v.tron) { const o = P(v.tron), c = arr(h.tron).find((x) => x.tam === v.tron) || {}, bk = c.r || (c.qua ? kc(o, P(c.qua)) : 1), g = (Number(v.goc) * Math.PI) / 180; r = [o[0] + bk * Math.cos(g), o[1] + bk * Math.sin(g)]; }
      else if (v && v.doixung) { const p = P(v.doixung), q = P(v.qua); r = [2 * q[0] - p[0], 2 * q[1] - p[1]]; }
      return (R[k] = r);
    };
    Object.keys(Object.assign({}, D, ghiDe)).forEach(lay);
    return R;
  }
  const MAUV = ["var(--n-toi)", "var(--n-toi)", "var(--n-chinh)", "#1F5C7A", "#2F6B3A"];
  function veHinh(h, P, keo) {
    const [a, b, c, d] = arr(h.khung).length === 4 ? h.khung.map(Number) : (() => { const v = Object.values(P); return [Math.min(...v.map((p) => p[0])) - 1, Math.min(...v.map((p) => p[1])) - 1, Math.max(...v.map((p) => p[0])) + 1, Math.max(...v.map((p) => p[1])) + 1]; })();
    const K = 60, W = (c - a) * K, H = (d - b) * K;
    const X = (p) => ((p[0] - a) * K).toFixed(1), Y = (p) => ((d - p[1]) * K).toFixed(1);
    const kc = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]);
    const mau = (x) => MAUV[Number(x && x.mau) || 1] || MAUV[1];
    let s = arr(h.to).map((t) => `<path d="M${(t.d || t).map((k) => `${X(P[k])} ${Y(P[k])}`).join("L")}Z" fill="${mau(t)}" opacity=".14"/>`).join("");
    s += arr(h.tron).map((t) => P[t.tam] ? `<circle cx="${X(P[t.tam])}" cy="${Y(P[t.tam])}" r="${(t.r || kc(P[t.tam], P[t.qua] || P[t.tam])) * K}" fill="none" stroke="${mau(t)}" stroke-width="4"/>` : "").join("");
    const dg = (x, dai) => { const q = x.d || x; let [m, n] = [P[q[0]], P[q[1]]]; if (!m || !n) return ""; if (dai) { const v = [n[0] - m[0], n[1] - m[1]], l = 40 / (kc(m, n) || 1); n = [m[0] + v[0] * l, m[1] + v[1] * l]; if (dai > 1) m = [m[0] - v[0] * l, m[1] - v[1] * l]; } return `<path d="M${X(m)} ${Y(m)}L${X(n)} ${Y(n)}" stroke="${mau(x)}" stroke-width="5" ${x.net === "dut" ? 'stroke-dasharray="14 10"' : ""} stroke-linecap="round"/>`; };
    s += arr(h.duongthang).map((x) => dg(x, 2)).join("") + arr(h.tia).map((x) => dg(x, 1)).join("") + arr(h.doan).map((x) => dg(x)).join("");
    const tam = Object.values(P).reduce((m, p) => [m[0] + p[0] / Object.keys(P).length, m[1] + p[1] / Object.keys(P).length], [0, 0]);
    s += Object.keys(P).filter((k) => !arr(h.an).includes(k)).map((k) => { const p = P[k], v = [p[0] - tam[0], p[1] - tam[1]], l = Math.hypot(...v) || 1; return `<circle cx="${X(p)}" cy="${Y(p)}" r="${k === keo ? 17 : 8}" fill="${k === keo ? "var(--n-chinh)" : "var(--n-toi)"}" ${k === keo ? 'stroke="var(--n-nhan)" stroke-width="7" data-diem style="cursor:grab"' : ""}/><text x="${(Number(X(p)) + (v[0] / l) * 36).toFixed(1)}" y="${(Number(Y(p)) - (v[1] / l) * 36 + 11).toFixed(1)}" text-anchor="middle">${u.esc(k)}</text>`; }).join("");
    return `<svg class="hve" viewBox="0 0 ${W.toFixed(0)} ${H.toFixed(0)}" data-khung="${[a, b, c, d].join(",")}"><clipPath id="hvc"><rect width="${W}" height="${H}"/></clipPath><g clip-path="url(#hvc)">${s}</g></svg>`;
  }
  const doLuong = (it, P) => {
    const p = (k) => P[String(k).trim()] || [0, 0];
    const kc = (a, b) => Math.hypot(p(a)[0] - p(b)[0], p(a)[1] - p(b)[1]);
    const ham = { d: kc, S: (a, b, c) => Math.abs((p(b)[0] - p(a)[0]) * (p(c)[1] - p(a)[1]) - (p(c)[0] - p(a)[0]) * (p(b)[1] - p(a)[1])) / 2, goc: (a, o, b) => { const m = [p(a)[0] - p(o)[0], p(a)[1] - p(o)[1]], n = [p(b)[0] - p(o)[0], p(b)[1] - p(o)[1]]; return (Math.acos(Math.max(-1, Math.min(1, (m[0] * n[0] + m[1] * n[1]) / ((Math.hypot(...m) * Math.hypot(...n)) || 1)))) * 180) / Math.PI; } };
    return arr(it.do).map((x) => thu(x.bt, { ham }));
  };
  const SO_LAN = 3;
  L360.registerType({
    type: "keohinh",
    label: "Kéo điểm trên hình",
    icon: "◺",
    desc: "Học sinh kéo một điểm trên hình, đọc số đo thay đổi và ghi lại vài lần; màn chiếu gom số đo của cả lớp để thấy điều luôn không đổi.",
    fields: [F("question", "Yêu cầu", "textarea"), F("hinh", "Hình vẽ (khối hinhve)", "json"), F("keo", "Điểm được kéo", "text"), F("tren", "Kéo trên đoạn", "list"), F("do", "Các số đo hiện ra", "json", '[{"ten":"AB\'/AB","bt":"d(A,B\')/d(A,B)"}]'), F("conclusion", "Kết luận", "textarea"), GIO],
    template: () => ({ type: "keohinh", phase: "hinh-thanh", title: "Kéo và quan sát", minutes: 6, question: "Kéo điểm M trên AB. Hai tỉ số thay đổi thế nào?", hinh: { kind: "hinhve", khung: [0, 0, 10, 7.2], diem: { A: [3.6, 6.4], B: [1, 1], C: [9, 1], M: { tren: ["A", "B"], ti: "1/2" }, N: { qua: "M", songsong: ["B", "C"], cat: ["A", "C"] } }, doan: [["A", "B"], ["B", "C"], ["C", "A"], { d: ["M", "N"], mau: 2 }] }, keo: "M", tren: ["A", "B"], do: [{ ten: "AM/AB", bt: "d(A,M)/d(A,B)" }, { ten: "AN/AC", bt: "d(A,N)/d(A,C)" }], conclusion: "", timer: 240 }),
    normalize(s) {
      s.hinh = s.hinh && typeof s.hinh === "object" ? s.hinh : { diem: {} };
      s.tren = arr(s.tren).map(String).slice(0, 2);
      s.do = arr(s.do).map((x) => ({ ten: String((x && x.ten) || ""), bt: String((x && x.bt) || "") })).filter((x) => x.bt).slice(0, 4);
      s.keo = String(s.keo || "");
    },
    validate(s, err) {
      const D = (s.hinh && s.hinh.diem) || {};
      if (!s.keo || !D[s.keo] || s.tren.length < 2 || s.tren.some((k) => !D[k])) err("Hình chưa có điểm để kéo hoặc đoạn thẳng để kéo trên đó.");
      if (!s.do || !s.do.length) err("Chưa có số đo nào.");
    },
    publicPayload: (s) => ({ question: s.question || "", hinh: s.hinh, keo: s.keo, tren: s.tren, do: s.do }),
    answerPayload: (s) => ({ conclusion: s.conclusion || "" }),
    describe: (s, key, v) => (v && v.p ? u.vals(v.p).map((r) => arr(r).map((x) => vn(x)).join(" – ")).join("; ") : ""),
    student: {
      bai: (ctx) => u.vals(bai(ctx).p).map((r) => ctx.item.do.map((d, i) => `${u.esc(d.ten)} = ${vn(arr(r)[i])}`).join(", ")).join("<br>"),
      input(el, ctx) {
        const it = ctx.item || {};
        const cu = u.vals((ctx.nhap || bai(ctx)).p).map(arr);
        const lan = cu.slice(0, SO_LAN);
        const d0 = (it.hinh.diem || {})[it.keo];
        let t = d0 && d0.ti != null ? ti(d0.ti) : 0.5;
        el.innerHTML = HS.khung(ctx, { hoi: u.rich(it.question), than: `<div class="kh"><div class="kh-h"></div><div class="kh-s"></div></div>`, nut: "Gửi số đo", chi: `Kéo chấm to trên hình, ghi lại ít nhất ${SO_LAN} vị trí khác nhau.` });
        let P = {};
        const lay = () => (lan.length ? { p: Object.fromEntries(lan.map((r, i) => [i, Object.fromEntries(r.map((x, j) => [j, Math.round((x || 0) * 1000) / 1000]))])) } : null);
        ctx.giu(lay);
        const soDo = () => {
          u.$(".kh-s", el).innerHTML = `<table class="cd"><tr>${it.do.map((x) => `<th>${u.rich(x.ten)}</th>`).join("")}</tr><tr class="nay">${doLuong(it, P).map((x) => `<td><b>${vn(x)}</b></td>`).join("")}</tr>${lan.map((r) => `<tr>${it.do.map((_, i) => `<td>${vn(r[i])}</td>`).join("")}</tr>`).join("")}</table><button class="btn block" data-ghi ${lan.length >= 6 ? "disabled" : ""}>Ghi lại lần đo này</button>${lan.length ? `<button class="btn sm ghost" data-xoa>Xoá lần cuối</button>` : ""}`;
          u.$("[data-ghi]", el).onclick = () => (lan.push(doLuong(it, P)), soDo());
          if (u.$("[data-xoa]", el)) u.$("[data-xoa]", el).onclick = () => (lan.pop(), soDo());
          u.$("[data-send]", el).disabled = lan.length < SO_LAN;
        };
        const ve = () => {
          P = toaDo(it.hinh, { [it.keo]: { tren: it.tren, ti: t } });
          u.$(".kh-h", el).innerHTML = veHinh(it.hinh, P, it.keo);
          soDo();
        };
        const h = u.$(".kh-h", el);
        const di = (e) => {
          const s = u.$("svg", h), r = s.getBoundingClientRect(), [a, b, c, d] = s.dataset.khung.split(",").map(Number);
          const q = [a + ((e.clientX - r.left) / r.width) * (c - a), d - ((e.clientY - r.top) / r.height) * (d - b)];
          const [m, n] = it.tren.map((k) => P[k]), v = [n[0] - m[0], n[1] - m[1]];
          t = Math.max(0.04, Math.min(0.96, ((q[0] - m[0]) * v[0] + (q[1] - m[1]) * v[1]) / (v[0] ** 2 + v[1] ** 2 || 1)));
          ve();
        };
        let keo = false;
        h.style.touchAction = "none";
        h.onpointerdown = (e) => ((keo = true), h.setPointerCapture(e.pointerId), di(e));
        h.onpointermove = (e) => keo && di(e);
        h.onpointerup = h.onpointercancel = () => (keo = false);
        h.tabIndex = 0;
        h.onkeydown = (e) => { const k = { ArrowRight: 0.02, ArrowUp: 0.02, ArrowLeft: -0.02, ArrowDown: -0.02 }[e.key]; if (k) (t = Math.max(0.04, Math.min(0.96, t + k))), ve(), e.preventDefault(); };
        u.$("[data-send]", el).onclick = () => ctx.submit(lay());
        ve();
      },
      result(el, ctx) {
        el.innerHTML = `<div class="hq hq-kq">${nhan(ctx)}${ctx.sub ? `<div class="hx-b"><small>Số đo của em</small><div>${L360.types.keohinh.student.bai(ctx)}</div></div>` : ""}${ctx.answer && ctx.answer.conclusion ? HS.giai("Kết luận.", ui.md(ctx.answer.conclusion)) : ""}</div>`;
      }
    },
    screen(el, ctx) {
      const it = ctx.item;
      if (!it) return void (el.innerHTML = Man.mo(ctx, ["Kéo điểm, đọc số đo, ghi lại nhiều vị trí"]));
      const P = toaDo(it.hinh);
      const l = [];
      u.vals(ctx.subs).forEach((x) => u.vals((x.v || {}).p).forEach((r) => l.push(arr(r).map(Number))));
      const mo = ctx.state.phase !== "open" || ctx.mode === "live";
      const lech = it.do.length > 1 ? l.map((r) => Math.max(...r) - Math.min(...r)) : [];
      const bang = l.slice(ctx.answer && ctx.answer.conclusion ? -3 : -5).map((r) => `<tr>${it.do.map((_, i) => `<td>${vn(r[i])}</td>`).join("")}</tr>`).join("");
      el.innerHTML = `${Man.cau(u.rich(it.question), "nho")}<div class="cdm kh"><div class="cdm-b">${veHinh(it.hinh, P, it.keo)}</div><div class="mk-ph">${mo ? `<table class="cdt"><tr>${it.do.map((x) => `<th>${u.rich(x.ten)}</th>`).join("")}</tr>${bang}</table>${lech.length ? Man.goi(`${l.length} lần đo của cả lớp.`, Math.max(...lech) < 0.02 ? "Hai số đo luôn bằng nhau." : `Chênh lệch lớn nhất: ${vn(Math.max(...lech))}.`) : ""}` : `<table class="cdt"><tr>${it.do.map((x) => `<th>${u.rich(x.ten)}</th>`).join("")}</tr><tr>${it.do.map(() => "<td>?</td>").join("")}</tr></table>`}${ctx.answer && ctx.answer.conclusion ? Man.giai("Kết luận.", ui.md(ctx.answer.conclusion)) : ""}</div></div>`;
    },
    host(el, ctx) {
      el.innerHTML = u.entries(ctx.subs).map(([c, x]) => `<p class="small"><b>${u.esc(ctx.nameOf(c))}</b>: ${u.esc(L360.types.keohinh.describe(ctx.step, "", x.v))}</p>`).join("") || `<p class="muted small">Chưa có số đo.</p>`;
    }
  });

  /* ---------------- Gắn tên lên hình ---------------- */
  const tronTen = (s) => u.shuffle(s.hinh.diem.map((_, i) => i), `${s.id}|${s.title}`);
  // Trên hình chỉ đặt số; tên nằm ở danh sách bên cạnh, nên không chữ nào đè lên hình hay đè lên nhau
  const hinhGan = (it, noi, cls = "") => `<div class="gt anh-w ${cls}" data-nhom="hinh" style="--ar:${L360.arAnh(it.src)}"><img src="${u.esc(it.src)}" alt="${u.esc(it.cap || "")}">${it.diem.map((d, i) => `<${noi.the || "span"} class="gt-d ${noi.lop ? noi.lop(i) : ""}" data-i="${i}" style="left:${d.x}%;top:${d.y}%"><i>${i + 1}</i></${noi.the || "span"}>`).join("")}</div>`;
  L360.registerType({
    type: "gannhan",
    label: "Gắn tên lên hình",
    icon: "⚲",
    desc: "Hình không ghi tên, có các điểm đánh số; học sinh chạm điểm rồi chọn tên đúng. Màn chiếu cho biết điểm nào cả lớp còn nhầm.",
    fields: [F("question", "Yêu cầu", "textarea"), F("hinh", "Hình và các điểm", "json", '{"src":"…","diem":[{"x":42,"y":37,"ten":"Nhân tế bào"}]}'), F("explain", "Giải thích", "textarea"), GIO],
    template: () => ({ type: "gannhan", phase: "luyen-tap", title: "Gắn tên lên hình", minutes: 4, question: "Gắn tên đúng cho từng điểm trên hình.", hinh: { kind: "hinhchuthich", src: "", diem: [{ x: 30, y: 40, ten: "Bộ phận 1" }, { x: 60, y: 50, ten: "Bộ phận 2" }] }, explain: "", timer: 150 }),
    normalize(s) {
      const h = (s.hinh = Object.assign({}, s.hinh || {}));
      h.src = h.src || h.image || "";
      h.diem = arr(h.diem).map((d) => ({ x: Math.max(2, Math.min(98, Number(d.x) || 0)), y: Math.max(2, Math.min(98, Number(d.y) || 0)), ten: String(d.ten || ""), vaitro: String(d.vaitro || "") })).filter((d) => d.ten).slice(0, 12);
    },
    validate(s, err, warn) {
      if (!s.hinh || s.hinh.diem.length < 2) err("Cần ít nhất 2 điểm có tên trên hình.");
      if (s.hinh && !s.hinh.src && warn) warn(`“${s.title}”: chưa có ảnh.`);
      if (s.hinh && warn) s.hinh.diem.some((a, i) => s.hinh.diem.some((b, j) => j > i && Math.abs(a.x - b.x) < 5 && Math.abs(a.y - b.y) < 7 && (warn(`“${s.title}”: điểm ${i + 1} và điểm ${j + 1} quá gần nhau, hai số sẽ chồng lên nhau trên hình.`), true)));
    },
    publicPayload: (s) => ({ question: s.question || "", src: s.hinh.src, credit: s.hinh.credit || "", cap: s.hinh.title || "", diem: s.hinh.diem.map((d) => ({ x: d.x, y: d.y })), ten: tronTen(s).map((i) => s.hinh.diem[i].ten) }),
    answerPayload: (s) => { const p = tronTen(s); return { map: s.hinh.diem.map((_, i) => p.indexOf(i)), vaitro: s.hinh.diem.map((d) => d.vaitro), explain: s.explain || "" }; },
    isCorrect(s, key, v) {
      const p = tronTen(s);
      return !!v && s.hinh.diem.every((_, i) => Number((v.m || {})[i]) === p.indexOf(i));
    },
    describe(s, key, v) {
      const p = tronTen(s);
      return v && v.m ? s.hinh.diem.map((_, i) => `${i + 1}: ${v.m[i] >= 0 ? s.hinh.diem[p[v.m[i]]].ten : "–"}`).join("; ") : "";
    },
    student: {
      bai: (ctx) => ctx.item.diem.map((_, i) => `<p>${i + 1}. <b>${u.esc(ctx.item.ten[(bai(ctx).m || {})[i]] || "chưa gắn")}</b></p>`).join(""),
      input(el, ctx) {
        const it = ctx.item || {};
        const cu = (ctx.nhap || bai(ctx)).m || {};
        const m = it.diem.map((_, i) => (cu[i] >= 0 ? Number(cu[i]) : -1));
        let act = m.findIndex((x) => x < 0);
        el.innerHTML = HS.khung(ctx, { hoi: u.rich(it.question), than: `<div class="gt-w"><div class="gt-h"></div><div class="gt-p"><div class="gt-s"></div><div class="gt-t"></div></div></div>`, chi: "Chạm một số trên hình, rồi chạm tên của nó." });
        const lay = () => ({ m: Object.assign({}, m) });
        ctx.giu(() => (m.some((x) => x >= 0) ? lay() : null));
        const ve = () => {
          u.$(".gt-h", el).innerHTML = hinhGan(it, { the: "button", lop: (i) => `${act === i ? "act" : ""} ${m[i] >= 0 ? "co" : ""}` });
          L360.tiLeAnh(el);
          u.$(".gt-s", el).innerHTML = it.diem.map((_, i) => `<button class="gt-k ${act === i ? "act" : ""} ${m[i] >= 0 ? "co" : ""}" data-i="${i}"><i>${i + 1}</i><span>${m[i] >= 0 ? u.rich(it.ten[m[i]]) : "…"}</span></button>`).join("");
          u.$(".gt-t", el).innerHTML = it.ten.map((t, j) => [t, j]).filter(([, j]) => !m.includes(j)).map(([t, j]) => `<button class="dd-chip" data-j="${j}">${u.rich(t)}</button>`).join("") || `<p class="hq-p">Đã gắn hết. Kiểm tra lại rồi gửi.</p>`;
          u.$$("[data-i]", el).forEach((b) => (b.onclick = () => ((act = Number(b.dataset.i)), (m[act] = -1), ve())));
          u.$$("[data-j]", el).forEach((b) => (b.onclick = () => { if (act < 0) return; m[act] = Number(b.dataset.j); act = m.findIndex((x) => x < 0); ve(); }));
          u.$("[data-send]", el).disabled = m.some((x) => x < 0);
        };
        u.$("[data-send]", el).onclick = () => ctx.submit(lay());
        ve();
      },
      result(el, ctx) {
        const it = ctx.item || {};
        const a = ctx.answer;
        const m = bai(ctx).m || {};
        const n = a ? it.diem.filter((_, i) => Number(m[i]) === a.map[i]).length : 0;
        el.innerHTML = `<div class="hq hq-kq">${a && ctx.sub ? HS.dai(n === it.diem.length ? "dung" : n ? "phan" : "sai", `Em gắn đúng ${n}/${it.diem.length} tên`, "") : nhan(ctx)}<div class="gt-w"><div class="gt-h">${hinhGan(it, { lop: (i) => (a ? (ctx.sub && Number(m[i]) !== a.map[i] ? "sai" : "dung") : m[i] >= 0 ? "co" : "") })}</div><div class="gt-s">${it.diem.map((_, i) => {
          const sai = a && ctx.sub && Number(m[i]) !== a.map[i];
          return `<div class="gt-k ${a ? (sai ? "sai" : "dung") : ""}"><i>${i + 1}</i><span>${u.rich(it.ten[a ? a.map[i] : m[i]] || "–")}${sai && it.ten[m[i]] ? `<small>Em chọn: ${u.rich(it.ten[m[i]])}</small>` : ""}</span></div>`;
        }).join("")}</div></div>${a && a.explain ? HS.giai("Ghi nhớ.", ui.md(a.explain)) : ""}</div>`;
      }
    },
    screen(el, ctx) {
      const it = ctx.item;
      if (!it) return void (el.innerHTML = Man.mo(ctx, [ctx.full ? `${ctx.full.hinh.diem.length} tên cần gắn` : ""]));
      const a = ctx.answer;
      const l = u.vals(ctx.subs).map((x) => (x.v || {}).m).filter(Boolean);
      const dung = a ? it.diem.map((_, i) => l.filter((m) => Number(m[i]) === a.map[i]).length) : [];
      const kem = a && l.length ? dung.map((n, i) => [n, i]).sort((x, y) => x[0] - y[0])[0] : null;
      el.innerHTML = `${Man.cau(u.rich(it.question), "nho")}<div class="gtm">${hinhGan(it, { lop: () => (a ? "co" : "") }, "to")}<div class="mk-ph">${a ? `<div class="gtm-l">${it.diem.map((_, i) => `<p><i>${i + 1}</i><span>${u.rich(it.ten[a.map[i]])}${arr(a.vaitro)[i] ? `<small>${u.rich(arr(a.vaitro)[i])}</small>` : ""}</span><b>${dung[i]}/${l.length}</b></p>`).join("")}</div>${kem && kem[0] < l.length ? Man.goi(`Điểm ${kem[1] + 1} nhiều bạn nhầm nhất.`, "Dựa vào đâu để nhận ra?") : ""}` : `<div class="gtm-t">${it.ten.map((t) => `<span>${u.rich(t)}</span>`).join("")}</div>`}</div></div>${it.credit ? `<p class="nguon">Nguồn ảnh: ${u.esc(it.credit)}</p>` : ""}`;
    },
    host(el, ctx) {
      const s = ctx.step, p = tronTen(s), l = u.vals(ctx.subs).map((x) => (x.v || {}).m).filter(Boolean);
      el.innerHTML = ui.bars(s.hinh.diem.map((d, i) => ({ label: `${i + 1}. ${u.rich(d.ten)}`, value: l.filter((m) => Number(m[i]) === p.indexOf(i)).length, correct: true })), { total: l.length || 1 });
    }
  });

  /* ---------------- Cân bằng phương trình ---------------- */
  // Đếm nguyên tử trong công thức, kể cả ngoặc: Ca(OH)2 → {Ca:1, O:2, H:2}
  function nguyenTu(ct) {
    const s = String(ct || "").replace(/[₀-₉]/g, (c) => "₀₁₂₃₄₅₆₇₈₉".indexOf(c)).replace(/[\s_{}$\\]|\((?:r|l|k|aq|dd)\)|↑|↓/g, "").replace(/\^\d*[+\-−]+/g, "");
    let i = 0;
    const so1 = () => { const m = /^\d+/.exec(s.slice(i)); if (!m) return 1; i += m[0].length; return Number(m[0]); };
    const nhom = () => {
      const o = {};
      const cong = (x, k) => Object.keys(x).forEach((e) => (o[e] = (o[e] || 0) + x[e] * k));
      while (i < s.length && !")]".includes(s[i])) {
        if ("([".includes(s[i])) { i++; const x = nhom(); i++; cong(x, so1()); }
        else if ("·.*".includes(s[i])) { i++; const k = so1(); cong(nhom(), k); }
        else { const m = /^[A-Z][a-z]?/.exec(s.slice(i)); if (!m) { i++; continue; } i += m[0].length; cong({ [m[0]]: 1 }, so1()); }
      }
      return o;
    };
    return nhom();
  }
  const ctHoa = (t) => u.esc(String(t).replace(/[₀-₉]/g, (c) => "₀₁₂₃₄₅₆₇₈₉".indexOf(c))).replace(/([A-Za-z)\]])(\d+)/g, "$1<sub>$2</sub>");
  const tongNT = (chat, hs) => { const o = {}; chat.forEach((c, i) => { const n = nguyenTu(c); Object.keys(n).forEach((e) => (o[e] = (o[e] || 0) + n[e] * (hs[i] || 0))); }); return o; };
  const ucln = (a, b) => (b ? ucln(b, a % b) : a);
  const canChua = (ve, m) => { const n = ve[0].length, t = tongNT(ve[0], m.slice(0, n)), p = tongNT(ve[1], m.slice(n)); const k = [...new Set(Object.keys(t).concat(Object.keys(p)))]; return { nt: k, t, p, can: m.every((x) => x > 0) && k.every((e) => t[e] === p[e]), gon: m.reduce((a, b) => ucln(a, b), m[0] || 1) === 1 }; };
  const phuongTrinh = (ve, m, o = {}) => { let j = 0; return ve.map((v) => v.map((c) => { const i = j++; return `<span class="pt-c">${o.nut ? o.nut(i, m[i]) : m[i] === 1 && o.gon ? "" : `<b>${m[i] == null ? "?" : m[i]}</b>`}<em>${ctHoa(c)}</em></span>`; }).join(`<i>+</i>`)).join(`<i class="pt-m">→</i>`); };
  L360.registerType({
    type: "canbang",
    label: "Cân bằng phương trình",
    icon: "⚖",
    desc: "Học sinh chỉnh hệ số từng chất và thấy ngay số nguyên tử hai vế; màn chiếu gom các bộ hệ số cả lớp đưa ra và chỉ chỗ chưa bảo toàn.",
    fields: [F("question", "Yêu cầu", "textarea"), F("ve", "Hai vế", "json", '[["N2","H2"],["NH3"]]'), F("heso", "Hệ số đúng", "json", "[[1,3],[2]]"), F("explain", "Giải thích", "textarea"), GIO],
    template: () => ({ type: "canbang", phase: "luyen-tap", title: "Cân bằng phương trình", minutes: 4, question: "Đặt hệ số để số nguyên tử mỗi nguyên tố ở hai vế bằng nhau.", ve: [["N2", "H2"], ["NH3"]], heso: [[1, 3], [2]], explain: "", timer: 120 }),
    normalize(s) {
      s.ve = arr(s.ve).map((v) => arr(v).map(String)).slice(0, 2);
      s.heso = arr(s.heso).map((v) => arr(v).map((x) => Math.max(1, Number(x) || 1)));
    },
    validate(s, err) {
      if (!s.ve || s.ve.length < 2 || !s.ve[0].length || !s.ve[1].length) return err("Phương trình cần đủ hai vế.");
      const m = s.heso.flat();
      if (m.length !== s.ve.flat().length || !canChua(s.ve, m).can) err("Hệ số đáp án chưa cân bằng.");
    },
    publicPayload: (s) => ({ question: s.question || "", ve: s.ve }),
    answerPayload: (s) => ({ heso: s.heso.flat(), explain: s.explain || "" }),
    isCorrect: (s, key, v) => { const m = arr(v && v.m).map(Number); return m.length === s.ve.flat().length && canChua(s.ve, m).can && canChua(s.ve, m).gon; },
    describe: (s, key, v) => (v && v.m ? arr(v.m).join(" : ") : ""),
    student: {
      bai: (ctx) => `<div class="pt">${phuongTrinh(ctx.item.ve, arr(bai(ctx).m).map(Number), { gon: true })}</div>`,
      input(el, ctx) {
        const it = ctx.item || {};
        const n = it.ve.flat().length;
        const cu = arr((ctx.nhap || bai(ctx)).m).map(Number);
        const m = Array.from({ length: n }, (_, i) => cu[i] || 1);
        let doi = !!cu.length;
        el.innerHTML = HS.khung(ctx, { hoi: u.rich(it.question), than: `<div class="pt lon"></div><div class="pt-n"></div>`, chi: "Bấm + hoặc − để đổi hệ số. Nhìn bảng nguyên tử bên dưới để kiểm tra." });
        ctx.giu(() => (doi ? { m: Object.assign({}, m) } : null));
        const ve = () => {
          const k = canChua(it.ve, m);
          u.$(".pt", el).innerHTML = phuongTrinh(it.ve, m, { nut: (i, x) => `<span class="pt-h"><button data-i="${i}" data-d="1" aria-label="Tăng">+</button><b>${x}</b><button data-i="${i}" data-d="-1" ${x < 2 ? "disabled" : ""} aria-label="Giảm">−</button></span>` });
          u.$(".pt-n", el).innerHTML = k.nt.map((e) => `<span class="${k.t[e] === k.p[e] ? "bang" : ""}"><b>${u.esc(e)}</b>${k.t[e] || 0} ${k.t[e] === k.p[e] ? "=" : "≠"} ${k.p[e] || 0}</span>`).join("") + (k.can && !k.gon ? `<p class="hq-p">Đã cân bằng, em rút gọn hệ số về số nhỏ nhất nhé.</p>` : "");
          u.$$("[data-d]", el).forEach((b) => (b.onclick = () => ((m[b.dataset.i] = Math.max(1, Math.min(30, m[b.dataset.i] + Number(b.dataset.d)))), (doi = true), ve())));
          u.$("[data-send]", el).disabled = !doi;
        };
        u.$("[data-send]", el).onclick = () => ctx.submit({ m: Object.assign({}, m) });
        ve();
      },
      result(el, ctx) {
        const it = ctx.item || {};
        const a = ctx.answer;
        const m = arr(bai(ctx).m).map(Number);
        const k = m.length ? canChua(it.ve, m) : null;
        el.innerHTML = `<div class="hq hq-kq">${!a ? nhan(ctx) : !k ? HS.dai("cho", "Em chưa trả lời", "") : k.can && k.gon ? HS.dai("dung", "Cân bằng rồi!", "") : k.can ? HS.dai("phan", "Đúng, còn rút gọn được", "") : HS.dai("sai", "Chưa cân bằng", `Chưa bằng nhau: ${k.nt.filter((e) => k.t[e] !== k.p[e]).join(", ")}`)}${a ? `<div class="pt lon">${phuongTrinh(it.ve, arr(a.heso), { gon: true })}</div>` : ""}${m.length ? `<div class="hx-b"><small>Em đặt</small><div class="pt">${phuongTrinh(it.ve, m, { gon: true })}</div></div>` : ""}${a && a.explain ? HS.giai("Cách làm.", ui.md(a.explain)) : ""}</div>`;
      }
    },
    screen(el, ctx) {
      const it = ctx.item;
      if (!it) return void (el.innerHTML = Man.mo(ctx, ["Chỉnh hệ số, nhìn số nguyên tử hai vế"]));
      const a = ctx.answer;
      const l = u.vals(ctx.subs).map((x) => arr((x.v || {}).m).map(Number)).filter((m) => m.length === it.ve.flat().length);
      const g = {};
      l.forEach((m) => { const k = m.join(" : "); g[k] = g[k] || { m, n: 0 }; g[k].n++; });
      const ds = Object.values(g).sort((x, y) => y.n - x.n).slice(0, 4);
      const pt = `<div class="ptm">${phuongTrinh(it.ve, a ? arr(a.heso) : Array(it.ve.flat().length).fill(null), { gon: !!a })}</div>`;
      if (!a && ctx.mode !== "live") return void (el.innerHTML = Man.cau(u.rich(it.question)) + pt);
      const dung = l.filter((m) => canChua(it.ve, m).can && canChua(it.ve, m).gon).length;
      const sai = ds.find((x) => !canChua(it.ve, x.m).can);
      const le = sai && (() => { const k = canChua(it.ve, sai.m); return k.nt.find((e) => k.t[e] !== k.p[e]); })();
      el.innerHTML = `${pt}${Man.hai(`${a && !ctx.khongDiem ? Man.tong(dung, l.length, "bạn cân bằng đúng") : ""}${Man.hang(ds.map((x) => ({ t: x.m.join(" : "), n: x.n, dung: !!a && canChua(it.ve, x.m).can && canChua(it.ve, x.m).gon })), l.length, { diem: !!a })}`, `${a && a.explain ? Man.giai("Cách làm.", ui.md(a.explain)) : ""}${a && sai ? Man.goi(`${sai.n} bạn đặt ${sai.m.join(" : ")}.`, `Nguyên tố ${u.esc(le || "")} ở hai vế đã bằng nhau chưa?`) : ""}`)}`;
    },
    host(el, ctx) {
      const s = ctx.step;
      const l = u.entries(ctx.subs);
      el.innerHTML = `<p class="small">Hệ số đúng: <b>${s.heso.flat().join(" : ")}</b></p>${l.map(([c, x]) => `<p class="small"><b>${u.esc(ctx.nameOf(c))}</b>: ${u.esc(L360.types.canbang.describe(s, "", x.v))} ${L360.types.canbang.isCorrect(s, "", x.v) ? `<span class="pill ok">Đúng</span>` : ""}</p>`).join("")}`;
    }
  });

  /* ---------------- Gõ nhịp ---------------- */
  const PHACH = { tr: 4, t: 2, d: 1, m: 0.5, k: 0.25, l: 1, lt: 2, lm: 0.5, lk: 0.25 };
  // Tiết tấu → danh sách tiếng: [{b: phách bắt đầu, d: độ dài, lang: nghỉ}]
  function tieng(mau) {
    const out = [];
    let b = 0;
    arr(mau && mau.o).forEach((o, i) => arr(o).forEach((t) => {
      const cham = /\.$/.test(t);
      const k = String(t).replace(".", "");
      const l = PHACH[k] != null ? [k] : /^(m+|k+)$/.test(k) ? k.split("") : ["d"];
      l.forEach((x, j) => { const d = PHACH[x] * (cham && j === 0 ? 1.5 : 1); out.push({ b, d, lang: x[0] === "l", o: i, noi: l.length > 1, j, n: l.length }); b += d; });
    }));
    return { l: out, tong: b };
  }
  const soPhach = (mau) => Math.max(1, parseInt(String((mau && mau.nhip) || "2/4"), 10) || 2);
  function veNhip(mau, nay = -1) {
    const { l, tong } = tieng(mau);
    const W = 1200, X = (b) => 90 + (b / (tong || 1)) * (W - 130);
    const loi = arr(mau && mau.loi);
    let s = `<path d="M20 90H${W - 20}" class="dg"/><text x="42" y="84" text-anchor="middle" class="nh">${soPhach(mau)}</text><text x="42" y="124" text-anchor="middle" class="nh">4</text>`;
    let ti1 = 0;
    l.forEach((t, i) => {
      const x = X(t.b) + 14;
      const c = i === nay ? "nay" : "";
      if (i && l[i - 1].o !== t.o) s += `<path d="M${X(t.b) - 12} 40V126" class="vn"/>`;
      if (t.lang) s += `<path d="M${x - 6} 66l12 14l-10 12l12 16" class="lg ${c}"/>`;
      else {
        s += `<ellipse cx="${x}" cy="102" rx="13" ry="10" transform="rotate(-18 ${x} 102)" class="${t.d >= 2 ? "rong" : "dac"} ${c}"/><path d="M${x + 12} 98V38" class="du ${c}"/>`;
        if (t.d === 1.5 || t.d === 3) s += `<circle cx="${x + 26}" cy="100" r="4" class="dac"/>`;
        if (t.noi && t.j < t.n - 1) { const x2 = X(l[i + 1].b) + 26; s += `<path d="M${x + 11} 38H${x2 + 1}" class="ga ${c}"/>${t.d <= 0.25 ? `<path d="M${x + 11} 52H${x2 + 1}" class="ga ${c}"/>` : ""}`; }
        else if (!t.noi && t.d < 1) s += `<path d="M${x + 12} 38q16 12 8 32" class="du ${c}"/>`;
        if (loi[ti1]) s += `<text x="${x}" y="160" text-anchor="middle" class="lo">${u.esc(loi[ti1])}</text>`;
        ti1++;
      }
    });
    return `<svg class="nhp" viewBox="0 0 ${W} ${loi.length ? 176 : 140}" role="img" aria-label="Mẫu tiết tấu">${s}<path d="M${W - 26} 40V126" class="vn"/></svg>`;
  }
  // So các lần gõ với mẫu: mỗi tiếng khớp nếu gõ trong khoảng cho phép
  function soNhip(mau, bpm, go) {
    const gi = 60000 / bpm;
    const l = tieng(mau).l.filter((t) => !t.lang).map((t) => t.b * gi);
    const cho = Math.max(90, gi * 0.22);
    const dung = [];
    const con = go.slice();
    l.forEach((t) => { let k = -1; con.forEach((g, i) => { if (g != null && Math.abs(g - t) <= cho && (k < 0 || Math.abs(g - t) < Math.abs(con[k] - t))) k = i; }); if (k >= 0) dung.push(Math.abs(con[k] - t)), (con[k] = null); });
    return { khop: dung.length, tong: l.length, thua: con.filter((x) => x != null).length, lech: dung.length ? Math.round(u.avg(dung)) : 0 };
  }
  const dat = (v) => { const x = v || {}; return x.l ? Math.max(0, Math.round(((x.s || 0) - (x.e || 0) * 0.5) / x.l * 100)) : 0; };
  L360.registerType({
    type: "gonhip",
    label: "Gõ nhịp",
    icon: "♩",
    desc: "Học sinh nhìn mẫu tiết tấu, nghe đếm nhịp rồi gõ theo trên máy; ứng dụng so từng tiếng với mẫu và cho luyện lại nhiều lần trước khi gửi lần tốt nhất.",
    fields: [F("question", "Yêu cầu", "textarea"), F("mau", "Mẫu tiết tấu", "json", '{"nhip":"2/4","o":[["d","d"],["mm","d"],["t"]],"loi":[]}'), F("tocdo", "Tốc độ (phách mỗi phút)", "number"), GIO],
    template: () => ({ type: "gonhip", phase: "luyen-tap", title: "Gõ theo tiết tấu", minutes: 5, question: "Nghe đếm một ô nhịp rồi gõ theo mẫu.", mau: { kind: "tiettau", nhip: "2/4", o: [["d", "d"], ["mm", "d"], ["d", "mm"], ["t"]] }, tocdo: 72, timer: 180 }),
    normalize(s) {
      s.mau = s.mau && typeof s.mau === "object" ? s.mau : { nhip: "2/4", o: [["d", "d"]] };
      s.tocdo = Math.max(40, Math.min(160, Number(s.tocdo) || 72));
    },
    validate(s, err) {
      if (!tieng(s.mau).l.length) err("Chưa có mẫu tiết tấu.");
    },
    publicPayload: (s) => ({ question: s.question || "", mau: { nhip: s.mau.nhip || "2/4", o: s.mau.o, loi: s.mau.loi || [] }, tocdo: s.tocdo }),
    isCorrect: (s, key, v) => dat(v) >= 80,
    describe: (s, key, v) => (v ? `Khớp ${v.s || 0}/${v.l || 0} tiếng (${dat(v)}%), ${v.g || 1} lần luyện` : ""),
    student: {
      bai: (ctx) => `Lần tốt nhất: <b>${dat(bai(ctx))}%</b>, khớp ${Number(bai(ctx).s) || 0}/${Number(bai(ctx).l) || 0} tiếng.`,
      input(el, ctx) {
        const it = ctx.item || {};
        const bpm = it.tocdo || 72, gi = 60000 / bpm, np = soPhach(it.mau), M = tieng(it.mau);
        let tot = ctx.nhap || null, lan = (tot && tot.g) || 0, chay = null, go = [];
        el.innerHTML = HS.khung(ctx, { hoi: u.rich(it.question), than: `<div class="gn-m">${veNhip(it.mau)}</div><button class="gn-go" type="button"><b>Bấm để bắt đầu</b><small>Máy đếm một ô nhịp, sau đó em gõ theo mẫu</small></button><p class="hq-p center" data-kq></p>`, nut: "Gửi lần tốt nhất", tat: !tot, chi: "Luyện bao nhiêu lần cũng được. Máy giữ lần tốt nhất." });
        const nut = u.$(".gn-go", el), kq = u.$("[data-kq]", el), gui = u.$("[data-send]", el);
        ctx.giu(() => tot);
        const xong = () => {
          clearInterval(chay.h);
          const r = soNhip(it.mau, bpm, go);
          chay = null;
          lan++;
          const v = { s: r.khop, l: r.tong, e: r.thua, d: r.lech, g: lan };
          if (!tot || dat(v) >= dat(tot)) tot = v;
          else tot = Object.assign({}, tot, { g: lan });
          nut.classList.remove("chay");
          nut.innerHTML = `<b>Gõ lại</b><small>Lần vừa rồi khớp ${r.khop}/${r.tong} tiếng</small>`;
          kq.textContent = `Tốt nhất: ${dat(tot)}% sau ${lan} lần luyện.`;
          u.$(".gn-m", el).innerHTML = veNhip(it.mau);
          gui.disabled = false;
        };
        const batDau = () => {
          go = [];
          const t0 = performance.now() + np * gi;
          let p = -1, n = -1;
          nut.classList.add("chay");
          chay = { t0 };
          chay.h = setInterval(() => {
            if (!document.contains(nut)) return clearInterval(chay && chay.h);
            const t = performance.now() - t0, ph = Math.floor(t / gi);
            if (ph !== p && t < M.tong * gi) {
              p = ph;
              if (L360.sound) ((ph % np) + np) % np === 0 ? L360.sound.tickHi() : L360.sound.tick();
              nut.innerHTML = ph < 0 ? `<b class="dem">${np + ph + 1}</b><small>Chuẩn bị</small>` : `<b>Gõ!</b><small>Phách ${(ph % np) + 1}</small>`;
            }
            const i = M.l.findIndex((x) => t >= x.b * gi - 30 && t < (x.b + x.d) * gi - 30);
            if (i !== n && t >= -30) (n = i), (u.$(".gn-m", el).innerHTML = veNhip(it.mau, i));
            if (t > M.tong * gi + 250) xong();
          }, 16);
        };
        const cham = (e) => {
          e.preventDefault();
          if (!chay) return batDau();
          const t = performance.now() - chay.t0;
          if (t > -gi * 0.4) go.push(t), nut.animate && nut.animate([{ transform: "scale(.97)" }, { transform: "scale(1)" }], 90);
        };
        nut.onpointerdown = cham;
        nut.onkeydown = (e) => (e.key === " " || e.key === "Enter") && !e.repeat && cham(e);
        gui.onclick = () => tot && ctx.submit(tot);
      },
      result(el, ctx) {
        const v = bai(ctx);
        el.innerHTML = `<div class="hq hq-kq">${ctx.sub ? HS.dai(dat(v) >= 80 ? "dung" : "cho", `Em gõ khớp ${dat(v)}%`, `${Number(v.s) || 0}/${Number(v.l) || 0} tiếng đúng nhịp`) : HS.dai("cho", "Em chưa gửi lần gõ nào", "")}<div class="gn-m">${veNhip((ctx.item || {}).mau)}</div></div>`;
      }
    },
    screen(el, ctx) {
      const it = ctx.item || (ctx.full && L360.types.gonhip.publicPayload(ctx.full));
      if (!it) return void (el.innerHTML = Man.mo(ctx, []));
      const l = u.vals(ctx.subs).map((x) => x.v).filter(Boolean);
      const hien = ctx.state.phase !== "observe" && (ctx.mode === "live" || ctx.state.phase !== "open");
      const muc = [[80, "Khớp từ 80% số tiếng"], [50, "Khớp từ 50 đến 79%"], [0, "Khớp dưới 50%"]];
      el.innerHTML = `${Man.cau(u.rich(it.question), hien ? "nho" : "")}<div class="gn-s">${veNhip(it.mau)}</div>${hien ? Man.hang(muc.map(([m, t], i) => ({ t, n: l.filter((v) => dat(v) >= m && (i === 0 || dat(v) < muc[i - 1][0])).length })), l.length, { diem: false }) : `<p class="mc-ghi">Nhịp ${u.esc(it.mau.nhip)}, ${it.tocdo} phách mỗi phút</p>`}`;
    },
    host(el, ctx) {
      el.innerHTML = u.entries(ctx.subs).map(([c, x]) => `<p class="small"><b>${u.esc(ctx.nameOf(c))}</b>: ${u.esc(L360.types.gonhip.describe(ctx.step, "", x.v))}</p>`).join("") || `<p class="muted small">Chưa có em nào gửi.</p>`;
    }
  });
  L360.GoNhip = { tieng, soNhip };
  L360.CanBang = { nguyenTu, canChua };
})();
