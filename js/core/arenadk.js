/* 360° Arena – trang điều khiển trên máy (hoặc điện thoại) của thầy cô: #/phien/<mã>.
   Màn chiếu cho cả lớp nhìn; trang này cho riêng thầy cô: một thanh nút gọn, lưới học sinh, từng câu, nhật kí. Hai trang mở cùng lúc vẫn khớp nhau (js/core/arenahost.js). */
(function () {
  const L360 = window.L360;
  const u = L360.u;
  const S = L360.store;
  const A = L360.Arena;
  const { BG, Canh, Nhin, AHost: H } = L360;
  const ic = L360.icon;
  const esc = u.esc;
  const DK = (L360.ArenaDK = {});
  let E = null, D = null, ma = "", loc = "ten", tro = null, troK = "", nth = 0;
  const vn = BG.vn;
  const hm = (t) => (t ? new Date(t).toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit", second: "2-digit" }) : "");
  const pc = (c) => (c.n ? Math.round((c.sum / c.n) * 100) : null), muc = (p) => (p == null ? "" : p >= 70 ? "tot" : p >= 50 ? "vua" : "kem");
  const goi = (n) => String(n || "").replace(/ \(\d+\)$/, "").trim().split(/\s+/).pop();
  const upd = (o) => H.upd(o);
  const thay = (el, h) => {
    if (!el || el._h === h) return;
    el._h = h;
    const t = document.createElement("div");
    t.innerHTML = h;
    u.morph(el, t);
  };

  /** env: { root, listen, tick, thieu } do js/pages/arena.js đưa vào */
  let coMang = false;
  DK.mo = (code, env) => {
    E = env;
    if (!coMang) ((coMang = true), H.mang((v) => { const e = u.$("#dkM"); if (e) e.hidden = v; if (v) u.toast("Đã nối lại mạng.", "ok", 2500); }));
    ma = code;
    D = null;
    let dau = true, ky = null;
    H.open(ma, { control: true });
    E.root().innerHTML = `<p class="muted">Đang mở phòng…</p>`;
    // Mã sai hoặc phiên của người khác thì máy chủ từ chối, nhánh nghe bên dưới không báo gì: hỏi riêng một lần để còn trả lời thầy cô
    S.get(A.p(ma, "meta")).then((m) => m || (H.code() === ma && E.thieu()), (e) => /permission/i.test(`${(e || {}).code} ${(e || {}).message}`) && E.thieu());
    const son = A.every(() => D && D.meta && H.code() === ma && ve(), 180), to = A.every(() => D && D.meta && H.code() === ma && ve(), 1200);
    E.listen(A.p(ma), (v) => {
      D = v;
      if (!v || !v.meta) return E.thieu();
      D.code = ma;
      D.__n = ++nth;
      A.hyd(D);
      H.data(D);
      if (dau) ((dau = false), khung(), (ky = BG.suKien()));
      if (ky({ D, m: D.meta, rows: H.rows() }).some((x) => x.k === "dangroi" || x.k === "roi")) L360.AN && L360.AN.hieu("ra");
      khoaTuDong();
      Object.keys(D.p || {}).length > 60 ? to() : son();
    });
    E.tick(setInterval(() => D && D.meta && u.$(".dkt") && tich(), 1000));
  };
  DK.dong = () => (tro && tro.huy(), (tro = null), (troK = ""), H.close());

  // Khoá ở máy chủ khi em rời màn hình quá số lần cho phép (máy học sinh tự khoá trước, đây là chốt thứ hai)
  function khoaTuDong() {
    const c = D.meta.cfg || {};
    if (!c.guard || c.act !== "khoa" || A.isOver(D.meta)) return;
    u.entries(D.viol).forEach(([id, v]) => {
      const k = (D.ctl || {})[id] || {};
      if (Object.keys(v || {}).length - (k.free || 0) >= (c.nv || 3) && !k.lock) upd({ [`ctl/${id}/lock`]: true });
    });
  }
  const san = () => A.khu(D.meta) === "san";
  // Sân chơi: trang này cũng giữ được nhịp trận khi không mở màn chiếu
  function giuTro() {
    const k = san() && !A.isOver(D.meta) ? A.tro(D.meta) : "";
    if (k === troK) return tro && tro.capNhat();
    troK = k;
    if (tro) (tro.huy(), (tro = null));
    if (k && L360.San && L360.San.mo) L360.San.mo(null, "dan", { ma, lay: () => D }).then((x) => (troK === k ? ((tro = x), x.capNhat(), ve()) : x.huy())).catch((e) => console.warn(e));
  }

  function khung() {
    const m = D.meta, cf = m.cfg || {};
    E.root().innerHTML = `<div class="dkt"><header class="dkt-h"><a class="lui" href="#/lichsu"><i>‹</i>Phiên và báo cáo</a><div class="dkt-t"><h1>${esc(m.title)}</h1><p id="dkP"></p></div>
        ${cf.paper ? "" : `<button type="button" class="dkt-m" data-d="moi" title="Mời học sinh vào phòng"><span>Mã phòng</span><b>${ma.slice(0, 3)} ${ma.slice(3)}</b></button>`}<a class="btn" href="#/baocao/${ma}">${ic("chart")} Báo cáo</a>${m.kind === "live" ? `<a class="btn primary" target="_blank" href="arenachieu.html${A.qs(ma)}">${ic("panel")} Mở màn chiếu</a>` : ""}</header>
      <p class="dkt-mm" id="dkM" role="status" hidden>Mất mạng, đang nối lại. Bài các em đã gửi vẫn còn đủ.</p><section class="dkt-b" id="dkB"></section>${cf.paper ? L360.Quet.box(ma) : ""}
      <div class="dkt-2"><section class="dkt-l"><div id="dkQ"></div><header class="dkt-lh"><p id="dkN"></p><div class="vien" role="group" aria-label="Sắp xếp học sinh">${[["ten", "Theo tên"], ["giup", "Cần giúp trước"], ["diem", A.khu(m) === "tinh" ? "Theo số câu vững" : "Theo điểm"]].map(([k, t]) => `<button type="button" data-loc="${k}">${t}</button>`).join("")}</div></header><div class="dkt-g" id="dkG"></div></section>
        <aside class="dkt-r"><section><h2>Từng câu</h2><div class="dkt-c" id="dkC"></div><p class="dkt-cg">Bấm một câu để xem các em chọn gì</p></section><section><h2>Nhật kí</h2><div class="dkt-k" id="dkK" role="log"></div></section></aside></div></div>`;
    E.root().onclick = bam;
    E.root().onchange = doi;
  }

  /* ---------- Thanh nút: việc chính bên trái, việc phụ bên phải ---------- */
  function thanh(m, rows, st, cf) {
    const cho = m.status === "wait", het = A.isOver(m), gv = m.pace === "gv" && !san(), toc = m.mode === "toc", nha = m.kind === "home", N = rows.length, xong = rows.filter((r) => r.fin).length;
    const nut = (d, i, t, on = "") => `<button type="button" class="btn ${on ? "on" : ""}" data-d="${d}">${ic(i)} ${t}</button>`;
    const chinh = (d, t, off) => `<button type="button" class="nut" data-d="${d}" ${off ? "disabled" : ""}>${t}</button>`;
    if (het) return `<div class="dkt-n"><a class="nut" href="#/baocao/${ma}">Xem báo cáo</a><p>Phiên đã kết thúc</p></div><div class="dkt-p"><label class="dkt-s">Học sinh xem lại<select id="dkRv">${[[2, "Đề và đáp án"], [1, "Chỉ xem đề"], [0, "Không cho xem"]].map(([v, t]) => `<option value="${v}" ${m.review === v ? "selected" : ""}>${t}</option>`).join("")}</select></label>${m.set ? `<a class="btn" href="#/giao/${m.set}">${ic("home")} Giao về nhà</a>` : ""}</div>${toc && !nha && N ? chua(st) : ""}`;
    if (nha) return `<div class="dkt-n">${chinh("moi", "Gửi link cho lớp")}<p>${m.start && m.start > S.now() ? `Mở lúc ${u.fmtDateTime(m.start)}, hạn` : "Hạn nộp"} <b>${u.fmtDateTime(m.end)}</b>, <b>${xong}</b>/${m.ls ? Object.keys(m.ls).length : N} em đã nộp</p></div><div class="dkt-p">${nut("han", "cal", "Gia hạn")}${nut("ket", "flag", "Đóng bài")}</div>`;
    const v = san() && tro && tro.viec && tro.viec(), s = H.nextStep() || {};
    const trai = cho ? chinh("buoc", "Bắt đầu", !N) + `<p>${N ? `<b>${N}</b>${m.ls ? `/${Object.keys(m.ls).length}` : ""} bạn đã vào` : "Chờ các em vào phòng"}</p>`
      : m.status === "pause" ? chinh("tam", "Tiếp tục") + `<p>Đang tạm dừng</p>`
      : san() ? (v && v.ten ? chinh("tro", v.ten + (v.con > 0 && v.con < 100 ? ` (${Math.ceil(v.con)})` : ""), v.off) : "") + `<p>${A.tenKhu(m)} đang diễn ra</p>`
      : gv ? chinh("buoc", s.ten) + `<p>Câu <b>${(st.i || 0) + 1}</b>/${m.n}<b id="dkT" class="dkt-t2"></b></p>`
      : `${N && xong === N ? chinh("ket2", m.mode === "thi" ? "Kết thúc, xem kết quả" : "Kết thúc, trao giải") : ""}<p><b>${xong}/${N}</b> ${A.khu(m) === "tinh" ? "bạn đã lên đỉnh" : "bạn đã xong"}<b id="dkT" class="dkt-t2"></b></p>`;
    const i = st.i || 0, dk = [];
    if (!cho && m.status !== "pause") dk.push(nut("tam", "dung", "Tạm dừng"));
    if (!cho && gv && (st.open || {})[i] !== 2 && A.limitOf((D.q || {})[i] || {}, cf)) dk.push(nut("gio15", "clock", "+15 giây"));
    if (!cho && gv && !cf.paper) dk.push(nut("tu", "tua", st.auto ? "Tự chạy: bật" : "Tự chạy", st.auto));
    if (!cho && !gv && !san() && Number(cf.total)) dk.push(nut("phut", "clock", "+5 phút"));
    if (!cho && !gv && !cf.paper) { const l = H.canNhac().length; dk.push(nut("nhac", "bell", l ? `Nhắc ${l} bạn` : "Nhắc bạn")); }
    if (toc && N) dk.push(nut("goi", "nham", "Gọi ngẫu nhiên"));
    const nn = st.nhac, bai = Canh.ds(A.khu(m) === "tinh" ? "tinh" : "nhip");
    if (toc && !san() && !cf.calm) dk.push(`<label class="dkt-s">${ic("soundOn")}<select id="dkNh" aria-label="Nhạc trên màn chiếu"><option value="*" ${nn == null ? "selected" : ""}>Nhạc theo chủ đề</option>${bai.map((x) => `<option value="${x.id}" ${nn === x.id ? "selected" : ""}>${x.ten}</option>`).join("")}<option value="" ${nn === "" ? "selected" : ""}>Tắt nhạc</option></select></label>`);
    if (!cho) dk.push(nut("ket", "flag", "Kết thúc"));
    return `<div class="dkt-n">${trai}</div><div class="dkt-p">${dk.join("")}</div>`;
  }
  // Sau trận: chiếu lại các câu lớp sai nhiều để chữa
  const chua = (st) => {
    const l = H.hard(), qs = A.byQuestion(D, H.rows());
    return l.length ? `<div class="dkt-ch"><p><b>Chữa bài trên màn chiếu</b>, câu lớp sai nhiều đứng trước</p><div>${l.slice(0, 14).map((i, k) => `<button type="button" class="btn sm ${st.rv === k ? "on" : ""}" data-chua="${i}">Câu ${i + 1}, ${pc(qs[i])}%</button>`).join("")}${st.rv != null ? `<button type="button" class="btn sm" data-chua="">Về màn tổng kết</button>` : ""}</div></div>` : "";
  };

  /* ---------- Câu đang hỏi (thầy cô dẫn) ---------- */
  const cot = (c, mo) => {
    const q = c.q, k = String(c.key).split(","), mx = Math.max(1, c.tl || c.n);
    if (q.type === "essay") return `<p class="muted">Bài viết chấm ở Báo cáo.</p>`;
    if (q.type === "maytu") return A.may(c.goc);
    if (!A.choice(q.type) && q.type !== "tf" && q.type !== "khaosat") return `${mo ? `<p>Đáp án: <b>${esc(A.vText(q, c.key))}</b></p>` : ""}${c.tx ? `<div class="dkt-o">${u.entries(c.tx).sort((a, b) => b[1] - a[1]).slice(0, 8).map(([t, n]) => `<div class="${mo && A.ratio("dien", c.key, t) ? "d" : ""}"><b></b><span>${esc(t)}</span><i><u style="width:${(n / mx) * 100}%"></u></i><em>${n}</em></div>`).join("")}</div>` : ""}`;
    return `<div class="dkt-o">${q.opts.map((o, i) => { const d = !c.ks && (q.type === "tf" ? c.key[i] === "1" : k.includes(String(i))); return `<div class="${mo && d ? "d" : ""}"><b>${q.type === "tf" ? "abcdefgh"[i] : u.letter(i)}</b><span>${A.clean(o)}</span><i><u style="width:${(c.cnt[i] / mx) * 100}%"></u></i><em>${c.cnt[i]}${q.type === "tf" ? " chọn Đúng" : ""}</em></div>`; }).join("")}</div>`;
  };
  function cauNay(m, rows, st) {
    if (m.pace !== "gv" || san() || m.status === "wait" || A.isOver(m)) return "";
    const i = st.i || 0, c = A.byQuestion(D, rows)[i], mo = (st.open || {})[i] === 2;
    return c ? `<section class="dkt-q"><header><b>Câu ${i + 1}</b><span>${c.tl}/${rows.length} bạn đã trả lời${mo && c.n ? `, đúng ${pc(c)}%` : ""}</span></header><div class="ar-vq">${A.dien(A.clean(c.q.q))}</div>${cot(c, mo)}</section>` : "";
  }
  function xemCau(i) {
    const c = A.byQuestion(D, H.rows())[i], K = (D.key || {})[i] || {};
    u.modal(`<h2>Câu ${i + 1}</h2><p class="muted">${c.tl} em trả lời${c.n ? `, đúng ${pc(c)}%, trung bình ${BG.giay(c.ms / c.n)}` : ""}</p><div class="ar-vq">${A.dien(A.clean(c.q.q))}</div>${c.q.img ? `<img class="ar-img sm" src="${esc(c.q.img)}" alt="">` : ""}${cot(c, true)}${A.plain(K.e) ? `<p class="dkt-gt"><b>Giải thích.</b> ${A.clean(K.e)}</p>` : ""}`, { wide: true });
  }

  /* ---------- Lưới học sinh ---------- */
  // Điểm "cần giúp": rời màn hình, mất kết nối, kẹt câu, sai nhiều, lâu chưa làm thêm câu nào
  const canGiup = (r, m) => {
    const t = A.tinhTrang(r, m), l = r.items.filter((x) => x.v != null && x.r != null), sai = l.length >= 3 ? 1 - l.reduce((s, x) => s + x.r, 0) / l.length : 0;
    return (r.ctl.lock ? 9 : 0) + (t.k === "roi" ? 6 : t.k === "mat" ? 4 : 0) + (r.tinh && r.tinh.ket != null ? 3 : 0) + (sai > 0.5 ? 3 * sai : 0) + (!r.fin && r.last && S.now() - r.last > 120000 ? 2 : 0);
  };
  function o(r, m, ten) {
    const t = A.isOver(m) ? { k: r.fin ? "xong" : "lam" } : A.tinhTrang(r, m), T = r.tinh, cho = m.status === "wait", v = Nhin.roi(r, m);
    const tt = r.ctl.lock ? "Đang khoá" : t.k === "roi" ? `Rời ${BG.giay(t.lau)}` : t.k === "mat" ? "Mất kết nối" : cho ? "Đã vào" : T ? (T.dinh ? "Lên đỉnh" : T.ket != null ? `Kẹt câu ${T.ket + 1}` : A.chang(m) ? `Chặng ${T.trai + 1}, ${T.vung}/${T.tong} câu` : `${T.vung}/${T.tong} vững`) : r.fin ? "Xong" : m.pace === "gv" && !san() ? (r.items[(D.state || {}).i || 0].v != null ? "Đã gửi" : "Chưa gửi") : A.suaCuoi(m) && r.done >= m.n ? "Đang làm lại câu sai" : `${r.done}/${m.n} câu`;
    const bar = cho ? "" : `<span class="hsv-b">${T ? `<i class="d" style="width:${T.p * 100}%"></i>` : A.thanh(r, D).doan.map((q) => `<i class="${q.k}" style="width:${(q.w * 100).toFixed(2)}%"><u style="width:${Math.round(q.p * 100)}%"></u></i>`).join("")}</span>`;
    return `<button type="button" class="hsv" data-k="${r.uid}" data-hsv="${r.uid}" data-tt="${r.ctl.lock ? "khoa" : cho && t.k === "lam" ? "" : t.k}" title="${esc(r.show)}">${A.th(r.p.av, 44, { khung: "dau" })}<span class="hsv-t"><b>${esc(ten[r.uid])}</b>${bar}<small>${tt}${v.lan && t.k !== "roi" ? `, rời ${v.lan} lần` : ""}</small></span>${!cho && !T && m.mode === "toc" ? `<em>${vn(r.game)}</em>` : ""}</button>`;
  }
  const theThe = (r, m) => {
    if (!r) return;
    const cf = m.cfg || {}, T = r.tinh, het = A.isOver(m), v = Nhin.roi(r, m);
    const d = u.modal(`<div class="hsx"><div class="hsx-h">${A.th(r.p.av, 96, { khung: "than" })}<div><h2>${esc(r.show)}</h2><p class="muted">${cf.anon && r.name !== r.show ? `Tên thật ${esc(r.name)}. ` : ""}${r.p.dev ? `${esc(r.p.dev)}, ` : ""}vào lúc ${hm(r.p.at)}</p><p>${T ? `Đã vững <b>${T.vung}/${T.tong}</b> câu, sửa đúng <b>${T.sua}</b>` : `Đúng <b>${r.ok}</b>, sai <b>${r.wrong}</b>, chưa làm <b>${m.n - r.done}</b>`}${v.lan ? `. Rời màn hình <b>${v.lan}</b> lần, ${BG.giay(v.tong)}` : ""}</p></div></div>
      ${het || cf.paper ? "" : `<div class="hsx-n">${m.status !== "wait" && m.mode === "toc" ? `<button class="btn primary" data-x="goi">${ic("nham")} Mời trả lời</button>` : ""}${m.status !== "wait" && !r.fin ? `<button class="btn" data-x="nhac">${ic("bell")} Nhắc</button>` : ""}<button class="btn" data-x="khoa">${r.ctl.lock ? "Mở khoá bài" : "Khoá bài"}</button>${m.mode === "thi" ? `<button class="btn" data-x="more">Thêm 5 phút</button>` : ""}${m.status !== "wait" && !r.fin && !san() ? `<button class="btn" data-x="nop">Nộp bài thay em</button>` : ""}<button class="btn" data-x="ra">Mời ra${m.ls ? ", trả lại tên" : ""}</button></div>
      ${A.limitOf({}, cf) && m.mode === "toc" ? `<p class="hsx-l">Thời gian riêng cho em này (các bạn khác không biết)</p><div class="vien">${[[1, "Như cả lớp"], [1.5, "Gấp rưỡi"], [2, "Gấp đôi"]].map(([x, t]) => `<button data-tx="${x}" class="${(Number(r.ctl.x) || 1) === x ? "on" : ""}">${t}</button>`).join("")}</div>` : ""}
      ${Number(cf.team) ? `<p class="hsx-l">Đội</p><div class="vien">${(san() && L360.San ? L360.San.DOI : A.TEAMS.map((t) => ({ ten: t[0] }))).slice(0, cf.team).map((t, i) => `<button data-tm="${i}" class="${r.ctl.tm === i ? "on" : ""}">${t.ten}</button>`).join("")}</div>` : ""}`}</div>`);
    u.$$("[data-tx]", d.el).forEach((b) => (b.onclick = () => (d.close(), H.gioRieng(r, Number(b.dataset.tx)))));
    u.$$("[data-tm]", d.el).forEach((b) => (b.onclick = () => (d.close(), upd({ [`ctl/${r.uid}/tm`]: Number(b.dataset.tm) }))));
    u.$$("[data-x]", d.el).forEach((b) => (b.onclick = async () => {
      d.close();
      const x = b.dataset.x;
      if (x === "goi") H.pick(r.uid);
      if (x === "nhac") H.nhac([r.uid]);
      if (x === "khoa") H.khoa(r);
      if (x === "more") upd({ [`ctl/${r.uid}/more`]: (Number(r.ctl.more) || 0) + 300 });
      if (x === "nop") H.nopHo(r);
      if (x === "ra" && (await u.confirm(`Mời **${r.show}** ra khỏi phòng? Bài làm của em trong phiên này bị xoá.`, "Mời ra"))) H.moiRa(r);
    }));
  };

  /* ---------- Nhật kí ---------- vào, xong, rời màn hình; mới nhất ở trên */
  const VI = { tab: "chuyển thẻ khác", blur: "rời cửa sổ", fs: "thoát toàn màn hình", size: "thu nhỏ cửa sổ" };
  const kyRa = (rows, m) => {
    const l = [];
    rows.forEach((r) => {
      const t = `<b>${esc(A.short(r.show))}</b>`;
      l.push([r.p.at || 0, `${t} vào phòng`, "vao"]);
      if (r.fin) l.push([r.fin, `${t} ${r.tinh ? "đã lên đỉnh" : "đã xong"}`, "xong"]);
      r.viol.forEach((v) => l.push([v.t, `${t} ${VI[v.k] || "rời màn hình"}${v.back ? `, ${BG.giay(v.back - v.t)}` : r.fin || A.isOver(m) ? "" : ", <em>chưa quay lại</em>"}`, "roi"]));
    });
    return l.sort((a, b) => b[0] - a[0]).slice(0, 60).map(([t, h, k]) => `<p data-n="${k}">${BG.IC[k]}<span>${h}</span><time>${hm(t).slice(0, 5)}</time></p>`).join("") || `<p class="muted">Chưa có gì.</p>`;
  };

  /* ---------- Vẽ ---------- */
  function ve() {
    if (!u.$("#dkB")) return;
    const m = D.meta, rows = H.rows(), st = D.state || {}, cf = m.cfg || {}, het = A.isOver(m), khu = A.khu(m), ten = Nhin.ten(rows);
    H.work(rows);
    giuTro();
    thay(u.$("#dkP"), `<span class="bc-s ${het ? "" : "on"}">${het ? "Đã kết thúc" : m.status === "wait" ? "Đang chờ" : m.status === "pause" ? "Tạm dừng" : "Đang diễn ra"}</span>${A.tenKhu(m)}${m.kind === "home" ? ", giao về nhà" : khu === "nhip" && m.mode === "toc" ? (m.pace === "gv" ? ", thầy cô dẫn từng câu" : ", em tự làm") : ""}, ${m.n} câu${m.cls ? `, lớp ${esc(m.cls)}` : ""}`);
    if (!u.$("#dkB select:focus")) thay(u.$("#dkB"), thanh(m, rows, st, cf));
    thay(u.$("#dkQ"), cauNay(m, rows, st));
    const L = khu === "tinh" ? A.climb(rows, m) : null, c = A.caLop(rows, m), on = rows.filter((r) => A.tinhTrang(r, m).k !== "mat").length;
    thay(u.$("#dkN"), `<b>${rows.length}</b>${m.ls ? `/${Object.keys(m.ls).length}` : ""} học sinh${cf.paper || het || m.kind === "home" ? "" : `, ${on} đang trực tuyến`}${m.status === "wait" ? "" : L ? `. Cả lớp đã vững <b>${Math.round(L.cls * 100)}%</b>, mục tiêu ${Math.round(L.goal * 100)}%` : c.p == null ? "" : `. Cả lớp đúng <b>${c.p}%</b>`}`);
    u.$$("[data-loc]").forEach((b) => (b.classList.toggle("on", b.dataset.loc === loc), b.setAttribute("aria-pressed", b.dataset.loc === loc)));
    const xep = rows.slice().sort((a, b) => (loc === "giup" ? canGiup(b, m) - canGiup(a, m) : loc === "diem" ? 0 : 0) || (loc === "diem" ? 0 : goi(a.show).localeCompare(goi(b.show), "vi") || a.show.localeCompare(b.show, "vi")));
    const doi = Number(cf.team) && san() && L360.San && L360.San.DOI;
    thay(u.$("#dkG"), !rows.length ? `<div class="dkt-0"><b>${m.kind === "home" ? "Chưa em nào mở bài" : "Chưa có học sinh nào trong phòng"}</b><p>${m.kind === "home" ? "Gửi link hoặc mã phòng cho lớp, các em làm lúc nào cũng được trước hạn nộp." : cf.paper ? "Mở điện thoại quét thẻ để bắt đầu." : `Các em mở ${esc(A.diaChi())} rồi nhập mã ${ma.slice(0, 3)} ${ma.slice(3)}.`}</p></div>`
      : doi ? doi.slice(0, cf.team).map((t, i) => `<div class="dkt-d" style="--tm:${t.m}"><h3>${t.ten} <small>${rows.filter((r) => r.ctl.tm === i).length} bạn</small></h3><div>${xep.filter((r) => r.ctl.tm === i).map((r) => o(r, m, ten)).join("")}</div></div>`).join("") : xep.map((r) => o(r, m, ten)).join(""));
    thay(u.$("#dkC"), A.byQuestion(D, rows).map((x) => { const p = pc(x); return `<button type="button" class="${muc(p)}" data-cau="${x.i}" title="Câu ${x.i + 1}: ${x.tl} em trả lời"><b>${x.i + 1}</b><span>${x.ks ? x.tl : p == null ? "–" : p + "%"}</span></button>`; }).join(""));
    thay(u.$("#dkK"), kyRa(rows, m));
    tich();
  }
  // Mỗi giây: đồng hồ
  function tich() {
    const m = D.meta, e = u.$("#dkT");
    if (!e || m.status !== "run") return;
    const g = Nhin.gio(D), t = g.cau != null ? `${Math.ceil(g.cau)} giây` : g.tran != null && m.pace !== "gv" ? `còn ${Math.floor(g.tran / 60)}:${u.pad(Math.floor(g.tran % 60))}` : "";
    if (e.textContent !== t) e.textContent = t;
  }

  /* ---------- Bấm ---------- */
  const VIEC = {
    buoc: () => H.step(),
    tam: () => H.pause(),
    tro: async () => {
      const v = tro && tro.viec && tro.viec();
      if (!v || v.off) return;
      if (v.hoi && !(await u.confirm(typeof v.hoi === "string" ? v.hoi : "Làm bước này cho cả lớp?", v.ten))) return;
      tro.lam(v.k);
    },
    gio15: () => H.more(15),
    phut: () => H.moreAll(300).then(() => u.toast("Đã thêm 5 phút cho cả lớp.", "ok")),
    tu: () => H.setAuto(!(D.state || {}).auto),
    nhac: () => H.nhac(),
    goi: () => H.pick(),
    ket: async () => (D.meta.kind === "home" ? (await u.confirm("Đóng bài ngay bây giờ? Em nào chưa nộp sẽ **không** làm tiếp được.", "Đóng bài")) && H.end() : H.hoiKet()),
    ket2: () => H.end(),
    moi: () => L360.ArenaTao.chiaSe(ma, D.meta),
    han: () => {
      const iso = (t) => new Date(t - new Date(t).getTimezoneOffset() * 60000).toISOString().slice(0, 16), d = u.modal(`<h2>Gia hạn bài về nhà</h2><form class="col" style="gap:12px"><label class="field">Hạn nộp mới<input type="datetime-local" value="${iso(Math.max(D.meta.end || 0, S.now()) + 864e5)}"></label><button class="btn primary">Lưu hạn nộp</button></form>`);
      u.$("form", d.el).onsubmit = (e) => {
        e.preventDefault();
        const t = new Date(u.$("input", d.el).value).getTime();
        if (!t || t <= S.now()) return u.toast("Hạn nộp phải sau bây giờ.", "bad");
        d.close();
        upd({ "meta/end": t });
        S.update("arena", { [`idx/${D.meta.uid}/${ma}/end`]: t }).catch(() => {});
      };
    }
  };
  function bam(e) {
    const q = (s) => e.target.closest(s);
    let b;
    if ((b = q("[data-d]"))) return !b.disabled && VIEC[b.dataset.d] && VIEC[b.dataset.d]();
    if ((b = q("[data-loc]"))) return (loc = b.dataset.loc), ve();
    if ((b = q("[data-chua]"))) return H.reviewAt(b.dataset.chua === "" ? null : Number(b.dataset.chua));
    if ((b = q("[data-cau]"))) return xemCau(Number(b.dataset.cau));
    if ((b = q("[data-hsv]"))) return theThe(H.rows().find((r) => r.uid === b.dataset.hsv), D.meta);
  }
  function doi(e) {
    if (e.target.id === "dkRv") upd({ "meta/review": Number(e.target.value), "meta/status": "end" });
    if (e.target.id === "dkNh") (H.nhacNen(e.target.value === "*" ? null : e.target.value), e.target.blur());
  }
})();
