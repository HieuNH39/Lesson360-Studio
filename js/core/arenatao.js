/* 360° Arena – tổ chức trò chơi: chọn cách tổ chức (hộp thoại) → chọn trò chơi (trang) → vào thẳng màn trò chơi; và trang giao bài về nhà.
   Mọi lựa chọn nằm trong hai đối tượng: o (cách tổ chức) và c (luật của phiên, lưu vào meta.cfg). */
(function () {
  const L360 = window.L360;
  const u = L360.u;
  const S = L360.store;
  const A = L360.Arena;
  const CD = L360.CD;
  const ic = L360.icon;
  const esc = u.esc;
  const T = (L360.ArenaTao = {});
  let E = {}; // { me, uid, root, go, fail } do js/pages/arena.js đưa vào
  let X = null; // bộ câu hỏi đang tổ chức
  T.init = (env) => (E = env);
  T.dang = () => X;

  /* ================= CÀI ĐẶT ================= */
  const DEF = {
    toc: { time: 30, show: 2, review: 2, shufQ: true, shufO: true, tg: "nhanh", lockQ: false, skip: true, guard: false, nv: 3, act: "bao", anon: false, calm: false, lb: true, exp: true, tf: "bo", total: 0, tries: 0, kc: "dua", gk: 4, va: 0, goal: 80, kho: "vua", manh: 20, team: 0, teamBy: "tong", pw: true, game: true, em: true, mh: false },
    thi: { time: 0, show: 0, review: 0, shufQ: true, shufO: true, lockQ: false, skip: false, guard: true, nv: 3, act: "bao", anon: false, calm: true, lb: false, exp: true, tf: "bo", total: 45, tries: 1 }
  };
  const NHA = { va: 99, show: 1, tg: "khong" };
  const CACH = {
    hs: ["Học sinh tự nhịp", "Mỗi em làm trên máy của mình, theo tốc độ riêng.", "mh-hs", "Luyện tập, thi đua", { mode: "toc", kind: "live", pace: "hs" }],
    gv: ["Giáo viên dẫn nhịp", "Cả lớp cùng một câu, xem biểu đồ rồi giảng.", "mh-gv", "Bài mới, chữa bài", { mode: "toc", kind: "live", pace: "gv" }],
    qr: ["Thẻ QR", "Học sinh giơ thẻ giấy, thầy cô quét bằng điện thoại.", "mh-qr", "Lớp không có máy", { mode: "toc", kind: "qr", pace: "gv" }]
  };
  // Gợi ý theo hoạt động trong tiến trình bài dạy
  const MUC = {
    khoi: ["Khởi động", "5 câu ngẫu nhiên, khoảng 5 phút", { mode: "toc", kind: "live", pace: "gv", n: 5 }, { kc: "dua", gk: 0, time: 20 }],
    kt: ["Hình thành kiến thức", "Từng câu một rồi giảng, không tính nhanh chậm", { mode: "toc", kind: "live", pace: "gv", n: 0 }, { kc: "dua", gk: 0, tg: "khong", pw: false }],
    ot: ["Luyện tập", "Làm lại câu sai đến khi cả lớp đạt mục tiêu", { mode: "toc", kind: "live", pace: "hs", n: 0 }, { kc: "dinh", gk: 4, va: 99, show: 1, tg: "khong" }],
    doi: ["Thi đua đội", "4 đội giành đất trên bản đồ", { mode: "toc", kind: "live", pace: "hs", n: 0 }, { kc: "dat", gk: 0, team: 4 }]
  };
  // Mỗi trò chơi kéo theo vài cài đặt cho hợp luật
  const hopLuat = (o, c) => {
    const home = o.kind === "home", qr = o.kind === "qr";
    if (o.mode !== "toc") return;
    if (qr && c.kc === "dinh") c.kc = "dua";
    if (!home) {
      if (["dat", "xay"].includes(c.kc) && !(Number(c.team) >= 2)) c.team = 4;
      if (c.kc === "keoco") ((c.team = 2), (c.teamBy = "tb"));
      if (["trum", "dinh", "tranh", "kho"].includes(c.kc)) c.team = 0;
      if (c.kc === "dinh") ((o.pace = "hs"), (c.tg = "khong"), (c.va = c.va || 99));
      if (o.pace === "gv") c.va = 0;
    }
    if (Number(c.va) && Number(c.show) === 0) c.show = 1;
  };
  const qrOk = (q) => q.type === "mcq" && q.opts.length <= 4; // thẻ QR có 4 cạnh A–D
  const pool = () => X.qs0.filter((q) => X.o.tags.has(q.tag || "") && (X.o.kind !== "qr" || qrOk(q)));
  const thi = () => X.o.mode === "thi";
  const home = () => X.o.kind === "home";
  const qr = () => X.o.kind === "qr";
  const gv = () => X.o.pace === "gv" && !home() && !thi();

  /** Chuẩn bị một bộ câu hỏi để tổ chức. Trả về false khi bộ chưa có câu nào dùng được. */
  T.prep = async (set, all, preset) => {
    const qs0 = all.filter((q) => !A.problem(q));
    if (!qs0.length) return u.toast("Bộ này chưa có câu nào đủ nội dung và đáp án.", "bad", 4500), false;
    const PP = L360.Ppct, nam = await PP.activeYear().catch(() => PP.yearNow());
    const [lops, tpl] = await Promise.all([L360.Lop.list(nam).catch(() => []), S.get(`arena/tpl/${E.uid}`).catch(() => null)]);
    const tags = [...new Set(qs0.map((q) => q.tag || ""))];
    const o = Object.assign({ mode: "toc", kind: "live", pace: "hs", cls: "", tags: new Set(tags), n: 0, title: set.title, the: 35, start: "", end: han(3).v, hen: "3" }, preset);
    try {
      o.th = localStorage.getItem("l360:ar-th") || "vutru";
    } catch (e) {}
    o.th = CD.get(o.th || "vutru").id;
    X = { set, all, qs0, bad: all.length - qs0.length, nam, lops, tpls: u.entries(tpl), tags, o, c: Object.assign({}, DEF[o.mode], o.kind === "home" && o.mode === "toc" ? NHA : {}) };
    return true;
  };
  const doi = (p, d) => {
    if (p.mode && p.mode !== X.o.mode) X.c = Object.assign({}, DEF[p.mode]);
    Object.assign(X.o, p);
    Object.assign(X.c, d || {});
  };
  const iso = (t) => new Date(t - new Date(t).getTimezoneOffset() * 60000).toISOString().slice(0, 16);
  // Hạn nộp chọn nhanh, đều chốt lúc 21:00
  const han = (d) => {
    const t = new Date();
    t.setDate(t.getDate() + d);
    t.setHours(21, 0, 0, 0);
    return { v: iso(t.getTime()), ok: t.getTime() > Date.now() + 18e5, t };
  };

  // Vẽ lại chỉ phần đã đổi (ảnh không nháy, ô đang gõ không mất), rồi đồng bộ giá trị các ô nhập
  const thay = (el, h) => {
    if (!el.firstElementChild) return void (el.innerHTML = h);
    const t = document.createElement("div");
    t.innerHTML = h;
    u.morph(el, t);
    u.$$("input[value]", el).forEach((x) => x.value !== x.getAttribute("value") && (x.value = x.getAttribute("value")));
    u.$$("input[type=checkbox]", el).forEach((x) => (x.checked = x.hasAttribute("checked")));
    u.$$("select", el).forEach((x) => (x.value = (x.querySelector("option[selected]") || x.options[0] || {}).value));
  };

  /* ---------- Ô điều khiển dùng chung: nhãn bên trái, nút bên phải ---------- */
  const hang = (lb, ctl, d = "", cls = "") => `<div class="gvs ${cls}"><div class="gvs-l"><b>${lb}</b>${d ? `<small>${d}</small>` : ""}</div><div class="gvs-c">${ctl}</div></div>`;
  const chon = (k, opts) => {
    const v = String(X.c[k]);
    if (!opts.some(([x]) => String(x) === v)) opts = [...opts, [X.c[k], k === "time" ? `${v} giây` : k === "total" ? `${v} phút` : v]];
    return `<select data-c="${k}" aria-label="Chọn">${opts.map(([x, t]) => `<option value="${x}" ${String(x) === v ? "selected" : ""}>${t}</option>`).join("")}</select>`;
  };
  const gat = (k) => `<button type="button" class="gat" role="switch" aria-checked="${!!X.c[k]}" data-g="${k}"><i></i></button>`;
  const vien = (k, opts, v) => `<div class="vien" role="group">${opts.map(([x, t]) => `<button type="button" data-v="${k}" data-x="${x}" class="${String(v) === String(x) ? "on" : ""}">${t}</button>`).join("")}</div>`;
  const DOI = (n0) => [...(n0 ? [[0, "Cá nhân"]] : []), ...[2, 3, 4, 5, 6].map((n) => [n, n])];
  // Mọi cài đặt có thể chỉnh. Mỗi mục tự biết khi nào nó có nghĩa.
  const MUCS = {
    cls: () => hang("Lớp", `<select id="cl" aria-label="Lớp"><option value="">${qr() ? "Không chọn, ghi theo số thẻ" : "Vào tự do bằng tên"}</option>${X.lops.map((l) => `<option value="${l.id}" ${X.o.cls === l.id ? "selected" : ""}>${esc(l.ten)} (${l.hs.length} em)</option>`).join("")}</select>`),
    the: () => qr() && !X.o.cls && hang("Số thẻ dùng", `<span class="buoc"><button type="button" data-b="the" data-d="-1" aria-label="Bớt">−</button><input id="the" type="number" min="1" max="60" value="${X.o.the}" aria-label="Số thẻ"><button type="button" data-b="the" data-d="1" aria-label="Thêm">+</button></span>`),
    n: () => {
      const N = pool().length;
      return hang("Số câu", `<span class="buoc"><button type="button" data-b="n" data-d="-1" aria-label="Bớt">−</button><input id="nq" type="number" min="1" max="${N}" value="${Math.min(X.o.n || N, N)}" aria-label="Số câu"><button type="button" data-b="n" data-d="1" aria-label="Thêm">+</button></span>`, X.o.n && X.o.n < N ? `Lấy ngẫu nhiên trong ${N} câu` : `Dùng cả ${N} câu`);
    },
    time: () => !thi() && !qr() && hang("Thời gian mỗi câu", chon("time", [[0, "Không hẹn giờ"], ...[10, 15, 20, 30, 45, 60, 90, 120, 180].map((x) => [x, `${x} giây`])])),
    phut: () => thi() && hang("Thời gian làm bài", chon("total", [[0, "Không giới hạn"], ...[10, 15, 30, 45, 50, 60, 90, 120].map((x) => [x, `${x} phút`])])),
    team: () => !thi() && !home() && ["dua", "dat", "xay"].includes(X.c.kc) && hang("Chơi theo đội", vien("team", DOI(X.c.kc === "dua"), X.c.team), X.c.kc === "dua" ? "" : "Học sinh được chia đều vào các đội"),
    teamBy: () => X.c.kc === "dua" && Number(X.c.team) > 0 && !thi() && !home() && hang("Điểm của đội", chon("teamBy", [["tong", "Cộng điểm các bạn"], ["tb", "Trung bình (đội lệch người)"]])),
    kho: () => X.c.kc === "trum" && !thi() && !home() && hang(`Độ khó của ${esc(A.TRUM[X.o.th] || "trùm")}`, chon("kho", [["de", "Dễ, lớp đúng khoảng 45%"], ["vua", "Vừa, khoảng 60%"], ["kho", "Khó, khoảng 75%"]])),
    goal: () => X.c.kc === "dinh" && !thi() && !home() && hang("Mục tiêu cả lớp", chon("goal", [60, 70, 80, 90, 100].map((x) => [x, `${x}% nội dung`]))),
    anh: () => X.c.kc === "tranh" && !thi() && !home() && `${hang("Bức tranh bí ẩn", `${X.o.img ? `<img class="anh-n" src="${X.o.img}" alt="Ảnh bí ẩn">` : ""}<label class="btn sm">${X.o.img ? "Đổi ảnh" : "Chọn ảnh"}<input type="file" id="anh" accept="image/*" hidden></label>`, X.o.img ? "" : "Chưa chọn thì dùng một cảnh có sẵn")}${hang("Đáp án bức tranh", `<input id="kw" maxlength="60" placeholder="VD: Kim tự tháp Khê-ốp" value="${esc(X.o.kw || "")}" aria-label="Đáp án của bức tranh">`)}${hang("Số mảnh", chon("manh", [[12, "12"], [20, "20"], [30, "30"]]))}`,
    total: () => !thi() && !home() && !gv() && !qr() && hang("Tự kết thúc sau", chon("total", [[0, "Không hẹn"], ...[3, 5, 7, 10, 15, 20, 30].map((x) => [x, `${x} phút`])])),
    va: () => !thi() && !gv() && !qr() && hang("Làm lại câu sai", chon("va", [[0, "Không"], [1, "Một vòng, được nửa điểm"], [99, "Đến khi đúng hết"]])),
    tries: () => !gv() && !qr() && !(Number(X.c.va) && !thi()) && (home() || !thi()) && hang("Làm lại cả bài", chon("tries", home() ? [[1, "Chỉ 1 lần"], [2, "2 lần"], [3, "3 lần"], [0, "Không giới hạn"]] : [[0, "Không giới hạn"], [2, "Thêm 1 lần"], [3, "Thêm 2 lần"], [1, "Không"]])),
    th: () => !thi() && !X.c.calm && `<div class="gvs doc"><div class="gvs-l"><b>Chủ đề</b><small>${CD.get(X.o.th).ten}</small></div><div class="ths">${CD.LS.map((t) => `<button type="button" data-th="${t.id}" class="${X.o.th === t.id ? "on" : ""}" title="${t.ten}" aria-label="Chủ đề ${t.ten}" aria-pressed="${X.o.th === t.id}"><img src="${CD.thumb(t.id)}" alt="" loading="lazy"></button>`).join("")}</div><button type="button" class="nhac" id="nhac">${CD.playing ? "⏸ Dừng nhạc" : "♪ Nghe thử nhạc"}</button></div>`,
    // --- cài đặt thêm
    gk: () => !thi() && !gv() && !qr() && (home() || CHOI.includes(X.c.kc)) && hang("Lượt chơi trò chơi", chon("gk", [[0, "Không, chỉ trả lời câu hỏi"], [3, "Sau mỗi 3 câu"], [4, "Sau mỗi 4 câu"], [5, "Sau mỗi 5 câu"], [6, "Sau mỗi 6 câu"], [8, "Sau mỗi 8 câu"]]), "Học sinh điều khiển nhân vật khoảng 40 giây rồi làm tiếp. Điểm trò chơi không tính vào điểm bài làm"),
    canh: () => gv() && hang("Cảnh trên màn chiếu", chon("kc", Object.keys(A.KC).filter((k) => k !== "dinh").map((k) => [k, A.KC[k].ten])), "Hiện giữa các câu, chuyển động theo kết quả của lớp"),
    title: () => hang("Tên phiên", `<input id="tt" maxlength="120" value="${esc(X.o.title)}" aria-label="Tên phiên">`),
    pv: () => X.tags.length > 1 && `<div class="gvs doc"><div class="gvs-l"><b>Phạm vi câu hỏi</b><small>${X.o.tags.size}/${X.tags.length} phần, ${pool().length} câu</small></div><div class="pv">${X.tags.map((t, i) => `<label class="ar-ck"><input type="checkbox" data-tag="${i}" ${X.o.tags.has(t) ? "checked" : ""}><span>${esc(t || "Chưa gắn nhãn")} <small>${X.qs0.filter((q) => (q.tag || "") === t).length} câu</small></span></label>`).join("")}</div></div>`,
    shufQ: () => !gv() && !qr() && hang("Đảo thứ tự câu", gat("shufQ")),
    shufO: () => !gv() && !qr() && hang("Đảo thứ tự phương án", gat("shufO")),
    skip: () => !thi() && !gv() && !qr() && hang("Cho để câu lại làm sau", gat("skip")),
    tf: () => !qr() && hang("Điểm câu Đúng/Sai 4 ý", chon("tf", [["bo", "Theo Bộ GD&ĐT (0,1 – 0,25 – 0,5 – 1)"], ["deu", "Mỗi ý bằng nhau"]])),
    tg: () => !thi() && !qr() && hang("Cách tính điểm", chon("tg", [["nhanh", "Đúng và nhanh thì nhiều điểm"], ["khong", "Chỉ tính đúng, không tính nhanh"], ["khoa", "Hết giờ thì khoá câu"]])),
    show: () => !thi() && !qr() && hang("Sau mỗi câu", chon("show", [[2, "Hiện đáp án đúng"], [1, "Chỉ báo đúng, sai"], [0, "Không báo"]])),
    exp: () => hang("Hiện giải thích đáp án", gat("exp")),
    review: () => !qr() && hang("Khi phiên kết thúc", chon("review", [[2, "Cho xem đề và đáp án"], [1, "Chỉ cho xem đề"], [0, "Không cho xem"]])),
    pw: () => !thi() && !gv() && !qr() && hang("Vật phẩm trong trận", gat("pw"), "Đúng 2 câu nhận 1 món: 50:50, sai được chọn lại, nhân đôi, cộng 300 điểm"),
    em: () => !thi() && !home() && !qr() && hang("Thả biểu cảm", gat("em"), "Học sinh thả tim, vỗ tay… bay lên màn chiếu và máy các bạn"),
    game: () => !thi() && !qr() && hang("Trò chơi nhỏ khi chờ", gat("game"), "Mở khi học sinh đã nộp bài"),
    mh: () => !thi() && !home() && !qr() && hang("Nhạc trên máy học sinh", gat("mh"), "Mặc định nhạc chỉ phát ở màn chiếu"),
    lb: () => !thi() && hang("Bảng xếp hạng", gat("lb")),
    anon: () => !qr() && hang("Tên ẩn danh trên bảng xếp hạng", gat("anon")),
    calm: () => !thi() && hang("Giao diện nghiêm túc", gat("calm"), "Tắt cảnh nền, hiệu ứng và âm thanh"),
    guard: () => !qr() && hang("Giám sát màn hình", gat("guard"), "Bắt buộc toàn màn hình, báo khi học sinh rời màn hình"),
    nv: () => !qr() && X.c.guard && hang("Số lần rời cho phép", chon("nv", [1, 2, 3, 4, 5, 8, 10].map((x) => [x, `${x} lần`]))),
    act: () => !qr() && X.c.guard && hang("Khi vượt quá", chon("act", [["bao", "Báo cho giáo viên"], ["khoa", "Khoá bài, chờ giáo viên mở"], ["nop", "Tự nộp bài"]]))
  };
  const ds = (l) => l.map((k) => MUCS[k]() || "").join("");

  /** Gắn sự kiện cho các ô cài đặt trong el; ve() vẽ lại sau khi đổi. */
  function gan(el, ve) {
    const { o } = X;
    u.$$("[data-c]", el).forEach((x) => (x.onchange = () => ((X.c[x.dataset.c] = ["act", "tf", "tg", "teamBy", "kho", "kc"].includes(x.dataset.c) ? x.value : Math.max(0, Number(x.value) || 0)), ve())));
    u.$$("[data-g]", el).forEach((b) => (b.onclick = () => ((X.c[b.dataset.g] = !X.c[b.dataset.g]), ve())));
    u.$$('[data-v="team"]', el).forEach((b) => (b.onclick = () => ((X.c.team = Number(b.dataset.x)), ve())));
    u.$$("[data-th]", el).forEach((b) => (b.onclick = () => {
      o.th = b.dataset.th;
      if (CD.playing) CD.music(o.th, 0.4);
      try {
        localStorage.setItem("l360:ar-th", o.th);
      } catch (e) {}
      ve();
    }));
    const $ = (s) => u.$(s, el), so = (i, k, min, max) => {
      const e = $(i);
      if (!e) return;
      const set = (v) => ((o[k] = Math.max(min, Math.min(max(), Math.round(Number(v)) || min))), ve());
      e.onchange = () => set(e.value);
      u.$$(`[data-b="${k}"]`, el).forEach((b) => (b.onclick = () => set((Number(e.value) || 0) + Number(b.dataset.d))));
    };
    so("#nq", "n", 1, () => pool().length);
    so("#the", "the", 1, () => 60);
    if ($("#cl")) $("#cl").onchange = (e) => ((o.cls = e.target.value), ve());
    if ($("#tt")) $("#tt").oninput = (e) => (o.title = e.target.value);
    if ($("#kw")) $("#kw").oninput = (e) => (o.kw = e.target.value);
    if ($("#nhac")) $("#nhac").onclick = () => (CD.playing ? CD.stop() : CD.music(o.th, 0.4), ve());
    if ($("#anh")) $("#anh").onchange = async (e) => {
      try {
        o.img = await A.shrink(e.target.files[0], 1280);
      } catch (er) {
        return E.fail(er, "Không đọc được ảnh này.");
      }
      ve();
    };
    u.$$("[data-tag]", el).forEach((x) => (x.onchange = () => {
      const t = X.tags[x.dataset.tag];
      x.checked ? o.tags.add(t) : o.tags.delete(t);
      o.n = 0;
      ve();
    }));
  }

  /* ================= CHẾ ĐỘ PHIÊN: tranh, màu, cài đặt đi kèm ================= */
  // [tên, câu mô tả, tranh nhân vật, cảnh nền, màu 1, màu 2]
  const DO = {
    thidau: ["Thi đấu", "Mỗi em làm theo nhịp của mình. Đúng và nhanh thì lên hạng.", "thidau", "neon", "#7C3AED", "#D6249F"],
    dinh: ["Leo đỉnh", "Câu sai được làm lại tới khi nắm chắc. Cả lớp cùng lên đỉnh núi.", "dinh", "noel", "#0891D1", "#0D7A6B"],
    tro: ["Trò chơi", "Trả lời vài câu rồi điều khiển nhân vật chơi một lượt.", "dua", "fpt", "#FF9A1F", "#E3123F"],
    thi: ["Phòng Thi", "Một đồng hồ chung, làm toàn màn hình, rà soát rồi mới nộp.", "thi", "vutru", "#2446C7", "#3A1B8F"],
    doi: ["Thi đua đội", "Chia lớp thành 2 đến 6 đội, cộng điểm cho đội mình.", "doi", "rung", "#16A34A", "#0B7C74"],
    gv: ["Giáo viên dẫn nhịp", "Cả lớp cùng một câu, xem kết quả rồi thầy cô giảng.", "gv", "fpt", "#0EA5A4", "#1D4ED8"],
    qr: ["Thẻ QR", "Học sinh giơ thẻ giấy, thầy cô quét bằng điện thoại.", "gv", "aicap", "#D97706", "#9A3412"],
    nha: ["Giao về nhà", "Đặt hạn nộp, học sinh vào bằng link hoặc mã.", "nha", "kinhbac", "#8B5CF6", "#DB2777"],
    nhap: ["Tải tệp lên", "Word, PDF, Excel. Tự tách câu và nhận đáp án.", "nhap", "fpt", "#FF9A1F", "#E3123F"],
    soan: ["Soạn từng câu", "Đủ dạng câu, nhìn như trên máy học sinh.", "soan", "kinhbac", "#7C3AED", "#C026A3"],
    khotr: ["Kho của trường", "Bộ câu hỏi đồng nghiệp đã chia sẻ.", "khotr", "bien", "#0891D1", "#1D4ED8"],
    dua: ["Đường đua", A.KC.dua.mo, "dua", "fpt", "#FF9A1F", "#E3123F"],
    trum: ["Đánh trùm", A.KC.trum.mo, "trum", "trungthu", "#8B1FA9", "#C2185B"],
    kho: ["Săn kho báu", A.KC.kho.mo, "kho", "bien", "#0EA5E9", "#0F5FC2"],
    keoco: ["Kéo co", A.KC.keoco.mo, "keoco", "rung", "#F0479B", "#7C3AED"],
    xay: ["Xây thành", A.KC.xay.mo, "xay", "kinhbac", "#F2741B", "#A83A10"],
    dat: ["Chiếm đất", A.KC.dat.mo, "dat", "aicap", "#22B455", "#0B7FA8"],
    tranh: ["Mảnh ghép", A.KC.tranh.mo, "tranh", "tet", "#A855F7", "#E0368C"]
  };
  // Trò chơi học sinh tự điều khiển nhân vật; các trò còn lại diễn ra trên màn chiếu theo số câu đúng
  const CHOI = ["dua", "trum", "dinh"];
  const TROS = ["dua", "trum", "kho", "keoco", "xay", "dat", "tranh"];
  const LIVE = { mode: "toc", kind: "live", pace: "hs" };
  const DI = {
    thidau: [LIVE, { kc: "dua", gk: 0, team: 0, va: 0, tg: "nhanh", show: 2 }],
    dinh: [LIVE, { kc: "dinh", gk: 4, va: 99, tg: "khong", show: 1 }],
    doi: [LIVE, { kc: "dua", gk: 0, team: 4, va: 0, tg: "nhanh", show: 2 }],
    thi: [{ mode: "thi", kind: "live", pace: "hs" }, {}],
    gv: [CACH.gv[4], { kc: "dua", gk: 0, team: 0, va: 0, tg: "nhanh", show: 2 }],
    qr: [CACH.qr[4], { kc: "dua", gk: 0, team: 0 }]
  };
  const tenDo = () => (home() ? "nha" : thi() ? "thi" : qr() ? "qr" : gv() ? "gv" : X.c.kc === "dinh" ? "dinh" : X.c.kc !== "dua" ? X.c.kc : Number(X.c.gk) ? "dua" : Number(X.c.team) ? "doi" : "thidau");
  // Một ô chế độ: khung nghiêng, cảnh nền, nhóm nhân vật đứng ở mép dưới
  const oDo = (k, thuoc, o = {}) => {
    const [ten, mo, tr, nen, n1, n2] = DO[k];
    return `<button type="button" class="do ${o.cls || ""}" ${thuoc} style="--n1:${n1};--n2:${n2};--nen:url(../arena/${nen}.webp)"><span class="do-n"><span class="do-r"></span><span class="do-t">${o.logo ? `<img class="do-l" src="${A.LGO(k)}" alt="${ten}">` : `<b>${ten}</b>`}<span>${mo}</span>${o.nhan ? `<em>${o.nhan}</em>` : ""}</span><img class="do-p" src="assets/arena/tr-${tr}.webp" alt=""></span></button>`;
  };

  T.o = oDo;

  /* ---------- Thẻ mục của trang cài đặt ---------- */
  const TAB = {
    quan: ["Tổng quan", ["title", "cls", "the", "n", "pv", "time", "phut", "team", "teamBy", "canh", "kho", "goal", "anh", "total", "skip", "anon"]],
    lam: ["Luyện chắc", ["va", "tries", "show", "exp", "tf", "review"]],
    choi: ["Trò chơi hoá", ["gk", "th", "tg", "lb", "pw", "em", "game", "mh", "calm"]],
    gian: ["Chống gian lận", ["guard", "nv", "act", "shufQ", "shufO"]],
    mau: ["Mẫu của tôi", []]
  };
  const mau = () => `${X.tpls.length ? X.tpls.map(([k, x]) => `<div class="gvs"><div class="gvs-l"><b>${esc(x.ten)}</b><small>${x.mode === "thi" ? "Phòng Thi" : x.kind === "home" ? "Về nhà" : (A.KC[(x.c || {}).kc] || A.KC.dua).ten}</small></div><div class="gvs-c"><button class="btn sm" data-tpl="${k}">Áp dụng</button><button class="btn sm ghost" data-xoa="${k}" aria-label="Xoá mẫu">Xoá</button></div></div>`).join("") : `<p class="muted">Chưa có mẫu nào. Đặt tên rồi lưu cài đặt hiện tại để lần sau dùng lại.</p>`}<form class="mau-f"><input id="mten" maxlength="40" placeholder="Tên mẫu, ví dụ: Khởi động 5 phút" aria-label="Tên mẫu"><button class="btn primary">Lưu cài đặt này thành mẫu</button></form>`;

  /** Trang cài đặt chung cho mọi chế độ. dau: phần đầu thẻ Tổng quan; nut: chữ trên nút chính. */
  let tabMo = "quan";
  function caiDat(el, { dau, nut, lui, luiTen, ganThem }) {
    tabMo = "quan";
    const ve = () => {
      hopLuat(X.o, X.c);
      const k = tenDo(), [ten, mo, tr, nen, n1, n2] = DO[k], N = pool().length;
      const tb = Object.keys(TAB).filter((x) => x === "mau" || TAB[x][1].some((y) => MUCS[y]()));
      if (!tb.includes(tabMo)) tabMo = tb[0];
      const nd = tabMo === "mau" ? mau() : `${tabMo === "quan" && dau ? dau() : ""}${ds(TAB[tabMo][1].filter((x) => !(tabMo === "quan" && dau && x === "title")))}`;
      thay(el, `<div class="cd" style="--n1:${n1};--n2:${n2};--nen:url(../arena/${nen}.webp)">
        <header class="cd-h"><a class="cd-v" href="${lui}" aria-label="${luiTen}">‹ ${luiTen}</a><div class="cd-t"><h1>${ten}</h1><p>${mo}</p><small>${esc(X.set.title)} · ${Math.min(X.o.n || N, N)} câu${X.bad ? ` · ${X.bad} câu chưa hoàn chỉnh không đưa vào` : ""}</small></div><img class="cd-p" src="assets/arena/tr-${tr}.webp" alt=""><button class="nut cd-ok" data-ok ${N ? "" : "disabled"}>${nut}</button></header>
        <section class="cd-b"><nav class="cd-n" role="tablist">${tb.map((x) => `<button role="tab" aria-selected="${tabMo === x}" class="${tabMo === x ? "on" : ""}" data-t="${x}">${TAB[x][0]}</button>`).join("")}</nav><div class="cd-m">${qr() ? `<p class="ar-note">Dùng được <b>${N}</b>/${X.qs0.length} câu (câu một đáp án đúng, tối đa 4 phương án). <a href="#/the${X.o.cls ? "/" + X.o.cls : ""}" target="_blank">In bộ thẻ</a></p>` : ""}${nd}</div>
        <footer class="cd-f">${thi() || home() || qr() ? "<span></span>" : `<button class="btn ghost" data-luat>Xem luật chơi</button>`}<button class="nut" data-ok ${N ? "" : "disabled"}>${nut}</button></footer></section></div>`);
      u.$$("[data-t]", el).forEach((b) => (b.onclick = () => ((tabMo = b.dataset.t), ve())));
      u.$$("[data-ok]", el).forEach((b) => (b.onclick = (e) => tao(e.currentTarget, ve)));
      if (u.$("[data-luat]", el)) u.$("[data-luat]", el).onclick = luat;
      gan(el, ve);
      if (ganThem) ganThem(el, ve);
      u.$$("[data-tpl]", el).forEach((b) => (b.onclick = () => {
        const x = X.tpls.find(([z]) => z === b.dataset.tpl)[1];
        if ((x.kind === "home") !== home()) return u.toast(home() ? "Mẫu này dùng cho phiên trên lớp." : "Mẫu này dùng cho bài về nhà.", "bad");
        Object.assign(X.o, { mode: x.mode, kind: x.kind, pace: x.pace });
        X.c = Object.assign({}, DEF[x.mode], x.c);
        tabMo = "quan";
        ve();
        u.toast(`Đã áp dụng mẫu ${x.ten}.`, "ok");
      }));
      u.$$("[data-xoa]", el).forEach((b) => (b.onclick = () => S.remove(`arena/tpl/${E.uid}/${b.dataset.xoa}`).then(() => ((X.tpls = X.tpls.filter(([z]) => z !== b.dataset.xoa)), ve())).catch(E.fail)));
      const f = u.$(".mau-f", el);
      if (f) f.onsubmit = async (e) => {
        e.preventDefault();
        const t = u.$("#mten", el).value.trim();
        if (!t) return u.$("#mten", el).focus();
        const v = { ten: t, mode: X.o.mode, kind: X.o.kind, pace: X.o.pace, c: X.c }, z = u.uid(10);
        await S.set(`arena/tpl/${E.uid}/${z}`, JSON.parse(JSON.stringify(v))).then(() => (X.tpls.push([z, v]), ve())).catch(E.fail);
      };
    };
    ve();
  }
  const luat = () => {
    const k = X.c.kc;
    u.modal(`<div class="lu" style="--n1:${DO[k][4]};--n2:${DO[k][5]}"><img src="${A.LGO(k)}" alt=""><h2>Luật chơi ${A.KC[k].ten}</h2><ol>${A.KC[k].luat.map((x) => `<li>${x}</li>`).join("")}${CHOI.includes(k) && Number(X.c.gk) && !gv() ? `<li>Cứ ${X.c.gk} câu, em được chơi một lượt. Mỗi câu đúng cho thêm một mạng.</li>` : ""}</ol></div>`);
  };

  /* ================= BƯỚC 1: AI GIỮ NHỊP ================= */
  T.hop = async (set, all) => {
    if (!(await T.prep(set, all))) return;
    const m = u.modal(`<div class="tch"><h2>Bắt đầu ngay</h2><p class="muted">${esc(set.title)} · ${X.qs0.length} câu${X.bad ? ` · <span class="ar-bad">${X.bad} câu chưa hoàn chỉnh nên không đưa vào</span>` : ""}</p>
      <div class="tch-2">${[["hs", "Học sinh tự làm", "Mỗi em một máy, làm theo nhịp riêng. Có thi đấu, trò chơi, thi đua đội, kiểm tra.", "thidau"], ["gv", "Giáo viên dẫn nhịp", "Cả lớp cùng một câu trên màn chiếu. Hợp dạy bài mới và chữa bài.", "gv"]].map(([k, t, d, tr]) => `<button data-k="${k}" style="--n1:${DO[tr][4]};--n2:${DO[tr][5]};--nen:url(../arena/${DO[tr][3]}.webp)"><span class="tch-i"><img src="assets/arena/tr-${tr}.webp" alt=""></span><b>${t}</b><span>${d}</span></button>`).join("")}</div>
      <div class="tch-g"><button data-k="qr">Lớp không có máy: dùng thẻ QR</button><button data-k="nha">Giao về nhà</button></div></div>`, { wide: true });
    const id = set.id || "tam";
    u.$$("[data-k]", m.el).forEach((b) => (b.onclick = () => {
      const k = b.dataset.k;
      m.close();
      if (k === "nha") return E.go(`#/giao/${id}`);
      if (k === "hs") return E.go(`#/tochuc/${id}`);
      doi(...DI[k]);
      E.go(`#/tochuc/${id}/cai`);
    }));
  };

  /* ================= BƯỚC 2: CHỌN CHẾ ĐỘ, BƯỚC 3: CÀI ĐẶT ================= */
  // Mở trang: nếu vừa tải lại trang thì đọc lại bộ câu hỏi theo mã
  async function mo(id, nha) {
    if (X && (X.set.id || "tam") === id) return (X.o.kind === "home") === nha || (nha ? doi({ mode: "toc", kind: "home", pace: "hs" }, NHA) : doi({ kind: "live" }, { va: 0, show: 2, tg: "nhanh" })), true;
    if (id === "tam") return E.go("#/"), false;
    const [info, qs] = await Promise.all([S.get(`arena/sets/${E.uid}/l/${id}`), S.get(`arena/sets/${E.uid}/q/${id}`)]).catch((e) => (E.fail(e, "Chưa tải được bộ câu hỏi."), [null, null]));
    if (!info || !(await T.prep(Object.assign({ id }, info), u.vals(qs).map(A.norm), nha ? { kind: "home" } : null))) return E.go("#/"), false;
    return true;
  }
  T.trang = async (id, buoc) => {
    E.root().innerHTML = "";
    if (!(await mo(id, false))) return;
    const el = E.root(), toi = (p, d) => (doi(p, d), E.go(`#/tochuc/${id}/cai`));
    if (buoc === "cai") return caiDat(el, { nut: "Bắt đầu", lui: gv() || qr() ? "#/" : TROS.includes(tenDo()) ? `#/tochuc/${id}/tro` : `#/tochuc/${id}`, luiTen: gv() || qr() ? "Thư viện" : "Đổi chế độ" });
    if (buoc === "tro") {
      el.innerHTML = `<div class="cs-h"><a class="cd-v" href="#/tochuc/${id}">‹ Đổi chế độ</a><h1>Chọn một trò chơi</h1><p>${esc(X.set.title)}</p></div><div class="dos tros7">${TROS.map((k) => oDo(k, `data-tro="${k}"`, { logo: 1, nhan: CHOI.includes(k) ? "Học sinh điều khiển nhân vật" : "Cả lớp chơi trên màn chiếu" })).join("")}</div>`;
      u.$$("[data-tro]", el).forEach((b) => (b.onclick = () => {
        const k = b.dataset.tro;
        toi(LIVE, { kc: k, gk: CHOI.includes(k) ? 4 : 0, team: 0, teamBy: "tong", va: 0, tg: "nhanh", show: 2 });
      }));
      return;
    }
    el.innerHTML = `<div class="cs-h"><a class="cd-v" href="#/">‹ Thư viện</a><h1>Chọn chế độ phiên</h1><p>${esc(X.set.title)} · ${X.qs0.length} câu</p></div>
      <div class="dos">${["thidau", "dinh", "tro"].map((k) => oDo(k, `data-do="${k}"`, { cls: "cao" })).join("")}${["thi", "doi"].map((k) => oDo(k, `data-do="${k}"`, { cls: "det" })).join("")}</div>
      <div class="tch-g"><span>Theo hoạt động của bài dạy</span>${Object.keys(MUC).map((k) => `<button data-muc="${k}" title="${MUC[k][1]}">${MUC[k][0]}</button>`).join("")}</div>`;
    u.$$("[data-do]", el).forEach((b) => (b.onclick = () => (b.dataset.do === "tro" ? E.go(`#/tochuc/${id}/tro`) : toi(...DI[b.dataset.do]))));
    u.$$("[data-muc]", el).forEach((b) => (b.onclick = () => toi(MUC[b.dataset.muc][2], MUC[b.dataset.muc][3])));
  };

  /* ================= GIAO BÀI VỀ NHÀ ================= */
  const KIEU = { luyen: ["Luyện tập", "Câu sai được làm lại đến khi đúng hết.", { mode: "toc" }, NHA], diem: ["Tính điểm", "Làm một lượt, có điểm, vật phẩm và xu thưởng.", { mode: "toc" }, { va: 0, show: 2, tg: "nhanh", tries: 1 }], thi: ["Bài kiểm tra", "Tính giờ cả bài, không báo đúng sai khi làm.", { mode: "thi" }, {}] };
  T.giao = async (id) => {
    E.root().innerHTML = "";
    if (!(await mo(id, true))) return;
    const HAN = [["0", "Tối nay", 0], ["1", "Tối mai", 1], ["3", "3 ngày", 3], ["7", "1 tuần", 7], ["14", "2 tuần", 14]].filter(([, , d]) => han(d).ok);
    if (!X.o.kieu) X.o.kieu = thi() ? "thi" : Number(X.c.va) ? "luyen" : "diem";
    const dau = () => {
      const o = X.o, t = new Date(o.end);
      return `<div class="kieu">${Object.keys(KIEU).map((k) => `<button type="button" data-kieu="${k}" class="${o.kieu === k ? "on" : ""}" aria-pressed="${o.kieu === k}"><b>${KIEU[k][0]}</b><span>${KIEU[k][1]}</span></button>`).join("")}</div>${hang("Hạn nộp", `<div class="vien">${HAN.map(([k, x]) => `<button type="button" data-han="${k}" class="${o.hen === k ? "on" : ""}">${x}</button>`).join("")}<button type="button" data-han="khac" class="${o.hen === "khac" ? "on" : ""}">Chọn ngày</button></div>`, o.hen === "khac" ? "" : `${u.fmtDateTime(t.getTime())}`)}${o.hen === "khac" ? hang("Ngày giờ hết hạn", `<input type="datetime-local" id="de" value="${o.end}" aria-label="Hạn nộp">`) : ""}${hang("Bắt đầu", `<div class="vien"><button type="button" data-bd="0" class="${o.start ? "" : "on"}">Ngay bây giờ</button><button type="button" data-bd="1" class="${o.start ? "on" : ""}">Hẹn giờ</button></div>${o.start ? `<input type="datetime-local" id="ds" value="${o.start}" aria-label="Giờ bắt đầu">` : ""}`)}${hang("Cho nộp muộn", gat("late"), "Bài nộp sau hạn vẫn được nhận và ghi chú")}${MUCS.title()}`;
    };
    caiDat(E.root(), {
      dau, nut: "Giao bài", lui: "#/", luiTen: "Thư viện",
      ganThem: (el, ve) => {
        const o = X.o;
        u.$$("[data-kieu]", el).forEach((b) => (b.onclick = () => ((o.kieu = b.dataset.kieu), doi(KIEU[o.kieu][2], KIEU[o.kieu][3]), ve())));
        u.$$("[data-han]", el).forEach((b) => (b.onclick = () => ((o.hen = b.dataset.han), o.hen !== "khac" && (o.end = han(Number(o.hen)).v), ve())));
        u.$$("[data-bd]", el).forEach((b) => (b.onclick = () => ((o.start = b.dataset.bd === "1" ? iso(Date.now() + 36e5) : ""), ve())));
        if (u.$("#de", el)) u.$("#de", el).onchange = (e) => e.target.value && ((o.end = e.target.value), ve());
        if (u.$("#ds", el)) u.$("#ds", el).onchange = (e) => ((o.start = e.target.value), ve());
        if (u.$("#tt", el)) u.$("#tt", el).onchange = ve;
      }
    });
  };

  /* ================= TẠO PHIÊN ================= */
  async function tao(nut, ve) {
    const { o, c, set, lops, nam } = X;
    hopLuat(o, c);
    let qs = pool();
    if (!qs.length) return u.toast("Chưa chọn phần câu hỏi nào.", "bad");
    const n = Math.min(o.n || qs.length, qs.length);
    if (n < qs.length) {
      const s = new Set(u.shuffle(qs, Date.now()).slice(0, n));
      qs = qs.filter((q) => s.has(q));
    }
    if (qs.length > 300) return u.toast("Mỗi phiên tối đa 300 câu. Thầy cô giảm số câu hoặc chọn bớt phần.", "bad", 5000);
    const ts = (x) => (x ? new Date(x).getTime() : null), h = home(), t = thi(), q = qr();
    if (h && (!ts(o.end) || ts(o.end) <= Math.max(Date.now(), ts(o.start) || 0))) return u.toast("Hạn nộp phải sau giờ bắt đầu và sau hiện tại.", "bad", 4500);
    const l = lops.find((x) => x.id === o.cls);
    if (q && l && l.hs.length > 60) return u.toast("Bộ thẻ có 60 số, lớp này đông hơn.", "bad", 4500);
    CD.stop();
    c.th = o.th;
    c.lockQ = !t && c.tg === "khoa";
    const meta = { mode: o.mode, kind: o.kind, title: o.title.trim() || set.title, pace: !h && !t ? o.pace : "hs", status: h ? "run" : "wait", show: t ? 0 : c.show, review: c.review, edit: t, tries: !t && Number(c.va) && (h || o.pace === "hs") ? (Number(c.va) === 1 ? 2 : 0) : h || (!t && o.pace === "hs") ? c.tries : 1, cfg: Object.assign({}, c, { tries: null, show: null, review: null, late: null }) };
    if (set.id) meta.set = set.id;
    if (h || t) Object.assign(meta.cfg, { kc: "dua", team: 0 });
    meta.cfg.gm = Number(c.gk) ? 1 : 0;
    meta.cfg.pw = !t && c.pw && Number(meta.show) >= 1 ? 2 : false;
    if (h || (!t && o.pace === "gv")) meta.cfg.total = 0;
    if (h) Object.assign(meta, { start: ts(o.start), end: ts(o.end), late: !!c.late });
    if (q) {
      Object.assign(meta, { kind: "live", pace: "gv", tries: 1, show: 2 });
      Object.assign(meta.cfg, { paper: 1, time: 0, tg: "khong", pw: false, em: false, mh: false, game: false, guard: false, lockQ: false, anon: false });
      if (l) Object.assign(meta, { cls: l.ten, classId: `${nam}/${l.id}` });
    } else if (l) Object.assign(meta, { cls: l.ten, classId: `${nam}/${l.id}`, ls: Object.fromEntries(L360.Lop.roster(l).map((x) => [x.code, x.name])) });
    nut.disabled = true;
    nut.textContent = "Đang mở phòng…";
    try {
      const code = await A.create(E.uid, set, qs, JSON.parse(JSON.stringify(meta)));
      if (!h && !t && c.kc === "tranh" && (o.img || o.kw)) await S.set(A.p(code, "gr/_tranh"), { img: o.img || "", kw: (o.kw || "").trim().slice(0, 60) });
      if (q) {
        const d = l ? L360.Lop.roster(l) : Array.from({ length: o.the }, (_, i) => ({ name: `Thẻ ${i + 1}` }));
        await S.update(A.p(code), Object.fromEntries(d.map((x, i) => [`p/qr${u.pad(i + 1)}`, Object.assign({ name: x.name.slice(0, 24), av: L360.NV.rand(), try: 1, at: S.TS }, x.code ? { sid: x.code } : {})])));
      }
      X = null;
      if (h) return E.go(`#/phien/${code}`), T.chiaSe(code, meta);
      location.href = `arenachieu.html${A.qs(code)}`;
    } catch (e) {
      E.fail(e, "Chưa tạo được phòng.");
      nut.disabled = false;
      ve();
    }
  }

  /** Hộp chia sẻ link, mã, QR của một phiên. */
  T.chiaSe = (code, m) => {
    const link = A.link(code), tin = `${m.title}\nLàm bài tại: ${link}\nMã phòng: ${code}${m.end ? `\nHạn nộp: ${u.fmtDateTime(m.end)}` : ""}`;
    const d = u.modal(`<div class="cs"><h2>${m.kind === "home" ? "Đã giao bài" : "Mời học sinh vào phòng"}</h2><div class="cs-b"><div class="cs-q">${u.qr(link, 6)}</div><div><p class="ar-cap">Mã phòng</p><p class="cs-m ar-num">${code.slice(0, 3)} ${code.slice(3)}</p><p class="cs-l">${esc(link)}</p>${m.end ? `<p>Hạn nộp <b>${u.fmtDateTime(m.end)}</b></p>` : ""}</div></div><div class="row"><button class="btn primary" data-s="tin">${ic("copy")} Sao chép lời nhắn gửi lớp</button><button class="btn" data-s="link">Sao chép link</button><button class="btn" data-s="ma">Sao chép mã</button></div></div>`);
    u.$$("[data-s]", d.el).forEach((b) => (b.onclick = () => u.copy({ tin, link, ma: code }[b.dataset.s]).then(() => u.toast("Đã sao chép.", "ok"))));
    return d;
  };
})();
