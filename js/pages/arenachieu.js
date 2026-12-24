/* 360° Arena – màn chiếu 16:9 (mở từ trang điều khiển, dùng tài khoản giáo viên trên cùng trình duyệt).
   Cảnh 3D của chủ đề luôn hiện; mỗi học sinh vào phòng là một nhân vật trên sân khấu (js/core/sankhau.js).
   Thầy cô điều khiển ngay tại đây: phím cách hoặc bút trình chiếu để sang bước tiếp theo. */
(function () {
  const L360 = window.L360;
  const u = L360.u;
  const S = L360.store;
  const A = L360.Arena;
  const { CD, SK, AHost: H } = L360;
  const app = u.$("#app");
  const snd = L360.sound;
  document.documentElement.classList.add("arena-dark", "arena-proj");
  const ma = (u.qs("ma") || "").replace(/\D/g, "").slice(0, 6);
  const num = `${ma.slice(0, 3)} ${ma.slice(3)}`;
  const vn = (x) => Math.round(x).toLocaleString("vi-VN");
  let D = null, sig = "", sOn = false, nth = 0;

  /* ---------- Khung 1600×900 ---------- */
  app.innerHTML = `<div class="pj"><div class="pj-m" id="pm"></div><div class="sk" id="sk"></div><div class="pj-f" id="pf"></div><div class="pj-h" id="ph"></div><div class="pj-o" id="po"></div><div class="pj-t" id="pt"></div></div>`;
  const pj = u.$(".pj"), pm = u.$("#pm"), pf = u.$("#pf"), ph = u.$("#ph"), po = u.$("#po"), pt = u.$("#pt");
  const fit = () => {
    const k = Math.min(innerWidth / 1600, innerHeight / 900);
    pj.style.transform = `translate(${(innerWidth - 1600 * k) / 2}px,${(innerHeight - 900 * k) / 2}px) scale(${k})`;
  };
  const cur = {};
  // Chỉ sửa phần đã đổi: ảnh không tải lại, thanh chạy liền mạch
  const put = (el, k, h) => {
    if (cur[k] === h) return false;
    cur[k] = h;
    const t = document.createElement("div");
    t.innerHTML = h;
    u.morph(el, t);
    return true;
  };
  let gon = false; // cảnh trò chơi thu về bên trái, chừa cột bảng xếp hạng
  const TL = 0.722, TX = 18, TY = 28; // tỉ lệ và chỗ đặt của cảnh khi thu gọn (khớp với .gon trong arenachieu.css)
  const show = (cls, h, actors, o = {}) => {
    const c = `pj ${cls} ${gon ? "gon" : ""} ${cfg().calm ? "calm" : ""}`;
    if (gon) h = `<div class="canh">${h}</div>${cotBxh(D.meta, H.rows())}`;
    if (pj.className !== c) pj.className = c;
    const ch = put(pm, "m", h);
    put(pf, "f", o.front || "");
    put(ph, "h", D && D.meta ? dau() : "");
    SK.set(actors || [], Object.assign({ chu: gon ? 1.3 : 1 }, o));
    veThe();
    return ch;
  };
  const note = (t, d) => show("mid", `<h1>${t}</h1><p>${d}</p>`);
  const cfg = () => (D && D.meta && D.meta.cfg) || {};
  const play = (n, ...a) => sOn && !cfg().calm && snd[n] && snd[n](...a);
  const burst = (n) => !cfg().calm && CD.burst(n);

  /* ---------- Dùng chung ---------- */
  let names = {}, ten1 = {}; // ten1: chỉ tên gọi, dùng khi chỗ đứng hẹp
  const setNames = (rows) => {
    const c = {}, c1 = {}, goi = (r) => String(r.show || "").trim().split(/\s+/).pop().slice(0, 9);
    ten1 = {};
    rows.forEach((r) => (c1[goi(r)] = (c1[goi(r)] || 0) + 1));
    rows.forEach((r) => c1[goi(r)] === 1 && (ten1[r.uid] = goi(r)));
    names = {};
    rows.forEach((r) => ((names[r.uid] = A.short(r.show)), (c[names[r.uid]] = (c[names[r.uid]] || 0) + 1)));
    rows.forEach((r) => c[names[r.uid]] > 1 && r.show !== names[r.uid] && (names[r.uid] += ` ${r.show.trim()[0]}.`));
  };
  const joinOrder = (rows) => rows.slice().sort((a, b) => (a.p.at || 0) - (b.p.at || 0) || (a.uid < b.uid ? -1 : 1));
  const MAX = 60;
  // Quá 60 bạn: người mới đứng vào chỗ người vào sớm nhất, ai cũng được thấy mình
  const stage = (rows) => {
    const l = joinOrder(rows);
    if (l.length <= MAX) return l;
    const o = [];
    l.forEach((r, i) => (o[i % MAX] = r));
    return o;
  };
  const actor = (r, p, o = {}) => Object.assign({ id: r.uid, av: r.p.av || "robot", ten: names[r.uid], ten2: ten1[r.uid], du: r.show }, p, o);
  const strip = (rows, o = {}) => {
    const l = stage(rows), p = SK.strip(l.length, o.x0 || 60, o.x1 || 1540, o.y || 886, o.s || 0.52);
    return l.map((r, i) => actor(r, p[i], Object.assign({ name: false, z: 400 + i }, o.f ? o.f(r) : {})));
  };
  // Mỗi cảnh báo phần giữa của thanh trên; thanh trên do dau() dựng, có đủ nút điều khiển nên thầy cô không phải sang trang khác
  let HD = "";
  const head = (m, mid = "", r = "") => ((HD = mid + r), "");
  const code = (m) => ((m.cfg || {}).paper || A.isOver(m) ? "" : `<span class="chip">Mã <b class="ar-num">${num}</b></span>`);
  const diem = (r) => (A.kc(D.meta) === "kho" ? `${r.gem || 0} viên` : vn(r.game));
  const bar = (p, cls = "") => `<div class="tien ${cls}"><i style="transform:scaleX(${Math.max(0, Math.min(1, p))})"></i></div>`;
  const medal = [1, 2, 3].map((i) => `<img class="mdl" src="assets/arena/do-hc${i}.svg" alt="Hạng ${i}">`);
  const HV = { "🔥": "em-lua", "🛠️": "hh-vm", "🚀": "hh-p10", "⚡": "hh-nh", "🎯": "hh-td" }; // hình của các danh hiệu
  let rankOld = {}, rankNew = {};
  const markRank = (rows) => ((rankOld = rankNew), (rankNew = Object.fromEntries(rows.map((r, i) => [r.uid, i]))));
  const top = (rows, n) => {
    const kho = A.kc(D.meta) === "kho", v = (r) => (kho ? r.gem || 0 : r.game), mx = Math.max(1, ...rows.map(v));
    return `<ol class="top">${rows.slice(0, n).map((r, i) => `<li data-k="${r.uid}" data-hs="${r.uid}" class="${rankOld[r.uid] > i ? "len" : ""}"><b class="ar-num">${medal[i] || i + 1}</b>${A.av(r.p.av, 56)}<span class="ellipsis">${u.esc(names[r.uid])}${A.star(r.again)}</span><i style="transform:scaleX(${v(r) / mx})"></i><em class="ar-num">${kho ? `${r.gem || 0}<img src="assets/arena/do-ngoc0.svg" alt="viên">` : vn(r.game)}</em></li>`).join("")}</ol>`;
  };
  const teamBars = (m, rows, big) => {
    const t = A.teams(rows, m), mx = Math.max(1, ...t.map((x) => x.s));
    return `<ol class="top doi ${big ? "big" : ""}">${t.map((x, i) => `<li data-k="t${x.i}" style="--tm:${x.mau}"><b class="ar-num">${i + 1}</b><span class="ellipsis">${x.icon} ${x.ten}<small>${x.n} bạn</small></span><i style="transform:scaleX(${x.s / mx})"></i><em class="ar-num">${vn(x.s)}${A.unit(m)}</em></li>`).join("")}</ol>`;
  };
  const prog = (m, rows) => rows.reduce((s, r) => s + r.done, 0) / (rows.length * m.n || 1);
  const themeImg = (id) => `assets/arena/${id}.webp`;
  const th = () => CD.get(cfg().th || "vutru").id;

  /* ================= PHÒNG CHỜ ================= */
  const MASCOT = [["robot", "@04"], ["gau", "@02"], ["teu", "@07"]];
  const luat = (m) => {
    const k = A.kc(m), c = m.cfg || {}, l = k ? A.KC[k].luat.slice() : [];
    if (k === "trum") l[0] = `Cả lớp cùng hạ <b>${A.TRUM[th()]}</b>!`;
    if (k === "dinh") l[2] = `Mục tiêu: cả lớp nắm vững <b>${c.goal || 80}%</b> nội dung.`;
    if (k === "dua" && c.team) l[0] = "Điểm của cả đội đẩy thuyền rồng đi xa.";
    if (c.tg === "khong" && k !== "dinh") l.push("Không tính nhanh chậm, em cứ đọc kĩ.");
    if (A.va(m)) l.push("Làm xong được sửa câu sai để thêm điểm.");
    if (c.pw && m.pace !== "gv" && !c.paper) l.push(c.pw === 2 ? `Cứ đúng <b>${A.PWN} câu</b>, em nhận một vật phẩm.` : "Cứ 3 câu trả lời, em nhận một vật phẩm.");
    return l;
  };
  function lobby(m, rows) {
    const c = m.cfg || {}, N = rows.length, k = A.kc(m), t = Number(c.team) ? A.teams(rows, m).sort((a, b) => a.i - b.i) : [];
    const ls = luat(m), tip = ls.length ? ls[Math.floor(Date.now() / 6000) % ls.length] : "Vào phòng, đọc kĩ hướng dẫn rồi chờ hiệu lệnh.";
    const link = A.link(ma), quet = new URL(`arena.html#/quet/${ma}`, location.href.split("#")[0]).href;
    const moi = c.paper
      ? `<section class="treo the"><ol><li><b>1</b>Lấy thẻ đúng số của em.</li><li><b>2</b>Xoay để chữ em chọn nằm trên cùng.</li><li><b>3</b>Giơ thẳng thẻ, tay không che ô đen.</li></ol><div class="qr">${u.qr(quet, 8)}<span>Thầy cô quét để mở máy ảnh</span></div></section>`
      : `<section class="treo"><div class="treo-1"><p><i>1</i>Mở trang</p><b class="${A.diaChi().length > 24 ? "" : "to"}">${A.diaChi().replace(/([/.])/g, "$1<wbr>")}</b><button data-a="cl">${IC.chep}Chép link</button></div><div class="treo-2"><p><i>2</i>Nhập mã phòng <button data-a="cm" aria-label="Chép mã" title="Chép mã">${IC.chep}</button></p><div class="ma ar-num">${num}</div></div><div class="qr">${u.qr(link, 8)}<span>hoặc quét mã</span></div></section>`;
    const s = H.nextStep() || {};
    const hang = `<div class="vao">${c.paper ? "<span></span>" : `<div class="tu-bd"><span>Hẹn giờ</span>${[1, 2, 3, 5].map((x) => `<button data-a="hen" data-i="${x}" title="Tự bắt đầu sau ${x} phút" class="${hen === x ? "on" : ""}">${x}</button>`).join("")}<span>phút</span></div>`}<button class="nut-to" data-a="step" ${s.off ? "disabled" : ""}>BẮT ĐẦU<i id="hen"></i></button><div class="dem-n"><b class="ar-num" data-n="${N}">${N}${m.ls ? `<small>/${Object.keys(m.ls).length}</small>` : ""}</b><span>${c.paper ? "thẻ trong lớp" : N ? "bạn đã vào" : "đang chờ học sinh"}</span></div></div>`;
    const bien = `<div class="bien"><img src="${k ? ((c.gm === 0 || c.gk === 0) && k === "dua" ? "assets/arena/lg-arena.webp" : A.LGO(k)) : "assets/arena/lg-thi.webp"}" alt="${k ? A.KC[k].ten : "Phòng Thi"}"><p>${m.n} câu${Number(c.total) && m.pace !== "gv" ? ` · ${c.total} phút` : A.limitOf({}, c) ? ` · ${A.limitOf({}, c)} giây mỗi câu` : ""}</p></div><p class="meo" data-k="${u.hash(tip)}"><b>Mẹo</b><span>${tip}</span></p>`;
    let act = [], zone = "";
    if (t.length) {
      const w = 1520 / t.length;
      zone = `<div class="co">${t.map((x, i) => `<div style="left:${40 + w * i}px;width:${w}px;--tm:${x.mau}"><span>${x.icon} ${x.ten} <b class="ar-num">${x.n}</b></span></div>`).join("")}</div>`;
      t.forEach((x, i) => {
        const l = joinOrder(x.r).slice(-Math.floor(MAX / t.length)), p = SK.crowd(l.length, 50 + w * i, 30 + w * (i + 1), 590, 856, 1);
        l.forEach((r, j) => act.push(actor(r, p[j])));
      });
      const l = joinOrder(rows.filter((r) => r.ctl.tm == null)).slice(0, 6);
      l.forEach((r, j) => act.push(actor(r, { x: 800 + (j - (l.length - 1) / 2) * 130, y: 880, s: 0.8, w: 120 })));
    } else {
      const l = stage(rows), p = SK.crowd(l.length, 50, 1550, 500, 856, 1.6);
      act = l.map((r, i) => actor(r, p[i]));
    }
    // Chưa có ai: ba nhân vật dẫn trò đứng chờ để màn hình không trống
    if (!N) MASCOT.forEach(([id, av], i) => act.push({ id: "m-" + id, av, ten: "", x: 800 + (i - 1) * 240, y: i === 1 ? 862 : 836, s: i === 1 ? 1.5 : 1.25 }));
    show("lobby" + (t.length ? " tm" : ""), bien + moi + hang + zone, act);
  }

  /* ================= CÂU HỎI (giáo viên dẫn nhịp) ================= */
  // Cỡ chữ lớn nhất mà cả câu hỏi vẫn nằm gọn trong khung; chỉ tính lại khi nội dung đổi
  let fitKey = "";
  function fitText(key) {
    const e = u.$(".qs");
    if (!e) return;
    const go = () => {
      let k = 1;
      for (; k > 0.42; k -= 0.06) {
        e.style.setProperty("--z", k.toFixed(2));
        if (e.scrollHeight <= e.clientHeight + 1 && ![...e.querySelectorAll(".ar-opt .tx")].some((x) => x.scrollWidth > x.clientWidth + 2) && ![...e.querySelectorAll(".qc")].some((x) => x.scrollHeight > x.clientHeight + 2)) break;
      }
      e._z = k;
    };
    if (fitKey === key) return e._z && e.style.setProperty("--z", e._z.toFixed(2));
    fitKey = key;
    go();
    u.$$("img", e).forEach((im) => !im.complete && (im.onload = go));
  }
  const qnum = (m, i) => `<span class="chip dam">Câu <b class="ar-num">${i + 1}/${m.n}</b></span>`;
  function ask(m, rows, i) {
    const cf = m.cfg || {}, q = A.norm((D.q || {})[i] || {}), n = rows.filter((r) => r.items[i].v != null).length;
    const own = q.type === "essay" || q.type === "dien" || q.type === "maytu";
    const body = own ? `<p class="tren">Trả lời trên máy của em</p>` : q.type === "tf" ? `<div class="ys">${q.opts.map((o, k) => `<p><b>${"abcdefgh"[k]})</b> ${A.clean(o)}</p>`).join("")}</div>` : A.answers(q, { off: true });
    const the = cf.paper ? `<div class="the-so">${rows.slice().sort((a, b) => a.uid.localeCompare(b.uid)).map((r) => `<span class="${r.items[i].v != null ? "on" : ""}">${Number(r.uid.slice(2))}</span>`).join("")}</div>` : "";
    show("ask", `${head(m, "", `${qnum(m, i)}<span class="chip dam"><b class="ar-num">${n}/${rows.length}</b> ${cf.paper ? "thẻ đã quét" : "đã trả lời"}</span>${A.limitOf(q, cf) ? `<div class="dong"><svg viewBox="0 0 44 44"><circle cx="22" cy="22" r="19"/><circle id="tb" cx="22" cy="22" r="19" pathLength="100"/></svg><b class="ar-num" id="tm"></b></div>` : ""}`)}<div class="qs"><div class="qc">${A.head(q)}</div>${body}</div>${the}`,
      cf.paper ? [] : strip(rows, { f: (r) => ({ cls: r.items[i].v != null ? "xong" : "cho" }) }), { ms: 600, drop: false });
    fitText("a" + i);
  }
  function answered(m, rows, i, rv) {
    const cf = m.cfg || {}, q = A.norm((D.q || {})[i] || {}), c = A.byQuestion(D, rows)[i], K = (D.key || {})[i] || {};
    const side = rv || c.ks ? "" : m.mode === "toc" && cf.lb !== false ? mini(m, rows) : "";
    const pc = c.n ? u.pct(c.sum, c.n) : 0;
    const ans = q.type === "essay" ? "" : q.type === "maytu" ? A.may(c.goc) : q.type === "khaosat" ? A.answers(q, { off: true, cnt: c.cnt, total: c.tl }) : rv && anDa ? A.answers(q, { off: true }) : A.answers(q, { key: c.key, off: true, cnt: A.choice(q.type) ? c.cnt : null, total: c.n, exps: null });
    show((rv && anDa ? "ask" : "ask done") + (side ? " co-ben" : ""), `${head(m, "", `${rv ? `<span class="chip dam">Chữa bài ${rv}</span>` : ""}${qnum(m, i)}${c.ks ? `<span class="chip dam"><b class="ar-num">${c.tl}</b> bạn trả lời</span>` : q.type === "essay" ? "" : `<span class="chip dam ${pc >= 70 ? "tot" : pc < 50 ? "kem" : ""}"><b class="ar-num">${pc}%</b> trả lời đúng</span>`}`)}<div class="qs"><div class="qc">${A.head(q, { open: false })}</div>${ans}${q.type === "tf" && !(rv && anDa) ? `<p class="tfs">${q.opts.map((_, k) => `<span>${"abcdefgh"[k]}) <b>${u.pct(c.key[k] === "1" ? c.cnt[k] : c.n - c.cnt[k], c.n)}%</b> đúng</span>`).join("")}</p>` : ""}${cf.exp !== false && A.plain(K.e) && !(rv && anDa) ? `<div class="gt"><b>Giải thích.</b> ${A.clean(K.e)}</div>` : ""}</div>${side ? `<aside class="ben">${side}</aside>` : ""}`,
      cf.paper || rv ? [] : strip(rows), { ms: 600, drop: false });
    fitText((rv ? (anDa ? "h" : "r") : "b") + i);
  }
  // Ô nhỏ bên phải khi công bố đáp án
  function mini(m, rows) {
    const k = A.kc(m), team = Number(cfg().team);
    if (k === "trum") {
      const b = A.boss(rows, m);
      return `<h2>${A.TRUM[th()]}</h2><div class="trum-n ${b.dead ? "guc" : ""}">${trumV(th(), b)}</div><div class="mau">${bar(b.left, "do")}<b class="ar-num">${b.dead ? "Đã bị hạ!" : `Còn ${Math.max(1, Math.round(b.left * 100))}% máu`}</b></div>`;
    }
    if (k === "dat") return `<h2>Bản đồ</h2>${landSvg(A.land(rows, m), 430, 300)}${teamBars(m, rows)}`;
    if (k === "dinh") {
      const c = A.climb(rows, m);
      return `<h2>Chinh phục đỉnh</h2>${ring(c)}<p class="ben-p">${c.ok ? "Cả lớp đã đạt mục tiêu!" : `Mục tiêu ${Math.round(c.goal * 100)}%`}</p>`;
    }
    if (k === "tranh") return `<h2>Mảnh ghép</h2>${picture(m, rows, 430, 290)}<p class="ben-p">${A.puzzle(rows, m, ma).k}/${A.puzzle(rows, m, ma).N} mảnh đã lật</p>`;
    if (k === "keoco") return `<h2>Kéo co</h2>${teamBars(m, rows, 1)}<div class="can nho"><i style="transform:scaleX(${(1 - A.day(rows, m).d) / 2})"></i></div>${top(rows, 4)}`;
    if (k === "xay") return `<h2>Xây thành</h2>${teamBars(m, rows, 1)}`;
    return `<h2>Bảng xếp hạng</h2>${team ? teamBars(m, rows) + top(rows, Math.max(2, 6 - team)) : top(rows, 6)}`;
  }

  /* ================= CÁC CẢNH TRẬN ================= */
  const clock = () => (Number(cfg().total) && D.meta.pace !== "gv" ? `<span class="chip dam gio">⏱ <b class="ar-num" id="tx"></b></span>` : "");
  const state = (m, rows) => {
    const dn = rows.filter((r) => r.fin).length;
    return m.pace === "gv" ? qnum(m, (D.state || {}).i || 0) : `<span class="chip dam"><b class="ar-num">${dn}/${rows.length}</b> đã xong</span>`;
  };
  function dua(m, rows) {
    markRank(rows);
    if (Number(cfg().team)) return thuyen(m, rows);
    const x0 = 120, x1 = 1390, y0 = gon ? 112 : 212, y1 = 874, l = rows.length > 45 ? rows.slice(0, 45) : rows;
    const R = SK.race(l, m, x0, x1, y0, y1);
    show("dua", `${head(m, "", code(m) + state(m, rows) + clock())}<div class="dan">${rows.filter((r) => r.game > 0).slice(0, gon ? 0 : 5).map((r, i) => `<div data-k="${r.uid}" data-hs="${r.uid}" class="d${i + 1}"><b>${medal[i] || i + 1}</b>${A.av(r.p.av, 58)}<p><span class="ellipsis">${u.esc(names[r.uid])}${A.star(r.again)}</span><em class="ar-num">${diem(r)}</em></p></div>`).join("")}</div><div class="duong" style="top:${y0 - 6}px;height:${y1 - y0 + 12}px;--l:${R.h}px"></div><img class="cong" src="assets/arena/cong.svg" alt="">`,
      l.map((r, i) => actor(r, R.pos[r.uid], { cls: r.game > 0 && i < 3 ? `hg${i + 1}` : "", vui: !!r.fin && i < 3 })), { ms: 1200 });
  }
  function thuyen(m, rows) {
    const t = A.teams(rows, m).sort((a, b) => a.i - b.i), n = t.length, y0 = 150, h = 720 / n, lead = Math.max(1, ...t.map((x) => x.s)), pr = prog(m, rows), rk = A.teams(rows, m).map((x) => x.i);
    const W = Math.min(620, h * 2.75), H0 = W * 0.361;
    const cho = (x) => joinOrder(x.r).slice(0, 8);
    show("thuyen", `${head(m, "", code(m) + state(m, rows) + clock())}<div class="song" style="top:${y0}px;height:${h * n}px;--l:${h}px"></div><img class="cong nho" src="assets/arena/cong.svg" alt="">${t.map((x, i) => {
      const px = 330 + (1070 - W) * (0.03 + 0.97 * pr) * (x.s / lead);
      return `<div class="th-l" data-k="tl${x.i}" style="--tm:${x.mau};top:${y0 + h * i + h / 2 - 48}px"><b class="ar-num">${rk.indexOf(x.i) + 1}</b><p><span>${x.ten}</span><em class="ar-num">${vn(x.s)}</em></p></div><div class="th" data-k="th${x.i}" style="--tm:${x.mau};top:${y0 + h * (i + 1) - H0 - h * 0.1}px;width:${W}px;height:${H0}px;transform:translateX(${Math.round(px)}px)"><div class="th-n">${cho(x).map((r) => `<span data-k="${r.uid}" data-hs="${r.uid}" title="${u.esc(r.show)}">${A.av(r.p.av, Math.round(W * 0.17))}</span>`).join("")}</div><img src="assets/arena/thuyen${x.i}.svg" alt=""></div>`;
    }).join("")}`, []);
  }
  // Đánh trùm: con trùm thở, vung tay; trúng đòn thì nhăn mặt, còn ít máu thì gầm lên
  const trumV = (id, b) => L360.VE2.trumSvg(id, "du", { cls: b.dead ? "dau" : b.left < 0.35 ? "gam" : "" });
  let hitOld = null, bossDead = false;
  const BX = 1180, BY = 610;
  function trum(m, rows) {
    const b = A.boss(rows, m), l = stage(rows), p = SK.crowd(l.length, 40, 920, 300, 846, 1.15), id = th();
    show("trum", `${head(m, "", code(m) + state(m, rows) + clock())}<div class="mau to"><p><b>${A.TRUM[id]}</b><em class="ar-num">${b.dead ? "Đã bị hạ" : Math.max(1, Math.round(b.left * 100)) + "%"}</em></p>${bar(b.left, "do")}</div><div class="trum-i ${b.dead ? "guc" : b.left < 0.35 ? "yeu" : ""}" id="tr">${trumV(id, b)}</div>${b.dead ? `<div class="thang">Cả lớp đã hạ ${A.TRUM[id]}!</div>` : ""}`,
      l.map((r, i) => actor(r, p[i], { vui: b.dead })));
    const now = Object.fromEntries(rows.map((r) => [r.uid, A.hits(r)]));
    if (hitOld) {
      const ev = rows.filter((r) => now[r.uid] > (hitOld[r.uid] || 0) + 1e-6).slice(0, 10);
      ev.forEach((r, i) => setTimeout(() => {
        const crit = r.streak >= 3;
        SK.shoot(r.uid, BX + (Math.random() - 0.5) * 160, BY - 60 + (Math.random() - 0.5) * 120, crit, () => {
          const e = u.$("#tr");
          if (!e) return;
          const v = e.firstElementChild;
          if (v) (v.classList.add("dau"), clearTimeout(v._t), (v._t = setTimeout(() => !e.classList.contains("guc") && v.classList.remove("dau"), 420)));
          e.animate([{ transform: "none" }, { transform: "translateX(16px) scale(1.03,.95)" }, { transform: "translateX(-10px) scale(.98,1.03)" }, { transform: "none" }], { duration: 260 });
          SK.pop(BX - 60 + Math.random() * 160, BY - 200, crit ? "Chí mạng!" : "Trúng!", crit ? "chi" : "");
          play("tick");
        });
      }, i * 130));
      if (b.dead && !bossDead) (setTimeout(() => (burst(160), play("award")), 700));
    }
    bossDead = b.dead;
    hitOld = now;
  }
  // Bản đồ lục giác
  function landSvg(L, w, h) {
    const a = Math.min(w / ((2 * L.R + 1) * 1.732 + 0.2), h / ((3 * L.R + 2) * 0.86 + 0.6)), W = a * 1.732, cy = 0.86, d = a * 0.34;
    const pt = (x, y, k = 0.95) => Array.from({ length: 6 }, (_, i) => { const t = (Math.PI / 180) * (60 * i - 30); return [x + a * k * Math.cos(t), y + a * k * cy * Math.sin(t)]; });
    const s = (l) => l.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(" ");
    const hot = new Set(L.last.slice(-3).map((x) => x[0]));
    return `<svg class="bd" viewBox="${-w / 2} ${-h / 2} ${w} ${h}" width="${w}" height="${h}">${L.cells.slice().sort((p, q) => p.r - q.r).map((c) => {
      const x = W * (c.q + c.r / 2), y = a * 1.5 * cy * c.r - d / 2, o = L.own[c.k], p = pt(x, y), bs = L.base[o] === c, col = o == null ? ["#CFE3B4", "#8DAF6B"][0] : A.TEAMS[o][1];
      return `<g data-k="${c.k}" class="o ${o == null ? "tr" : ""} ${hot.has(c.k) ? "moi" : ""}"><polygon points="${s([p[0], p[1], p[2], p[3], [p[3][0], p[3][1] + d], [p[2][0], p[2][1] + d], [p[1][0], p[1][1] + d], [p[0][0], p[0][1] + d]])}" style="fill:color-mix(in srgb,${col} 62%,#1B2440)"/><polygon class="m" points="${s(p)}" style="fill:${col}"/>${bs ? `<image href="assets/arena/doi-${o}.svg" x="${x - a * 0.78}" y="${y - a * 0.86}" width="${a * 1.56}" height="${a * 1.56}"/>` : o == null && u.hash(c.k) % 5 === 0 ? `<circle cx="${x}" cy="${y - a * 0.14}" r="${a * 0.3}" fill="#5E9E4A"/><circle cx="${x + a * 0.24}" cy="${y + a * 0.06}" r="${a * 0.2}" fill="#73B45A"/>` : ""}</g>`;
    }).join("")}</svg>`;
  }
  let landOld = null;
  function dat(m, rows) {
    const L = A.land(rows, m), t = A.teams(rows, m), n = t.length, tot = L.cells.length;
    const card = (x) => `<section data-k="c${x.i}" style="--tm:${x.mau}"><h2>${x.icon} ${x.ten}<b class="ar-num">${L.count[x.i]}</b></h2>${bar(L.count[x.i] / tot)}<div>${joinOrder(x.r).slice(0, n > 4 ? 7 : 12).map((r) => `<span data-hs="${r.uid}" title="${u.esc(r.show)}">${A.av(r.p.av, 48)}</span>`).join("")}</div></section>`;
    const left = t.slice().sort((a, b) => Math.cos(Math.PI + (a.i * 2 * Math.PI) / n) - Math.cos(Math.PI + (b.i * 2 * Math.PI) / n) || a.i - b.i).slice(0, Math.ceil(n / 2)).sort((a, b) => a.i - b.i), right = t.filter((x) => !left.includes(x)).sort((a, b) => a.i - b.i);
    show("dat", `${head(m, "", code(m) + state(m, rows) + clock())}<div class="cot trai">${left.map(card).join("")}</div><div class="giua">${landSvg(L, 860, 740)}</div><div class="cot phai">${right.map(card).join("")}</div>`, []);
    if (landOld != null && L.last.length > landOld) play("page");
    landOld = L.last.length;
  }
  // Leo đỉnh
  const ring = (c) => `<div class="vong" style="--p:${Math.round(c.cls * 100)};--g:${Math.round(c.goal * 100)}"><svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="50"/><circle class="v" cx="60" cy="60" r="50" pathLength="100" style="stroke-dasharray:${Math.round(c.cls * 100)} 100"/><line x1="60" y1="3" x2="60" y2="18" transform="rotate(${c.goal * 360} 60 60)"/></svg><b class="ar-num">${Math.round(c.cls * 100)}%</b></div>`;
  let climbOk = false;
  function dinh(m, rows) {
    const c = A.climb(rows, m), l = stage(rows), X = 560, W = 1010, Hh = W * 0.853, Y = 900 - Hh + 6, few = l.length <= 14;
    // Nhiều bạn cùng một độ cao: đứng thành tốp hình tháp dưới mốc đó, không dàn thành hàng ngang ra khỏi núi
    const at = {}, gx1 = few ? 92 : 34, gy1 = few ? 74 : 27, act = l.map((r) => {
      const t = c.me(r), k = Math.round(t * 40), j = (at[k] = (at[k] || 0) + 1) - 1;
      let row = 0, n = 3, i = j;
      while (i >= n) ((i -= n), row++, (n += 2));
      const sp = (i % 2 ? 1 : -1) * Math.ceil(i / 2), [x, y] = SK.trail(Math.max(0.01, t) * 0.985, X, Y, W, Hh);
      return actor(r, { x: x + sp * gx1, y: Math.min(890, y + 8 + row * gy1), s: few ? 0.56 : l.length > 34 ? 0.36 : 0.44, w: 120 }, { name: few, z: 100 + Math.round(y) + row, vui: t >= c.goal - 1e-9 });
    });
    const [gx, gy] = SK.trail(c.goal * 0.985, X, Y, W, Hh), sua = rows.reduce((s, r) => s + (r.fix || 0), 0), redo = rows.filter((r) => (r.p.try || 1) > 1 && !r.fin).length;
    show("dinh", `${head(m, "", code(m) + state(m, rows) + clock())}<img class="nui" src="assets/arena/nui.svg" alt="" style="left:${X}px;top:${Y}px;width:${W}px"><section class="bang doc"><h2>Cả lớp nắm vững</h2>${ring(c)}<p>${c.ok ? "<b>Cả lớp đã chinh phục mục tiêu!</b>" : `Mục tiêu <b>${Math.round(c.goal * 100)}%</b>`}</p><ul><li><b class="ar-num">${c.top}</b> bạn đã vượt mốc</li><li><b class="ar-num">${sua}</b> câu sai đã sửa đúng</li>${redo ? `<li><b class="ar-num">${redo}</b> bạn đang làm lại câu sai</li>` : ""}</ul></section>`, act, { ms: 1300, front: `<div class="moc" style="left:${gx}px;top:${gy}px"><span>Mục tiêu ${Math.round(c.goal * 100)}%</span></div>` });
    if (c.ok && !climbOk && dinh.on) (burst(160), play("award"));
    climbOk = c.ok;
    dinh.on = 1;
  }
  // Mảnh ghép: ảnh nằm ở nhánh chỉ giáo viên đọc được, học sinh không xem trước được
  const pic = (m) => {
    const g = u.get(D, "gr/_tranh") || {}, l = CD.LS.filter((x) => x.id !== th()), o = l[u.hash(ma) % l.length];
    return g.img ? g : { img: themeImg(o.id), kw: o.ten };
  };
  const opened = () => !!(D.state || {}).tr;
  const picture = (m, rows, w, h) => {
    const P = A.puzzle(rows, m, ma), all = opened(), hg = P.N / P.cols;
    return `<div class="tranh ${all ? "mo" : ""}" style="width:${w}px;height:${h}px;grid-template-columns:repeat(${P.cols},1fr);grid-template-rows:repeat(${hg},1fr)"><img src="${u.esc(pic(m).img)}" alt="">${Array.from({ length: P.N }, (_, i) => `<i class="${all || P.open.has(i) ? "lat" : ""}"><b class="ar-num">${i + 1}</b></i>`).join("")}</div>`;
  };
  let picOld = null;
  function tranh(m, rows) {
    const P = A.puzzle(rows, m, ma), all = opened(), kw = String(pic(m).kw || ""), ws = kw.trim().split(/\s+/).filter(Boolean);
    show("tranhv", `${head(m, "", code(m) + state(m, rows) + clock())}${picture(m, rows, 960, 640)}<section class="bang doc phai"><h2>${all ? "Đáp án" : "Bức tranh bí ẩn"}</h2>${all ? `<p class="tk">${u.esc(kw) || "Đã mở"}</p>` : kw ? `<div class="o-chu">${ws.map((x) => `<span>${[...x].map(() => "<i></i>").join("")}</span>`).join("")}</div>` : ""}<p><b class="ar-num">${P.k}/${P.N}</b> mảnh đã lật</p>${bar(P.k / P.N)}<p>${all ? "" : P.left ? `Còn <b class="ar-num">${P.left}</b> câu đúng nữa để lật mảnh tiếp theo` : "Đã lật hết các mảnh!"}</p></section>`, strip(rows), { ms: 600 });
    if (picOld != null && P.k > picOld) play("reveal");
    picOld = P.k;
  }
  /* ---------- Kéo co: hai đội đứng hai đầu dây, cả dây lẫn người dịch về bên đang thắng ---------- */
  let keoOld = null;
  function keoco(m, rows) {
    const K = A.day(rows, m), t = K.t, px = Math.round(K.d * 250), Y = 700, act = [];
    t.forEach((x, k) => {
      const l = joinOrder(x.r).slice(0, 24), dir = k ? 1 : -1, R = l.length > 14 ? 3 : l.length > 6 ? 2 : 1, per = Math.ceil(l.length / R), gap = Math.min(104, 560 / Math.max(1, per)), s = Math.min(1.12, gap / 84);
      l.forEach((r, i) => {
        const row = i % R, j = Math.floor(i / R);
        act.push(actor(r, { x: 800 + px + dir * (150 + j * gap + row * gap * 0.38), y: Y + 40 + row * 74, s: s * (1 + row * 0.06), w: gap + 6 }, { cls: k ? "keo-p" : "keo-t", z: 300 + row * 40 + j, name: row === R - 1 }));
      });
    });
    const lead = Math.abs(K.d) < 0.04 ? null : K.d < 0 ? t[0] : t[1];
    show("keoco", `${head(m, "", code(m) + state(m, rows) + clock())}<div class="doi2">${t.map((x) => `<section style="--tm:${x.mau}"><span>${x.icon}</span><p><b>${x.ten}</b><small>${x.n} bạn</small></p><em class="ar-num">${vn(x.s)}</em></section>`).join("")}<div class="can" style="--a:${t[0].mau};--b:${t[1].mau}"><i style="transform:scaleX(${(1 - K.d) / 2})"></i></div><p class="the-tran">${lead ? `${lead.icon} ${lead.ten} đang kéo thắng thế!` : "Hai đội đang giằng co!"}</p></div><div class="vach"></div><img class="day-t" src="assets/arena/do-day.svg" alt="" style="transform:translateX(${px}px)">`, act, { ms: 1200 });
    if (keoOld != null && Math.sign(keoOld) !== Math.sign(K.d) && lead) play("reveal");
    keoOld = K.d;
  }
  /* ---------- Xây thành: mỗi đội một toà, đủ gạch thì một tầng rơi xuống ---------- */
  let tangOld = null;
  function xay(m, rows) {
    const t = A.teams(rows, m), rk = t.map((x) => x.i), l = t.slice().sort((a, b) => a.i - b.i), n = l.length, W = 1520 / n, w = Math.min(214, W * 0.78), h = w * 0.272, act = [], now = {};
    const o = l.map((x, k) => {
      const g = A.tang(x.r, m), cx = 40 + W * (k + 0.5), k1 = rk.indexOf(x.i);
      now[x.i] = g.k;
      joinOrder(x.r).slice(0, n > 4 ? 6 : 10).forEach((r, j) => {
        const c = Math.min(x.r.length, n > 4 ? 6 : 10), q = SK.strip(c, cx - W * 0.47, cx + W * 0.47, 884, 0.62)[j];
        act.push(actor(r, q, { name: false, z: 700 + j, vui: g.xong }));
      });
      return `<div class="toa" style="--tm:${x.mau};left:${cx - w / 2}px;width:${w}px;--h:${h}px">${Array.from({ length: g.k }, (_, j) => `<img data-k="t${x.i}-${j}" src="assets/arena/do-tang${x.i}.svg" alt="" style="bottom:${j * h}px;z-index:${j}">`).join("")}${g.xong ? `<img class="mai" data-k="m${x.i}" src="assets/arena/do-dinh${x.i}.svg" alt="" style="bottom:${g.k * h - 6}px">` : `<div class="gach" style="bottom:${g.k * h}px"><i style="transform:scaleY(${g.du.toFixed(2)})"></i></div>`}</div><div class="ten-doi" style="--tm:${x.mau};left:${cx - W / 2 + 8}px;width:${W - 16}px">${x.icon}<p><b>${x.ten}</b><span><em class="ar-num">${g.k}</em>/${A.TANG} tầng</span></p><i class="hg">${medal[k1] || `<u>${k1 + 1}</u>`}</i></div>`;
    }).join("");
    show("xay", `${head(m, "", code(m) + state(m, rows) + clock())}<div class="nen-xay"></div>${o}`, act, { ms: 700, drop: false });
    if (tangOld && Object.keys(now).some((i) => now[i] > (tangOld[i] || 0))) play("page");
    if (tangOld && Object.keys(now).some((i) => now[i] >= A.TANG && (tangOld[i] || 0) < A.TANG)) (burst(140), play("award"));
    tangOld = now;
  }
  /* ---------- Săn kho báu: rương mở ở giữa, đá quý bay tới tay người vừa trả lời đúng ---------- */
  const NG = [0, 3, 4, 2, 1]; // tệp ảnh của từng loại đá trong A.NGOC
  let khoOld = null;
  function kho(m, rows) {
    markRank(rows);
    const l = stage(rows), p = SK.crowd(l.length, gon ? 60 : 580, 1560, 440, 856, 1.1), tong = rows.reduce((s, r) => s + (r.gem || 0), 0);
    show("kho", `${head(m, "", code(m) + state(m, rows) + clock())}${gon ? "" : `<aside class="ben trai"><h2>Nhà thám hiểm giàu nhất</h2>${top(rows, 8)}</aside>`}<img class="ruong" id="rg" src="assets/arena/do-ruongmo.svg" alt=""><p class="tong"><b class="ar-num">${vn(tong)}</b> viên đá quý cả lớp đã tìm được</p>`, l.map((r, i) => actor(r, p[i], { ten: `${names[r.uid]} · ${r.gem || 0}` })));
    const now = {};
    rows.forEach((r) => (r.log || r.items).forEach((x) => { const g = A.ruong(ma, r.uid, x); if (g) now[`${r.uid}|${x.i}`] = [r.uid, g]; }));
    if (khoOld) Object.keys(now).filter((k) => !khoOld[k]).slice(0, 10).forEach((k, i) => setTimeout(() => {
      const [id, g] = now[k], e = u.$("#rg");
      e && e.animate([{ transform: "none" }, { transform: "scale(1.06,.94)" }, { transform: "scale(.98,1.03)" }, { transform: "none" }], { duration: 300 });
      SK.bay(`assets/arena/do-ngoc${NG[g.k]}.svg`, 1070, 300, id, `+${g.n}`, g.k > 2);
      play(g.k > 2 ? "reveal" : "tick");
    }, i * 160));
    khoOld = now;
  }
  const SCENE = { dua, keoco, trum, dat, xay, kho, dinh, tranh };

  /* ================= THEO DÕI TRỰC TIẾP: bảng xếp hạng, từng câu ================= */
  let xemV = "";
  const thuong = (m) => A.kc(m) === "dua" && m.pace !== "gv" && ((m.cfg || {}).gm === 0 || (m.cfg || {}).gk === 0) && !Number((m.cfg || {}).team);
  const xem = (m) => xemV || (thuong(m) ? "bxh" : "tran");
  // Thanh độ chính xác cả lớp: xanh từ trái, đỏ từ phải, vòng số trượt theo ranh giới
  const lopXac = (rows) => {
    const p = tiLe(rows);
    return `<div class="lx ${p == null ? "trong" : ""}"><i style="transform:scaleX(${(p == null ? 50 : p) / 100})"></i><b style="left:${Math.max(4, Math.min(96, p == null ? 50 : p))}%"><em class="ar-num">${p == null ? "–" : p + "%"}</em></b><span>Cả lớp trả lời đúng</span></div>`;
  };
  function bxh(m, rows) {
    markRank(rows);
    const N = rows.length, C = N <= 10 ? 1 : N <= 22 ? 2 : 3, R = Math.max(C === 1 ? 6 : 8, Math.ceil(N / C)), W = (1520 - (C - 1) * 20) / C, H0 = Math.min(72, 640 / R), g = Math.min(8, H0 * 0.12);
    const kho = A.kc(m) === "kho", chung = A.coop(m);
    show("bxh", `${head(m, "", code(m) + state(m, rows) + clock())}${lopXac(rows)}<div class="bx c${C}" style="--h:${H0 - g}px">${rows.map((r, i) => {
      const x = Math.floor(i / R), y = i % R, len = rankOld[r.uid] > i;
      return `<div class="bx-r ${i < 3 && r.game > 0 && !chung ? "h" + (i + 1) : ""} ${r.fin ? "xong" : ""}" data-k="${r.uid}" data-hs="${r.uid}" style="width:${W}px;transform:translate(${x * (W + 20)}px,${y * H0}px)"><b class="ar-num">${chung ? "" : i + 1}</b>${A.av(r.p.av, 56)}<span class="ellipsis">${u.esc(C === 1 ? r.show : names[r.uid])}${A.star(r.again)}</span><u class="${len ? "len" : ""}">▲</u><div class="ds">${r.items.map((q) => `<i class="${q.v == null ? "" : q.r === 1 ? "d" : q.r > 0 ? "m" : q.r === 0 ? "s" : "c"}"></i>`).join("")}</div><s class="${r.streak >= 3 ? "co" : ""}"><img src="assets/arena/em-lua.svg" alt="">${r.streak >= 3 ? r.streak : ""}</s><em class="ar-num">${kho ? `${r.gem || 0} viên` : vn(r.game)}</em></div>`;
    }).join("")}</div>`, []);
  }
  // Từng câu: không hiện đáp án vì học sinh còn đang làm và nhìn thấy màn chiếu
  function tungCau(m, rows) {
    const qs = A.byQuestion(D, rows), N = qs.length, C = N <= 9 ? 1 : N <= 20 ? 2 : N <= 45 ? 3 : 5, R = Math.ceil(N / C), H0 = Math.min(74, 640 / R);
    show("tcau", `${head(m, "", code(m) + state(m, rows) + clock())}${lopXac(rows)}<div class="tc-l c${C}" style="grid-template-columns:repeat(${C},minmax(0,1fr));grid-template-rows:repeat(${R},${H0 - 8}px)">${qs.map((c) => { const p = c.n ? Math.round((c.sum / c.n) * 100) : null; return `<div class="${p == null ? "trong" : p >= 70 ? "tot" : p >= 40 ? "vua2" : "kem"}"><b class="ar-num">${c.i + 1}</b>${C <= 2 ? `<span class="ellipsis">${u.esc(A.plain(c.q.q) || A.plain(c.q.mat) || "Câu có ảnh")}</span>` : ""}<small>${c.n ? `${c.n} bạn${C <= 2 && c.ms ? ` · ${Math.round(c.ms / c.n / 1000)} giây` : ""}` : "chưa ai làm"}</small><i><u style="transform:scaleX(${(p || 0) / 100})"></u></i><em class="ar-num">${p == null ? "–" : p + "%"}</em></div>`; }).join("")}</div>`, []);
  }

  /* ================= TRAO GIẢI ================= */
  let fin = 0, finT = [], tuSang = 0;
  const TU_SANG = 20000; // sau khi vinh danh xong, chờ từng này rồi tự sang màn tổng kết
  // Ba bục tròn: [tâm x, mặt bục y, nửa rộng], đáy chung
  const BUC = [[510, 548, 158, "#FFD84A", "#F39A12"], [196, 608, 146, "#EEF3FF", "#9FB0D4"], [824, 642, 146, "#F9BE8E", "#C0652A"]], DAY = 806;
  const bucSvg = () => `<svg class="buc3" viewBox="0 500 1020 340" aria-hidden="true"><defs><linearGradient id="bt" x1="0" x2="1"><stop offset="0" stop-color="#150842"/><stop offset=".3" stop-color="#4B2BA6"/><stop offset=".46" stop-color="#5D3AC0"/><stop offset=".75" stop-color="#2C1573"/><stop offset="1" stop-color="#110636"/></linearGradient><linearGradient id="bm" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#7C58E0"/><stop offset="1" stop-color="#33187F"/></linearGradient>${BUC.map(([, , , c1, c2], k) => `<linearGradient id="bv${k}" x1="0" x2="1"><stop offset="0" stop-color="${c2}"/><stop offset=".42" stop-color="#fff"/><stop offset=".56" stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/></linearGradient>`).join("")}</defs>${[1, 2, 0].map((k) => { const [x, y, r] = BUC[k], e = 25, L = x - r, R = x + r; return `<ellipse cx="${x}" cy="${DAY + 6}" rx="${r + 16}" ry="${e + 3}" fill="#0A0326" opacity=".45"/><path d="M${L} ${y}V${DAY}A${r} ${e} 0 0 0 ${R} ${DAY}V${y}Z" fill="url(#bt)"/><path d="M${L} ${y}v14A${r} ${e} 0 0 0 ${R} ${y + 14}v-14Z" fill="url(#bv${k})"/><path d="M${L} ${DAY - 9}v9A${r} ${e} 0 0 0 ${R} ${DAY}v-9A${r} ${e} 0 0 1 ${L} ${DAY - 9}Z" fill="url(#bv${k})" opacity=".85"/><ellipse cx="${x}" cy="${y}" rx="${r}" ry="${e}" fill="url(#bm)"/><ellipse cx="${x}" cy="${y}" rx="${r - 15}" ry="${e - 5}" fill="none" stroke="#fff" stroke-opacity=".28" stroke-width="2"/>`; }).join("")}</svg>`;
  const dungFin = () => (finT.forEach(clearTimeout), (finT = []), (tuSang = 0));
  const finStep = (ms, k) => finT.push(setTimeout(() => ((fin = k), draw()), ms));
  const nhan = (k, t, d) => `<div class="nhan n${k + 1}" style="left:${BUC[k][0]}px;top:${BUC[k][1] + 34}px;height:${DAY - BUC[k][1] - 24}px"><i>${k + 1}</i><b class="ellipsis">${t}</b><em class="ar-num">${d}</em></div>`;
  function finale(m, rows) {
    const cf = m.cfg || {};
    if (m.mode === "thi" || cf.lb === false) return show("mid", `${head(m)}<h1>${m.mode === "thi" ? "Hết giờ làm bài" : "Trận đã kết thúc"}</h1><p>${rows.length} bạn đã tham gia.</p>`, strip(rows));
    if (!rows.length) return show("mid", `${head(m)}<h1>Phiên đã kết thúc</h1><p>Chưa có bạn nào tham gia.</p>`);
    if (!fin) {
      const live = finale.live && !cf.calm, coop = A.coop(m);
      fin = live ? 1 : 5;
      if (live) {
        play("drumroll", coop ? 1.2 : 3.4);
        coop ? finStep(1300, 5) : (finStep(900, 2), finStep(2200, 3), finStep(3700, 4), finStep(5600, 5));
        finT.push(setTimeout(() => (burst(180), play("award")), coop ? 1300 : 3750));
        tuSang = Date.now() + (coop ? 1300 : 5600) + TU_SANG;
        finT.push(setTimeout(() => ((tk = true), (tuSang = 0), draw()), (coop ? 1300 : 5600) + TU_SANG));
      }
    }
    const aw = A.awards(rows, m), acc = tiLe(rows), sua = rows.reduce((s, r) => s + (r.fix || 0), 0);
    const right = fin >= 5 ? `<section class="vinh"><h2>Vinh danh</h2>${aw.map((x, i) => `<div style="animation-delay:${i * 0.28}s"><i><img src="assets/arena/${HV[x.icon] || "hh-td"}.svg" alt=""></i>${A.av(x.r.p.av, 60)}<p><b>${x.ten}</b><span><em>${u.esc(names[x.r.uid])}</em> ${x.tx}</span></p></div>`).join("")}<p class="lop">Cả lớp đúng <b class="ar-num">${acc}%</b>${sua ? `, sửa được <b class="ar-num">${sua}</b> câu sai` : ""}</p></section>` : "";
    if (A.coop(m)) {
      const ok = H.won(rows, m, ma), k = A.kc(m), l = stage(rows), p = SK.crowd(l.length, 40, 1000, 520, 846, 1.2);
      const t = k === "trum" ? (ok ? `Cả lớp đã hạ ${A.TRUM[th()]}!` : `${A.TRUM[th()]} còn ${Math.max(1, Math.round(A.boss(rows, m).left * 100))}% máu`) : k === "dinh" ? (ok ? "Cả lớp đã lên đỉnh!" : `Cả lớp nắm vững ${Math.round(A.climb(rows, m).cls * 100)}% nội dung`) : pic(m).kw ? u.esc(pic(m).kw) : "Bức tranh đã mở";
      return show("fin chung", `${head(m)}<div class="kq"><h1>${t}</h1><p>${ok || k === "tranh" ? "Chiến thắng của cả tập thể" : "Ôn lại một chút rồi thử lại nhé, sắp được rồi!"}</p></div>${k === "tranh" ? `<img class="anh-lon" src="${u.esc(pic(m).img)}" alt="">` : k === "trum" ? `<div class="trum-f ${ok ? "guc" : ""}">${trumV(th(), { dead: ok, left: 1 })}</div>` : ring(A.climb(rows, m))}${right}`, l.map((r, i) => actor(r, p[i], { vui: ok })));
    }
    const PO = BUC.map(([x, y]) => [x, y + 4]), act = [], tw = A.teams(rows, m), on = new Set();
    const put3 = (k, l) => {
      const n = l.length, one = n === 1;
      l.forEach((r, j) => (on.add(r.uid), act.push(actor(r, { x: PO[k][0] + (j - (n - 1) / 2) * (one ? 0 : 220 / n + 14), y: PO[k][1] + (j % 2) * 4, s: one ? [2.15, 1.8, 1.6][k] : 1.12 - n * 0.07, w: one ? 270 : 90 }, { lon: one, vui: true, name: false, z: 600 + j, cls: "buc" }))));
    };
    if (tw.length) tw.slice(0, 3).forEach((x, k) => fin >= 4 - k && put3(k, joinOrder(x.r).slice(0, [5, 4, 3][k])));
    else rows.slice(0, 3).forEach((r, k) => fin >= 4 - k && put3(k, [r]));
    const rest = stage(rows.filter((r) => !on.has(r.uid) && (fin >= 5 || (tw.length ? true : rows.indexOf(r) > 2)))).slice(0, 36), sp = SK.strip(rest.length, 60, 1540, 892, 0.5);
    rest.forEach((r, i) => act.push(actor(r, sp[i], { name: false, z: 800 + i, vui: fin >= 4 })));
    const lab = tw.length ? tw.slice(0, 3).map((x, k) => (fin >= 4 - k ? nhan(k, `${x.icon} ${x.ten}`, vn(x.s) + A.unit(m)) : "")).join("") : rows.slice(0, 3).map((r, k) => (fin >= 4 - k ? nhan(k, u.esc(names[r.uid]), diem(r)) : "")).join("");
    const win = tw.length ? (tw[0].s > (tw[1] || {}).s ? `${tw[0].icon} ${tw[0].ten} chiến thắng!` : "Hai đội ngang tài!") : `${u.esc(names[rows[0].uid])} về nhất!`;
    show("fin", `${head(m)}<h1>${fin >= 4 ? win : "Ai sẽ lên bục?"}</h1>${cf.calm ? "" : `<div class="roi" aria-hidden="true"><i></i><i></i></div>`}${bucSvg()}${right}`, act, { front: lab, ms: 1100 });
  }

  /* ================= TỔNG KẾT ================= */
  // Màn tổng kết: độ chính xác của lớp, bảng học sinh × câu, từng câu xếp theo độ khó
  let tk = false, tkT = "tq", tkX = "kho", tkG = false, tkN = true, anDa = false, rvCu = null;
  const mauP = (p) => (p == null ? "trong" : p >= 70 ? "tot" : p >= 40 ? "vua2" : "kem");
  const giayS = (ms) => (ms / 1000).toFixed(1).replace(".", ",");
  function tongket(m, rows) {
    const qs = A.byQuestion(D, rows), va = A.va(m), nn = qs.reduce((s, c) => s + c.n, 0), S1 = qs.reduce((s, c) => s + c.sum, 0), S2 = qs.reduce((s, c) => s + (c.sum2 || c.sum), 0);
    const a1 = nn ? Math.round((S1 / nn) * 100) : 0, a2 = nn ? Math.round((S2 / nn) * 100) : 0, ms = nn ? qs.reduce((s, c) => s + c.ms, 0) / nn : 0, hd = H.hard(), kin = m.mode === "thi" || cfg().lb === false, tab = kin ? "cau" : tkT;
    const khen = a2 >= 85 ? "Tuyệt vời! Cả lớp nắm rất chắc bài này." : a2 >= 65 ? "Cả lớp làm tốt! Chữa thêm vài câu khó là trọn vẹn." : a2 >= 40 ? "Lớp mình đã nắm phần cơ bản, cùng chữa các câu sai nhiều nhé." : "Bài này còn khó với lớp mình, ôn lại từng câu rồi thử lần nữa nhé.";
    const pq = (c) => (c.n ? Math.round((c.sum / c.n) * 100) : null), o = (x) => (x.v == null ? "" : x.r === 1 ? "d" : x.r > 0 ? "m" : x.r === 0 ? "s" : "c"), kyh = { d: "✓", m: "~", s: "✕", c: "…" };
    const saiN = qs.filter((c) => c.q.type !== "essay" && !c.ks && c.n && c.sum / c.n < 0.7).length;
    const tq = () => `<table class="mtx" style="--w:${m.n <= 12 ? 72 : m.n <= 20 ? 52 : 42}px"><thead><tr><th class="t">${tkN ? "Học sinh" : "Vị trí"}</th><th>Điểm</th><th>Đúng</th>${qs.map((c) => `<th class="${mauP(pq(c))}"><button data-a="cau" data-i="${c.i}" ${hd.includes(c.i) ? "" : "disabled"} title="Câu ${c.i + 1}: lớp đúng ${pq(c) == null ? "–" : pq(c)}%">${c.i + 1}</button></th>`).join("")}</tr></thead><tbody>${rows.map((r, i) => `<tr><td class="t">${tkN ? `${A.av(r.p.av, 44)}<b>${u.esc(names[r.uid])}</b>` : `<b>${i + 1}</b>`}</td><td class="ar-num">${diem(r)}</td><td class="ar-num">${r.done ? Math.round(((r.ok || 0) / m.n) * 100) : 0}%</td>${r.items.map((x) => `<td><i class="${o(x)}">${x.v == null ? "" : tkG ? Math.round(x.ms / 1000) + "s" : kyh[o(x)] || ""}</i></td>`).join("")}</tr>`).join("")}</tbody></table>`;
    const ls = tkX === "kho" ? qs.slice().sort((x, y) => (pq(x) == null ? 999 : pq(x)) - (pq(y) == null ? 999 : pq(y)) || x.i - y.i) : qs;
    const cau = () => `<div class="tk-l">${ls.map((c) => { const p = pq(c); return `<button data-a="cau" data-i="${c.i}" class="${mauP(p)}" ${hd.includes(c.i) ? "" : "disabled"}><b>${c.i + 1}</b><span>${u.esc(A.plain(c.q.q)) || "(câu có hình)"}</span><small>${c.n ? `${c.ok}/${c.n} bạn đúng · ${giayS(c.ms / c.n)} giây` : "chưa có bài"}</small><u><s style="transform:scaleX(${(p || 0) / 100})"></s></u><em class="ar-num">${p == null ? "–" : p + "%"}</em></button>`; }).join("")}</div>`;
    const nut = (a, t, on) => `<button data-a="${a}" class="${on ? "on" : ""}">${t}</button>`;
    show("tk", `<section class="tk-k"><div class="tk-x"><h2>Độ chính xác của cả lớp</h2><div class="tk-b"><i style="transform:scaleX(${a2 / 100})"></i>${va && a1 < a2 ? `<s style="left:${a1}%" title="Lần đầu ${a1}%"></s>` : ""}<b style="left:${Math.max(4, Math.min(96, a2))}%"><em class="ar-num">${a2}%</em></b></div><p class="tk-v"><span>0%</span><span>50%</span><span>100%</span></p><p class="tk-c">${khen}</p><p class="tk-s"><b>${rows.length}</b> học sinh <b>${vn(nn)}</b> lượt trả lời <b>${giayS(ms)}</b> giây mỗi câu${va ? ` <b>${a1}%</b> đúng ngay lần đầu` : ""}</p></div>
      <div class="tk-n">${m.set ? `<button data-a="lai">${IC.lai}<span>Chơi lại</span></button>` : ""}<button data-a="giao" class="chinh ${mo === "giao" ? "on" : ""}">${IC.nha}<span>Giao luyện tập</span></button><button data-a="chua" ${hd.length ? "" : "disabled"}>${IC.xem}<span>Xem lại câu hỏi</span></button></div>
      ${mo === "giao" ? `<div class="tk-g"><button data-a="giaoS" ${saiN ? "" : "disabled"}><b>${saiN ? `${saiN} câu lớp còn sai nhiều` : "Không câu nào dưới 70% đúng"}</b><span>Các câu dưới 70% đúng, làm lại đến khi đúng hết</span></button>${m.set ? `<button data-a="giaoC"><b>Cả bộ câu hỏi</b><span>${m.n} câu, giao về nhà có hạn nộp</span></button>` : ""}</div>` : ""}</section>
      <div class="tk-t">${kin ? "" : `<div class="thd-x">${nut("tkt", "Tổng quan", tab === "tq").replace("data-a", 'data-i="tq" data-a')}${nut("tkt", "Câu hỏi", tab === "cau").replace("data-a", 'data-i="cau" data-a')}</div>`}${tab === "tq" ? `<p class="tk-h"><i class="d">✓</i>đúng<i class="m">~</i>một phần<i class="s">✕</i>sai<i></i>chưa làm</p>${nut("tkg", "Hiện thời gian", tkG)}${nut("tkn", "Hiện tên", tkN)}` : `<p class="tk-h">Bấm một câu để chữa trên màn hình</p>${nut("tkx", "Câu khó trước", tkX === "kho")}`}</div>
      <section class="tk-p ${tab === "tq" ? "mt" : "cau"}">${tab === "tq" ? tq() : cau()}</section>`, []);
  }
  function draw() {
    if (!D || !D.meta) return note("Không mở được phiên", "Mở màn chiếu từ trang điều khiển, trên máy đang đăng nhập tài khoản giáo viên.");
    const m = D.meta, rows = H.rows(), st = D.state || {}, cf = m.cfg || {}, i = st.i || 0;
    CD.apply(cf.th || "vutru", { calm: m.mode === "thi" || cf.calm });
    SK.mount(u.$("#sk"), { calm: m.mode === "thi" || cf.calm });
    setNames(rows);
    music();
    HD = "";
    gon = false;
    const over = A.isOver(m);
    if (!over) (dungFin(), (fin = 0), (tk = false), (rvCu = null), (finale.live = m.status !== "wait"));
    if (m.status === "wait") return lobby(m, rows);
    if (over) {
      const l = st.rv != null ? H.hard() : [];
      if (l[st.rv] != null) return dungFin(), (rvCu = st.rv), answered(m, rows, l[st.rv], `${st.rv + 1}/${l.length}`);
      if (rvCu != null) (rvCu = null), (tk = true); // chữa xong thì về bảng tổng kết
      return tk && rows.length ? tongket(m, rows) : finale(m, rows);
    }
    if (m.status === "pause") {
      const p = SK.crowd(Math.min(MAX, rows.length), 50, 1550, 470, 846);
      return show("mid nghi", `<div class="vua">⏸</div><h1>Tạm dừng</h1><p>Cả lớp nghe thầy cô hướng dẫn nhé.</p>`, stage(rows).map((r, k) => actor(r, p[k])));
    }
    if (m.pace === "gv") {
      if (st.bd === i && m.mode === "toc") return (gon = coCot && cf.lb !== false && rows.length > 0), SCENE[A.kc(m)](m, rows);
      return (st.open || {})[i] === 2 ? (markRank(rows), answered(m, rows, i)) : ask(m, rows, i);
    }
    if (rows.length && xemV === "cau") return tungCau(m, rows);
    if (m.mode === "thi" || cf.lb === false) {
      const dn = rows.filter((r) => r.fin).length;
      return show("mid", `${head(m, "", code(m))}<h1>${m.mode === "thi" ? "Đang làm bài" : "Đang chơi"}</h1><div class="ar-num gio-to" id="tx"></div><p><b>${dn}/${rows.length}</b> bạn đã nộp · cả lớp làm được ${Math.round(prog(m, rows) * 100)}%</p>`);
    }
    if (!rows.length) return show("mid", `${head(m, "", code(m))}<h1>Trận đang mở</h1><p>Chờ học sinh vào bằng mã ${num}.</p>`);
    if (xem(m) === "bxh") return bxh(m, rows);
    if (!(gon = coCot)) trangT = 0;
    SCENE[A.kc(m)](m, rows);
  }

  /* ================= CỘT BẢNG XẾP HẠNG: tự hiện suốt lúc trò chơi chạy ================= */
  let coCot = true, trang = 0, trangT = 0, soTrang = 1;
  try { coCot = localStorage.getItem("l360:ar-cot") !== "0"; } catch (e) {}
  const DONG = 66; // cao một hàng
  const hangCu = {}, vuaLam = {}; // hạng gần nhất, câu vừa trả lời (để hàng nháy xanh, đỏ)
  function cotBxh(m, rows) {
    const now = Date.now(), kho = A.kc(m) === "kho", C = A.kc(m) === "dinh" ? A.climb(rows, m) : null, doi = Number(cfg().team), R = 10, N = Math.min(rows.length, 120);
    soTrang = Math.max(1, Math.ceil(N / R));
    if (trang >= soTrang) trang = 0;
    let cho = 0;
    const l = rows.slice(0, N).map((r, i) => {
      const h = hangCu[r.uid] || (hangCu[r.uid] = { i, t: 0 }), v = vuaLam[r.uid] || (vuaLam[r.uid] = { n: r.done, ok: r.ok, d: r.game, t: 0 });
      if (h.i !== i) ((h.len = i < h.i), (h.i = i), (h.t = now));
      if (v.n !== r.done || v.d !== r.game) (Object.assign(v, { t: r.done >= v.n ? now : 0, dung: r.ok > v.ok, them: r.game - v.d }), (v.n = r.done), (v.ok = r.ok), (v.d = r.game));
      const moi = now - v.t < 1900, len = h.len && now - h.t < 2600, dm = doi && r.ctl.tm != null && A.TEAMS[r.ctl.tm] ? A.TEAMS[r.ctl.tm][1] : "";
      if (moi || len) cho = 1;
      return `<div class="cb-r ${i < 3 && r.done ? "h" + (i + 1) : ""} ${moi ? (v.dung ? "vd" : "vs") : ""} ${r.fin ? "xong" : ""}" data-k="${r.uid}" data-hs="${r.uid}" title="${u.esc(r.show)}" style="transform:translateY(${i * DONG}px)${dm ? `;--tm:${dm}` : ""}"><b class="ar-num">${i + 1}</b>${A.av(r.p.av, 52)}<p><span class="ellipsis">${u.esc(names[r.uid])}${A.star(r.again)}${len ? "<u>▲</u>" : ""}</span><i class="cb-d">${r.items.map((q) => `<i class="${q.v == null ? "" : q.r === 1 ? "d" : q.r > 0 ? "m" : q.r === 0 ? "s" : "c"}"></i>`).join("")}</i></p><em class="ar-num">${C ? Math.round(C.me(r) * 100) + "%" : kho ? `${r.gem || 0}<img src="assets/arena/do-ngoc0.svg" alt="viên">` : vn(r.game)}${moi && v.them > 0 && !kho && !C ? `<s>+${vn(v.them)}</s>` : ""}</em></div>`;
    }).join("");
    clearTimeout(cotBxh.t);
    if (cho) cotBxh.t = setTimeout(draw, 1000);
    const qs = A.byQuestion(D, rows);
    return `<aside class="cb"><header><h2>Bảng xếp hạng</h2><button data-a="cot" title="Ẩn bảng xếp hạng (phím B)" aria-label="Ẩn bảng xếp hạng">${IC.an}</button></header><div class="cb-l ${doi ? "doi" : ""}"><div style="transform:translateY(${-trang * R * DONG}px)">${l}</div></div>${soTrang > 1 ? `<footer><button data-a="tr" data-i="-1" aria-label="Trang trước">${IC.ve}</button><span class="ar-num">Hạng ${trang * R + 1} đến ${Math.min(N, trang * R + R)} trong ${rows.length} bạn</span><button data-a="tr" data-i="1" aria-label="Trang sau" class="sau">${IC.ve}</button></footer>` : ""}</aside>
      <div class="cd"><div class="cd-l">${lopXac(rows)}</div><div class="cd-q" style="--n:${qs.length > 24 ? Math.ceil(qs.length / 2) : qs.length}">${qs.map((c) => { const p = c.n ? Math.round((c.sum / c.n) * 100) : null; return `<button data-a="xem" data-i="cau" class="${p == null ? "" : p >= 70 ? "tot" : p >= 40 ? "vua2" : "kem"}" title="Câu ${c.i + 1}: ${p == null ? "chưa ai trả lời" : `${p}% đúng, ${c.n} bạn đã trả lời`}"><b class="ar-num">${c.i + 1}</b>${qs.length > 24 ? "" : `<small class="ar-num">${p == null ? "–" : p + "%"}</small>`}</button>`; }).join("")}</div></div>`;
  }
  // Lớp đông: bảng tự lật từng trang để em nào cũng thấy tên mình; đang rê chuột vào bảng thì đứng yên
  function latTrang(d) {
    if (!gon || soTrang < 2) return;
    if (!trangT) return void (trangT = Date.now() + 12000);
    if (!d && (Date.now() < trangT || u.$(".cb:hover"))) return;
    trang = (trang + (d || 1) + soTrang) % soTrang;
    trangT = Date.now() + (d ? 20000 : trang ? 7000 : 12000);
    draw();
  }

  /* ================= THẺ HỌC SINH: bấm vào nhân vật hay một hàng xếp hạng ================= */
  let hsX = "";
  function veThe() {
    const r = hsX && D && D.meta ? H.rows().find((x) => x.uid === hsX) : null;
    if (!r) return (hsX = ""), put(pt, "t", ""), pt.classList.remove("mo");
    const m = D.meta, rows = H.rows(), i = rows.indexOf(r), cho = m.status === "wait", toc = m.mode === "toc", lb = toc && cfg().lb !== false, l = r.items.filter((x) => x.v != null), sai = l.filter((x) => x.r === 0).length, dg = l.filter((x) => x.r === 1).length, t = Number(cfg().team) && r.ctl.tm != null ? A.TEAMS[r.ctl.tm] : null, kho = A.kc(m) === "kho";
    const o = (n, d, c = "") => `<div class="${c}"><b class="ar-num">${n}</b><span>${d}</span></div>`;
    put(pt, "t", `<div class="ths" data-k="${r.uid}"><button class="ths-x" data-a="dongT" aria-label="Đóng">✕</button><div class="ths-a">${A.av(r.p.av, 300, "to")}</div><div class="ths-b"><h1>${u.esc(r.show)}</h1><p>${lb && !cho && r.done ? `<span class="h">Hạng ${i + 1}/${rows.length}</span>` : ""}${t ? `<span style="--tm:${t[1]}" class="d">${t[0]}</span>` : ""}<span>${cho ? "Đang ở phòng chờ" : r.fin ? "Đã làm xong" : r.on || L360.isLocal ? "Đang làm bài" : "Đang mất kết nối"}</span></p>${cho ? "" : `<div class="ths-s">${lb ? o(kho ? r.gem || 0 : vn(r.game), kho ? "viên đá quý" : "điểm") : ""}${o(dg, "câu đúng", "x")}${o(sai, "câu sai", "s")}${o(m.n - l.length, "chưa làm")}${lb ? o(r.streak || 0, "đúng liên tiếp") : ""}</div><div class="ths-d">${r.items.map((q, k) => `<i class="${q.v == null ? "" : q.r === 1 ? "d" : q.r > 0 ? "m" : q.r === 0 ? "s" : "c"}">${k + 1}</i>`).join("")}</div>`}<div class="ths-n">${toc && !cho && !A.isOver(m) ? `<button data-a="goiHs">${IC.goi}<span>Mời bạn này trả lời</span></button>` : ""}${i > 0 || rows.length > 1 ? `<button class="phu" data-a="hsT" data-i="-1">Bạn trước</button><button class="phu" data-a="hsT" data-i="1">Bạn sau</button>` : ""}</div></div></div>`);
    pt.classList.add("mo");
  }
  const moThe = (id) => ((hsX = id), veThe(), id && play("tick"));

  /* ---------- Từng tích tắc: đồng hồ, đếm ngược, gọi tên ---------- */
  let cdOld = -1, cheerOld = {}, tipT = 0;
  function tick() {
    if (!D || !D.meta) return;
    const m = D.meta, st = D.state || {}, i = st.i || 0, now = S.now();
    latTrang();
    const t = u.$("#tm"), b = u.$("#tb"), x = u.$("#tx");
    if (t) {
      const base = A.limitOf((D.q || {})[i] || {}, m.cfg), lim = base + (Number((st.more || {})[i]) || 0);
      const left = Math.min(lim, Math.max(0, lim - (now - ((st.at || {})[i] || now)) / 1000));
      const s = String(Math.ceil(left));
      if (t.textContent !== s) t.textContent = s;
      if (b) b.style.strokeDasharray = `${(left / (lim || 1)) * 100} 100`;
      t.parentNode.classList.toggle("low", left <= 5);
      if (left <= 5 && left > 0 && Math.ceil(left) !== tick.l) ((tick.l = Math.ceil(left)), play("tickHi"));
    }
    if (x && (m.cfg || {}).total && st.t0) {
      const l = Math.max(0, m.cfg.total * 60 + (Number(st.moreAll) || 0) - (now - Math.max(st.t0, st.go || 0)) / 1000);
      x.textContent = `${Math.floor(l / 60)}:${u.pad(Math.floor(l % 60))}`;
    }
    // Băng tiếp sức: hệ số và số giây còn lại
    const bo = m.status === "run" ? A.boostNow(st, now) : null, kb = bo ? `x${String(bo.k).replace(".", ",")}|${Math.max(0, Math.ceil((bo.t + bo.d * 1000 - now) / 1000))}` : "";
    if (kb !== tick.bo) {
      tick.bo = kb;
      let e = u.$(".bang-bo", pj);
      if (!bo) e && e.remove();
      else {
        if (!e) ((e = u.html(`<div class="bang-bo"><b></b><span>Trả lời đúng lúc này được nhân điểm</span><em class="ar-num"></em></div>`)), pj.appendChild(e));
        const [a1, b1] = kb.split("|");
        e.firstElementChild.textContent = a1;
        e.lastElementChild.textContent = b1;
      }
    }
    // Đếm ngược vào trận
    const left = m.status === "run" && st.go ? Math.ceil((st.go - now) / 1000) : 0;
    if (left !== cdOld) {
      const was = cdOld;
      cdOld = left;
      if (left > 0 && left <= 4) ((po.innerHTML = `<div class="dem"><b class="ar-num" style="animation-duration:.95s">${left > 3 ? "Sẵn sàng" : left}</b></div>`), left <= 3 && play("tickHi"));
      else if (was > 0) ((po.innerHTML = `<div class="dem het"><b>Bắt đầu!</b></div>`), play("start"), setTimeout(() => (po.innerHTML = ""), 800));
    }
    if (m.status === "wait" && Date.now() - tipT > 6000) ((tipT = Date.now()), draw());
    // Hẹn giờ tự bắt đầu
    const h = u.$("#hen");
    if (h) {
      const s = henT ? Math.max(0, Math.ceil((henT - Date.now()) / 1000)) : 0, t2 = henT ? `tự bắt đầu sau ${Math.floor(s / 60)}:${u.pad(s % 60)}` : "";
      if (h.textContent !== t2) h.textContent = t2;
      if (henT && s <= 0 && rows0()) ((henT = hen = 0), H.start());
    }
  }
  // Gọi ngẫu nhiên: chạy qua nhiều nhân vật rồi dừng ở bạn được chọn
  let pkOld = 0, pkT = 0, goiThang = "";
  function pick() {
    const pk = (D.state || {}).pk;
    if (!pk) return pkOld && ((pkOld = 0), clearTimeout(pkT), (po.innerHTML = ""));
    if (pk.t === pkOld) return;
    const late = pkOld === 0 && S.now() - pk.t > 9000;
    pkOld = pk.t;
    if (late) return;
    const rows = H.rows(), me = rows.find((r) => r.uid === pk.u);
    if (!me) return;
    clearTimeout(pkT);
    A.av(me.p.av, 150, "lon");
    const l = u.shuffle(rows, pk.t);
    let k = 0, ms = goiThang === pk.u ? 999 : 60;
    goiThang = "";
    play(ms > 60 ? "award" : "drumroll", 2.3);
    const face = (r, end) => (po.innerHTML = `<div class="goi ${end ? "xong" : ""}"><p>${end ? "Mời bạn" : "Ai sẽ trả lời?"}</p><div>${A.av(r.p.av, end ? 330 : 260, end ? "lon" : "")}</div><h1>${u.esc(end ? r.show : names[r.uid])}</h1></div>`);
    const go = () => {
      if (ms > 330 || cfg().calm) return face(me, 1), burst(90), (pkT = setTimeout(() => (po.innerHTML = ""), 14000));
      face(l[k++ % l.length]);
      ms *= 1.13;
      pkT = setTimeout(go, ms);
    };
    go();
  }
  // Biểu cảm học sinh thả: bay lên màn chiếu và gửi tới máy các bạn khác (qua nhánh ctl mà máy học sinh vốn đang theo dõi)
  const seenEm = {};
  let emQ = [], emGui = 0, emH = 0;
  function guiEm() {
    if (!emQ.length || emH) return;
    const n = Object.keys(D.p || {}).length, gap = n > 120 ? 3500 : 1500;
    emH = setTimeout(() => {
      emH = 0;
      emGui = Date.now();
      const v = `${S.now().toString(36)}|${emQ.splice(0, emQ.length).slice(-8).map((x) => `${x.k}~${x.u}~${x.n.replace(/[~,|]/g, " ").slice(0, 14)}`).join(",")}`;
      if (!H.leading()) return;
      S.update(A.p(ma), Object.fromEntries(Object.keys(D.p || {}).map((x) => [`ctl/${x}/e`, v]))).catch((e) => console.warn(e));
    }, Math.max(60, gap - (Date.now() - emGui)));
  }
  function floats() {
    if (!cfg().em) return;
    u.entries(D.em).forEach(([id, e]) => {
      if (seenEm[id] === e.t) return;
      const old = seenEm[id] == null && S.now() - e.t > 5000;
      seenEm[id] = e.t;
      if (old || !(D.p || {})[id] || !A.EM[e.k]) return;
      const ten = A.short(A.show(D.meta, id, D.p[id]));
      emQ.push({ k: e.k, u: id.slice(-6), n: ten });
      const a = SK.get(id), x0 = a ? (gon ? TX + a.x * TL : a.x) : 100 + Math.random() * 1400, y0 = a ? (gon ? TY + (a.y - 110 * a.s) * TL : a.y - 110 * a.s) : 880;
      for (let i = 0; i < 3; i++) {
        const x = u.html(`<div class="pj-em" style="left:${x0 + (i ? (Math.random() - 0.5) * 110 : 0)}px;top:${y0}px;--d:${(Math.random() - 0.5) * 120}px;--c:${430 + Math.random() * 260}px;--s:${i ? 0.55 + Math.random() * 0.25 : 1};animation-delay:${i * 130}ms">${A.EM[e.k]}${i || a ? "" : `<span>${u.esc(ten)}</span>`}</div>`);
        pj.appendChild(x);
        setTimeout(() => x.remove(), 3600);
      }
      if (a) SK.cheer(a, 2);
    });
    guiEm();
  }
  // Tiếng và cú nhảy khi có người vào phòng hoặc vừa trả lời
  let known = null;
  function events() {
    const m = D.meta, ids = Object.keys(D.p || {});
    if (known && m.status === "wait" && ids.some((x) => !known.has(x))) play("join");
    known = new Set(ids);
    const i = (D.state || {}).i || 0;
    if (m.pace === "gv" && m.status === "run" && ((D.state || {}).open || {})[i] === 1) {
      const n = {};
      H.rows().forEach((r) => {
        if (r.items[i].v == null) return;
        n[r.uid] = i;
        if (cheerOld[r.uid] !== i) SK.cheer(r.uid, 1);
      });
      cheerOld = n;
    }
  }

  /* ---------- Thanh trên: tên phiên, tình hình trận, mọi nút điều khiển ---------- */
  const I = (p) => `<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
  const IC = {
    an: I('<path d="M9 5l7 7-7 7"/>'),
    ve: I('<path d="M15 5l-7 7 7 7"/>'), goi: I('<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3.500"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3"/>'), chay: I('<path d="M4 6l7 6-7 6zM13 6l7 6-7 6z"/>'), anh: I('<rect x="3" y="5" width="18" height="14" rx="2.500"/><circle cx="9" cy="10" r="1.600"/><path d="M4 17l5-4 3 2.500 4-4 4 4"/>'), dung: I('<path d="M8 5v14M16 5v14"/>'), choi: I('<path d="M7 5l12 7-12 7z"/>'), lop: I('<circle cx="9" cy="8" r="3.200"/><path d="M3 19c.6-3.400 3-5 6-5s5.400 1.600 6 5M16 5.500a3 3 0 0 1 0 5.500M18 14.500c1.700.7 2.700 2.200 3 4.500"/>'),
    loa: I('<path d="M4 9v6h4l5 4V5L8 9zM16.500 8.500a5 5 0 0 1 0 7M19 6a8.500 8.500 0 0 1 0 12"/>'), cam: I('<path d="M4 9v6h4l5 4V5L8 9zM17 9.500l5 5M22 9.500l-5 5"/>'), to: I('<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>'), co: I('<path d="M5 21V4h13l-2.500 4.500L18 13H5"/>'), lua: I('<path d="M13 3c4 0 7 1 8 0-1 5-2 9-6 12l-4 3-5-5 3-4c1-2 2-4 4-6zM6 14c-2 1-3 4-3 7 3 0 6-1 7-3M15.500 8.500h.01"/>'), cuoi: I('<circle cx="12" cy="12" r="9"/><path d="M8 14c1 1.700 2.400 2.500 4 2.500s3-.8 4-2.500M9 9.500h.01M15 9.500h.01"/>'), gio: I('<circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.500 2M9 2h6"/>'), bang: I('<path d="M4 20V10M10 20V4M16 20v-7M21 20H3"/>'), lai: I('<path d="M4 12a8 8 0 1 0 2.500-5.800M4 4v4h4"/>'), nha: I('<path d="M4 11.500 12 5l8 6.500M6.500 10v9h11v-9M10 19v-5h4v5"/>'), xem: I('<path d="M2.500 12C5 7.500 8.200 5.500 12 5.500s7 2 9.500 6.500c-2.500 4.500-5.700 6.500-9.500 6.500S5 16.500 2.500 12z"/><circle cx="12" cy="12" r="3"/>'), kin: I('<path d="M2.500 12C5 7.500 8.200 5.500 12 5.500s7 2 9.500 6.500c-2.500 4.500-5.700 6.500-9.500 6.500S5 16.500 2.500 12zM4 20 20 4"/>'), sao: I('<path d="M8 4h8v5a4 4 0 0 1-8 0zM8 5.500H4.500c0 3 1.200 4.700 3.700 5M16 5.500h3.500c0 3-1.200 4.700-3.700 5M12 13v4M8.500 20h7M10 17h4"/>'), chep: I('<rect x="8" y="8" width="12" height="12" rx="2.500"/><path d="M16 8V5.500A1.500 1.500 0 0 0 14.500 4h-9A1.500 1.500 0 0 0 4 5.500v9A1.500 1.500 0 0 0 5.500 16H8"/>')
  };
  const NHA = `arena.html${/che-do=dien-tap/.test(location.search) ? "?che-do=dien-tap&dev=1" : ""}`;
  let mo = "", hen = 0, henT = 0;
  function dau() {
    const m = D.meta, st = D.state || {}, cf = cfg(), over = A.isOver(m), cho = m.status === "wait", run = !cho && !over, toc = m.mode === "toc", n = H.nextStep(), k = A.kc(m), l = [];
    const nut = (a, i, t, tip, cls = "") => l.push(`<button data-a="${a}" class="${cls}" title="${tip}">${IC[i]}<span>${t}</span></button>`);
    if (cho && !cf.calm && toc) nut("th", "anh", "Chủ đề", "Đổi cảnh nền", mo === "th" ? "on" : "");
    if (toc && !cf.paper && !over) nut("em", "cuoi", cf.em ? "Biểu cảm" : "Đã tắt", cf.em ? "Học sinh đang được thả biểu cảm. Bấm để tắt (phím I)" : "Đang tắt biểu cảm. Bấm để bật (phím I)", cf.em ? "on" : "tat");
    if (toc && !cho && (!over || st.rv != null)) nut("pick", "goi", "Gọi bạn", "Gọi ngẫu nhiên một bạn (phím G)");
    if (run && m.pace === "gv" && toc && !cf.paper) nut("auto", "chay", "Tự chạy", "Tự công bố đáp án và sang câu (phím A)", st.auto ? "on" : "");
    if (k === "tranh" && !opened() && !cho) nut("pic", "anh", "Mở tranh", "Mở cả bức tranh");
    if (run && m.kind === "live") nut("pause", m.status === "pause" ? "choi" : "dung", m.status === "pause" ? "Tiếp tục" : "Tạm dừng", "Phím P", m.status === "pause" ? "on" : "");
    const chua = over && st.rv != null;
    if (chua) (nut("back", "ve", "Câu trước", "Phím mũi tên trái"), nut("an", anDa ? "xem" : "kin", anDa ? "Hiện đáp án" : "Ẩn đáp án", "Phím H", anDa ? "on" : ""), nut("dong", "bang", "Tổng kết", "Đóng, về màn tổng kết (phím Esc)"));
    else if (over && rows0()) tk ? m.mode !== "thi" && cf.lb !== false && nut("tk", "sao", "Vinh danh", "Về bục vinh danh") : m.mode !== "thi" && cf.lb !== false && nut("phat", "lai", "Phát lại", "Xem lại màn vinh danh");
    if (run && toc && m.pace === "gv" && !cf.paper && (st.open || {})[st.i || 0] !== 2 && A.limitOf((D.q || {})[st.i || 0] || {}, cf)) nut("them", "gio", "+15 giây", "Thêm 15 giây cho câu này (phím T)");
    if (run && toc && !cf.paper && cf.lb !== false) nut("sk", "lua", "Tiếp sức", "Nhân điểm cho cả lớp trong ít giây", mo === "sk" || A.boostNow(st, S.now()) ? "on" : "");
    if (run && toc && cf.lb !== false && !gon && !thuong(m) && rows0() && xem(m) === "tran" && (m.pace !== "gv" || st.bd === (st.i || 0))) nut("cot", "bang", "Xếp hạng", "Hiện bảng xếp hạng bên cạnh trò chơi (phím B)");
    if (!over) nut("ql", "lop", "Quản lí", "Danh sách học sinh, đội, từng câu, vi phạm (phím Q)", mo === "ql" ? "on" : "");
    if (toc && !cf.calm) nut("snd", sOn ? "loa" : "cam", "Âm thanh", "Phím M", sOn ? "on" : "");
    nut("fs", "to", "Phóng to", "Toàn màn hình (phím F)");
    if (run && !(n && n.k === "end")) nut("end", "co", "Kết thúc", "Kết thúc trận cho cả lớp", "do");
    const chu = mo === "th" && cho ? `<div class="bang-th">${CD.LS.map((t) => `<button data-a="chu" data-i="${t.id}" class="${th() === t.id ? "on" : ""}"><img src="${CD.thumb(t.id)}" alt=""><b>${t.ten}</b></button>`).join("")}</div>` : "";
    const the = run && m.pace !== "gv" && rows0() && m.status !== "pause" ? `<div class="thd-x" role="tablist">${[...(thuong(m) || m.mode === "thi" || cf.lb === false ? [] : [["tran", "Trò chơi"]]), ...(m.mode === "thi" || cf.lb === false ? [["", "Tiến độ"]] : [["bxh", "Xếp hạng"]]), ["cau", "Từng câu"]].map(([x, t]) => `<button role="tab" data-a="xem" data-i="${x}" class="${(m.mode === "thi" || cf.lb === false ? xemV : xem(m)) === x ? "on" : ""}">${t}</button>`).join("")}</div>` : "";
    const suc = mo === "sk" && run ? `<div class="bang-sk">${[[2, 30, "Nhân đôi điểm", "Trong 30 giây"], [1.5, 60, "Nhân rưỡi điểm", "Trong 60 giây"]].map(([k2, d, t, p]) => `<button data-a="suc" data-k2="${k2}" data-d="${d}"><i>x${String(k2).replace(".", ",")}</i><b>${t}</b><span>${p}</span></button>`).join("")}</div>` : "";
    return `<header class="thd ${cho ? "cho" : ""}"><button class="thd-v" data-a="ve" title="${over ? "Về báo cáo của phiên" : "Rời màn chiếu"}" aria-label="${over ? "Về báo cáo của phiên" : "Rời màn chiếu"}">${IC.ve}</button>${cho ? `<img class="thd-l lo" src="assets/img/logo-arena-toi.svg" alt="360° Arena">` : k && !thuong(m) ? `<img class="thd-l" src="${A.LGO(k)}" alt="${A.KC[k].ten}">` : `<img class="thd-l lo" src="assets/img/logo-arena-toi.svg" alt="360° Arena">`}${run ? `<b class="thd-t trong" title="${u.esc(m.title)}"></b>` : `<b class="thd-t">${u.esc(m.title)}</b>`}${the}<div class="thd-g">${HD}${gon || xem(m) === "bxh" || xemV === "cau" ? "" : dung(m)}</div>${over && !tk && !chua && tuSang ? `<span class="vg" style="--t:${TU_SANG}ms;--d:${vgD()}ms" title="Tự sang màn tổng kết"><svg viewBox="0 0 44 44"><circle cx="22" cy="22" r="18"/><circle class="v" cx="22" cy="22" r="18" pathLength="100"/></svg><i>${IC.choi}</i></span>` : ""}<nav>${l.join("")}</nav>${over ? (chua ? `<button class="thd-m" data-a="step">${H.hard()[st.rv + 1] != null ? "Câu tiếp theo" : "Xong"}</button>` : tk || !rows0() ? `<button class="thd-m do" data-a="thoat">Thoát</button>` : `<button class="thd-m" data-a="step">Tiếp</button>`) : n && !cho ? `<button class="thd-m" data-a="step" ${n.off ? "disabled" : ""}>${n.ten}</button>` : ""}</header>${chu}${suc}`;
  }
  // Vòng đếm: giữ nguyên độ trễ đã tính để thanh không chạy lại mỗi lần vẽ
  let vgK = 0, vgV = 0;
  const vgD = () => (vgK !== tuSang && ((vgK = tuSang), (vgV = Math.round(tuSang - Date.now() - TU_SANG))), vgV);
  const rows0 = () => H.rows().length;
  const tiLe = (rows) => {
    let a = 0, b = 0;
    rows.forEach((r) => r.items.forEach((x) => x.r != null && ((a += x.r), b++)));
    return b ? Math.round((a / b) * 100) : null;
  };
  // Tỉ lệ đúng của cả lớp tính trên các câu đã trả lời
  const dung = (m) => {
    if (m.mode !== "toc" || m.pace === "gv" || m.status === "wait" || A.isOver(m) || cfg().lb === false) return "";
    const p = tiLe(H.rows());
    if (p == null) return "";
    return `<span class="dx" title="Tỉ lệ đúng của cả lớp"><small>Cả lớp đúng</small><b class="ar-num">${p}%</b><i><u style="transform:scaleX(${p / 100})"></u></i></span>`;
  };
  // Ngăn “Quản lí lớp”: chính trang điều khiển, thu gọn trong khung bên phải
  let ql = null;
  const quanLi = (on = !ql) => {
    if (ql) ql.classList.remove("on"), setTimeout((x) => x.remove(), 260, ql), (ql = null);
    if (on) {
      ql = u.html(`<aside class="ql" aria-label="Quản lí lớp"><header><b>Quản lí lớp</b><button aria-label="Đóng">✕</button></header><iframe title="Quản lí lớp" src="arena.html?nhung=1${/che-do=dien-tap/.test(location.search) ? "&che-do=dien-tap&dev=1" : ""}#/phien/${ma}"></iframe></aside>`);
      document.body.appendChild(ql);
      requestAnimationFrame(() => ql && ql.classList.add("on"));
      ql.querySelector("button").onclick = () => quanLi(false);
    }
    mo = on ? "ql" : "";
    draw();
  };
  let hideT = 0;
  const wake = (ms = 3500) => {
    document.documentElement.classList.remove("an-chuot");
    clearTimeout(hideT);
    hideT = setTimeout(() => document.documentElement.classList.add("an-chuot"), ms);
  };
  const music = () => {
    if (!sOn || !D || !D.meta) return;
    const m = D.meta, on = m.mode === "toc" && !cfg().calm && m.status !== "pause", v = m.status === "wait" ? 0.5 : A.isOver(m) ? 0.4 : 0.3;
    if (on && !CD.playing) CD.music(cfg().th || "vutru", v);
    else if (on) CD.volume(v);
    else CD.stop();
  };
  const sound = (on) => {
    sOn = on;
    if (on) (snd.unlock && snd.unlock(), music());
    else CD.stop();
    if (D && D.meta) put(ph, "h", dau());
  };
  const full = () => {
    const d = document.documentElement;
    document.fullscreenElement ? document.exitFullscreen() : (d.requestFullscreen || d.webkitRequestFullscreen || (() => {})).call(d);
  };
  let buocT = 0;
  const DO = {
    step: () => {
      (D.state || {}).pk && H.pickOff();
      if (!A.isOver(D.meta)) return H.step();
      // Vinh danh → Tổng kết → từng câu chữa → về Tổng kết. Bấm đúp không nhảy hai bước
      if (Date.now() - buocT < 450) return;
      buocT = Date.now();
      if ((D.state || {}).rv != null) return H.review(1);
      if (!tk && rows0()) return dungFin(), (tk = true), draw();
      if (rows0()) H.review(1);
    },
    back: () => {
      if (!A.isOver(D.meta)) return;
      const rv = (D.state || {}).rv;
      if (rv != null) return rv > 0 ? H.review(-1) : H.reviewAt(null);
      if (tk) ((tk = false), draw());
    },
    chua: () => H.reviewAt(H.hard()[0]),
    dong: () => H.reviewAt(null),
    an: () => ((anDa = !anDa), draw()),
    phat: () => (dungFin(), (fin = 0), (finale.live = true), (tk = false), draw()),
    thoat: () => (location.href = `${NHA}#/baocao/${ma}`),
    ve: async () => {
      const m = D.meta;
      if (A.isOver(m)) return DO.thoat();
      if (await u.confirm(m.status === "wait" ? "Rời phòng chờ? **Phòng vẫn mở**, học sinh vẫn ở lại. Muốn vào lại, mở Phiên và báo cáo." : "Rời màn chiếu khi trận đang diễn ra? **Trận vẫn chạy**, học sinh vẫn làm bài. Muốn vào lại, mở Phiên và báo cáo.", "Rời màn chiếu")) location.href = `${NHA}#/lichsu`;
    },
    tkt: (b) => ((tkT = b.dataset.i), draw()),
    tkx: () => ((tkX = tkX === "kho" ? "tt" : "kho"), draw()),
    tkg: () => ((tkG = !tkG), draw()),
    tkn: () => ((tkN = !tkN), draw()),
    giao: () => ((mo = mo === "giao" ? "" : "giao"), draw()),
    giaoS: () => (location.href = `${NHA}#/baocao/${ma}/sai`),
    giaoC: () => (location.href = `${NHA}#/giao/${D.meta.set}`),
    pick: () => H.pick(),
    cot: () => { coCot = !coCot; try { localStorage.setItem("l360:ar-cot", coCot ? "1" : "0"); } catch (e) {} draw(); },
    tr: (b) => latTrang(Number(b.dataset.i)),
    dongT: () => moThe(""),
    goiHs: () => { const id = hsX; moThe(""); goiThang = id; H.pick(id); },
    hsT: (b) => { const l = H.rows(), k = l.findIndex((x) => x.uid === hsX); moThe(l[(k + Number(b.dataset.i) + l.length) % l.length].uid); },
    auto: () => H.setAuto(!(D.state || {}).auto),
    pic: () => S.update(A.p(ma), { "state/tr": 1 }).then(() => (burst(120), play("award"))),
    pause: () => H.pause(),
    end: async () => (await u.confirm("Kết thúc trận cho cả lớp? Các câu đã trả lời vẫn được tính.", "Kết thúc")) && H.end(),
    snd: () => sound(!sOn),
    fs: full,
    em: () => H.upd({ "meta/cfg/em": !cfg().em }),
    th: () => ((mo = mo === "th" ? "" : "th"), draw()),
    chu: (b) => ((mo = ""), CD.playing && CD.stop(), H.upd({ "meta/cfg/th": b.dataset.i })),
    hen: (b) => ((hen = hen === Number(b.dataset.i) ? 0 : Number(b.dataset.i)), (henT = hen ? Date.now() + hen * 60000 : 0), draw()),
    ql: () => quanLi(),
    xem: (b) => ((xemV = b.dataset.i), draw()),
    sk: () => ((mo = mo === "sk" ? "" : "sk"), draw()),
    suc: (b) => ((mo = ""), H.boost(Number(b.dataset.k2), Number(b.dataset.d)), play("award"), burst(80)),
    them: () => H.more(15),
tk: () => (dungFin(), (tk = !tk), draw()),
    cau: (b) => H.reviewAt(Number(b.dataset.i)),
    lai: () => (location.href = `${NHA}#/tochuc/${D.meta.set}`),
    cl: () => u.copy(A.link(ma)).then(() => u.toast("Đã sao chép link.", "ok")),
    cm: () => u.copy(ma).then(() => u.toast("Đã sao chép mã.", "ok"))
  };
  const act = (a, b) => {
    const n = b || (a === "back" ? 1 : pj.querySelector(`[data-a="${a}"]`));
    if (a === "cot" && !n && !gon) return;
    if (D && D.meta && n && !n.disabled) DO[a](n);
    else if (a === "step" && D && D.meta && A.isOver(D.meta) && tk) DO.step(); // màn tổng kết: phím cách mở phần chữa bài
  };
  function bind() {
    pj.onclick = (e) => {
      // Nhân vật có thể đứng đè lên nút: nút bên dưới luôn được ưu tiên
      const b = e.target.closest("[data-a]") || (e.target.closest(".sk-a") && document.elementsFromPoint(e.clientX, e.clientY).map((x) => x.closest("button[data-a]")).find(Boolean));
      if (!b) {
        const h = e.target.closest("[data-hs]");
        if (h) return moThe(h.dataset.hs);
        if (hsX && !e.target.closest(".ths")) moThe("");
        return;
      }
      b.blur();
      if (b.dataset.a !== "snd" && !sound.done) ((sound.done = 1), sound(true));
      act(b.dataset.a, b);
    };
    // Trình duyệt chỉ cho phát tiếng sau khi có người chạm vào trang
    const first = () => { if (sound.done) return; sound.done = 1; sound(true); };
    document.addEventListener("pointerdown", (e) => !e.target.closest('[data-a="snd"]') && first());
    document.addEventListener("mousemove", () => wake());
    document.addEventListener("keydown", (e) => {
      if (e.ctrlKey || e.metaKey || e.altKey || document.querySelector(".modal")) return;
      const k = { " ": "step", ArrowRight: "step", PageDown: "step", Enter: "step", ArrowLeft: "back", PageUp: "back", g: "pick", a: "auto", p: "pause", m: "snd", f: "fs", i: "em", q: "ql", t: "them", x: "sk", b: "cot", h: D && A.isOver(D.meta) ? "an" : "", Escape: hsX ? "dongT" : ql ? "ql" : mo === "sk" ? "sk" : mo === "giao" ? "giao" : mo ? "th" : D && A.isOver(D.meta) && (D.state || {}).rv != null ? "dong" : "" }[e.key.length === 1 ? e.key.toLowerCase() : e.key];
      if (!k) return;
      e.preventDefault();
      if (k !== "snd") first();
      else sound.done = 1;
      act(k);
    });
    wake(6000);
  }

  fit();
  window.addEventListener("resize", fit);
  (async function init() {
    await S.ready;
    if (L360.isLocal) await S.auth.signInTeacher();
    if (!ma || !S.auth.user || S.auth.user.anonymous) return note("Chưa đăng nhập giáo viên", "Mở màn chiếu từ trang điều khiển của 360° Arena, trên cùng trình duyệt.");
    H.open(ma, { onDraw: draw });
    bind();
    const paint = A.every(() => {
      const s = JSON.stringify(D && [D.meta, D.state, D.p, D.ans, D.done, D.gr, D.pw, u.entries(D.ctl).map(([k, x]) => [(x || {}).tm, (x || {}).x])]);
      if (s !== sig) {
        sig = s;
        draw();
        if (D && D.meta) (events(), pick(), tick());
      }
      if (D && D.meta) H.work(H.rows());
    }, 300);
    S.onSlow(A.p(ma), (v) => {
      D = v;
      if (v) ((v.code = ma), (v.__n = ++nth), A.hyd(v), H.data(v), v.meta && floats());
      paint();
    });
    setInterval(tick, 200);
  })();
})();
