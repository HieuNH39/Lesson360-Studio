/* 360° Arena – người dẫn trận: mọi việc ghi dữ liệu phía giáo viên (chuyển câu, chia đội, bảng xếp hạng, thưởng xu, tự chạy).
   Dùng chung cho bảng điều khiển và màn chiếu, nên chỉ có một màn hình vẫn dạy được: thầy cô bấm ngay trên màn chiếu hoặc dùng bút trình chiếu.
   Khi mở cả hai trang, trang đang hiện trên màn hình nhận việc nền, trang kia nghỉ. */
(function () {
  const L360 = window.L360;
  const u = L360.u;
  const A = L360.Arena;
  const S = L360.store;
  const H = (L360.AHost = {});
  let D = null, ma = "", ctl = false, onDraw = () => {}, vNow = "0.0", timers = [], id = "", lead = false;
  const cfg = () => (D && D.meta && D.meta.cfg) || {};
  const fail = (e) => (console.warn(e), u.toast("Chưa ghi được lên máy chủ. Thầy cô kiểm tra mạng.", "bad", 3500));
  const put = (o) => S.update(A.p(ma), o);

  H.open = (code, o = {}) => {
    H.close();
    ma = code;
    D = null;
    ctl = !!o.control;
    onDraw = o.onDraw || (() => {});
    id = u.uid(6);
    lead = false;
    lbSig = awSig = "";
    lbT = syT = 0;
    seen2 = {};
    timers = [setInterval(beat, 1000)];
    beat();
  };
  H.close = () => {
    timers.forEach(clearInterval);
    clearTimeout(syB);
    clearTimeout(lbH);
    timers = [];
    ma = "";
    D = null;
  };
  // Nhận bản dữ liệu mới nhất từ trang đang nghe
  H.data = (d) => (D = d);
  H.code = () => ma;
  H.rows = () => {
    if (!D || !D.meta) return [];
    if (H._d !== D || H._n !== D.__n) ((H._d = D), (H._n = D.__n), (H._r = A.board(D)));
    return H._r;
  };

  /* ---------- Trang nào làm việc nền ---------- */
  function beat() {
    const k = `l360:ar-chu:${ma}`, p = (document.hidden ? 0 : 2) + (ctl ? 1 : 0), now = Date.now();
    try {
      const r = JSON.parse(localStorage.getItem(k) || "null");
      lead = !r || r.i === id || now - r.t > 3500 || p > r.p;
      if (lead) localStorage.setItem(k, JSON.stringify({ i: id, t: now, p }));
    } catch (e) {
      lead = true;
    }
    if (lead) auto();
  }
  H.leading = () => lead;
  // Việc nền sau mỗi lần dữ liệu đổi
  H.work = (rows) => {
    if (!lead || !D || !D.meta) return;
    pushLb(rows);
    H.award(rows);
    H.ghi(rows);
    sync(rows);
  };

  /* ---------- Ghi trạng thái chung ---------- */
  /* Đổi trạng thái chung thì đóng thêm dấu mới vào ctl/<em>/v: máy học sinh ở chế độ tiết kiệm kết nối chỉ hỏi nhánh nhỏ này.
     Dấu có hai phần “lần đổi . lần đổi meta gần nhất”, để máy học sinh chỉ tải lại đúng nhánh vừa đổi. */
  H.upd = (o) => {
    if (D && D.meta && !cfg().paper && Object.keys(o).some((k) => /^(meta|state)\//.test(k))) {
      const t = Date.now().toString(36), cu = u.vals(D.ctl || {}).map((x) => String((x || {}).v || "")).find((x) => x.includes(".")) || vNow;
      const v = `${t}.${Object.keys(o).some((k) => /^meta\//.test(k)) ? t : cu.split(".")[1]}`;
      Object.keys(D.p || {}).forEach((x) => (o[`ctl/${x}/v`] = v));
      vNow = v;
    }
    return put(o).catch(fail);
  };
  let syT = 0, syB = 0;
  // Chia đội, báo hạng cho từng em
  function sync(rows) {
    const m = D.meta, cf = cfg(), o = {}, n = Number(cf.team) || 0;
    if (n && !A.isOver(m)) u.entries(A.teamFill(rows, n)).forEach(([x, k]) => (o[`ctl/${x}/tm`] = k));
    if (!cf.paper) {
      // Giữ thành tích chơi ở nhánh của giáo viên, vì nhánh có mặt bị xoá khi học sinh đóng trang
      rows.forEach((r) => { const v = r.gs == null ? null : `${r.gs},${r.gp}`; if (v && r.ctl.d !== v) o[`ctl/${r.uid}/d`] = v; });
      if (m.pace !== "gv") rows.forEach((r) => r.ctl.v == null && (o[`ctl/${r.uid}/v`] = vNow));
      if (m.mode === "toc" && cf.lb) {
        const t = A.teams(rows, m), hang = !A.coop(m);
        rows.forEach((r, i) => {
          if (!r.fin && !A.isOver(m)) return;
          const v = [hang ? i + 1 : 0, r.game, r.ok, t.findIndex((x) => x.i === r.ctl.tm) + 1, rows.length].join(",");
          if (r.ctl.r !== v) o[`ctl/${r.uid}/r`] = v;
        });
      }
    }
    if (!Object.keys(o).length) return;
    const go = () => ((syT = Date.now()), put(o).catch((e) => console.warn(e)));
    clearTimeout(syB);
    Date.now() - syT > 1200 ? go() : (syB = setTimeout(() => D && H.work(H.rows()), 1300));
  }
  let lbSig = "", lbT = 0, lbH = 0;
  function pushLb(rows) {
    if (D.meta.mode !== "toc" || (!cfg().lb && !rows.some((r) => r.gs != null)) || !rows.length) return;
    const chung = A.coop(D.meta) || !cfg().lb; // không xếp hạng cá nhân, chỉ gửi thành tích chơi
    // Trang giáo viên và màn chiếu tự tính thứ hạng; bản này chỉ để máy học sinh xem giữa các câu, nên gửi thưa.
    // Giáo viên dẫn nhịp thì học sinh nhìn màn chiếu, chỉ cần gửi một lần lúc kết thúc.
    if (D.meta.pace === "gv" && !A.isOver(D.meta)) return;
    const gian = A.isOver(D.meta) ? 1200 : 6000;
    if (Date.now() - lbT < gian) return void (clearTimeout(lbH), (lbH = setTimeout(() => D && H.work(H.rows()), gian + 100 - (Date.now() - lbT))));
    const s = A.lbGoi(rows.slice(0, 100).map((r, i) => ({ u: r.uid, n: r.show, a: r.p.av || "robot", s: r.game, c: r.ok, h: chung ? 0 : i + 1, g: r.gs, t: r.ctl.tm })));
    if (s === lbSig) return;
    lbSig = s;
    lbT = Date.now();
    S.set(A.p(ma, "lb"), s).catch((e) => console.warn(e));
  }
  // Ghi vài số chính vào danh sách phiên của giáo viên: trạng thái, số học sinh, tỉ lệ đúng
  let ghiSig = "";
  H.ghi = (rows, d = D, code = ma) => {
    const m = d.meta, me = S.auth.user && S.auth.user.uid;
    if (!me || m.uid !== me || (!A.isOver(m) && m.kind !== "home")) return;
    let a = 0, b = 0;
    const rs = rows || A.board(d);
    rs.forEach((r) => r.items.forEach((x) => x.r != null && ((a += x.r), b++)));
    const o = { st: A.isOver(m) ? "end" : null, hs: rs.length, ac: b ? Math.round((a / b) * 100) : null }, s = code + JSON.stringify(o);
    if (s === ghiSig) return;
    ghiSig = s;
    S.update(`arena/idx/${me}/${code}`, o).catch((e) => console.warn(e));
  };
  // Thưởng xu: khi phiên kết thúc; bài về nhà thì khi học sinh đã nộp
  let awSig = "";
  H.award = (rows, d = D, code = ma) => {
    const m = d.meta;
    if (m.mode !== "toc" || (!A.isOver(m) && m.kind !== "home")) return;
    const o = {}, rs = rows || A.board(d), paper = (m.cfg || {}).paper;
    const bd = A.badgesOf(d, rs), t = A.teams(rs, m), win = t.length > 1 && t[0].s > t[1].s ? t[0].i : null;
    const va = A.va(m), xong = (r) => r.fin && (!va || r.ok + r.wait >= m.n || (m.tries && (r.p.try || 1) >= m.tries));
    const all = A.coop(m) && A.isOver(m) && H.won(rs, m, code);
    rs.forEach((r, i) => {
      if ((d.aw || {})[r.uid] == null && !(paper && r.ctl.bd != null) && (A.isOver(m) || xong(r))) {
        if (!paper) o[`aw/${r.uid}`] = A.coins(r, A.isOver(m) && !A.coop(m) ? i : 9, m, all || (win != null && r.ctl.tm === win));
        o[`ctl/${r.uid}/bd`] = bd[r.uid].join(",");
      }
    });
    const s = code + JSON.stringify(o);
    if (!Object.keys(o).length || s === awSig) return;
    awSig = s;
    S.update(A.p(code), o).catch((e) => console.warn(e));
  };
  // Kiểu hợp tác: cả lớp đã đạt mục tiêu chưa
  H.won = (rows, m, code) => {
    const k = A.kc(m);
    return k === "trum" ? A.boss(rows, m).dead : k === "dinh" ? A.climb(rows, m).ok : k === "tranh" ? !A.puzzle(rows, m, code).left : false;
  };

  /* ---------- Các bước của trận ---------- */
  const st = () => D.state || {};
  const DEM = 3800; // đếm ngược 3–2–1 trên màn chiếu
  H.start = () => {
    const m = D.meta, go = S.now() + (m.mode === "toc" && !cfg().calm && m.kind === "live" ? DEM : 0);
    return H.upd(Object.assign({ "meta/status": "run", "state/t0": S.TS, "state/go": go }, m.pace === "gv" ? { "state/i": 0, "state/open/0": 1, "state/at/0": go } : {}));
  };
  H.reveal = () => H.upd({ [`state/open/${st().i || 0}`]: 2, "state/bd": null });
  H.scene = (on) => put({ "state/bd": on ? st().i || 0 : null }).catch(fail);
  H.nextQ = () => {
    const i = (st().i || 0) + 1;
    return i < D.meta.n ? H.upd({ "state/i": i, [`state/open/${i}`]: 1, [`state/at/${i}`]: S.TS, "state/bd": null }) : H.end();
  };
  H.more = (s) => H.upd({ [`state/more/${st().i || 0}`]: (Number((st().more || {})[st().i || 0]) || 0) + s });
  H.boost = (k, d) => H.upd({ [`state/bo/${u.uid(6)}`]: { k, d, t: S.TS } });
  H.pause = () => {
    if (D.meta.status === "pause") {
      const k = Object.keys(st().pz || {}).find((x) => !st().pz[x].b);
      return H.upd(Object.assign({ "meta/status": "run" }, k ? { [`state/pz/${k}/b`]: S.TS } : {}));
    }
    return H.upd({ "meta/status": "pause", [`state/pz/${u.uid(6)}`]: { a: S.TS } });
  };
  H.end = () => H.upd({ "meta/status": "end", "state/auto": null, "state/bd": null });
  H.setAuto = (on) => put({ "state/auto": on ? 1 : null }).catch(fail);
  // Một nút cho cả trận: việc tiếp theo là gì
  H.nextStep = () => {
    if (!D || !D.meta) return null;
    const m = D.meta, s = st(), i = s.i || 0, n = Object.keys(D.p || {}).length;
    if (A.isOver(m)) return m.mode === "toc" ? { k: "rv", ten: s.rv == null ? "Xem lại câu hỏi" : H.hard()[s.rv + 1] != null ? "Câu tiếp theo" : "Về màn tổng kết" } : null;
    if (m.status === "wait") return { k: "start", ten: "Bắt đầu", off: !n };
    if (m.status === "pause") return { k: "pause", ten: "Tiếp tục" };
    if (m.pace !== "gv") return { k: "end", ten: "Kết thúc trận", hoi: 1 };
    if ((s.open || {})[i] !== 2) return { k: "reveal", ten: "Công bố đáp án" };
    if (s.bd == null && m.mode === "toc" && cfg().lb !== false && n > 1) return { k: "scene", ten: `Xem ${A.KC[A.kc(m)].ten.toLowerCase()}` };
    return i + 1 < m.n ? { k: "next", ten: "Câu tiếp theo" } : { k: "end", ten: "Trao giải" };
  };
  let stepT = 0;
  H.step = async () => {
    const x = H.nextStep();
    // Bấm đúp hoặc bút trình chiếu nảy phím không được nhảy hai bước
    if (!x || x.off || Date.now() - stepT < 450) return;
    stepT = Date.now();
    if (x.k === "rv") return H.review(1);
    if (x.k === "end" && x.hoi) {
      const c = H.rows().filter((r) => !r.fin).length;
      if (c && !(await u.confirm(`Còn **${c} học sinh** chưa làm xong. Kết thúc trận cho cả lớp? Các câu đã trả lời vẫn được tính.`, "Kết thúc"))) return;
    }
    return { start: H.start, pause: H.pause, reveal: H.reveal, scene: () => H.scene(true), next: H.nextQ, end: H.end }[x.k]();
  };

  /* ---------- Chữa bài: các câu lớp sai nhiều nhất lên trước ---------- */
  H.hard = () => {
    const rows = H.rows();
    return A.byQuestion(D, rows).filter((c) => c.q.type !== "essay" && c.n).sort((a, b) => a.sum / a.n - b.sum / b.n).map((c) => c.i);
  };
  H.review = (d) => {
    const l = H.hard(), k = st().rv == null ? (d > 0 ? 0 : l.length - 1) : st().rv + d;
    if (!l.length) return u.toast("Chưa có câu nào có bài trả lời để chữa.", "ok", 3000);
    return put({ "state/rv": l[k] == null ? null : k }).catch(fail);
  };
  H.reviewAt = (i) => put({ "state/rv": i == null ? null : Math.max(0, H.hard().indexOf(i)) }).catch(fail);

  /* ---------- Gọi ngẫu nhiên một bạn (không gọi lại cho đến khi đủ vòng) ---------- */
  // id: mời đích danh một bạn (bấm từ thẻ học sinh trên màn chiếu)
  H.pick = (id) => {
    const rows = H.rows().filter((r) => (id ? r.uid === id : cfg().paper || r.on || L360.isLocal)), done = st().pkd || {};
    if (!rows.length) return u.toast("Chưa có học sinh nào trong phòng.", "bad");
    let l = rows.filter((r) => !done[r.uid]);
    const again = !l.length && !id;
    if (!l.length) l = rows;
    const r = l[Math.floor(Math.random() * l.length)];
    return put(Object.assign({ "state/pk": { u: r.uid, t: S.now() } }, again ? { "state/pkd": { [r.uid]: 1 } } : { [`state/pkd/${r.uid}`]: 1 }, cfg().paper ? {} : { [`ctl/${r.uid}/goi`]: S.now() })).catch(fail);
  };
  H.pickOff = () => put({ "state/pk": null }).catch(fail);

  /* ---------- Tự chạy ---------- */
  let seen2 = {}, busy = 0;
  function auto() {
    if (!D || !D.meta || Date.now() - busy < 1500) return;
    const m = D.meta, s = st(), i = s.i || 0;
    if (A.isOver(m) || m.status !== "run" || m.kind === "home") return;
    const run = (f) => ((busy = Date.now()), f());
    // Trận tự nhịp có hẹn giờ
    if (m.pace !== "gv") {
      const lim = m.mode === "toc" ? Number(cfg().total) || 0 : 0;
      if (lim && s.t0 && S.now() - Math.max(s.t0, s.go || 0) > lim * 60000 + (Number(s.moreAll) || 0) * 1000 + 1500) run(H.end);
      return;
    }
    const q = (D.q || {})[i] || {}, lim = A.limitOf(q, cfg()) + (Number((s.more || {})[i]) || 0), op = (s.open || {})[i];
    const left = A.limitOf(q, cfg()) ? lim - (S.now() - ((s.at || {})[i] || S.now())) / 1000 : 1e9;
    if (op !== 2) {
      if (left < -2 && (cfg().lockQ || s.auto)) return run(H.reveal);
      if (!s.auto || cfg().paper) return;
      const rows = H.rows().filter((r) => r.on || L360.isLocal);
      if (rows.length && rows.every((r) => r.items[i].v != null)) run(H.reveal);
      return;
    }
    if (!s.auto) return;
    const k = `${i}|${s.bd == null ? 0 : 1}`;
    seen2[k] = seen2[k] || Date.now();
    const wait = s.bd != null ? 5000 : A.plain((D.key && D.key[i] && D.key[i].e) || "") ? 10000 : 6000;
    if (Date.now() - seen2[k] > wait) run(H.step);
  }
  H.redraw = () => onDraw();
})();
