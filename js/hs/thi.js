/* 360° Arena – máy học sinh: Phòng Thi. Một đồng hồ chung, tự lưu từng câu, đánh dấu, rà soát rồi mới nộp. Giao diện tĩnh, không nhạc, không nhân vật. */
(function () {
  const L360 = window.L360, u = L360.u, S = L360.store, A = L360.Arena, HS = L360.HS, G = HS.G, Dau = HS.Dau;
  const Thi = (HS.Thi = {});
  let cur = 0, co = new Set(), luu = null, hen = 0, clk = 0, maCo = "", soLan = 0;
  const kCo = () => `l360:ar-f:${G.ma}`;
  // Giá trị mới nhất của câu i: đang sửa dở → đã cất trong máy chờ gửi → máy chủ đang giữ
  const gia = (i) => { const c = G.choGui(i); return luu && luu.i === i ? luu.v : c != null ? c : (G.cua(i) || {}).v; };
  const daLam = (i) => !!String(gia(i) || "").replace(/[?,]/g, "").trim();
  Thi.moi = () => ((cur = 0), (co = new Set()), (luu = null), HS.nho(kCo(), "[]"));
  Thi.dang = () => HS.tenMan() === "thi";
  const ve = () => { // số câu đã làm ở thanh đầu và ô vuông của từng câu
    const o = G.ord(), n = o.filter(daLam).length;
    [u.$("#nd"), u.$(".d-lam b", HS.lopDau)].forEach((e) => e && (e.textContent = `${n}/${o.length}`));
    if (Thi.dang()) u.$$(".thi-b [data-go]", HS.manEl()).forEach((b) => b.classList.toggle("xong", daLam(o[b.dataset.go])));
  };
  // Ghi câu đang sửa. Mất mạng thì bài nằm trong máy, em vẫn làm tiếp câu khác, có mạng là tự gửi
  Thi.cat = async () => {
    clearTimeout(hen);
    const s = luu, lan = ++soLan, bao = (t, c = "") => { const e = u.$("#sv"); if (e && lan === soLan) ((e.textContent = t), (e.className = "thi-s " + c)); if (c && HS.doc()) HS.bao("luu", `${HS.ic("matmang")}<span>${t}</span>`, { ms: 3500, cls: c === "loi" ? "xau" : "" }); }; // điện thoại hẹp: chỉ báo khi có chuyện
    luu = null;
    if (!s) return;
    const cham = setTimeout(async () => (await S.thu()) || bao("Mất mạng, máy đã giữ bài", "cho"), 3500);
    const ok = await G.gui(s.i, s.v);
    clearTimeout(cham);
    bao(ok ? "Đã lưu" : "Chưa lưu được", ok ? "" : "loi");
    ve();
  };
  ["pagehide", "visibilitychange"].forEach((x) => (x === "pagehide" ? window : document).addEventListener(x, () => (x === "pagehide" || document.hidden) && luu && Thi.cat()));
  const den = (k) => { Thi.cat(); cur = k; Thi.mo(true); };
  const luoi = (o) => `<div class="thi-l">${o.map((x, k) => `<button type="button" data-go="${k}" class="${k === cur ? "cur" : ""} ${daLam(x) ? "xong" : ""} ${co.has(x) ? "co" : ""}" aria-label="Câu ${k + 1}${daLam(x) ? ", đã làm" : ""}${co.has(x) ? ", đã đánh dấu" : ""}">${k + 1}</button>`).join("")}</div>`;
  // Điện thoại: danh sách câu mở thành hộp
  Thi.ds = () => { const o = G.ord(), h = HS.hop(`<h2>Đã làm ${o.filter(daLam).length} trên ${o.length} câu</h2>${luoi(o)}<div class="hop-nut">${HS.nut("", "Làm tiếp", "phu", "", "data-x")}${HS.nut("", "Rà soát và nộp", "chinh", "", "data-ra")}</div>`, { ten: "Các câu trong bài", tro: "[data-x]" }); u.$("[data-ra]", h.el).onclick = () => (h.tat(), setTimeout(Thi.ra, 0)); u.$$("[data-go]", h.el).forEach((b) => (b.onclick = () => (h.tat(), den(Number(b.dataset.go))))); };

  Thi.mo = (moi) => {
    const o = G.ord();
    if (maCo !== kCo() + G.tr) {
      maCo = kCo() + G.tr;
      try { co = new Set(JSON.parse(HS.nho(kCo()) || "[]")); } catch (e) {}
      cur = Math.max(0, o.indexOf(G.dungO())); // mở lại trang thì về đúng câu đang làm
      G.guiHet().then(ve);
    }
    if (cur >= o.length || cur < 0) cur = 0;
    const i = o[cur], q = G.Q[i];
    if (!moi && Thi.dang() && HS.manEl()._i === i) return;
    G.thay(i);
    G.dungO(i);
    HS.chuDe(A.cd(G.M), { nghiem: true });
    Dau.dung();
    const cuoi = cur + 1 >= o.length;
    const r = HS.man("thi man-hoi toi exam", `<div class="h-cuon"><div class="h-de"><article class="de ac-qbox"></article></div><div class="tl"></div></div>
      <aside class="thi-b"><p><b id="nd"></b> câu đã làm</p>${luoi(o)}${HS.nut("sub", "Rà soát và nộp", "phu")}</aside>
      <footer class="thi-d">${HS.nut("pv", "Câu trước", "phu", "lui", cur ? "" : "disabled")}<button type="button" class="nut phu thi-c ${co.has(i) ? "on" : ""}" id="flag" aria-pressed="${co.has(i)}">${HS.ic("dau")}<span>${co.has(i) ? "Đã đánh dấu" : "Đánh dấu"}</span></button><button type="button" class="nut phu thi-m" id="ds">${HS.ic("luoi")}<span>Các câu</span></button><span class="thi-s" id="sv" role="status"></span>${HS.nut("nx", cuoi ? (HS.doc() ? "Nộp bài" : "Rà soát và nộp") : "Câu sau", "chinh", cuoi ? "" : ">tiep")}</footer>`, { che: "mo", dau: true, vao: false });
    r._i = i;
    const c = HS.Cau.dung(r, q, {
      ord: G.pa(i), v: gia(i), so: `Câu ${cur + 1}`, gui: () => u.$("#nx", r).click(),
      doi: (v) => {
        luu = { i, v: v == null ? "" : v };
        u.$("#sv", r).textContent = "Đang lưu…";
        clearTimeout(hen);
        hen = setTimeout(Thi.cat, /^(essay|dien|maytu)$/.test(q.type) ? 900 : 150);
        ve();
      }
    });
    HS.don(() => c.huy());
    r._c = c;
    ve();
    u.$("#pv", r).onclick = () => den(cur - 1);
    u.$("#nx", r).onclick = () => (cur + 1 < o.length ? den(cur + 1) : Thi.ra());
    u.$("#sub", r).onclick = () => Thi.ra();
    u.$("#ds", r).onclick = () => Thi.ds();
    u.$("#flag", r).onclick = () => { co.has(i) ? co.delete(i) : co.add(i); HS.nho(kCo(), JSON.stringify([...co])); den(cur); };
    u.$$("[data-go]", r).forEach((b) => (b.onclick = () => den(Number(b.dataset.go))));
    dongHo();
  };
  function dongHo() {
    clearInterval(clk);
    const t0 = Math.min(...u.vals(G.moc()), S.now()), M = G.M;
    const lim = () => { const tot = Number(G.cfg().total) || 0, han = M.end && !M.late ? (G.M.end - t0) / 1000 : Infinity, x = Math.min(tot ? tot * 60 + (Number(G.ST.moreAll) || 0) + (Number(G.C.more) || 0) : Infinity, han); return isFinite(x) ? x : 0; };
    const f = () => {
      if (!Thi.dang()) return clearInterval(clk);
      const L = lim(), con = L - (S.now() - t0) / 1000;
      Dau.gio(con, L);
      if (L && con <= 0) (clearInterval(clk), Thi.cat().then(() => G.nop("Hết giờ: bài đã được nộp tự động.")));
    };
    f();
    clk = setInterval(f, 500);
  }
  // Bàn phím: 1–6 hoặc A–F chọn phương án, mũi tên trái phải sang câu, Enter sang câu kế
  document.addEventListener("keydown", (ev) => {
    if (!Thi.dang() || ev.defaultPrevented || ev.repeat || ev.ctrlKey || ev.metaKey || ev.altKey || ev.isComposing || u.$(".hop-n,.anh-n,.che-gs,.che-nghi,.menu-n") || /^(INPUT|TEXTAREA|SELECT)$/.test(ev.target.tagName)) return;
    const r = HS.manEl(), so = /^(?:Digit|Numpad)([1-6])$/.exec(ev.code || "") || /^([1-6])$/.exec(ev.key), n = so && !ev.shiftKey ? so[1] - 1 : /^[a-f]$/i.test(ev.key) ? "abcdef".indexOf(ev.key.toLowerCase()) : -1;
    if (n >= 0) return ev.preventDefault(), void (r._c && r._c.so(n));
    const b = ev.key === "ArrowLeft" ? u.$("#pv", r) : ev.key === "ArrowRight" || (ev.key === "Enter" && ev.target.tagName !== "BUTTON") ? u.$("#nx", r) : null;
    if (b && !b.disabled) (ev.preventDefault(), b.click());
  });
  // Rà soát trước khi nộp
  Thi.ra = () => {
    if (u.$(".hop-n:not(.ra)")) return; // bấm liền hai lần chỉ mở một bảng
    Thi.cat();
    const o = G.ord(), chua = o.filter((x) => !daLam(x)), thieu = o.filter((x) => daLam(x) && /^(tf|ghep|phanloai|chotrong)$/.test(G.Q[x].type) && /\?/.test(gia(x))), dd = o.filter((x) => co.has(x)), ds = (a) => `<div class="thi-l">${a.map((x) => `<button type="button" data-go="${o.indexOf(x)}">${o.indexOf(x) + 1}</button>`).join("")}</div>`;
    const h = HS.hop(`<h2>Rà soát trước khi nộp</h2>${chua.length ? `<p class="loi">Còn ${chua.length} câu chưa làm</p>${ds(chua)}` : `<p>Em đã làm đủ ${o.length} câu.</p>`}${thieu.length ? `<p>Câu chưa trả lời đủ ý</p>${ds(thieu)}` : ""}${dd.length ? `<p>Câu em đánh dấu xem lại</p>${ds(dd)}` : ""}<div class="hop-nut">${HS.nut("", "Làm tiếp", "phu", "", "data-x")}${HS.nut("", "Nộp bài", "chinh", "", "data-ok")}</div>`, { ten: "Rà soát", tro: ".hop-nut [data-x]" }); // con trỏ đứng ở "Làm tiếp": bấm Enter liền tay không nộp nhầm
    u.$("[data-ok]", h.el).onclick = () => (h.tat(), G.nop());
    u.$$("[data-go]", h.el).forEach((b) => (b.onclick = () => (h.tat(), den(Number(b.dataset.go)))));
  };
})();
