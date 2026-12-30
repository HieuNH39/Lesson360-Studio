/* Bảng điều khiển giáo viên: mở phòng, điều khiển từng bước, theo dõi lớp, xuất minh chứng, kết thúc tiết. */
(function () {
  const L360 = window.L360;
  const u = L360.u;
  const ui = L360.ui;
  const S = L360.store;
  const Room = L360.Room;
  const Pack = L360.Pack;
  const app = u.$("#app");
  let teacher = null;
  let host = null;

  const recent = {
    list() {
      try {
        return JSON.parse(localStorage.getItem("l360:hostRooms") || "[]");
      } catch (e) {
        return [];
      }
    },
    add(r) {
      const l = recent.list().filter((x) => x.room !== r.room);
      l.unshift(r);
      localStorage.setItem("l360:hostRooms", JSON.stringify(l.slice(0, 12)));
    },
    drop(room) {
      localStorage.setItem("l360:hostRooms", JSON.stringify(recent.list().filter((x) => x.room !== room)));
    }
  };
  const forced = /che-do=dien-tap/.test(location.search);
  const studentUrl = (room) => location.href.replace(/giaovien\.html.*$/, "") + `hocsinh.html?phong=${encodeURIComponent(room)}${forced ? "&che-do=dien-tap" : ""}`;
  const screenUrl = (room) => `manchieu.html?phong=${encodeURIComponent(room)}${forced ? "&che-do=dien-tap" : ""}`;

  /* ---------------- Màn hình mở phòng ---------------- */
  async function setupView() {
    if (host) {
      host.destroy();
      host = null;
    }
    const want = u.qs("pack");
    let packs = L360.Local.all();
    const libId = u.qs("lib");
    let libPick = "";
    if (libId && L360.Lib) {
      const lp = await L360.Lib.getPack(libId).catch(() => null);
      if (lp && !packs.find((p) => p.id === lp.id)) packs.unshift(Object.assign(lp, { _school: lp.meta && lp.meta.authorName ? "GV " + lp.meta.authorName : "Thư viện trường" }));
      if (lp) libPick = lp.id;
    }
    // Vào trang chưa chọn sẵn bài nào; chỉ chọn sẵn khi mở từ Studio (?pack=) hoặc Thư viện (?lib=).
    let sel = (packs.find((p) => p.id === want) || packs.find((p) => p.id === libPick) || {}).id || "";
    const rooms = recent.list();
    const PP = L360.Ppct;
    const C = L360.Curr;
    const nam = await PP.activeYear().catch(() => PP.yearNow());
    const ppIndex = await PP.list(nam).catch(() => []);
    // Danh sách lớp của năm học (quản trị viên tải lên): chọn lớp là có sẵn sĩ số, mã và tên học sinh.
    const lops = L360.Lop ? await L360.Lop.list(nam).catch(() => []) : [];
    const lastLop = localStorage.getItem("l360:lastLop") || "";
    const lopLink = `lophoc.html${L360.isLocal && /che-do=dien-tap/.test(location.search) ? "?che-do=dien-tap&dev=1" : ""}`;
    const manualFields = `<label class="field">Lớp<input id="cls" type="text" placeholder="VD: 10A2" value="${u.esc(localStorage.getItem("l360:lastClass") || (L360.isLocal ? "10A" : ""))}"></label>
        <label class="field" style="margin-top:10px">Sĩ số<input id="size" type="number" min="1" max="${L360.cfg.maxClassSize}" value="${localStorage.getItem("l360:lastSize") || L360.cfg.defaultClassSize}"></label>`;
    // Ô Lớp/Sĩ số đặt sẵn một lần (giữ chữ đã nhập); phần chọn lớp theo khối vẽ lại khi đổi môn – khối.
    const lopPicker = `<div id="lopSelBox"></div><div id="clsInfo" class="cls-info" hidden></div><div id="manual" hidden>${manualFields}</div><p id="lopNote" class="tiny muted" style="margin:6px 0 0" hidden></p>`;
    app.innerHTML =
      L360.shell.topbar(`${L360.shell.modeBadge()}${L360.shell.userMenu(teacher)}`, { sub: "Dạy học trực tiếp", nav: "day" }) +
      `<main class="wrap" style="max-width:1400px"><h1>Mở tiết học</h1><div class="grid host-setup" style="grid-template-columns:minmax(0,2.1fr) minmax(300px,.9fr);gap:20px;align-items:start">
      <section class="card"><div class="row"><h2 class="grow">1. Chọn tiết học</h2><input id="q" type="search" placeholder="Tìm bài…" style="max-width:220px;min-height:38px"></div>
        <p class="small muted" style="margin:0">Chọn <b>Môn → Bài → Tiết</b> theo Phụ lục 1 của tổ. Gồm bài của tôi, bài mẫu và bài chọn từ <a href="thuvien.html">Thư viện trường</a>.</p>
        <div id="sug"></div><div id="plist"></div></section>
      <section class="card"><h2>2. Thông tin lớp</h2>
        ${lopPicker}
        <div style="margin-top:10px"><label class="field">Số nhóm<select id="gc">${[2, 3, 4, 5, 6].map((n) => `<option ${n === (Number(localStorage.getItem("l360:lastGroups")) || L360.cfg.defaultGroupCount) ? "selected" : ""}>${n}</option>`).join("")}</select></label></div>
        <label class="field" style="margin-top:10px">Mã phòng<span class="hint">Học sinh nhập mã này hoặc quét QR. Để trống để tạo ngẫu nhiên.</span><input id="rc" type="text" maxlength="12" style="text-transform:uppercase;letter-spacing:.08em;font-weight:700" placeholder="Tự động"></label>
        <label class="row small" style="margin-top:10px"><input type="checkbox" id="lock" ${(localStorage.getItem("l360:lock") || (L360.isLocal ? "0" : "1")) === "0" ? "" : "checked"}> Chế độ tự học: máy học sinh mở toàn màn hình, chặn sao chép – dán, báo khi rời bài</label>
        <label class="row small" style="margin-top:6px" title="Mặc định máy học sinh hỏi máy chủ 1–3 giây một lần, không giữ kết nối, nên nhiều lớp học cùng lúc được."><input type="checkbox" id="liveCk" ${localStorage.getItem("l360:live") === "1" ? "checked" : ""}> Kết nối tức thời (dùng khi trình diễn; cả trường chỉ được khoảng 90 máy như vậy cùng lúc)</label>
        <label class="row small" style="margin-top:6px"><input type="checkbox" id="wipe"> Xoá dữ liệu cũ nếu mã phòng đã dùng (chỉ với phòng của tôi)</label>
        <button class="btn primary lg block" style="margin-top:16px" id="open">Mở phòng</button>
        <p class="small muted" style="margin-top:10px">Mẹo: mở trước giờ 10–15 phút, bật màn chiếu ở chế độ mở rộng màn hình.</p></section></div>
      <div id="donP"></div>
      ${
        rooms.length
          ? `<section class="card" style="margin-top:20px"><h2>Phòng gần đây</h2><table class="t"><tr><th>Mã</th><th>Bài học</th><th>Lớp</th><th>Mở lúc</th><th></th></tr>${rooms
              .map(
                (r) =>
                  `<tr><td><b>${u.esc(r.room)}</b></td><td>${u.esc(r.title)}</td><td>${u.esc(r.className || "")}</td><td>${u.fmtDateTime(r.at)}</td><td class="right"><button class="btn sm" data-resume="${u.esc(
                    r.room
                  )}">Tiếp tục</button> <button class="btn sm ghost" data-drop="${u.esc(r.room)}">Ẩn</button></td></tr>`
              )
              .join("")}</table></section>`
          : ""
      }

      </main>` +
      L360.shell.footer();
    /* ---- Môn → Bài → Tiết ---- */
    const SHORT = { "ngu-van": "Ngữ văn", "lich-su": "Lịch sử", "dia-li": "Địa lí", gdcd: "GDCD", gdktpl: "GD KT&PL", gddp: "GD địa phương", khtn: "KHTN", hdtn: "HĐTN, HN", gdqp: "GDQP&AN", gdtc: "GDTC" };
    const gKey = (mon, lop, cd) => `${mon}|${Number(lop)}|${cd ? 1 : 0}`;
    const packCd = (p) => {
      if (p.ppct && p.ppct.doc) return /^cd-/.test(p.ppct.doc);
      const l = p.bai && p.bai.key && !/^ppct:/.test(p.bai.key) ? C.lesson(p.bai.key) : null;
      return !!(l && C.books[l.bookId] && C.books[l.bookId].cd);
    };
    const groups = {};
    const addG = (mon, lop, cd) => (groups[gKey(mon, lop, cd)] = groups[gKey(mon, lop, cd)] || { k: gKey(mon, lop, cd), mon, lop: Number(lop), cd: !!cd, packs: [] });
    packs.forEach((p) => p.subjectId && p.grade && addG(p.subjectId, p.grade, packCd(p)).packs.push(p));
    ppIndex.forEach((x) => addG(x.mon, x.lop, x.cd));
    const gList = Object.values(groups).sort((a, b) => a.lop - b.lop || a.mon.localeCompare(b.mon) || a.cd - b.cd);
    const gName = (g) => `${g.cd ? "CĐ " : ""}${SHORT[g.mon] || C.subjectName(g.mon, g.lop)} ${g.lop}`;
    // m = môn đang mở, g = môn – khối đã tích, b = bài, t = tiết. Vào trang chưa chọn gì: Môn → Khối → Bài → Tiết.
    const pick = { m: "", g: "", b: "", t: 0 };
    if (sel) {
      const g0 = gList.find((x) => x.packs.some((p) => p.id === sel));
      if (g0) Object.assign(pick, { m: g0.mon, g: g0.k });
    }
    const saveP = () => {};
    // Môn của tổ: môn mình dạy lên trước, sau đó theo thứ tự cố định.
    const ORDER = ["lich-su", "dia-li", "ngu-van", "gdcd", "gdktpl", "toan", "khtn", "vat-li", "hoa-hoc", "sinh-hoc", "tin-hoc", "cong-nghe", "tieng-anh", "gdqp", "gdtc", "am-nhac", "mi-thuat", "hdtn", "gddp"];
    const mons = {};
    gList.forEach((x) => (mons[x.mon] = mons[x.mon] || []).push(x));
    const mine = (m) => ((teacher.subjects || []).includes(m) ? 1 : 0);
    const oi = (m) => (ORDER.indexOf(m) < 0 ? 99 : ORDER.indexOf(m));
    const monList = Object.keys(mons).sort((a, b) => mine(b) - mine(a) || oi(a) - oi(b) || a.localeCompare(b));
    const monName = (m) => SHORT[m] || C.subjectName(m, mons[m][0].lop);
    const kName = (g) => `${g.cd ? "Chuyên đề " : ""}${monName(g.mon)} ${g.lop}`;
    const docs = {};
    const docFor = async (g) => {
      if (!(g.k in docs)) docs[g.k] = ppIndex.some((x) => x.id === PP.docId(g.mon, g.lop, g.cd)) ? await PP.get(PP.docId(g.mon, g.lop, g.cd), nam).catch(() => null) : null;
      return docs[g.k];
    };
    const ofBai = (g, doc, b) => g.packs.filter((p) => (p.ppct && p.ppct.doc === doc.id && p.ppct.bai === b.id) || (p.bai && p.bai.key && (p.bai.key === PP.baiKey(doc, b) || (b.key && p.bai.key === b.key))));
    function baiItems(g, doc) {
      const items = [];
      const used = new Set();
      if (doc) {
        const kt = [...(doc.kt || [])];
        let lastT = 0;
        doc.bai.forEach((b) => {
          const t0 = PP.tuanOf(b) || lastT;
          while (kt.length && kt[0].tuan && t0 && kt[0].tuan < t0) items.push({ kt: kt.shift() });
          const ps = ofBai(g, doc, b);
          ps.forEach((p) => used.add(p.id));
          items.push({ id: "pp:" + b.id, b, ten: b.ten, chuong: b.chuong || "", packs: ps });
          b.tiet.forEach((t) => (lastT = t.tuan || lastT));
        });
        kt.forEach((k) => items.push({ kt: k }));
      }
      const by = {};
      g.packs.filter((p) => !used.has(p.id)).forEach((p) => {
        const k = (p.bai && p.bai.key) || "t:" + p.title;
        (by[k] = by[k] || []).push(p);
      });
      Object.keys(by).forEach((k) => {
        const l = !/^(ppct|t):/.test(k) ? C.lesson(k) : null;
        const ps = by[k];
        items.push({ id: "x:" + k, ten: l ? l.label : (ps[0].bai && ps[0].bai.ten) || ps[0].title, chuong: doc ? "Bài chưa gắn với Phụ lục 1" : (l && l.chuong) || "", packs: ps });
      });
      return items;
    }
    const tag = (p) => (p._sample ? `<span class="pill">Bài mẫu</span>` : p._school ? `<span class="pill accent">${u.esc(p._school)}</span>` : `<span class="pill ok">Của tôi</span>`);
    const optHtml = (p) => {
      const sm = Pack.summary(p);
      return `<label class="opt ${p.id === sel ? "sel" : ""}" style="cursor:pointer"><input type="radio" name="pk" value="${u.esc(p.id)}" ${p.id === sel ? "checked" : ""} style="margin-top:4px">
        <span class="grow" style="min-width:0"><b class="clamp2">${u.esc(p.title)}</b><span class="small">${sm.steps} hoạt động · ${sm.minutes} phút</span> ${tag(p)}</span></label>`;
    };
    const studioLink = (key, thu) => `studio.html?bai=${encodeURIComponent(key)}&tiet=${thu}${forced ? "&che-do=dien-tap" : ""}`;
    async function drawCols() {
      if (!gList.length) {
        u.$("#plist").innerHTML = `<p class="muted" style="margin-top:12px">Chưa có bài học. <a href="studio.html${forced ? "?che-do=dien-tap" : ""}">Soạn bài mới với trợ lý AI</a>.</p>`;
        drawLop();
        return;
      }
      const g = groups[pick.g] || null;
      const doc = g ? await docFor(g) : null;
      const items = g ? baiItems(g, doc) : [];
      // Bài: chỉ hiện khi đã tích môn – khối; tiết: chỉ hiện khi đã chọn bài (mở từ Studio/Thư viện thì chọn sẵn bài chứa tiết đó).
      let it = items.find((x) => x.id === pick.b) || (sel && !pick.b ? items.find((x) => x.packs && x.packs.some((p) => p.id === sel)) : null) || null;
      pick.b = it ? it.id : "";
      let ch = null;
      const col2 = items
        .map((x) => {
          if (x.kt) return `<div class="mc-i kt">${L360.icon("check")} ${u.esc(x.kt.ten)}${x.kt.tuan ? ` · tuần ${x.kt.tuan}` : ""}</div>`;
          const head = x.chuong !== ch ? `<div class="mc-g">${u.esc(x.chuong || "")}</div>` : "";
          ch = x.chuong;
          const n = x.b ? x.b.tiet.length : 0;
          const have = x.b ? new Set(x.packs.map((p) => Number(p.tiet && p.tiet.so) || 1)).size : x.packs.length;
          return `${head}<button class="mc-i ${x.id === pick.b ? "on" : ""}" data-bi="${u.esc(x.id)}">${u.esc(x.ten)}<small>${x.b ? `${PP.tietText(x.b)} · ` : ""}${x.b ? (have ? `có bài ${have}/${n} tiết` : "chưa có bài") : `${x.packs.length} bài soạn`}</small></button>`;
        })
        .join("");
      let col3 = "";
      if (it && it.b) {
        const b = it.b;
        col3 = b.tiet
          .map((t, i) => {
            const ps = it.packs.filter((p) => (Number(p.tiet && p.tiet.so) || 1) === i + 1);
            return `<div class="mc-t ${pick.t === i + 1 ? "on" : ""}"><b>Tiết ${i + 1}/${b.tiet.length}</b> <span class="small muted">· tiết ${t.so} theo PPCT${t.tuan ? ` · tuần ${t.tuan}` : ""}</span>
              ${t.noiDung || t.ten ? `<div class="tiny muted clamp2" style="margin-top:2px">${u.esc(t.ten || t.noiDung)}</div>` : ""}
              ${ps.length ? ps.map(optHtml).join("") : `<a class="btn sm" style="margin-top:6px" href="${studioLink(PP.baiKey(doc, b), i + 1)}">${L360.icon("plus")} Soạn tiết này</a>`}</div>`;
          })
          .join("");
      } else if (it) col3 = `<div class="mc-t">${it.packs.map(optHtml).join("")}</div>`;
      const col1 = monList
        .map((m) => {
          const open = pick.m === m;
          const gs = mons[m];
          const nb = gs.reduce((a, x) => a + x.packs.length, 0);
          const cur = g && g.mon === m;
          return `<button class="mc-s ${open ? "open" : ""} ${cur ? "cur" : ""}" data-mon="${u.esc(m)}" aria-expanded="${open}"><span class="grow">${u.esc(monName(m))}<small>${gs.length} khối lớp${nb ? ` · ${nb} bài soạn` : ""}${cur && !open ? ` · đang chọn ${u.esc(kName(g).replace(monName(m) + " ", ""))}` : ""}</small></span>${L360.icon("chev", "mc-chev")}</button>${
            open
              ? `<div class="mc-ks" role="radiogroup" aria-label="Khối lớp môn ${u.esc(monName(m))}">${gs
                  .map(
                    (x) =>
                      `<button class="mc-k ${g && x.k === g.k ? "on" : ""}" role="radio" aria-checked="${!!(g && x.k === g.k)}" data-gk="${u.esc(x.k)}"><span class="mc-ck">${L360.icon("check")}</span><span class="grow">${u.esc(kName(x))}<small>${
                        x.packs.length ? x.packs.length + " bài soạn" : "chưa có bài"
                      }${docs[x.k] || ppIndex.some((y) => y.id === PP.docId(x.mon, x.lop, x.cd)) ? " · có Phụ lục 1" : ""}</small></span></button>`
                  )
                  .join("")}</div>`
              : ""
          }`;
        })
        .join("");
      const empty = (t) => `<p class="small muted mc-empty">${t}</p>`;
      u.$("#plist").innerHTML = `<div class="mc"><div class="mc-col"><div class="mc-h">MÔN HỌC</div>${col1}</div>
        <div class="mc-col"><div class="mc-h">BÀI HỌC${g ? ` · ${u.esc(kName(g))}` : ""}${doc ? ` · PHỤ LỤC 1 (${u.esc(PP.yearLabel(doc.nam))})` : ""}</div>${
          g ? col2 || empty("Môn – khối này chưa có bài.") : empty("Bấm vào một môn, rồi tích khối lớp cần dạy để hiện danh sách bài.")
        }</div>
        <div class="mc-col"><div class="mc-h">TIẾT${it && it.b ? " · " + u.esc(it.b.ten.slice(0, 40)) : ""}</div>${col3 || empty(g ? "Chọn một bài để hiện các tiết." : "Chọn môn – khối và bài trước.")}</div></div>`;
      u.$$("[data-mon]", u.$("#plist")).forEach((el) => (el.onclick = () => ((pick.m = pick.m === el.dataset.mon ? "" : el.dataset.mon), drawCols())));
      u.$$("[data-gk]", u.$("#plist")).forEach(
        (el) =>
          (el.onclick = () => {
            if (pick.g === el.dataset.gk) return;
            pick.g = el.dataset.gk;
            pick.b = "";
            pick.t = 0;
            const sp = packs.find((p) => p.id === sel);
            if (sp && !groups[pick.g].packs.includes(sp)) sel = "";
            drawCols();
          })
      );
      u.$$("[data-bi]", u.$("#plist")).forEach((el) => (el.onclick = () => ((pick.b = el.dataset.bi), (pick.t = 0), drawCols())));
      bindRadios(drawCols);
      u.$$(".mc-col .mc-i.on, .mc-col .opt.sel, .mc-col .mc-k.on").forEach((el) => {
        const c = el.closest(".mc-col");
        if (c && (el.offsetTop < c.scrollTop || el.offsetTop > c.scrollTop + c.clientHeight - 60)) c.scrollTop = el.offsetTop - 60;
      });
      drawLop();
    }
    function bindRadios(redraw) {
      u.$$("input[name=pk]").forEach(
        (r) =>
          (r.onchange = () => {
            sel = r.value;
            redraw();
          })
      );
    }
    const drawList = () => {
      const q = u.slug(u.$("#q").value);
      if (!q) return drawCols();
      u.$("#plist").innerHTML =
        `<div class="col" style="gap:8px;max-height:60vh;overflow:auto;margin-top:8px">${
          packs
            .filter((p) => u.slug(`${p.title} ${p.subject} ${p.grade} ${(p.bai && p.bai.ten) || ""}`).includes(q))
            .map((p) => optHtml(p).replace('<span class="small">', `<span class="small muted ellipsis" style="display:block">${u.esc([p.subject, p.grade && "lớp " + p.grade, Pack.label(p)].filter(Boolean).join(" · "))}</span><span class="small">`))
            .join("") || `<p class="muted">Không tìm thấy bài phù hợp.</p>`
        }</div>`;
      bindRadios(drawList);
      drawLop();
    };
    // Khối đang dạy: theo môn – khối đã tích; khi tìm bài trực tiếp thì theo lớp của bài đã chọn.
    const khoiNow = () => {
      const g = groups[pick.g];
      if (g) return g.lop;
      const sp = packs.find((p) => p.id === sel);
      return sp ? Number(sp.grade) || 0 : 0;
    };
    // Lớp đang chọn: từ danh sách của khối (lop) hoặc nhập tay.
    const curLop = () => {
      const ls = u.$("#lopSel");
      const v = ls && !ls.disabled ? ls.value : "";
      return v && v !== "__tay" ? lops.find((c) => c.id === v) || null : null;
    };
    const manualOn = () => !u.$("#manual").hidden;
    const curClassName = () => {
      const l = curLop();
      if (l) return l.ten;
      return manualOn() ? (u.$("#cls").value || "").trim() : "";
    };
    const showLop = () => {
      const ls = u.$("#lopSel");
      u.$("#manual").hidden = !(!lops.length || (ls && !ls.disabled && ls.value === "__tay"));
      const l = curLop();
      const info = u.$("#clsInfo");
      info.hidden = !l;
      if (l) {
        const sn = L360.Lop.shortNames(l.hs);
        info.innerHTML = `<label class="field">Sĩ số<span class="hint">Tự động theo danh sách lớp ${u.esc(l.ten)}</span><input id="sizeAuto" type="number" value="${l.hs.length}" readonly></label>
          <div class="tiny muted" style="margin-top:6px">Mã S01–${L360.Lop.code(l.hs.length - 1)} · học sinh vào lớp bằng tên: ${u.esc(sn.slice(0, 5).map((n, i) => L360.Lop.code(i) + " " + n).join(", "))}${
          l.hs.length > 5 ? "…" : ""
        }. Em nào chưa vào khi bắt đầu tiết sẽ được ghi vắng.</div>`;
      }
    };
    // Ô chọn lớp chỉ gồm các lớp của khối đang dạy (danh sách do quản trị viên tải lên).
    let lopK = -1;
    function drawLop() {
      const box = u.$("#lopSelBox");
      if (!box) return;
      const k = khoiNow();
      if (k === lopK) return showLop();
      const old = u.$("#lopSel");
      const prev = old && !old.disabled ? old.value : lastLop;
      lopK = k;
      const note = u.$("#lopNote");
      const yl = u.esc(PP.yearLabel(nam));
      note.hidden = true;
      if (!lops.length) {
        box.innerHTML = "";
        note.hidden = false;
        note.innerHTML = teacher.isAdmin
          ? `Chưa có danh sách lớp năm học ${yl}. <a href="${lopLink}">Tải danh sách lớp lên</a> để giáo viên chỉ cần chọn lớp.`
          : `Quản trị viên chưa tải danh sách lớp năm học ${yl} – tạm nhập lớp và sĩ số.`;
        return showLop();
      }
      if (!k) {
        box.innerHTML = `<label class="field">Lớp<select id="lopSel" disabled><option value="">— Chọn môn – khối ở bước 1 —</option></select></label>`;
        note.hidden = false;
        note.textContent = "Tích môn – khối lớp ở bước 1: ô này sẽ hiện các lớp của khối đó, sĩ số tự điền theo danh sách.";
        return showLop();
      }
      const inK = lops.filter((c) => Number(c.khoi) === k);
      const keep = inK.some((c) => c.id === prev) ? prev : !inK.length || prev === "__tay" ? "__tay" : "";
      box.innerHTML = `<label class="field">Lớp<span class="hint">Các lớp khối ${k} · năm học ${yl}</span><select id="lopSel"><option value="">${inK.length ? "— Chọn lớp —" : `Khối ${k} chưa có danh sách lớp`}</option>${inK
        .map((c) => `<option value="${u.esc(c.id)}" ${c.id === keep ? "selected" : ""}>${u.esc(c.ten)} · ${c.hs.length} học sinh</option>`)
        .join("")}<option value="__tay" ${keep === "__tay" ? "selected" : ""}>Lớp chưa có danh sách – nhập tay</option></select></label>`;
      if (!inK.length) {
        note.hidden = false;
        note.innerHTML = `Khối ${k} chưa có danh sách lớp năm học ${yl} – tạm nhập lớp và sĩ số.${teacher.isAdmin ? ` <a href="${lopLink}">Tải danh sách lên</a>` : ""}`;
      }
      u.$("#lopSel").addEventListener("change", () => (showLop(), suggest()));
      showLop();
      suggest();
    }
    // Gợi ý tiết dạy tiếp theo của lớp (theo tiết gần nhất đã dạy lớp đó).
    async function suggest() {
      const box = u.$("#sug");
      if (!box) return;
      const cls = curClassName().toUpperCase();
      box.innerHTML = "";
      if (!cls) return;
      const last = recent.list().find((r) => (r.className || "").toUpperCase() === cls && r.ppct);
      if (!last) return;
      const g = Object.values(groups).find((x) => x.k === gKey(last.mon, last.lop, /^cd-/.test(last.ppct.doc)));
      if (!g) return;
      const doc = await docFor(g);
      if (!doc) return;
      const bi = doc.bai.findIndex((b) => b.id === last.ppct.bai);
      if (bi < 0) return;
      let b = doc.bai[bi];
      let thu = (last.thu || 1) + 1;
      if (thu > b.tiet.length) {
        b = doc.bai[bi + 1];
        thu = 1;
      }
      if (!b) return;
      const t = b.tiet[thu - 1];
      box.innerHTML = `<button class="mc-sug" id="sugGo">${L360.icon("play")}<span>Gợi ý cho <b>${u.esc(cls)}</b> (tiết trước: ${u.esc(last.title.slice(0, 40))}): <b>${u.esc(b.ten.slice(0, 60))} · Tiết ${thu}/${b.tiet.length}</b> – tiết ${t.so} theo PPCT${t.tuan ? `, tuần ${t.tuan}` : ""}</span></button>`;
      u.$("#sugGo").onclick = () => {
        pick.g = g.k;
        pick.b = "pp:" + b.id;
        pick.t = thu;
        const p = ofBai(g, doc, b).find((x) => (Number(x.tiet && x.tiet.so) || 1) === thu);
        if (p) sel = p.id;
        u.$("#q").value = "";
        drawCols();
      };
    }
    drawCols();
    u.$("#q").oninput = drawList;
    u.$("#cls").addEventListener("input", u.debounce(suggest, 300));
    suggest();
    L360.shell.bindUserMenu(teacher);
    u.$$("[data-drop]").forEach((b) => (b.onclick = () => (recent.drop(b.dataset.drop), setupView())));
    u.$$("[data-resume]").forEach((b) => (b.onclick = () => resume(b.dataset.resume)));

    donPhongCu();
    u.$("#open").onclick = async () => {
      const pack = packs.find((p) => p.id === sel);
      if (!pack) return u.toast("Chọn tiết học: Môn → khối lớp → Bài → bấm vào bài soạn của tiết.", "bad");
      const v = Pack.validate(pack);
      if (v.errors.length) return u.toast("Bài học còn lỗi – mở trong Studio để sửa.", "bad");
      let room = (u.$("#rc").value || "").toUpperCase().replace(/[^A-Z0-9]/g, "") || u.roomCode();
      const lop = curLop();
      if (!lop && !manualOn()) return u.toast("Chọn lớp sẽ dạy.", "bad");
      const cls = lop ? lop.ten : (u.$("#cls").value || "").trim();
      if (!cls) return u.toast("Nhập tên lớp.", "bad");
      const size = lop ? lop.hs.length : Number(u.$("#size").value) || 30;
      const gc = Number(u.$("#gc").value) || 4;
      // Chỗ người soạn đánh dấu cần kiểm tra: nhắc thầy cô trước khi mở lớp (học sinh không bao giờ thấy dấu này)
      const ck = canKiemTra(pack);
      if (ck.length && !(await hoiKiem(ck, pack))) return;
      if (u.$("#lopSel") && !u.$("#lopSel").disabled) localStorage.setItem("l360:lastLop", u.$("#lopSel").value);
      if (!lop) localStorage.setItem("l360:lastClass", cls), localStorage.setItem("l360:lastSize", size);
      localStorage.setItem("l360:lastGroups", gc);
      try {
        const old = await S.get(`rooms/${room}/meta`).catch(() => null);
        if (old) {
          if (old.teacherUid !== teacher.uid) return u.toast("Mã phòng này đang thuộc giáo viên khác. Chọn mã khác.", "bad");
          if (!u.$("#wipe").checked) {
            if (await u.confirm(`Phòng **${room}** đã có dữ liệu (${old.title}). Tiếp tục phòng cũ?`, "Tiếp tục phòng cũ")) return resume(room);
            return;
          }
          await Room.wipe(room, teacher.uid);
        }
        const lockOn = !!(u.$("#lock") && u.$("#lock").checked);
        localStorage.setItem("l360:lock", lockOn ? "1" : "0");
        const liveOn = !!(u.$("#liveCk") && u.$("#liveCk").checked);
        localStorage.setItem("l360:live", liveOn ? "1" : "0");
        await Room.create({ pack, room, className: cls, classSize: size, groupCount: gc, teacher, lock: lockOn, live: liveOn, lop: lop ? { nam, id: lop.id, ten: lop.ten, hs: lop.hs } : null });
        recent.add({ room, title: pack.title, className: cls, at: Date.now(), packId: pack.id, mon: pack.subjectId, lop: Number(pack.grade), thu: Number(pack.tiet && pack.tiet.so) || 1, ppct: pack.ppct ? { doc: pack.ppct.doc, bai: pack.ppct.bai, so: pack.ppct.so } : null });
        history.replaceState(null, "", `?phong=${room}${L360.isLocal && /che-do=dien-tap/.test(location.search) ? "&che-do=dien-tap" : ""}`);
        liveView(room, pack);
      } catch (e) {
        console.error(e);
        u.toast("Không mở được phòng: " + (e.message || e), "bad", 5000);
      }
    };
  }

  const canKiemTra = (p) => (Pack.canKiemTra ? Pack.canKiemTra(p).map((x) => [x.o, x.nd].filter(Boolean).join(": ")) : Room.canKiem(p));
  function hoiKiem(ds, pack) {
    return new Promise((ok) => {
      let xong = false;
      const m = u.modal(`<h2>Còn ${ds.length} chỗ cần kiểm tra</h2><p class="muted">Người soạn đánh dấu những chỗ này để thầy cô xem lại trước khi dạy. Học sinh không thấy các dấu này.</p>
        <ul class="gv-ck">${ds.slice(0, 12).map((t) => `<li>${u.rich(t)}</li>`).join("")}${ds.length > 12 ? `<li>và ${ds.length - 12} chỗ nữa</li>` : ""}</ul>
        <div class="row" style="justify-content:flex-end;margin-top:16px"><a class="btn" href="studio.html?sua=${encodeURIComponent(pack.id)}">Mở để sửa</a><button class="btn primary" id="ckOk">Đã xem, mở phòng</button></div>`, { onClose: () => !xong && ok(false) });
      u.$("#ckOk", m.el).onclick = () => ((xong = true), m.close(), ok(true));
    });
  }
  /* Dọn phòng cũ: phòng học giữ tên và bài làm của học sinh trên máy chủ, nên xoá khi đã quá hạn thầy cô chọn.
     Bản tổng kết tiết học (minh chứng, bảng dữ liệu) vẫn giữ. */
  async function donPhongCu() {
    const box = u.$("#donP");
    if (!box || L360.isLocal) return;
    const KEY = "l360:donPhong";
    const han = () => Number(localStorage.getItem(KEY)) || 0; // 0: hỏi, không tự xoá
    const tat = await Room.phongCu(teacher.uid, 0).catch(() => []);
    if (han()) {
      const cu = tat.filter((x) => x.t < S.now() - han() * 864e5);
      if (cu.length) {
        const n = await Room.donPhong(teacher.uid, cu).catch(() => 0);
        cu.forEach((x) => recent.drop(x.room));
        if (n) u.toast(`Đã dọn ${n} phòng cũ hơn ${han()} ngày. Bản tổng kết tiết học vẫn giữ.`, "ok", 4500);
      }
    }
    const con = han() ? tat.filter((x) => x.t >= S.now() - han() * 864e5) : tat;
    const qua = con.filter((x) => x.t < S.now() - 30 * 864e5);
    if (!con.length) return;
    box.innerHTML = `<section class="card gv-don" style="margin-top:20px"><div class="row"><div class="grow"><b>Phòng học trên máy chủ: ${con.length}</b>
      <p class="small muted" style="margin:2px 0 0">Mỗi phòng giữ tên gọi và bài làm của học sinh. ${qua.length ? `<b>${qua.length} phòng đã quá 30 ngày.</b> ` : ""}Dọn phòng là xoá các dữ liệu đó; bản tổng kết tiết học vẫn giữ.</p></div>
      <label class="small">Tự dọn <select id="donH">${[[0, "Không tự dọn"], [7, "sau 7 ngày"], [30, "sau 30 ngày"], [90, "sau 90 ngày"], [180, "sau 180 ngày"]].map(([v, t]) => `<option value="${v}" ${han() === v ? "selected" : ""}>${t}</option>`).join("")}</select></label>
      <button class="btn sm" id="donN">Chọn phòng để dọn</button></div></section>`;
    u.$("#donH").onchange = (e) => {
      localStorage.setItem(KEY, e.target.value);
      donPhongCu();
    };
    u.$("#donN").onclick = () => {
      const m = u.modal(`<h2>Dọn phòng cũ</h2><p class="muted">Tích các phòng cần xoá dữ liệu.</p><div class="gv-dp">${con.map((x) => `<label><input type="checkbox" value="${u.esc(x.room)}" ${x.t < S.now() - 30 * 864e5 ? "checked" : ""}> <b>${u.esc(x.room)}</b> <span>${u.esc(x.ten)}</span> <small>${u.esc(x.lop)} · ${u.fmtDate(x.t)}</small></label>`).join("")}</div>
        <div class="row" style="justify-content:flex-end;margin-top:16px"><button class="btn" data-close>Huỷ</button><button class="btn primary" id="donOk">Xoá dữ liệu các phòng đã tích</button></div>`);
      u.$("#donOk", m.el).onclick = async (e) => {
        const ds = u.$$("input:checked", m.el).map((i) => con.find((x) => x.room === i.value));
        if (!ds.length) return u.toast("Chưa tích phòng nào.", "bad");
        e.target.disabled = true;
        e.target.textContent = "Đang xoá…";
        const n = await Room.donPhong(teacher.uid, ds).catch(() => 0);
        ds.forEach((x) => recent.drop(x.room));
        m.close();
        u.toast(`Đã dọn ${n} phòng.`, "ok");
        setupView();
      };
    };
  }

  async function resume(room) {
    const priv = await S.get(`priv/${room}`).catch(() => null);
    if (!priv || !priv.pack) {
      recent.drop(room);
      return u.toast("Không còn dữ liệu của phòng này.", "bad");
    }
    history.replaceState(null, "", `?phong=${room}${/che-do=dien-tap/.test(location.search) ? "&che-do=dien-tap" : ""}`);
    liveView(room, priv.pack);
  }

  /* ---------------- Điều khiển tiết học ---------------- */
  function liveView(room, pack) {
    host = new Room.Host(room, pack, () => draw());
    const pal = L360.Design.resolve(host.pack).palette;
    ["--accent", "--accent-2"].forEach((k, i) => document.documentElement.style.setProperty(k, i ? pal.accent2 : pal.accent));
    document.documentElement.style.setProperty("--accent-a12", L360.Design.rgba(pal.accent, 0.12));
    document.documentElement.style.setProperty("--accent-a25", L360.Design.rgba(pal.accent, 0.25));
    L360.NhanLop.gan(host.pack);
    app.innerHTML =
      L360.shell.topbar(
        `<span class="pill accent gv-phong" style="font-size:.95rem"><span>Phòng&nbsp;</span><b>${u.esc(room)}</b></span>${L360.shell.modeBadge()}
        <a class="btn sm primary" href="${screenUrl(room)}" target="l360screen" id="scr">${L360.icon("layers")} Mở màn chiếu</a>
        <button class="btn sm" id="menu">${L360.icon("chart")} Minh chứng & kết thúc ▾</button>`,
        { sub: [Pack.label(host.pack), host.pack.title].filter(Boolean).join(" · ") }
      ) +
      `<main class="host-grid gv">
        <nav class="card flat host-steps" id="steps"></nav>
        <section class="col gv-g" style="min-width:0"><div class="card" id="ctrl"></div><div class="card gv-loi" id="loi"></div><div class="card" id="livep"></div></section>
        <aside class="col gv-p" style="min-width:0"><div class="card gv-ke" id="ke"></div><div class="card" id="tinp"></div><div class="card" id="seats"></div></aside>
      </main>`;
    u.$("#menu").onclick = menu;
    /* Mọi nút bấm bắt ở khung cha: có bài mới nộp thì số liệu đổi nhưng nút không bị thay giữa lúc nhấn và nhả chuột */
    u.$("#steps").onclick = async (e) => {
      const b = e.target.closest("[data-go]");
      if (!b) return;
      if (!(await choChuyen("Chuyển bước?"))) return;
      host.goto(Number(b.dataset.go));
    };
    u.$("#ctrl").onclick = (e) => {
      const b = e.target.closest("[data-b],[data-sm],[data-v]");
      if (!b || b.disabled) return;
      if (b.dataset.b != null) {
        const n = nutNow[Number(b.dataset.b)];
        return n && chay(b, n.fn);
      }
      if (b.dataset.sm) return chay(b, () => host.setScreen(b.dataset.sm));
      const f = VIEC[b.dataset.v];
      if (f) chay(b, f);
    };
    u.$("#loi").onclick = (e) => {
      const b = e.target.closest("[data-co]");
      if (!b) return;
      coChu = Math.max(14, Math.min(34, coChu + Number(b.dataset.co)));
      localStorage.setItem("l360:coLoi", coChu);
      u.$("#loi").style.setProperty("--co", coChu + "px");
    };
    u.$("#loi").style.setProperty("--co", coChu + "px");
    u.$("#ke").onclick = (e) => {
      const b = e.target.closest("[data-toi]");
      if (b) host.setPage(Number(b.dataset.toi));
    };
    taoGuong(room);
    u.$("#seats").onclick = (e) => {
      const b = e.target.closest("[data-seat]");
      if (b) seatModal(b.dataset.seat);
    };
    document.removeEventListener("keydown", phim);
    document.addEventListener("keydown", phim);
  }
  /* ---------- Hai khung thu nhỏ đúng tỉ lệ 16:9: đang chiếu gì, sắp chiếu gì ----------
     Mỗi khung chạy đúng trang màn chiếu ở chế độ "gương", dữ liệu do trang này đưa sang nên không tốn thêm kết nối. */
  const hep = () => matchMedia("(max-width:760px)").matches;
  let kinh = null; // {nay: {w, san}, ke: {w, san, k}}
  function taoGuong(room) {
    kinh = null;
    const box = u.$("#ke");
    if (hep()) return void (box.innerHTML = `<div class="gv-sau" id="keT"></div>`);
    const src = `manchieu.html?xem=guong&phong=${encodeURIComponent(room)}${/che-do=dien-tap/.test(location.search) ? "&che-do=dien-tap" : ""}`;
    box.innerHTML = `<div class="gv-k1"><h3>Đang chiếu <small id="keN"></small></h3><div class="gv-16"><iframe src="${src}" title="Màn chiếu đang hiện" tabindex="-1"></iframe></div></div>
      <div class="gv-k2"><h3>Kế tiếp <small id="keS"></small><button class="btn sm ghost" id="keB" data-toi="0" hidden>Sang luôn</button></h3><div class="gv-16"><iframe src="${src}" title="Trang kế tiếp" tabindex="-1"></iframe></div></div>`;
    const f = u.$$("iframe", box);
    kinh = { nay: { f: f[0] }, ke: { f: f[1] } };
  }
  window.addEventListener("message", (e) => {
    const m = e.data || {};
    if (e.origin !== location.origin || !kinh || !host) return;
    const k = [kinh.nay, kinh.ke].find((x) => x.f.contentWindow === e.source);
    if (!k) return;
    if (m.type === "l360-guong-san-sang") (k.san = true), (k.sig = ""), guiGuong();
    if (m.type === "l360-guong-bam" && k === kinh.nay) host.patchState({ zoom: m.anh >= 0 ? m.anh : null });
  });
  // Trạng thái của lượt kế tiếp: trang sau, câu sau hoặc bước sau
  function luotKe() {
    const st = host.state, S0 = host.pack.steps, step = host.step;
    const goc = { round: 1, q: 0, page: 0, hien: 999, phase: "observe", screen: "content" };
    if (step && step.type === "slide" && (st.page || 0) < (step.pages || []).length - 1) return Object.assign(goc, { step: st.step, page: (st.page || 0) + 1 });
    if (step && ["quiz", "video"].includes(step.type) && (st.q || 0) < (step.questions || []).length - 1 && st.phase !== "observe") return Object.assign(goc, { step: st.step, q: (st.q || 0) + 1, phase: "open" });
    return Object.assign(goc, { step: st.step + 1 });
  }
  const guiGuong = u.debounce(() => {
    if (!kinh || !host || !host.meta) return;
    const d = host.data;
    const dua = (k, data, sig) => {
      if (!k.san || k.sig === sig) return;
      k.sig = sig;
      const m = { type: "l360-guong", data };
      if (!k.goi) m.goi = k.goi = Room.boGV(host.pack);
      k.f.contentWindow.postMessage(m, location.origin);
    };
    const st = host.state;
    dua(kinh.nay, { meta: d.meta, state: st, roster: d.roster || {}, presence: d.presence || {}, pub: d.pub || {}, subs: Object.fromEntries(Object.entries(d.subs || {})), gsubs: d.gsubs || {}, gwork: d.gwork || {} }, "" + Math.random());
    const s2 = luotKe();
    const p = host.pack, b2 = p.steps[s2.step];
    const key = b2 ? L360.subKey(b2, s2) : "";
    const item = b2 && s2.phase === "open" ? { [key]: Room.boGV(Pack.publicItem(b2, s2)) } : {};
    dua(kinh.ke, { meta: d.meta, state: s2, roster: {}, pub: { meta: (d.pub || {}).meta, items: item }, subs: {}, gsubs: {} }, JSON.stringify([s2, !!(d.pub || {}).meta]));
  }, 220);
  let coChu = Number(localStorage.getItem("l360:coLoi")) || 18;
  let nutNow = [];
  const phim = (e) => {
    if (!host || !u.$("#ctrl")) return;
    L360.phimDay(e, host, (t) => u.toast(t, "", 2200));
  };
  // Chạy một lệnh: khoá đúng nút vừa bấm tới khi xong để không bấm hai lần
  async function chay(b, f) {
    if (b._ban) return;
    b._ban = true;
    try {
      await f();
    } catch (e) {
      console.error(e);
      u.toast("Chưa gửi được lệnh: " + (e.message || e), "bad", 4000);
    } finally {
      b._ban = false;
    }
  }
  // Bài giảng có việc nhỏ thì chuyển thoải mái; hoạt động đang nhận bài thì hỏi lại
  async function choChuyen(hoi) {
    const st = host.state;
    if (st.phase !== "open" || !host.type || host.type.noSubmit) return true;
    return u.confirm(`Cả lớp đang làm bài. ${hoi}`, "Chuyển");
  }
  const VIEC = {
    start: () => host.goto(0),
    end: () => endLesson(),
    rep: () => report(),
    nx: () => comments(),
    prev: () => host.prev(),
    next: async () => (await choChuyen("Khoá và sang bước tiếp theo?")) && host.next(),
    pick: async () => ((await host.pick()) ? null : u.toast("Chưa có học sinh trong lớp.", "bad")),
    ovx: () => host.closeOverlay(),
    snd: () => host.setSound(host.state.sound === false),
    den: () => host.patchState({ den: host.state.den ? null : true }),
    len: () => host.patchState({ cuon: Math.max(0, (host.state.cuon || 0) - 1) }),
    xuong: () => host.patchState({ cuon: Math.min(12, (host.state.cuon || 0) + 1) }),
    note: () => {
      const st = host.state, step = host.step;
      const pg = step.type === "slide" ? (step.pages || [])[st.page || 0] : null;
      const notes = pg ? L360.blocks.notes(pg).filter((x) => x.kind === "note") : [];
      host.showNote(notes[0] ? notes[0].title : "Ghi vào vở", notes.length ? notes.map((x) => x.text).join("\n") : step.ghiBai || "");
    }
  };

  function menu() {
    const m = u.modal(`<h2>Minh chứng & kết thúc</h2>
      <div class="col">
        <button class="btn" data-a="csv1">⬇ Minh chứng cá nhân (CSV, mở bằng Excel)</button>
        <button class="btn" data-a="csv2">⬇ Minh chứng nhóm (CSV)</button>
        <button class="btn" data-a="report">🖨 Báo cáo tổng kết tiết học (in / lưu PDF)</button>
        <button class="btn" data-a="nx">✎ Nhận xét học sinh sau tiết (30% sĩ số)</button>
        <button class="btn" data-a="link">🔗 Sao chép đường dẫn cho học sinh</button>
        <hr><button class="btn primary" data-a="end">Kết thúc tiết & lưu vào bảng dữ liệu</button>
        <button class="btn ghost" data-a="leave">Rời phòng (về màn hình mở phòng)</button>
      </div><p class="small muted" style="margin-top:10px">Dữ liệu tiết học vẫn được giữ; có thể xuất lại bất cứ lúc nào bằng “Phòng gần đây”.</p>`);
    const act = async (a) => {
      const slug = `L360_${host.room}_${u.slug(host.meta.className || "lop")}`;
      if (a === "csv1") u.download(`${slug}_minh-chung-ca-nhan.csv`, Room.Stats.csvIndividual(host.pack, host.data), "text/csv;charset=utf-8");
      if (a === "csv2") u.download(`${slug}_minh-chung-nhom.csv`, Room.Stats.csvGroups(host.pack, host.data), "text/csv;charset=utf-8");
      if (a === "report") report();
      if (a === "nx") return m.close(), comments();
      if (a === "link") (await u.copy(studentUrl(host.room))) && u.toast("Đã sao chép.", "ok");
      if (a === "end") {
        m.close();
        return endLesson();
      }
      if (a === "leave") {
        m.close();
        history.replaceState(null, "", location.pathname + (/che-do=dien-tap/.test(location.search) ? "?che-do=dien-tap" : ""));
        return setupView();
      }
    };
    u.$$("[data-a]", m.el).forEach((b) => (b.onclick = () => act(b.dataset.a)));
  }

  function endLesson() {
    const pm = host.pack.meta || {};
    const m = u.modal(`<h2>Kết thúc tiết học</h2><p class="muted">Ý kiến của thầy/cô được lưu cùng số liệu tiết học để làm minh chứng (1 phút).</p>
      <label class="field">Lesson 360° dễ dùng ở mức nào? (1 = rất khó, 5 = rất dễ)<select id="f1">${[5, 4, 3, 2, 1].map((n) => `<option>${n}</option>`).join("")}</select></label>
      <label class="field" style="margin-top:10px">Học sinh hứng thú ở mức nào? (1–5)<select id="f2">${[5, 4, 3, 2, 1].map((n) => `<option>${n}</option>`).join("")}</select></label>
      <label class="field" style="margin-top:10px">Thời gian soạn bài này (phút)<span class="hint">Tính từ lúc đưa giáo án cho trợ lý AI đến lúc dạy được.</span><input id="f3" type="number" min="0" value="${pm.prepMinutes || ""}"></label>
      <label class="field" style="margin-top:10px">Ghi chú (sự cố, điều chỉnh, nhận xét của người dự giờ…)<textarea id="f4" rows="3"></textarea></label>
      <div class="row" style="justify-content:flex-end;margin-top:16px"><button class="btn" data-close>Huỷ</button><button class="btn primary" id="fin">Lưu và kết thúc</button></div>`);
    u.$("#fin", m.el).onclick = async (ev) => {
      const nut = ev.currentTarget;
      if (nut.disabled) return;
      nut.disabled = true;
      nut.textContent = "Đang lưu…";
      const fb = { ease: Number(u.$("#f1", m.el).value), engage: Number(u.$("#f2", m.el).value), note: u.$("#f4", m.el).value.trim() };
      const pmn = Number(u.$("#f3", m.el).value);
      if (pmn) host.pack.meta = Object.assign({}, host.pack.meta, { prepMinutes: pmn });
      try {
        const s = await host.end(fb);
        m.close();
        u.toast("Đã lưu tổng kết tiết học.", "ok");
        if (L360.isLocal) u.toast("Chế độ Diễn tập: số liệu chỉ nằm trên máy này.", "", 4000);
        void s;
      } catch (e) {
        nut.disabled = false;
        nut.textContent = "Lưu và kết thúc";
        u.toast("Chưa lưu được: " + (e.message || e), "bad", 5000);
      }
    };
  }

  // Nhận xét ý thức học tập: ~30% sĩ số, mỗi em ≤ 100 kí tự, bắt đầu bằng "Con…"; tải Excel (Họ và tên | Nhận xét).
  async function comments() {
    const NX = L360.NhanXet;
    const cls = host.meta.className || "";
    const uid = (L360.Auth.teacher || {}).uid || "";
    const ms = NX.metrics(host.pack, host.data);
    if (!ms.length) return u.toast("Chưa có học sinh nào vào lớp để nhận xét.", "bad");
    // Lớp có danh sách: họ tên lấy từ danh sách lớp của quản trị viên; lớp nhập tay: danh sách thầy cô tự dán.
    const fromList = host.meta.classId && L360.Lop ? await L360.Lop.get(...host.meta.classId.split("/")).catch(() => null) : null;
    let names = fromList ? fromList.hs : await NX.roster(cls, uid);
    const ab = Room.attendance(host.data).absent;
    let chosen = NX.choose(ms, host.meta.classSize, await NX.history(cls, uid));
    const text = {};
    chosen.forEach((m) => (text[m.code] = NX.comment(m, host.room)));
    const lvName = { tot: "Tích cực", kha: "Khá", nhac: "Cần cố gắng", roi: "Rời bài" };
    const md = u.modal(`<h2>Nhận xét học sinh sau tiết</h2><p class="small muted" style="margin-top:-4px">Lớp ${u.esc(cls)} · ${u.esc(host.pack.title)}. Hệ thống chọn ${Math.ceil(0.3 * (host.meta.classSize || ms.length))} em (≈30% sĩ số), ưu tiên em chưa được nhận xét ở các tiết gần đây; nhận xét dựa trên số liệu thật của tiết (tham gia, trả lời đúng, rời bài). Thầy cô sửa trực tiếp trước khi tải.</p>
      ${
        fromList
          ? `<p class="tiny muted" style="margin:6px 0">Họ tên theo danh sách lớp ${u.esc(cls)} (quản trị viên cập nhật).${ab.length ? ` Vắng ${ab.length} em: ${u.esc(ab.map((c) => NX.nameOf(c, names, {})).join(", "))} – không nhận xét.` : ""}</p>`
          : `<details class="card flat" style="margin:8px 0"><summary class="small"><b>Danh sách lớp ${u.esc(cls)}</b> ${names.length ? `(${names.length} em – đã lưu)` : "(chưa có – dán để hiện họ tên thay cho mã số)"}</summary>
        <p class="tiny muted" style="margin:6px 0">Dán họ tên theo đúng số thứ tự (mã học sinh 01 là dòng 1…), mỗi dòng một em. Lưu theo tài khoản của thầy cô (chỉ thầy cô xem được), dùng được trên mọi máy.</p><textarea id="dsl" rows="5" placeholder="Nguyễn Văn An&#10;Trần Thị Bình&#10;…">${u.esc(names.join("\n"))}</textarea><button class="btn sm" id="dslSave" style="margin-top:6px">Lưu danh sách</button></details>`
      }
      <div id="nxList" class="nx-list"></div>
      <div class="row" style="margin-top:12px;gap:8px"><button class="btn ghost" id="nxAll">Chọn thêm / bớt học sinh</button><span class="spacer"></span><button class="btn" data-close>Đóng</button><button class="btn primary" id="nxDl">⬇ Tải Excel nhận xét</button></div>`);
    let showAll = false;
    const draw = () => {
      const list = showAll ? ms.slice().sort((a, b) => a.code.localeCompare(b.code, "vi", { numeric: true })) : chosen;
      u.$("#nxList", md.el).innerHTML = list
        .map((m) => {
          const on = chosen.some((x) => x.code === m.code);
          const t = text[m.code] || NX.comment(m, host.room);
          return `<div class="nx-row ${on ? "" : "off"}"><label class="nx-who"><input type="checkbox" data-nxc="${m.code}" ${on ? "checked" : ""}><b>${u.esc(NX.nameOf(m.code, names, m))}</b><span class="tiny muted">Mã ${u.esc(m.code)} · ${lvName[NX.level(m)]}${m.part != null ? ` · tham gia ${Math.round(m.part * 100)}%` : ""}${m.acc != null ? ` · đúng ${Math.round(m.acc * 100)}%` : ""}${m.out ? ` · rời bài ${m.out} lần` : ""}</span></label>${
            on ? `<div class="nx-txt"><textarea rows="2" maxlength="${NX.MAX}" data-nxt="${m.code}">${u.esc(t)}</textarea><span class="tiny muted" data-nxn="${m.code}">${t.length}/${NX.MAX}</span></div>` : ""
          }</div>`;
        })
        .join("");
      u.$$("[data-nxc]", md.el).forEach(
        (b) =>
          (b.onchange = () => {
            const m = ms.find((x) => x.code === b.dataset.nxc);
            if (b.checked) chosen = chosen.concat([m]).sort((a, c) => a.code.localeCompare(c.code, "vi", { numeric: true })), (text[m.code] = text[m.code] || NX.comment(m, host.room));
            else chosen = chosen.filter((x) => x.code !== m.code);
            draw();
          })
      );
      u.$$("[data-nxt]", md.el).forEach(
        (t) =>
          (t.oninput = () => {
            text[t.dataset.nxt] = t.value;
            u.$(`[data-nxn="${t.dataset.nxt}"]`, md.el).textContent = `${t.value.length}/${NX.MAX}`;
          })
      );
    };
    draw();
    u.$("#nxAll", md.el).onclick = () => ((showAll = !showAll), (u.$("#nxAll", md.el).textContent = showAll ? "Chỉ hiện học sinh đã chọn" : "Chọn thêm / bớt học sinh"), draw());
    if (u.$("#dslSave", md.el)) u.$("#dslSave", md.el).onclick = () => {
      names = u.$("#dsl", md.el).value.split(/\r?\n/).map((x) => x.replace(/^\s*\d+[.)\s-]*/, "").trim()).filter((x, i, a) => x || i < a.length - 1);
      NX.saveRoster(cls, names, uid);
      u.toast(`Đã lưu danh sách ${names.filter(Boolean).length} học sinh lớp ${cls} vào tài khoản của thầy cô.`, "ok");
      draw();
    };
    u.$("#nxDl", md.el).onclick = async () => {
      const rows = chosen.map((m) => ({ name: NX.nameOf(m.code, names, m), text: NX.clip(text[m.code] || NX.comment(m, host.room)) }));
      if (!rows.length) return u.toast("Chưa chọn học sinh nào.", "bad");
      const d = new Date();
      await NX.exportXlsx(`NhanXet_${u.slug(cls || "lop")}_${String(d.getDate()).padStart(2, "0")}${String(d.getMonth() + 1).padStart(2, "0")}${d.getFullYear()}_${host.room}.xlsx`, rows);
      NX.remember(cls, host.room, chosen.map((m) => m.code), uid);
      u.toast(`Đã tải nhận xét của ${rows.length} học sinh.`, "ok");
    };
  }

  function report() {
    const s = Room.Stats.summary(host.pack, host.data, host.room, null);
    const lb = Room.Stats.leaderboard(host.pack, host.data);
    const exits = [];
    host.pack.steps
      .filter((x) => x.type === "text")
      .forEach((x) => u.entries(host.data.subs && host.data.subs[x.id]).forEach(([c, v]) => exits.push([x.title, c, v.v && v.v.text])));
    const w = window.open("", "_blank");
    if (!w) return u.toast("Trình duyệt đang chặn cửa sổ báo cáo. Thầy cô cho phép mở cửa sổ mới rồi bấm lại.", "bad", 5000);
    w.document.write(`<!doctype html><html lang="vi"><head><meta charset="utf-8"><title>Báo cáo tiết học ${u.esc(host.room)}</title><link rel="stylesheet" href="${location.href.replace(/giaovien\.html.*$/, "")}assets/css/l360.css">
      <style>body{background:#fff}.wrap{max-width:900px}</style></head><body><main class="wrap">
      <div class="row"><img src="${location.href.replace(/giaovien\.html.*$/, "")}assets/img/logo-hsh-muc.png" style="height:40px"><span class="spacer"></span><span class="small muted">${u.esc(L360.cfg.school)}</span></div>
      <h1 style="margin-top:14px">Báo cáo tổng kết tiết học</h1>
      <p><b>${u.esc(host.pack.title)}</b><br>${u.esc([host.pack.subject, host.pack.grade && "lớp " + host.pack.grade].filter(Boolean).join(" · "))} · Lớp ${u.esc(host.meta.className || "")} · Phòng ${u.esc(
      host.room
    )} · ${u.fmtDateTime(s.startedAt)} · GV ${u.esc(host.meta.teacherName || "")}</p>${s.absent && s.absent.length ? `<p><b>Vắng (${s.absent.length}):</b> ${u.esc(s.absent.map((x) => `${x.code} ${x.name}`.trim()).join(", "))}</p>` : ""}${s.late && s.late.length ? `<p><b>Vào muộn (${s.late.length}):</b> ${u.esc(s.late.map((x) => `${x.code} ${x.name}`.trim()).join(", "))}</p>` : ""}
      <div class="grid g4" style="margin:16px 0"><div class="card center"><h2>${s.joined}/${host.meta.classSize}</h2><span class="small">học sinh tham gia</span></div>
      <div class="card center"><h2>${s.participation == null ? "–" : s.participation + "%"}</h2><span class="small">tỉ lệ nộp bài TB</span></div>
      <div class="card center"><h2>${s.correctRate == null ? "–" : s.correctRate + "%"}</h2><span class="small">trả lời đúng</span></div>
      <div class="card center"><h2>${s.interactive}</h2><span class="small">lượt tương tác</span></div></div>
      ${s.peer.length ? `<h2>Học từ bạn (vòng 1 → vòng 2)</h2><ul>${s.peer.map((p) => `<li>${u.esc(p.title)}: ${p.r1}% → ${p.r2}% đúng</li>`).join("")}</ul>` : ""}
      <h2>Từng hoạt động</h2><table class="t"><tr><th>Hoạt động</th><th class="num">Đã nộp</th><th class="num">Tỉ lệ nộp</th><th class="num">Đúng</th></tr>${s.rows
        .map((r) => `<tr><td>${u.esc(r.label)}</td><td class="num">${r.n}</td><td class="num">${r.rate == null ? "" : r.rate + "%"}</td><td class="num">${r.correct == null ? "" : r.correct + "%"}</td></tr>`)
        .join("")}</table>
      ${lb.list.some((x) => x.pts) && !Room.khongDiem(host.pack) ? `<h2 style="margin-top:18px">Điểm trắc nghiệm theo nhóm</h2><table class="t">${lb.groups.map((g) => `<tr><td>${u.esc(g.name)}</td><td class="num">${g.avg}</td></tr>`).join("")}</table>` : ""}
      ${exits.length ? `<h2 style="margin-top:18px">Câu trả lời viết của học sinh</h2><table class="t">${exits.map((e) => `<tr><td class="small">${u.esc(e[0])}</td><td><b>${u.esc(e[1])}</b></td><td>${u.esc(e[2] || "")}</td></tr>`).join("")}</table>` : ""}
      <p class="small muted" style="margin-top:20px">Tạo bởi Lesson 360° Studio (${u.esc(L360.modeLabel)}). Học sinh dùng mã số, không thu thập họ tên.</p>
      <p class="no-print"><button class="btn primary" id="in">In / Lưu PDF</button></p></main></body></html>`);
    w.document.close();
    if (w.document.getElementById("in")) w.document.getElementById("in").onclick = () => w.print();
  }

  // Chỉ thay phần thật sự đổi; giữ nguyên nút, ô chọn đang mở
  const put = (el, html) => {
    if (!el || el._h === html) return false;
    if (el.firstChild) {
      const t = document.createElement("div");
      t.innerHTML = html;
      u.morph(el, t);
    } else el.innerHTML = html;
    el._h = html;
    return true;
  };
  /* ---------- Lời giảng ---------- */
  const NHAN = [
    [/^(lời giảng|giảng)$/i, "giang", "Lời giảng"],
    [/^(câu hỏi gợi mở|câu hỏi|hỏi)$/i, "hoi", "Hỏi"],
    [/^(chốt kiến thức|chốt|kết luận)$/i, "chot", "Chốt"],
    [/^(thao tác)$/i, "thao", "Thao tác"],
    [/^(lưu ý|chú ý)$/i, "luu", "Lưu ý"],
    [/^(chuyển ý)$/i, "chuyen", "Chuyển ý"],
    [/hay vướng|dự kiến/i, "vuong", "Hay vướng"]
  ];
  const TACH = /(?:^|\n|(?<=[.!?”"]\s))\s*\**\s*(LỜI GIẢNG|Lời giảng|CÂU HỎI GỢI MỞ|Câu hỏi gợi mở|CÂU HỎI|HỎI|Hỏi|CHỐT KIẾN THỨC|Chốt kiến thức|CHỐT|Chốt|THAO TÁC|Thao tác|LƯU Ý|Lưu ý|CHUYỂN Ý|Chuyển ý|DỰ KIẾN|Dự kiến)\s*\**\s*[:.–-]\s*\**\s*/g;
  // Nhận cả dạng {giang, hoi, chot, thaoTac, luuY} và chuỗi cũ có hoặc không có nhãn
  function loiGiang(x) {
    const l = Pack.loi ? Pack.loi(x) : typeof x === "string" && x.trim() ? [["Lời giảng", x.trim()]] : [];
    const out = [];
    l.forEach(([n, t]) => {
      const m = String(t).split(TACH);
      if (m[0].trim()) out.push([n, m[0].trim()]);
      for (let i = 1; i < m.length; i += 2) if ((m[i + 1] || "").trim()) out.push([m[i], m[i + 1].trim()]);
    });
    // Hai phần cùng nhãn thì gộp lại
    const gop = [];
    out.forEach(([n, t]) => {
      const k = NHAN.find(([re]) => re.test(n)) || NHAN[0];
      const cu = gop.find((x) => x.k === k[1]);
      if (cu) cu.t += "\n" + t;
      else gop.push({ k: k[1], n: k[2], t });
    });
    return gop;
  }
  function veLoi() {
    const st = host.state, step = host.step;
    const box = u.$("#loi");
    if (!step) return (box.hidden = true), "";
    box.hidden = false;
    const pg = step.type === "slide" ? (step.pages || [])[st.page || 0] : null;
    let l = pg ? loiGiang(pg.loi != null ? pg.loi : pg.loiGiang) : [];
    const chung = loiGiang(step.script);
    const tuBuoc = !l.length && chung.length;
    if (!l.length) l = chung;
    if (step.type === "groupwork") u.vals(step.goiY).concat(step.fields || []).filter((f) => f && f.goiY).forEach((f) => l.push({ k: "luu", n: `Gợi ý mục ${f.key}`, t: String(f.goiY) }));
    const ck = (pg && u.vals(pg.canKiemTra).concat([])) || [];
    put(box, `<div class="gv-ld"><h3>Lời giảng</h3><span class="spacer"></span><button class="btn sm" data-co="-2" title="Chữ nhỏ hơn" aria-label="Chữ nhỏ hơn">A−</button><button class="btn sm" data-co="2" title="Chữ to hơn" aria-label="Chữ to hơn">A+</button></div>
      ${tuBuoc && pg ? `<p class="tiny muted">Trang này chưa có lời giảng riêng, đây là lời dẫn chung của bước.</p>` : ""}
      ${l.length ? `<div class="gv-lt">${l.map((x) => `<div class="gl gl-${x.k}"><span>${u.esc(x.n)}</span><div>${u.rich(x.t)}</div></div>`).join("")}</div>` : `<p class="muted">Bài này chưa có lời giảng. Thầy cô thêm ở ô “Lời giảng” khi soạn bài.</p>`}
      ${ck.length ? `<div class="gl gl-luu"><span>Cần kiểm tra</span><div>${ck.map((t) => u.rich(typeof t === "string" ? t : t.nd || "")).join("<br>")}</div></div>` : ""}`);
  }
  // Chú thích của hai khung thu nhỏ; điện thoại thì chỉ ghi tên lượt kế tiếp
  function veKe() {
    const st = host.state, step = host.step;
    const s2 = luotKe(), sau = host.pack.steps[s2.step];
    const ten = !sau ? "Tổng kết tiết học" : s2.step === st.step ? (step.type === "slide" ? `trang ${s2.page + 1}` : `câu ${s2.q + 1}`) : sau.title;
    if (!kinh) return void put(u.$("#keT"), `<small>Kế tiếp</small><b>${u.esc(ten)}</b>`);
    const tong = step && step.type === "slide" ? L360.Nac.tong((step.pages || [])[st.page || 0]) : 0;
    put(u.$("#keN"), step && step.type === "slide" ? `trang ${(st.page || 0) + 1}/${(step.pages || []).length}${tong ? `, đã hiện ${Math.min(tong, st.hien || 0)}/${tong} ý` : ""}` : "");
    put(u.$("#keS"), u.rich(ten));
    const b = u.$("#keB");
    b.hidden = !(sau && s2.step === st.step && step.type === "slide");
    b.dataset.toi = s2.page;
    guiGuong();
  }
  function veTin(key, joined) {
    const box = u.$("#tinp");
    const step = host.step;
    if (!step || step.type !== "slide" || L360.Nac.laDau(host.trang)) return void (box.hidden = true);
    box.hidden = false;
    const t = Room.tinHieu(host.data, key);
    const ten = (l) => l.map((c) => ((host.data.roster || {})[c] || {}).name || c);
    const V = L360.Viec;
    put(box, `<h3>Lớp đang hiểu tới đâu</h3><div class="gv-tin">${V.TIN.map(([s, n]) => `<div class="s${s} ${t[s].length ? "co" : ""}">${V.ICON[s]}<b>${t[s].length}</b><span>${n.replace(/^Em h/, "H")}</span></div>`).join("")}</div>
      ${t[2].length ? `<p class="small"><b>Chưa rõ:</b> ${u.esc(ten(t[2]).join(", "))}</p>` : ""}${t[3].length ? `<p class="small"><b>Cần ví dụ:</b> ${u.esc(ten(t[3]).join(", "))}</p>` : ""}
      ${t[1].length + t[2].length + t[3].length ? "" : `<p class="tiny muted">Học sinh bấm Em hiểu, Chưa rõ hoặc Cần ví dụ ở mỗi trang. Chỉ thầy cô thấy phần này.</p>`}`);
    void joined;
  }
  // Nút phụ của từng hoạt động → [biểu tượng, chú thích ngắn]
  const nhoNut = (t) => {
    const m = /^\+\s*(\d+)\s*(giây|phút)/.exec(t);
    if (m) return ["clock", `+${m[1]} ${m[2]}`];
    const l = [[/^khoá|^khóa/i, "dung", "Khoá bài"], [/mở lại/i, "repeat", "Mở lại"], [/^lùi|trước/i, "undo", "Lùi"], [/hiện hết/i, "list", "Hiện hết"], [/công bố/i, "check", "Công bố"], [/xếp hạng/i, "trophy", "Xếp hạng"], [/ghi nhớ/i, "book", "Thẻ nhớ"], [/vòng 2/i, "repeat", "Vòng 2"], [/từ khoá/i, "spark", "Từ khoá"], [/dừng/i, "dung", "Dừng"], [/hỏi câu/i, "cauHoi", "Hỏi câu"]].find(([re]) => re.test(t));
    return l ? [l[1], l[2]] : ["spark", t.length > 13 ? t.slice(0, 12) + "…" : t];
  };
  // Chế độ màn chiếu có nghĩa với từng loại hoạt động
  const CHE_DO = { quiz: ["live", "board"], video: ["live", "board"], crossword: ["board"], poll2: ["live"], text: ["live", "featured"], cards: ["live", "featured"], stance: ["live", "featured"], kwl: ["live"], explore: ["live"], matran: ["live"], bangkiem: ["live"], cungdo: ["live"], keohinh: ["live"], tinhhuong: ["live"] };
  const TEN_CD = { content: "Nội dung", live: "Kết quả", board: "Xếp hạng", featured: "Bài hay" };
  let hctx = null;

  const drawNow = () => {
    if (!host || !u.$("#ctrl")) return;
    const d = host.data;
    const st = host.state;
    ui.timerState = st;
    ui.timerPlan = { steps: host.pack.steps };
    const steps = host.pack.steps;
    const step = host.step;
    const meta = host.meta;
    const groups = meta.groups || [];
    const joined = Room.joined(d);
    const key = step ? host.key() : null;
    const T = host.type || {};
    // Danh sách bước
    let lastPh = "";
    put(u.$("#steps"), `<div class="small muted" style="margin-bottom:6px">${u.esc(Pack.label(host.pack))} · đã học <span data-clock>0:00</span> · còn <b data-left>${host.pack.duration}:00</b></div>
      <button class="hstep ${st.step < 0 ? "cur" : ""}" data-go="-1"><span class="n">0</span><span>Phòng chờ</span></button>
      ${steps
        .map((s, i) => {
          const Ts = L360.types[s.type] || {};
          const hd = s.phase !== lastPh ? `<div class="hph phc-${s.phase}">${u.esc(L360.phase(s.phase).name)}</div>` : "";
          lastPh = s.phase;
          const note = s.ghiBai || (s.pages || []).some((pg) => L360.blocks.hasNote(pg));
          return `${hd}<button class="hstep phc-${s.phase} ${i === st.step ? "cur" : i < st.step ? "done" : ""}" data-go="${i}"><span class="n">${i + 1}</span><span class="grow">${u.rich(s.title)}<br><span class="tiny muted">${u.esc(Ts.label || s.type)}${s.minutes ? ` · ${s.minutes} phút` : ""}${note ? " · ghi vở" : ""}</span></span></button>`;
        })
        .join("")}
      <button class="hstep ${st.step >= steps.length ? "cur" : ""}" data-go="${steps.length}"><span class="n">✓</span><span>Tổng kết</span></button>`);
    const dangO = u.$("#steps .hstep.cur");
    if (dangO && u.$("#steps")._cur !== st.step) {
      u.$("#steps")._cur = st.step;
      const k = u.$("#steps");
      k.scrollLeft = dangO.offsetLeft - k.clientWidth / 2 + dangO.offsetWidth / 2;
      k.scrollTop = dangO.offsetTop - k.clientHeight / 2 + dangO.offsetHeight / 2;
      // Bấm chuột vào bước rồi dùng phím mũi tên: viền chọn không nằm lại ở bước cũ
      if (document.activeElement && document.activeElement.classList.contains("hstep")) document.activeElement.blur();
    }
    // Điều khiển
    const ctrl = u.$("#ctrl");
    if (st.step < 0) {
      const miss = meta.classId ? Room.codes(meta.classSize).filter((c) => !(d.roster && d.roster[c] && d.roster[c].uid)) : [];
      put(ctrl, `<div class="gv-cho"><div class="gv-qr">${u.qr(studentUrl(host.room), 5)}</div>
        <div><span class="pill">Phòng chờ</span><h2 style="margin-top:8px">${u.esc(host.pack.title)}</h2><p>${L360.isLocal ? `Bản dùng thử một máy: <a href="${u.esc(studentUrl(host.room))}" target="_blank" rel="noopener">mở trang học sinh ở tab mới</a>, chọn số thứ tự và nhóm.` : `Học sinh quét mã QR hoặc mở <b>${u.esc(studentUrl(host.room))}</b>, chọn mã và nhóm.`}</p>
        <p style="font-size:1.4rem"><b>${joined.length}</b>/${meta.classSize} đã vào lớp</p>${
        !meta.classId ? "" : miss.length ? `<p class="small muted" style="margin:-4px 0 8px">Chưa vào (${miss.length}): ${u.esc(miss.slice(0, 14).map((c) => `${c} ${((d.roster || {})[c] || {}).name || ""}`).join(", "))}${miss.length > 14 ? "…" : ""}. Khi thầy cô bấm “Bắt đầu tiết học”, các em chưa vào được ghi vắng.</p>` : `<p class="small" style="margin:-4px 0 8px;color:var(--ok)">Đủ sĩ số</p>`
      }
        <div class="row"><button class="btn primary lg" id="start" data-v="start">Bắt đầu tiết học ›</button><a class="btn" href="${screenUrl(host.room)}" target="l360screen">Mở màn chiếu</a></div></div></div>`);
      nutNow = [];
    } else if (!step) {
      nutNow = [];
      put(ctrl, `<span class="pill ok">Tổng kết</span><h2 style="margin-top:8px">Tiết học đã đi hết các bước</h2>
        <p>${meta.status === "ended" ? "Đã lưu tổng kết vào bảng dữ liệu." : "Bấm “Kết thúc tiết & lưu” để đưa số liệu vào bảng dữ liệu INSIGHT."}</p>
        <div class="row"><button class="btn primary" id="endb" data-v="end">${meta.status === "ended" ? "Lưu lại tổng kết" : "Kết thúc tiết & lưu"}</button><button class="btn" id="nxb" data-v="nx">✎ Nhận xét học sinh</button><button class="btn" id="rep" data-v="rep">Báo cáo tổng kết</button><a class="btn" href="insight.html">Mở bảng dữ liệu</a></div>`);
    } else {
      const kd = host.khongDiem;
      nutNow = (T.controls ? T.controls({ host, state: st, step, groups }) : Room.nutChung(host)).filter((b) => !(kd && /xếp hạng/i.test(b.label)));
      // Luôn có một nút chính, to: việc cần bấm tiếp theo
      if (!nutNow.some((b) => /primary|ok|dark/.test(b.cls || ""))) nutNow.push({ label: st.step < steps.length - 1 ? "Bước tiếp theo ›" : "Tổng kết ›", cls: "primary", fn: VIEC.next });
      const chinh = nutNow.find((b) => /primary|ok|dark/.test(b.cls || ""));
      if (chinh && !/\blg\b/.test(chinh.cls)) chinh.cls += " lg";
      const pg = step.type === "slide" ? (step.pages || [])[st.page || 0] : null;
      const coVo = (pg && L360.blocks.hasNote(pg)) || step.ghiBai;
      const cd = (CHE_DO[step.type] || []).filter((m) => !(kd && m === "board"));
      const giay = pg ? Room.giayTrang(step, st.page || 0) : 0;
      const gon = (t) => String(t).replace(/^[^\p{L}\d+]+/u, "").replace(/\s*[›»]\s*$/, "");
      const ic = (o) => `<button class="gv-ic ${o.on ? "on" : ""}" ${o.id ? `id="${o.id}"` : ""} ${o.a} title="${u.esc(o.tip || o.t)}">${L360.icon(o.i, o.c || "")}<span>${u.esc(o.t)}</span></button>`;
      const phu = nutNow.map((b, i) => [b, i]).filter(([b]) => b !== chinh);
      const hop = phu.filter(([b]) => /^Hộp \d/.test(b.label));
      put(ctrl, `<div class="gv-d1"><div class="gv-dn"><span class="ph ph-${step.phase}">${u.esc(L360.phase(step.phase).name)}</span><span class="pill">${st.step + 1}/${steps.length} · ${u.esc(T.label || step.type)}</span>${T.noSubmit ? "" : `<span class="pill ${st.phase === "open" ? "ok" : st.phase === "revealed" ? "accent" : ""}">${ui.phaseLabel(st, T)}</span>`}${step.type === "quiz" ? `<span class="pill">Câu ${(st.q || 0) + 1}/${step.questions.length}</span>` : ""}${step.type === "poll2" ? `<span class="pill">Vòng ${st.round === 2 ? 2 : 1}</span>` : ""}${kd ? `<span class="pill">Không chấm điểm</span>` : ""}${coVo ? `<span class="ghi-badge">${L360.icon("ghiBai")} Nhắc ghi vở</span>` : ""}</div><div class="gv-2g">${giay ? `<span class="gv-gio"><small>Trang này</small>${L360.NhanLop.vong("", "trang").replace("data-vong", `data-tu="${st.pageAt || st.stepAt || 0}" data-tong="${giay}" data-vong`)}</span>` : ""}${ui.hourglass("mini").replace(/hg\d+/g, "hgx")}</div></div>
        <h2 class="gv-ten">${u.rich(step.title)}</h2>
        ${step.instructions ? `<p class="small gv-hd"><b>Việc của học sinh:</b> ${u.rich(step.instructions)}</p>` : ""}
        <div class="gv-nut">${host._cong ? `<button class="btn lg" disabled>Đang nhận nốt bài của các em…</button>` : `<button class="btn lg primary" data-b="${nutNow.indexOf(chinh)}">${u.esc(gon(chinh.label))}</button>`}<span class="gv-phim" title="Dùng được cả bút trình chiếu. Phím B: màn đen">Phím <kbd>→</kbd> tiếp, <kbd>←</kbd> lùi</span></div>
        ${hop.length ? `<div class="gv-hop"><span>Mở hộp số</span>${hop.map(([b, i]) => `<button class="btn" data-b="${i}">${u.esc(b.label.replace(/\D/g, ""))}</button>`).join("")}</div>` : ""}
        <div class="gv-bt" role="toolbar" aria-label="Nút phụ">${phu.filter(([b]) => !/^Hộp \d/.test(b.label)).map(([b, i]) => { const [bt, t] = nhoNut(gon(b.label)); return ic({ i: bt, t, tip: gon(b.label), a: `data-b="${i}"` }); }).join("")}
        ${ic({ id: "prev", i: "chev", c: "trai", t: "Bước trước", a: `data-v="prev"` })}${ic({ id: "next", i: "chev", t: "Bước sau", a: `data-v="next"` })}
        <i class="gv-v"></i>${ic({ id: "pick", i: "dice", t: "Gọi tên", tip: "Gọi một học sinh ngẫu nhiên lên màn chiếu", a: `data-v="pick"` })}${coVo ? ic({ id: "noteBig", i: "ghiBai", t: "Ghi vở to", tip: "Chiếu phần ghi vở chữ cỡ lớn", a: `data-v="note"` }) : ""}${d.pub && d.pub.overlay ? ic({ id: "ovx", i: "layers", t: "Tắt lớp phủ", on: 1, a: `data-v="ovx"` }) : ""}
        ${cd.length ? `<i class="gv-v"></i>${cd.map((m) => ic({ i: { live: "chart", board: "trophy", featured: "star" }[m], t: TEN_CD[m], on: st.screen === m, tip: st.screen === m ? "Đang hiện trên màn chiếu, bấm để trở về nội dung" : `Hiện ${TEN_CD[m].toLowerCase()} trên màn chiếu`, a: `data-sm="${st.screen === m ? "content" : m}"` })).join("")}` : ""}
        <i class="gv-v"></i>${ic({ i: "chev", c: "len", t: "Cuộn lên", tip: "Cuộn nội dung trên màn chiếu lên", a: `data-v="len"` })}${ic({ i: "chev", c: "xuong", t: "Cuộn xuống", tip: "Cuộn nội dung trên màn chiếu xuống", a: `data-v="xuong"` })}${ic({ i: "moon", t: "Màn đen", on: st.den, tip: "Màn chiếu đen (phím B)", a: `data-v="den"` })}${ic({ id: "snd", i: st.sound === false ? "soundOff" : "soundOn", t: "Âm thanh", tip: "Âm thanh trên màn chiếu", a: `data-v="snd"` })}</div>`);
    }
    veLoi();
    veKe();
    veTin(key, joined.length);
    // Bảng trực tiếp: dùng một ctx sống lâu để nút bấm luôn đọc số liệu mới nhất
    const lp = u.$("#livep");
    if (step && T.host) {
      lp.classList.remove("hidden");
      const moi = {
        host,
        data: Object.assign({ subs: {}, gsubs: {}, roster: {}, pub: {} }, d),
        step,
        full: step,
        state: st,
        key,
        nhan: L360.NhanLop.cua(host.pack),
        khongDiem: host.khongDiem,
        subs: host.subsFor(key),
        gsubs: host.gsubsFor(key),
        joined: joined.length,
        joinedCodes: joined.map(([c]) => c),
        groups,
        item: d.pub && d.pub.items && d.pub.items[key],
        answer: d.pub && d.pub.answers && d.pub.answers[key],
        nameOf: (c) => (d.roster && d.roster[c] && d.roster[c].name) || c
      };
      if (!hctx || hctx.key !== key || hctx.step !== step) {
        hctx = moi;
        lp.innerHTML = `<h3>${step.type === "slide" ? "Các trang và việc của học sinh" : step.type === "crossword" ? "Ô chữ" : "Theo dõi trực tiếp"}</h3><div id="lpb"></div>`;
        T.host(u.$("#lpb"), hctx);
      } else {
        Object.assign(hctx, moi);
        const b = u.$("#lpb");
        const tmp = document.createElement("div");
        T.host(tmp, hctx);
        if (b._h !== tmp.innerHTML) {
          b._h = tmp.innerHTML;
          u.morph(b, tmp);
        }
      }
    } else (hctx = null), lp.classList.add("hidden");
    // Lưới lớp học
    const gm = !!T.groupMode;
    const subs = key ? (gm ? {} : host.subsFor(key)) : {};
    const gsubs = key && gm ? host.gsubsFor(key) : {};
    const gmap = Object.fromEntries(groups.map((g) => [g.id, g]));
    const codes = Room.codes(meta.classSize);
    const coBai = step && (!T.noSubmit || (T.coViec && L360.Viec.cua(step, st.page || 0)));
    const nDone = coBai ? (gm ? Object.keys(gsubs).length : Object.keys(subs).length) : null;
    const focus = d.focus || {};
    const awayN = Object.values(focus).filter((f) => f && f.away).length;
    const att = Room.attendance(d);
    const tr = host.truong;
    const tin = step && step.type === "slide" ? Room.tinHieu(d, key) : { 1: [], 2: [], 3: [] };
    put(u.$("#seats"), `<div class="row"><h3 class="grow" style="margin:0">Lưới lớp học</h3><span class="pill">${joined.length}/${meta.classSize} vào lớp</span>${att.absent.length ? `<span class="pill bad" title="Chưa vào lớp khi bắt đầu tiết">Vắng ${att.absent.length}</span>` : ""}${att.late.length ? `<span class="pill warn" title="Vào lớp sau khi tiết đã bắt đầu">Muộn ${att.late.length}</span>` : ""}${nDone != null ? `<span class="pill ok">${nDone} ${gm ? "nhóm" : "em"} đã gửi</span>` : ""}${awayN ? `<span class="pill bad" title="Học sinh đang rời khỏi trang học (chuyển tab hoặc thoát toàn màn hình)">${awayN} em rời bài</span>` : ""}</div>
      <div class="seat-grid ${meta.classId ? "named" : ""}" style="margin-top:10px">${codes
        .map((c) => {
          const r = d.roster && d.roster[c];
          const on = r && r.uid;
          const g = on && gmap[r.group];
          const done = on && (gm ? gsubs[r.group] : subs[c]);
          const off = on && !Room.online(d, c);
          const fo = focus[c];
          const abs = att.isAbsent(c);
          const th = tin[2].includes(c) ? "hoi" : tin[3].includes(c) ? "vd" : "";
          return `<button class="seat ${on ? "in" : ""} ${done ? "done" : ""} ${off ? "off" : ""} ${fo && fo.away ? "away" : ""} ${abs ? "abs" : ""} ${th}" data-seat="${c}" style="${g ? `border-color:${u.esc(g.color)}` : ""}" title="${abs ? "Vắng" : att.isLate(c) ? "Vào muộn" : fo && fo.out ? `Rời bài ${fo.out} lần` : ""}">${c}${g && tr[g.id] === c ? `<span class="tr-n" title="Trưởng nhóm">★</span>` : ""}<span class="nm">${u.esc((r && r.name) || "")}</span>${abs ? `<span class="abs-t">Vắng</span>` : ""}${att.isLate(c) ? `<span class="late-t">muộn</span>` : ""}${fo && fo.out ? `<span class="out-n">${fo.out}</span>` : ""}</button>`;
        })
        .join("")}</div>
      <p class="tiny muted" style="margin-top:8px">Xám: chưa vào · viền màu: nhóm · xanh: đã gửi · chấm đỏ: mất kết nối · nền cam: đang rời bài · ★ trưởng nhóm. Bấm vào ô để đổi nhóm, chọn trưởng nhóm hoặc giải phóng mã.</p>
      <div class="col" style="gap:6px;margin-top:8px">${groups.map((g) => `<div class="row nowrap">${ui.gbadge(g)}<span class="small">${joined.filter(([, r]) => r.group === g.id).length} học sinh</span></div>`).join("")}</div>`);
  };
  // Dựng xong điền ngay giờ hiện tại vào đồng hồ (cùng khung hình) – không lóe "0:00".
  const draw = u.throttleRaf(() => {
    drawNow();
    L360.ui.tick();
  });

  function seatModal(code) {
    const r = (host.data.roster || {})[code];
    const groups = host.meta.groups || [];
    const m = u.modal(`<h2>${code}${r && r.name ? " · " + u.esc(r.name) : ""}</h2>
      ${r && r.uid ? `<p class="muted">${Room.online(host.data, code) ? "Đang kết nối" : "Mất kết nối"}</p>` : `<p class="muted">Chưa vào lớp.</p>`}
      ${
        r
          ? `<label class="field">Nhóm<select id="mg">${groups.map((g) => `<option value="${u.esc(g.id)}" ${r.group === g.id ? "selected" : ""}>${u.esc(g.name)}</option>`).join("")}</select></label>
      ${r.uid && r.group ? `<label class="row small" style="margin-top:12px"><input type="checkbox" id="trn" ${host.truong[r.group] === code ? "checked disabled" : ""}> Trưởng nhóm (người được đặt giá, thay mặt nhóm gửi bài)</label>` : ""}
      <label class="row small" style="margin-top:12px"><input type="checkbox" id="rel"> Giải phóng mã (học sinh đổi máy hoặc vào nhầm mã)</label>`
          : ""
      }
      <div class="row" style="justify-content:flex-end;margin-top:16px"><button class="btn" data-close>Đóng</button>${r ? `<button class="btn primary" id="do">Thực hiện</button>` : ""}</div>`);
    if (!r) return;
    u.$("#do", m.el).onclick = async () => {
      const g = u.$("#mg", m.el).value;
      if (g !== r.group) await host.moveGroup(code, g);
      const tn = u.$("#trn", m.el);
      if (tn && tn.checked && !tn.disabled) await host.datTruong(g, code);
      if (u.$("#rel", m.el).checked) await host.releaseCode(code);
      m.close();
    };
  }

  (async function init() {
    await S.ready;
    teacher = await L360.Auth.requireTeacher(app);
    const room = (u.qs("phong") || "").toUpperCase();
    if (room) {
      const meta = await S.get(`rooms/${room}/meta`).catch(() => null);
      if (meta && meta.teacherUid === teacher.uid) return resume(room);
    }
    setupView();
  })();
})();
