/* 360° Arena – máy học sinh: Phòng Thi. Một đồng hồ chung, tự lưu từng câu, đánh dấu, rà soát rồi mới nộp. Giao diện tĩnh, không nhạc, không nhân vật. */
(function () {
  const L360 = window.L360, u = L360.u, S = L360.store, A = L360.Arena, HS = L360.HS, G = HS.G, Dau = HS.Dau;
  const Thi = (HS.Thi = {});
  let cur = 0, co = new Set(), luu = null, hen = 0, clk = 0, maCo = "";
  const kCo = () => `l360:ar-f:${G.ma}`, daLam = (i) => !!G.cua(i) && !!G.cua(i).v.replace(/[?,]/g, "");
  Thi.moi = () => ((cur = 0), (co = new Set()), HS.nho(kCo(), "[]"));
  Thi.dang = () => HS.tenMan() === "thi";
  Thi.cat = async () => { clearTimeout(hen); const s = luu; luu = null; if (s) await G.gui(s.i, s.v); };
  const den = async (k) => { await Thi.cat(); cur = k; Thi.mo(true); };

  Thi.mo = (moi) => {
    const o = G.ord();
    if (maCo !== kCo()) { maCo = kCo(); try { co = new Set(JSON.parse(HS.nho(maCo) || "[]")); } catch (e) {} }
    if (cur >= o.length || cur < 0) cur = 0;
    const i = o[cur], q = G.Q[i];
    if (!moi && Thi.dang() && HS.manEl()._i === i) return;
    G.thay(i);
    HS.chuDe(A.cd(G.M), { nghiem: true });
    Dau.dung();
    const r = HS.man("thi hoi exam", `<article class="de ac-qbox"></article><div class="tl"></div>
      <aside class="thi-b"><p><b id="nd"></b> câu đã làm</p><div class="thi-l">${o.map((x, k) => `<button type="button" data-go="${k}" class="${k === cur ? "cur" : ""} ${daLam(x) ? "xong" : ""} ${co.has(x) ? "co" : ""}" aria-label="Câu ${k + 1}${daLam(x) ? ", đã làm" : ""}${co.has(x) ? ", đã đánh dấu" : ""}">${k + 1}</button>`).join("")}</div>${HS.nut("sub", "Rà soát và nộp", "phu")}</aside>
      <div class="dk">${HS.nut("pv", "Câu trước", "phu", "lui", cur ? "" : "disabled")}<button type="button" class="nut phu thi-c ${co.has(i) ? "on" : ""}" id="flag" aria-pressed="${co.has(i)}">${HS.ic("dau")}<span>${co.has(i) ? "Đã đánh dấu" : "Đánh dấu"}</span></button><span class="thi-s" id="sv" role="status"></span>${HS.nut("nx", cur + 1 < o.length ? "Câu sau" : "Rà soát và nộp", "chinh", ">tiep")}</div>`, { che: "dam", dau: true, vao: false });
    r._i = i;
    r.classList.add("co-dk");
    const c = HS.Cau.dung(r, q, {
      ord: G.pa(i), v: luu && luu.i === i ? luu.v : (G.cua(i) || {}).v, so: `Câu ${cur + 1}`,
      doi: (v) => {
        const sv = u.$("#sv", r);
        luu = { i, v };
        sv.textContent = "Đang lưu…";
        clearTimeout(hen);
        hen = setTimeout(async () => {
          const s = luu;
          luu = null;
          if (!s) return;
          const ok = await G.gui(s.i, s.v), e = u.$("#sv"), b = u.$(`[data-go="${o.indexOf(s.i)}"]`);
          if (e) e.textContent = ok ? "Đã lưu" : "Chưa lưu được";
          if (b && ok) b.classList.toggle("xong", daLam(s.i));
          dem();
        }, /^(essay|dien|maytu)$/.test(q.type) ? 900 : 150);
      }
    });
    HS.don(() => c.huy());
    r._c = c;
    const dem = () => { const n = o.filter(daLam).length, e = u.$("#nd"); if (e) e.textContent = `${n}/${o.length}`; const d = u.$(".d-lam b", HS.lopDau); if (d) d.textContent = `${n}/${o.length}`; };
    dem();
    u.$("#pv", r).onclick = () => den(cur - 1);
    u.$("#nx", r).onclick = () => (cur + 1 < o.length ? den(cur + 1) : Thi.ra());
    u.$("#sub", r).onclick = () => Thi.ra();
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
    if (!Thi.dang() || ev.defaultPrevented || ev.repeat || ev.ctrlKey || ev.metaKey || ev.altKey || ev.isComposing || u.$(".hop-n,.anh-n,.che-gs") || /^(INPUT|TEXTAREA|SELECT)$/.test(ev.target.tagName)) return;
    const r = HS.manEl(), so = /^(?:Digit|Numpad)([1-6])$/.exec(ev.code || "") || /^([1-6])$/.exec(ev.key), n = so && !ev.shiftKey ? so[1] - 1 : /^[a-f]$/i.test(ev.key) ? "abcdef".indexOf(ev.key.toLowerCase()) : -1;
    if (n >= 0) return ev.preventDefault(), void (r._c && r._c.so(n));
    const b = ev.key === "ArrowLeft" ? u.$("#pv", r) : ev.key === "ArrowRight" || (ev.key === "Enter" && ev.target.tagName !== "BUTTON") ? u.$("#nx", r) : null;
    if (b && !b.disabled) (ev.preventDefault(), b.click());
  });
  // Rà soát trước khi nộp
  Thi.ra = async () => {
    await Thi.cat();
    const o = G.ord(), chua = o.filter((x) => !daLam(x)), thieu = o.filter((x) => daLam(x) && /^(tf|ghep|phanloai|chotrong)$/.test(G.Q[x].type) && /\?/.test(G.cua(x).v)), dd = o.filter((x) => co.has(x)), ds = (a) => `<div class="thi-l">${a.map((x) => `<button type="button" data-go="${o.indexOf(x)}">${o.indexOf(x) + 1}</button>`).join("")}</div>`;
    const h = HS.hop(`<h2>Rà soát trước khi nộp</h2>${chua.length ? `<p class="canh">Còn ${chua.length} câu chưa làm</p>${ds(chua)}` : `<p>Em đã làm đủ ${o.length} câu.</p>`}${thieu.length ? `<p>Câu chưa trả lời đủ ý</p>${ds(thieu)}` : ""}${dd.length ? `<p>Câu em đánh dấu xem lại</p>${ds(dd)}` : ""}<div class="hop-nut">${HS.nut("", "Làm tiếp", "phu", "", "data-x")}${HS.nut("", "Nộp bài", "chinh", "", "data-ok")}</div>`, { ten: "Rà soát" });
    u.$("[data-ok]", h.el).onclick = () => (h.tat(), G.nop());
    u.$$("[data-go]", h.el).forEach((b) => (b.onclick = () => (h.tat(), (cur = Number(b.dataset.go)), Thi.mo(true))));
  };
})();
