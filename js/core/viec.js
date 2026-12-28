/* Việc nhỏ của học sinh ở mỗi trang bài giảng (L360.Viec): làm xong trong 5–30 giây, không tính điểm.
   Kiểu: hieu (Hiểu, Chưa rõ, Cần ví dụ – trang nào cũng có) · chon (chọn một chạm) · tu (gõ một từ, cụm từ)
   · doan (đoán ô che rồi giáo viên lật) · cham (chạm vào ảnh) · dien (điền chỗ trống phần ghi vở).
   Trang không khai "viec" thì tự sinh theo nội dung, nên bài soạn trước đây cũng có việc cho học sinh. */
(function () {
  const L360 = window.L360;
  const u = L360.u;
  const N = L360.Nac;
  const arr = (x) => (Array.isArray(x) ? x : x == null || x === "" ? [] : [x]);
  const chu = (x) => (x == null ? "" : typeof x === "object" ? x.text || x.label || x.title || x.nd || "" : String(x));
  const tron = (t) => String(t || "").replace(/\*\*/g, "").replace(/\[\s*GV\b[^\]]*\]/g, "").replace(/\s+/g, " ").trim();
  const TRONG = /(?:…{2,}|\.{4,}|_{3,}|…)/g;
  const KIEU = ["chon", "tu", "doan", "cham", "dien"];
  const TEN = { chon: "Chọn một phương án", tu: "Trả lời bằng một cụm từ", doan: "Đoán ô còn thiếu", cham: "Chạm vào hình", dien: "Điền vào vở ghi", hieu: "Em hiểu tới đâu?" };

  // Chỗ để đoán: khối có từ 3 ý ngắn, che phần nội dung, giữ nhãn
  function choDoan(pg, khoi) {
    const bl = arr(pg && pg.blocks);
    for (let i = 0; i < bl.length; i++) {
      const b = bl[i];
      if (khoi != null && khoi !== i) continue;
      let o = [];
      if (b.kind === "timeline") o = arr(b.items).map((x) => ({ n: tron(x.time || x.year), d: tron(x.label || x.title) }));
      else if (b.kind === "flow") {
        // Bước có tên và nội dung: thấy tên, đoán nội dung
        const du = arr(b.steps).every((x) => x && typeof x === "object" && (x.label || x.title) && x.desc);
        o = arr(b.steps).map((x, j) => (du ? { n: tron(x.label || x.title), d: tron(x.desc) } : { n: `Bước ${j + 1}`, d: tron(chu(x)) }));
      }
      else if (b.kind === "keyterms") o = arr(b.items).map((x) => ({ n: tron(x.term), d: tron(x.def) }));
      else if (b.kind === "compare") {
        const c = arr(b.columns).length - 1;
        o = arr(b.rows).map((r) => ({ n: tron(arr(r)[0]), d: tron(arr(r)[c]) }));
      } else continue;
      const dai = b.kind === "keyterms" ? 70 : 56;
      if (o.length < 3 || o.length > 7 || o.some((x) => !x.d || !x.n || x.d.length > dai) || new Set(o.map((x) => x.d.toLowerCase())).size < o.length) continue;
      return { khoi: i, o };
    }
    return null;
  }
  const choDien = (pg) => {
    const bl = arr(pg && pg.blocks);
    const i = bl.findIndex((b) => (b.kind === "note" || b.kind === "conclusion") && new RegExp(TRONG.source).test(String(b.text || "")));
    return i < 0 ? null : { khoi: i, text: String(bl[i].text) };
  };
  const coAnh = (pg) => arr(pg && pg.blocks).findIndex((b) => (b.kind === "image" || b.kind === "map") && b.src);

  function chuanHoa(v, pg) {
    if (typeof v === "string") v = { kieu: "tu", hoi: v };
    if (!v || typeof v !== "object") return null;
    let k = String(v.kieu || (arr(v.luaChon).length ? "chon" : v.hoi ? "tu" : "")).toLowerCase();
    if (k === "vo") k = "dien";
    if (k === "hieu") return { kieu: "hieu", tuKhai: true };
    if (!KIEU.includes(k)) return null;
    const o = { kieu: k, hoi: tron(v.hoi), giay: Number(v.giay) || 0, giai: tron(v.giai || v.explain || v.vi) };
    if (k === "chon") {
      o.luaChon = arr(v.luaChon || v.options).map((x) => tron(chu(x))).filter(Boolean).slice(0, 5);
      if (o.luaChon.length < 2) return null;
      const q = { options: o.luaChon, answer: v.dapAn };
      const d = v.dapAn == null || v.dapAn === "" ? null : L360.Pack.dapAn ? L360.Pack.dapAn(q) : L360.dapAnSo ? L360.dapAnSo(q) : Number(v.dapAn);
      o.dapAn = Number.isInteger(d) && d >= 0 && d < o.luaChon.length ? d : null;
      o.hoi = o.hoi || "Em chọn phương án nào?";
    }
    if (k === "tu") o.hoi = o.hoi || "Trả lời bằng một cụm từ";
    if (k === "doan") {
      const c = choDoan(pg, Number.isInteger(v.khoi) ? v.khoi : null);
      if (!c) return null;
      Object.assign(o, c);
      o.hoi = o.hoi || "Em đoán ô nào chứa nội dung nào?";
    }
    if (k === "cham") {
      const i = Number.isInteger(v.khoi) ? v.khoi : coAnh(pg);
      if (i < 0) return null;
      o.khoi = i;
      o.hoi = o.hoi || "Chạm vào chi tiết em thấy đáng chú ý nhất";
      const g = v.vung;
      if (Array.isArray(g) && g.length >= 3) o.vung = g.slice(0, 3).map(Number);
      else if (g && g.x != null) o.vung = [Number(g.x), Number(g.y), Number(g.r) || 10];
      if (o.vung && o.vung.some((x) => !isFinite(x))) delete o.vung;
    }
    if (k === "dien") {
      const c = choDien(pg);
      if (!c) return null;
      Object.assign(o, c);
      o.hoi = o.hoi || "Điền chỗ trống trong phần ghi vở";
      o.dapAn = arr(v.dapAn).map(tron);
    }
    return o;
  }
  // Tự sinh việc cho trang chưa khai: câu hỏi → gõ cụm từ; chỗ trống ghi vở → điền; bảng, mốc, quy trình → đoán; ảnh, bản đồ → chạm
  function tuSinh(pg) {
    if (!pg || N.laDau(pg) || !arr(pg.blocks).length) return null;
    const bl = arr(pg.blocks);
    if (choDien(pg)) return chuanHoa({ kieu: "dien" }, pg);
    const q = bl.find((b) => b.kind === "question" && (b.text || b.md));
    if (q) {
      const t = tron(q.text || q.md);
      // Câu hỏi dài: lấy câu cuối có dấu hỏi làm yêu cầu
      const c = t.length <= 170 ? t : (t.match(/[^.!?…]+\?/g) || []).pop() || t.slice(0, 168) + "…";
      return chuanHoa({ kieu: "tu", hoi: c.trim() }, pg);
    }
    if (choDoan(pg)) return chuanHoa({ kieu: "doan" }, pg);
    const i = coAnh(pg);
    if (i >= 0) {
      const b = bl[i];
      const ten = tron(b.caption || b.title || "");
      return chuanHoa({ kieu: "cham", khoi: i, hoi: b.kind === "map" ? "Chạm vào nơi em cho là quan trọng nhất trên bản đồ" : `Chạm vào chi tiết em chú ý nhất${ten && ten.length < 50 ? ` trong ảnh “${ten}”` : " trong ảnh"}` }, pg);
    }
    return null;
  }
  // Việc của trang i. Mỗi mục có tối đa 3 việc tự sinh để học sinh không phải bấm liên tục.
  const nho = new WeakMap();
  function cua(step, i) {
    const ps = arr(step && step.pages);
    if (!ps.length || !ps[i]) return null;
    let m = nho.get(step);
    if (!m || m.ps !== step.pages || m.n !== ps.length) {
      let tu = 0;
      const v = ps.map((pg) => {
        if (pg.viec === false || pg.viec === null) return null;
        if (pg.viec) {
          const x = chuanHoa(pg.viec, pg);
          if (x) return x.kieu === "hieu" ? null : x;
        }
        const x = tu < 3 ? tuSinh(pg) : null;
        if (x) tu++, (x.tu = true);
        return x;
      });
      m = { ps: step.pages, n: ps.length, v };
      nho.set(step, m);
    }
    return m.v[i] || null;
  }
  const kho = (v, key) => u.shuffle(v.o.map((x) => x.d), "doan|" + key);
  function congKhai(v, key) {
    if (!v) return null;
    const o = { kieu: v.kieu, hoi: v.hoi };
    if (v.giay) o.giay = v.giay;
    if (v.kieu === "chon") o.luaChon = v.luaChon;
    if (v.kieu === "doan") Object.assign(o, { khoi: v.khoi, o: v.o.map((x) => x.n), kho: kho(v, key) });
    if (v.kieu === "cham") o.khoi = v.khoi;
    if (v.kieu === "dien") Object.assign(o, { khoi: v.khoi, phan: String(v.text).split(TRONG) });
    return o;
  }
  function dapAn(v, key) {
    if (!v) return null;
    const o = { giai: v.giai || "" };
    if (v.kieu === "chon" && v.dapAn != null) o.dapAn = v.dapAn;
    if (v.kieu === "doan") {
      const k = kho(v, key);
      o.dung = v.o.map((x) => k.indexOf(x.d));
    }
    if (v.kieu === "cham" && v.vung) o.vung = v.vung;
    if (v.kieu === "dien" && arr(v.dapAn).length) o.dapAn = v.dapAn;
    return o;
  }
  function moTa(v, x) {
    if (!v || x == null) return "";
    if (v.kieu === "chon") return typeof x === "number" ? `${u.letter(x)}. ${v.luaChon[x] || ""}` : "";
    if (v.kieu === "tu") return String(x);
    if (v.kieu === "cham") return Array.isArray(x) ? `điểm (${x.map((y) => Math.round(y)).join("; ")})` : "";
    if (v.kieu === "dien") return arr(x).join("; ");
    if (v.kieu === "doan") return v.o.map((o, j) => o.n + " → " + (x[j] >= 0 ? "đã đoán" : "–")).join("; ");
    return "";
  }

  /* ---------- Máy học sinh ---------- */
  const ICON = {
    1: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 11v9H3v-9zM7 11l4-8a2.500 2.500 0 0 1 2.500 2.700L13 9h5.700a2 2 0 0 1 2 2.400l-1.300 7A2 2 0 0 1 17.400 20H7" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg>',
    2: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="2"/><path d="M9.300 9.300a2.800 2.800 0 1 1 4 2.500c-.9.400-1.300 1-1.300 2" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><circle cx="12" cy="17" r="1.200" fill="currentColor"/></svg>',
    3: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 4h14v11H10l-5 5z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="M12 7v5M9.500 9.500h5" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>'
  };
  const TIN = [[1, "Em hiểu"], [2, "Chưa rõ"], [3, "Cần ví dụ"]];
  const htmlTin = (dang) => `<div class="tin" role="group" aria-label="Em hiểu trang này tới đâu"><span class="tin-n">Trang này với em:</span>${TIN.map(([s, t]) => `<button class="tin-b s${s} ${dang === s ? "on" : ""}" data-tin="${s}" aria-pressed="${dang === s}">${ICON[s]}<span>${t}</span></button>`).join("")}</div>`;

  // Vẽ phần việc vào el; ctx.submit gửi bài, ctx.giu giữ bài đang làm dở
  function hs(el, ctx, trangEl) {
    const v = (ctx.item || {}).viec;
    const mo = ctx.state.phase === "open";
    const ans = ctx.answer;
    const cu = ctx.sub ? ctx.sub.v : ctx.nhap;
    const da = !!ctx.sub;
    if (!v) return void (el.innerHTML = "");
    const dau = (phu) => `<div class="vc-d"><span class="vc-k">Việc của em</span><b>${u.rich(v.hoi)}</b>${phu || ""}</div>`;
    const gui = (chuNut, tat) => `<button class="btn primary lg vc-g" data-send ${tat ? "disabled" : ""}>${chuNut}</button>`;
    const trangThai = !mo && !ans ? `<p class="vc-p">${da ? "Đã nhận câu trả lời của em." : "Đã hết lượt gửi."} Em nhìn lên màn chiếu nhé.</p>` : "";
    if (v.kieu === "chon") {
      let sel = typeof cu === "number" ? cu : null;
      const ve = () => {
        el.innerHTML = `<div class="vc">${dau()}<div class="vc-c">${v.luaChon.map((t, i) => {
          const dung = ans && ans.dapAn != null && ans.dapAn === i;
          const sai = ans && ans.dapAn != null && sel === i && !dung;
          return `<button class="pa ${sel === i ? "chon" : ""} ${dung ? "dung" : ""} ${sai ? "sai" : ""}" data-c="${i}" ${mo ? "" : "disabled"} aria-pressed="${sel === i}"><span class="k">${u.letter(i)}</span><span>${u.rich(t)}</span></button>`;
        }).join("")}</div>${mo ? `<p class="vc-p">${sel == null ? "Chạm một phương án là gửi luôn, em đổi được khi thầy cô chưa hiện kết quả." : "Đã gửi. Em có thể đổi lựa chọn."}</p>` : trangThai}${ans && ans.giai ? `<div class="vc-gi">${u.rich(ans.giai)}</div>` : ""}</div>`;
        u.$$("[data-c]", el).forEach((b) => (b.onclick = () => {
          sel = Number(b.dataset.c);
          ve();
          ctx.submit(sel, { im: true });
        }));
      };
      return ve();
    }
    if (v.kieu === "tu") {
      if (!mo) return void (el.innerHTML = `<div class="vc">${dau()}${da ? `<p class="vc-m">Em trả lời: <b>${u.esc(cu)}</b></p>` : ""}${trangThai}${ans && ans.giai ? `<div class="vc-gi">${u.rich(ans.giai)}</div>` : ""}</div>`);
      el.innerHTML = `<div class="vc">${dau()}<div class="vc-h"><input type="text" id="vcTu" maxlength="60" autocomplete="off" placeholder="Từ hoặc cụm từ ngắn (tối đa 8 từ)" aria-label="Câu trả lời của em" value="${u.esc(cu || "")}">${gui(da ? "Gửi lại" : "Gửi", !cu)}</div><p class="vc-p" data-tb>${da ? "Đã gửi. Em có thể sửa rồi gửi lại." : ""}</p></div>`;
      const i = u.$("#vcTu", el), b = u.$("[data-send]", el);
      const lay = () => i.value.replace(/\s+/g, " ").trim().split(" ").slice(0, 8).join(" ").slice(0, 60);
      ctx.giu(() => lay() || null);
      i.oninput = () => (b.disabled = !lay());
      const g = () => {
        const t = lay();
        if (!t) return;
        i.value = t;
        b.textContent = "Gửi lại";
        u.$("[data-tb]", el).textContent = "Đã gửi. Em có thể sửa rồi gửi lại.";
        ctx.submit(t, { im: true });
      };
      b.onclick = g;
      i.onkeydown = (e) => e.key === "Enter" && g();
      return;
    }
    if (v.kieu === "cham") {
      const w = trangEl && u.$(`[data-b="${v.khoi}"] .anh-w`, trangEl);
      let p = Array.isArray(cu) ? cu : null;
      const cham = () => {
        if (!w) return;
        u.$$(".cham-em,.cham-v", w).forEach((x) => x.remove());
        if (ans && ans.vung) w.insertAdjacentHTML("beforeend", `<i class="cham-v" style="left:${ans.vung[0]}%;top:${ans.vung[1]}%;width:${ans.vung[2] * 2}%"></i>`);
        if (p) w.insertAdjacentHTML("beforeend", `<i class="cham-em" style="left:${p[0]}%;top:${p[1]}%"></i>`);
      };
      el.innerHTML = `<div class="vc">${dau()}${mo ? `<p class="vc-p" data-tb>${p ? "Đã gửi. Chạm chỗ khác để đổi." : w ? "Chạm thẳng vào hình ở trên." : "Hình đang tải…"}</p>` : trangThai}${ans && ans.giai ? `<div class="vc-gi">${u.rich(ans.giai)}</div>` : ""}</div>`;
      cham();
      if (!w) return;
      w.classList.toggle("cham-mo", mo);
      w.onclick = !mo ? null : (e) => {
        if (e.target.closest(".anh-to")) return;
        const r = w.getBoundingClientRect();
        p = [Math.round(((e.clientX - r.left) / r.width) * 1000) / 10, Math.round(((e.clientY - r.top) / r.height) * 1000) / 10].map((x) => Math.max(0, Math.min(100, x)));
        cham();
        u.$("[data-tb]", el).textContent = "Đã gửi. Chạm chỗ khác để đổi.";
        ctx.submit(p, { im: true });
      };
      return;
    }
    if (v.kieu === "dien") {
      const n = v.phan.length - 1;
      const x = Array.from({ length: n }, (_, i) => String((Array.isArray(cu) ? cu[i] : (cu || {})[i]) || ""));
      const dong = (t) => u.rich(String(t).replace(/^\s*[-•]\s+/gm, "• "));
      el.innerHTML = `<div class="vc">${dau()}<div class="vc-v">${v.phan.map((t, i) => dong(t) + (i < n ? (mo ? `<input type="text" data-o="${i}" maxlength="80" autocomplete="off" aria-label="Chỗ trống ${i + 1}" value="${u.esc(x[i])}">` : `<b class="vc-dd">${u.esc(x[i] || "……")}</b>${ans && arr(ans.dapAn)[i] ? ` <span class="vc-da">(${u.esc(ans.dapAn[i])})</span>` : ""}`) : "")).join("")}</div>${mo ? gui(da ? "Lưu lại vào vở" : "Lưu vào vở", !x.some(Boolean)) + `<p class="vc-p" data-tb>${da ? "Đã lưu vào Vở ghi của em." : ""}</p>` : trangThai}</div>`;
      if (!mo) return;
      const lay = () => {
        const a = u.$$("[data-o]", el).map((i) => i.value.replace(/\s+/g, " ").trim());
        return a.some(Boolean) ? a : null;
      };
      ctx.giu(lay);
      const b = u.$("[data-send]", el);
      u.$$("[data-o]", el).forEach((i) => (i.oninput = () => (b.disabled = !lay())));
      b.onclick = () => {
        const a = lay();
        if (!a) return;
        ctx.submit(a, { im: true });
        b.textContent = "Lưu lại vào vở";
        u.$("[data-tb]", el).textContent = "Đã lưu vào Vở ghi của em.";
      };
      return;
    }
    if (v.kieu === "doan") {
      let s = Array.from({ length: v.o.length }, (_, i) => (Array.isArray(cu) && cu[i] >= 0 ? cu[i] : -1));
      let act = s.findIndex((x) => x < 0);
      const ve = () => {
        const con = v.kho.map((t, i) => [t, i]).filter(([, i]) => !s.includes(i));
        el.innerHTML = `<div class="vc">${dau()}<div class="vc-o">${v.o.map((n, i) => {
          const d = ans && ans.dung ? ans.dung[i] : null;
          return `<button class="vc-s ${s[i] >= 0 ? "co" : ""} ${act === i && mo ? "act" : ""} ${d == null ? "" : s[i] === d ? "dung" : "sai"}" data-s="${i}" ${mo ? "" : "disabled"}><small>${u.esc(n)}</small><b>${s[i] >= 0 ? u.esc(v.kho[s[i]]) : "?"}</b>${d != null && s[i] !== d ? `<em>${u.esc(v.kho[d])}</em>` : ""}</button>`;
        }).join("")}</div>${mo ? `<div class="vc-kho">${con.map(([t, i]) => `<button class="dd-chip" data-w="${i}">${u.esc(t)}</button>`).join("") || `<span class="vc-p">Đã xếp hết. Kiểm tra lại rồi gửi.</span>`}</div>${gui(da ? "Gửi lại" : "Gửi phỏng đoán", s.every((x) => x < 0))}<p class="vc-p" data-tb>${da ? "Đã gửi. Em có thể đổi trước khi thầy cô lật ô." : "Chạm một ô, rồi chạm nội dung em đoán."}</p>` : ans && ans.dung ? `<p class="vc-m">Em đoán đúng <b>${s.filter((x, i) => x === ans.dung[i]).length}/${s.length}</b> ô.</p>` : trangThai}</div>`;
        if (!mo) return;
        ctx.giu(() => (s.some((x) => x >= 0) ? s.slice() : null));
        const dat = (w, i) => {
          if (i < 0) i = s.findIndex((x) => x < 0);
          if (i < 0) return;
          s[i] = w;
          act = s.findIndex((x) => x < 0);
          ve();
        };
        u.$$("[data-s]", el).forEach((b) => (b.onclick = () => ((act = Number(b.dataset.s)), s[act] >= 0 && (s[act] = -1), ve())));
        u.$$("[data-w]", el).forEach((b) => (b.onclick = () => dat(Number(b.dataset.w), act)));
        u.$("[data-send]", el).onclick = () => {
          ctx.submit(s.slice(), { im: true });
          u.$("[data-send]", el).textContent = "Gửi lại";
          u.$("[data-tb]", el).textContent = "Đã gửi. Em có thể đổi trước khi thầy cô lật ô.";
        };
      };
      return ve();
    }
  }

  /* ---------- Số liệu dùng chung cho màn chiếu, máy giáo viên ---------- */
  const baiCua = (subs) => u.vals(subs).map((x) => x && x.v).filter((x) => x != null);
  function gopTu(subs, n = 40) {
    const m = {};
    baiCua(subs).forEach((t) => {
      if (typeof t !== "string") return;
      const s = t.replace(/\s+/g, " ").trim().replace(/[.!?…]+$/, "");
      const k = u.fold(s);
      if (!k) return;
      m[k] = m[k] || { t: s, n: 0 };
      m[k].n++;
    });
    return Object.values(m).sort((a, b) => b.n - a.n || a.t.length - b.t.length).slice(0, n);
  }
  const demChon = (subs, n) => {
    const c = Array(n).fill(0);
    baiCua(subs).forEach((x) => Number.isInteger(x) && c[x] != null && c[x]++);
    return c;
  };
  // Tỉ lệ đoán đúng ô thứ j
  const tiLeDoan = (v, key, subs, j) => {
    const d = dapAn(v, key).dung[j];
    const l = baiCua(subs).filter((x) => Array.isArray(x));
    return l.length ? u.pct(l.filter((x) => x[j] === d).length, l.length) : null;
  };

  L360.Viec = { cua, congKhai, dapAn, moTa, hs, htmlTin, TIN, ICON, TEN, gopTu, demChon, tiLeDoan, baiCua, choDoan, choDien, chuanHoa, tuSinh, TRONG };
})();
