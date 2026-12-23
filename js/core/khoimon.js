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
  const one = B.one;
  B.one = (b, o) => {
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
  B.kinds.splice(at, 0, ["formula", "Công thức"], ["steps", "Lời giải từng bước"], ["chart", "Biểu đồ"], ["experiment", "Thí nghiệm, thực hành"], ["passage", "Ngữ liệu đọc"], ["dialogue", "Hội thoại"], ["vocab", "Từ vựng (ngoại ngữ)"], ["code", "Mã lệnh (Tin học)"]);
  B.MON_KINDS = Object.keys(R);
  B.str = str;
  B.num = num;
})();
