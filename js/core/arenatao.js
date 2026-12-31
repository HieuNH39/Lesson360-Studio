/* 360° Arena – bắt đầu một phiên: ba cửa (Học theo nhịp độ, Tinh thông, Sân chơi; thêm Phòng Thi) → chọn chủ đề và vài cài đặt chính → mở phòng;
   và trang giao bài về nhà. Mọi lựa chọn nằm trong hai đối tượng: X.o (cách tổ chức) và X.c (luật của phiên, lưu vào meta.cfg). */
(function () {
  const L360 = window.L360;
  const u = L360.u;
  const S = L360.store;
  const A = L360.Arena;
  const { Canh, AN } = L360;
  const ic = L360.icon;
  const esc = u.esc;
  const T = (L360.ArenaTao = {});
  let E = {}; // { me, uid, root, go, fail } do js/pages/arena.js đưa vào
  let X = null; // bộ câu hỏi đang tổ chức
  T.init = (env) => (E = env);
  T.dang = () => X;
  const nho = (k, v) => { try { if (v === undefined) return localStorage.getItem(`l360:ar-${k}`) || ""; localStorage.setItem(`l360:ar-${k}`, v); } catch (e) {} return ""; };

  /* ================= KHU VÀ LUẬT ================= */
  const CUA = {
    nhip: { y: "Luyện nhanh, biết ngay chỗ hổng", d: "Đúng sai hiện ngay sau mỗi câu. Câu sai quay lại một lần ở cuối bài.", cd: "sandau", tt: ["chay", "vui", "chay"] },
    tinh: { y: "Làm tới khi vững hết", d: "Bài chia thành từng chặng, đúng hết các câu mới qua chặng. Cả lớp cùng leo, không so nhanh chậm.", cd: "hoanglien", cao: 80, tt: ["leo", "nghi", "vui"] },
    san: { y: "Vừa chơi vừa học, có đội", d: "Trả lời đúng để đội chơi được nước hay.", cd: "sanhe", tt: ["trong", "reo", "trong"] }
  };
  const TRO = A.dsTro;
  // Câu tả trên cửa: riêng Sân chơi kể tên những trò đang chơi được
  const moTa = (k) => `${k === "san" && TRO().length ? `${TRO().map((x) => x.ten).join(", ")}. ` : ""}${CUA[k].d}`;
  // Chủ đề đã chọn lần trước, nếu vẫn còn trong danh sách
  const cdNho = (k) => { const l = Canh.ds(k === "tinh" ? "tinh" : "nhip"), c = nho(`cd-${k}`); return (l.find((x) => x.id === c) || {}).id; };
  const tro = () => TRO().find((x) => x.id === X.c.tro) || TRO()[0] || { id: "trongtran", ten: "Trống Trận", caiDat: [], nhip: "gv" };
  // Luật mặc định của từng khu; khoá nào khu đó không dùng thì không ghi
  const CHUNG = { review: 2, shufQ: true, shufO: true, exp: true, tf: "bo", em: true, theo: true, guard: false, nv: 3, act: "bao", anon: false, calm: false, nhacHs: true, choCho: true, lb: true, total: 0, late: false };
  const DEF = {
    nhip: Object.assign({}, CHUNG, { time: 30, tg: "nhanh", show: 2, pw: true, tries: 1, sua: true }),
    tinh: Object.assign({}, CHUNG, { time: 0, tg: "khong", show: 2, pw: false, tries: 0, goal: 80, day: true }),
    san: Object.assign({}, CHUNG, { time: 30, tg: "nhanh", show: 2, pw: false, tries: 1, lb: false, shufQ: false, tro: "trongtran" }),
    thi: { time: 0, show: 0, review: 0, shufQ: true, shufO: true, guard: true, nv: 3, act: "bao", theo: true, anon: false, calm: true, lb: false, exp: true, tf: "bo", total: 45, tries: 1, em: false, late: false }
  };
  const khu = () => X.khu;
  const home = () => X.o.kind === "home";
  const qr = () => X.o.kind === "qr";
  const gv = () => khu() === "nhip" && X.o.pace === "gv" && !home();
  const qrOk = (q) => q.type === "mcq" && q.opts.length <= 4; // thẻ QR có 4 cạnh A–D
  const pool = () => X.qs0.filter((q) => X.o.tags.has(q.tag || "") && (!qr() || qrOk(q)) && !(khu() === "san" && q.type === "essay"));

  // Đổi khu: lấy luật mặc định của khu, giữ lại những gì thầy cô đã chọn chung cho mọi khu (lớp, số câu, tên phiên)
  const doiKhu = (k, o = {}) => {
    X.khu = k;
    X.c = Object.assign({}, DEF[k]);
    Object.assign(X.o, { mode: k === "thi" ? "thi" : "toc", pace: k === "nhip" ? X.o.pace : "hs" }, o);
    const l = Canh.ds(k === "tinh" ? "tinh" : "nhip"), cu = nho(`cd-${k}`);
    X.o.cd = (l.find((x) => x.id === cu) || l[0]).id;
    if (k === "san") {
      const t = nho("tro");
      if (TRO().some((x) => x.id === t)) X.c.tro = t;
      macTro();
    }
  };
  const macTro = () => { if (!tro().doi) X.c.team = 0; (tro().caiDat || []).forEach((x) => x.md != null && (X.c[x.k] = x.md)); };

  /* Hộp chọn tranh của trò Lật tranh. Ngoài trang cài đặt chỉ ghi "đã chọn", không hiện tranh, để lớp ngồi trước màn chiếu không thấy trước. */
  const chonTranh = (xong) => {
    const L = L360.San.TRANH, d = u.modal("<div></div>", { wide: true }), hop = d.el.lastElementChild;
    let img = X.o.img || "", id = img ? "" : X.o.tranh || "", kw = X.o.kw || "";
    const o = (k, h, ten) => `<button type="button" class="ltr-o" role="radio" aria-checked="${!img && id === k}" data-t="${k}">${h}<b>${ten}</b></button>`;
    const ve = () => {
      hop.innerHTML = `<div class="ltr"><h2>Chọn bức tranh</h2><p class="ltr-p">Bức tranh là bí mật tới cuối trận. Thầy cô chọn trước khi nối màn chiếu nhé.</p>
        <div class="ltr-l" role="radiogroup" aria-label="Bức tranh">${o("", `<img src="assets/san/tranh/gach-n.webp" alt="">`, "Để máy chọn")}${L.map((x) => o(x.id, `<img src="${x.nho}" alt="">`, x.ten)).join("")}
        <label class="ltr-o" role="radio" aria-checked="${!!img}" tabindex="0">${img ? `<img src="${img}" alt="Ảnh đã chọn">` : `<span class="ltr-c">+</span>`}<b>${img ? "Đổi ảnh khác" : "Ảnh của thầy cô"}</b><input type="file" accept="image/*" hidden></label></div>
        ${img ? `<label class="ltr-k"><b>Đáp án của bức tranh</b><input id="kw" maxlength="60" value="${esc(kw)}" placeholder="Ví dụ: Khuê Văn Các" autocomplete="off"><small>Có nhiều cách gọi thì viết cách nhau bằng dấu /. Máy không bắt lỗi viết hoa, dấu hay khoảng trắng.</small></label>` : ""}
        <div class="ltr-n"><button type="button" class="btn primary" data-xong>Xong</button></div></div>`;
      u.$$("[data-t]", hop).forEach((b) => (b.onclick = () => ((id = b.dataset.t), (img = ""), ve())));
      const f = u.$("input[type=file]", hop), k = u.$("#kw", hop), nhan = f.closest("label");
      nhan.onkeydown = (e) => (e.key === "Enter" || e.key === " ") && (e.preventDefault(), f.click());
      f.onchange = async () => { const t = f.files[0]; if (!t) return; try { img = await A.shrink(t, 1200, 160000); kw = ""; ve(); u.$("#kw", hop).focus(); } catch (er) { E.fail(er, "Không đọc được ảnh này."); } };
      if (k) k.oninput = () => (kw = k.value);
      u.$("[data-xong]", hop).onclick = () => {
        if (img && !kw.trim()) return k.focus(), u.toast("Thầy cô gõ đáp án để máy so được lời đoán của học sinh.", "bad", 4500);
        Object.assign(X.o, { img, tranh: img ? "" : id, kw: img ? kw.trim() : "" }); d.close(); xong();
      };
    };
    ve();
  };

  /** Chuẩn bị một bộ câu hỏi để tổ chức. Trả về false khi bộ chưa có câu nào dùng được. */
  T.prep = async (set, all, preset = {}) => {
    const qs0 = all.filter((q) => !A.problem(q));
    if (!qs0.length) return u.toast("Bộ này chưa có câu nào đủ nội dung và đáp án.", "bad", 4500), false;
    const PP = L360.Ppct, nam = await PP.activeYear().catch(() => PP.yearNow());
    const [lops, tpl] = await Promise.all([L360.Lop.list(nam).catch(() => []), S.get(`arena/tpl/${E.uid}`).catch(() => null)]);
    const tags = [...new Set(qs0.map((q) => q.tag || ""))];
    X = { set, all, qs0, bad: all.length - qs0.length, nam, lops, tpls: u.entries(tpl), tags, o: Object.assign({ mode: "toc", kind: "live", pace: "hs", cls: "", tags: new Set(tags), n: 0, title: set.title, the: 35, start: "", end: han(3).v, hen: "3" }, preset) };
    doiKhu(preset.kind === "home" ? "tinh" : "nhip", preset.kind === "home" ? { kind: "home", kieu: "tinh" } : {});
    return true;
  };
  const iso = (t) => new Date(t - new Date(t).getTimezoneOffset() * 60000).toISOString().slice(0, 16);
  // Hạn nộp chọn nhanh, đều chốt lúc 21:00
  const han = (d) => {
    const t = new Date();
    t.setDate(t.getDate() + d);
    t.setHours(21, 0, 0, 0);
    return { v: iso(t.getTime()), ok: t.getTime() > Date.now() + 18e5, t };
  };
  // Mở trang: nếu vừa tải lại trang thì đọc lại bộ câu hỏi theo mã
  async function mo(id, nha) {
    if (X && (X.set.id || "tam") === id && home() === nha) return true;
    if (X && (X.set.id || "tam") === id) return doiKhu(nha ? "tinh" : "nhip", nha ? { kind: "home", kieu: "tinh" } : { kind: "live" }), true;
    if (id === "tam") return E.go("#/"), false;
    const [info, qs] = await Promise.all([S.get(`arena/sets/${E.uid}/l/${id}`), S.get(`arena/sets/${E.uid}/q/${id}`)]).catch((e) => (E.fail(e, "Chưa tải được bộ câu hỏi."), [null, null]));
    if (!info || !(await T.prep(Object.assign({ id }, info), u.vals(qs).map(A.norm), nha ? { kind: "home" } : {}))) return E.go("#/"), false;
    return true;
  }

  // Vẽ lại chỉ phần đã đổi (ảnh không nháy, ô đang gõ không mất), rồi đồng bộ giá trị các ô nhập
  const thay = (el, h) => {
    if (!el.firstElementChild) return void (el.innerHTML = h);
    const t = document.createElement("div");
    t.innerHTML = h;
    u.morph(el, t);
    u.$$("input[value]", el).forEach((x) => x !== document.activeElement && x.value !== x.getAttribute("value") && (x.value = x.getAttribute("value")));
    u.$$("input[type=checkbox]", el).forEach((x) => (x.checked = x.hasAttribute("checked")));
    u.$$("select", el).forEach((x) => (x.value = (x.querySelector("option[selected]") || x.options[0] || {}).value));
  };

  /* ---------- Ô điều khiển: nhãn bên trái, lựa chọn bên phải ---------- */
  const hang = (lb, ctl, d = "", cls = "") => `<div class="cs ${cls}"><div class="cs-l"><b>${lb}</b>${d ? `<small>${d}</small>` : ""}</div><div class="cs-c">${ctl}</div></div>`;
  const chon = (k, opts) => {
    const v = String(X.c[k]);
    if (!opts.some(([x]) => String(x) === v)) opts = [...opts, [X.c[k], k === "time" ? `${v} giây` : k === "total" ? `${v} phút` : v]];
    return `<select data-c="${k}" aria-label="Chọn">${opts.map(([x, t]) => `<option value="${esc(x)}" ${String(x) === v ? "selected" : ""}>${t}</option>`).join("")}</select>`;
  };
  const gat = (k) => `<button type="button" class="gat" role="switch" aria-checked="${!!X.c[k]}" data-g="${k}"><i></i></button>`;
  const vien = (k, opts, v) => `<div class="vien" role="group">${opts.map(([x, t]) => `<button type="button" data-v="${k}" data-x="${x}" class="${String(v) === String(x) ? "on" : ""}" aria-pressed="${String(v) === String(x)}">${t}</button>`).join("")}</div>`;
  const buoc = (k, v, max) => `<span class="buoc"><button type="button" data-b="${k}" data-d="-1" aria-label="Bớt">−</button><input id="o-${k}" type="number" min="1" max="${max}" value="${v}" aria-label="Số lượng"><button type="button" data-b="${k}" data-d="1" aria-label="Thêm">+</button></span>`;
  // Mọi cài đặt có thể chỉnh. Mỗi mục tự biết khi nào nó có nghĩa.
  const M = {
    cach: () => khu() === "nhip" && !home() && !qr() && `<div class="cs-2">${[["hs", "Em tự làm", "Mỗi em một máy, đi theo tốc độ riêng"], ["gv", "Thầy cô dẫn từng câu", "Cả lớp cùng một câu, công bố rồi giảng"]].map(([k, t, d]) => `<button type="button" data-cach="${k}" class="${(X.o.pace === "gv" ? "gv" : "hs") === k ? "on" : ""}" aria-pressed="${(X.o.pace === "gv" ? "gv" : "hs") === k}"><b>${t}</b><span>${d}</span></button>`).join("")}</div>`,
    cls: () => hang("Lớp", `<select id="cl" aria-label="Lớp"><option value="">${qr() ? "Không chọn, ghi theo số thẻ" : "Vào tự do bằng tên"}</option>${X.lops.map((l) => `<option value="${l.id}" ${X.o.cls === l.id ? "selected" : ""}>${esc(l.ten)} (${l.hs.length} em)</option>`).join("")}</select>`, X.o.cls && !qr() ? "Các em bấm chọn tên mình, không trùng, không gõ sai" : ""),
    the: () => qr() && !X.o.cls && hang("Số thẻ dùng", buoc("the", X.o.the, 60)),
    n: () => { const N = pool().length; return hang("Số câu", buoc("n", Math.min(X.o.n || N, N), N), X.o.n && X.o.n < N ? `Lấy ngẫu nhiên trong ${N} câu` : `Dùng cả ${N} câu`); },
    time: () => khu() === "nhip" && !qr() && X.c.tg !== "khong" && hang("Thời gian mỗi câu", chon("time", [[0, "Không hẹn giờ"], ...[10, 15, 20, 30, 45, 60, 90, 120, 180].map((x) => [x, `${x} giây`])])),
    phut: () => khu() === "thi" && hang("Thời gian làm bài", chon("total", [[0, "Không giới hạn"], ...[10, 15, 30, 45, 50, 60, 90, 120].map((x) => [x, `${x} phút`])])),
    goal: () => khu() === "tinh" && !home() && hang("Mục tiêu cả lớp", vien("goal", [60, 70, 80, 90, 100].map((x) => [x, `${x}%`]), X.c.goal), "Phần câu cả lớp cần làm vững"),
    tro: () => khu() === "san" && (tro().caiDat || []).filter((x) => x.kieu !== "chon" || x.chon.length > 1).map((x) => x.kieu === "tranh" ? hang(x.ten, `<button type="button" class="btn" data-tranh>${X.o.img || X.o.tranh ? "Đổi tranh" : "Chọn tranh"}</button>`, X.o.img ? "Đã chọn ảnh của thầy cô" : X.o.tranh ? "Đã chọn một bức có sẵn" : "Máy tự chọn một bức có sẵn") : hang(x.ten, x.chon.length <= 5 && x.chon.every(([, t]) => t.length < 9) ? vien(x.k, x.chon.map(([v, t]) => [v, t.replace(/ (đội|tổ)$/, "")]), X.c[x.k]) : chon(x.k, x.chon), x.goiY || "")).join(""),
    sua: () => khu() === "nhip" && !gv() && !qr() && Number(X.c.show) >= 1 && hang("Làm lại câu sai", gat("sua"), "Câu nào sai quay lại một lần ở cuối bài, sửa đúng được nửa số điểm"),
    // --- cài đặt khác
    title: () => hang("Tên phiên", `<input id="tt" maxlength="120" value="${esc(X.o.title)}" aria-label="Tên phiên">`),
    pv: () => X.tags.length > 1 && `<div class="cs doc"><div class="cs-l"><b>Phạm vi câu hỏi</b><small>${X.o.tags.size}/${X.tags.length} phần, ${pool().length} câu</small></div><div class="pv">${X.tags.map((t, i) => `<label class="ar-ck"><input type="checkbox" data-tag="${i}" ${X.o.tags.has(t) ? "checked" : ""}><span>${esc(t || "Chưa gắn nhãn")} <small>${X.qs0.filter((q) => (q.tag || "") === t).length} câu</small></span></label>`).join("")}</div></div>`,
    shufQ: () => !gv() && !qr() && khu() !== "san" && hang("Đảo thứ tự câu", gat("shufQ")),
    shufO: () => !gv() && !qr() && hang("Đảo thứ tự phương án", gat("shufO")),
    tg: () => khu() === "nhip" && !qr() && hang("Cách tính điểm", chon("tg", [["nhanh", "Đúng và nhanh thì nhiều điểm"], ["khong", "Chỉ tính đúng, không tính nhanh"], ["khoa", "Hết giờ thì khoá câu"]])),
    total: () => khu() !== "thi" && khu() !== "san" && !home() && !gv() && !qr() && hang("Tự kết thúc sau", chon("total", [[0, "Không hẹn"], ...[3, 5, 7, 10, 15, 20, 30].map((x) => [x, `${x} phút`])])),
    show: () => khu() === "nhip" && !qr() && hang("Sau mỗi câu", chon("show", [[2, "Hiện đáp án đúng"], [1, "Chỉ báo đúng, sai"], [0, "Không báo"]])),
    exp: () => hang("Hiện lời giải", gat("exp"), khu() === "tinh" || khu() === "nhip" ? "Hiện khi em trả lời sai; chạm vào lời giải thì máy dừng lại để đọc" : ""),
    tries: () => khu() === "nhip" && !gv() && !qr() && hang("Làm lại cả bài", chon("tries", [[1, "Không"], [2, "Thêm 1 lần"], [3, "Thêm 2 lần"], [0, "Không giới hạn"]])),
    tf: () => !qr() && hang("Điểm câu Đúng/Sai 4 ý", chon("tf", [["bo", "Theo Bộ GD&amp;ĐT (0,1 – 0,25 – 0,5 – 1)"], ["deu", "Mỗi ý bằng nhau"]])),
    review: () => !qr() && hang("Khi phiên kết thúc", chon("review", [[2, "Cho xem đề và đáp án"], [1, "Chỉ cho xem đề"], [0, "Không cho xem"]])),
    pw: () => khu() === "nhip" && !gv() && !qr() && hang("Vật phẩm trợ giúp", gat("pw"), "Đúng 2 câu nhận 1 món: 50:50, chọn lại, nhân đôi, cộng 300 điểm"),
    day: () => khu() === "tinh" && !home() && hang("Thả dây giúp bạn", gat("day"), "Em lên đỉnh sớm được gạch giúp bạn đang kẹt một phương án sai"),
    em: () => khu() !== "thi" && !home() && !qr() && hang("Thả biểu cảm", gat("em"), "Tim, vỗ tay… bay lên màn chiếu và máy các bạn"),
    nhacHs: () => khu() !== "thi" && !home() && !qr() && !X.c.calm && hang("Nhạc trên máy học sinh", gat("nhacHs"), "Cùng nhịp với màn chiếu. Bật, tắt được ngay lúc đang chơi ở nút loa của màn chiếu"),
    choCho: () => (khu() === "nhip" || khu() === "tinh" || khu() === "san") && !home() && !qr() && !X.c.calm && hang("Trò chơi nhỏ trong lúc chờ", gat("choCho"), khu() === "san" || gv() ? "Mở ở phòng chờ, trận bắt đầu thì tự đóng" : "Mở ở phòng chờ và khi em làm xong trước các bạn"),
    lb: () => khu() === "nhip" && hang("Bảng xếp hạng", gat("lb")),
    anon: () => !qr() && khu() !== "san" && hang("Tên ẩn danh trên màn chiếu", gat("anon")),
    calm: () => khu() !== "thi" && khu() !== "san" && hang("Giao diện nghiêm túc", gat("calm"), "Tắt cảnh nền, hiệu ứng và âm thanh"),
    theo: () => !home() && !qr() && khu() !== "thi" && hang("Ghi lúc rời màn hình", gat("theo"), "Màn chiếu báo bạn nào rời trang làm bài và bao lâu"),
    guard: () => !qr() && khu() !== "san" && hang("Bắt buộc toàn màn hình", gat("guard"), "Che bài và báo ngay khi em rời màn hình"),
    nv: () => !qr() && X.c.guard && hang("Số lần rời cho phép", chon("nv", [1, 2, 3, 4, 5, 8, 10].map((x) => [x, `${x} lần`]))),
    act: () => !qr() && X.c.guard && hang("Khi vượt quá", chon("act", [["bao", "Báo cho giáo viên"], ["khoa", "Khoá bài, chờ giáo viên mở"], ["nop", "Tự nộp bài"]])),
    late: () => home() && hang("Cho nộp muộn", gat("late"), "Bài nộp sau hạn vẫn được nhận và ghi chú")
  };
  const CHINH = { nhip: ["cach", "cls", "the", "n", "time", "sua"], tinh: ["goal", "cls", "n"], san: ["tro", "cls", "n"], thi: ["cls", "n", "phut"] };
  const KHAC = [["Bài làm", ["title", "pv", "shufQ", "shufO", "total", "tries", "late"]], ["Chấm và chữa", ["tg", "show", "exp", "tf", "review"]], ["Không khí", ["pw", "day", "lb", "em", "choCho", "nhacHs", "anon", "calm"]], ["Giữ tập trung", ["theo", "guard", "nv", "act"]]];
  const ds = (l) => l.map((k) => M[k]() || "").join("");

  /* ---------- Gắn sự kiện cho các ô cài đặt trong el; ve() vẽ lại sau khi đổi ---------- */
  const CHU = ["act", "tf", "tg", "vu"];
  function gan(el, ve) {
    const { o } = X, $ = (s) => u.$(s, el), $$ = (s) => u.$$(s, el);
    $$("[data-c]").forEach((x) => (x.onchange = () => ((X.c[x.dataset.c] = CHU.includes(x.dataset.c) || isNaN(x.value) || x.value === "" ? x.value : Math.max(0, Number(x.value) || 0)), ve())));
    $$("[data-g]").forEach((b) => (b.onclick = () => ((X.c[b.dataset.g] = !X.c[b.dataset.g]), ve())));
    $$("[data-v]").forEach((b) => (b.onclick = () => ((X.c[b.dataset.v] = isNaN(b.dataset.x) ? b.dataset.x : Number(b.dataset.x)), ve())));
    $$("[data-cach]").forEach((b) => (b.onclick = () => ((o.pace = b.dataset.cach), (X.c.total = 0), ve())));
    const so = (k, min, max) => {
      const e = $(`#o-${k}`);
      if (!e) return;
      const set = (v) => ((o[k] = Math.max(min, Math.min(max(), Math.round(Number(v)) || min))), ve());
      e.onchange = () => set(e.value);
      $$(`[data-b="${k}"]`).forEach((b) => (b.onclick = () => set((Number(e.value) || 0) + Number(b.dataset.d))));
    };
    so("n", 1, () => pool().length);
    so("the", 1, () => 60);
    if ($("#cl")) $("#cl").onchange = (e) => ((o.cls = e.target.value), ve());
    if ($("#tt")) $("#tt").oninput = (e) => (o.title = e.target.value);
    if ($("[data-tranh]")) $("[data-tranh]").onclick = () => chonTranh(ve);
    $$("[data-tag]").forEach((x) => (x.onchange = () => {
      const t = X.tags[x.dataset.tag];
      x.checked ? o.tags.add(t) : o.tags.delete(t);
      o.n = 0;
      ve();
    }));
    $$("[data-ok]").forEach((b) => (b.onclick = () => tao(b)));
    // Mẫu cài đặt của thầy cô
    $$("[data-tpl]").forEach((b) => (b.onclick = () => {
      const x = X.tpls.find(([z]) => z === b.dataset.tpl)[1], k = A.khu({ mode: x.mode, cfg: Object.assign({ kc: "dua" }, x.c) });
      if ((x.kind === "home") !== home()) return u.toast(home() ? "Mẫu này dùng cho phiên trên lớp." : "Mẫu này dùng cho bài về nhà.", "bad");
      const c = Object.fromEntries(u.entries(x.c).filter(([z]) => z in DEF[k]));
      X.khu = k;
      X.c = Object.assign({}, DEF[k], c, k === "tinh" ? { tg: "khong", show: 2, tries: 0 } : {});
      Object.assign(o, { mode: k === "thi" ? "thi" : "toc", pace: x.pace === "gv" && k === "nhip" ? "gv" : "hs", cd: x.c && x.c.cd ? x.c.cd : o.cd });
      u.toast(`Đã áp dụng mẫu ${x.ten}.`, "ok");
      ve(true);
    }));
    $$("[data-xoa]").forEach((b) => (b.onclick = () => S.remove(`arena/tpl/${E.uid}/${b.dataset.xoa}`).then(() => ((X.tpls = X.tpls.filter(([z]) => z !== b.dataset.xoa)), ve())).catch(E.fail)));
    const f = $(".mau-f");
    if (f) f.onsubmit = async (e) => {
      e.preventDefault();
      const t = $("#mten").value.trim();
      if (!t) return $("#mten").focus();
      const v = { ten: t, mode: o.mode, kind: o.kind, pace: o.pace, c: Object.assign({}, X.c, { khu: khu(), cd: o.cd }) }, z = u.uid(10);
      await S.set(`arena/tpl/${E.uid}/${z}`, JSON.parse(JSON.stringify(v))).then(() => (X.tpls.push([z, v]), ($("#mten").value = ""), ve(), u.toast("Đã lưu mẫu.", "ok"))).catch(E.fail);
    };
  }
  const mau = () => { const l = X.tpls.filter(([, x]) => (x.kind === "home") === home()); return `<div class="cs-m"><h3>Mẫu của tôi</h3>${l.map(([k, x]) => `<div class="cs"><div class="cs-l"><b>${esc(x.ten)}</b><small>${A.tenKhu({ mode: x.mode, cfg: Object.assign({ kc: "dua" }, x.c) })}</small></div><div class="cs-c"><button type="button" class="btn sm" data-tpl="${k}">Áp dụng</button><button type="button" class="btn sm ghost" data-xoa="${k}" aria-label="Xoá mẫu ${esc(x.ten)}">Xoá</button></div></div>`).join("")}<form class="mau-f"><input id="mten" maxlength="40" placeholder="Đặt tên để lưu cài đặt này thành mẫu" aria-label="Tên mẫu"><button class="btn">Lưu mẫu</button></form></div>`; };
  let moKhac = false;
  // Khung cài đặt dùng chung cho trang mở phòng và trang giao bài
  const khung = (dau) => {
    const N = pool().length, k = KHAC.map(([t, l]) => [t, ds(l)]).filter(([, h]) => h);
    return `${dau}${qr() ? `<p class="cs-g">Dùng được <b>${N}</b>/${X.qs0.length} câu: câu một đáp án đúng, tối đa 4 phương án. <a href="#/the${X.o.cls ? "/" + X.o.cls : ""}" target="_blank">In bộ thẻ</a></p>` : ""}<div class="cs-n">${ds(CHINH[khu()].filter((x) => !(home() && x === "goal")))}</div>
      <details class="cs-k" ${moKhac ? "open" : ""}><summary>Cài đặt khác</summary>${k.map(([t, h]) => `<h3>${t}</h3>${h}`).join("")}${mau()}</details>
      ${X.bad ? `<p class="cs-f">${X.bad} câu chưa hoàn chỉnh nên không đưa vào.</p>` : ""}`;
  };

  /* ================= BA CỬA ================= */
  T.hop = async (set, all) => (await T.prep(set, all)) && E.go(`#/tochuc/${set.id || "tam"}`);
  const nhanvat = (tt, hat) => (L360.TH ? tt.map((x, i) => `<i style="--i:${i}">${A.th(L360.TH.rand(hat + i), 200, { khung: "than", tt: x })}</i>`).join("") : "");
  T.nhom = (tt, hat) => `<div class="to-nhom" aria-hidden="true">${nhanvat(tt, hat)}</div>`; // mấy bạn Tò He đứng cạnh nhau, dùng ở trang trống và tờ dán lớp
  T.trang = async (id, buoc) => {
    E.root().innerHTML = "";
    if (!(await mo(id, false))) return;
    if (buoc === "san") await A.napTranhTro();
    if (buoc) return caiDat(id, buoc);
    AN && AN.dung();
    X.o.kind = "live";
    const el = E.root();
    el.innerHTML = `<div class="cua"><header><a class="lui" href="#/"><i>‹</i>Thư viện</a><h1>${esc(X.set.title)}</h1><p>${X.qs0.length} câu${X.bad ? `, ${X.bad} câu chưa hoàn chỉnh không đưa vào` : ""}. Hôm nay lớp mình học theo cách nào?</p></header>
      <div class="cua-3">${Object.keys(CUA).map((k) => `<button type="button" class="cua-o" data-khu="${k}" style="--nd:${Canh.get(CUA[k].cd).mau.phien};--ch:${Canh.get(CUA[k].cd).mau.chu};--nh:${Canh.get(CUA[k].cd).mau.nhan}"><span class="cua-a" aria-hidden="true"><img src="${Canh.anh((k !== "san" && cdNho(k)) || CUA[k].cd, "doc")}" alt="" loading="eager" style="object-position:50% ${CUA[k].cao || 40}%"><span class="cua-n">${nhanvat(CUA[k].tt, k)}</span></span><span class="cua-t"><b>${A.KHU[k].ten}</b><em>${CUA[k].y}</em><span>${moTa(k)}</span></span></button>`).join("")}</div>
      <div class="cua-d"><button type="button" class="cua-p" data-khu="thi"><b>Phòng Thi</b><span>Một đồng hồ chung, làm toàn màn hình, rà soát rồi mới nộp</span></button><button type="button" class="cua-p" data-khu="qr"><b>Thẻ giấy QR</b><span>Lớp không có máy: các em giơ thẻ, thầy cô quét bằng điện thoại</span></button><button type="button" class="cua-p" data-khu="nha"><b>Giao về nhà</b><span>Đặt hạn nộp, gửi link hoặc mã cho lớp</span></button></div></div>`;
    u.$$("[data-khu]", el).forEach((b) => (b.onclick = () => (b.dataset.khu === "nha" ? E.go(`#/giao/${id}`) : E.go(`#/tochuc/${id}/${b.dataset.khu}`))));
  };

  /* ================= TRANG CÀI ĐẶT ================= dùng cho mở phòng và giao về nhà
     Thanh trên: quay lại, tên cách học, tên bộ câu, nút chính ở góc phải. Giữa: tiêu đề, một câu tả, bức tranh nhỏ đứng trên mép thẻ; dưới là một thẻ trắng chứa mọi lựa chọn. */
  const trangThe = ({ lui, ten, mo: ta, nut, loa }) => {
    const el = E.root();
    el.innerHTML = `<div class="mpn"><div class="mpn-n" aria-hidden="true"></div>
      <header class="mpn-h"><a class="mpn-l" href="${lui}" title="Quay lại" aria-label="Quay lại"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.600" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14.500 5.500L8 12l6.500 6.500"/></svg></a><b>${ten}</b><i></i><span>${esc(X.set.title)}</span><small></small>${loa ? `<button type="button" class="mpn-a" aria-pressed="false"></button>` : ""}<button type="button" class="nut" data-ok><svg viewBox="0 0 24 24" width="17" height="17" fill="currentColor" aria-hidden="true"><path d="M6.500 4v16L20 12z"/></svg>${nut}</button></header>
      <div class="mpn-g"><div class="mpn-t"><div><h1>${ten}</h1><p>${ta}</p></div><div class="mpn-x" aria-hidden="true"></div></div><section class="mph-s"></section></div></div>`;
    const g = el.firstElementChild, ok = u.$("[data-ok]", el), dem = u.$(".mpn-h small", el);
    ok.onclick = () => tao(ok);
    return {
      el, s: u.$(".mph-s", el),
      // tranh nhỏ và nền theo chủ đề đang chọn
      tranh(anh, nen, mau, nv) {
        g.style.setProperty("--nd", mau);
        u.$(".mpn-n", el).style.backgroundImage = nen ? `url("${nen}")` : "none";
        u.$(".mpn-x", el).innerHTML = `${anh ? `<img src="${anh}" alt="" onerror="this.remove()">` : ""}<span>${nv || ""}</span>`;
      },
      dem() { const N = pool().length, n = Math.min(X.o.n || N, N); dem.textContent = `${n} câu`; ok.disabled = !N; }
    };
  };
  let nhacT = 0;
  function caiDat(id, buoc) {
    const k = { nhip: "nhip", tinh: "tinh", san: "san", thi: "thi", qr: "nhip" }[buoc];
    if (!k) return E.go(`#/tochuc/${id}`);
    if (X.khu !== k || (buoc === "qr") !== qr() || home()) doiKhu(k, { kind: buoc === "qr" ? "qr" : "live", pace: buoc === "qr" ? "gv" : "hs" });
    const san = k === "san", thi = k === "thi", ch = () => (san ? X.c.tro : X.o.cd);
    const the = () => (san ? TRO().map((x) => ({ id: x.id, ten: x.ten, mo: x.mo, anh: A.anhTro(x.id), nhac: x.nhac })) : Canh.ds(k === "tinh" ? "tinh" : "nhip").map((x) => ({ id: x.id, ten: x.ten, mo: x.mo, anh: Canh.anh(x.id, "the"), nhac: x.id })));
    const mot = san && TRO().length === 1 ? TRO()[0] : null; // Sân chơi mới có một trò: vào thẳng trò đó, khỏi bày một ô chọn lẻ loi
    const P = trangThe({ lui: `#/tochuc/${id}`, ten: buoc === "qr" ? "Thẻ giấy QR" : mot ? mot.ten : A.KHU[k].ten, mo: mot ? mot.mo : buoc === "qr" ? "Lớp không cần máy: mỗi em giơ một thẻ, thầy cô quét cả lớp bằng điện thoại." : san ? CUA.san.d : CUA[k] ? CUA[k].d : A.KHU[k].luat.join(" "), nut: thi ? "Mở phòng thi" : "Mở phòng", loa: !thi });
    const { el, s } = P, nutLoa = u.$(".mpn-a", el);
    let dang = "";
    const loa = () => { const on = AN && !AN.dangTat("nhac"); if (nutLoa) ((nutLoa.innerHTML = ic(on ? "soundOn" : "soundOff")), (nutLoa.title = on ? "Tắt nhạc nghe thử" : "Bật nhạc nghe thử"), nutLoa.setAttribute("aria-label", nutLoa.title), nutLoa.setAttribute("aria-pressed", !!on)); };
    const phat = (x) => AN && AN.phat(x, { vao: 500, to: 0.45 });
    const chon1 = () => { const l = the(); return l.find((x) => x.id === ch()) || l[0]; };
    // Hàng tranh chọn chủ đề hoặc trò chơi, nằm đầu thẻ
    const cd = () => { const c = chon1(); return thi || mot ? "" : `<h3 class="mpn-c">${san ? "Trò chơi" : "Chủ đề"}<small>${esc(c.mo)}</small></h3><div class="mph-d" role="radiogroup" aria-label="${san ? "Trò chơi" : "Chủ đề"}">${the().map((x) => `<button type="button" role="radio" aria-checked="${x.id === c.id}" data-cd="${x.id}"><img src="${x.anh}" alt="" loading="lazy"><b>${x.ten}</b></button>`).join("")}</div>`; };
    const doiTranh = () => {
      const c = thi ? null : chon1(), kk = c ? c.id : "thi";
      if (dang === kk) return;
      dang = kk;
      if (thi) return P.tranh("", "", "#14222B", nhanvat(["nghi", "vui"], "thi"));
      if (san) P.tranh(c.anh, A.anhTro(c.id, "toi"), "#14222B", nhanvat(["trong", "reo"], c.id));
      else P.tranh(Canh.anh(c.id), Canh.anh(c.id, "toi"), Canh.get(c.id).mau.nen, nhanvat(k === "tinh" ? ["leo", "vui"] : ["vui", "reo"], c.id));
      phat(c.nhac);
      loa();
    };
    const ve = (lai) => {
      if (lai) return caiDat(id, X.khu);
      thay(s, cd() + khung(""));
      gan(s, ve);
      P.dem();
      doiTranh();
      const d = u.$(".cs-k", s);
      if (d) d.ontoggle = () => (moKhac = d.open);
      u.$$("[data-cd]", s).forEach((b) => {
        const v = the().find((x) => x.id === b.dataset.cd);
        b.onclick = () => {
          if (san) ((X.c.tro = v.id), nho("tro", v.id), macTro(), (X.o.n = 0));
          else ((X.o.cd = v.id), nho(`cd-${k}`, v.id));
          ve();
        };
        // Rê chuột vào thẻ là nghe thử, rời ra thì về bài đang chọn
        b.onpointerenter = (e) => e.pointerType === "mouse" && (clearTimeout(nhacT), (nhacT = setTimeout(() => X && phat(v.nhac), 420)));
        b.onpointerleave = (e) => e.pointerType === "mouse" && (clearTimeout(nhacT), (nhacT = setTimeout(() => X && phat((chon1() || v).nhac), 300)));
      });
    };
    if (nutLoa) nutLoa.onclick = () => AN && (AN.tat(!AN.dangTat("nhac"), "nhac"), loa(), phat((chon1() || {}).nhac));
    ve();
  }
  // Rời trang tạo phiên: tắt cảnh xem trước và nhạc
  T.roi = () => (clearTimeout(nhacT), AN && AN.dung());

  /* ================= GIAO BÀI VỀ NHÀ ================= */
  const KIEU = { tinh: ["Luyện tới khi vững", "Chia thành từng chặng, đúng hết các câu mới qua chặng."], nhip: ["Làm một lượt", "Có điểm, đúng sai hiện ngay; câu sai được làm lại ở cuối bài."], thi: ["Bài kiểm tra", "Tính giờ cả bài, không báo đúng sai khi làm."] };
  T.giao = async (id) => {
    E.root().innerHTML = "";
    if (!(await mo(id, true))) return;
    AN && AN.dung();
    if (!home()) doiKhu("tinh", { kind: "home", kieu: "tinh" });
    const HAN = [["0", "Tối nay", 0], ["1", "Tối mai", 1], ["3", "3 ngày", 3], ["7", "1 tuần", 7], ["14", "2 tuần", 14]].filter(([, , d]) => han(d).ok), P = trangThe({ lui: "#/", ten: "Giao về nhà", mo: "Các em làm trên máy của mình trước hạn; thầy cô theo dõi từng em ngay khi các em làm.", nut: "Giao bài" }), { s } = P, KC = { tinh: "hoanglien", nhip: "sandau", thi: "sandau" };
    let kieuT = "";
    const ve = (lai) => {
      const o = X.o, t = new Date(o.end);
      if (lai) o.kieu = khu();
      const dau = `<div class="cs-2 b3">${Object.keys(KIEU).map((k) => `<button type="button" data-kieu="${k}" class="${o.kieu === k ? "on" : ""}" aria-pressed="${o.kieu === k}"><b>${KIEU[k][0]}</b><span>${KIEU[k][1]}</span></button>`).join("")}</div>${hang("Hạn nộp", `<div class="vien">${HAN.map(([k, x]) => `<button type="button" data-han="${k}" class="${o.hen === k ? "on" : ""}">${x}</button>`).join("")}<button type="button" data-han="khac" class="${o.hen === "khac" ? "on" : ""}">Chọn ngày</button></div>`, o.hen === "khac" ? "" : u.fmtDateTime(t.getTime()))}${o.hen === "khac" ? hang("Ngày giờ hết hạn", `<input type="datetime-local" id="de" value="${o.end}" aria-label="Hạn nộp">`) : ""}${hang("Bắt đầu", `<div class="vien"><button type="button" data-bd="0" class="${o.start ? "" : "on"}">Ngay bây giờ</button><button type="button" data-bd="1" class="${o.start ? "on" : ""}">Hẹn giờ</button></div>${o.start ? `<input type="datetime-local" id="ds" value="${o.start}" aria-label="Giờ bắt đầu">` : ""}`)}`;
      thay(s, khung(dau));
      gan(s, ve);
      P.dem();
      if (kieuT !== o.kieu) ((kieuT = o.kieu), P.tranh(Canh.anh(KC[o.kieu]), Canh.anh(KC[o.kieu], "toi"), Canh.get(KC[o.kieu]).mau.nen, nhanvat(o.kieu === "tinh" ? ["leo", "vui"] : ["vui", "reo"], "nha" + o.kieu)));
      u.$$("[data-kieu]", s).forEach((b) => (b.onclick = () => ((o.kieu = b.dataset.kieu), doiKhu(o.kieu), ve())));
      u.$$("[data-han]", s).forEach((b) => (b.onclick = () => ((o.hen = b.dataset.han), o.hen !== "khac" && (o.end = han(Number(o.hen)).v), ve())));
      u.$$("[data-bd]", s).forEach((b) => (b.onclick = () => ((o.start = b.dataset.bd === "1" ? iso(Date.now() + 36e5) : ""), ve())));
      if (u.$("#de", s)) u.$("#de", s).onchange = (e) => e.target.value && ((o.end = e.target.value), ve());
      if (u.$("#ds", s)) u.$("#ds", s).onchange = (e) => ((o.start = e.target.value), ve());
      const d = u.$(".cs-k", s);
      if (d) d.ontoggle = () => (moKhac = d.open);
    };
    ve();
  };

  /* ================= TẠO PHIÊN ================= */
  async function tao(nut) {
    const { o, c, set, lops, nam } = X, k = khu(), h = home(), t = k === "thi", q = qr(), sn = k === "san";
    let qs = pool();
    if (!qs.length) return u.toast("Chưa chọn phần câu hỏi nào.", "bad");
    const n = Math.min(o.n || qs.length, qs.length);
    if (n < qs.length) {
      const s = new Set(u.shuffle(qs, Date.now()).slice(0, n));
      qs = qs.filter((x) => s.has(x));
    }
    if (qs.length > 300) return u.toast("Mỗi phiên tối đa 300 câu. Thầy cô giảm số câu hoặc chọn bớt phần.", "bad", 5000);
    const ts = (x) => (x ? new Date(x).getTime() : null);
    if (h && (!ts(o.end) || ts(o.end) <= Math.max(Date.now(), ts(o.start) || 0))) return u.toast("Hạn nộp phải sau giờ bắt đầu và sau hiện tại.", "bad", 4500);
    const l = lops.find((x) => x.id === o.cls);
    if (q && l && l.hs.length > 60) return u.toast("Bộ thẻ có 60 số, lớp này đông hơn.", "bad", 4500);
    const nhip = sn ? tro().nhip : gv() || q ? "gv" : "hs", vp = k === "nhip" && !q && nhip === "hs" && c.pw && Number(c.show) >= 1;
    // kc, gm giữ cho các phần còn đọc cách ghi cũ: tinh → "dinh", còn lại → "dua"
    const cfg = Object.assign({}, c, { tries: null, show: null, review: null, late: null, khu: t ? null : k, tro: sn ? c.tro : null, cd: t || sn ? null : o.cd, kc: k === "tinh" ? "dinh" : "dua", gm: 0, pw: vp ? 2 : false, lockQ: k === "nhip" && c.tg === "khoa", team: sn && tro().doi ? Number(c.team) || 0 : 0 });
    if (k === "tinh") Object.assign(cfg, { time: 0, tg: "khong", va: 99, chang: 1 });
    cfg.sua = k === "nhip" && nhip === "hs" && !q && Number(c.show) >= 1 && c.sua ? 1 : null;
    if (h || nhip === "gv") cfg.total = sn ? c.total || 0 : 0;
    const meta = { mode: t ? "thi" : "toc", kind: h ? "home" : "live", title: o.title.trim() || set.title, pace: nhip, status: h ? "run" : "wait", show: t ? 0 : k === "tinh" ? 2 : c.show, review: c.review, edit: t, tries: k === "tinh" ? 0 : t || sn || nhip === "gv" ? 1 : c.tries, cfg };
    if (set.id) meta.set = set.id;
    if (h) Object.assign(meta, { start: ts(o.start), end: ts(o.end), late: !!c.late });
    if (q) {
      Object.assign(meta, { tries: 1, show: 2 });
      Object.assign(cfg, { paper: 1, time: 0, tg: "khong", pw: false, em: false, nhacHs: false, choCho: false, guard: false, lockQ: false, anon: false, theo: false });
      if (l) Object.assign(meta, { cls: l.ten, classId: `${nam}/${l.id}` });
    } else if (l) Object.assign(meta, { cls: l.ten, classId: `${nam}/${l.id}`, ls: Object.fromEntries(L360.Lop.roster(l).map((x) => [x.code, x.name])) });
    const chu = nut.textContent;
    nut.disabled = true;
    nut.textContent = "Đang mở phòng…";
    try {
      const code = await A.create(E.uid, set, qs, JSON.parse(JSON.stringify(meta)));
      if (sn && c.tro === "lattranh") { // tranh và đáp án nằm ở nhánh chỉ thầy cô đọc được; máy tự chọn thì tránh bức vừa dùng lần trước
        const L = L360.San.TRANH, m = o.img ? null : L.find((x) => x.id === o.tranh) || u.shuffle(L.filter((x) => x.id !== nho("tranh")), Date.now())[0];
        await S.set(A.p(code, "gr/_tranh"), m ? { img: m.tep, kw: m.kw } : { img: o.img, kw: o.kw });
        if (m) nho("tranh", m.id);
      }
      if (q) {
        const d = l ? L360.Lop.roster(l) : Array.from({ length: o.the }, (_, i) => ({ name: `Thẻ ${i + 1}` })), rand = (i) => (L360.TH ? L360.TH.rand(`the${i}`) : L360.NV.rand());
        await S.update(A.p(code), Object.fromEntries(d.map((x, i) => [`p/qr${u.pad(i + 1)}`, Object.assign({ name: x.name.slice(0, 24), av: rand(i), try: 1, at: S.TS }, x.code ? { sid: x.code } : {})])));
      }
      T.roi();
      X = null;
      if (h) return E.go(`#/phien/${code}`), T.chiaSe(code, meta);
      location.href = `arenachieu.html${A.qs(code)}`;
    } catch (e) {
      E.fail(e, "Chưa tạo được phòng.");
      nut.disabled = false;
      nut.textContent = chu;
    }
  }

  /** Hộp chia sẻ link, mã, QR của một phiên. */
  T.chiaSe = (code, m) => {
    const link = A.link(code), tin = `${m.title}\nLàm bài tại: ${link}\nMã phòng: ${code}${m.end ? `\nHạn nộp: ${u.fmtDateTime(m.end)}` : ""}`;
    const d = u.modal(`<div class="cse"><h2>${m.kind === "home" ? "Đã giao bài" : "Mời học sinh vào phòng"}</h2><div class="cse-b"><div class="cse-q">${u.qr(link, 6)}</div><div><p>Mã phòng</p><p class="cse-m">${code.slice(0, 3)} ${code.slice(3)}</p><p class="cse-l">${esc(link)}</p>${m.end ? `<p>Hạn nộp <b>${u.fmtDateTime(m.end)}</b></p>` : ""}</div></div><div class="row"><button class="btn primary" data-s="tin">${ic("copy")} Sao chép lời nhắn gửi lớp</button><button class="btn" data-s="link">Sao chép link</button><button class="btn" data-s="ma">Sao chép mã</button></div></div>`);
    u.$$("[data-s]", d.el).forEach((b) => (b.onclick = () => u.copy({ tin, link, ma: code }[b.dataset.s]).then(() => u.toast("Đã sao chép.", "ok"))));
    return d;
  };
})();
