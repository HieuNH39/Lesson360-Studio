/* Khung giao diện của tiết trực tiếp, dùng chung cho mọi hoạt động.
   L360.Man: màn chiếu (khung 1600 × 900, chữ nội dung từ 32 px). L360.HS: máy học sinh (iPad, laptop, điện thoại). */
(function () {
  const L360 = window.L360;
  const u = L360.u;
  const ui = L360.ui;
  const NL = L360.NhanLop;
  const arr = (x) => (Array.isArray(x) ? x : x == null || x === "" ? [] : [x]);
  const TICK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9.500 18.500 3 12l2.600-2.600 3.900 3.900L18.800 4 21.400 6.600z"/></svg>';
  const CHEO = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="3.400" stroke-linecap="round"/></svg>';
  const BIEU = {
    slide: "sgk", quiz: "bell", poll2: "users", text: "edit", cards: "layers", match: "link", order: "olist", groupwork: "users", expo: "image", auction: "trophy", explore: "globe", crossword: "grid", video: "play", flash: "copy", wheel: "repeat", stance: "flag", kwl: "table", web: "globe",
    cungdo: "chart", timloi: "search", keohinh: "spark", bangkiem: "checkBox", matran: "grid", kehoach: "flag", tinhhuong: "cauHoi", gannhan: "pin", canbang: "undo", gonhip: "bell"
  };
  const icon = (t) => (L360.icons && (L360.icons[BIEU[t] || "spark"] || L360.icons.spark)) || "";

  /* ---------- Màn chiếu ---------- */
  const Man = {
    TICK,
    icon,
    cau: (h, cls = "") => `<div class="mc-cau ${cls}">${h}</div>`,
    // Phương án: [chữ…]; loai "so" thì đánh số thay cho chữ cái
    pa: (o, { cot, so, cls = "" } = {}) => `<div class="mc-pa ${cls}" style="--c:${cot || (o.length > 4 && o.every((x) => String(x).length < 26) ? 3 : o.length > 1 ? 2 : 1)}">${o.map((x, i) => `<div class="mc-o"><span class="k">${so ? i + 1 : u.letter(i)}</span><span>${u.rich(x)}</span></div>`).join("")}</div>`,
    // Hàng kết quả: số bạn chọn từng phương án. l: [{k, t, n, dung, phu}]
    hang: (l, tong, { diem = true } = {}) => {
      const cao = Math.max(1, tong || Math.max(...l.map((x) => x.n)));
      return `<div class="mk-l">${l.map((x) => `<div class="mk ${x.dung ? "dung" : ""} ${diem && !x.dung ? "mo" : ""}">${x.k == null ? "" : `<span class="k">${u.esc(x.k)}</span>`}<div class="mk-g"><div class="mk-t"><span>${x.t}</span>${x.dung ? `<i class="mk-d">${TICK}</i>` : ""}</div><div class="mk-r"><i style="width:${x.n ? Math.max(3, u.pct(x.n, cao)) : 0}%"></i></div></div><b class="mk-n">${x.phu != null ? x.phu : x.n}</b></div>`).join("")}</div>`;
    },
    tong: (a, b, chu) => `<div class="mk-tong"><b>${a}/${b}</b><span>${chu}</span></div>`,
    giai: (nhan, h, cls = "") => (h ? `<div class="mk-giai ${cls}">${nhan ? `<b>${nhan}</b> ` : ""}${h}</div>` : ""),
    goi: (nhan, h) => `<div class="mk-goi"><b>${nhan}</b> ${h}</div>`,
    anh: (m) => (m && (m.image || m.src) ? `<figure class="mk-anh"><span class="anh-w" data-to><img src="${u.esc(m.image || m.src)}" alt="${u.esc(m.caption || "")}"></span>${m.caption || m.credit ? `<figcaption>${u.esc(m.caption || "")}${m.credit ? ` <i>Nguồn: ${u.esc(m.credit)}</i>` : ""}</figcaption>` : ""}</figure>` : ""),
    hai: (trai, phai, cls = "") => (phai ? `<div class="mk-hai ${cls}"><div class="mk-tr">${trai}</div><div class="mk-ph">${phai}</div></div>` : `<div class="mk-mot">${trai}</div>`),
    // Chữ của lớp gộp ý trùng: [{t, n}]
    tu: (l, trong = "Chưa có câu trả lời.") => {
      if (!l.length) return `<p class="mc-trong">${trong}</p>`;
      const cao = l[0].n;
      return `<div class="mc-tu">${l.map((x, i) => `<span class="mt ${i % 3 === 0 ? "a" : i % 3 === 1 ? "b" : "c"}" style="--s:${(x.n / cao).toFixed(2)}">${u.esc(x.t)}${x.n > 1 ? `<i>${x.n}</i>` : ""}</span>`).join("")}</div>`;
    },
    noi: (l) => (l.length ? `<div class="mc-noi">${l.map((t) => `<blockquote>“${u.esc(t)}”</blockquote>`).join("")}</div>` : ""),
    // Màn mở đầu một hoạt động: việc sắp làm, thời gian, cách làm, ảnh
    mo: (ctx, y = [], hinh) => {
      const s = ctx.full || ctx.step;
      const m = hinh || (s.media && (s.media.image || s.media.src) ? s.media : null);
      const chi = u.rich(s.instructions || ctx.step.instructions || "");
      return `<div class="mc-mo ${m ? "co-anh" : ""}"><div class="mc-mo-t"><h2>${chi || "Cả lớp chuẩn bị."}</h2>${y.length ? `<ul>${y.filter(Boolean).map((x) => `<li>${x}</li>`).join("")}</ul>` : ""}</div>${m ? Man.anh(m) : ctx.nhan ? `<div class="mc-mo-v">${NL.veDich(ctx.nhan)}</div>` : ""}</div>`;
    },
    // Câu gợi lại cho phương án sai nhiều bạn chọn nhất
    goiLai: (cnt, dung, op, goi) => {
      const j = cnt.map((n, i) => [n, i]).filter(([n, i]) => i !== dung && n > 0).sort((a, b) => b[0] - a[0])[0];
      if (!j) return "";
      const [n, i] = j;
      const cau = (Array.isArray(goi) ? goi[i] : goi && goi[i]) || "";
      return Man.goi(`${n} bạn chọn ${u.letter(i)}.`, cau ? u.rich(cau) : `Vì sao “${u.esc(String(op[i] || "").replace(/[.;]$/, ""))}” chưa đúng? Mời một bạn giải thích.`);
    },
    /* Tranh minh hoạ của bài (cửa vòm hoặc khung tròn), cùng nét vẽ với PowerPoint. anh: ảnh thật đặt trong cửa vòm */
    tranh: (nhan, k = 0, anh) => {
      const N = L360.NhanDien;
      if (anh) return `<span class="vom"><img src="${u.esc(anh.src || anh.image)}" alt="${u.esc(anh.caption || "")}"></span>`;
      if (!nhan || !nhan.nd || !N.daTai(nhan.nd)) return "";
      return k % 4 === 2 ? N.ve(nhan.nd, "canh", 620, 620, { kieu: "tron", k: 0 }) : N.ve(nhan.nd, "canh", 700, 732, { k: k % 3 });
    },
    /* Trang mở mục, trang tên bài: nền tối, số lớn, ba chặng, câu hỏi dẫn, tranh minh hoạ – cùng bố cục với PowerPoint */
    dauMuc: (ctx, pg) => {
      const goi = ctx.goi || { steps: [ctx.full || ctx.step] };
      const S = goi.steps || [];
      const b = u.vals(pg.blocks).find((x) => x && ["muc", "tenbai", "chude"].includes(x.kind)) || {};
      const step = ctx.full || ctx.step;
      const laMuc = (x) => u.vals(x.pages).some((g) => u.vals(g.blocks).some((y) => y && y.kind === "muc"));
      const chu = (t) => String(t == null ? "" : typeof t === "object" ? t.ten || t.text || "" : t).trim();
      const sach = (t) => chu(t).replace(/\*\*/g, "").replace(/^(Câu hỏi|Nhiệm vụ|Hoạt động)\s*[–.:-]\s*/i, "").trim();
      const ten = chu(b.ten || b.title);
      if (b.kind !== "muc") {
        const ds = u.vals(b.muc || b.bai).map(sach).filter(Boolean).slice(0, 7);
        return `<div class="mmu ten"><div class="mmu-c">${chu(b.so) || b.kind === "chude" ? `<span class="mmu-k">${u.rich(chu(b.so) || "Chủ đề")}</span>` : ""}<h2 class="${ten.length > 34 ? "dai" : ""}">${u.rich(ten)}</h2>${ds.length ? `<ol class="${ds.length > 4 ? "nhieu" : ""}">${ds.map((t) => `<li>${u.rich(t.replace(/^\d+\.\s*/, ""))}</li>`).join("")}</ol>` : ""}<p class="mmu-g">${L360.icon("ghiBai")} Ghi tên ${b.kind === "chude" ? "chủ đề" : "bài"} vào vở</p></div><div class="mmu-t">${Man.tranh(ctx.nhan, 1)}</div></div>`;
      }
      const vt = Math.max(0, S.indexOf(step));
      let nhom = step.muc ? S.filter((x) => x.muc === step.muc) : [];
      if (!nhom.length) for (let j = vt; j < S.length && (j === vt || (!laMuc(S[j]) && S[j].phase === step.phase)); j++) nhom.push(S[j]);
      const trangN = nhom.flatMap((x) => u.vals(x.pages)).filter((g) => !L360.Nac.laDau(g));
      const khoiHoi = trangN.flatMap((g) => u.vals(g.blocks)).find((x) => x && x.kind === "question");
      const hoi = sach((b.moDau && b.moDau.hoi) || trangN.map((g) => chu(g.title)).find((t) => /\?\s*$/.test(t)) || (khoiHoi ? chu(khoiHoi.text).split("\n")[0] : ""));
      const khac = (t) => t && t.toLowerCase() !== ten.toLowerCase() && t !== hoi && !/^ghi (vào )?vở/i.test(t);
      let y = u.vals(b.y).map(sach).filter(Boolean);
      if (!y.length) y = [...new Set(nhom.filter((x) => x.vai !== "chot").map((x) => sach(x.title)))].filter(khac);
      if (y.length < 2) y = [...new Set(y.concat(trangN.map((g) => sach(g.title))))].filter(khac);
      // Thứ tự mục trong bài quyết định kiểu tranh, để hai mục liền nhau không giống nhau
      const i = S.slice(0, vt).filter(laMuc).length;
      const anh = trangN.flatMap((g) => u.vals(g.blocks)).find((x) => x && x.kind === "image" && (x.src || x.image) && L360.arAnh(x.src || x.image) < 1.9);
      return `<div class="mmu ${i % 4 === 1 ? "trai" : ""}"><div class="mmu-c"><b class="mmu-so">${u.esc(chu(b.so) || String(i + 1))}</b><h2 class="${ten.length > 46 ? "dai" : ""}">${u.rich(ten)}</h2>${y.length > 1 ? `<ul>${y.slice(0, 3).map((t) => `<li>${u.rich(t)}</li>`).join("")}</ul>` : ""}${hoi ? `<p class="mmu-h">${u.rich(hoi)}</p>` : ""}</div><div class="mmu-t ${i % 4 === 2 && !anh ? "tron" : ""}">${Man.tranh(ctx.nhan, i, i % 4 === 0 ? null : anh)}</div></div>`;
    },
    // Tên mục ghi vở viết hoa cả dòng: lấy lại cách viết thường trong tên bước cho dễ đọc
    tenGhi: (t, step) => {
      t = String(t || "").trim();
      const ten = String((step && step.title) || "");
      const so = (/^[\dA-Z][\dA-Z,. ]{0,5}\.\s*/.exec(t) || [""])[0];
      const than = t.slice(so.length);
      if (!than || than !== than.toUpperCase()) return t;
      const i = ten.toLowerCase().indexOf(than.toLowerCase());
      if (i >= 0) return so + ten.slice(i, i + than.length);
      return /^ghi (vào )?vở\s*[–:-]/i.test(ten) ? so + ten.replace(/^ghi (vào )?vở\s*[–:-]\s*/i, "") : t;
    },
    // Bản gọn của trang mở mục cho máy học sinh: tranh, số mục, tên mục, câu hỏi dẫn
    dauMucHS: (ctx, pg) => {
      const b = u.vals(pg.blocks).find((x) => x && ["muc", "tenbai", "chude"].includes(x.kind)) || {};
      const chu = (t) => String(t == null ? "" : typeof t === "object" ? t.ten || t.text || "" : t).trim();
      const so = chu(b.so);
      const hoi = chu(b.moDau && b.moDau.hoi);
      return `<div class="hmu"><div class="hmu-t">${Man.tranh(ctx.nhan, Number(so) ? Number(so) - 1 : 0)}</div><div class="hmu-c">${so ? `<b>${u.rich(so)}</b>` : ""}<h2>${u.rich(chu(b.ten || b.title))}</h2>${hoi ? `<p>${u.rich(hoi)}</p>` : ""}${b.kind === "tenbai" ? `<p>${L360.icon("ghiBai")} Ghi tên bài vào vở</p>` : ""}</div></div>`;
    },
    /* Phần ghi vở chiếm cả trang: giấy kẻ, nhãn đỏ ở cột trái, nội dung ở cột phải (như trang GHI BÀI của PowerPoint) */
    ghiVo: (text) => {
      const l = String(text || "").split("\n").map((x) => x.replace(/^\s*[-•+]\s*/, "").trim()).filter(Boolean).map((x) => {
        const m = /^\*\*(.{1,40}?)\*\*\s*[:：.–-]?\s*(.*)$/.exec(x) || /^([^:：*]{2,30})[:：]\s+(.+)$/.exec(x);
        return m && m[2] ? [m[1].replace(/[:：.]\s*$/, ""), m[2]] : ["", x];
      });
      const co = l.filter((x) => x[0]).length >= 2;
      return `<div class="ghv ${co ? "co" : ""}">${l.map(([a, x]) => `<div>${co ? `<b>${u.rich(a)}</b>` : ""}<p>${!co && a ? `<strong>${u.rich(a)}:</strong> ` : ""}${u.rich(x)}</p></div>`).join("")}</div>`;
    },
    gioY: (s, n) => [n ? `${n} câu` : "", s ? `${s >= 60 ? u.fmtSec(s) + " phút" : s + " giây"}${n ? " mỗi câu" : ""}` : ""].filter(Boolean).join(" · ")
  };
  L360.Man = Man;

  /* ---------- Máy học sinh ---------- */
  const HS = {
    /* Một câu hỏi: thẻ câu hỏi, phần làm bài, thanh gửi ở đáy (vật báo tiến độ + nút gửi).
       o: {nhan, hoi, tren, than, nut, tat, chi, khongNut} */
    khung(ctx, o) {
      const n = ctx.nhan;
      const v = n ? n.vat : { nut: "Gửi", cho: "Gửi câu trả lời khi em đã xong" };
      // Phần làm bài tự cuộn trong khung, thanh gửi đứng riêng ở đáy: không bao giờ đè lên nội dung
      return `<div class="hq ${o.khongNut ? "" : "hq-day"}"><div class="hq-cu">${o.nhan ? `<p class="hq-n">${o.nhan}</p>` : ""}${o.hoi ? `<div class="hq-c">${o.hoi}</div>` : ""}${o.tren || ""}<div class="hq-t">${o.than || ""}</div></div>${
        o.khongNut ? "" : `<div class="hq-d"><div class="hq-v">${n ? NL.veVat(n, false) : ""}<span>${o.chi || v.cho}</span></div><button class="btn primary hq-g" data-send ${o.tat ? "disabled" : ""}>${o.nut || v.nut}</button></div>`
      }</div>`;
    },
    // Đã gửi: vật của em sáng lên, vẫn thấy bài mình vừa làm
    xong(ctx, o = {}) {
      const n = ctx.nhan;
      const cho = ctx.sub && ctx.sub.pending;
      return `<div class="hq hq-x"><div class="hx">${n ? NL.veVat(n, !cho, "to") : ""}<div><h2>${cho ? "Đang gửi…" : n ? n.vat.xong : "Đã nộp"}</h2><p>${o.chi || "Trong lúc chờ, em thử giải thích cho bạn bên cạnh vì sao em trả lời như vậy."}</p></div></div>${o.bai ? `<div class="hx-b"><small>Bài của em</small><div>${o.bai}</div></div>` : ""}${o.sua ? `<p class="center"><button class="btn" id="edit">Sửa câu trả lời</button></p>` : ""}</div>`;
    },
    cho(tieuDe, phu, ctx) {
      const n = ctx && ctx.nhan;
      return `<div class="hq hq-x"><div class="hx">${n ? NL.veVat(n, !!ctx.sang, "to") : ""}<div><h2>${u.rich(tieuDe)}</h2>${phu ? `<p>${u.rich(phu)}</p>` : ""}</div></div></div>`;
    },
    pa: (o, { chon, dung, tat, ten = "opt" } = {}) =>
      `<div class="pas ${o.some((x) => String(x).length > 60) ? "dai" : ""}">${o.map((x, i) => `<button class="pa ${chon === i ? "chon" : ""} ${dung === i ? "dung" : ""} ${dung != null && chon === i && dung !== i ? "sai" : ""}" data-${ten}="${i}" ${tat ? "disabled" : ""} aria-pressed="${chon === i}"><span class="k">${u.letter(i)}</span><span>${u.rich(x)}</span>${dung === i ? `<i class="pa-d">${TICK}</i>` : ""}</button>`).join("")}</div>`,
    // Kết quả của em: dải đúng / chưa đúng / đã hết giờ
    dai: (loai, chu, phu) => `<div class="hk hk-${loai}"><b>${chu}</b>${phu ? `<span>${phu}</span>` : ""}</div>`,
    giai: (nhan, h) => (h ? `<div class="hk-g"><b>${nhan}</b> ${h}</div>` : "")
  };
  L360.HS = HS;

  /* Ảnh trong khung có tỉ lệ thật (để chấm đúng chỗ) và nút phóng to. Gọi sau khi vẽ. */
  const ti = {}; // tỉ lệ ảnh đã biết: {địa chỉ: rộng/cao}
  L360.arAnh = (src) => ti[src] || 1.5;
  L360.bocAnh = (root) => {
    u.$$(".tr-h .blk-fig>img,.tr-h .map-w>img", root).forEach((img) => {
      if (img.parentElement.classList.contains("anh-w")) return;
      const w = document.createElement("span");
      w.className = "anh-w";
      const tl = ti[img.getAttribute("src")];
      if (tl) w.style.setProperty("--ar", tl);
      img.replaceWith(w);
      w.appendChild(img);
      w.insertAdjacentHTML("beforeend", `<button class="anh-to" type="button" title="Phóng to" aria-label="Phóng to hình">${L360.icons.search}</button>`);
    });
  };
  const tiLe = (img) => {
    const w = img.closest && img.closest(".anh-w");
    if (!w || !img.naturalWidth) return;
    const r = (img.naturalWidth / img.naturalHeight).toFixed(4);
    const k = img.getAttribute("src");
    if (w.style.getPropertyValue("--ar") !== r) w.style.setProperty("--ar", r);
    if (ti[k] === r) return;
    ti[k] = r;
    if (r < 0.86) document.dispatchEvent(new CustomEvent("l360:hinhdoc")); // hình dọc: bố cục trang đổi theo
  };
  L360.tiLeAnh = (root) => u.$$(".anh-w>img", root).forEach((i) => i.complete && tiLe(i));
  document.addEventListener("load", (e) => e.target && e.target.tagName === "IMG" && tiLe(e.target), true);
  // Xem hình to trên cả màn hình; chạm lần nữa để đóng, trên máy học sinh kéo được khi phóng
  L360.xemTo = (src, chu) => {
    const d = document.createElement("div");
    d.className = "xem-to";
    d.innerHTML = `<div class="xt-c"><img src="${u.esc(src)}" alt="${u.esc(chu || "")}"></div>${chu ? `<p>${u.esc(chu)}</p>` : ""}<button class="btn" type="button">Đóng</button>`;
    const dong = () => (d.remove(), document.removeEventListener("keydown", k));
    const k = (e) => e.key === "Escape" && dong();
    d.querySelector("button").onclick = dong;
    const c = d.querySelector(".xt-c");
    c.onclick = () => c.classList.toggle("to");
    document.addEventListener("keydown", k);
    document.body.appendChild(d);
  };
  void ui;
  void arr;
  void CHEO;
})();
