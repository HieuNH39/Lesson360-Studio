/* Trang Tiến độ: tổ trưởng và quản trị viên theo dõi tiến độ của cả tổ – soạn bài theo Phụ lục 1,
   dạy trên hệ thống, báo giảng CSDL; giáo viên xem tiến độ của chính mình. */
(function () {
  const L360 = window.L360;
  const u = L360.u;
  const S = L360.store;
  const C = L360.Curr;
  const P = L360.Ppct;
  const app = u.$("#app");
  let teacher = null;
  const st = { nam: P.yearNow(), mon: "", lop: "" };

  const bar = (v, max, cls = "") => `<div class="td-bar ${cls}"><i style="width:${max ? Math.min(100, Math.round((v / max) * 100)) : 0}%"></i></div>`;
  const weekKey = (t) => {
    const d = new Date(t);
    d.setHours(0, 0, 0, 0);
    d.setDate(d.getDate() - ((d.getDay() + 6) % 7));
    return d.getTime();
  };

  async function load() {
    const lead = teacher.isLeader || teacher.isAdmin;
    const teachers = lead && !L360.isLocal ? (await S.get("teachers").catch(() => null)) || {} : { [teacher.uid]: { name: teacher.name, email: teacher.email, subjects: teacher.subjects, avatar: teacher.avatar } };
    const meta = (await S.get("lib/meta").catch(() => null)) || {};
    let sessions = {};
    if (lead) sessions = (await S.get("sessions").catch(() => null)) || {};
    else sessions = (await S.query("sessions", "teacherUid", teacher.uid).catch(() => null)) || {};
    let reports = {};
    if (lead) reports = (await S.get("baogiang/reports").catch(() => null)) || {};
    else reports = { [teacher.uid]: (await S.get(`baogiang/reports/${teacher.uid}`).catch(() => null)) || {} };
    const docs = await P.list(st.nam);
    let survey = {};
    if (lead) survey = (await S.get("pilot/survey").catch(() => null)) || {};
    else {
      const mine = await S.get(`pilot/survey/${teacher.uid}`).catch(() => null);
      if (mine) survey = { [teacher.uid]: mine };
    }
    const arena = (await S.get(`arena/idx/${teacher.uid}`).catch(() => null)) || {}; // phiên của chính mình; luật máy chủ không cho đọc của người khác
    return { lead, teachers, meta: u.vals(meta).filter((m) => m && m.by), sessions: u.vals(sessions).filter((x) => x && x.startedAt), reports, docs, survey, arena };
  }

  async function draw() {
    app.innerHTML =
      L360.shell.topbar(`${L360.shell.modeBadge()}${L360.shell.userMenu(teacher)}`, { sub: "Tiến độ của tổ", nav: "tiendo" }) +
      `<main class="wrap" style="max-width:1280px"><p class="muted">Đang tổng hợp…</p></main>` +
      L360.shell.footer();
    L360.shell.bindUserMenu(teacher);
    const d = await load();
    const nam = st.nam;
    const since = Date.now() - 30 * 864e5;
    // Phủ Phụ lục 1: số bài trong PL1 đã có ít nhất một tiết học trong thư viện trường.
    const docs = d.docs.filter((x) => (!st.mon || x.mon === st.mon) && (!st.lop || String(x.lop) === st.lop));
    const cover = [];
    for (const x of docs.slice(0, 60)) {
      const doc = await P.get(x.id, nam).catch(() => null);
      if (!doc) continue;
      const bai = doc.bai.filter((b) => !P.isExtra || !P.isExtra(b));
      const keys = new Set(d.meta.map((m) => m.k));
      const done = bai.filter((b) => keys.has(P.baiKey(doc, b)) || (b.key && keys.has(b.key))).length;
      cover.push({ id: x.id, name: `${x.cd ? "Chuyên đề " : ""}${C.subjectName(x.mon, x.lop)} ${x.lop}`, total: bai.length, done, tiet: doc.tongTiet || x.tongTiet || 0 });
    }
    // Từng giáo viên.
    const rows = Object.entries(d.teachers)
      .map(([uid, t]) => {
        const mine = d.meta.filter((m) => m.by === uid);
        const ses = d.sessions.filter((s) => s.teacherUid === uid);
        const rep = u.entries(d.reports[uid] && d.reports[uid][nam]).filter(([k, r]) => r && /^T\d+$/.test(k)).map(([, r]) => r); // ô T<tuần>_<mã> là sổ làm giúp đồng nghiệp
        const weeks = rep.map((r) => Number(r.tuan) || 0).filter(Boolean);
        const part = ses.map((s) => s.participation).filter((v) => v != null);
        return {
          uid,
          t,
          soan: mine.length,
          soan30: mine.filter((m) => (m.up || 0) > since).length,
          day: ses.length,
          day30: ses.filter((s) => s.startedAt > since).length,
          last: ses.reduce((a, s) => Math.max(a, s.startedAt), 0),
          part: part.length ? Math.round(part.reduce((a, b) => a + b, 0) / part.length) : null,
          bgWeeks: weeks.length,
          bgLast: weeks.length ? Math.max(...weeks) : 0
        };
      })
      .sort((a, b) => b.soan + b.day - (a.soan + a.day) || String(a.t.name).localeCompare(String(b.t.name), "vi"));
    const maxS = Math.max(1, ...rows.map((r) => r.soan));
    const maxD = Math.max(1, ...rows.map((r) => r.day));
    // Hoạt động 8 tuần gần nhất (tiết dạy trên hệ thống + tiết soạn).
    const wk = [];
    for (let i = 7; i >= 0; i--) wk.push(weekKey(Date.now() - i * 7 * 864e5));
    const byW = wk.map((w) => ({ w, day: d.sessions.filter((s) => weekKey(s.startedAt) === w).length, soan: d.meta.filter((m) => m.up && weekKey(m.up) === w).length }));
    const maxW = Math.max(1, ...byW.map((x) => x.day + x.soan));
    const tot = { soan: d.meta.length, day: d.sessions.length, gv: rows.filter((r) => r.soan || r.day).length, cover: cover.reduce((a, c) => a + c.done, 0), coverT: cover.reduce((a, c) => a + c.total, 0) };
    const mons = [...new Set(d.docs.map((x) => x.mon))];
    app.querySelector("main").innerHTML = `<div class="row" style="align-items:flex-end;gap:12px;margin-bottom:14px"><div class="grow"><h1 style="margin:0">Tiến độ ${d.lead ? "của tổ" : "của tôi"}</h1>
        <p class="muted" style="margin:4px 0 0">${d.lead ? "Theo dõi soạn bài theo Phụ lục 1, dạy học trên hệ thống và báo giảng CSDL của từng giáo viên." : "Tiến độ soạn bài, dạy học và báo giảng của thầy cô. Tổ trưởng và quản trị viên xem được cả tổ."}</p></div>
        <span class="pill">Năm học ${u.esc(nam.replace("-", "–"))}</span></div>
      <div class="grid g4 td-kpi"><div class="card"><b>${tot.soan}</b><span>tiết học trong thư viện</span></div><div class="card"><b>${tot.day}</b><span>tiết đã dạy trên hệ thống</span></div>
        <div class="card"><b>${tot.coverT ? Math.round((tot.cover / tot.coverT) * 100) : 0}%</b><span>bài trong Phụ lục 1 đã có tiết học (${tot.cover}/${tot.coverT})</span></div><div class="card"><b>${tot.gv}/${rows.length}</b><span>giáo viên đã sử dụng</span></div></div>
      ${pilotCard(d)}
      <section class="card" style="margin-top:16px"><h2>8 tuần gần đây</h2><div class="td-weeks">${byW
        .map((x) => `<div class="td-w" title="${x.day} tiết dạy · ${x.soan} tiết soạn"><div class="td-col"><i class="d" style="height:${(x.day / maxW) * 100}%"></i><i class="s" style="height:${(x.soan / maxW) * 100}%"></i></div><span>${new Date(x.w).getDate()}/${new Date(x.w).getMonth() + 1}</span></div>`)
        .join("")}</div><div class="row small muted" style="gap:14px;margin-top:6px"><span><i class="td-dot d"></i> Tiết dạy trên hệ thống</span><span><i class="td-dot s"></i> Tiết soạn mới</span></div></section>
      <section class="card" style="margin-top:16px"><h2>Giáo viên</h2><div id="bgLai"></div><div class="tbl-wrap"><table class="t td-tbl"><tr><th>Giáo viên</th><th>Soạn bài</th><th>Dạy trên hệ thống</th><th class="num">Tham gia TB</th><th>Báo giảng ${u.esc(nam.replace("-", "–"))}</th></tr>${rows
        .map(
          (r) => `<tr><td><div class="row nowrap" style="gap:10px">${L360.shell.avatar(r.t, 34)}<div><b>${u.esc(r.t.name || r.t.email || "")}</b><div class="tiny muted">${u.esc((r.t.subjects || []).map((s) => C.subjectName(s)).join(", "))}</div></div></div></td>
          <td><b>${r.soan}</b> tiết <span class="tiny muted">(${r.soan30} trong 30 ngày)</span>${bar(r.soan, maxS)}</td>
          <td><b>${r.day}</b> tiết <span class="tiny muted">${r.last ? "· gần nhất " + u.fmtDate(r.last) : ""}</span>${bar(r.day, maxD, "d")}</td>
          <td class="num">${r.part == null ? "–" : r.part + "%"}</td>
          <td>${r.bgWeeks ? `<b>Tuần ${r.bgLast}</b> <span class="tiny muted">(${r.bgWeeks} tuần đã báo)</span>` : `<span class="tiny muted">Chưa báo trên hệ thống</span>`}</td></tr>`
        )
        .join("")}</table></div></section>
      <section class="card" style="margin-top:16px"><div class="row"><h2 class="grow" style="margin:0">Soạn bài theo Phụ lục 1</h2>
        <select id="fMon"><option value="">Mọi môn</option>${mons.map((m) => `<option value="${m}" ${st.mon === m ? "selected" : ""}>${u.esc(C.subjectName(m))}</option>`).join("")}</select>
        <select id="fLop"><option value="">Mọi lớp</option>${[6, 7, 8, 9, 10, 11, 12].map((l) => `<option ${st.lop === String(l) ? "selected" : ""}>${l}</option>`).join("")}</select></div>
        <div class="td-cover">${cover
          .map((c) => `<a class="td-cv" href="ppct.html?nam=${u.esc(nam)}&bang=${u.esc(c.id)}"><div class="row nowrap"><b class="grow ellipsis">${u.esc(c.name)}</b><span class="small">${c.done}/${c.total} bài</span></div>${bar(c.done, c.total, c.done >= c.total ? "ok" : "")}</a>`)
          .join("") || `<p class="muted">Chưa có Phụ lục 1 cho năm học này.</p>`}</div></section>`;
    bindPilot(d);
    if (d.lead) bgLamLai(d, nam).catch((e) => console.warn(e));
    if (location.hash === "#khaosat") setTimeout(() => surveyForm(d), 300);
    u.$("#fMon").onchange = (e) => ((st.mon = e.target.value), draw());
    u.$("#fLop").onchange = (e) => ((st.lop = e.target.value), draw());
  }

  /* Báo giảng còn theo cách cũ: môn có tiết TH mà tuần ấy báo tiết nào cũng là chính khoá (BG.tuanThieuTH), để tổ trưởng và
     quản trị viên biết ai cần làm lại. Một tài khoản có thể làm giúp đồng nghiệp nên gộp theo tên ghi trong tệp;
     một tuần báo nhiều lần thì lấy lần sau cùng. */
  async function bgLamLai(d, nam) {
    const BG = L360.BaoGiang, so = {}, khoi = new Set();
    u.entries(d.reports).forEach(([uid, o]) =>
      u.entries(o && o[nam]).forEach(([k, r]) => {
        const m = /^T(\d+)(?:_\w+)?$/.exec(k), w = m && Number(m[1]), rows = w && r ? u.vals(r.rows || {}).filter((x) => x && x.mon && x.lop) : [];
        if (!rows.length) return;
        const ten = String(r.gv || (d.teachers[uid] || {}).name || "").trim(), id = ten.toLowerCase().normalize("NFC"), g = (so[id] = so[id] || { ten, uid, tuan: {} });
        if (!g.tuan[w] || (r.at || 0) > (g.tuan[w].at || 0)) g.tuan[w] = Object.assign({}, r, { rows });
        rows.forEach((x) => khoi.add(BG.khoiOf(x.lop)));
      })
    );
    const ds = Object.values(so).filter((g) => g.ten);
    if (!ds.length) return;
    const syl = {}, bang = await BG.soTietDoc(nam);
    for (const k of khoi) if (k) syl[k] = await BG.syllabus(nam, k);
    const dong = [];
    let coTH = 0;
    for (const g of ds) {
      const opt = await BG.loadOpts(g.uid, nam), sai = BG.tuanThieuTH(syl, bang, g.tuan, opt.th), nhom = {};
      if (u.entries(g.tuan).some(([w, r]) => r.rows.some((x) => { const key = BG.keyFor(syl, x).split("|"), q = key[1] && BG.soTiet(bang, key[0], key[1], key[2], Number(w)); return q && q.th > 0; }))) coTH++;
      Object.entries(sai).forEach(([key, ws]) => {
        const [, mon, lop] = key.split("|"), n = (nhom[mon] = nhom[mon] || { lop: new Set(), tuan: new Set() });
        n.lop.add(lop);
        ws.forEach((w) => n.tuan.add(w));
      });
      if (Object.keys(nhom).length) dong.push(`<li><b>${u.esc(g.ten)}</b>: ${Object.entries(nhom).map(([mon, n]) => `${u.esc(mon)} ${[...n.lop].sort().map(u.esc).join(", ")}, tuần ${gonTuan([...n.tuan].sort((a, b) => a - b))}`).join("; ")}</li>`);
    }
    const o = u.$("#bgLai");
    if (!o || !coTH) return;
    o.innerHTML = dong.length
      ? `<div class="bg-note warn"><b>Báo giảng cần làm lại: ${dong.length} giáo viên.</b> Các tuần dưới đây báo tiết nào cũng là chính khoá, chưa có tiết TH.<ul>${dong.join("")}</ul>Giáo viên mở <a href="baogiang.html">Báo giảng</a>, chọn một lượt tệp của các tuần đó rồi bấm nút làm một lượt.</div>`
      : `<div class="bg-note">Báo giảng: ${coTH} giáo viên dạy môn có tiết TH, không còn tuần nào thiếu tiết TH.</div>`;
  }
  const gonTuan = (ds) => (ds.length > 2 && ds[ds.length - 1] - ds[0] === ds.length - 1 ? `${ds[0]}–${ds[ds.length - 1]}` : ds.join(", "));

  /* ---------- Số liệu sử dụng: lấy từ việc dùng thật, giáo viên chỉ làm thêm một khảo sát ----------
     (1) Tự động sau mỗi tiết dạy trên hệ thống: HS tham gia, tỉ lệ đúng, thời gian soạn, GV đánh giá dễ dùng.
     (2) Học sinh góp ý 2 chạm ở màn hình cuối tiết: thích tiết học? hiểu bài ở mức nào?
     (3) Phiên 360° Arena: máy chủ chỉ cho chủ phiên đọc, nên mỗi giáo viên gửi khảo sát thì kèm vài con số tổng của mình.
     (4) Khảo sát: thời gian trước và sau của bốn việc, mức hài lòng trước và sau; sửa lại được lúc nào cũng được. */
  const FEATS = ["Soạn bài (giáo án, PowerPoint)", "Dạy tiết học tương tác", "360° Arena", "Báo giảng", "Tạo đề, trộn đề", "Điền điểm", "Ảnh → Word, Word → PDF", "Nhận xét học sinh", "Lịch, ghi chép họp", "Thư viện, ngân hàng câu hỏi"];
  // Bốn việc đo trước – sau: [ô trước, ô sau, tên việc, ví dụ trước, ví dụ sau]
  const VIEC = [
    ["truoc", "sau", "Soạn một tiết (giáo án và bài trình chiếu)", 180, 60],
    ["bgT", "bgS", "Báo giảng một tuần lên CSDL", 30, 5],
    ["dT", "dS", "Điền điểm một lớp vào mẫu FSP, CSDL", 20, 5],
    ["tT", "tS", "Trộn bốn mã đề kèm đáp án", 40, 10]
  ];
  const pct = (a, b) => (b ? Math.round((a / b) * 100) : null);
  const avg1 = (arr) => {
    const v = arr.filter((x) => x != null && x !== "" && !isNaN(x));
    return v.length ? Math.round((v.reduce((a, b) => a + Number(b), 0) / v.length) * 10) / 10 : null;
  };
  // Phiên Arena có từ 5 học sinh trở lên mới tính là dùng với lớp (ít hơn thường là thầy cô tự thử)
  const PHIEN = 5;
  const phienThat = (idx, from, to) => u.entries(idx).map(([ma, x]) => Object.assign({ ma }, x)).filter((x) => x.hs >= PHIEN && (!from || x.at >= from) && (!to || x.at <= to));
  const gopPhien = (l) => ({ n: l.length, hs: l.reduce((a, x) => a + (x.hs || 0), 0), ac: avg1(l.map((x) => x.ac)), lop: [...new Set(l.map((x) => x.cls).filter(Boolean))].slice(0, 40) });
  function pilotStats(d, from, to) {
    const ses = d.sessions.filter((s) => (!from || s.startedAt >= from) && (!to || s.startedAt <= to));
    let thich = 0,
      nv = 0,
      hieu = 0,
      nh = 0,
      hsN = 0;
    ses.forEach((s) => {
      if (!s.hs) return;
      hsN += s.hs.n || 0;
      const v = s.hs.vui || [];
      const h = s.hs.hieu || [];
      nv += v.reduce((a, b) => a + (b || 0), 0);
      thich += (v[2] || 0) + (v[3] || 0);
      nh += h.reduce((a, b) => a + (b || 0), 0);
      hieu += (h[1] || 0) + (h[2] || 0);
    });
    const sv = u.entries(d.survey).filter(([, x]) => x && x.at).map(([uid, x]) => Object.assign({ uid }, x));
    // Mỗi việc: chỉ tính phiếu ghi đủ cả hai con số, để trước và sau cùng một nhóm người
    const viec = VIEC.map(([a, b, ten]) => {
      const l = sv.filter((x) => x[a] > 0 && x[b] > 0), t = avg1(l.map((x) => x[a])), s2 = avg1(l.map((x) => x[b]));
      return { ten, n: l.length, truoc: t, sau: s2, giam: t && s2 && t > s2 ? Math.round(((t - s2) / t) * 100) : null };
    });
    const cua = phienThat(d.arena, from, to), khac = sv.filter((x) => x.uid !== teacher.uid && x.ar && x.ar.n);
    const ar = gopPhien(cua);
    khac.forEach((x) => ((ar.n += x.ar.n), (ar.hs += x.ar.hs || 0), (ar.lop = [...new Set(ar.lop.concat(u.vals(x.ar.lop)))])));
    ar.ac = avg1([].concat(cua.map((x) => x.ac), khac.flatMap((x) => Array(x.ar.n).fill(x.ar.ac))));
    // Tuần báo giảng theo từng tài khoản (ô T<tuần>_<mã> là sổ làm giúp đồng nghiệp, đếm riêng theo mã)
    const bao = Object.entries(d.reports || {}).map(([uid, r]) => ({ uid, tuan: Object.keys((r && r[st.nam]) || {}).filter((k) => /^T[1-9]\d*(_\w+)?$/.test(k)) })).filter((x) => x.tuan.length);
    return {
      ses,
      gv: new Set(ses.map((s) => s.teacherUid)).size,
      lop: new Set(ses.map((s) => s.className).filter(Boolean)).size,
      hsLuot: ses.reduce((a, s) => a + (s.joined || 0), 0),
      part: avg1(ses.map((s) => s.participation)),
      dung: avg1(ses.map((s) => s.correctRate)),
      prep: avg1(ses.map((s) => s.prepMinutes)),
      prepN: ses.filter((s) => s.prepMinutes).length,
      ease: avg1(ses.map((s) => s.feedback && s.feedback.ease)),
      engage: avg1(ses.map((s) => s.feedback && s.feedback.engage)),
      hsN,
      thich: pct(thich, nv),
      hieu: pct(hieu, nh),
      sv,
      viec,
      ar,
      arDs: cua,
      bao,
      baoTuan: bao.reduce((a, x) => a + x.tuan.length, 0),
      hlT: avg1(sv.map((x) => x.hlT)),
      hlS: avg1(sv.map((x) => x.hlS)),
      de: avg1(sv.map((x) => x.de)),
      ich: avg1(sv.map((x) => x.ich)),
      dungGV: new Set([].concat(ses.map((s) => s.teacherUid), bao.map((x) => x.uid), sv.map((x) => x.uid), d.meta.map((m) => m.by), cua.length ? [teacher.uid] : []).filter(Boolean)).size
    };
  }
  function pilotCard(d) {
    const p = pilotStats(d);
    const mine = d.survey[teacher.uid];
    const k = (v, unit, label) => `<div class="td-pk"><b>${v == null ? "–" : v + unit}</b><span>${label}</span></div>`;
    return `<section class="card td-pilot" id="khaosat" style="margin-top:16px"><div class="row" style="align-items:flex-start;gap:12px"><div class="grow"><h2 style="margin:0">Số liệu sử dụng</h2>
      <p class="small muted" style="margin:4px 0 0">Số liệu tự thu khi dạy, tổ chức trò chơi, làm báo giảng và từ góp ý 2 chạm của học sinh cuối tiết. Giáo viên chỉ làm thêm một khảo sát ngắn về thời gian trước và sau.</p></div>
      <div class="row" style="gap:8px;flex-wrap:wrap;justify-content:flex-end"><button class="btn ${mine ? "" : "primary"}" id="pvSurvey">${L360.icon(mine ? "check" : "edit")} ${mine ? "Sửa khảo sát của tôi" : "Làm khảo sát (3 phút)"}</button>
      ${d.lead ? `<button class="btn" id="pvXlsx">${L360.icon("download")} Báo cáo sử dụng (Excel)</button>` : ""}</div></div>
      <div class="td-pks">${k(p.ses.length, "", "tiết dạy trên hệ thống")}${k(p.hsLuot + p.ar.hs, "", "lượt học sinh tham gia (tiết dạy và 360° Arena)")}${k(p.baoTuan, "", "tuần báo giảng đã làm")}${k(p.thich, "%", `HS thích tiết học (${p.hsN} góp ý)`)}${k(p.viec[0].giam, "%", `thời gian soạn giảm (${p.viec[0].n} giáo viên)`)}${k(p.viec[1].giam, "%", `thời gian báo giảng giảm (${p.viec[1].n} giáo viên)`)}</div></section>`;
  }
  function bindPilot(d) {
    if (u.$("#pvSurvey")) u.$("#pvSurvey").onclick = () => surveyForm(d);
    if (u.$("#pvXlsx")) u.$("#pvXlsx").onclick = () => reportForm(d);
  }
  function surveyForm(d) {
    const cu = d.survey[teacher.uid] || {}, o = Object.assign({}, cu, { dung: u.vals(cu.dung).filter((x) => FEATS.includes(x)) });
    const sc = (id, v) => `<div class="fb-opts fb-sc">${[1, 2, 3, 4, 5].map((n) => `<button class="fb-o ${Number(v) === n ? "on" : ""}" data-sc="${id}" data-v="${n}">${n}</button>`).join("")}</div>`;
    const so = (k, vd, nhan) => `<input type="number" inputmode="numeric" min="1" max="2000" data-so="${k}" value="${o[k] || ""}" placeholder="VD ${vd}" aria-label="${nhan}">`;
    const m = u.modal(`<h2>Khảo sát sử dụng Lesson 360°</h2><p class="small muted">Thầy cô ghi theo thực tế của mình, ước lượng gần đúng là được. Việc nào chưa làm bằng ứng dụng thì để trống. Sửa lại lúc nào cũng được.</p>
      <p class="fb-q">1. Mỗi việc mất khoảng bao nhiêu phút?</p>
      <div class="tbl-wrap"><table class="t td-ks"><tr><th>Việc</th><th>Trước đây</th><th>Với Lesson 360°</th></tr>${VIEC.map(([a, b, ten, x, y]) => `<tr><td>${ten}</td><td>${so(a, x, ten + ", trước đây, số phút")}</td><td>${so(b, y, ten + ", với Lesson 360°, số phút")}</td></tr>`).join("")}</table></div>
      <p class="fb-q">2. Mức hài lòng với cách làm trước đây <span class="tiny muted">(1 = rất không hài lòng · 5 = rất hài lòng)</span></p>${sc("hlT", o.hlT)}
      <p class="fb-q">3. Mức hài lòng khi làm bằng Lesson 360° <span class="tiny muted">(1 – 5)</span></p>${sc("hlS", o.hlS)}
      <p class="fb-q">4. Lesson 360° dễ dùng ở mức nào? <span class="tiny muted">(1 = rất khó · 5 = rất dễ)</span></p>${sc("de", o.de)}
      <p class="fb-q">5. Lesson 360° hữu ích cho công việc ở mức nào? <span class="tiny muted">(1 = không hữu ích · 5 = rất hữu ích)</span></p>${sc("ich", o.ich)}
      <p class="fb-q">6. Thầy cô đã dùng những phần nào? <span class="tiny muted">(chọn nhiều)</span></p><div class="chips">${FEATS.map((f) => `<button class="chip ${o.dung.includes(f) ? "sel" : ""}" data-ft="${u.esc(f)}">${u.esc(f)}</button>`).join("")}</div>
      <label class="field" style="margin-top:12px">7. Nhận xét, điều cần cải tiến<textarea id="q6" rows="3">${u.esc(o.gopy || "")}</textarea></label>
      <label class="row nowrap small" style="gap:8px;margin-top:8px"><input type="checkbox" id="qTrich" ${o.trich ? "checked" : ""}> <span>Đồng ý trích nhận xét này kèm tên tôi trong hồ sơ của trường</span></label>
      <div class="row" style="justify-content:flex-end;margin-top:16px;gap:8px"><button class="btn" data-close>Đóng</button><button class="btn primary" id="sv">Gửi khảo sát</button></div>`);
    u.$$("[data-sc]", m.el).forEach(
      (b) =>
        (b.onclick = () => {
          o[b.dataset.sc] = Number(b.dataset.v);
          u.$$(`[data-sc="${b.dataset.sc}"]`, m.el).forEach((x) => x.classList.toggle("on", x === b));
        })
    );
    u.$$("[data-ft]", m.el).forEach(
      (b) =>
        (b.onclick = () => {
          const f = b.dataset.ft;
          o.dung = o.dung.includes(f) ? o.dung.filter((x) => x !== f) : o.dung.concat(f);
          b.classList.toggle("sel", o.dung.includes(f));
        })
    );
    u.$("#sv", m.el).onclick = async () => {
      const g = {};
      u.$$("[data-so]", m.el).forEach((x) => (g[x.dataset.so] = Math.round(Number(x.value)) || null));
      const le = VIEC.find(([a, b]) => !g[a] !== !g[b]);
      if (le) return u.toast(`${le[2]}: ghi đủ cả hai số phút, hoặc để trống cả hai.`, "bad", 4500);
      if (!VIEC.some(([a]) => g[a])) return u.toast("Thầy cô ghi giúp số phút của ít nhất một việc ở câu 1.", "bad", 4000);
      if (!o.hlT || !o.hlS || !o.de || !o.ich) return u.toast("Thầy cô chọn giúp mức 1–5 ở các câu 2 đến 5.", "bad", 4000);
      const ar = gopPhien(phienThat(d.arena));
      const rec = Object.assign({ v: 2, name: teacher.name || "" }, g, { hlT: o.hlT, hlS: o.hlS, de: o.de, ich: o.ich, dung: o.dung, gopy: u.$("#q6", m.el).value.trim().slice(0, 1000), trich: u.$("#qTrich", m.el).checked, ar: ar.n ? ar : null, at: Date.now() });
      try {
        await S.set(`pilot/survey/${teacher.uid}`, rec);
        m.close();
        u.toast("Cảm ơn thầy cô đã góp ý!", "ok", 3000);
        draw();
      } catch (e) {
        u.toast("Chưa gửi được: " + ((e && (e.code || e.message)) || e), "bad", 5000);
      }
    };
  }
  function reportForm(d) {
    const first = d.sessions.reduce((a, s) => Math.min(a, s.startedAt), Date.now());
    const m = u.modal(`<h2>Báo cáo sử dụng</h2><p class="small muted">Tệp Excel gồm: Tổng hợp, Từng tiết học, Phiên 360° Arena, Báo giảng, Khảo sát giáo viên. Mọi con số lấy thẳng từ hệ thống, dùng làm minh chứng.</p>
      <div class="grid g2"><label class="field">Từ ngày<input id="rf" type="date" value="${u.isoDay(first)}"></label><label class="field">Đến ngày<input id="rt" type="date" value="${u.isoDay(Date.now())}"></label></div>
      <label class="row nowrap small" style="gap:8px;margin-top:12px"><input type="checkbox" id="rAn" checked> <span>Thay tên giáo viên bằng mã GV01, GV02… (nên dùng khi nộp ra ngoài trường)</span></label>
      <div class="row" style="justify-content:flex-end;margin-top:16px;gap:8px"><button class="btn" data-close>Huỷ</button><button class="btn primary" id="go">${L360.icon("download")} Tải báo cáo</button></div>`);
    u.$("#go", m.el).onclick = async () => {
      const from = new Date(u.$("#rf", m.el).value + "T00:00:00").getTime() || 0;
      const to = new Date(u.$("#rt", m.el).value + "T23:59:59").getTime() || Date.now();
      await exportPilot(d, from, to, u.$("#rAn", m.el).checked);
      m.close();
    };
  }
  async function exportPilot(d, from, to, an) {
    await u.loadScript("js/vendor/xlsx.full.min.js");
    const X = window.XLSX;
    const p = pilotStats(d, from, to);
    // Mã GV01… giữ nguyên cho một người ở mọi trang của tệp
    const ma = {}, ds = [...new Set([].concat(p.ses.map((s) => s.teacherUid), p.bao.map((x) => x.uid), p.sv.map((x) => x.uid), p.arDs.length ? [teacher.uid] : []).filter(Boolean))];
    ds.forEach((uid, i) => (ma[uid] = "GV" + u.pad(i + 1)));
    const nm = (uid, ten) => (an ? ma[uid] || "GV" : (d.teachers[uid] && d.teachers[uid].name) || ten || "");
    const soan = d.meta.filter((x) => (x.up || 0) >= from && (x.up || 0) <= to);
    const f = (v, unit = "") => (v == null ? "Chưa có số liệu" : unit ? v + unit : v);
    const N = p.sv.length;
    const sum = [
      ["BÁO CÁO SỬ DỤNG LESSON 360° STUDIO"],
      [`${L360.cfg.school || ""} – ${L360.cfg.unit || ""}`],
      [`Thời gian: ${u.fmtDate(from)} – ${u.fmtDate(to)} · Xuất ngày ${u.fmtDate(Date.now())}`],
      [],
      ["NGƯỜI DÙNG", "Giá trị", "Nguồn số liệu"],
      ["Giáo viên đã dùng ít nhất một phần", p.dungGV, "Tiết dạy, báo giảng, thư viện, 360° Arena, khảo sát"],
      ["Giáo viên dạy tiết trên hệ thống", p.gv, "Tổng kết tự động sau mỗi tiết"],
      ["Tiết dạy trên hệ thống", p.ses.length, "Tổng kết tự động sau mỗi tiết"],
      ["Số lớp học trên hệ thống", new Set([].concat(p.ses.map((s) => s.className), p.ar.lop).filter(Boolean)).size, "Tiết dạy và phiên 360° Arena"],
      ["Lượt học sinh tham gia tiết dạy", p.hsLuot, "Tổng kết tự động sau mỗi tiết"],
      [`Phiên 360° Arena (từ ${PHIEN} học sinh)`, p.ar.n, "Danh sách phiên của giáo viên"],
      ["Lượt học sinh tham gia 360° Arena", p.ar.hs, "Danh sách phiên của giáo viên"],
      ["Tuần báo giảng đã làm", p.baoTuan, `Sổ báo giảng năm học ${st.nam}, ${p.bao.length} tài khoản`],
      ["Tiết học mới soạn trong thư viện", soan.length, "Thư viện của trường"],
      [],
      ["TRÊN LỚP", "Giá trị", "Nguồn số liệu"],
      ["Tỉ lệ học sinh trả lời các hoạt động (TB)", f(p.part, "%"), "Tổng kết tự động sau mỗi tiết"],
      ["Tỉ lệ trả lời đúng trong tiết (TB)", f(p.dung, "%"), "Tổng kết tự động sau mỗi tiết"],
      ["Tỉ lệ trả lời đúng ở 360° Arena (TB)", f(p.ar.ac, "%"), "Danh sách phiên của giáo viên"],
      ["Học sinh thích tiết học (Rất thích + Thích)", f(p.thich, "%"), `Góp ý 2 chạm cuối tiết, ${p.hsN} lượt`],
      ["Học sinh tự đánh giá hiểu bài (Hiểu hết + Hiểu phần lớn)", f(p.hieu, "%"), `Góp ý 2 chạm cuối tiết, ${p.hsN} lượt`],
      ["Thời gian soạn 1 tiết ghi khi kết thúc tiết (TB, phút)", f(p.prep), `${p.prepN} tiết`],
      ["GV đánh giá dễ dùng sau tiết dạy (1–5)", f(p.ease), "Phiếu kết thúc tiết của giáo viên"],
      ["GV đánh giá học sinh hứng thú (1–5)", f(p.engage), "Phiếu kết thúc tiết của giáo viên"],
      [],
      ["TRƯỚC – SAU (khảo sát giáo viên)", "Trước (phút, TB)", "Sau (phút, TB)", "Giảm (%)", "Số phiếu"],
      ...p.viec.map((v) => [v.ten, f(v.truoc), f(v.sau), v.giam == null ? "" : v.giam, v.n]),
      ["Mức hài lòng (1–5)", f(p.hlT), f(p.hlS), "", p.sv.filter((x) => x.hlT && x.hlS).length],
      [],
      ["ĐÁNH GIÁ CHUNG (khảo sát giáo viên)", "Giá trị", "Số phiếu"],
      ["Mức dễ dùng (1–5)", f(p.de), N],
      ["Mức hữu ích (1–5)", f(p.ich), N]
    ];
    const ws1 = X.utils.aoa_to_sheet(sum);
    ws1["!cols"] = [{ wch: 58 }, { wch: 18 }, { wch: 46 }, { wch: 10 }, { wch: 10 }];
    const rows2 = p.ses
      .slice()
      .sort((a, b) => a.startedAt - b.startedAt)
      .map((s) => [u.fmtDate(s.startedAt), nm(s.teacherUid, s.teacherName), s.className || "", s.subject || "", s.title || s.label || "", s.joined || 0, s.participation, s.correctRate, s.hs ? s.hs.n : "", s.hs ? s.hs.thich : "", s.hs ? s.hs.hieuBai : "", s.prepMinutes || "", s.feedback ? s.feedback.ease : "", s.feedback ? s.feedback.engage : "", an ? "" : (s.feedback && s.feedback.note) || ""]);
    const ws2 = X.utils.aoa_to_sheet([["Ngày", "Giáo viên", "Lớp", "Môn", "Bài / tiết", "HS tham gia", "Tham gia (%)", "Đúng (%)", "HS góp ý", "HS thích (%)", "HS hiểu bài (%)", "Phút soạn", "GV: dễ dùng", "GV: HS hứng thú", "Ghi chú"]].concat(rows2));
    ws2["!cols"] = [10, 24, 8, 14, 40, 10, 11, 9, 9, 11, 13, 9, 10, 13, 40].map((w) => ({ wch: w }));
    const KHU = { nhip: "Học theo nhịp độ", tinh: "Tinh thông", san: "Sân chơi", thi: "Phòng Thi" };
    const rowsA = p.arDs
      .slice()
      .sort((a, b) => a.at - b.at)
      .map((x) => [u.fmtDate(x.at), nm(teacher.uid, teacher.name), x.cls || "", x.title || "", x.mode === "thi" ? KHU.thi : KHU[x.khu] || KHU.nhip, x.kind === "home" ? "Giao về nhà" : "Trên lớp", x.n || "", x.hs || 0, x.ac == null ? "" : x.ac])
      .concat(p.sv.filter((x) => x.uid !== teacher.uid && x.ar && x.ar.n).map((x) => ["Gộp đến " + u.fmtDate(x.at), nm(x.uid, x.name), u.vals(x.ar.lop).join(", "), `${x.ar.n} phiên`, "", "", "", x.ar.hs || 0, x.ar.ac == null ? "" : x.ar.ac]));
    const wsA = X.utils.aoa_to_sheet([["Ngày", "Giáo viên", "Lớp", "Bộ câu hỏi", "Cách chơi", "Nơi làm", "Số câu", "Học sinh", "Đúng (%)"]].concat(rowsA));
    wsA["!cols"] = [16, 24, 12, 40, 18, 14, 8, 10, 10].map((w) => ({ wch: w }));
    const wsB = X.utils.aoa_to_sheet([["Tài khoản", "Số tuần đã làm", "Các tuần"]].concat(p.bao.map((x) => [nm(x.uid), x.tuan.length, [...new Set(x.tuan.map((k) => Number(k.match(/\d+/)[0])))].sort((a, b) => a - b).join(", ")])));
    wsB["!cols"] = [24, 16, 60].map((w) => ({ wch: w }));
    const rows3 = p.sv.map((x) => [nm(x.uid, x.name), ...VIEC.flatMap(([a, b]) => [x[a] || "", x[b] || ""]), x.hlT || "", x.hlS || "", x.de || "", x.ich || "", u.vals(x.dung).join(", "), an && !x.trich ? (x.gopy ? "(có nhận xét, chưa đồng ý trích)" : "") : x.gopy || "", x.trich ? `Đồng ý trích${x.name ? ", " + x.name : ""}` : "", u.fmtDate(x.at)]);
    const ws3 = X.utils.aoa_to_sheet([["Giáo viên", ...VIEC.flatMap(([, , ten]) => [`${ten}: trước (phút)`, `${ten}: sau (phút)`]), "Hài lòng trước", "Hài lòng sau", "Dễ dùng (1–5)", "Hữu ích (1–5)", "Phần đã dùng", "Nhận xét", "Trích trong hồ sơ", "Ngày gửi"]].concat(rows3));
    ws3["!cols"] = [24, 14, 14, 14, 14, 14, 14, 14, 14, 10, 10, 10, 10, 46, 50, 24, 12].map((w) => ({ wch: w }));
    const wb = X.utils.book_new();
    X.utils.book_append_sheet(wb, ws1, "Tổng hợp");
    X.utils.book_append_sheet(wb, ws2, "Từng tiết học");
    X.utils.book_append_sheet(wb, wsA, "Phiên 360° Arena");
    X.utils.book_append_sheet(wb, wsB, "Báo giảng");
    X.utils.book_append_sheet(wb, ws3, "Khảo sát GV");
    const out = X.write(wb, { bookType: "xlsx", type: "array" });
    const dd = (t) => u.isoDay(t).split("-").reverse().join("");
    u.downloadBlob(`BaoCao_SuDung_Lesson360_${dd(from)}-${dd(to)}.xlsx`, new Blob([out], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" }));
    u.toast("Đã tải báo cáo sử dụng.", "ok");
  }

  (async function init() {
    teacher = await L360.Auth.requireTeacher(app, { title: "Đăng nhập để xem tiến độ" });
    const ys = await P.years().catch(() => []);
    if (ys.length && !ys.includes(st.nam)) st.nam = ys[0];
    draw();
  })();
})();
