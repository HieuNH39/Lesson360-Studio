/* 360° Arena – người dẫn trận: mọi việc ghi dữ liệu phía giáo viên (chuyển câu, chia đội, bảng rút gọn cho máy học sinh, thưởng xu, tự chạy).
   Dùng chung cho trang điều khiển và màn chiếu, nên chỉ có một màn hình vẫn dạy được: thầy cô bấm ngay trên màn chiếu hoặc dùng bút trình chiếu.
   Khi mở cả hai trang, trang đang hiện trên màn hình nhận việc nền, trang kia nghỉ.
   Phiên Sân chơi: trò tự giữ nhịp (L360.San…viec(), lam()), ở đây chỉ lo phần chung. */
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
    lbSig = awSig = lopSig = "";
    lbT = syT = lopT = 0;
    seen2 = {};
    dayX = {};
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
  H.khu = () => A.khu(D && D.meta);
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
    pushLop(rows);
    H.award(rows);
    H.ghi(rows);
    thaDay(rows);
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
  // Chia đội, số khi trùng tên, báo kết quả cho từng em đã xong
  function sync(rows) {
    const m = D.meta, cf = cfg(), o = {}, n = Number(cf.team) || 0, k = A.khu(m);
    if (n && !A.isOver(m)) u.entries(A.teamFill(rows, n)).forEach(([x, i]) => (o[`ctl/${x}/tm`] = i));
    if (!cf.paper) {
      rows.forEach((r) => (r.so || 0) !== (r.ctl.so || 0) && (o[`ctl/${r.uid}/so`] = r.so || null));
      // Phiên cũ có lượt chơi giữa câu: giữ thành tích ở nhánh của giáo viên, vì nhánh có mặt bị xoá khi học sinh đóng trang
      rows.forEach((r) => { const v = r.gs == null ? null : `${r.gs},${r.gp}`; if (v && r.ctl.d !== v) o[`ctl/${r.uid}/d`] = v; });
      if (m.pace !== "gv") rows.forEach((r) => r.ctl.v == null && (o[`ctl/${r.uid}/v`] = vNow));
      if (m.mode === "toc" && k !== "san" && cf.lb) {
        const t = A.teams(rows, m), hang = k === "nhip";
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
  /* Bảng rút gọn gửi xuống máy học sinh. Phòng chờ: để em thấy bạn bè vào phòng (bạn mới nằm cuối). Nhịp độ: xếp hạng.
     Tinh thông: s = độ cao × 1000, c = số câu đã vững, không có hạng. */
  let lbSig = "", lbT = 0, lbH = 0;
  function pushLb(rows) {
    const m = D.meta, k = A.khu(m), cho = m.status === "wait", het = A.isOver(m);
    if (m.mode !== "toc" || cfg().paper || !rows.length || (k === "san" && !cho)) return;
    if (!cho && !cfg().lb && !rows.some((r) => r.gs != null)) return;
    // Trang giáo viên và màn chiếu tự tính thứ hạng; bản này chỉ để máy học sinh xem giữa các câu, nên gửi thưa.
    // Giáo viên dẫn nhịp thì học sinh nhìn màn chiếu, chỉ cần gửi một lần lúc kết thúc.
    if (m.pace === "gv" && !het && !cho) return;
    const gian = cho ? 2500 : het ? 1200 : 6000;
    if (Date.now() - lbT < gian) return void (clearTimeout(lbH), (lbH = setTimeout(() => D && H.work(H.rows()), gian + 100 - (Date.now() - lbT))));
    const vao = (l) => l.slice().sort((a, b) => (a.p.at || 0) - (b.p.at || 0) || (a.uid < b.uid ? -1 : 1)), l = cho || k === "tinh" ? vao(rows) : rows, xep = !cho && k === "nhip" && cfg().lb;
    const s = A.lbGoi((cho ? l.slice(-60) : l.slice(0, 100)).map((r, i) => ({ u: r.uid, n: r.show, a: r.p.av || "", s: cho ? 0 : k === "tinh" ? Math.round(r.tinh.vt * 1000) : r.game, c: cho ? 0 : k === "tinh" ? r.tinh.vung : r.ok, h: xep ? i + 1 : 0, g: r.gs, t: r.ctl.tm })));
    if (s === lbSig) return;
    lbSig = s;
    lbT = Date.now();
    S.set(A.p(ma, "lb"), s).catch((e) => console.warn(e));
  }
  // Tinh thông: tiến độ chung của lớp để máy em hiện "Cả lớp 62%, mục tiêu 80%"
  let lopSig = "", lopT = 0;
  function pushLop(rows) {
    const m = D.meta;
    if (A.khu(m) !== "tinh" || m.status === "wait" || !rows.length || Date.now() - lopT < 6000) return;
    const c = A.climb(rows, m), v = { p: Math.round(c.cls * 1000) / 1000, dich: rows.filter((r) => r.tinh.dinh).length, n: rows.length, g: c.goal }, s = JSON.stringify(v);
    if (s === lopSig) return;
    lopSig = s;
    lopT = Date.now();
    put({ "state/lop": v }).catch((e) => console.warn(e));
  }
  /* Thả dây: em đã về đích bấm nút thì ghi on/<em>/day = giờ; máy này chọn bạn đang kẹt nhất, gạch giúp một phương án sai */
  let dayX = {};
  function thaDay(rows) {
    const m = D.meta;
    if (A.khu(m) !== "tinh" || m.status !== "run") return;
    const o = {};
    rows.forEach((r) => {
      const t = Number(u.get(D, `on/${r.uid}/day`)) || 0;
      if (!t || !r.tinh.dinh || dayX[r.uid] === t) return;
      const moi = dayX[r.uid] != null || S.now() - t < 8000;
      dayX[r.uid] = t;
      if (!moi) return;
      const l = rows.filter((x) => x.tinh.ket != null && !x.fin && !o[`ctl/${x.uid}/day`] && S.now() - (Number(String(x.ctl.day || "").split(",")[3]) || 0) > 25000).sort((a, b) => b.tinh.cau[b.tinh.ket].sai - a.tinh.cau[a.tinh.ket].sai)[0];
      if (!l) return;
      const i = l.tinh.ket, q = (D.q || {})[i] || {}, k = String(((D.key || {})[i] || {}).k || "").split(","), sai = q.type === "mcq" ? A.norm(q).opts.map((_, j) => j).filter((j) => !k.includes(String(j))) : [];
      const da = l.tinh.kq.filter((x) => x.i === i).map((x) => x.v), con = sai.filter((j) => !da.includes(String(j)));
      const bo = con.length ? con[Math.floor(Math.random() * con.length)] : sai.length ? sai[0] : "";
      o[`ctl/${l.uid}/day`] = `${i},${bo},${String(r.show).replace(/,/g, " ")},${Math.round(S.now())}`;
      H.tin && H.tin({ k: "day", a: r, b: l });
    });
    if (Object.keys(o).length) put(o).catch((e) => console.warn(e));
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
    const o = {}, rs = rows || A.board(d), paper = (m.cfg || {}).paper, hang = A.khu(m) === "nhip";
    const bd = A.badgesOf(d, rs), t = A.teams(rs, m), win = t.length > 1 && t[0].s > t[1].s ? t[0].i : null;
    const va = A.va(m), xong = (r) => r.fin && (!va || r.ok + r.wait >= m.n || (r.tinh && r.tinh.dinh) || (m.tries && (r.p.try || 1) >= m.tries));
    const all = A.khu(m) === "tinh" && A.isOver(m) && H.won(rs, m);
    rs.forEach((r, i) => {
      if ((d.aw || {})[r.uid] == null && !(paper && r.ctl.bd != null) && (A.isOver(m) || xong(r))) {
        if (!paper) o[`aw/${r.uid}`] = A.coins(r, A.isOver(m) && hang ? i : 9, m, all || (win != null && r.ctl.tm === win));
        o[`ctl/${r.uid}/bd`] = bd[r.uid].join(",");
      }
    });
    const s = code + JSON.stringify(o);
    if (!Object.keys(o).length || s === awSig) return;
    awSig = s;
    S.update(A.p(code), o).catch((e) => console.warn(e));
  };
  // Tinh thông: cả lớp đã đạt mục tiêu chưa
  H.won = (rows, m) => A.khu(m) === "tinh" && A.climb(rows, m).ok;

  /* ---------- Các bước của trận ---------- */
  const st = () => D.state || {};
  const DEM = 3800; // đếm ngược 3–2–1 trên màn chiếu
  H.start = () => {
    const m = D.meta, go = S.now() + (m.mode === "toc" && !cfg().calm && m.kind === "live" ? DEM : 0);
    return H.upd(Object.assign({ "meta/status": "run", "state/t0": S.TS, "state/go": go }, m.pace === "gv" && A.khu(m) !== "san" ? { "state/i": 0, "state/open/0": 1, "state/at/0": go } : {}));
  };
  H.reveal = () => H.upd({ [`state/open/${st().i || 0}`]: 2, "state/bd": null });
  H.scene = (on) => put({ "state/bd": on ? st().i || 0 : null }).catch(fail);
  H.nextQ = () => {
    const i = (st().i || 0) + 1;
    return i < D.meta.n ? H.upd({ "state/i": i, [`state/open/${i}`]: 1, [`state/at/${i}`]: S.TS, "state/bd": null }) : H.end();
  };
  H.more = (s) => H.upd({ [`state/more/${st().i || 0}`]: (Number((st().more || {})[st().i || 0]) || 0) + s });
  // Thêm phút cho cả trận hẹn giờ
  H.moreAll = (s) => H.upd({ "state/moreAll": (Number(st().moreAll) || 0) + s });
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
  // Đổi nhạc nền trên màn chiếu, bấm được từ cả hai trang: mã bài, "" là tắt, null là theo chủ đề
  H.nhacNen = (x) => put({ "state/nhac": x }).catch(fail);
  // Một nút cho cả trận: việc tiếp theo là gì
  H.nextStep = () => {
    if (!D || !D.meta) return null;
    const m = D.meta, s = st(), i = s.i || 0, n = Object.keys(D.p || {}).length;
    if (A.isOver(m)) return m.mode === "toc" ? { k: "rv", ten: s.rv == null ? "Xem lại câu hỏi" : H.hard()[s.rv + 1] != null ? "Câu tiếp theo" : "Về màn tổng kết" } : null;
    if (m.status === "wait") return { k: "start", ten: "Bắt đầu", off: !n };
    if (m.status === "pause") return { k: "pause", ten: "Tiếp tục" };
    if (m.pace !== "gv" || A.khu(m) === "san") return { k: "end", ten: "Kết thúc", hoi: 1 };
    if ((s.open || {})[i] !== 2) return { k: "reveal", ten: "Công bố đáp án" };
    if (s.bd == null && m.mode === "toc" && cfg().lb !== false && n > 1) return { k: "scene", ten: "Xem xếp hạng" };
    return i + 1 < m.n ? { k: "next", ten: "Câu tiếp theo" } : { k: "end", ten: "Trao giải" };
  };
  let stepT = 0;
  H.step = async () => {
    const x = H.nextStep();
    // Bấm đúp hoặc bút trình chiếu nảy phím không được nhảy hai bước
    if (!x || x.off || Date.now() - stepT < 450) return;
    stepT = Date.now();
    if (x.k === "rv") return H.review(1);
    if (x.k === "end" && x.hoi) return H.hoiKet();
    return { start: H.start, pause: H.pause, reveal: H.reveal, scene: () => H.scene(true), next: H.nextQ, end: H.end }[x.k]();
  };
  // Hỏi lại trước khi kết thúc nếu còn em chưa xong
  H.hoiKet = async () => {
    const c = H.rows().filter((r) => !r.fin).length, tinh = H.khu() === "tinh";
    if (c && !(await u.confirm(tinh ? `Còn **${c} bạn** chưa lên đỉnh. Dừng ở đây? Phần các em đã vững vẫn được ghi nhận.` : `Còn **${c} bạn** chưa làm xong. Kết thúc cho cả lớp? Các câu đã trả lời vẫn được tính.`, "Kết thúc"))) return;
    return H.end();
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

  /* ---------- Việc với từng em ---------- */
  // Gọi ngẫu nhiên một bạn (không gọi lại cho đến khi đủ vòng). id: mời đích danh (bấm từ thẻ học sinh)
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
  // Nhắc: máy em rung nhẹ và hiện lời nhắc. ids bỏ trống: các bạn đang rời màn hình hoặc chưa làm câu nào sau hai phút
  H.canNhac = () => {
    const m = D.meta, t0 = Math.max(st().t0 || 0, st().go || 0);
    return H.rows().filter((r) => !r.fin && (A.tinhTrang(r, m).k === "roi" || (m.pace !== "gv" && t0 && S.now() - Math.max(t0, r.last) > 120000)));
  };
  H.nhac = (ids) => {
    const l = ids || H.canNhac().map((r) => r.uid);
    if (!l.length) return u.toast("Các bạn đều đang làm bài.", "ok", 2600);
    return put(Object.fromEntries(l.map((x) => [`ctl/${x}/nhac`, S.now()]))).then(() => u.toast(l.length === 1 ? "Đã nhắc bạn ấy." : `Đã nhắc ${l.length} bạn.`, "ok", 2600), fail);
  };
  H.khoa = (r) => H.upd(r.ctl.lock ? { [`ctl/${r.uid}/lock`]: null, [`ctl/${r.uid}/free`]: r.viol.length } : { [`ctl/${r.uid}/lock`]: true });
  H.gioRieng = (r, x) => put({ [`ctl/${r.uid}/x`]: x === 1 ? null : x }).then(() => u.toast("Đã đặt thời gian riêng.", "ok"), fail);
  H.nopHo = (r) => H.upd({ [`done/${r.uid}/${r.p.try || 1}`]: S.TS, [`ctl/${r.uid}/v`]: Date.now().toString(36) });
  H.moiRa = (r) => H.upd(Object.assign({ [`ctl/${r.uid}/v`]: "k", [`p/${r.uid}`]: null, [`ans/${r.uid}`]: null, [`st/${r.uid}`]: null, [`done/${r.uid}`]: null }, D.meta.ls && r.p.sid ? { [`claims/${r.p.sid}`]: null } : { [`ctl/${r.uid}/kick`]: true }));

  /* ---------- Mạng của máy thầy cô ---------- */
  // Mất quá 2,5 giây mới báo (mạng chớp tắt thì thôi), nối lại thì báo ngay. Bài học sinh gửi vẫn nằm trên máy chủ, nối lại là thấy đủ.
  H.mang = (cb) => {
    let da = false, hen = 0, tat = false;
    if (S.onConnection) S.onConnection((v) => {
      clearTimeout(hen);
      if (v) ((da = true), tat && ((tat = false), cb(true)));
      else if (da && !tat) hen = setTimeout(() => ((tat = true), cb(false)), 2500);
    });
  };

  /* ---------- Tự chạy ---------- */
  let seen2 = {}, busy = 0;
  function auto() {
    if (!D || !D.meta || Date.now() - busy < 1500) return;
    const m = D.meta, s = st(), i = s.i || 0;
    if (A.isOver(m) || m.status !== "run" || m.kind === "home" || A.khu(m) === "san") return;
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
