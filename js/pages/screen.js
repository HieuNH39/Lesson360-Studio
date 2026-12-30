/* Màn chiếu (khung 1600 × 900): chạy theo bảng điều khiển giáo viên, dùng nhận diện của bài (dải hoạ tiết, màu, vật báo tiến độ).
   Nền sáng: xem và nghe; nền tối: cả lớp đang làm bài. Chữ nội dung không nhỏ hơn 32 px; dài quá thì cuộn theo ý đang nói.
   Bấm phím → ← PageDown PageUp (hoặc bút trình chiếu) ngay trên cửa sổ này cũng điều khiển được bài. */
(function () {
  const L360 = window.L360;
  const u = L360.u;
  const ui = L360.ui;
  const S = L360.store;
  const Room = L360.Room;
  const NL = L360.NhanLop;
  const Man = L360.Man;
  const snd = L360.sound;
  const R = (u.qs("phong") || "").toUpperCase();
  const stage = u.$("#stage");
  const XEM = u.qs("xem") === "1"; // khung xem trước trong trang Soạn bài
  const GUONG = u.qs("xem") === "guong"; // bản thu nhỏ đúng tỉ lệ trên bảng điều khiển: dữ liệu do bảng điều khiển đưa sang
  const IM = XEM || GUONG; // không phát tiếng, không nút
  let data = {};
  let goi = null; // gói bài đầy đủ (chỉ tài khoản giáo viên đọc được) – để giữ bố cục khi hiện dần
  let dk = null; // bộ điều khiển dùng cho phím bấm trên màn chiếu
  let nhan = null;

  function fit() {
    const k = Math.min(window.innerWidth / 1600, window.innerHeight / 900);
    stage.style.transform = `translate(-50%,-50%) scale(${k})`;
  }
  window.addEventListener("resize", () => (fit(), (sigOld = ""), render()));
  ["l360:nhandien", "l360:hinhdoc"].forEach((k) => document.addEventListener(k, () => ((sigOld = ""), render())));
  // Phông chữ nạp xong sau khi trang đã vẽ: đo lại để chữ vừa khung
  if (document.fonts && document.fonts.addEventListener) {
    let doi = 0;
    document.fonts.addEventListener("loadingdone", () => {
      clearTimeout(doi);
      doi = setTimeout(() => ((sigOld = ""), render()), 120);
    });
  }
  fit();

  const joinUrl = () => {
    const base = location.href.replace(/manchieu\.html.*$/, "");
    return `${base}hocsinh.html?phong=${encodeURIComponent(R)}${/che-do=dien-tap/.test(location.search) ? "&che-do=dien-tap" : ""}`;
  };
  // Chỉ thay nội dung khi HTML thật sự khác: đồng hồ, dải hoạ tiết… không bị dựng lại
  const put = (el, html) => {
    if (el && el._h !== html) {
      el.innerHTML = html;
      el._h = html;
    }
  };

  /* ---------- Dòng đầu trang ---------- */
  function dauTrang(meta, pm, st, step, T, ctx) {
    let d = { tieuDe: (pm && pm.title) || meta.title || "", bieu: "slide" };
    if (step) d = Object.assign({ tieuDe: step.title, bieu: step.type }, T && T.manDau ? T.manDau(ctx) || {} : {});
    else if (st.step >= 0 && pm && st.step >= pm.steps.length) d = { tieuDe: "Tổng kết tiết học", bieu: "auction" };
    if (step && st.screen === "board") d = { tieuDe: "Bảng xếp hạng", bieu: "auction" };
    if (step && st.screen === "featured") d = { tieuDe: "Bài nổi bật", bieu: "text" };
    const t = String(d.tieuDe || "");
    put(u.$(".m-hieu", stage), Man.icon(d.bieu));
    const h = u.$(".m-td", stage);
    put(h, u.rich(t));
    h.className = "m-td" + (t.length > 78 ? " rat-dai" : t.length > 40 ? " dai" : "");
    stage.classList.toggle("an-dau", !t);
    const n = pm ? pm.steps.length : 0;
    const chang = Math.min(7, n);
    const xong = st.step < 0 ? 0 : Math.min(chang, Math.round((Math.min(st.step, n) / Math.max(1, n)) * chang));
    const gio = step && st.phase === "open" && st.dur && step.type !== "slide";
    put(u.$(".m-phai", stage), `${st.step >= 0 && nhan && !gio ? `<div class="m-chang" title="Chặng đã qua của tiết học">${NL.tienDo(nhan, xong, chang, { kieu: "hang" })}</div>` : ""}<div class="m-ph"><span>Phòng</span><b>${u.esc(R)}</b></div>${gio ? NL.vong("m-gio") : ""}`);
  }

  /* ---------- Phòng chờ ---------- */
  function lobby(el, meta, pm) {
    const co = Room.joined(data);
    const groups = meta.groups || [];
    const ten = co.sort((a, b) => a[0].localeCompare(b[0]));
    el.innerHTML = `<div class="lb"><div class="lb-q"><div class="lb-qr">${u.qr(joinUrl(), 8)}</div><p>Mã phòng</p><b>${u.esc(R)}</b></div>
      <div class="lb-t"><p class="lb-n">${[pm && pm.subject ? pm.subject + (pm.grade ? " " + pm.grade : "") : "", pm && pm.label, meta.className ? "Lớp " + meta.className : ""].filter(Boolean).map(u.esc).join(" · ")}</p>
      <p class="lb-c">${L360.isLocal ? "Bản dùng thử một máy: mở trang chủ ở tab khác rồi nhập mã phòng." : `Quét mã QR, hoặc mở <b>${u.esc(joinUrl().replace(/^https?:\/\//, "").replace(/\?.*$/, ""))}</b> rồi nhập mã phòng.`} Chọn tên của em${groups.length ? " và nhóm" : ""}.</p>
      <div class="lb-d"><div class="lb-s"><b>${co.length}/${meta.classSize}</b><span>bạn đã vào lớp</span></div>${nhan ? NL.tienDo(nhan, co.length, Number(meta.classSize) || 30, { kieu: "luoi" }) : ""}</div>
      ${ten.length ? `<div class="lb-te">${ten.slice(-24).map(([c, r]) => `<span>${u.esc(r.name || c)}</span>`).join("")}</div>` : ""}
      ${groups.length > 1 ? `<div class="lb-g">${groups.map((g) => `<span style="--g:${u.esc(g.color)}"><b>${u.esc(g.name)}</b><i>${co.filter(([, r]) => r.group === g.id).length}</i></span>`).join("")}</div>` : ""}<div class="lb-am"></div></div></div>`;
  }
  function scores() {
    const pm = data.pub && data.pub.meta;
    const answers = (data.pub && data.pub.answers) || {};
    const sc = {};
    (pm ? pm.steps : []).forEach((s) => {
      if (!["quiz", "video", "crossword"].includes(s.type) || s.khongDiem) return;
      for (let i = 0; i < (s.count || 0); i++) {
        const key = `${s.id}__q${i}`;
        const a = answers[key];
        if (!a) continue;
        const isKey = s.type === "crossword" && i === s.count - 1;
        u.entries(data.subs && data.subs[key]).forEach(([c, x]) => {
          const p = s.type === "crossword" ? (L360.upWord(x.v) === a.answer ? (isKey ? 200 : 100) : 0) : L360.quizPoints(a, x.v);
          sc[c] = (sc[c] || 0) + p;
        });
      }
    });
    return sc;
  }
  function board(el) {
    const roster = data.roster || {};
    const sc = scores();
    const list = Object.keys(roster).filter((c) => roster[c].uid).map((c) => ({ c, n: roster[c].name || c, g: roster[c].group, p: sc[c] || 0 })).sort((a, b) => b.p - a.p);
    const groups = ((data.meta && data.meta.groups) || []).map((g) => {
      const m = list.filter((x) => x.g === g.id);
      return Object.assign({}, g, { avg: m.length ? Math.round(m.reduce((s, x) => s + x.p, 0) / m.length) : 0 });
    }).sort((a, b) => b.avg - a.avg);
    const gm = Object.fromEntries(((data.meta && data.meta.groups) || []).map((g) => [g.id, g]));
    const cao = Math.max(1, ...groups.map((g) => g.avg));
    el.innerHTML = `<div class="xh"><ol class="xh-l">${list.slice(0, 7).map((x, i) => `<li class="${i < 3 ? "t" + (i + 1) : ""}"><i>${i + 1}</i><span>${u.esc(x.n)}</span>${gm[x.g] ? `<em style="--g:${u.esc(gm[x.g].color)}">${u.esc(gm[x.g].name)}</em>` : ""}<b>${x.p}</b></li>`).join("")}</ol>
      <div class="xh-g"><h3>Điểm trung bình nhóm</h3>${groups.map((g) => `<div style="--g:${u.esc(g.color)}"><p><span>${u.esc(g.name)}</span><b>${g.avg}</b></p><i><u style="width:${u.pct(g.avg, cao)}%"></u></i></div>`).join("")}<p class="xh-p">Điểm chỉ tính câu trả lời đúng, không tính tốc độ.</p></div></div>`;
  }
  function featured(el, key) {
    const f = u.vals(data.pub && data.pub.featured && data.pub.featured[key]).filter((x) => typeof x === "string");
    el.innerHTML = f.length ? Man.noi(f.slice(0, 4)) : `<p class="mc-trong">Chưa có bài nào được gắn sao.</p>`;
  }
  // Nhiệm vụ về nhà – chuẩn bị tiết sau
  function hwCard(hw) {
    if (!hw || !(hw.tasks || []).length) return "";
    return `<div class="tk-n"><h3>Nhiệm vụ về nhà</h3><ol>${hw.tasks.map((t) => `<li>${u.rich(t)}</li>`).join("")}</ol>${hw.prepare ? `<p><b>Chuẩn bị cho tiết sau.</b> ${u.rich(hw.prepare)}</p>` : ""}</div>`;
  }
  function summary(el) {
    const sid = data.meta && data.meta.sid;
    const hw = data.pub && data.pub.homework;
    const show = (s) => {
      if (!s) return void (el.innerHTML = `<div class="tk"><div class="tk-c"><h2>Cảm ơn các em!</h2><p>${u.rich(data.meta.title || "")}</p>${nhan ? `<div class="tk-v">${NL.tienDo(nhan, 7, 7, { kieu: "hang" })}</div>` : ""}</div>${hwCard(hw)}</div>`);
      const o = (a, b) => `<div><b>${a}</b><span>${b}</span></div>`;
      el.innerHTML = `<div class="tk"><div class="tk-c"><div class="tk-s">${o(s.joined, "bạn tham gia")}${s.participation == null ? "" : o(s.participation + "%", "tỉ lệ nộp bài")}${s.correctRate == null ? "" : o(s.correctRate + "%", "trả lời đúng")}${o(s.interactive, "lượt hoạt động")}</div>
        ${(s.peer || []).slice(0, 2).map((p) => `<p class="tk-p">${u.esc(p.title)}: đúng <b>${p.r1}%</b> lên <b>${p.r2}%</b> sau khi trao đổi với bạn.</p>`).join("")}
        ${(s.hard || []).length && !(hw && (hw.tasks || []).length) ? `<p class="tk-p">Cần ôn lại: ${s.hard.map((h) => u.esc(h.label)).join("; ")}.</p>` : ""}</div>${hwCard(hw)}</div>`;
    };
    if (sid) S.get(`sessions/${sid}`).then((x) => (show(x), vua(u.$("#sm"), el))).catch(() => show(null));
    else show(null);
  }

  /* ---------- Lớp phủ: gọi tên, ghi vở cỡ lớn, phóng to hình, màn đen ---------- */
  let ovN = 0;
  function overlay() {
    const ov = data.pub && data.pub.overlay;
    let box = u.$("#ov", stage);
    if (!ov) {
      if (box) box.remove();
      ovN = 0;
      return;
    }
    if (ov.n === ovN) return;
    ovN = ov.n;
    if (!box) {
      box = document.createElement("div");
      box.id = "ov";
      box.className = "overlay";
      stage.appendChild(box);
    }
    if (ov.kind === "note") {
      // Ghi vở cỡ lớn: tự chọn cỡ chữ theo lượng chữ (không nhỏ hơn 34px trên màn 1600×900).
      const len = String(ov.text || "").length;
      const fs = Math.max(34, Math.min(54, Math.round(54 - (len - 120) / 12)));
      box.innerHTML = `<div class="ov-note"><div class="ov-note-h">${L360.icon("ghiBai")} ${u.esc(ov.title || "Ghi vào vở")}</div><div class="md" style="font-size:${fs}px">${L360.ui.md(ov.text || "")}</div></div>`;
      snd.page && snd.page();
      return;
    }
    const pool = (ov.pool || []).map((c) => (data.roster && data.roster[c] && data.roster[c].name) || c);
    box.innerHTML = `<div class="ov-card"><div class="k">Mời bạn</div><div class="ov-name spin" id="ovn">…</div><div id="ovg"></div></div>`;
    if (GUONG) return void ((u.$("#ovn", box).textContent = ov.name || ov.code), u.$("#ovn", box).classList.remove("spin"));
    snd.drumroll(1.6);
    let t = 0;
    const iv = setInterval(() => {
      const el = u.$("#ovn", box);
      if (!el) return clearInterval(iv);
      el.textContent = pool[Math.floor(Math.random() * pool.length)] || "…";
      t += 90;
      if (t >= 1600) {
        clearInterval(iv);
        el.classList.remove("spin");
        el.textContent = ov.name ? `${ov.name}` : ov.code;
        u.$("#ovg", box).innerHTML = `${ov.group ? `<span class="gbadge" style="background:${u.esc(ov.color || "#2F6FDB")}">${u.esc(ov.group)}</span>` : ""}`;
      }
    }, 90);
  }
  function phongTo(st) {
    let box = u.$("#zo", stage);
    const imgs = u.$$("#smi .anh-w>img", stage);
    const im = st.zoom != null ? imgs[st.zoom] : null;
    if (!im) return void (box && box.remove());
    if (!box) {
      box = document.createElement("div");
      box.id = "zo";
      stage.appendChild(box);
      box.onclick = () => dk && dk.patchState({ zoom: null });
    }
    const f = im.closest("figure,.blk-map");
    const chu = f && f.querySelector("figcaption,.blk-cap");
    const w = im.closest(".anh-w").cloneNode(true);
    w.querySelectorAll(".anh-to").forEach((x) => x.remove());
    const h = `<div class="zo-a">${w.outerHTML}</div>${chu ? `<p>${u.esc(chu.textContent)}</p>` : ""}`;
    put(box, h);
  }

  // Âm thanh theo trạng thái.
  let prev = {};
  let lastSec = null;
  let joinedN = 0;
  function sounds(st, pm) {
    if (IM || st.sound === false) return;
    const sl = pm && st.step >= 0 && pm.steps[st.step] && pm.steps[st.step].type === "slide";
    if (prev.step !== st.step || (sl && prev.page !== st.page)) snd.page();
    else if (sl && (st.hien || 0) > (prev.hien || 0)) snd.tone(740, { dur: 0.07, type: "sine", vol: 0.1, slide: 1.25 });
    if (!sl && st.phase === "open" && (prev.phase !== "open" || prev.q !== st.q || prev.round !== st.round)) snd.start();
    if (st.phase === "revealed" && prev.phase !== "revealed" && prev.step === st.step) snd.reveal();
    if (!sl && ((st.phase === "locked" && prev.phase === "open") || (lastSec != null && lastSec > 0 && Room.remaining(st) != null && Room.remaining(st) <= 0))) snd.end();
    if (st.screen === "board" && prev.screen !== "board") snd.award();
    prev = { step: st.step, phase: st.phase, q: st.q, round: st.round, screen: st.screen, page: st.page, hien: st.hien };
  }
  setInterval(() => {
    const st = data.state;
    if (!st || st.phase !== "open" || st.sound === false) return (lastSec = null);
    const rem = Room.remaining(st);
    if (rem == null) return;
    const sec = Math.ceil(rem);
    if (sec !== lastSec && sec > 0 && sec <= 10) sec <= 5 ? snd.tickHi() : snd.tick();
    lastSec = sec;
  }, 200);
  // Nút bật âm thanh chỉ có ở phòng chờ (trong bố cục) và trong thanh ẩn hiện ra khi rê chuột: không đè lên nội dung bài
  function unlockBtn() {
    const cho = u.$(".lb-am", stage);
    if (IM || snd.ready || !cho || u.$("#unl", stage)) return;
    const b = document.createElement("button");
    b.id = "unl";
    b.className = "unlock";
    b.innerHTML = `${L360.icon("soundOn")} Bật âm thanh`;
    b.title = "Bấm để bật âm thanh đồng hồ và hiệu ứng";
    b.onclick = (e) => {
      e.stopPropagation();
      snd.unlock();
      snd.join();
      b.remove();
    };
    cho.appendChild(b);
  }
  if (!IM) document.addEventListener("pointerdown", () => (snd.unlock(), setTimeout(() => snd.ready && u.$("#unl", stage) && u.$("#unl", stage).remove(), 300)), { once: true });

  /* ---------- Vừa khung: chữ nội dung không nhỏ hơn 32 px (chú thích, nguồn 24 px) ----------
     Dài quá: thu gọn khoảng cách, bỏ phần phụ; vẫn dài thì giữ cỡ chữ và cuộn theo ý vừa hiện. */
  const PHU = "figcaption,.blk-cr,.q-src,.blk-cap,.mk-anh,.km-dl b,.vm-d small,.tiny,.gbadge,sup,sub,small,.anh-to,.m-nho,.web-side,.lb,.xh-p,svg,math,.chu-nho,.doan-tl,.km-vo small,.km-vo em,.km-vo i";
  function sanChu(root) {
    root.querySelectorAll("*").forEach((el) => {
      if (![...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim())) return;
      if (el.closest("svg,math,.lb-qr,.web-qr")) return;
      const min = el.closest(PHU) ? 24 : 32;
      if (parseFloat(getComputedStyle(el).fontSize) < min - 0.4) (el.style.fontSize = min + "px"), (el.dataset.minfs = "1");
    });
  }
  const boSan = (root) => root.querySelectorAll("[data-minfs]").forEach((e) => (e.style.removeProperty("font-size"), e.removeAttribute("data-minfs"), e.getAttribute("style") === "" && e.removeAttribute("style")));
  // Trang có hình bên cạnh chữ: chỉ cuộn cột chữ, hình đứng yên
  const cotCuon = (inner) => inner.querySelector(".sl-n .tr-hc:not(.tr-doc)>.tr-c") || inner.querySelector(".sl-c") || inner;
  // Hình dựng từ dữ liệu (lược đồ, đồ thị…): cao vừa đúng chỗ trống của trang, rộng theo tỉ lệ của hình
  function hinhVua(inner, o) {
    const ds = inner.querySelectorAll(".tr-h .kh-svg");
    if (ds.length !== 1) return;
    const s = ds[0];
    const vb = (s.getAttribute("viewBox") || "").split(/[ ,]+/).map(Number);
    if (!(vb[3] > 0)) return;
    const q = (x) => x.getBoundingClientRect();
    const cot = s.closest(".kh-than") || s.closest(".tr-h");
    const tl = q(o).height / o.clientHeight || 1;
    s.style.height = "";
    const cho = (q(o).bottom - q(s).top - (q(cot).bottom - q(s).bottom)) / tl - 6;
    s.style.height = Math.max(240, Math.min(cho, ((q(cot).width / tl - 30) * vb[3]) / vb[2], 680)) + "px";
  }
  function conTran(box, inner) {
    const o = inner.querySelector(".sl-n") || box;
    return !inner.classList.contains("gon2") && cotCuon(inner).scrollHeight > o.clientHeight + 2;
  }
  function vua(box, inner) {
    if (!box || !inner) return;
    boSan(inner);
    // Đang chạy hiệu ứng vào trang: đo ở vị trí cuối, không tính đoạn trượt
    inner.classList.add("do");
    inner.classList.remove("gon", "gon2");
    inner.style.transform = "";
    // Bài giảng: phần nội dung tự có khung riêng để cuộn
    const o = inner.querySelector(".sl-n") || box;
    const c = cotCuon(inner);
    c.style.transform = "";
    c.style.zoom = "";
    sanChu(inner);
    hinhVua(inner, o);
    const tran = () => c.scrollHeight > o.clientHeight + 2 || c.scrollWidth > o.clientWidth + 2;
    if (tran()) inner.classList.add("gon");
    if (tran()) inner.classList.add("gon2");
    // Trang kết quả ít phương án: các hàng cao lên cho cân với cột phải
    const hai = inner.querySelector(".mk-hai");
    if (hai) {
      const l = hai.querySelectorAll(":scope>.mk-tr>.mk-l>.mk").length;
      hai.style.setProperty("--sm", l || 1);
      hai.classList.toggle("cao", l > 0 && l < 5 && !tran());
      if (tran()) hai.classList.remove("cao");
    }
    // Cột phải của trang kết quả còn trống nhiều: chữ to hơn, đứng giữa theo chiều cao
    const ph = inner.querySelector(".mk-hai>.mk-ph");
    if (ph) {
      ph.classList.remove("to1", "to2", "to3");
      const tl = o.getBoundingClientRect().height / o.clientHeight || 1;
      const cao = o.clientHeight - (ph.parentElement.getBoundingClientRect().top - o.getBoundingClientRect().top) / tl;
      const can = () => (ph.lastElementChild.getBoundingClientRect().bottom - ph.firstElementChild.getBoundingClientRect().top) / tl; // chiều cao thật của nội dung
      if (ph.firstElementChild)
        for (const k of ["to3", "to2", "to1"]) {
          ph.classList.add(k);
          if (can() <= cao * (k === "to1" ? 0.98 : 0.8) && ph.scrollWidth <= ph.clientWidth + 2) break;
          ph.classList.remove(k);
        }
    }
    const sl = inner.querySelector(".sl-n");
    // Đoạn tư liệu ngắn: chữ to hơn cho cân với cột câu hỏi
    const hh = inner.querySelector(".kh-hai");
    const gn = hh && hh.querySelector(".kh-gn");
    if (gn) {
      // Phần giải nghĩa từ khó: đặt ở cột đang ngắn hơn
      const [than, cot] = [hh.querySelector(".kh-than"), hh.querySelector(".kh-cot")];
      gn.remove();
      (than.offsetHeight <= cot.offsetHeight ? than : cot).append(gn);
      inner.classList.remove("gon", "gon2");
      if (tran()) inner.classList.add("gon");
      if (tran()) inner.classList.add("gon2");
    }
    const tl = inner.querySelector(".kh-hai>.kh-than>.blk-quote blockquote");
    if (tl && !tran()) {
      const than = tl.closest(".kh-than");
      const cot = than.nextElementSibling;
      for (const z of [46, 42, 38]) {
        tl.style.setProperty("--qz", z + "px");
        if (!tran() && than.offsetHeight <= Math.max(cot.offsetHeight, o.clientHeight * 0.72)) break;
        tl.style.removeProperty("--qz");
      }
    }
    // Trang ghi vở ít chữ: chữ to hơn, dòng kẻ giãn theo để đầy trang
    const vo = inner.querySelector(".ghv");
    if (vo && !tran())
      for (const g of [68, 62, 56]) {
        vo.style.setProperty("--gd", g + "px");
        vo.classList.add("ghv-to");
        if (!tran()) break;
        vo.style.removeProperty("--gd");
        vo.classList.remove("ghv-to");
      }
    else if (sl && !tran() && !inner.querySelector(".tr-h,iframe,video")) {
      // Trang chỉ có chữ mà còn trống nhiều: phóng to cho dễ đọc từ cuối lớp
      for (const z of [1.3, 1.2, 1.1]) {
        c.style.zoom = z;
        if (c.getBoundingClientRect().height <= o.getBoundingClientRect().height * 0.94 && c.scrollWidth <= o.clientWidth / z + 2) break;
        c.style.zoom = "";
      }
    }
    cuon(inner);
    inner.classList.remove("do");
  }
  // Cuộn tới ý vừa hiện (hoặc theo nút cuộn của giáo viên)
  function cuon(inner) {
    const o = inner.querySelector(".sl-n") || u.$("#sm", stage);
    const c = cotCuon(inner);
    const thua = c.scrollHeight - o.clientHeight;
    o.classList.toggle("co-cuon", thua > 6);
    if (thua <= 6) return void (c.style.transform = "");
    const st = data.state || {};
    let y = 0;
    const m = c.querySelector(".nac-moi");
    if (m && !st.cuon) {
      const k = o.getBoundingClientRect().height / o.clientHeight || 1;
      const b = (m.getBoundingClientRect().bottom - c.getBoundingClientRect().top) / k;
      y = Math.max(0, Math.min(thua, b - o.clientHeight + 24));
    } else y = Math.max(0, Math.min(thua, (st.cuon || 0) * o.clientHeight * 0.6));
    c.style.transform = y ? `translateY(${-Math.round(y)}px)` : "";
    o.classList.toggle("con-duoi", y < thua - 6);
  }
  // Ảnh tải xong làm đổi chiều cao: căn lại khung để không bị cắt nội dung.
  let refit = 0;
  stage.addEventListener("load", (e) => {
    if (!e.target || e.target.tagName !== "IMG" || !e.target.closest("#smi") || refit) return;
    refit = requestAnimationFrame(() => {
      refit = 0;
      const st = data.state || {};
      const step = data.pub && data.pub.meta && data.pub.meta.steps[st.step];
      if (!step || step.type !== "video") vua(u.$("#sm", stage), u.$("#smi", stage));
      phongTo(st);
    });
  }, true);

  // Vẽ nội dung hoạt động: hoạt động thường thì dựng ra ngoài rồi ghép phần khác vào; video, vòng quay, trang web nhúng tự giữ trạng thái.
  const LIVE = ["video", "wheel", "web"];
  let sigOld = "";
  function paint(box, main, T, ctx) {
    const sig = JSON.stringify([ctx.step.id, ctx.key, ctx.mode, ctx.item, ctx.answer, ctx.subs, ctx.gsubs, ctx.featured, ctx.joinedCodes, ctx.groups, !!ctx.full, ctx.step.type === "expo" || ctx.step.groupMode ? [data.pub && data.pub.expo, data.pub && data.pub.awards, data.pub && data.pub.truong, data.gwork, data.roster] : 0, Object.assign({}, ctx.state, { v: 0, sound: 0, stepAt: 0, pageAt: 0, openedAt: 0, dur: 0, zoom: 0, rv: 0, cuon: 0, lockAt: 0, kcAt: 0 }), window.innerWidth]);
    if (sig === sigOld && main.firstChild) return cuon(main);
    const kc = ctx.step.id + (ctx.step.type === "slide" ? ":" + (ctx.state.page || 0) : "");
    const moi = main.dataset.step !== kc;
    sigOld = sig;
    if (LIVE.includes(ctx.step.type)) {
      if (moi) main.innerHTML = "";
      main.dataset.step = kc;
      T.screen(main, ctx);
      if (ctx.step.type !== "video") vua(box, main);
      return;
    }
    const tmp = document.createElement("div");
    T.screen(tmp, ctx);
    if (moi) main.replaceChildren(...tmp.childNodes);
    else {
      boSan(main);
      u.morph(main, tmp);
    }
    main.dataset.step = kc;
    L360.tiLeAnh(main);
    vua(box, main);
    // Phông chữ, ảnh tới muộn làm chữ dài ra: xem lại hai lần, còn tràn thì đo lại
    if (moi) [450, 1500].forEach((ms) => setTimeout(() => main.dataset.step === kc && conTran(box, main) && vua(box, main), ms));
  }
  // Màn chờ, tổng kết, xếp hạng: chỉ ghép khi nội dung khác
  function flat(box, main, name, fn) {
    const tmp = document.createElement("div");
    fn(tmp);
    if (main.dataset.step !== name) main.replaceChildren(...tmp.childNodes), (main._f = "");
    else if (main._f === tmp.innerHTML) return;
    const h = tmp.innerHTML;
    if (tmp.childNodes.length) boSan(main), u.morph(main, tmp);
    main._f = h || main._f;
    main.dataset.step = name;
    sigOld = "";
    vua(box, main);
  }
  let shown = "";
  const draw = () => {
    const meta = data.meta;
    if (!meta) {
      stage.innerHTML = `<div class="m-doi"><h1>Đang chờ phòng ${u.esc(R)}…</h1><p>Mở màn chiếu từ bảng điều khiển của thầy cô, trên máy đã đăng nhập.</p></div>`;
      return;
    }
    const pm = data.pub && data.pub.meta;
    const st = data.state || { step: -1 };
    ui.timerState = st;
    ui.timerPlan = pm ? { steps: pm.steps } : null;
    if (pm) {
      nhan = NL.gan(pm, stage);
    }
    if (!stage.querySelector(".m-dau"))
      stage.innerHTML = `<div class="m-nen"></div><div class="m-dai"></div><header class="m-dau"><span class="m-hieu"></span><h1 class="m-td"></h1><div class="m-phai"></div></header><main class="s-main m-than" id="sm"><div id="smi"></div></main><footer class="m-cuoi"></footer><div class="m-day"></div>`;
    sounds(st, pm);
    const box = u.$("#sm", stage);
    const main = u.$("#smi", box);
    const step = pm && st.step >= 0 ? pm.steps[st.step] : null;
    const joined = Room.joined(data);
    if (joined.length > joinedN && st.step < 0 && st.sound !== false) snd.join();
    joinedN = joined.length;
    const groups = meta.groups || [];
    const T = step ? L360.types[step.type] : null;
    const key = step ? L360.subKey(step, st) : null;
    const full = step && goi && goi.steps[st.step] && goi.steps[st.step].id === step.id ? goi.steps[st.step] : null;
    const ctx = step && {
      data: Object.assign({ subs: {}, gsubs: {}, roster: {}, pub: {} }, data),
      state: st,
      step,
      full,
      key,
      nhan,
      khongDiem: !!(meta.khongDiem || (pm && pm.khongDiem) || step.khongDiem),
      item: data.pub && data.pub.items && data.pub.items[key],
      answer: data.pub && data.pub.answers && data.pub.answers[key],
      subs: (data.subs && data.subs[key]) || {},
      gsubs: (data.gsubs && data.gsubs[key]) || {},
      joined: joined.length,
      joinedCodes: joined.map(([c]) => c),
      groups,
      goi,
      featured: data.pub && data.pub.featured && data.pub.featured[key],
      mode: st.screen === "live" ? "live" : "content",
      nameOf: (c) => (data.roster && data.roster[c] && data.roster[c].name) || c
    };
    // Nền tối khi cả lớp đang làm bài; nền sáng khi xem, nghe, chữa bài
    const lam = !!(step && st.phase === "open" && !step.noSubmit && !(T && T.nenSang) && !["board", "featured"].includes(st.screen));
    // Trang tên bài, mở mục: nền tối, tranh cửa vòm, không có dòng đầu trang (cùng kiểu với PowerPoint)
    const trangDau = !!(step && step.type === "slide" && full && L360.Nac.laDau((full.pages || [])[st.page || 0]));
    const cuoi = lam && step.type !== "video";
    stage.classList.toggle("toi", lam || trangDau);
    stage.classList.toggle("khong-dau", trangDau);
    stage.classList.toggle("co-cuoi", cuoi);
    stage.dataset.loai = step ? step.type : st.step < 0 ? "cho" : "het";
    dauTrang(meta, pm, st, step, T, ctx);
    if (cuoi) {
      const n = step.groupMode ? Object.keys(ctx.gsubs).length : Object.keys(ctx.subs).length;
      const tong = step.groupMode ? groups.length : Math.max(joined.length, n);
      put(u.$(".m-cuoi", stage), `<div class="mu-n"><b>${n}/${tong}</b><span>${step.groupMode ? "nhóm đã gửi" : "đã trả lời"}</span></div>${NL.tienDo(nhan, n, tong || 1, { kieu: "hang", dich: true })}`);
    } else put(u.$(".m-cuoi", stage), "");
    overlay();
    unlockBtn();
    const now = `${st.step}:${st.page || 0}:${st.q || 0}:${st.phase === "revealed"}`;
    if (now !== shown) {
      shown = now;
      main.classList.add("enter");
      clearTimeout(draw._t);
      draw._t = setTimeout(() => main.classList.remove("enter"), 900);
    }
    let den = u.$("#den", stage);
    if (st.den && !den) (den = document.createElement("div")), (den.id = "den"), stage.appendChild(den);
    if (!st.den && den) den.remove();
    if (st.step < 0) return flat(box, main, "~cho", (e) => lobby(e, meta, pm));
    if (!step) {
      if (main.dataset.step !== "~het" + (meta.sid || "")) (main.dataset.step = "~het" + (meta.sid || "")), (sigOld = ""), summary(main), vua(box, main);
      return;
    }
    if (st.screen === "board" && !ctx.khongDiem) return flat(box, main, "~hang", board);
    if (st.screen === "featured") return flat(box, main, "~noibat", (e) => featured(e, key));
    if (!T || !T.screen) return flat(box, main, "~" + step.id, (e) => (e.innerHTML = Man.mo(ctx)));
    paint(box, main, T, ctx);
    phongTo(st);
  };
  // Dựng xong là điền ngay giờ hiện tại (trước khi trình duyệt vẽ) – không lóe số tạm.
  const render = u.throttleRaf(() => {
    draw();
    L360.ui.tick();
  });

  // Bản thu nhỏ trên bảng điều khiển: cùng mã vẽ, cùng dữ liệu nên giống hệt màn chiếu; không tự nối máy chủ
  if (GUONG) {
    document.body.classList.add("guong");
    window.addEventListener("message", (e) => {
      const m = e.data || {};
      if (e.origin !== location.origin || e.source !== window.parent || m.type !== "l360-guong") return;
      if (m.goi) goi = m.goi;
      data = m.data || {};
      render();
    });
    // Chạm một hình ở đây là phóng to hình đó trên màn chiếu thật
    stage.addEventListener("click", (e) => {
      const w = e.target.closest && e.target.closest(".anh-w,#zo");
      window.parent.postMessage({ type: "l360-guong-bam", anh: w && w.id !== "zo" ? u.$$("#smi .anh-w", stage).indexOf(w) : -1, zo: !!(w && w.id === "zo") }, location.origin);
    });
    window.parent.postMessage({ type: "l360-guong-san-sang" }, location.origin);
    return;
  }

  // Xem trước trong trình soạn (manchieu.html?xem=1): nhận bài từ trang Soạn bài cùng địa chỉ, không đọc/ghi phòng học nào.
  if (XEM) {
    document.body.classList.add("xem");
    stage.classList.add("xem");
    window.addEventListener("message", (e) => {
      const m = e.data || {};
      if (e.origin !== location.origin || e.source !== window.parent || m.type !== "l360-xem") return;
      const Pack = L360.Pack;
      const p = Room.boGV(Pack.normalize(m.pack));
      const st = { step: m.step, page: m.page || 0, q: m.q || 0, round: 1, phase: "open", hien: 999, screen: "content", sound: false };
      const step = p.steps[m.step];
      const key = step && L360.subKey(step, st);
      if (step && L360.types[step.type] && L360.types[step.type].noSubmit) st.phase = "observe";
      goi = p;
      data = {
        meta: { title: p.title, className: "", classSize: 30, groups: Pack.groups(p, 4), khongDiem: Room.khongDiem(p) },
        state: st,
        roster: {},
        pub: { meta: Object.assign(Pack.publicMeta(p), { khongDiem: Room.khongDiem(p), nd: Room.ndCua(m.pack) }), items: step ? { [key]: Pack.publicItem(step, st) } : {} }
      };
      sigOld = "";
      render();
    });
    // Bấm vào nội dung trên khung xem trước: báo cho trình soạn mở đúng ô để sửa.
    stage.addEventListener("click", (e) => {
      e.preventDefault();
      const el = e.target;
      const fig = el.closest && el.closest(".blk-fig,.map-w");
      const text = el.tagName === "IMG" && fig ? "" : (el.textContent || "").trim().slice(0, 200);
      window.parent.postMessage({ type: "l360-xem-bam", text, img: el.tagName === "IMG" ? el.getAttribute("src") : "" }, location.origin);
    });
    window.parent.postMessage({ type: "l360-xem-san-sang" }, location.origin);
    return;
  }

  /* ---------- Thanh ẩn: rê chuột thì hiện, hai giây sau tự ẩn ---------- */
  const thanh = document.createElement("div");
  thanh.className = "m-an";
  thanh.innerHTML = `<button data-a="am">${L360.icon("soundOn")}<span>Bật âm thanh</span></button><button data-a="to">${L360.icon("maximize") || "⛶"}<span>Toàn màn hình</span></button>`;
  document.body.appendChild(thanh);
  let hen = 0;
  const hienThanh = () => {
    thanh.querySelector('[data-a="am"]').hidden = snd.ready;
    thanh.classList.add("on");
    clearTimeout(hen);
    hen = setTimeout(() => thanh.classList.remove("on"), 2000);
  };
  document.addEventListener("mousemove", hienThanh);
  thanh.addEventListener("click", (e) => {
    const b = e.target.closest("button");
    if (!b) return;
    if (b.dataset.a === "am") snd.unlock(), snd.join(), hienThanh();
    else if (document.fullscreenElement) document.exitFullscreen();
    else if (document.documentElement.requestFullscreen) document.documentElement.requestFullscreen().catch(() => {});
    b.blur();
  });

  /* ---------- Phím bấm, bút trình chiếu, chạm hình để phóng to ---------- */
  document.addEventListener("keydown", (e) => {
    if (!dk || !dk.data.state || e.ctrlKey || e.metaKey || e.altKey) return;
    L360.phimDay(e, dk, (t) => u.toast(t, "", 2200));
  });
  stage.addEventListener("click", (e) => {
    const w = e.target.closest && e.target.closest(".anh-w");
    if (!w || !dk || e.target.closest("#zo")) return;
    const i = u.$$("#smi .anh-w", stage).indexOf(w);
    if (i >= 0) dk.patchState({ zoom: i });
  });

  (async function init() {
    await S.ready;
    if (!R) {
      stage.innerHTML = `<div class="m-doi"><h1>Thiếu mã phòng</h1></div>`;
      return;
    }
    S.onSlow(`rooms/${R}`, (v) => {
      data = Room.sach(v, data);
      if (dk) dk.data = data;
      render();
      if (!goi && data.meta && !init._g) {
        init._g = true;
        S.get(`priv/${R}`)
          .then((x) => {
            if (!x || !x.pack) return;
            const p = L360.Pack.normalize(x.pack);
            dk = new Room.Host(R, p, null, { nghe: false });
            dk.data = data;
            goi = Room.boGV(p);
            render();
          })
          .catch(() => {});
      }
    }, 120);
  })();
})();
