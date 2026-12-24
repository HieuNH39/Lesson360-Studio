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
  app.innerHTML = `<div class="pj"><div class="pj-m" id="pm"></div><div class="sk" id="sk"></div><div class="pj-f" id="pf"></div><div class="pj-o" id="po"></div></div>`;
  const pj = u.$(".pj"), pm = u.$("#pm"), pf = u.$("#pf"), po = u.$("#po");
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
  const show = (cls, h, actors, o = {}) => {
    const c = `pj ${cls} ${cfg().calm ? "calm" : ""}`;
    if (pj.className !== c) pj.className = c;
    const ch = put(pm, "m", h);
    put(pf, "f", o.front || "");
    SK.set(actors || [], o);
    return ch;
  };
  const note = (t, d) => show("mid", `<h1>${t}</h1><p>${d}</p>`);
  const cfg = () => (D && D.meta && D.meta.cfg) || {};
  const play = (n, ...a) => sOn && !cfg().calm && snd[n] && snd[n](...a);
  const burst = (n) => !cfg().calm && CD.burst(n);

  /* ---------- Dùng chung ---------- */
  let names = {};
  const setNames = (rows) => {
    const c = {};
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
  const actor = (r, p, o = {}) => Object.assign({ id: r.uid, av: r.p.av || "robot", ten: names[r.uid] }, p, o);
  const strip = (rows, o = {}) => {
    const l = stage(rows), p = SK.strip(l.length, o.x0 || 60, o.x1 || 1540, o.y || 886, o.s || 0.52);
    return l.map((r, i) => actor(r, p[i], Object.assign({ name: false, z: 400 + i }, o.f ? o.f(r) : {})));
  };
  const head = (m, mid = "", r = "") => `<header class="pjh"><b class="pjh-t ellipsis">${u.esc(m.title)}</b>${mid}<span class="grow"></span>${r}</header>`;
  const code = (m) => ((m.cfg || {}).paper || A.isOver(m) ? "" : `<span class="chip">Mã <b class="ar-num">${num}</b></span>`);
  const bar = (p, cls = "") => `<div class="tien ${cls}"><i style="transform:scaleX(${Math.max(0, Math.min(1, p))})"></i></div>`;
  const medal = ["🥇", "🥈", "🥉"];
  let rankOld = {}, rankNew = {};
  const markRank = (rows) => ((rankOld = rankNew), (rankNew = Object.fromEntries(rows.map((r, i) => [r.uid, i]))));
  const top = (rows, n) => {
    const mx = Math.max(1, ...rows.map((r) => r.game));
    return `<ol class="top">${rows.slice(0, n).map((r, i) => `<li data-k="${r.uid}" class="${rankOld[r.uid] > i ? "len" : ""}"><b class="ar-num">${medal[i] || i + 1}</b>${A.av(r.p.av, 56)}<span class="ellipsis">${u.esc(names[r.uid])}${A.star(r.again)}</span><i style="transform:scaleX(${r.game / mx})"></i><em class="ar-num">${vn(r.game)}</em></li>`).join("")}</ol>`;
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
    const k = A.kc(m), c = m.cfg || {}, l = [];
    if (k === "trum") l.push(`Cả lớp cùng hạ <b>${A.TRUM[th()]}</b>!`, "Mỗi câu đúng là một đòn đánh.", "Đúng 3 câu liền: đòn chí mạng!");
    if (k === "dat") l.push("Trả lời đúng để đội em mở rộng lãnh thổ.", "Hết đất trống thì giành ô của đội dẫn đầu.");
    if (k === "dinh") l.push(`Mục tiêu: cả lớp nắm vững <b>${c.goal || 80}%</b> nội dung.`, "Không tính nhanh chậm. Câu sai được làm lại.");
    if (k === "tranh") l.push("Mỗi câu đúng góp phần lật một mảnh ghép.", "Đoán xem bức tranh nói về điều gì?");
    if (k === "dua") l.push(c.team ? "Điểm của cả đội đẩy thuyền rồng đi xa." : c.tg === "khong" ? "Trả lời đúng để tiến về đích." : "Đúng và nhanh thì chạy xa hơn.");
    if (A.va(m)) l.push("Làm xong được sửa câu sai để thêm điểm.");
    if (c.pw && m.pace !== "gv" && !c.paper) l.push(c.pw === 2 ? `Cứ đúng ${A.PWN} câu, em nhận một vật phẩm.` : "Cứ 3 câu trả lời, em nhận một vật phẩm.");
    return l;
  };
  function lobby(m, rows) {
    const c = m.cfg || {}, N = rows.length, k = A.kc(m), t = Number(c.team) ? A.teams(rows, m).sort((a, b) => a.i - b.i) : [];
    const ls = luat(m), tip = ls.length ? ls[Math.floor(Date.now() / 6000) % ls.length] : "";
    const link = A.link(ma), host = new URL(link);
    const sign = c.paper
      ? `<section class="bang the"><h1>${u.esc(m.title)}</h1><div><p><b>1</b>Lấy thẻ đúng số của em.</p><p><b>2</b>Xoay để chữ em chọn (A, B, C, D) nằm trên cùng.</p><p><b>3</b>Giơ thẳng thẻ về phía thầy cô, tay không che ô đen.</p></div></section>`
      : `<section class="bang"><div class="bang-t"><h1 class="ellipsis">${u.esc(m.title)}</h1><p>Vào <b>${host.host}${host.pathname}</b> hoặc quét mã</p><div class="ma ar-num">${num}</div></div><div class="qr">${u.qr(link, 8)}</div></section>`;
    const chips = `<div class="chips ${t.length ? "giua2" : ""}"><span class="chip to">${k ? `${A.KC[k].icon} ${A.KC[k].ten}` : A.MODES[m.mode].ten} · ${m.n} câu</span><span class="chip to so"><b class="ar-num">${N}${m.ls ? "/" + Object.keys(m.ls).length : ""}</b> bạn đã vào</span>${tip && !t.length ? `<span class="chip to mo" data-k="${u.hash(tip)}"><span>${tip}</span></span>` : ""}</div>`;
    let act = [], zone = "";
    if (t.length) {
      const w = 1520 / t.length;
      zone = `<div class="co">${t.map((x, i) => `<div style="left:${40 + w * i}px;width:${w}px;--tm:${x.mau}"><span>${x.icon} ${x.ten} <b class="ar-num">${x.n}</b></span></div>`).join("")}</div>`;
      t.forEach((x, i) => {
        const l = joinOrder(x.r).slice(-Math.floor(MAX / t.length)), p = SK.crowd(l.length, 50 + w * i, 30 + w * (i + 1), 524, 846, 1);
        l.forEach((r, j) => act.push(actor(r, p[j])));
      });
      const l = joinOrder(rows.filter((r) => r.ctl.tm == null)).slice(0, 6);
      l.forEach((r, j) => act.push(actor(r, { x: 800 + (j - (l.length - 1) / 2) * 130, y: 880, s: 0.8, w: 120 })));
    } else {
      const l = stage(rows), p = SK.crowd(l.length, 50, 1550, 440, 846);
      act = l.map((r, i) => actor(r, p[i]));
    }
    // Chưa có ai: ba nhân vật dẫn trò đứng chờ để màn hình không trống
    if (!N) MASCOT.forEach(([id, av], i) => act.push({ id: "m-" + id, av, ten: "", x: 800 + (i - 1) * 230, y: i === 1 ? 850 : 820, s: i === 1 ? 1.35 : 1.1 }));
    show("lobby" + (t.length ? " tm" : ""), sign + chips + zone, act, { front: !N && !c.paper ? `<div class="loi">Quét mã để nhân vật của em xuất hiện ở đây nhé!</div>` : "" });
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
        if (e.scrollHeight <= e.clientHeight + 1 && ![...e.querySelectorAll(".ar-opt .tx")].some((x) => x.scrollWidth > x.clientWidth + 2)) break;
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
    const own = q.type === "essay" || q.type === "dien";
    const body = own ? `<p class="tren">Trả lời trên máy của em</p>` : q.type === "tf" ? `<div class="ys">${q.opts.map((o, k) => `<p><b>${"abcdefgh"[k]})</b> ${A.clean(o)}</p>`).join("")}</div>` : A.answers(q, { off: true });
    const the = cf.paper ? `<div class="the-so">${rows.slice().sort((a, b) => a.uid.localeCompare(b.uid)).map((r) => `<span class="${r.items[i].v != null ? "on" : ""}">${Number(r.uid.slice(2))}</span>`).join("")}</div>` : "";
    show("ask", `${head(m, "", `${qnum(m, i)}<span class="chip dam"><b class="ar-num">${n}/${rows.length}</b> ${cf.paper ? "thẻ đã quét" : "đã trả lời"}</span>${A.limitOf(q, cf) ? `<div class="dong"><svg viewBox="0 0 44 44"><circle cx="22" cy="22" r="19"/><circle id="tb" cx="22" cy="22" r="19" pathLength="100"/></svg><b class="ar-num" id="tm"></b></div>` : ""}`)}<div class="qs"><div class="qc">${A.head(q)}</div>${body}</div>${the}`,
      cf.paper ? [] : strip(rows, { f: (r) => ({ cls: r.items[i].v != null ? "xong" : "cho" }) }), { ms: 600, drop: false });
    fitText("a" + i);
  }
  function answered(m, rows, i, rv) {
    const cf = m.cfg || {}, q = A.norm((D.q || {})[i] || {}), c = A.byQuestion(D, rows)[i], K = (D.key || {})[i] || {};
    const side = rv ? "" : m.mode === "toc" && cf.lb !== false ? mini(m, rows) : "";
    const pc = c.n ? u.pct(c.sum, c.n) : 0;
    const ans = q.type === "essay" ? "" : A.answers(q, { key: c.key, off: true, cnt: A.choice(q.type) ? c.cnt : null, total: c.n, exps: null });
    show("ask done" + (side ? " co-ben" : ""), `${head(m, "", `${rv ? `<span class="chip dam">Chữa bài ${rv}</span>` : ""}${qnum(m, i)}${q.type === "essay" ? "" : `<span class="chip dam ${pc >= 70 ? "tot" : pc < 50 ? "kem" : ""}"><b class="ar-num">${pc}%</b> trả lời đúng</span>`}`)}<div class="qs"><div class="qc">${A.head(q, { open: false })}</div>${ans}${q.type === "tf" ? `<p class="tfs">${q.opts.map((_, k) => `<span>${"abcdefgh"[k]}) <b>${u.pct(c.key[k] === "1" ? c.cnt[k] : c.n - c.cnt[k], c.n)}%</b> đúng</span>`).join("")}</p>` : ""}${cf.exp !== false && A.plain(K.e) ? `<div class="gt"><b>Giải thích.</b> ${A.clean(K.e)}</div>` : ""}</div>${side ? `<aside class="ben">${side}</aside>` : ""}`,
      cf.paper || rv ? [] : strip(rows), { ms: 600, drop: false });
    fitText((rv ? "r" : "b") + i);
  }
  // Ô nhỏ bên phải khi công bố đáp án
  function mini(m, rows) {
    const k = A.kc(m), team = Number(cfg().team);
    if (k === "trum") {
      const b = A.boss(rows, m);
      return `<h2>${A.TRUM[th()]}</h2><img class="trum-n ${b.dead ? "guc" : ""}" src="assets/arena/trum-${th()}.webp" alt=""><div class="mau">${bar(b.left, "do")}<b class="ar-num">${b.dead ? "Đã bị hạ!" : `Còn ${Math.max(1, Math.round(b.left * 100))}% máu`}</b></div>`;
    }
    if (k === "dat") return `<h2>Bản đồ</h2>${landSvg(A.land(rows, m), 430, 300)}${teamBars(m, rows)}`;
    if (k === "dinh") {
      const c = A.climb(rows, m);
      return `<h2>Chinh phục đỉnh</h2>${ring(c)}<p class="ben-p">${c.ok ? "Cả lớp đã đạt mục tiêu!" : `Mục tiêu ${Math.round(c.goal * 100)}%`}</p>`;
    }
    if (k === "tranh") return `<h2>Mảnh ghép</h2>${picture(m, rows, 430, 290)}<p class="ben-p">${A.puzzle(rows, m, ma).k}/${A.puzzle(rows, m, ma).N} mảnh đã lật</p>`;
    return `<h2>Bảng xếp hạng</h2>${team ? teamBars(m, rows) + top(rows, Math.max(2, 6 - team)) : top(rows, 6)}`;
  }

  /* ================= CÁC CẢNH TRẬN ================= */
  const clock = () => (Number(cfg().total) && D.meta.pace !== "gv" ? `<span class="chip dam gio">⏱ <b class="ar-num" id="tx"></b></span>` : "");
  const state = (m, rows) => {
    const dn = rows.filter((r) => r.fin).length;
    return m.pace === "gv" ? qnum(m, (D.state || {}).i || 0) : `<span class="chip dam"><b class="ar-num">${dn}/${rows.length}</b> bạn đã xong</span>`;
  };
  function dua(m, rows) {
    markRank(rows);
    if (Number(cfg().team)) return thuyen(m, rows);
    const x0 = 120, x1 = 1390, y0 = 312, y1 = 872, l = rows.length > 45 ? rows.slice(0, 45) : rows;
    const R = SK.race(l, m, x0, x1, y0, y1);
    show("dua", `${head(m, "", code(m) + state(m, rows) + clock())}<div class="dan">${rows.filter((r) => r.game > 0).slice(0, 5).map((r, i) => `<div data-k="${r.uid}" class="d${i + 1}"><b>${medal[i] || i + 1}</b>${A.av(r.p.av, 58)}<p><span class="ellipsis">${u.esc(names[r.uid])}${A.star(r.again)}</span><em class="ar-num">${vn(r.game)}</em></p></div>`).join("")}</div><div class="duong" style="top:${y0 - 6}px;height:${y1 - y0 + 12}px;--l:${R.h}px"></div><img class="cong" src="assets/arena/cong.webp" alt="">`,
      l.map((r, i) => actor(r, R.pos[r.uid], { ten: (r.game > 0 && i < 3 ? medal[i] + " " : "") + names[r.uid], vui: !!r.fin && i < 3 })), { ms: 1200 });
  }
  function thuyen(m, rows) {
    const t = A.teams(rows, m).sort((a, b) => a.i - b.i), n = t.length, y0 = 150, h = 720 / n, lead = Math.max(1, ...t.map((x) => x.s)), pr = prog(m, rows), rk = A.teams(rows, m).map((x) => x.i);
    const W = Math.min(520, h * 2.35), H0 = W * 0.361;
    const cho = (x) => joinOrder(x.r).slice(0, 8);
    show("thuyen", `${head(m, "", code(m) + state(m, rows) + clock())}<div class="song" style="top:${y0}px;height:${h * n}px;--l:${h}px"></div><img class="cong nho" src="assets/arena/cong.webp" alt="">${t.map((x, i) => {
      const px = 30 + (1370 - W) * (0.05 + 0.95 * pr) * (x.s / lead);
      return `<div class="th" data-k="th${x.i}" style="--tm:${x.mau};top:${y0 + h * (i + 1) - H0 - h * 0.1}px;width:${W}px;height:${H0}px;transform:translateX(${Math.round(px)}px)"><div class="th-n">${cho(x).map((r) => `<span data-k="${r.uid}">${A.av(r.p.av, Math.round(W * 0.17))}</span>`).join("")}</div><img src="assets/arena/thuyen${x.i}.webp" alt=""><p><b>${rk.indexOf(x.i) + 1}</b>${x.icon} ${x.ten}<em class="ar-num">${vn(x.s)}</em></p></div>`;
    }).join("")}`, []);
  }
  // Đánh trùm
  let hitOld = null, bossDead = false;
  const BX = 1180, BY = 610;
  function trum(m, rows) {
    const b = A.boss(rows, m), l = stage(rows), p = SK.crowd(l.length, 40, 920, 300, 846, 1.15), id = th();
    show("trum", `${head(m, "", code(m) + state(m, rows) + clock())}<div class="mau to"><p><b>${A.TRUM[id]}</b><em class="ar-num">${b.dead ? "Đã bị hạ" : Math.max(1, Math.round(b.left * 100)) + "%"}</em></p>${bar(b.left, "do")}</div><img class="trum-i ${b.dead ? "guc" : b.left < 0.35 ? "yeu" : ""}" id="tr" src="assets/arena/trum-${id}.webp" alt="">${b.dead ? `<div class="thang">Cả lớp đã hạ ${A.TRUM[id]}!</div>` : ""}`,
      l.map((r, i) => actor(r, p[i], { vui: b.dead })));
    const now = Object.fromEntries(rows.map((r) => [r.uid, A.hits(r)]));
    if (hitOld) {
      const ev = rows.filter((r) => now[r.uid] > (hitOld[r.uid] || 0) + 1e-6).slice(0, 10);
      ev.forEach((r, i) => setTimeout(() => {
        const crit = r.streak >= 3;
        SK.shoot(r.uid, BX + (Math.random() - 0.5) * 160, BY - 60 + (Math.random() - 0.5) * 120, crit, () => {
          const e = u.$("#tr");
          if (!e) return;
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
      return `<g data-k="${c.k}" class="o ${o == null ? "tr" : ""} ${hot.has(c.k) ? "moi" : ""}"><polygon points="${s([p[0], p[1], p[2], p[3], [p[3][0], p[3][1] + d], [p[2][0], p[2][1] + d], [p[1][0], p[1][1] + d], [p[0][0], p[0][1] + d]])}" style="fill:color-mix(in srgb,${col} 62%,#1B2440)"/><polygon class="m" points="${s(p)}" style="fill:${col}"/>${bs ? `<text x="${x}" y="${y + a * 0.34}" font-size="${a * 1.05}" text-anchor="middle">${A.TEAMS[o][2]}</text>` : o == null && u.hash(c.k) % 5 === 0 ? `<circle cx="${x}" cy="${y - a * 0.14}" r="${a * 0.3}" fill="#5E9E4A"/><circle cx="${x + a * 0.24}" cy="${y + a * 0.06}" r="${a * 0.2}" fill="#73B45A"/>` : ""}</g>`;
    }).join("")}</svg>`;
  }
  let landOld = null;
  function dat(m, rows) {
    const L = A.land(rows, m), t = A.teams(rows, m), n = t.length, tot = L.cells.length;
    const card = (x) => `<section data-k="c${x.i}" style="--tm:${x.mau}"><h2>${x.icon} ${x.ten}<b class="ar-num">${L.count[x.i]}</b></h2>${bar(L.count[x.i] / tot)}<div>${joinOrder(x.r).slice(0, n > 4 ? 7 : 12).map((r) => A.av(r.p.av, 48)).join("")}</div></section>`;
    const left = t.filter((x) => Math.cos(Math.PI + (x.i * 2 * Math.PI) / n) < 0.01).sort((a, b) => a.i - b.i), right = t.filter((x) => !left.includes(x)).sort((a, b) => a.i - b.i);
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
    show("dinh", `${head(m, "", code(m) + state(m, rows) + clock())}<img class="nui" src="assets/arena/nui.webp" alt="" style="left:${X}px;top:${Y}px;width:${W}px"><section class="bang doc"><h2>Cả lớp nắm vững</h2>${ring(c)}<p>${c.ok ? "<b>Cả lớp đã chinh phục mục tiêu!</b>" : `Mục tiêu <b>${Math.round(c.goal * 100)}%</b>`}</p><ul><li><b class="ar-num">${c.top}</b> bạn đã vượt mốc</li><li><b class="ar-num">${sua}</b> câu sai đã sửa đúng</li>${redo ? `<li><b class="ar-num">${redo}</b> bạn đang làm lại câu sai</li>` : ""}</ul></section>`, act, { ms: 1300, front: `<div class="moc" style="left:${gx}px;top:${gy}px"><span>Mục tiêu ${Math.round(c.goal * 100)}%</span></div>` });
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
  const SCENE = { dua, trum, dat, dinh, tranh };

  /* ================= TRAO GIẢI ================= */
  let fin = 0, finT = [];
  const finStep = (ms, k) => finT.push(setTimeout(() => ((fin = k), draw()), ms));
  function finale(m, rows) {
    const cf = m.cfg || {};
    if (m.mode === "thi" || cf.lb === false) return show("mid", `${head(m)}<div class="vua">🏁</div><h1>Hết giờ</h1><p>${rows.length} bạn đã tham gia.</p>`, strip(rows));
    if (!rows.length) return show("mid", `${head(m)}<h1>Phiên đã kết thúc</h1><p>Chưa có bạn nào tham gia.</p>`);
    if (!fin) {
      const live = finale.live && !cf.calm, coop = A.coop(m);
      fin = live ? 1 : 5;
      if (live) {
        play("drumroll", coop ? 1.2 : 3.4);
        coop ? finStep(1300, 5) : (finStep(900, 2), finStep(2200, 3), finStep(3700, 4), finStep(5600, 5));
        setTimeout(() => (burst(180), play("award")), coop ? 1300 : 3750);
      }
    }
    const aw = A.awards(rows, m), acc = Math.round((rows.reduce((s, r) => s + r.items.reduce((a, x) => a + (x.r || 0), 0), 0) / (rows.length * m.n)) * 100), sua = rows.reduce((s, r) => s + (r.fix || 0), 0);
    const right = fin >= 5 ? `<section class="vinh"><h2>Vinh danh</h2>${aw.map((x, i) => `<div style="animation-delay:${i * 0.28}s"><i>${x.icon}</i>${A.av(x.r.p.av, 60)}<p><b>${x.ten}</b><span><em>${u.esc(names[x.r.uid])}</em> ${x.tx}</span></p></div>`).join("")}<p class="lop">Cả lớp đúng <b class="ar-num">${acc}%</b>${sua ? `, sửa được <b class="ar-num">${sua}</b> câu sai` : ""}</p></section>` : "";
    if (A.coop(m)) {
      const ok = H.won(rows, m, ma), k = A.kc(m), l = stage(rows), p = SK.crowd(l.length, 40, 1000, 520, 846, 1.2);
      const t = k === "trum" ? (ok ? `Cả lớp đã hạ ${A.TRUM[th()]}!` : `${A.TRUM[th()]} còn ${Math.max(1, Math.round(A.boss(rows, m).left * 100))}% máu`) : k === "dinh" ? (ok ? "Cả lớp đã lên đỉnh!" : `Cả lớp nắm vững ${Math.round(A.climb(rows, m).cls * 100)}% nội dung`) : pic(m).kw ? u.esc(pic(m).kw) : "Bức tranh đã mở";
      return show("fin chung", `${head(m)}<div class="kq"><h1>${t}</h1><p>${ok || k === "tranh" ? "Chiến thắng của cả tập thể" : "Ôn lại một chút rồi thử lại nhé, sắp được rồi!"}</p></div>${k === "tranh" ? `<img class="anh-lon" src="${u.esc(pic(m).img)}" alt="">` : k === "trum" ? `<img class="trum-f ${ok ? "guc" : ""}" src="assets/arena/trum-${th()}.webp" alt="">` : ring(A.climb(rows, m))}${right}`, l.map((r, i) => actor(r, p[i], { vui: ok })));
    }
    const PO = [[510, 552], [223, 617], [796, 680]], act = [], tw = A.teams(rows, m), on = new Set();
    const put3 = (k, l) => {
      const n = l.length, one = n === 1;
      l.forEach((r, j) => (on.add(r.uid), act.push(actor(r, { x: PO[k][0] + (j - (n - 1) / 2) * (one ? 0 : 220 / n + 14), y: PO[k][1] + (j % 2) * 4, s: one ? [2.15, 1.8, 1.6][k] : 1.12 - n * 0.07, w: one ? 270 : 90 }, { lon: one, vui: true, name: one, z: 600 + j, cls: "buc" }))));
    };
    if (tw.length) tw.slice(0, 3).forEach((x, k) => fin >= 4 - k && put3(k, joinOrder(x.r).slice(0, [5, 4, 3][k])));
    else rows.slice(0, 3).forEach((r, k) => fin >= 4 - k && put3(k, [r]));
    const rest = stage(rows.filter((r) => !on.has(r.uid) && (fin >= 5 || (tw.length ? true : rows.indexOf(r) > 2)))).slice(0, 36), sp = SK.strip(rest.length, 60, 960, 892, 0.5);
    rest.forEach((r, i) => act.push(actor(r, sp[i], { name: false, z: 800 + i, vui: fin >= 4 })));
    const lab = tw.length ? tw.slice(0, 3).map((x, k) => (fin >= 4 - k ? `<div class="nhan n${k + 1}" style="--tm:${x.mau}"><b>${x.icon} ${x.ten}</b><em class="ar-num">${vn(x.s)}${A.unit(m)}</em></div>` : "")).join("") : rows.slice(0, 3).map((r, k) => (fin >= 4 - k ? `<div class="nhan n${k + 1}"><em class="ar-num">${vn(r.game)}</em></div>` : "")).join("");
    const win = tw.length ? (tw[0].s > (tw[1] || {}).s ? `${tw[0].icon} ${tw[0].ten} chiến thắng!` : "Hai đội ngang tài!") : `${u.esc(names[rows[0].uid])} về nhất!`;
    show("fin", `${head(m)}<h1>${fin >= 4 ? win : "Ai sẽ lên bục?"}</h1><img class="buc3" src="assets/arena/buc.webp" alt="">${right}`, act, { front: lab, ms: 1100 });
  }

  /* ================= VẼ ================= */
  function draw() {
    if (!D || !D.meta) return note("Không mở được phiên", "Mở màn chiếu từ trang điều khiển, trên máy đang đăng nhập tài khoản giáo viên.");
    const m = D.meta, rows = H.rows(), st = D.state || {}, cf = m.cfg || {}, i = st.i || 0;
    CD.apply(cf.th || "vutru", { calm: m.mode === "thi" || cf.calm });
    SK.mount(u.$("#sk"), { calm: m.mode === "thi" || cf.calm });
    setNames(rows);
    music();
    ctl();
    const over = A.isOver(m);
    if (!over) (finT.forEach(clearTimeout), (finT = []), (fin = 0), (finale.live = m.status !== "wait"));
    if (m.status === "wait") return lobby(m, rows);
    if (over) {
      const l = st.rv != null ? H.hard() : [];
      if (l[st.rv] != null) return answered(m, rows, l[st.rv], `${st.rv + 1}/${l.length}`);
      return finale(m, rows);
    }
    if (m.status === "pause") {
      const p = SK.crowd(Math.min(MAX, rows.length), 50, 1550, 470, 846);
      return show("mid nghi", `<div class="vua">⏸</div><h1>Tạm dừng</h1><p>Cả lớp nghe thầy cô hướng dẫn nhé.</p>`, stage(rows).map((r, k) => actor(r, p[k])));
    }
    if (m.pace === "gv") {
      if (st.bd === i && m.mode === "toc") return SCENE[A.kc(m)](m, rows);
      return (st.open || {})[i] === 2 ? (markRank(rows), answered(m, rows, i)) : ask(m, rows, i);
    }
    if (m.mode === "thi" || cf.lb === false) {
      const dn = rows.filter((r) => r.fin).length;
      return show("mid", `${head(m, "", code(m))}<h1>${m.mode === "thi" ? "Đang làm bài" : "Đang chơi"}</h1><div class="ar-num gio-to" id="tx"></div><p><b>${dn}/${rows.length}</b> bạn đã nộp · cả lớp làm được ${Math.round(prog(m, rows) * 100)}%</p>`);
    }
    if (!rows.length) return show("mid", `${head(m, "", code(m))}<h1>Trận đang mở</h1><p>Chờ học sinh vào bằng mã ${num}.</p>`);
    SCENE[A.kc(m)](m, rows);
  }

  /* ---------- Từng tích tắc: đồng hồ, đếm ngược, gọi tên ---------- */
  let cdOld = -1, cheerOld = {}, tipT = 0;
  function tick() {
    if (!D || !D.meta) return;
    const m = D.meta, st = D.state || {}, i = st.i || 0, now = S.now();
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
    // Đếm ngược vào trận
    const left = m.status === "run" && st.go ? Math.ceil((st.go - now) / 1000) : 0;
    if (left !== cdOld) {
      const was = cdOld;
      cdOld = left;
      if (left > 0 && left <= 4) ((po.innerHTML = `<div class="dem"><b class="ar-num" style="animation-duration:.95s">${left > 3 ? "Sẵn sàng" : left}</b></div>`), left <= 3 && play("tickHi"));
      else if (was > 0) ((po.innerHTML = `<div class="dem het"><b>Bắt đầu!</b></div>`), play("start"), setTimeout(() => (po.innerHTML = ""), 800));
    }
    if (m.status === "wait" && Date.now() - tipT > 6000) ((tipT = Date.now()), draw());
  }
  // Gọi ngẫu nhiên: chạy qua nhiều nhân vật rồi dừng ở bạn được chọn
  let pkOld = 0, pkT = 0;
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
    let k = 0, ms = 60;
    play("drumroll", 2.3);
    const face = (r, end) => (po.innerHTML = `<div class="goi ${end ? "xong" : ""}"><p>${end ? "Mời bạn" : "Ai sẽ trả lời?"}</p><div>${A.av(r.p.av, end ? 330 : 260, end ? "lon" : "")}</div><h1>${u.esc(end ? r.show : names[r.uid])}</h1></div>`);
    const go = () => {
      if (ms > 330 || cfg().calm) return face(me, 1), burst(90), (pkT = setTimeout(() => (po.innerHTML = ""), 14000));
      face(l[k++ % l.length]);
      ms *= 1.13;
      pkT = setTimeout(go, ms);
    };
    go();
  }
  // Icon học sinh thả bay lên màn chiếu
  const seenEm = {};
  function floats() {
    u.entries(D.em).forEach(([id, e]) => {
      if (seenEm[id] === e.t) return;
      const old = seenEm[id] == null && S.now() - e.t > 5000;
      seenEm[id] = e.t;
      if (old || !(D.p || {})[id]) return;
      const a = SK.get(id), x = u.html(`<div class="pj-em" style="left:${a ? a.x : 100 + Math.random() * 1350}px;top:${a ? a.y - 120 * a.s : 860}px"><b>${A.EM[e.k] || ""}</b>${a ? "" : `<span>${u.esc(A.show(D.meta, id, D.p[id]))}</span>`}</div>`);
      pj.appendChild(x);
      if (a) SK.cheer(a, 2);
      setTimeout(() => x.remove(), 2600);
    });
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

  /* ---------- Nút điều khiển trên màn chiếu ---------- */
  const cb = u.html(`<div class="dk"><button class="dk-m" data-a="step"></button><button data-a="pick" title="Phím G">🎯 Gọi một bạn</button><button data-a="auto" title="Phím A">⏩ Tự chạy</button><button data-a="pic">🖼️ Mở cả tranh</button><button data-a="pause" title="Phím P">⏸ Tạm dừng</button><button data-a="end">🏁 Kết thúc</button><button data-a="snd" title="Phím M">🔇</button><button data-a="fs" title="Phím F">⛶</button></div>`);
  let hideT = 0;
  const wake = (ms = 3500) => {
    cb.classList.add("on");
    document.documentElement.classList.remove("an-chuot");
    clearTimeout(hideT);
    hideT = setTimeout(() => !cb.matches(":hover") && (cb.classList.remove("on"), document.documentElement.classList.add("an-chuot")), ms);
  };
  function ctl() {
    const m = D.meta, n = H.nextStep(), $ = (a) => cb.querySelector(`[data-a="${a}"]`), run = m.status === "run" || m.status === "pause", over = A.isOver(m), vis = (a, x) => ($(a).hidden = !x);
    $("step").textContent = n ? n.ten : "";
    $("step").disabled = !!(n && n.off);
    vis("step", !!n);
    vis("pick", m.mode === "toc");
    vis("auto", m.pace === "gv" && !over && m.mode === "toc" && !cfg().paper);
    $("auto").classList.toggle("chay", !!(D.state || {}).auto);
    vis("pic", A.kc(m) === "tranh" && !opened() && m.status !== "wait");
    vis("pause", run && !over && m.kind === "live");
    $("pause").textContent = m.status === "pause" ? "▶ Tiếp tục" : "⏸ Tạm dừng";
    vis("end", run && !over && !(n && n.k === "end"));
    vis("snd", m.mode === "toc" && !cfg().calm);
    $("snd").textContent = sOn ? "🔊" : "🔇";
  }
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
    if (D && D.meta) ctl();
  };
  const full = () => {
    const d = document.documentElement;
    document.fullscreenElement ? document.exitFullscreen() : (d.requestFullscreen || d.webkitRequestFullscreen || (() => {})).call(d);
  };
  const DO = {
    step: () => { (D.state || {}).pk && H.pickOff(); H.step(); },
    back: () => A.isOver(D.meta) && H.review(-1),
    pick: () => H.pick(),
    auto: () => H.setAuto(!(D.state || {}).auto),
    pic: () => S.update(A.p(ma), { "state/tr": 1 }).then(() => (burst(120), play("award"))),
    pause: () => H.pause(),
    end: async () => (await u.confirm("Kết thúc trận cho cả lớp? Các câu đã trả lời vẫn được tính.", "Kết thúc")) && H.end(),
    snd: () => sound(!sOn),
    fs: full
  };
  const act = (a) => D && D.meta && !(cb.querySelector(`[data-a="${a}"]`) || {}).hidden && DO[a]();
  function bind() {
    document.body.appendChild(cb);
    cb.onclick = (e) => {
      const b = e.target.closest("[data-a]");
      if (!b) return;
      b.blur();
      if (b.dataset.a !== "snd" && !sound.done) ((sound.done = 1), sound(true));
      act(b.dataset.a);
    };
    // Trình duyệt chỉ cho phát tiếng sau khi có người chạm vào trang
    const first = () => { if (sound.done) return; sound.done = 1; sound(true); };
    document.addEventListener("pointerdown", (e) => !e.target.closest('[data-a="snd"]') && first());
    document.addEventListener("mousemove", () => wake());
    document.addEventListener("keydown", (e) => {
      if (e.ctrlKey || e.metaKey || e.altKey || document.querySelector(".modal")) return;
      const k = { " ": "step", ArrowRight: "step", PageDown: "step", Enter: "step", ArrowLeft: "back", PageUp: "back", g: "pick", a: "auto", p: "pause", m: "snd", f: "fs" }[e.key.length === 1 ? e.key.toLowerCase() : e.key];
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
