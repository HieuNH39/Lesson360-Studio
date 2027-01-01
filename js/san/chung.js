/* 360° Arena – Sân chơi: phần dùng chung cho mọi trò (L360.San). Tệp này nhỏ, nạp cùng trang; mã của từng trò và santro.css chỉ tải khi mở.
   Gắn vào trang: xem docs trong L360.San.mo bên dưới.
     tro = await San.mo(el, "chieu", { ma, lay: () => D })                     màn chiếu (có luôn người dẫn)
     tro = await San.mo(null, "dan", { ma, lay: () => D })                     trang điều khiển: chỉ giữ nhịp, không vẽ
     tro = await San.mo(el, "may", { ma, uid, lay: () => ({meta,state,p,ctl}), xong })   máy học sinh
     tro.capNhat() khi dữ liệu đổi · tro.viec()/lam(k)/dung(on) cho nút của thầy cô · tro.huy()
   Nguyên tắc: máy học sinh chỉ gửi câu trả lời, phiếu, nhịp trống; máy giáo viên tính kết quả rồi ghi ở state/san và san/kq. */
(function () {
  const L360 = window.L360, u = L360.u, San = (L360.San = L360.San || {});
  const S = () => L360.store, A = () => L360.Arena;

  /* ---------- Đội của Sân chơi ---------- m: màu chính, s: màu sáng (đọc được trên nền tối) */
  San.DOI = [
    { id: "lac", ten: "Chim Lạc", m: "#D23A22", s: "#FF8A5C" },
    { id: "song", ten: "Sóng", m: "#2673B8", s: "#7CC4FF" },
    { id: "truc", ten: "Trúc", m: "#2F8F57", s: "#8FE0A6" },
    { id: "sao", ten: "Sao", m: "#D99A1E", s: "#FFE08A" },
    { id: "gio", ten: "Gió", m: "#1D9A9A", s: "#86E6DE" },
    { id: "may", ten: "Mây", m: "#8A5BB8", s: "#D7B3FF" }
  ];
  const HIEU = {
    lac: '<path d="M50,-14 L22,-20 C14,-26 2,-28 -4,-24 C-14,-32 -30,-36 -44,-32 C-32,-28 -24,-22 -20,-14 C-26,-4 -40,4 -58,8 C-46,12 -30,10 -18,6 C-24,16 -28,28 -40,40 C-22,34 -8,22 0,6 C8,4 14,-2 18,-10 Z"/>',
    song: [0, 1, 2].map((i) => `<path fill="none" stroke-width="9" d="M-46,${-12 + i * 22} C-34,${-38 + i * 22} -14,${-38 + i * 22} -10,${-18 + i * 22} C-4,${-6 + i * 22} 8,${-10 + i * 22} 8,${-22 + i * 22} C16,${-40 + i * 22} 36,${-36 + i * 22} 44,${-14 + i * 22}"/>`).join(""),
    truc: '<path fill="none" stroke-width="9" d="M-6,46 L-6,14 M-5,6 L-2,-22 M-1,-30 L4,-48"/><path d="M0,8 C18,-10 34,-10 48,-4 C34,8 18,14 0,8 Z M-6,-4 C-22,-22 -38,-22 -50,-14 C-38,-4 -22,2 -6,-4 Z M0,-24 C14,-44 30,-44 42,-40 C32,-28 16,-20 0,-24 Z M-8,24 C-24,12 -36,14 -46,22 C-34,30 -20,32 -8,24 Z"/>',
    sao: `<path d="M${Array.from({ length: 24 }, (_, i) => { const g = (i / 24) * 6.28318 - 1.5708, q = i % 2 ? 15 : 34; return `${(Math.cos(g) * q).toFixed(1)},${(Math.sin(g) * q).toFixed(1)}`; }).join(" L")} Z"/><circle r="44" fill="none" stroke-width="5"/>`,
    gio: '<path fill="none" stroke-width="9" d="M-48,-18 H14 C34,-18 34,-46 14,-44 C4,-43 2,-34 8,-30 M-48,2 H34 C54,2 52,30 32,28 C22,27 20,18 26,14 M-38,22 H4 C20,22 18,44 2,42"/>',
    may: '<path d="M-34,26 C-58,26 -58,-6 -34,-8 C-32,-36 6,-42 14,-18 C40,-28 58,2 38,14 C40,24 32,28 24,26 Z"/>'
  };
  San.HIEU = HIEU;
  San.hieu = (i, them = "") => `<svg class="sn-hieu" viewBox="-60 -60 120 120" aria-hidden="true" ${them}>${HIEU[(San.DOI[i] || San.DOI[0]).id]}</svg>`;

  /* ---------- Danh mục trò ---------- */
  San.DS = [
    {
      id: "trongtran", ten: "Trống Trận", nhip: "gv", nhac: "trongtran", doi: [2, 2], cau: [4, 10], phut: 10, chua: false,
      mo: "Hai đội thi tài. Trả lời đúng để có sức, rồi cả đội gõ trống đúng nhịp để đẩy thanh trận về phía mình.",
      luat: ["Trả lời đúng thì đội có thêm sức. Chắc chắn mà đúng được nhiều hơn.", "Cả đội gõ trống đúng nhịp.", "Hết trận, thanh trận nghiêng về đội nào thì đội ấy thắng."],
      caiDat: [{ k: "time", ten: "Thời gian mỗi câu", kieu: "chon", chon: [[20, "20 giây"], [30, "30 giây"], [45, "45 giây"], [60, "60 giây"]], md: 30 }, { k: "team", ten: "Số đội", kieu: "chon", chon: [[2, "2 đội"]], md: 2 }]
    },
    {
      id: "vuan", chua: false, ten: "Vụ án 0 giờ", nhip: "hs", nhac: "vuan", doi: [2, 6], cau: [6, 12], phut: 15,
      mo: "Nửa đêm có chuyện lạ. Trả lời đúng để mở từng ngăn hồ sơ, mỗi bạn trong tổ giữ vài manh mối. Ghép lại, tổ em sẽ phá án.",
      luat: ["Trả lời đúng để mở ngăn hồ sơ và nhận manh mối.", "Mỗi bạn giữ manh mối khác nhau, phải kể cho cả tổ nghe.", "Hết giờ điều tra, cả tổ cùng chỉ ra đáp án."],
      caiDat: [{ k: "team", ten: "Số tổ", kieu: "chon", chon: [[2, "2 tổ"], [3, "3 tổ"], [4, "4 tổ"], [5, "5 tổ"], [6, "6 tổ"]], md: 4, goiY: "Mỗi tổ nên có 4 đến 8 bạn" }, { k: "vu", ten: "Vụ án", kieu: "chon", chon: [["", "Máy chọn"]], md: "" }, { k: "total", ten: "Thời gian điều tra", kieu: "chon", chon: [[6, "6 phút"], [8, "8 phút"], [10, "10 phút"], [15, "15 phút"]], md: 8 }]
    },
    {
      id: "dua", chua: false, ten: "Đua thuyền rồng", nhip: "gv", nhac: "dua", doi: [2, 6], cau: [4, 10], phut: 10,
      mo: "Mỗi đội một thuyền rồng trên sông. Trả lời đúng để thuyền có sức, rồi cả đội chạm máy thật nhanh để chèo.",
      luat: ["Trả lời đúng thì thuyền có thêm sức.", "Sau mỗi câu, cả đội chạm máy thật nhanh để chèo.", "Chặng cuối tính gấp đôi. Thuyền đi xa nhất về nhất."],
      caiDat: [{ k: "team", ten: "Số đội", kieu: "chon", chon: [[2, "2 đội"], [3, "3 đội"], [4, "4 đội"], [5, "5 đội"], [6, "6 đội"]], md: 4 }, { k: "time", ten: "Thời gian mỗi câu", kieu: "chon", chon: [[20, "20 giây"], [30, "30 giây"], [45, "45 giây"], [60, "60 giây"]], md: 30 }]
    },
    {
      id: "thuongcang", chua: true, ten: "Thương cảng", nhip: "gv", nhac: "thuongcang", doi: [2, 6], cau: [5, 10], phut: 15,
      mo: "Mỗi đội một thuyền buôn dọc bờ biển Việt Nam. Câu đúng cho vốn và gió, cả đội chọn cảng để mua rẻ bán đắt.",
      luat: ["Trả lời đúng thì đội có thêm vốn và thêm gió để đi xa.", "Bỏ phiếu chọn cảng. Mua ở nơi rẻ, bán ở nơi đắt.", "Coi chừng bão. Hết chuyến, đội nhiều tiền nhất thắng."],
      caiDat: [{ k: "team", ten: "Số đội", kieu: "chon", chon: [[2, "2 đội"], [3, "3 đội"], [4, "4 đội"], [5, "5 đội"], [6, "6 đội"]], md: 4 }, { k: "time", ten: "Thời gian mỗi câu", kieu: "chon", chon: [[20, "20 giây"], [25, "25 giây"], [30, "30 giây"], [45, "45 giây"]], md: 25 }]
    },
    {
      id: "lattranh", chua: false, ten: "Lật tranh", nhip: "gv", nhac: "lattranh", doi: null, cau: [4, 8], phut: 6,
      mo: "Khởi động cả lớp. Lớp trả lời đúng thì gạch bông lật ra, lộ dần một bức tranh bí mật. Ai đoán ra sớm được nhiều điểm.",
      luat: ["Cả lớp trả lời càng đúng, tranh lật càng nhiều mảnh.", "Đoán được bức tranh lúc nào thì gửi lúc đó, càng sớm càng nhiều điểm.", "Gửi đoán sai vẫn được đoán lại sau vài giây."],
      caiDat: [{ k: "tranh", ten: "Bức tranh", kieu: "tranh" }, { k: "manh", ten: "Số mảnh", kieu: "chon", chon: [[12, "12 mảnh"], [20, "20 mảnh"], [30, "30 mảnh"]], md: 20 }, { k: "time", ten: "Thời gian mỗi câu", kieu: "chon", chon: [[15, "15 giây"], [20, "20 giây"], [30, "30 giây"]], md: 20 }]
    }
  ];
  // Tranh có sẵn của trò Lật tranh (vẽ bằng tools/tranh). kw: các cách gọi được tính là đúng, cách đầu tiên hiện lúc mở tranh
  San.TRANH = [
    ["motcot", "Chùa Một Cột", "Chùa Diên Hựu/Liên Hoa Đài"], ["thaprua", "Tháp Rùa", "Hồ Gươm/Hồ Hoàn Kiếm"], ["cotco", "Cột cờ Hà Nội", "Cột cờ/Kì đài Hà Nội"],
    ["kimtuthap", "Kim tự tháp", "Kim tự tháp Ai Cập"], ["pactenong", "Đền Pác-tê-nông", "Pác-tê-nông/Parthenon"], ["truongthanh", "Vạn Lí Trường Thành", "Trường Thành"]
  ].map(([id, ten, kw]) => ({ id, ten, kw: `${ten}/${kw}`, tep: `assets/san/tranh/${id}.webp`, nho: `assets/san/tranh/${id}-n.webp` }));
  San.DS.forEach((x) => (x.the = `assets/san/${x.id}-the.webp`));
  San.get = (id) => San.DS.find((x) => x.id === id) || San.DS[0];
  San.datDat = (id) => ({ trongtran: { y: 0.86 }, vuan: { y: 0.94 }, dua: { y: 0.95 }, thuongcang: { y: 0.93 }, lattranh: { y: 0.93 } })[id] || { y: 0.9 };

  /* ---------- Tải mã, giao diện của trò ---------- */
  const TEP = { trongtran: ["trongtran"], lattranh: ["lattranh.ve", "lattranh"], vuan: ["vuan.vu", "vuan"], thuongcang: ["thuongcang"], dua: ["dua.ve", "dua"] }, MAY = { trongtran: ["trongtran.may"], vuan: ["vuan.may"], lattranh: ["may", "lattranh.may"], dua: ["may", "dua.may"] };
  const BAN = "23e4b616"; // mã nội dung của js/san, css và bộ ánh sáng, do tools/build_pages.py ghi: đổi trò là máy lấy bản mới ngay
  const ban = (f) => `${f}?v=${BAN}`;
  // Báo trình duyệt tải trước cả loạt cùng lúc; loadScript bên dưới vẫn chạy đúng thứ tự
  const daBao = new Set(), baoTruoc = (ds) => ds.forEach((f) => { const h = ban(f); if (daBao.has(h)) return; daBao.add(h); const k = document.createElement("link"); k.rel = "preload"; k.as = "script"; k.href = h; document.head.appendChild(k); });
  San.ban = ban;
  let css = null;
  const napCss = () => css || (css = new Promise((r) => {
    const l = document.createElement("link");
    l.rel = "stylesheet"; l.href = ban("assets/css/santro.css"); l.onload = l.onerror = () => r();
    document.head.appendChild(l);
  }));
  const chu = () => Promise.race([Promise.all(["600 20px Nunito", "700 20px Nunito", "800 40px Nunito"].map((f) => document.fonts.load(f, "Trống Ải Đội"))).catch(() => {}), new Promise((r) => setTimeout(r, 2500))]);
  San.nap = async (tro, vai) => {
    const l = vai === "dan" ? [] : ["ve", "sang", "cau"], cua = (TEP[tro] || TEP.trongtran).concat(vai === "may" ? MAY[tro] || [] : []);
    baoTruoc(l.filter((f) => !San["_" + f]).concat(San[tro] && vai !== "may" ? [] : cua).map((f) => `js/san/${f}.js`));
    if (vai !== "dan") napCss();
    if (vai !== "dan" && !L360.Sang) await u.loadScript(ban("js/core/anhsang.js")).catch(() => {}); // bộ ánh sáng chung; thiếu thì trò vẫn chạy
    for (const f of l) if (!San["_" + f]) await u.loadScript(ban(`js/san/${f}.js`));
    for (const f of cua) await u.loadScript(ban(`js/san/${f}.js`));
    if (vai !== "dan") await Promise.all([napCss(), chu()]);
    return San[tro];
  };

  /* ---------- Bối cảnh cho trò (ctx) ---------- */
  const chuoi = (v) => String(v == null ? "" : v);
  San.dsGoi = (l) => l.map((x) => [x.uid.slice(0, 10), chuoi(x.ten).replace(/[|\n]/g, " ").slice(0, 24), x.av || "", x.tm == null ? "" : x.tm].join("|")).join("\n");
  San.dsMo = (v) => (v ? String(v).split("\n").map((d) => { const c = d.split("|"); return { uid: c[0], ten: c[1] || "", av: c[2] || "", tm: c[3] === "" || c[3] == null ? null : Number(c[3]), on: 1 }; }).filter((x) => x.uid) : []);
  const nen = (o, vai) => {
    const P = (x) => A().p(o.ma, x);
    const c = {
      ma: o.ma, vai, giaoVien: vai !== "may", nguoi: [], doi: [], TS: S().TS, gio: () => S().now(),
      get cfg() { return (c.meta && c.meta.cfg) || {}; },
      get san() { return (c.state && c.state.san) || null; },
      get nDoi() { return Math.max(0, Math.min(6, Number(c.cfg.team) || 0)); },
      nghe: (d, cb, nhip) => S().on(P(d), cb, nhip),
      lay: (d) => S().get(P(d)),
      xong: o.xong || (() => {}),
      xepDoi() {
        c.doi = Array.from({ length: c.nDoi }, (_, i) => Object.assign({ i, nguoi: [] }, San.DOI[i]));
        c.nguoi.forEach((x) => x.tm != null && c.doi[x.tm] && c.doi[x.tm].nguoi.push(x));
      }
    };
    return c;
  };
  const ctxGV = (o, vai) => {
    const c = nen(o, vai), H = () => L360.AHost, cua = () => H() && H().code && H().code() === o.ma;
    let sig = "";
    Object.defineProperties(c, {
      D: { get: () => o.lay() || {} }, meta: { get: () => c.D.meta || {} }, state: { get: () => c.D.state || {} },
      uid: { get: () => (S().auth.user || {}).uid || "" }
    });
    c.chu = () => (cua() ? H().leading() : true); // trang này có đang giữ nhịp trận không
    c.moi = () => {
      const D = c.D, on = D.on || {}, ctl = D.ctl || {}, gio = c.gio(), so = A().soTen ? A().soTen(D) : {};
      const l = u.entries(D.p).map(([uid, p]) => { const n = on[uid] || {}, k = ctl[uid] || {}; return { uid, ten: A().show(D.meta || {}, uid, p) + (so[uid] ? ` (${so[uid]})` : ""), av: (p || {}).av || "", tm: k.tm == null ? null : Number(k.tm), on: k.kick ? 0 : n.h && gio - n.t > 100000 ? 0 : n.t || 0, kick: k.kick }; }).filter((x) => !x.kick).sort((a, b) => (a.uid < b.uid ? -1 : 1));
      const s = JSON.stringify(l.map((x) => [x.uid, x.ten, x.av, x.tm, x.on ? 1 : 0])) + c.nDoi;
      if (s === sig) return;
      sig = s; c.nguoi = l; c.xepDoi(); c.sigNguoi = s;
    };
    c.cau = (i) => { const q = (c.D.q || {})[i]; return q ? A().norm(q) : null; };
    c.khoa = (i) => (c.D.key || {})[i] || null;
    c.layCau = async (i) => c.cau(i); c.layKhoa = async (i) => c.khoa(i);
    c.guiNhieu = (ob) => (cua() ? H().upd(ob) : S().update(A().p(o.ma), ob));
    c.gui = (d, v) => c.guiNhieu({ [d]: v });
    c.me = null; c.tr = 1;
    return c;
  };
  const ctxHS = (o) => {
    const c = nen(o, "may"), X = () => o.lay() || {}, Q = {}, K = {}, cho = {};
    Object.defineProperties(c, {
      meta: { get: () => X().meta || {} }, state: { get: () => X().state || {} }, tr: { get: () => (X().p || {}).try || 1 },
      me: { get: () => { const x = X(), p = x.p || {}, k = x.ctl || {}; return { uid: o.uid, ten: A().show(x.meta || {}, o.uid, p), av: p.av || "", tm: k.tm == null ? null : Number(k.tm) }; } }
    });
    c.uid = o.uid;
    c.chu = () => false;
    c.moi = () => {};
    c.cau = (i) => Q[i] || null;
    c.khoa = (i) => K[i] || null;
    // Tải một lần rồi giữ; luật chưa mở kịp thì thử lại vài lần
    const tai = async (kho, nhanh, i, f) => {
      if (kho[i]) return kho[i];
      const k = nhanh + i;
      return cho[k] || (cho[k] = (async () => {
        for (let n = 0; n < 6; n++) {
          const v = await S().layNhanh(A().p(o.ma, `${nhanh}/${i}`)).catch(() => null);
          if (v) return (kho[i] = f(v));
          await new Promise((r) => setTimeout(r, 350 + n * 450));
        }
        return null;
      })().finally(() => delete cho[k]));
    };
    c.layCau = (i) => tai(Q, "q", i, (v) => A().norm(v));
    c.layKhoa = (i) => tai(K, "key", i, (v) => v);
    // Cả bộ câu (trò tự nhịp)
    c.layHetCau = async () => { const v = (await S().get(A().p(o.ma, "q")).catch(() => null)) || {}; u.entries(v).forEach(([i, q]) => (Q[i] = A().norm(q))); return Q; };
    // Câu trả lời gửi hai đường cho chắc; ô khác (nhịp trống, phiếu bầu…) ghi theo đúng thứ tự
    c.gui = (d, v) => (/^ans\//.test(d) ? S().ghiChac : S().set)(A().p(o.ma, d), v);
    c.guiNhieu = (ob) => (Object.keys(ob).some((k) => /^ans\//.test(k)) ? S().capNhatChac : S().update)(A().p(o.ma), ob);
    // Gửi lâu: hiện "Đang gửi"; chỉ nói mất mạng khi đã thử và máy chủ thật sự không trả lời
    c.bapLau = (con, bao, ms = 2200) => { const h = setTimeout(async () => { if (con()) bao("Đang gửi câu trả lời", "Em đợi một chút nhé."); for (; con(); await new Promise((r) => setTimeout(r, 3000))) if (!(await S().thu()) && con()) bao("Máy em đang mất mạng", "Câu trả lời đã được giữ, có mạng là tự gửi."); }, ms); return () => clearTimeout(h); };
    const tat = c.nghe("san/ds", (v) => { c.nguoi = San.dsMo(v); c.xepDoi(); c.sigNguoi = v; o.doiDs && o.doiDs(); }, () => (c.meta.status === "run" ? 45000 : 12000));
    c.tatDs = tat;
    return c;
  };

  // Nhãn đội cạnh tên trò trên thanh đầu của máy học sinh; khung vẽ lại thanh đầu thì gắn lại
  San.nhanDau = (bo) => {
    const HS = L360.HS, t = HS && HS.lopDau && HS.lopDau.querySelector(".d-ten"), c = t && t.nextElementSibling, co = c && c.classList.contains("d-doi"), h = !bo && t && HS.nhanDoi ? HS.nhanDoi() : "";
    if (!t || (co && c._h === h)) return;
    if (co) c.remove();
    if (h) { t.insertAdjacentHTML("afterend", h); t.nextElementSibling._h = h; }
  };

  /* ---------- Mở trò ---------- */
  San.mo = async (el, vai, o) => {
    const m = (o.lay() || {}).meta || {}, id = (A().tro && A().tro(m)) || (m.cfg || {}).tro || "trongtran", T = await San.nap(id, vai);
    let v = null, ctx = null;
    if (vai === "may") o = Object.assign({}, o, { doiDs: () => v && v.capNhat(ctx) });
    ctx = vai === "may" ? ctxHS(o) : ctxGV(o, vai);
    ctx.moi();
    const dan = vai === "may" ? null : San.nguoiDan(ctx, T, () => X.khoa());
    if (el) el.classList.add("sn", `sn-${vai}`, `sn-${id}`);
    v = vai === "chieu" ? T.chieu(el, ctx, dan) : vai === "may" ? T.may(el, ctx) : null;
    let tat = null;
    const X = {
      tro: id, ctx, dan,
      // Máy chủ chưa có luật cho nhánh san: thay cả cảnh bằng một thẻ báo rõ việc cần làm
      khoa() {
        if (vai !== "chieu" || tat) return;
        if (v) (v.huy(), (v = null));
        el.innerHTML = `<main class="sn-loi"><section class="sn-khung"><h1>Sân chơi chưa mở được</h1><p>Máy chủ chưa có bộ luật mới. Thầy cô đăng luật trong Firebase rồi mở lại phòng. Học theo nhịp độ và Tinh thông vẫn chạy bình thường.</p><button type="button" class="nc" data-a="thoat">Thoát</button></section></main>`;
        const nen = L360.Canh ? L360.Canh.dung(el, "sandau", { vai: "chieu" }) : null, co = () => { const r = el.getBoundingClientRect(); el.style.setProperty("--u", Math.min(r.width / 1600, r.height / 825).toFixed(4)); }, ro = new ResizeObserver(co);
        co(); ro.observe(el); tat = () => { ro.disconnect(); nen && nen.huy && nen.huy(); };
      },
      capNhat() { ctx.moi(); dan && dan.capNhat(); v && v.capNhat(ctx); },
      viec: () => (dan ? dan.viec() : null),
      lam: (k) => dan && dan.lam(k),
      dung: (on) => dan && dan.dung(on),
      dangDung: () => !!(ctx.san && ctx.san.g),
      get S() { return v && v.S; }, // sân khấu (đo thời gian vẽ)
      tinh: () => T.tinh(ctx),
      huy() { dan && dan.huy(); v && v.huy(); tat && tat(); ctx.tatDs && ctx.tatDs(); if (el) { el.classList.remove("sn", `sn-${vai}`, `sn-${id}`); el.innerHTML = ""; } }
    };
    X.capNhat();
    return X;
  };

  /* ---------- Người dẫn: khung chung giữ nhịp trận, chỉ ghi khi trang này làm chủ ----------
     T.dan(ctx, D) → { mo(), nhip(gio), viec(), lam(k) }: trò chỉ viết luật; khung lo đồng hồ, danh sách người chơi, tạm dừng, chống bấm đúp. */
  const tuChoi = (e) => /PERMISSION_DENIED/i.test((e && e.code) || "") || /permission.denied/i.test(String(e && e.message));
  San.nguoiDan = (ctx, T, khiKhoa) => {
    let khoa = false, coDs = !!L360.A_paper; // coDs: máy chủ đã nhận danh sách, tức là có luật cho nhánh san; khoa: máy chủ từ chối, thôi không ghi nữa
    let ban = 0, dsCu = "", dsLuc = 0, bam = 0, dem = 0, cuoi = 0, nghi = 0, choTu = 0;
    const ghi = (ob) => { ban = Date.now(); return Promise.resolve(ctx.guiNhieu(ob)).catch((e) => console.warn(e)).finally(() => (ban = Date.now() - 1200)); };
    const D = { ghi, get ban() { return Date.now() - ban < 1600; } };
    const L = T.dan(ctx, D);
    const nhip = () => {
      const m = ctx.meta, chu = ctx.chu();
      if (m.status !== "run" || ctx.san) choTu = 0; else choTu = choTu || Date.now();
      if (!m.status || khoa || (!chu && !(choTu && Date.now() - choTu > 5000))) return; // trang phụ chỉ tự hỏi máy chủ khi đợi quá 5 giây mà trận chưa mở
      // Danh sách để máy học sinh hiện bạn cùng đội: ghi khi có thay đổi, giãn ít nhất 4 giây
      const s = San.dsGoi(ctx.nguoi);
      if (s !== dsCu && Date.now() - dsLuc > 4000 && ctx.nguoi.length && !L360.A_paper) {
        dsCu = s; dsLuc = Date.now();
        if (s !== chuoi((ctx.D.san || {}).ds)) S().set(A().p(ctx.ma, "san/ds"), s).then(() => (coDs = true)).catch((e) => { dsCu = ""; if (tuChoi(e) && !ctx.san) ((khoa = true), khiKhoa && khiKhoa()); }); // lỗi mạng thì bốn giây sau ghi lại
      }
      if (!chu) return;
      if (m.status === "pause") return void (nghi = nghi || cuoi || ctx.gio());
      if (m.status !== "run" || D.ban) return;
      if (nghi) { const l = ctx.gio() - nghi; nghi = 0; cuoi = ctx.gio(); if (l > 600 && ctx.san && L.doiGio) return void L.doiGio(l); }
      cuoi = ctx.gio();
      if (!ctx.san) return void (ctx.nguoi.length && (coDs || (ctx.D.san || {}).ds) && (!ctx.nDoi || ctx.nguoi.every((x) => x.tm != null) || dem++ > 12) && L.mo());
      L.nhip(ctx.gio());
    };
    const h = setInterval(nhip, 200);
    return {
      capNhat() {}, huy: () => clearInterval(h),
      viec() {
        const m = ctx.meta;
        if (khoa) return { k: "", ten: "Chưa mở được", off: true };
        if (m.status === "wait") return { k: "batdau", ten: "Bắt đầu", off: !ctx.nguoi.length };
        if (m.status === "pause") return { k: "tieptuc", ten: "Chơi tiếp" };
        if (ctx.san && ctx.san.b === "ket") return { k: "tongket", ten: "Tổng kết" };
        if (m.status === "end") return { k: "tongket", ten: "Tổng kết" };
        return ctx.san ? L.viec(ctx.gio()) : { k: "", ten: "Đang chia đội", off: true };
      },
      lam(k) {
        if (Date.now() - bam < 500) return;
        bam = Date.now();
        const H = L360.AHost;
        if (k === "batdau") return H && H.start ? H.start() : ghi({ "meta/status": "run", "state/t0": S().TS });
        if (k === "tieptuc") return H && H.pause && H.pause();
        return ctx.san && L.lam(k, ctx.gio());
      },
      dung(on) { return ctx.san && L.dung && L.dung(on, ctx.gio()); }
    };
  };

  /* Hàng đội trên cùng của màn chiếu, dùng chung cho mọi trò chia đội: mỗi đội một ô, giữa là đồng hồ.
     H.dat(i, số, phần 0…1, "nhat"|"mo"|"") · H.co(i, html) dấu nhỏ sau tên · H.gio(số, nhãn, gấp): không nhãn là đồng hồ sáng, có nhãn là ô chữ · H.an(true) ẩn cả hàng */
  San.hang = (goc, ctx, ten = "Đội") => {
    const e = document.createElement("header"), o = {}; let n = -1, g = null;
    e.className = "sn-hang"; goc.appendChild(e);
    const viet = (x, h) => { if (x && x._h !== h) { x._h = h; x.innerHTML = h; } };
    return {
      el: e,
      dung() {
        if (n === ctx.nDoi) return;
        n = ctx.nDoi; e.dataset.n = n; const l = ctx.doi.map((d) => `<div class="sn-doi" data-tm="${d.i}" title="${ten} ${d.ten}" style="--c:${d.m};--s:${d.s}"><i>${San.hieu(d.i)}</i><b>${d.ten}</b><em></em><span></span><u><s></s></u></div>`), nua = Math.ceil(n / 2);
        e.innerHTML = `<div>${l.slice(0, nua).join("")}</div><p class="sn-gio"><small></small><b></b></p><div>${l.slice(nua).join("")}</div>`;
        ctx.doi.forEach((d) => { const x = e.querySelector(`[data-tm="${d.i}"]`); o[d.i] = { e: x, em: x.querySelector("em"), so: x.querySelector("span"), s: x.querySelector("s") }; });
        g = e.querySelector(".sn-gio");
      },
      dat(i, chu, p = 0, lop = "") { const x = o[i]; if (!x) return; viet(x.so, chu); x.s.style.width = `${San.kep(p, 0, 1) * 100}%`; const k = `sn-doi ${lop}`; if (x.e.className !== k) x.e.className = k; },
      co(i, h) { o[i] && viet(o[i].em, h); },
      gio(so, nhan = "", gap = false) { if (!g) return; viet(g.firstChild, nhan); viet(g.lastChild, String(so)); g.className = `sn-gio ${nhan ? "chu" : ""} ${gap ? "gap" : ""} ${so === "" ? "trong" : ""}`; },
      an(on) { e.classList.toggle("an", on); }
    };
  };

  // Hàng đội trên cùng của máy học sinh: đội, tên em, bước đang chơi, thành tích, nút tiếng. Khung ngoài không cần thanh đầu riêng.
  San.hud = (el, ctx, o) => {
    const d = o.doi != null ? San.DOI[o.doi] : null, tat = L360.AN && L360.AN.dangTat ? L360.AN.dangTat() : false;
    const h = `<div class="sn-toi" style="--c:${d ? d.m : "transparent"};--s:${d ? d.s : "#ffe9c2"}">${d ? San.hieu(o.doi) : ""}<p><b>${d ? `${o.tien || "Đội"} ${d.ten}` : u.esc(ctx.me.ten)}</b>${d ? `<span>${u.esc(ctx.me.ten)}</span>` : ""}</p></div><p class="sn-giua">${o.giua || ""}</p><span class="sn-phai">${o.phai || ""}</span><button type="button" class="sn-loa" aria-label="${tat ? "Bật" : "Tắt"} âm thanh"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9z"/>${tat ? '<path d="M17 9l5 6M22 9l-5 6"/>' : '<path d="M16 9c1.6 1.8 1.6 4.2 0 6M18.6 6.6c3 3 3 7.8 0 10.8"/>'}</svg></button>`;
    if (el._h === h) return;
    el._h = h; el.innerHTML = h; el.classList.add("sn-hud");
    const b = el.querySelector(".sn-loa"); b.onclick = (e) => { e.stopPropagation(); if (L360.AN) L360.AN.tat(!L360.AN.dangTat()); el._h = ""; San.hud(el, ctx, o); };
  };

  /* ---------- Vài phép tính dùng chung ---------- */
  San.kep = (v, a, b) => Math.max(a, Math.min(b, v));
  San.muot = (t) => ((t = San.kep(t, 0, 1)), t * t * (3 - 2 * t));
  San.nay = (t) => ((t = San.kep(t, 0, 1)), t === 1 ? 1 : 1 + Math.pow(2, -9 * t) * Math.sin((t * 8 - 0.75) * 2.0944) * -1); // nảy qua đích rồi về
  San.tenNgan = (n) => { const s = String(n || "").trim(); return s.length <= 11 ? s : s.split(/\s+/).slice(-2).join(" ").slice(0, 14); };
  San.so = (n) => Math.round(n).toLocaleString("vi-VN");
  San.it = () => window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  // Tỉ lệ đúng của một câu trả lời: 0…1, null nếu không chấm
  San.cham = (ctx, i, v) => { const q = ctx.cau(i), k = ctx.khoa(i); return q && k && v != null ? A().ratio(q.type, k.k, v, ctx.cfg.tf) : null; };
  // Câu dùng để chơi: mọi câu có chấm được và câu khảo sát; bỏ tự luận vì không chấm ngay được
  San.cauChoi = (ctx) => Array.from({ length: ctx.meta.n || 0 }, (_, i) => i).filter((i) => { const q = (ctx.D.q || {})[i]; return q && q.type !== "essay"; });
})();
