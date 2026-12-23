/* 360° Arena – màn chiếu 16:9 (mở từ trang điều khiển, dùng tài khoản giáo viên trên cùng máy). Chỉ đọc dữ liệu, không ghi. */
(function () {
  const L360 = window.L360;
  const u = L360.u;
  const S = L360.store;
  const A = L360.Arena;
  const app = u.$("#app");
  const snd = L360.sound;
  document.documentElement.classList.add("arena-dark", "arena-proj");
  const ma = (u.qs("ma") || "").replace(/\D/g, "").slice(0, 6);
  const CD = L360.CD;
  let D = null, sig = "", known = new Set(), sOn = false, prevRank = {};
  const fit = () => {
    const k = Math.min(innerWidth / 1600, innerHeight / 900);
    const s = u.$(".pj");
    if (s) s.style.transform = `translate(${(innerWidth - 1600 * k) / 2}px,${(innerHeight - 900 * k) / 2}px) scale(${k})`;
  };
  const put = (cls, h) => {
    app.innerHTML = `<div class="pj ${cls} ${((D && D.meta.cfg) || {}).calm ? "calm" : ""}">${h}</div>`;
    fit();
  };
  const note = (t, d) => put("mid", `<h1>${t}</h1><p>${d}</p>`);
  const play = (n) => sOn && !((D.meta.cfg || {}).calm) && snd[n] && snd[n]();
  const num = `${ma.slice(0, 3)} ${ma.slice(3)}`;
  const head = (m, r = "") => `<header><img src="assets/img/logo-l360.svg" alt=""><b>${u.esc(m.title)}</b><span class="grow"></span>${r}${(m.cfg || {}).paper ? "" : `<span class="pj-ma">Mã <b class="ar-num">${num}</b></span>`}</header>`;

  const doi = (m, rows, big) => {
    const t = A.teams(rows, m), mx = Math.max(1, ...t.map((x) => x.s));
    return t.length ? `<ol class="pj-doi ${big ? "big" : ""}">${t.map((x, i) => `<li style="--tm:${x.mau}"><b class="ar-num">${i + 1}</b><i style="width:${Math.max(3, Math.round((x.s / mx) * 100))}%"></i><span>${x.icon} ${x.ten}<small>${x.n} bạn</small></span><em class="ar-num">${x.s.toLocaleString("vi-VN")}</em></li>`).join("")}</ol>` : "";
  };
  function lobby(m, rows) {
    const c = m.cfg || {}, av = (r) => `<div class="${known.has(r.uid) ? "" : "new"}">${A.av(r.p.av, 96)}<span>${u.esc(r.show)}</span></div>`;
    const grp = (h) => {
      const t = A.teams(rows, m);
      if (!t.length) return "";
      return `<div class="pj-tms n${t.length} ${rows.length > 24 ? "sm" : ""}">${t.sort((a, b) => a.i - b.i).map((x) => `<section style="--tm:${x.mau}"><h2>${x.icon} ${x.ten} <small>${x.n}</small></h2><div>${x.r.map((r) => `<span class="${known.has(r.uid) ? "" : "new"}">${A.av(r.p.av, 44)}${u.esc(r.show)}</span>`).join("")}</div></section>`).join("")}</div>`;
    };
    if (c.paper) return put("lobby paper", `<div class="pj-w"><h1>${u.esc(m.title)}</h1><p>${m.n} câu · ${rows.length} bạn · trả lời bằng thẻ</p></div><div class="pj-hd"><p><b>1</b>Lấy thẻ đúng số của em.</p><p><b>2</b>Xoay để chữ em chọn (A, B, C, D) nằm trên cùng.</p><p><b>3</b>Giơ thẳng thẻ về phía thầy cô, tay không che ô đen.</p></div>${grp()}`);    const link = A.link(ma);
    const host = new URL(link);
    put("lobby", `<div class="pj-join"><p>Vào <b>${host.host}${host.pathname}</b> hoặc quét mã</p><div class="pj-num ar-num">${num}</div></div><div class="pj-qr">${u.qr(link, 8)}</div>
      <div class="pj-w"><h1>${u.esc(m.title)}</h1><p>${A.MODES[m.mode].icon} ${A.MODES[m.mode].ten} · ${m.n} câu · <b>${rows.length}${m.ls ? "/" + Object.keys(m.ls).length : ""}</b> bạn đã vào</p></div>${Number(c.team) ? grp() : `<div class="pj-avs n${rows.length > 32 ? 3 : rows.length > 16 ? 2 : 1}">${rows.slice().sort((a, b) => a.p.at - b.p.at).map(av).join("")}</div>`}`);
    if (rows.some((r) => !known.has(r.uid))) play("join");
    known = new Set(rows.map((r) => r.uid));
  }
  const music = () => {
    if (!sOn || !D || !D.meta) return;
    const m = D.meta, on = m.mode === "toc" && !(m.cfg || {}).calm && m.status !== "pause";
    const v = m.status === "wait" ? 0.5 : A.isOver(m) ? 0.55 : 0.34;
    if (on && !CD.playing) CD.music((m.cfg || {}).th || "vutru", v);
    else if (on) CD.volume(v);
    else CD.stop();
  };
  const board = (m, rows, top = 8) => {
    const mx = Math.max(1, ...rows.map((r) => r.game));
    const h = `<ol class="pj-lb">${rows.slice(0, top).map((r, i) => `<li class="r${i + 1} ${prevRank[r.uid] != null && prevRank[r.uid] > i ? "up" : ""}"><b class="ar-num">${i + 1}</b>${A.av(r.p.av, 52)}<span class="ellipsis">${u.esc(r.show)}${A.star(r.again)}</span><i style="width:${Math.round((r.game / mx) * 100)}%"></i><em class="ar-num">${r.game.toLocaleString("vi-VN")}</em>${r.streak > 2 ? `<small>🔥 ${r.streak}</small>` : ""}</li>`).join("")}</ol>`;
    prevRank = Object.fromEntries(rows.map((r, i) => [r.uid, i]));
    return h;
  };
  // Icon học sinh thả bay lên màn chiếu
  const seenEm = {};
  function floats() {
    u.entries(D.em).forEach(([id, e]) => {
      if (seenEm[id] === e.t) return;
      const old = seenEm[id] == null && S.now() - e.t > 5000;
      seenEm[id] = e.t;
      if (old || !(D.p || {})[id]) return;
      const x = u.html(`<div class="pj-em" style="left:${6 + Math.random() * 84}%"><b>${A.EM[e.k] || ""}</b><span>${u.esc(A.show(D.meta, id, D.p[id]))}</span></div>`);
      document.body.appendChild(x);
      setTimeout(() => x.remove(), 4200);
    });
  }
  function draw() {
    if (!D || !D.meta) return note("Không mở được phiên", "Mở màn chiếu từ trang điều khiển, trên máy đang đăng nhập tài khoản giáo viên.");
    const m = D.meta, rows = A.board(D), st = D.state || {}, cf = m.cfg || {};
    CD.apply(cf.th || "vutru", { calm: m.mode === "thi" || cf.calm });
    music();
    if (m.status === "wait") return lobby(m, rows);
    if (m.status === "pause") return put("mid", `<div class="pj-big">⏸</div><h1>Tạm dừng</h1><p>Nghe thầy cô hướng dẫn nhé.</p>`);
    if (A.isOver(m)) {
      if (m.mode === "thi" || !cf.lb) return put("mid", `${head(m)}<div class="pj-big">🏁</div><h1>Hết giờ</h1><p>${rows.length} bạn đã tham gia.</p>`);
      const p = [rows[1], rows[0], rows[2]];
      const tw = A.teams(rows, m);
      return put("fin" + (tw.length ? " tm" : ""), `${head(m)}<h1>${tw.length ? (tw[0].s > (tw[1] || {}).s ? `${tw[0].icon} ${tw[0].ten} chiến thắng!` : "Hai đội ngang tài!") : "Về đích!"}</h1>${doi(m, rows, true)}<div class="pj-pod">${p.map((r, k) => (r ? `<div class="p${[2, 1, 3][k]}">${A.av(r.p.av, 210)}<b>${u.esc(r.show)}${A.star(r.again)}</b><em class="ar-num">${r.game.toLocaleString("vi-VN")}</em><i class="ar-num">${[2, 1, 3][k]}</i></div>` : "<div></div>")).join("")}</div>`), void (play("award"), draw.b || ((draw.b = 1), CD.burst(160)));
    }
    if (m.pace === "gv") {
      const i = st.i || 0, op = (st.open || {})[i], q = A.norm((D.q || {})[i] || {}), c = A.byQuestion(D, rows)[i];
      if (op === 2) {
        const lb = cf.lb && rows.length;
        return put("ask done", `${head(m, `<span class="pj-n">Câu ${i + 1}/${m.n}</span>`)}<div class="pj-2 ${lb ? "" : "one"}"><div class="pj-qa"><div class="pj-q">${A.head(q, { open: false })}</div>${q.type === "essay" ? "" : A.answers(q, { key: c.key, off: true, cnt: A.choice(q.type) ? c.cnt : null, total: c.n, exps: null })}${q.type === "tf" ? `<p class="pj-tfs">${q.opts.map((_, k) => `${"abcdefgh"[k]}) ${u.pct(c.key[k] === "1" ? c.cnt[k] : c.n - c.cnt[k], c.n)}% đúng`).join(" &nbsp; ")}</p>` : ""}${cf.exp !== false && A.plain((D.key[i] || {}).e) ? `<div class="ar-ex big"><b>Giải thích.</b> ${A.clean(D.key[i].e)}</div>` : ""}</div>${lb ? `<aside><h2>Bảng xếp hạng</h2>${Number(cf.team) ? doi(m, rows) + board(m, rows, 3) : board(m, rows, 7)}</aside>` : ""}</div>`);
      }
      return put("ask", `${head(m, `<span class="pj-n">Câu ${i + 1}/${m.n}</span>`)}<div class="pj-tl"><i id="tb"></i></div><div class="pj-qa"><div class="pj-q">${A.head(q)}</div>${cf.paper ? `<div class="pj-sc">${rows.slice().sort((a, b) => a.uid.localeCompare(b.uid)).map((r) => `<span class="${r.items[i] && r.items[i].v != null ? "on" : ""}">${Number(r.uid.slice(2))}</span>`).join("")}</div>` : ""}${q.type === "essay" || q.type === "dien" ? `<p class="pj-tfs">Trả lời trên máy của em.</p>` : q.type === "tf" ? `<div class="pj-st">${q.opts.map((o, k) => `<p><b>${"abcdefgh"[k]})</b> ${A.clean(o)}</p>`).join("")}</div>` : A.answers(q, { off: true })}</div><footer><span class="ar-num pj-t" id="tm"></span><span><b class="ar-num">${c ? c.n : 0}/${rows.length}</b> ${cf.paper ? "thẻ đã quét" : "đã trả lời"}</span></footer>`);
    }
    const dn = rows.filter((r) => r.fin).length, tot = rows.length * m.n || 1, did = rows.reduce((s, r) => s + r.done, 0);
    if (m.mode === "thi" || !cf.lb) return put("mid", `${head(m)}<h1>${m.mode === "thi" ? "Đang làm bài" : "Đang chơi"}</h1><div class="ar-num pj-huge" id="tx"></div><p><b>${dn}/${rows.length}</b> bạn đã nộp · cả lớp làm được ${u.pct(did, tot)}%</p>`);
    put("race", `${head(m)}<div class="pj-rc"><div><h1>Bảng xếp hạng</h1>${Number(cf.team) ? doi(m, rows, true) + board(m, rows, Number(cf.team) > 4 ? 2 : 4) : board(m, rows, 8)}</div><aside><div class="pj-ring" style="--p:${u.pct(did, tot)}"><b class="ar-num">${u.pct(did, tot)}%</b><span>tiến độ cả lớp</span></div><p><b>${dn}/${rows.length}</b> bạn về đích</p></aside></div>`);
  }
  function tick() {
    if (!D || !D.meta) return;
    const m = D.meta, st = D.state || {}, i = st.i || 0;
    const t = u.$("#tm"), b = u.$("#tb"), x = u.$("#tx");
    if (t) {
      const base = A.limitOf((D.q || {})[i] || {}, m.cfg), lim = base + (Number((st.more || {})[i]) || 0);
      const left = Math.max(0, lim - (S.now() - ((st.at || {})[i] || S.now())) / 1000);
      t.textContent = base ? Math.ceil(left) : "";
      if (b) b.style.width = base ? (left / lim) * 100 + "%" : "0";
      t.classList.toggle("low", base && left <= 5);
      if (base && left <= 5 && left > 0 && Math.ceil(left) !== tick.l) ((tick.l = Math.ceil(left)), play("tick"));
    }
    if (x && (m.cfg || {}).total && st.t0) {
      const l = Math.max(0, m.cfg.total * 60 + (Number(st.moreAll) || 0) - (S.now() - st.t0) / 1000);
      x.textContent = `${Math.floor(l / 60)}:${u.pad(Math.floor(l % 60))}`;
    }
  }
  window.addEventListener("resize", fit);
  (async function init() {
    await S.ready;
    if (L360.isLocal) await S.auth.signInTeacher();
    if (!ma || !S.auth.user || S.auth.user.anonymous) return note("Chưa đăng nhập giáo viên", "Mở màn chiếu từ trang điều khiển của 360° Arena, trên cùng trình duyệt.");
    const b = u.html(`<button class="pj-snd" title="Bật âm thanh và toàn màn hình">🔊 Bật âm thanh, toàn màn hình</button>`);
    document.body.appendChild(b);
    b.onclick = () => {
      sOn = true;
      snd.unlock && snd.unlock();
      const d = document.documentElement;
      (d.requestFullscreen || d.webkitRequestFullscreen || (() => {})).call(d);
      b.remove();
      music();
    };
    const paint = A.every(() => {
      const s = JSON.stringify(D && [D.meta, D.state, D.p, D.ans, D.done, D.gr, D.pw, u.entries(D.ctl).map(([k, x]) => (x || {}).tm)]);
      if (s === sig) return;
      sig = s;
      draw();
      tick();
    }, 350);
    S.onSlow(A.p(ma), (v) => ((D = v), v && ((v.code = ma), A.hyd(v), v.meta && floats()), paint()));
    setInterval(tick, 250);
  })();
})();
