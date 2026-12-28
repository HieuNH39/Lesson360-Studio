/* 360° Arena – máy học sinh: khu Tinh thông. Câu sai quay lại sau vài câu cho tới khi em làm đúng.
   Câu tiếp theo, số câu đã vững và độ cao đều lấy từ lõi (A.hangTinh, A.tinh); giữa hai câu, Tò He của em leo lên hoặc tụt nhẹ trong cảnh. */
(function () {
  const L360 = window.L360, u = L360.u, S = L360.store, A = L360.Arena, HS = L360.HS, G = HS.G, Hoi = HS.Hoi, Dau = HS.Dau;
  const Tinh = (HS.Tinh = {});
  let dangLeo = false, daBao = "", doi = false;
  Tinh.moi = () => ((dangLeo = false), (daBao = ""), Hoi.thoi());
  const nen = () => HS.chuDe(A.cd(G.M), { nghiem: !!G.cfg().calm });

  Tinh.mo = async () => {
    if (dangLeo || doi || Hoi.khoa().startsWith("tinh") || HS.tenMan() === "conlai") return;
    const T = G.tinh(), hang = A.hangTinh(G.ord(), T.kq, G.D()), k = `${G.ma}.${G.tr}`;
    if (!hang.length) return G.nop();
    // Hết một lượt đủ câu mà còn câu sai: dừng lại cho em thấy còn bao nhiêu
    if (!T.chua && T.con.length && daBao !== k) { daBao = k; if (T.con.length > 1 || T.tong > 3) return conLai(T, hang); }
    mo(hang[0], T);
  };
  async function mo(i, T) {
    const c = T.cau[i] || { lan: 0, sai: 0 }, q = G.Q[i], n = G.M.n, lan = T.kq.filter((x) => x.i === i && x.tr === G.tr).length, o = A.o(i, lan, n);
    if (o > A.O_MAX) { // hết chỗ ghi của lượt này: nộp rồi mở lượt kế, số câu đã vững vẫn giữ
      doi = true;
      await S.set(G.p(`done/${G.uid}/${G.tr}`), S.TS).catch(() => {});
      await S.update(G.p(`p/${G.uid}`), { try: G.tr + 1 }).catch((e) => console.warn(e));
      G.P = Object.assign({}, G.P, { try: G.tr + 1 });
      await G.taiBai();
      await G.taiKhoaCu();
      doi = false;
      return Tinh.mo();
    }
    // Bạn thả dây: loại sẵn một phương án sai ở đúng câu này. ctl/day = "câu,phương án,tên,giờ"
    const d = String(G.C.day || "").split(","), bo = d.length > 1 && Number(d[0]) === i && q.type === "mcq" && q.opts.length > 2 ? [Number(d[1])] : [];
    G.thay(o);
    nen();
    Dau.dung();
    Dau.cao(false, T);
    Hoi.mo({
      khoaMan: `tinh${G.tr}.${o}`, i, ord: G.pa(i, c.lan), v: HS.Cau.dau(q), cls: c.sai ? "quaylai" : "", bo,
      so: c.sai ? `${HS.ic("lap")} Câu quay lại, lần ${c.lan + 1}` : "",
      tra: (v) => G.tra(i, o, v),
      xong: (kq, v) => xong(i, kq, v, T, c)
    });
    if (bo.length) Hoi.dang().loi(`<p class="vp-d">${HS.ic("noi")}<span><b>${u.esc(d[2] || "Một bạn")}</b> thả dây cho em: bớt một phương án sai</span></p>`);
  }
  function xong(i, kq, v, T0, c) {
    const T = G.tinh(), q = G.Q[i], vung = (T.cau[i] || {}).vung, con = T.tong - T.vung, r = kq.r, tiep = () => leo(T0, T);
    let x;
    if (!A.tinhDuoc(q)) x = { ve: "cho", dau: A.ks(q.type) ? "Đã gửi ý kiến" : "Đã gửi", phu: q.type === "essay" ? "Thầy cô sẽ đọc câu này." : "Cảm ơn em đã góp ý.", tu: 1000 };
    else if (vung) x = c.sai ? { ve: "ok", lon: true, lo: true, dau: "Chinh phục được rồi!", phu: `Câu từng sai ${c.sai > 1 ? c.sai + " lần" : ""}, giờ em đã vững.`, tu: 1900 } : { ve: "ok", lo: true, dau: Hoi.DUNG[i % Hoi.DUNG.length], phu: con ? `Đã vững ${T.vung} câu, còn ${con} câu` : "Vững cả bài!", tu: 1250 };
    else {
      const y = q.type === "tf" && G.K[i] ? [...G.K[i].k].filter((z, j) => z === String(v)[j]).length : 0;
      x = { ve: r > 0 ? "mid" : "no", lo: false, lg: "", dau: r > 0 ? (y ? `Đúng ${y}/${q.opts.length} ý` : "Gần đúng rồi") : "Chưa đúng", phu: "Câu này sẽ quay lại sau vài câu.", tu: 0 };
    }
    Hoi.phanHoi(Object.assign(x, { r, nut: con ? "Đi tiếp" : "Lên đỉnh", tiep }));
    setTimeout(() => Dau.cao(true, T), 160);
  }

  /* ----- Cảnh leo giữa hai câu: nhân vật đi theo đường của chủ đề ----- */
  const NV = 168; // chiều cao nhân vật khi cỡ đường = 1 trên khung 1600×900
  async function leo(T0, T) {
    Hoi.thoi();
    const a = T0.vt, b = T.vt, trai = A.TRAI.findIndex((x) => x > T0.p + 1e-9 && x <= T.p + 1e-9), dinh = T.dinh, toiTrai = trai > 0 && !dinh;
    if (Math.abs(b - a) < 1e-4 || HS.yen() || !HS.canh || !HS.canh.vt) { if (toiTrai) baoTrai(trai); return HS.ve(true); }
    dangLeo = true;
    const len = b > a, r = HS.man("leo", `<div class="leo-nv"><div></div></div><div class="leo-c"><b>${len ? (toiTrai ? `Tới trại ${trai * 25}%` : dinh ? "Lên tới đỉnh!" : "Lên cao thêm") : "Tụt nhẹ một chút"}</b><span>${dinh ? `Vững cả ${T.tong} câu` : `Đã vững ${T.vung}/${T.tong} câu`}</span></div>`, { dau: true });
    const nv = u.$(".leo-nv", r), s = HS.song(nv.firstElementChild, G.P.av, len ? "leo" : "ngac");
    const dat = (p) => { const v = HS.canh.vt(p), h = Math.max(96, NV * v.k); nv.style.transform = `translate3d(${v.x.toFixed(1)}px,${v.y.toFixed(1)}px,0)`; nv.style.setProperty("--h", h.toFixed(0) + "px"); nv.style.setProperty("--l", v.huong < 0 && len ? -1 : 1); return v; };
    dat(a);
    HS.canh.nhin && HS.canh.nhin(a, 0);
    await HS.nghi(140);
    HS.am(len ? "len" : "xuong");
    HS.canh.nhin && HS.canh.nhin(b, 800);
    HS.canh.nhan && HS.canh.nhan(T.p);
    await new Promise((ok) => {
      const t0 = performance.now(), ms = len ? 820 : 620, f = (t) => { if (!r.isConnected) return ok(); const k = Math.max(0, Math.min(1, (t - t0) / ms)); dat(a + (b - a) * (len ? (k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2) : 1 - Math.pow(1 - k, 2))); k < 1 ? requestAnimationFrame(f) : ok(); };
      requestAnimationFrame(f);
    });
    if (r.isConnected && (toiTrai || dinh)) {
      const v = dat(b);
      s.doi("reo");
      HS.am(dinh ? "dich" : "trai");
      HS.no(v.x, v.y - 60, dinh ? 90 : 44, { manh: 1.1 });
      r.classList.add("mung");
      await HS.nghi(dinh ? 1700 : 1150);
    } else if (r.isConnected) (s.doi(len ? "vui" : "nghi"), await HS.nghi(200));
    dangLeo = false;
    HS.ve(true);
  }
  const baoTrai = (t) => HS.bao("trai", `${HS.ic("trai2")}<span>Em đã tới trại <b>${t * 25}%</b></span>`, { ms: 2400, cls: "tot" });

  /* ----- Còn phải chinh phục N câu ----- */
  function conLai(T, hang) {
    nen();
    Dau.dung();
    Dau.cao(false, T);
    const lop = G.ST.lop, r = HS.man("conlai", `<div class="cl"><p class="nhan">Xong một lượt đủ câu</p><h1>Còn phải chinh phục <b>${T.con.length} câu</b></h1><p>Em đã vững ${T.vung} trên ${T.tong} câu. Những câu dưới đây sẽ quay lại, phương án được đảo chỗ, cho tới khi em làm đúng.</p>
      <ol class="cl-d">${hang.filter((i) => T.con.includes(i)).slice(0, 8).map((i) => `<li><span>${u.esc(tom(A.plain(G.Q[i].q) || "Câu có hình"))}</span>${T.cau[i].sai > 1 ? `<em>đã thử ${T.cau[i].sai} lần</em>` : ""}</li>`).join("")}</ol>${lop && lop.n > 2 ? `<p class="cl-l">Cả lớp đã vững <b>${Math.round((lop.p || 0) * 100)}%</b>, mục tiêu ${Math.round((lop.g || 0.8) * 100)}%</p>` : ""}${HS.nut("di", "Chinh phục tiếp", "chinh", ">tiep")}</div><div class="cl-n" id="nv"></div>`, { che: "vua", dau: true });
    HS.song(u.$("#nv", r), G.P.av, "nghi");
    HS.am("mo");
    u.$("#di", r).onclick = () => { HS.man("leo", ""); HS.ve(true); };
    u.$("#di", r).focus({ preventScroll: true });
  }
  const tom = (s) => (s.length > 74 ? s.slice(0, 72).replace(/\s+\S*$/, "") + "…" : s);

  // Có bạn vừa thả dây
  HS.thaDay = (v) => {
    const d = String(v).split(",");
    if (G.DONE || d.length < 3 || S.now() - Number(d[3] || 0) > 60000) return;
    HS.am("nhan");
    HS.bao("day", `${HS.ic("noi")}<span><b>${u.esc(d[2])}</b> thả dây cho em. Lần tới gặp câu khó, một phương án sai sẽ được gạch sẵn.</span>`, { ms: 5200, cls: "tot" });
  };
})();
