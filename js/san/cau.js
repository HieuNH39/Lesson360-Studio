/* 360° Arena – Sân chơi: khung câu hỏi (L360.San.Cau).
   San.Cau.hien(el, q, o) → { khoa(chu), cham(key, giai), v(), huy() }   máy học sinh, đủ mọi dạng câu
     o: { nhan, con(): số giây còn lại hoặc null, tong, nut: [{k, ten, mo}] (hai nút độ chắc hoặc một nút gửi; bỏ trống: chạm là gửi), gui(v, k), v, moi }
   San.Cau.bang(q, o) → HTML câu hỏi cho màn chiếu; o: { nhan, key, dem: [số bạn chọn từng phương án], tong } */
(function () {
  const L360 = window.L360, u = L360.u, San = L360.San, A = L360.Arena, K = (San.Cau = {});
  San._cau = 1;
  const dai = (h) => A.plain(h).length, nac = (n, a) => a.findIndex((x) => n <= x) + 1 || a.length + 1;
  const anh = (q) => (/^(https:\/\/|data:image\/(png|jpe?g|gif|webp|bmp);base64,)/i.test(q.img || "") ? `<button type="button" class="sn-anh" data-phong aria-label="Phóng to hình"><img src="${u.esc(q.img)}" alt="Hình trong câu hỏi"></button>` : "");
  const mat = (q) => (A.plain(q.mat) ? `<div class="sn-mat">${A.clean(q.mat)}</div>` : "");
  const lo = (h) => h.replace(/\[\[(\d+)\]\]/g, (_, n) => `<span class="sn-lo" data-lo="${n - 1}"><i>${n}</i></span>`);
  const ds = (v, n) => (v ? String(v).split(",") : Array(n).fill("?"));
  const nLo = (q) => (String(q.q).match(/\[\[\d+\]\]/g) || []).length;
  // Đã trả lời đủ để gửi chưa
  K.du = (q, v) => (q.type === "tf" ? !!v && !/\?/.test(v) && v.length === q.opts.length : /^(dien|maytu|essay)$/.test(q.type) ? !!String(v || "").trim() : /^(ghep|phanloai|chotrong)$/.test(q.type) ? !!v && !/\?/.test(v) : v != null && v !== "");
  const vong = `<svg class="sn-dh" viewBox="0 0 44 44" aria-hidden="true"><circle cx="22" cy="22" r="18"/><circle data-vong cx="22" cy="22" r="18"/><text x="22" y="28" text-anchor="middle" data-giay></text></svg>`;
  const coCau = (q) => `c${nac(dai(q.q), [55, 120, 220, 380])} ${dai(q.mat) || q.img ? "kem" : ""}`;
  const cot = (q) => { const m = Math.max(0, ...q.opts.map(dai)), a = q.opts.some((x) => /<img /.test(x)); return `d${nac(m, [16, 42, 90])} n${q.opts.length} ${a ? "co-anh" : ""}`; };

  /* ---------- Phần trả lời theo dạng câu ---------- */
  const than = (q, v) => {
    if (A.choice(q.type)) return `${q.type === "multi" ? `<p class="sn-goi">Chọn tất cả phương án đúng</p>` : q.type === "khaosat" ? `<p class="sn-goi">Hỏi ý kiến, không có đáp án đúng sai</p>` : ""}<div class="sn-dap ${cot(q)}">${q.opts.map((a, i) => `<button type="button" data-i="${i}" aria-pressed="false"><b>${u.letter(i)}</b><span>${A.clean(a)}</span></button>`).join("")}</div>`;
    if (q.type === "tf") return `<div class="sn-tf">${q.opts.map((t, i) => `<div data-d="${i}"><p><b>${"abcdefgh"[i]})</b> ${A.clean(t)}</p><span><button type="button" data-tf="${i}" data-x="1">Đúng</button><button type="button" data-tf="${i}" data-x="0">Sai</button></span></div>`).join("")}</div>`;
    if (q.type === "dien") return `<input class="sn-o" data-go type="text" autocomplete="off" autocapitalize="off" spellcheck="false" maxlength="200" placeholder="Gõ câu trả lời của em" aria-label="Câu trả lời">`;
    if (q.type === "maytu") return `<p class="sn-goi">Gõ tối đa ba từ hoặc cụm từ ngắn</p><div class="sn-tu">${[0, 1, 2].map((i) => `<input class="sn-o" data-tu="${i}" type="text" autocomplete="off" maxlength="30" placeholder="Ý thứ ${i + 1}" aria-label="Ý thứ ${i + 1}">`).join("")}</div>`;
    if (q.type === "sapxep") return `<p class="sn-goi">Bấm mũi tên để xếp đúng thứ tự</p><ol class="sn-sx">${ds(v, 0).map((i, p, l) => `<li><b>${p + 1}</b><span>${A.clean(q.opts[i])}</span><button type="button" data-mv="${p},-1" ${p ? "" : "disabled"} aria-label="Đưa lên"><svg viewBox="0 0 20 20"><path d="M4 13l6-6 6 6"/></svg></button><button type="button" data-mv="${p},1" ${p + 1 < l.length ? "" : "disabled"} aria-label="Đưa xuống"><svg viewBox="0 0 20 20"><path d="M4 7l6 6 6-6"/></svg></button></li>`).join("")}</ol>`;
    if (q.type === "ghep") { const a = ds(v, q.opts.length); return `<p class="sn-goi">Chạm một ô bên trái rồi chạm vế phải tương ứng</p><div class="sn-gh"><div>${q.opts.map((t, i) => `<button type="button" data-tr="${i}"><span>${A.clean(t)}</span><em>${a[i] === "?" ? "…" : A.clean(q.rs[a[i]])}</em></button>`).join("")}</div><div>${q.rs.map((t, j) => `<button type="button" data-ph="${j}" class="${a.includes(String(j)) ? "roi" : ""}">${A.clean(t)}</button>`).join("")}</div></div>`; }
    if (q.type === "phanloai") { const a = ds(v, q.opts.length), the = (i) => `<button type="button" class="sn-the" data-tr="${i}">${A.clean(q.opts[i])}</button>`; return `<p class="sn-goi">Chạm thẻ rồi chạm nhóm</p><div class="sn-kho">${q.opts.map((_, i) => (a[i] === "?" ? the(i) : "")).join("")}</div><div class="sn-nhom n${q.rs.length}">${q.rs.map((g, j) => `<section data-ph="${j}"><h4>${A.clean(g)}</h4>${q.opts.map((_, i) => (a[i] === String(j) ? the(i) : "")).join("")}</section>`).join("")}</div>`; }
    if (q.type === "chotrong") { const a = ds(v, nLo(q)); return `<p class="sn-goi">Chạm từ để điền lần lượt, chạm chỗ trống để bỏ ra</p><div class="sn-kho">${q.opts.map((t, j) => `<button type="button" class="sn-the ${!q.dup && a.includes(String(j)) ? "roi" : ""}" data-ct="${j}">${A.clean(t)}</button>`).join("")}</div>`; }
    return `<textarea class="sn-o" data-go rows="4" maxlength="400" placeholder="Viết câu trả lời của em"></textarea>`;
  };

  K.hien = (el, q, o = {}) => {
    let v = o.v != null ? o.v : q.type === "sapxep" ? q.opts.map((_, i) => i).join(",") : "", khoa = false, gc = null, h = 0;
    const nut = o.nut || [];
    el.innerHTML = `<section class="sn-ban ${coCau(q)}"><header><i>${o.nhan || ""}</i>${o.con ? vong : ""}</header>${mat(q)}${anh(q)}<h2>${lo(A.clean(q.q))}</h2></section><div class="sn-tl t-${q.type}"></div>${nut.length ? `<div class="sn-chac n${nut.length}">${nut.map((x) => `<button type="button" data-c="${x.k}" disabled><b>${x.ten}</b>${x.mo ? `<span>${x.mo}</span>` : ""}</button>`).join("")}</div>` : ""}`;
    const tl = u.$(".sn-tl", el), chac = u.$(".sn-chac", el);
    const gui = (k) => { if (khoa || !K.du(q, v)) return; khoa = true; San.T && San.T.cham(); dung(); o.gui && o.gui(String(v), k); };
    const doi = () => { const d = K.du(q, v); if (chac) u.$$("button", chac).forEach((b) => (b.disabled = !d)); if (chac) chac.classList.toggle("san", d); if (d && !nut.length) gui(null); };
    const dung = () => { u.$$("button,input,textarea", tl).forEach((b) => (b.disabled = true)); if (chac) u.$$("button", chac).forEach((b) => (b.disabled = true)); };
    const ve = () => { tl.innerHTML = than(q, v); gan(); };
    const veLo = () => { const a = ds(v, nLo(q)); u.$$(".sn-lo", el).forEach((e, k) => { e.classList.toggle("co", a[k] !== "?"); e.innerHTML = a[k] === "?" ? `<i>${k + 1}</i>` : A.clean(q.opts[a[k]]); }); };
    const dat = (l) => { v = l.every((x) => x === "?") ? "" : l.join(","); gc = null; ve(); doi(); };
    const gan = () => {
      u.$$("[data-i]", tl).forEach((b) => (b.onclick = () => {
        if (khoa) return;
        San.T && San.T.cham();
        const i = b.dataset.i;
        if (q.type === "multi") { const s = new Set(String(v || "").split(",").filter((x) => x !== "")); s.has(i) ? s.delete(i) : s.add(i); v = [...s].map(Number).sort((a, c) => a - c).join(","); } else v = i;
        const chon = String(v).split(",");
        u.$$("[data-i]", tl).forEach((x) => { const on = chon.includes(x.dataset.i); x.classList.toggle("chon", on); x.setAttribute("aria-pressed", on); });
        doi();
      }));
      u.$$("[data-tf]", tl).forEach((b) => (b.onclick = () => {
        if (khoa) return;
        San.T && San.T.cham();
        const a = (String(v || "") + "????????").slice(0, q.opts.length).split(""); a[b.dataset.tf] = b.dataset.x; v = a.join("");
        u.$$(`[data-tf="${b.dataset.tf}"]`, tl).forEach((x) => x.classList.toggle("chon", x === b)); doi();
      }));
      const go = u.$("[data-go]", tl);
      if (go) { go.value = v; go.oninput = () => { v = go.value; doi(); }; go.onkeydown = (e) => e.key === "Enter" && go.tagName === "INPUT" && nut.length === 1 && gui(nut[0].k); }
      const tu = u.$$("[data-tu]", tl);
      tu.forEach((e) => (e.oninput = () => { v = tu.map((x) => x.value.replace(/\|/g, " ").trim()).filter(Boolean).join("|"); doi(); }));
      u.$$("[data-mv]", tl).forEach((b) => (b.onclick = () => { const [p, d] = b.dataset.mv.split(",").map(Number), l = ds(v, 0), [x] = l.splice(p, 1); l.splice(p + d, 0, x); dat(l); }));
      u.$$("[data-tr]", tl).forEach((b) => (b.onclick = (e) => { e.stopPropagation(); if (khoa) return; gc = gc === Number(b.dataset.tr) ? null : Number(b.dataset.tr); u.$$("[data-tr]", tl).forEach((x) => x.classList.toggle("chon", Number(x.dataset.tr) === gc)); }));
      u.$$("[data-ph]", tl).forEach((b) => (b.onclick = () => { if (khoa) return; const l = ds(v, q.opts.length), j = b.dataset.ph, at = gc != null ? gc : q.type === "ghep" ? Math.max(0, l.indexOf("?")) : null; if (at == null) return; if (q.type === "ghep") l.forEach((x, i) => x === j && (l[i] = "?")); l[at] = j; dat(l); }));
      u.$$("[data-ct]", tl).forEach((b) => (b.onclick = () => { if (khoa || b.classList.contains("roi")) return; const l = ds(v, nLo(q)), at = l.indexOf("?"); if (at < 0) return; l[at] = b.dataset.ct; dat(l); veLo(); }));
    };
    ve();
    if (q.type === "chotrong") u.$$(".sn-lo", el).forEach((e, k) => (e.onclick = () => { if (khoa) return; const l = ds(v, nLo(q)); l[k] = "?"; dat(l); veLo(); }));
    if (chac) u.$$("[data-c]", chac).forEach((b) => (b.onclick = () => gui(Number(b.dataset.c))));
    const ph = u.$("[data-phong]", el);
    if (ph) ph.onclick = () => { const m = u.html(`<div class="sn-phong" role="dialog" aria-label="Hình phóng to"><img src="${u.esc(q.img)}" alt=""></div>`); m.onclick = () => m.remove(); document.body.appendChild(m); };
    doi();
    const phim = (e) => {
      if (khoa || e.repeat || /INPUT|TEXTAREA/.test((e.target || {}).tagName || "")) return;
      if (/^[1-9]$/.test(e.key) && A.choice(q.type)) { const b = u.$(`[data-i="${e.key - 1}"]`, tl); if (b) { b.click(); e.preventDefault(); } }
      if (e.key === "Enter" && nut.length && K.du(q, v) && !(document.activeElement && document.activeElement.closest && document.activeElement.closest(".sn-chac"))) gui(nut[0].k);
    };
    addEventListener("keydown", phim);
    const dongho = () => {
      const c = o.con && o.con(), g = u.$("[data-giay]", el), r = u.$("[data-vong]", el);
      if (!g) return;
      g.textContent = c == null ? "" : Math.max(0, Math.ceil(c));
      r.style.strokeDashoffset = 113 * (1 - San.kep((c || 0) / (o.tong || 1), 0, 1));
      g.closest("svg").classList.toggle("gap", c != null && c <= 5 && !khoa);
      if (c != null && c <= 0 && !khoa && o.het) { khoa = true; dung(); o.het(K.du(q, v) ? String(v) : ""); }
    };
    if (o.con) { dongho(); h = setInterval(dongho, 200); }
    const X = {
      v: () => v,
      get khoaRoi() { return khoa; },
      khoa(chu) { khoa = true; dung(); if (chac && chu) { chac.className = "sn-chac cho"; chac.innerHTML = `<p>${chu}</p>`; } else if (chu) { const p = u.$(".sn-cho", el) || el.appendChild(u.html(`<p class="sn-cho"></p>`)); p.innerHTML = chu; } },
      // key: {k, e, es}; giai: HTML thay chỗ hai nút
      cham(key, giai) {
        khoa = true; dung(); clearInterval(h);
        const s = u.$(".sn-dh", el); if (s) s.remove();
        if (key && !A.ks(q.type)) {
          const k = String(key.k), dung_ = k.split(","), chon = String(v).split(",");
          if (A.choice(q.type)) u.$$("[data-i]", tl).forEach((b) => { const d = dung_.includes(b.dataset.i), c = chon.includes(b.dataset.i); b.classList.remove("chon"); b.classList.add(d ? "dung" : c ? "sai" : "mo"); });
          else if (q.type === "tf") u.$$("[data-tf]", tl).forEach((b) => { const d = k[b.dataset.tf] === b.dataset.x, c = String(v)[b.dataset.tf] === b.dataset.x; b.classList.remove("chon"); b.classList.add(d ? "dung" : c ? "sai" : "mo"); });
          else if (A.ratio(q.type, key.k, v) !== 1) tl.insertAdjacentHTML("beforeend", `<p class="sn-dung"><b>Đáp án đúng:</b> ${u.esc(A.vText(q, key.k))}</p>`);
        }
        if (giai) { if (chac) chac.remove(); const c = u.$(".sn-cho", el); if (c) c.remove(); el.insertAdjacentHTML("beforeend", giai); const g = u.$(".sn-giai", el); g && g.scrollIntoView && el.scrollHeight > el.clientHeight + 4 && g.scrollIntoView({ block: "nearest", behavior: San.it() ? "auto" : "smooth" }); }
      },
      huy() { clearInterval(h); removeEventListener("keydown", phim); el.innerHTML = ""; }
    };
    /* o.vua: khung chứa. Chữ và ô phương án lớn dần tới khi gần đầy khung (máy tính bảng không bị trống nửa dưới), câu dài thì co lại rồi mới cuộn */
    const vua = () => {
      const b = o.vua; if (!b || !el.isConnected) return;
      const doc = b.clientHeight > b.clientWidth * 1.05, cao = b.clientHeight * (doc ? 0.86 : 0.97), dat = (z) => el.style.setProperty("--z", z.toFixed(3));
      let a = 0.72, c = doc ? 1.3 : 1.62; dat(c);
      if (el.scrollHeight > cao) { for (let k = 0; k < 7; k++) { const m = (a + c) / 2; dat(m); el.scrollHeight > cao ? (c = m) : (a = m); } dat(a); }
    };
    vua(); requestAnimationFrame(vua);
    const obv = o.vua ? new ResizeObserver(vua) : null; obv && obv.observe(o.vua);
    const chamCu = X.cham, huyCu = X.huy; X.cham = (k, g) => { chamCu(k, g); vua(); }; X.huy = () => { obv && obv.disconnect(); huyCu(); };
    if (o.moi) o.moi(X);
    return X;
  };

  /* ---------- Màn chiếu ----------
     Khung câu hỏi (viên số câu gắn ở mép trên) và hàng phiến phương án cùng kiểu với máy học sinh.
     Chữa bài: phiến đúng thành xanh, các phiến khác nhường chỗ cho khung lời giải và số bạn chọn từng phương án.
     o: { nhan, key, dem, tong, dung, n, cs, giai } */
  K.bang = (q, o = {}) => {
    const key = o.key ? String(o.key.k) : null, ks = A.ks(q.type), lk = key && A.choice(q.type) && !ks ? key.split(",") : null, dem = o.dem || [], max = Math.max(1, ...dem);
    // Có tư liệu, hay đề dài như đoạn văn: câu dẫn một dòng, tư liệu trong ô kéo lên xuống được (K.vua chia chỗ)
    const coMat = A.plain(q.mat), cauHoi = lo(A.clean(q.q));
    const de = (them = "") => {
      const h = coMat ? `<h2>${cauHoi}</h2>` : "", tl = `<div class="sn-k"><div class="sn-doan" data-tl>${A.doanVan(coMat ? A.clean(q.mat) : cauHoi)}</div><button type="button" class="sn-x" data-keo tabindex="-1">Kéo xuống đọc tiếp<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9.500l6 6 6-6"/></svg></button></div>`;
      if (coMat || dai(q.q) > A.DAI_DE) return `<section class="sn-khung sn-de rong ${coCau(q)}"><i class="sn-vien">${o.nhan || ""}</i>${anh(q)}${!h || A.danTren(q) ? h + tl : tl + h}${them}</section>`;
      return `<section class="sn-khung sn-de ${coCau(q)}"><i class="sn-vien">${o.nhan || ""}</i>${anh(q)}<h2>${cauHoi}</h2>${them}</section>`;
    };
    const phien = (i, lop = "", duoi = "") => `<div class="${lop || `m${(i % 6) + 1}`}" style="--i:${i}"><b>${u.letter(i)}</b><span>${A.clean(q.opts[i])}</span>${duoi}</div>`;
    const tyLe = o.n ? `<small>${o.dung} / ${o.n} bạn đúng</small>` : "";
    const chan = dem.length ? `<div class="sn-tk">${dem.map((c, i) => `<p class="${lk && lk.includes(String(i)) ? "dung" : ""}"><b>${u.letter(i)}</b><i><s style="width:${(c / max) * 100}%"></s></i><em>${c}</em></p>`).join("")}</div>` : "";
    const sai = o.cs ? `<p class="sn-luu">${o.cs} bạn chắc chắn mà sai</p>` : "";
    if (A.choice(q.type)) {
      const m = Math.max(0, ...q.opts.map(dai)), coAnh = q.opts.some((x) => /<img /.test(x)), n = q.opts.length, kieu = `${n <= 4 && m <= 80 ? "hang" : "luoi"} n${n} d${nac(m, [12, 30, 56])} ${coAnh ? "co-anh" : ""}`;
      if (!key || ks) return de() + `<div class="sn-p ${kieu}">${q.opts.map((_, i) => phien(i, "", key && dem.length ? `<small>${dem[i]} bạn</small>` : "")).join("")}</div>`;
      return de() + `<div class="sn-p hang kq n4 d${nac(m, [12, 30, 56])}">${lk.map((i, j) => phien(Number(i), "dung", j ? "" : tyLe)).join("")}<section class="sn-khung sn-lg">${o.giai ? `<p>${o.giai}</p>` : ""}${sai}${chan}</section></div>`;
    }
    if (q.type === "tf") return de(`<ul class="sn-y">${q.opts.map((t, i) => `<li class="${key ? "" : `mau m${(i % 6) + 1}`}"><b>${"abcdefgh"[i]}</b><span>${A.clean(t)}</span>${key ? `<em class="${key[i] === "1" ? "dung" : "sai"}">${key[i] === "1" ? "Đúng" : "Sai"}</em>` : ""}</li>`).join("")}</ul>`) + (key ? `<div class="sn-p hang kq"><section class="sn-khung sn-lg">${o.giai ? `<p>${o.giai}</p>` : ""}${sai}${tyLe}</section></div>` : "");
    const the = (l) => l.map((t) => `<span>${A.clean(t)}</span>`).join("");
    if (!key) return de(q.type === "ghep" || q.type === "phanloai" ? `<div class="sn-the2">${the(q.opts)}</div><div class="sn-the2 phu">${the(q.rs)}</div>` : q.type === "sapxep" || q.type === "chotrong" ? `<div class="sn-the2">${the(q.opts)}</div>` : "");
    return de() + `<div class="sn-p hang kq"><div class="dung"><span>${ks ? "Cảm ơn các em" : u.esc(A.vText(q, o.key.k))}</span>${tyLe}</div>${o.giai || o.cs ? `<section class="sn-khung sn-lg">${o.giai ? `<p>${o.giai}</p>` : ""}${sai}</section>` : ""}</div>`;
  };
  /* Chữ to nhất mà câu hỏi và phương án vừa khung e. Tư liệu dài thì chữ dừng ở cỡ còn đọc được, ô tư liệu lấy phần chỗ còn lại và kéo lên xuống.
     Lúc chữa bài (lớp xem) mà chỗ còn lại quá ít thì cất ô tư liệu đi, nhường chỗ cho các ý và lời giải */
  K.vua = (e) => {
    const o = u.$("[data-tl]", e), l = [...e.children], max = e.clientHeight, xem = e.classList.contains("xem"), u1 = parseFloat(getComputedStyle(e).getPropertyValue("--u")) || 1;
    const cao = () => l[l.length - 1].offsetTop + l[l.length - 1].offsetHeight - l[0].offsetTop, dat = (z) => (e.style.setProperty("--z", z.toFixed(2)), cao() <= max + 2), thu = (tu, toi) => { let z = tu; while (!dat(z) && z > toi) z -= 0.03; return cao() <= max + 2; };
    if (!l.length) return;
    if (!o) return void thu(1, 0.5);
    o.style.maxHeight = ""; o.parentNode.hidden = false;
    if (!thu(1, 0.72)) {
      const can = xem ? 88 * u1 : max * 0.3, san = xem ? 0.68 : 0.56;
      let con = 0;
      for (let z = 0.86; z > san && con < can; z -= 0.03) { o.style.maxHeight = "0px"; dat(z); con = max - cao(); }
      o.style.maxHeight = `${Math.max(con, 88 * u1)}px`;
      if (xem && con < can) ((o.parentNode.hidden = true), thu(1, 0.5));
    }
    const k = A.oKeo(o);
    k.xem();
    setTimeout(() => o.isConnected && k.xem(), 400); // phông chữ tới sau
  };
  // Đếm số bạn chọn từng phương án
  K.dem = (q, l) => { const c = q.opts.map(() => 0); if (A.choice(q.type)) l.forEach((v) => String(v).split(",").forEach((x) => x !== "" && c[x] != null && c[x]++)); return c; };
})();
