/* Khối nội dung đặc thù từng môn: công thức, lời giải từng bước, biểu đồ, thí nghiệm, ngữ liệu đọc, hội thoại, từ vựng, mã lệnh.
   Dùng chung cho màn chiếu, máy học sinh, phiếu in; bản PowerPoint vẽ trong js/core/pptx.js. */
(function () {
  const L360 = window.L360;
  const u = L360.u;
  const B = L360.blocks;
  const esc = u.esc;
  const rich = (s) => u.rich(String(s == null ? "" : s));
  const arr = (x) => (Array.isArray(x) ? x : x ? [x] : []);
  const str = (x) => (x == null ? "" : typeof x === "object" ? x.text || x.label || x.nd || "" : String(x));
  const head = (b, def, icon) => (b.title || def ? `<div class="blk-h">${icon ? L360.icon(icon) : ""}<span>${rich(b.title || def)}</span></div>` : "");
  const tex = (t) => String(t || "").replace(/^\$+|\$+$/g, "");
  const num = (v) => {
    const n = typeof v === "number" ? v : parseFloat(String(v).replace(/\s/g, "").replace(/\.(?=\d{3}(\D|$))/g, "").replace(",", "."));
    return isFinite(n) ? n : 0;
  };
  const vn = (n) => (Math.abs(n) >= 1000 ? n.toLocaleString("vi-VN") : String(Math.round(n * 100) / 100).replace(".", ","));

  B.CHART = (b) => {
    const type = ["bar", "line", "pie"].includes(b.type) ? b.type : /tròn|pie/i.test(b.type || "") ? "pie" : /đường|line/i.test(b.type || "") ? "line" : "bar";
    const labels = arr(b.labels).map(str);
    let series = arr(b.series).filter((s) => s && typeof s === "object").map((s) => ({ name: str(s.name), values: labels.map((_, i) => num(arr(s.values)[i])) }));
    if (!series.length && arr(b.values).length) series = [{ name: str(b.title), values: labels.map((_, i) => num(b.values[i])) }];
    if (type === "pie") series = series.slice(0, 1);
    return { type, labels, series, unit: str(b.unit), title: str(b.title), source: str(b.source) };
  };
  const CC = ["var(--accent)", "#E8930C", "#1E8E5A", "#D2453B", "#0C9A9A", "#8A5A2B"];
  function chartSvg(c) {
    const W = 720, H = 360, L = 58, Rr = 16, T = 16, Bm = 44;
    if (!c.labels.length || !c.series.length) return "";
    if (c.type === "pie") {
      const v = c.series[0].values;
      const sum = v.reduce((a, x) => a + Math.max(0, x), 0) || 1;
      let a0 = -Math.PI / 2;
      const seg = v.map((x, i) => {
        const a1 = a0 + (Math.max(0, x) / sum) * 2 * Math.PI;
        const big = a1 - a0 > Math.PI ? 1 : 0;
        const p = (a, r) => `${(180 + r * Math.cos(a)).toFixed(1)} ${(180 + r * Math.sin(a)).toFixed(1)}`;
        const mid = (a0 + a1) / 2;
        const full = a1 - a0 > 6.28;
        const s = `<path d="${full ? "M180 20 A160 160 0 1 1 179.9 20 Z" : `M180 180 L${p(a0, 160)} A160 160 0 ${big} 1 ${p(a1, 160)} Z`}" fill="${CC[i % 6]}" stroke="#fff" stroke-width="3"/>${x / sum > 0.05 ? `<text x="${(180 + 100 * Math.cos(mid)).toFixed(0)}" y="${(187 + 100 * Math.sin(mid)).toFixed(0)}" fill="#fff" text-anchor="middle" font-size="20" font-weight="800">${vn((x / sum) * 100)}%</text>` : ""}`;
        a0 = a1;
        return s;
      });
      return `<svg viewBox="0 0 ${W} ${H}" class="ch-svg">${seg.join("")}${c.labels.map((l, i) => `<rect x="390" y="${40 + i * 40}" width="22" height="22" rx="6" fill="${CC[i % 6]}"/><text x="424" y="${58 + i * 40}" font-size="20">${esc(l)}</text>`).join("")}</svg>`;
    }
    const all = c.series.flatMap((s) => s.values);
    const mx = Math.max(0, ...all), mn = Math.min(0, ...all);
    const st = (() => {
      const raw = (mx - mn || 1) / 4;
      const p = Math.pow(10, Math.floor(Math.log10(raw)));
      return [1, 2, 2.5, 5, 10].map((k) => k * p).find((k) => k >= raw) || raw;
    })();
    const top = Math.ceil(mx / st) * st || st, bot = Math.floor(mn / st) * st;
    const Y = (v) => T + ((top - v) / (top - bot || 1)) * (H - T - Bm);
    const n = c.labels.length;
    const cw = (W - L - Rr) / n;
    let g = "";
    for (let v = bot; v <= top + st / 9; v += st) g += `<line x1="${L}" x2="${W - Rr}" y1="${Y(v)}" y2="${Y(v)}" stroke="var(--line)"/><text x="${L - 8}" y="${Y(v) + 5}" text-anchor="end" font-size="15" fill="var(--muted)">${vn(v)}</text>`;
    const lab = c.labels.map((l, i) => `<text x="${L + cw * (i + 0.5)}" y="${H - 16}" text-anchor="middle" font-size="${n > 8 ? 13 : 16}">${esc(l)}</text>`).join("");
    const m = c.series.length;
    const body =
      c.type === "line"
        ? c.series.map((s, k) => `<polyline fill="none" stroke="${CC[k % 6]}" stroke-width="4" stroke-linejoin="round" points="${s.values.map((v, i) => `${L + cw * (i + 0.5)},${Y(v).toFixed(1)}`).join(" ")}"/>${s.values.map((v, i) => `<circle cx="${L + cw * (i + 0.5)}" cy="${Y(v)}" r="6" fill="${CC[k % 6]}" stroke="#fff" stroke-width="2"/>${m < 3 && n < 9 ? `<text x="${L + cw * (i + 0.5)}" y="${Y(v) - 12}" text-anchor="middle" font-size="15" font-weight="700">${vn(v)}</text>` : ""}`).join("")}`).join("")
        : c.series.map((s, k) => s.values.map((v, i) => { const bw = (cw * 0.7) / m; const x = L + cw * (i + 0.15) + k * bw; const y = Math.min(Y(0), Y(v)); return `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${(bw - 3).toFixed(1)}" height="${Math.max(1, Math.abs(Y(v) - Y(0))).toFixed(1)}" rx="5" fill="${CC[k % 6]}"/>${m < 3 && n < 9 ? `<text x="${(x + bw / 2).toFixed(1)}" y="${(y - 6).toFixed(1)}" text-anchor="middle" font-size="15" font-weight="700">${vn(v)}</text>` : ""}`; }).join("")).join("");
    return `<svg viewBox="0 0 ${W} ${H}" class="ch-svg">${g}${body}${lab}</svg>${m > 1 ? `<div class="ch-leg">${c.series.map((s, k) => `<span><i style="background:${CC[k % 6]}"></i>${esc(s.name)}</span>`).join("")}</div>` : ""}`;
  }
  // Một dòng công thức có thể gõ kèm hoặc không kèm dấu $.
  const fx = (t) => (L360.Math ? L360.Math.mathml(tex(t), true) : esc(t));

  const R = {
    formula: (b) =>
      `${head(b, "", "star")}<div class="km-fx">${arr(b.tex || b.text).map((t) => `<div class="km-tex">${fx(t)}</div>`).join("")}${
        arr(b.items).length ? `<div class="km-kh">${arr(b.items).map((x) => `<span><b>${rich(x.k || x.term || x.label || "")}</b>${rich(x.v || x.def || x.desc || str(x))}</span>`).join("")}</div>` : ""
      }${b.note ? `<div class="km-note">${rich(b.note)}</div>` : ""}</div>`,
    steps: (b) =>
      `${head(b, "", "")}${b.de ? `<div class="km-de"><b>Đề bài.</b> ${rich(b.de)}</div>` : ""}<ol class="km-st">${arr(b.items).map((x, i) => `<li style="--i:${i}"><i>${i + 1}</i><div>${rich(str(x))}</div></li>`).join("")}</ol>${b.kq ? `<div class="km-kq"><b>Kết luận:</b> ${rich(b.kq)}</div>` : ""}`,
    chart: (b) => {
      const c = B.CHART(b);
      return `${head(b)}<div class="km-ch">${c.unit ? `<div class="tiny muted">Đơn vị: ${esc(c.unit)}</div>` : ""}${chartSvg(c)}${c.source ? `<div class="q-src">Nguồn: ${esc(c.source)}</div>` : ""}</div>`;
    },
    code: (b) => `${head(b, b.lang || "Chương trình")}<pre class="km-code"><code>${String(b.text || "").replace(/\r/g, "").split("\n").map((l) => `<span>${esc(l) || " "}</span>`).join("")}</code></pre>${b.out ? `<div class="km-out"><b>Kết quả:</b><pre>${esc(b.out)}</pre></div>` : ""}`,
    dialogue: (b) => {
      const who = [...new Set(arr(b.lines).map((l) => str(l.who)))];
      return `${head(b)}<div class="km-dl">${arr(b.lines).map((l) => `<div class="${who.indexOf(str(l.who)) % 2 ? "r" : ""}"><b>${esc(str(l.who))}</b><span>${rich(l.text || "")}</span></div>`).join("")}</div>`;
    },
    passage: (b) => `<div class="km-pa">${head(b, "Ngữ liệu", "book")}<div class="km-pt">${String(b.text || "").split(/\n+/).map((p) => `<p>${rich(p)}</p>`).join("")}</div>${b.source ? `<div class="q-src">${rich(b.source)}</div>` : ""}</div>`,
    experiment: (b) =>
      `${head(b, "Thí nghiệm", "tuLieu")}<div class="km-tn">${arr(b.tools).length ? `<div class="tn-d"><b>Dụng cụ, hoá chất</b><div>${arr(b.tools).map((x) => `<span>${rich(str(x))}</span>`).join("")}</div></div>` : ""}<div class="tn-s"><b>Các bước tiến hành</b><ol>${arr(b.steps).map((x) => `<li>${rich(str(x))}</li>`).join("")}</ol></div>${
        b.observe ? `<div class="tn-o"><b>Quan sát, trả lời</b><p>${rich(b.observe)}</p></div>` : ""
      }${b.safety ? `<div class="tn-a"><b>An toàn</b><p>${rich(b.safety)}</p></div>` : ""}</div>`,
    vocab: (b) =>
      `${head(b, "Từ vựng", "book")}<div class="km-vo">${arr(b.items).map((x) => `<div><b>${rich(x.word || x.term || "")}</b>${x.ipa ? `<em>${esc(x.ipa)}</em>` : ""}${x.pos ? `<i>${esc(x.pos)}</i>` : ""}<span>${rich(x.mean || x.def || "")}</span>${x.ex ? `<small>${rich(x.ex)}</small>` : ""}</div>`).join("")}</div>`
  };
  const PL = {
    formula: (b) => arr(b.tex || b.text).map((t) => `$${tex(t)}$`).join("; ") + (b.note ? ` – ${b.note}` : ""),
    steps: (b) => (b.de ? `Đề bài: ${b.de}\n` : "") + arr(b.items).map((x, i) => `${i + 1}. ${str(x)}`).join("\n") + (b.kq ? `\nKết luận: ${b.kq}` : ""),
    chart: (b) => {
      const c = B.CHART(b);
      return `Biểu đồ: ${c.title}${c.unit ? ` (${c.unit})` : ""}\n` + c.series.map((s) => `${s.name ? s.name + ": " : ""}${c.labels.map((l, i) => `${l} ${vn(s.values[i])}`).join("; ")}`).join("\n");
    },
    code: (b) => b.text || "",
    dialogue: (b) => arr(b.lines).map((l) => `${str(l.who)}: ${l.text || ""}`).join("\n"),
    passage: (b) => (b.text || "") + (b.source ? `\n(${b.source})` : ""),
    experiment: (b) => [arr(b.tools).length ? "Dụng cụ, hoá chất: " + arr(b.tools).map(str).join("; ") : "", ...arr(b.steps).map((x, i) => `Bước ${i + 1}: ${str(x)}`), b.observe ? "Quan sát: " + b.observe : "", b.safety ? "An toàn: " + b.safety : ""].filter(Boolean).join("\n"),
    vocab: (b) => arr(b.items).map((x) => `${x.word || x.term || ""}${x.ipa ? " " + x.ipa : ""}${x.pos ? ` (${x.pos})` : ""}: ${x.mean || x.def || ""}`).join("\n")
  };
  /* ==================== Khối dựng từ dữ liệu (khuôn chung với PowerPoint, Word: js/core/khoihinh.js) ==================== */
  const KHh = () => L360.KhoiHinh;
  const HINH = ["hinhve", "dothi", "luocdo", "hatvimo", "mach", "luudo", "cochet", "sodolai", "latcat", "tiettau", "khuongnhac", "santap"];
  const hoiDap = (b) => {
    const ds = Array.isArray(b.hoi) ? b.hoi.map((x) => (typeof x === "object" && x ? { q: str(x.q || x.hoi), dap: str(x.dap) } : { q: str(x) })) : b.hoi || b.dap ? [{ q: str(b.hoi), dap: str(b.dap) }] : [];
    return ds.filter((x) => x.q || x.dap).map((x) => `<div class="kh-hd">${x.q ? `<b>${rich(x.q)}</b>` : ""}${x.dap ? `<span>${rich(x.dap)}</span>` : ""}</div>`).join("");
  };
  // Lược đồ cần nền: chưa nạp xong thì giữ chỗ, nạp xong tự vẽ vào đúng chỗ.
  const cho = {};
  let dem = 0;
  const veHinh = (b, o) => {
    const K = KHh();
    if (!K) return "";
    if (b.kind === "luocdo" && b.nen !== "so-do" && !window.L360_BANDO) {
      const id = "khc" + ++dem;
      cho[id] = [b, o];
      K.taiNen().then(() => window.L360_BANDO && Object.keys(cho).forEach((k) => { const el = document.getElementById(k); if (el) el.outerHTML = veHinh(...cho[k]); delete cho[k]; }));
      return `<div class="kh-cho" id="${id}">Đang vẽ lược đồ…</div>`;
    }
    const nac = ["hinhve", "luudo"].includes(b.kind) ? b.nac : b.kind === "sodolai" && b.che ? 2 : null;
    return K.svg(b, { css: 1, nac });
  };
  HINH.forEach((k) => {
    R[k] = (b, o) => `${head(b)}<figure class="kh-hinh">${veHinh(b, o)}${b.caption ? `<figcaption>${rich(b.caption)}</figcaption>` : k === "luocdo" && b.nen !== "so-do" ? '<figcaption>Lược đồ vẽ trên nền Natural Earth</figcaption>' : ""}</figure>${hoiDap(b)}`;
    PL[k] = (b) => {
      const t = [str(b.title)];
      if (k === "luocdo") t.push(arr(b.diem).map(str).filter(Boolean).join(", "), ...arr(b.mui).map((m) => `${str(m.tu)} → ${str(m.den)}${m.moc ? ` (${m.moc})` : ""}`));
      if (k === "luudo") t.push(arr(b.nut).map((n) => str(n && n.chu)).join(" → "));
      if (k === "dothi") t.push([b.x && b.x.ten, b.y && b.y.ten].filter(Boolean).join(" – "), arr(b.ham).map((h) => h.ten || h.bt).join("; "));
      if (k === "hatvimo") t.push(arr(b.trangthai).map((x) => `${str(x)}: ${Object.entries((x && x.hat) || {}).map(([c, n]) => `${n} ${c}`).join(", ")}`).join("; "));
      if (k === "cochet") t.push(arr(b.giaidoan).map((g) => `${str(g)}: ${[g.dienbien, g.thaydoi, g.giunguyen].filter(Boolean).join("; ")}`).join("\n"));
      if (k === "sodolai" && KHh()) { const L = KHh().lai(b); if (L) t.push(`P: ${L.m} × ${L.d}`); }
      return t.concat(Array.isArray(b.hoi) ? b.hoi.map((x) => str(x.q || x)) : [str(b.hoi)]).filter(Boolean).join("\n") || { tiettau: `Tiết tấu nhịp ${b.nhip || "2/4"}`, khuongnhac: `Khuông nhạc nhịp ${b.nhip || "2/4"}`, santap: "Sơ đồ sân tập", latcat: "Lát cắt địa hình", mach: "Sơ đồ mạch điện", hinhve: "Hình vẽ" }[k] || "Hình minh hoạ";
    };
  });
  R.hinhchuthich = (b) => {
    const P = arr(b.diem).filter(Boolean);
    return `${head(b)}<div class="kh-ct">${b.src ? `<div class="kh-ct-a"><img src="${esc(b.src)}" alt="${esc(b.title || b.query || "Hình có chú thích")}" loading="lazy">${P.map((d, i) => `<i style="left:${Number(d.x) || 0}%;top:${Number(d.y) || 0}%">${i + 1}</i>`).join("")}</div>` : ""}<ol>${P.map((d) => `<li class="${d.che ? "che" : ""}">${d.che ? "?" : `<b>${rich(str(d))}</b>${d.vaitro ? ": " + rich(d.vaitro) : ""}`}</li>`).join("")}</ol></div>${hoiDap(b)}`;
  };
  const oBang = (v, che) => (che ? '<span class="kh-che">?</span>' : rich(v == null ? "" : typeof v === "number" ? vn(v) : v));
  R.bangsolieu = (b) => {
    const x = L360.PXK ? L360.PXK.bangSo(b) : bangSo(b);
    const con = arr(b.che).length || /^cot:/.test(String(b.che));
    return `${head(b)}<div class="blk-cmp-w"><table class="blk-cmp kh-bang"><thead><tr>${x.columns.map((c) => `<th>${rich(c)}</th>`).join("")}</tr></thead><tbody>${x.rows.map((r, i) => `<tr>${r.map((c, j) => (j ? `<td>${oBang(c, con && arr(x.che).some((z) => z[1] === j && (z[0] === i || z[0] < 0)))}</td>` : `<th>${rich(c)}</th>`)).join("")}</tr>`).join("")}</tbody></table></div>${b.nguon ? `<div class="q-src">Nguồn: ${esc(b.nguon)}${b.nam ? ", " + esc(b.nam) : ""}</div>` : ""}${
      b.bieudo ? R.chart({ type: { duong: "line", tron: "pie" }[b.bieudo.loai] || "bar", labels: x.rows.slice(0, x.so.length).map((r) => r[Number(b.bieudo.x) || 0]), series: arr(b.bieudo.y).map((j) => ({ name: x.columns[j], values: x.so.map((r) => r[j]) })) }) : ""
    }${arr(b.yeuCau).length ? `<div class="kh-hd">${arr(b.yeuCau).map((t) => `<b>${rich(t)}</b>`).join("")}</div>` : ""}${arr(b.dap).map((t) => `<div class="kh-dap">${rich(t)}</div>`).join("")}`;
  };
  // Tính cột theo công thức [tên cột] (bản dùng khi trang không nạp bộ PowerPoint)
  function bangSo(b) {
    const cot = arr(b.cot).map((c) => (typeof c === "object" && c ? c : { ten: str(c) })), so = arr(b.dong).map((r) => arr2(r).slice()), n = (v) => { const q = typeof v === "number" ? v : v == null || v === "" ? NaN : Number(String(v).replace(/\s/g, "").replace(",", ".")); return isFinite(q) ? q : null; }, tu = [];
    cot.forEach((c, j) => c.tinh && so.forEach((r, i) => { if (r[j] != null && r[j] !== "") return; let ok = true; const bt = String(c.tinh).replace(/\[([^\]]+)\]/g, (m, t) => { const k = cot.findIndex((x) => str(x.ten).trim() === t.trim()), v = k >= 0 ? n(r[k]) : null; if (v == null) ok = false; return `(${v})`; }); const f = ok && KHh() && KHh().bieuThuc(bt), v = f ? f(0) : NaN; if (isFinite(v)) (r[j] = Number(v.toFixed(c.le == null ? 4 : c.le))), tu.push([i, j]); }));
    const vd = (v, le) => (v == null ? "" : typeof v === "number" ? (le != null ? v.toFixed(le).replace(".", ",") : vn2(v)) : String(v)), rows = so.map((r) => cot.map((c, j) => vd(r[j], c.le)));
    if (b.trungbinh) rows.push(cot.map((c, j) => { if (!j) return "Trung bình"; const v = so.map((r) => n(r[j])); return v.length && v.every((x) => x != null) ? vd(v.reduce((a, x) => a + x, 0) / v.length, c.le == null ? 3 : c.le) : ""; }));
    const cc = /^cot:\d+$/.test(String(b.che)) ? Number(String(b.che).slice(4)) : -1;
    return { columns: cot.map((c) => str(c.ten) + (c.donvi ? ` (${c.donvi})` : "")), rows, so, che: cc >= 0 ? rows.map((_, i) => [i, cc]) : Array.isArray(b.che) ? b.che.map((x) => [Number(x[0]), Number(x[1])]) : tu };
  }
  const arr2 = (x) => (Array.isArray(x) ? x : [x]);
  const vn2 = (v) => String(Math.round(v * 1e6) / 1e6).replace(".", ",").replace(/^-/, "−");
  R.loigiai = (b, o) =>
    `${head(b)}${b.de ? `<div class="km-de"><b>Đề bài.</b> ${rich(b.de)}</div>` : ""}<div class="kh-lg ${b.hinh ? "co" : ""}">${b.hinh && R[b.hinh.kind] ? `<div class="kh-lg-h">${R[b.hinh.kind](Object.assign({}, b.hinh, { hoi: "", dap: "" }), o)}</div>` : ""}<div>${arr(b.cach)
      .map((c) => `${arr(b.cach).length > 1 || c.ten ? `<div class="kh-cach">${rich(str(c.ten) || "Cách giải")}</div>` : ""}<table class="kh-buoc"><tbody>${arr(c.buoc).map((x, i) => `<tr><th>${i + 1}</th><td>${rich(str(x.lam != null ? x.lam : x))}</td>${x && x.vi ? `<td class="vi">${rich(x.vi)}</td>` : "<td></td>"}</tr>`).join("")}</tbody></table>${c.kq ? `<div class="km-kq"><b>Kết quả:</b> ${rich(c.kq)}</div>` : ""}`)
      .join("")}</div></div>${b.saiLam ? `<div class="kh-sai"><b>Bạn này sai ở đâu?</b><ol>${arr(b.saiLam.loiGiai).map((t, i) => `<li class="${!b.saiLam.che && i === Number(b.saiLam.dongSai) ? "sai" : ""}">${rich(t)}</li>`).join("")}</ol>${b.saiLam.che ? "" : `<p><b>Vì sao sai?</b> ${rich(b.saiLam.vi || "")}</p><p><b>Sửa lại:</b> ${rich(b.saiLam.sua || "")}</p>`}</div>` : ""}`;
  R.tulieu = (b, o) => `<div class="blk-quote">${head(b, "Tư liệu", "tuLieu")}${b.hinh && B.one ? B.one(b.hinh, o) : ""}<blockquote>${L360.ui && L360.ui.md ? L360.ui.md(String(b.text || "").replace(/\s+\/\s+/g, "\n")) : rich(b.text)}</blockquote>${b.nguon || b.tacgia ? `<div class="q-src">— ${rich([b.tacgia, b.nguon].filter(Boolean).join(", "))}</div>` : ""}</div>${arr(b.giaiNghia).length ? `<div class="kh-gn">${arr(b.giaiNghia).map((x) => `<span><b>${rich(Array.isArray(x) ? x[0] : x.tu || "")}</b>: ${rich(Array.isArray(x) ? x[1] : x.nghia || "")}</span>`).join("")}</div>` : ""}${hoiDap(b)}`;
  R.docvan = (b) => {
    const D = arr(b.danhDau).filter((x) => x && x.chu), to = (t) => { let r = str(t); D.forEach((x) => { const i = r.toLowerCase().indexOf(String(x.chu).toLowerCase()); if (i >= 0 && !/\*\*/.test(r)) r = r.slice(0, i) + "**" + r.slice(i, i + x.chu.length) + "**" + r.slice(i + x.chu.length); }); return rich(r); };
    const cot = arr(b.cot).length ? b.cot : [{ dong: b.dong }];
    return `${head(b)}<div class="kh-van n${cot.length}">${cot.map((c) => `<div>${c.ten ? `<h4>${rich(c.ten)}</h4>` : ""}${arr(c.dong).map((t) => `<p>${to(t)}</p>`).join("")}</div>`).join("")}</div>${b.tacgia || b.nguon ? `<div class="q-src">${rich([b.tacgia, b.nguon].filter(Boolean).join(", "))}</div>` : ""}${D.length ? `<div class="kh-gn">${D.map((x) => `<span><b>${rich(x.chu)}</b>${x.giai ? ": " + rich(x.giai) : ""}</span>`).join("")}</div>` : ""}${hoiDap(b)}`;
  };
  R.chaytungbuoc = (b) =>
    `<div class="kh-chay"><div>${R.code({ title: b.title, lang: b.lang, text: b.text })}</div><div>${arr(b.vet).length ? `<table class="blk-cmp kh-bang"><thead><tr><th>Dòng</th>${arr(b.bien).map((x) => `<th>${esc(x)}</th>`).join("")}</tr></thead><tbody>${arr(b.vet).map((v) => `<tr><th>${esc(v.dong)}</th>${arr(b.bien).map((_, i) => `<td>${esc(str(arr2(v.gt)[i]))}</td>`).join("")}</tr>`).join("")}</tbody></table>` : ""}${b.out ? `<div class="km-out"><b>Kết quả:</b><pre>${esc(b.out)}</pre></div>` : ""}${arr(b.thu).length ? `<table class="blk-cmp kh-bang"><thead><tr><th>Vào</th><th>Ra</th></tr></thead><tbody>${arr(b.thu).map((t) => `<tr><th>${esc(str(t.vao))}</th><td>${t.che ? '<span class="kh-che">?</span>' : esc(str(t.ra))}${t.y && !t.che ? ` <small>${rich(t.y)}</small>` : ""}</td></tr>`).join("")}</tbody></table>` : ""}</div></div>`;
  R.dieuluat = (b) => `<div class="kh-luat"><div>${rich([b.vanBan, b.so && `số ${b.so}`, b.nam && !String(b.vanBan).includes(b.nam) && `năm ${b.nam}`].filter(Boolean).join(", "))}</div>${b.dieu ? `<b>${rich(b.dieu)}</b>` : ""}<p>“${rich(String(b.trich || "").replace(/^[“"]|[”"]$/g, ""))}”</p></div>`;
  R.nghe = (b) => `${head(b, "Nghe", "soundOn")}${b.tep ? `<audio class="kh-nghe" controls preload="none" src="${esc(b.tep)}"></audio>` : '<div class="kh-hd"><b>Thầy cô mở tệp nghe hoặc đọc lời thoại cho cả lớp.</b></div>'}${hoiDap(b)}${arr(b.loi).length ? R.dialogue({ lines: b.loi }) : ""}`;
  R.khungnoi = (b) => `${head(b)}${arr(b.tu).length ? `<div class="kh-tu">${arr(b.tu).map((t) => `<span>${rich(str(t))}</span>`).join("")}</div>` : ""}<div class="kh-mau">${arr(b.mau).map((t) => `<p>${rich(str(t).replace(/_{2,}/g, "……"))}</p>`).join("")}</div>`;
  R.dongtac = (b) => `${head({ title: b.ten || b.title })}<ol class="km-st">${arr(b.buoc).map((x, i) => `<li style="--i:${i}"><i>${esc(str(x && x.nhip) || i + 1)}</i><div>${rich(str((x && x.tt) || x))}</div></li>`).join("")}</ol>${arr(b.sai).length ? `<div class="kh-sai"><b>Sai thường gặp</b><ul>${arr(b.sai).map((x) => `<li>${rich(x.loi || "")} → ${rich(x.sua || "")}</li>`).join("")}</ul></div>` : ""}${b.luong ? `<div class="kh-hd"><b>${esc([b.luong.lan && `${b.luong.lan} lần mỗi tổ`, b.luong.to && `${b.luong.to} tổ`, b.luong.nghi && `nghỉ ${b.luong.nghi} giây`].filter(Boolean).join(" · "))}</b></div>` : ""}`;
  R.cards = (b) => `${head(b)}<div class="blk-terms">${arr(b.items).map((t) => `<div class="kt"><b>${rich(str(t.title || t))}</b><span>${rich(t.text || "")}</span></div>`).join("")}</div>`;
  R.lienket = (b) => `${head(b, "Mở rộng")}<div class="kh-lk">${arr(b.items).map((x) => { const url = /^https?:\/\//.test(String(x.url || "")) ? x.url : ""; return `<a ${url ? `href="${esc(url)}" target="_blank" rel="noopener"` : ""}><b>${rich(str(x.ten || x.title))}</b>${x.mota ? `<span>${rich(x.mota)}</span>` : ""}</a>`; }).join("")}</div>`;
  Object.assign(PL, {
    hinhchuthich: (b) => arr(b.diem).filter((d) => d && !d.che).map((d, i) => `${i + 1}. ${str(d)}${d.vaitro ? ": " + d.vaitro : ""}`).join("\n"),
    bangsolieu: (b) => { const x = bangSo(b); return [str(b.title), x.columns.join(" | ")].concat(x.rows.map((r) => r.join(" | ")), arr(b.yeuCau)).filter(Boolean).join("\n"); },
    loigiai: (b) => [b.de && `Đề bài: ${b.de}`, ...arr(b.cach).flatMap((c) => [c.ten, ...arr(c.buoc).map((x, i) => `${i + 1}. ${str(x.lam != null ? x.lam : x)}${x && x.vi ? ` (${x.vi})` : ""}`), c.kq && `Kết quả: ${c.kq}`])].filter(Boolean).join("\n"),
    tulieu: (b) => [`“${b.text || ""}”`, b.nguon && `(${b.nguon})`, ...(Array.isArray(b.hoi) ? b.hoi.map((x) => str(x.q || x)) : [str(b.hoi)])].filter(Boolean).join("\n"),
    docvan: (b) => [str(b.title), ...(arr(b.cot).length ? b.cot.flatMap((c) => [c.ten, ...arr(c.dong)]) : arr(b.dong))].filter(Boolean).join("\n"),
    chaytungbuoc: (b) => b.text || "",
    dieuluat: (b) => [b.vanBan, b.so, b.nam, b.dieu].filter(Boolean).join(", ") + `: “${b.trich || ""}”`,
    nghe: (b) => [str(b.title) || "Nghe", ...(Array.isArray(b.hoi) ? b.hoi.map((x) => str(x.q || x)) : [str(b.hoi)])].filter(Boolean).join("\n"),
    khungnoi: (b) => arr(b.mau).map(str).join("\n"),
    dongtac: (b) => [b.ten, ...arr(b.buoc).map((x, i) => `${str(x && x.nhip) || i + 1}. ${str((x && x.tt) || x)}`)].filter(Boolean).join("\n"),
    cards: (b) => arr(b.items).map((t) => `${str(t.title || t)}${t.text ? ": " + t.text : ""}`).join("\n"),
    lienket: (b) => arr(b.items).map((x) => `${str(x.ten || x.title)}: ${x.url || ""}`).join("\n")
  });
  // Kiểu dáng của khối mới (màu lấy từ bộ nhận diện của bài, không có thì theo màu trang)
  if (typeof document !== "undefined" && document.head && !document.getElementById("kh-css")) {
    const st = document.createElement("style");
    st.id = "kh-css";
    st.textContent = `.kh-hinh{margin:0;background:var(--nd-the,var(--card,#fff));border:1px solid var(--nd-vien,var(--line,#ddd));border-radius:12px;padding:10px;text-align:center}.kh-svg{display:block;width:100%;height:auto;max-height:62vh;margin:auto}.kh-hinh figcaption{font-size:.8em;color:var(--nd-mo,var(--muted,#667));margin-top:4px}.kh-cho{padding:3em 1em;color:var(--muted,#667)}
.kh-hd{margin-top:.6em;border-radius:10px;overflow:hidden;border:1.5px solid var(--nd-chinh,var(--accent,#2f6fdb))}.kh-hd b{display:block;padding:.5em .8em;background:var(--nd-chinh,var(--accent,#2f6fdb));color:#fff}.kh-hd span{display:block;padding:.5em .8em;background:var(--nd-the,var(--card,#fff));color:var(--nd-chu,var(--ink,#222))}.kh-dap{margin-top:.5em;padding:.5em .8em;border-radius:10px;background:var(--nd-vang,#FFF0C9);color:#24202e;border:1.5px solid var(--nd-nhan,#e3a72f)}
.kh-ct{display:grid;grid-template-columns:minmax(0,1.2fr) minmax(0,1fr);gap:14px;align-items:center}.kh-ct-a{position:relative}.kh-ct-a img{width:100%;display:block;border-radius:10px}.kh-ct-a i{position:absolute;transform:translate(-50%,-50%);min-width:1.6em;height:1.6em;line-height:1.6em;border-radius:50%;background:var(--nd-chinh,var(--accent,#2f6fdb));color:#fff;font-style:normal;font-weight:700;text-align:center;box-shadow:0 0 0 2px #fff}.kh-ct ol{margin:0;padding-left:1.6em}.kh-ct li{margin:.35em 0}.kh-ct li.che{opacity:.6}
.kh-che{display:inline-block;min-width:2em;border:1.5px dashed currentColor;border-radius:6px;opacity:.6;font-weight:700;text-align:center}.kh-lg.co{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.5fr);gap:14px}.kh-cach{font-weight:700;color:var(--nd-phu,var(--accent,#2f6fdb));margin:.3em 0}.kh-buoc{width:100%;border-collapse:separate;border-spacing:0 6px}.kh-buoc th{width:2em;color:#fff;background:var(--nd-chinh,var(--accent,#2f6fdb));border-radius:8px 0 0 8px}.kh-buoc td{padding:.45em .7em;background:var(--nd-the,var(--card,#fff));border:1px solid var(--nd-vien,var(--line,#ddd))}.kh-buoc td.vi{font-style:italic;color:var(--nd-mo,var(--muted,#667));background:var(--nd-mem,transparent)}.kh-buoc td:empty{display:none}
.kh-sai{margin-top:.7em;padding:.6em .9em;border-radius:10px;border:1.5px solid var(--nd-nhan,#e3a72f);background:var(--nd-mem,#fff8ea);color:var(--nd-chu,#24202e)}.kh-sai li.sai{outline:3px solid var(--nd-chinh,#c0392b);border-radius:6px;background:var(--nd-vang,#fff0c9)}.kh-gn{display:grid;gap:.35em;margin-top:.6em;padding:.55em .8em;border-radius:10px;background:var(--nd-mem,rgba(127,127,127,.1));color:var(--nd-chu,inherit)}
.kh-van{display:grid;gap:18px;font-family:Cambria,Georgia,"Times New Roman",serif;padding:.7em 1em;border-left:6px solid var(--nd-nhan,#e3a72f);background:var(--nd-the,var(--card,#fff));color:var(--nd-chu,inherit);border-radius:0 12px 12px 0}.kh-van.n2{grid-template-columns:1fr 1fr}.kh-van.n3{grid-template-columns:repeat(3,1fr)}.kh-van p{margin:.25em 0}.kh-van h4{margin:0 0 .3em;color:var(--nd-phu,var(--accent,#2f6fdb))}.kh-van b,.kh-van strong{color:var(--nd-chinh,var(--accent,#2f6fdb));text-decoration:underline;text-underline-offset:.2em}
.kh-chay{display:grid;grid-template-columns:1fr 1fr;gap:14px}.kh-luat{border:2px solid var(--nd-toi,#17324d);border-radius:12px;overflow:hidden;background:var(--nd-the,var(--card,#fff));color:var(--nd-chu,inherit)}.kh-luat>div{background:var(--nd-toi,#17324d);color:#fff;font-weight:700;text-align:center;padding:.5em .8em}.kh-luat>b{display:block;padding:.6em 1em 0;color:var(--nd-chinh,#b8372b)}.kh-luat>p{padding:.2em 1em .8em;margin:0;font-family:Cambria,Georgia,serif}.kh-nghe{width:100%}.kh-tu{display:flex;flex-wrap:wrap;gap:.5em;margin-bottom:.6em}.kh-tu span{background:var(--nd-nhan,#e3a72f);color:#24202e;border-radius:99px;padding:.2em .9em;font-weight:700}.kh-mau p{padding:.55em .8em;border-radius:10px;border:1px solid var(--nd-vien,var(--line,#ddd));background:var(--nd-the,var(--card,#fff));color:var(--nd-chu,inherit);margin:.4em 0}.kh-lk{display:grid;gap:.5em}.kh-lk a{display:block;padding:.6em .9em;border-radius:10px;border:1px solid var(--nd-vien,var(--line,#ddd));background:var(--nd-the,var(--card,#fff));color:inherit;text-decoration:none}.kh-lk b{display:block;color:var(--nd-chinh,var(--accent,#2f6fdb))}
@media(max-width:640px){.kh-ct,.kh-lg.co,.kh-chay,.kh-van.n2,.kh-van.n3{grid-template-columns:1fr}}`;
    document.head.appendChild(st);
  }
  const one = B.one;
  B.one = (b, o) => {
    if (b && b.kind === "map" && !b.src && KHh()) { const l = KHh().tuBanDo(b); if (l) b = l; }
    // Câu hỏi có đáp án, bảng có ô che: thêm phần hiện dần vào bản cũ
    if (b && b.kind === "question" && b.dap) return one(b, o).replace(/<\/div>\s*$/, `<div class="kh-dap">${rich(b.dap)}</div></div>`);
    if (b && b.kind === "compare" && b.che) b = Object.assign({}, b, { rows: arr(b.rows).map((r) => arr2(r).map((c, j) => (c === "" && j ? "**?**" : c))) });
    const f = R[b && b.kind];
    if (!f) return one(b, o);
    try {
      return `<div class="blk blk-${b.kind}">${f(b, o || {})}</div>`;
    } catch (e) {
      return "";
    }
  };
  const plain = B.plain;
  B.plain = (b) => (PL[b && b.kind] ? PL[b.kind](b) : plain(b));
  const at = B.kinds.findIndex((k) => k[0] === "question");
  B.kinds.splice(at, 0, ["formula", "Công thức"], ["steps", "Lời giải từng bước"], ["chart", "Biểu đồ"], ["experiment", "Thí nghiệm, thực hành"], ["passage", "Ngữ liệu đọc"], ["dialogue", "Hội thoại"], ["vocab", "Từ vựng (ngoại ngữ)"], ["code", "Mã lệnh (Tin học)"],
    ["hinhve", "Hình vẽ hình học, lực"], ["dothi", "Đồ thị trục số"], ["bangsolieu", "Bảng số liệu"], ["loigiai", "Lời giải có căn cứ"], ["luocdo", "Lược đồ"], ["tulieu", "Tư liệu có câu hỏi"], ["docvan", "Đọc văn bản"], ["hatvimo", "Hạt vi mô"], ["mach", "Mạch điện"], ["hinhchuthich", "Hình có chú thích"], ["cochet", "Cơ chế, quá trình"], ["sodolai", "Sơ đồ lai"], ["latcat", "Lát cắt địa hình"], ["luudo", "Lưu đồ"], ["chaytungbuoc", "Chạy từng bước"], ["tiettau", "Tiết tấu"], ["khuongnhac", "Khuông nhạc"], ["santap", "Sân tập, đội hình"], ["dongtac", "Động tác"], ["nghe", "Nghe hiểu"], ["khungnoi", "Khung nói"], ["dieuluat", "Điều luật"], ["cards", "Thẻ nội dung"], ["lienket", "Liên kết mở rộng"]);
  B.MON_KINDS = Object.keys(R);
  B.HINH_KINDS = HINH;
  B.str = str;
  B.num = num;
})();
