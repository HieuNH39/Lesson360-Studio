/* 360° Arena – máy học sinh: dữ liệu của một phiên (kết nối, bài làm của em, gửi câu trả lời, đáp án, vật phẩm).
   Trang này không bao giờ có đáp án của câu chưa trả lời. Điểm, số câu đã vững, thanh điểm đều tính bằng hàm lõi (A.run, A.tinh, A.thanh)
   nên khớp với máy giáo viên; con số chính thức vẫn do máy giáo viên tính.
   HS.G giữ trạng thái; mỗi lần dữ liệu đổi thì gọi HS.ve() (bộ chọn màn ở js/pages/arenachoi.js). */
(function () {
  const L360 = window.L360, u = L360.u, S = L360.store, A = L360.Arena, HS = L360.HS;
  // AA, STA, PWA, GRA: bài làm, mốc hiện câu, vật phẩm đã dùng, điểm chấm tay của em qua mọi lượt { lượt: { ô: … } }
  const G = (HS.G = { uid: "", ma: "", M: null, ST: {}, P: null, C: {}, LB: null, V: {}, Q: {}, K: {}, AA: {}, STA: {}, PWA: {}, GRA: {}, DN: {}, DONE: 0, tr: 1, WR: null, G0: 0, begun: false, san: false, aw: null, awNhan: 0, claims: {} });
  let offs = [], offLb = null, presence = null, mocMay = {}, dangNop = false;
  const p = (x) => A.p(G.ma, x);
  G.p = p;
  G.cfg = () => (G.M && G.M.cfg) || {};
  // Phiên "Leo đỉnh" bản cũ (chưa có cfg.khu) ghi bài theo vòng, không theo ô: chạy như nhịp độ có vòng sửa câu sai
  G.khu = () => { const k = A.khu(G.M); return k === "tinh" && G.cfg().khu !== "tinh" ? "nhip" : k; };
  G.dan = () => G.M.pace === "gv";
  G.nha = () => G.M.kind === "home";
  G.het = () => A.isOver(G.M) || G.M.status === "end";
  G.bay = () => (G.AA[G.tr] = G.AA[G.tr] || {});
  G.cua = (i) => G.bay()[i];
  G.cua2 = (i) => G.bay()[A.L2 + i]; // lần chọn thứ hai: dùng quyền "Chọn lại", hoặc làm lại ở cuối bài
  G.moc = () => (G.STA[G.tr] = G.STA[G.tr] || {});
  G.vp = () => (G.PWA[G.tr] = G.PWA[G.tr] || {});
  // Được báo đúng sai ngay hay không
  G.biet = () => G.M.show >= 1 && !G.M.edit && G.M.mode === "toc";
  G.ten = () => { const t = A.show(G.M, G.uid, G.P); return Number(G.C.so) > 1 && !G.cfg().anon ? `${t} (${G.C.so})` : t; };
  G.D = () => ({ code: G.ma, meta: G.M, q: G.Q, key: G.K, state: G.ST, ans: { [G.uid]: G.AA }, st: { [G.uid]: G.STA }, gr: { [G.uid]: G.GRA }, pw: { [G.uid]: G.PWA }, done: { [G.uid]: G.DN }, ctl: { [G.uid]: G.C }, p: { [G.uid]: G.P } });
  // Kết quả lượt đang làm; chỉ tính những câu máy em đã có đáp án (hoặc dạng khỏi cần đáp án)
  G.run = (tr = G.tr) => {
    const d = G.D(), an = {};
    u.entries(G.AA[tr]).forEach(([o, a]) => { const i = A.cauO(o)[0], t = (G.Q[i] || {}).type; if (G.K[i] || t === "essay" || A.ks(t)) an[o] = a; });
    d.ans = { [G.uid]: { [tr]: an } };
    return A.run(d, G.uid, tr);
  };
  G.tinh = () => A.tinh(G.D(), G.uid);
  // Kết quả câu i: chấm câu trả lời v, hoặc lấy lần tốt nhất em đã làm trong lượt này
  G.cham = (i, v) => {
    const q = G.Q[i], k = G.K[i], c = (x) => A.ratio(q.type, k.k, x, G.cfg().tf);
    if (!k || !q) return null;
    if (v !== undefined) return c(v);
    const l = [G.cua(i), G.cua2(i), G.bay()[A.L3 + i]].filter(Boolean).map((a) => c(a.v));
    return l.length ? Math.max(...l) : c(undefined);
  };

  /* ---------- Thứ tự câu, thứ tự phương án ---------- */
  G.ord = () => {
    const tinh = G.khu() === "tinh", a = Array.from({ length: G.M.n }, (_, i) => i).filter((i) => tinh || !G.WR || G.WR.includes(i));
    return G.cfg().shufQ && !G.dan() ? u.shuffle(a, `${G.uid}${G.ma}${tinh ? 1 : G.tr}`) : a;
  };
  // lan: lần làm thứ mấy của câu (tinh thông đảo lại phương án mỗi lần quay lại)
  G.pa = (i, lan) => {
    const q = G.Q[i], a = q.opts.map((_, k) => k), c = G.cfg();
    if (q.fix || !/^(mcq|multi)$/.test(q.type)) return a;
    // Câu quay lại thì phương án phải khác chỗ so với lần liền trước
    if (lan) { const t = (k) => (k || c.shufO ? u.shuffle(a, `${G.uid}${G.ma}o${i}k${k}`) : a), x = t(lan); return x.join() === t(lan - 1).join() ? x.slice(1).concat(x[0]) : x; }
    if (lan === 0) return c.shufO ? u.shuffle(a, `${G.uid}${G.ma}o${i}k0`) : a;
    // Thầy cô dẫn: chữ A, B, C, D trên máy phải trùng với màn chiếu
    return c.shufO && !(G.dan() && G.M.kind === "live") ? u.shuffle(a, `${G.uid}${G.ma}${G.tr}o${i}`) : a;
  };

  /* ---------- Phòng em đã vào trên máy này ---------- */
  const KG = "l360:ar-gan";
  G.gan = () => { try { return JSON.parse(HS.nho(KG) || "[]").filter((x) => x && /^\d{6}$/.test(x.ma)); } catch (e) { return []; } };
  G.nhoPhong = () => {
    if (!G.M || !G.P || L360.xem) return;
    const m = G.M, x = { ma: G.ma, t: m.title, n: m.n, k: m.kind, e: m.end || 0, th: A.cd(m), d: G.khu() === "tinh" ? G.tinh().vung : Object.keys(G.bay()).filter((o) => o < A.L2).length, x: G.DONE || G.het() ? 1 : 0, at: S.now() }, l = G.gan(), o = l.find((y) => y.ma === G.ma);
    if (o && o.d === x.d && o.x === x.x && o.t === x.t) return;
    HS.nho(KG, JSON.stringify([x, ...l.filter((y) => y.ma !== G.ma)].slice(0, 12)));
  };

  /* ---------- Kết nối ---------- */
  const may = () => { const a = navigator.userAgent, ipad = /iPad/.test(a) || (/Macintosh/.test(a) && navigator.maxTouchPoints > 1); return ipad ? "iPad" : /iPhone/.test(a) ? "iPhone" : /Android/.test(a) ? (/Mobile/.test(a) ? "Điện thoại Android" : "Máy tính bảng Android") : /Windows/.test(a) ? "Windows" : /Mac/.test(a) ? "Mac" : /CrOS/.test(a) ? "Chromebook" : "Khác"; };
  G.roi = () => { offs.forEach((f) => f()); offs = []; offLb && offLb(); offLb = null; };
  // Trả về "" nếu vào được, hoặc câu báo lỗi để hiện ở màn nhập mã
  G.noi = async (ma) => {
    G.roi();
    Object.assign(G, { ma, san: false, begun: false, xemKq: false, DONE: 0, aw: null, awNhan: 0, vpTat: false, M: null, ST: {}, P: null, C: {}, LB: null, V: {}, Q: {}, K: {}, claims: {} });
    dangNop = false;
    let loi = 0;
    const m0 = await S.get(p("meta")).catch(() => ((loi = 1), null));
    if (!m0) return loi ? "Chưa kết nối được. Em kiểm tra mạng rồi thử lại nhé." : "Mã này chưa đúng. Em xem lại mã trên màn chiếu nhé.";
    if ((m0.cfg || {}).paper) return "Phiên này trả lời bằng thẻ QR, em cất máy và giơ thẻ nhé.";
    // Còn suất thì dùng kết nối thường trực (tức thời và nhẹ nhất), hết suất thì hỏi máy chủ định kì theo nhịp T bên dưới
    if (S.live && !A.isOver(m0) && m0.kind !== "home") await S.live(m0.pace !== "gv");
    G.M = m0;
    // Nhịp hỏi đổi theo lúc: chờ bắt đầu thì dày, đang làm bài thì thưa, xong rồi thì rất thưa. Đây là phần tốn dung lượng nhất của cả trận
    let het = 0;
    const T = () => {
      if (!G.M || G.C.lock || G.M.status === "pause") return 2500;
      if (G.het()) return (het = het || Date.now()), Date.now() - het < 45000 ? 3000 : 90000;
      // Đang làm bài về nhà thì hỏi mười giây một lần: đường nối nằm yên lâu là bị mạng cắt ngầm, câu trả lời sau đó phải chờ rất lâu
      if (G.nha()) return G.begun && !G.DONE ? 10000 : 90000;
      if (G.M.status === "wait") return 2500;
      if (G.dan()) return (G.ST.open || {})[G.ST.i] === 1 && !G.cua(G.ST.i) ? 2600 : 1200;
      return G.DONE ? 7000 : 5000;
    };
    // Trạng thái chung thường tới qua dấu v; hai nhánh này chỉ hỏi lại thưa để phòng khi sót dấu
    const T2 = () => (G.M && G.nha() ? 240000 : G.M && G.dan() ? 20000 : 75000);
    if (G.M.ls) G.claims = (await S.get(p("claims")).catch(() => null)) || {};
    G.P = await S.get(p(`p/${G.uid}`)).catch(() => null);
    if (G.P) await G.taiBai();
    const on = (sub, cb, every) => offs.push(S.on(p(sub), cb, every));
    let vCu = null;
    on("meta", (v) => {
      const cu = G.M && G.M.status;
      G.M = v;
      if (!v) return HS.bao2("dong");
      if (cu !== v.status) (cu === "wait" && ngheLb(), HS.doiTrangThai && HS.doiTrangThai(cu, v.status));
      HS.ve(true);
    }, T2);
    on("state", (v) => ((G.ST = v || {}), HS.ve()), T2);
    on(`ctl/${G.uid}`, (v) => {
      const o = G.C, C = (G.C = v || {});
      // Dấu v đổi: trạng thái chung vừa đổi, tải lại các nhánh liên quan
      if (S.light && C.v !== vCu) {
        const a = String(vCu || "").split("."), b = String(C.v || "").split(".");
        vCu = C.v;
        // Dấu riêng cho một em (nộp hộ, mời ra) không có dấu chấm: tải lại tất cả
        S.pull(!b[1] ? /\/(meta|state)$|\/p\/|\/done\// : a[1] === b[1] ? /\/state$/ : /\/(meta|state)$/);
      }
      if (S.light && (C.bd != null) !== (o.bd != null)) S.pull(/\/aw\//);
      if (C.goi && C.goi !== o.goi && S.now() - C.goi < 25000) HS.goiTen && HS.goiTen();
      if (C.nhac && C.nhac !== o.nhac && S.now() - C.nhac < 20000) HS.nhacEm && HS.nhacEm();
      if (C.day && C.day !== o.day) HS.thaDay && HS.thaDay(C.day);
      // Dấu là giờ gửi: vào phòng sau hoặc tải lại trang thì bỏ qua biểu cảm đã cũ
      if (C.e && C.e !== o.e && S.now() - parseInt(C.e, 36) < 9000) HS.nhanEm && HS.nhanEm(C.e);
      // Chỉ có biểu cảm mới thì không cần vẽ lại màn hình
      const bo = (x) => JSON.stringify(Object.assign({}, x, { e: 0, d: 0, v: 0 }));
      if (bo(o) !== bo(C)) HS.ve(true);
    }, T);
    on(`done/${G.uid}`, (v) => { G.DN = v || {}; const d = u.get(G.DN, String(G.tr)) || 0; if (d && !G.DONE && G.P) ((G.DONE = d), HS.ve(true)); });
    if (G.M.mode === "toc") on(`aw/${G.uid}`, async (v) => {
      G.aw = v;
      if (v && !G.awNhan && L360.TD) G.awNhan = await L360.TD.claim(G.ma, v);
      HS.ve(true);
    });
    on(`viol/${G.uid}`, (v) => ((G.V = v || {}), HS.GS && HS.GS.dongBo()));
    on(`p/${G.uid}`, async (v) => {
      const doi = v && G.P && v.try !== G.P.try, moi = v && !G.P, mat = !v && G.P;
      G.P = v;
      if (moi || doi) await G.taiBai();
      if (moi || doi || mat) HS.ve(true);
      if (moi) ngheLb();
    });
    if (S.onConnection && !L360.xem) S.onConnection((v) => HS.mang && HS.mang(v));
    G.san = true;
    ngheLb();
    HS.ve(true);
    return "";
  };
  // Bạn bè trong phòng chờ: chỉ nghe lúc chờ; vào trận thì hỏi khi cần cho nhẹ
  function ngheLb() {
    const can = G.M && G.P && !G.nha() && G.M.status === "wait";
    if (!can) return offLb && (offLb(), (offLb = null));
    if (!offLb) offLb = S.on(p("lb"), (v) => ((G.LB = A.lbMo(v, G.uid)), HS.coBan && HS.coBan(G.LB)), 4000);
  }
  let lbLuc = 0;
  G.layLb = async (cach = 0) => {
    if (cach && Date.now() - lbLuc < cach) return G.LB;
    lbLuc = Date.now();
    const v = A.lbMo(await S.get(p("lb")).catch(() => null), G.uid);
    return v && (G.LB = v);
  };

  /* ---------- Vào phòng ---------- */
  // sid: mã trong danh sách lớp, hoặc "" khi em tự gõ tên. Trả về "" hoặc câu báo lỗi
  G.vao = async (ten, sid) => {
    const v = { name: ten, av: L360.TD.look, try: 1, at: S.TS, dev: may() };
    if (sid) v.sid = sid;
    try {
      if (sid) {
        // Một lệnh ghi cả hai chỗ để một máy không giữ được nhiều tên; máy chủ còn luật cũ thì lùi về hai bước
        await S.update(p(), { [`claims/${sid}`]: G.uid, [`p/${G.uid}`]: v }).catch(async () => { await S.set(p(`claims/${sid}`), G.uid); await S.set(p(`p/${G.uid}`), v); });
      } else await S.set(p(`p/${G.uid}`), v);
      return "";
    } catch (e) {
      console.warn(e);
      if (sid) G.claims = (await S.get(p("claims")).catch(() => null)) || {};
      return sid ? "Tên này đã có bạn chọn. Em chọn đúng tên của mình, hoặc báo thầy cô." : "Chưa vào được phòng. Em thử lại nhé.";
    }
  };

  /* ---------- Bài làm của em ---------- */
  const kVa = () => `l360:ar-va:${G.ma}:${G.uid}`;
  G.taiBai = async () => {
    G.tr = G.P.try || 1;
    const [a, s, d, g, w] = await Promise.all([`ans/${G.uid}`, `st/${G.uid}`, `done/${G.uid}`, `gr/${G.uid}`, `pw/${G.uid}`].map((x) => S.get(p(x)).catch(() => null)));
    const mo = (x) => { const o = {}; u.entries(x).forEach(([t, y]) => { const z = (o[t] = {}); u.entries(y).forEach(([i, v]) => v != null && (z[i] = v)); }); return o; };
    Object.assign(G, { AA: mo(a), STA: mo(s), GRA: mo(g), PWA: mo(w), DN: d || {}, DONE: u.get(d || {}, String(G.tr)) || 0, K: {}, WR: null, G0: 0 });
    // Vòng sửa câu sai: chỉ gồm câu còn sai mang sang từ vòng trước; mở trên máy khác nên không biết thì làm đủ, máy thầy cô vẫn giữ câu đã đúng
    if (G.khu() !== "tinh" && A.va(G.M) && G.tr > 1) {
      G.G0 = null;
      try { const x = JSON.parse(HS.nho(kVa()) || "null"); if (x && x.tr === G.tr && x.w.length) ((G.WR = x.w), (G.G0 = x.g == null ? null : x.g)); } catch (e) {}
    }
    mocMay = Object.fromEntries(Object.keys(G.moc()).map((i) => [i, 1]));
    moHop();
    if (!presence && !G.het()) presence = S.presence(p(`on/${G.uid}`), { d: 1 });
  };
  G.taiCau = async () => {
    if (G.dan()) for (const i of Object.keys(G.ST.open || {})) { if (!G.Q[i]) G.Q[i] = A.norm((await S.get(p(`q/${i}`))) || {}); }
    else if (!Object.keys(G.Q).length) u.entries((await S.get(p("q"))) || {}).forEach(([i, q]) => (G.Q[i] = A.norm(q)));
  };
  G.thieuCau = () => (G.dan() ? Object.keys(G.ST.open || {}).some((i) => !G.Q[i]) : !Object.keys(G.Q).length);
  // Mở lại giữa chừng: tải đáp án của những câu em đã trả lời để tính điểm, chuỗi đúng, số câu đã vững
  G.taiKhoaCu = async () => {
    const can = [...new Set(u.vals(G.AA).flatMap((x) => Object.keys(x)).map((o) => (G.khu() === "tinh" ? A.tuO(o, G.M.n) : A.cauO(o))[0]))].filter((i) => G.Q[i] && !G.K[i] && (!G.dan() || (G.ST.open || {})[i] === 2));
    if (can.length) await Promise.all(can.map(G.khoa));
    return can.length;
  };
  // Đáp án câu i chỉ đọc được sau khi máy chủ đã có câu trả lời của em. Mạng chập chờn thì kiên nhẫn hỏi lại, máy chủ từ chối hẳn thì trả về null
  G.khoa = async (i) => {
    const ma = G.ma;
    for (let lan = 0, tc = 0; G.ma === ma; ) {
      if (G.K[i]) return G.K[i];
      try {
        const k = G.K[i] || (await S.layNhanh(p(`key/${i}`)));
        if (k) return (G.K[i] = k);
        if (++tc > 2) return null;
        await HS.nghi(350 * tc);
      } catch (e) {
        if (tuChoi(e)) { if (++tc > 3) return null; await HS.nghi(350 * tc); } else await doiMang(Math.min(6000, 700 * 2 ** lan++));
      }
    }
    return null;
  };

  /* ---------- Hộp gửi bù và bản nháp ----------
     Câu trả lời được cất vào máy em TRƯỚC khi gửi, máy chủ nhận rồi mới bỏ ra: mất mạng, tải lại trang hay hết pin giữa chừng thì vào lại là gửi tiếp.
     Bản nháp giữ chữ đang gõ, lựa chọn chưa bấm Trả lời và câu em đang đứng, để tải lại trang vẫn đúng chỗ. */
  const kBu = () => `l360:ar-bu:${G.ma}:${G.uid}`, kNhap = () => `l360:ar-nhap:${G.ma}:${G.uid}`;
  const doc = (k) => { try { return JSON.parse(HS.nho(k) || "null"); } catch (e) { return null; } };
  const dangDay = new Map(); // món đang gửi → lời hứa
  let bu = [], nhap = { tr: 0, d: {} }, henNhap = 0; // bu: [{ tr, o, v }]
  const luuBu = () => HS.nho(kBu(), bu.length ? JSON.stringify(bu) : null);
  const ghiNhap = () => { clearTimeout(henNhap); henNhap = 0; if (G.ma && !L360.xem) HS.nho(kNhap(), JSON.stringify(Object.assign({ at: Date.now() }, nhap))); };
  const donNhap = () => { if (nhap.tr !== G.tr) nhap = { tr: G.tr, d: {} }; return nhap; };
  G.nhap = (o) => donNhap().d[o];
  G.luuNhap = (o, v) => { const n = donNhap(); v == null || v === "" ? delete n.d[o] : (n.d[o] = String(v)); henNhap = henNhap || setTimeout(ghiNhap, 300); };
  // Câu em đang đứng (i), để mở lại đúng câu đó
  G.dungO = (i) => { const n = donNhap(); if (i === undefined) return n.i; if (n.i !== i) ((n.i = i), (henNhap = henNhap || setTimeout(ghiNhap, 300))); return i; };
  ["pagehide", "visibilitychange"].forEach((x) => (x === "pagehide" ? window : document).addEventListener(x, () => henNhap && ghiNhap()));
  // Đọc lại lúc vào phòng; dọn đồ của những phòng đã cũ hơn hai tuần
  const moHop = () => {
    const n = doc(kNhap()), daCo = (x) => !G.M.edit && G.bay()[x.o];
    nhap = n && n.tr === G.tr && n.d ? { tr: n.tr, d: n.d, i: n.i } : { tr: G.tr, d: {} };
    bu = (Array.isArray(doc(kBu())) ? doc(kBu()) : []).filter((x) => x && x.tr === G.tr && Number.isInteger(x.o) && typeof x.v === "string" && !daCo(x));
    luuBu();
    try { Object.keys(localStorage).filter((k) => /^l360:ar-nhap:/.test(k)).forEach((k) => { const x = doc(k); if (!x || Date.now() - (x.at || 0) > 12096e5) (localStorage.removeItem(k), localStorage.removeItem(k.replace("nhap", "bu"))); }); } catch (e) {}
  };
  G.conBu = () => bu.filter((x) => x.tr === G.tr);
  const timBu = (o) => bu.find((x) => x.tr === G.tr && x.o === Number(o));
  G.choGui = (o) => (timBu(o) || {}).v; // câu trả lời đã cất mà máy chủ chưa nhận
  G.canGui = (o) => { const x = timBu(o); return x && !dangDay.has(x) ? x.v : undefined; }; // như trên, và chưa có ai đang gửi (vừa mở lại trang)

  const tuChoi = (e) => /PERMISSION_DENIED|^HTTP_4/i.test((e && e.code) || "") || /permission.denied/i.test(String(e && e.message));
  // Đợi tối đa ms, có mạng lại thì thôi đợi ngay
  const doiMang = (ms) => new Promise((ok) => { const f = () => (clearTimeout(h), window.removeEventListener("online", f), ok()), h = setTimeout(f, ms); window.addEventListener("online", f); });

  /* ---------- Gửi ---------- */
  G.thay = (o) => {
    if (G.moc()[o] || G.cua(o) || G.dan()) return;
    const tr = G.tr, st = G.moc();
    st[o] = S.now();
    S.ghiChac(p(`st/${G.uid}/${tr}/${o}`), S.TS).then((t) => { if (typeof t === "number") ((st[o] = t), (mocMay[o] = 1)); }).catch(() => {});
  };
  // Trả về true khi máy chủ đã nhận, false khi máy chủ từ chối hẳn. Mất mạng thì không bỏ cuộc: đợi có mạng rồi gửi tiếp
  G.gui = (o, v) => {
    const x = { tr: G.tr, o: Number(o), v: String(v) };
    bu = bu.filter((y) => y.tr !== x.tr || y.o !== x.o).concat(x);
    luuBu();
    return day(x);
  };
  const day = (x) => { if (!dangDay.has(x)) dangDay.set(x, day1(x).finally(() => dangDay.delete(x))); return dangDay.get(x); };
  async function day1(x) {
    const ma = G.ma, d = p(`ans/${G.uid}/${x.tr}/${x.o}`), b = (G.AA[x.tr] = G.AA[x.tr] || {}), bo = () => { bu = bu.filter((y) => y !== x); luuBu(); };
    const nhan = (a) => { b[x.o] = a; bo(); return true; };
    for (let lan = 0, tc = 0; ; ) {
      if (G.ma !== ma) return false;
      if (!bu.includes(x)) return true; // đã có câu trả lời mới hơn của cùng ô (Phòng Thi được sửa)
      try {
        const r = await (G.M && G.M.edit ? S.set(d, { v: x.v, t: S.TS }) : S.ghiChac(d, { v: x.v, t: S.TS })); // Phòng Thi được sửa nhiều lần nên phải ghi đúng thứ tự
        return nhan(r && typeof r.t === "number" ? { v: x.v, t: r.t, mc: 1 } : { v: x.v, t: S.now() });
      } catch (e) {
        if (!tuChoi(e)) { await doiMang(Math.min(5000, 600 * 2 ** lan++)); continue; }
        // Máy chủ từ chối: có thể đã nhận từ lần trước mà máy em chưa thấy trả lời
        const a = await S.get(d).catch(() => null);
        if (a && a.v != null && (a.v === x.v || !G.M || !G.M.edit)) return nhan({ v: a.v, t: a.t, mc: 1 });
        // Thầy cô vừa tạm dừng hoặc khoá bài: giữ lại, mở ra là gửi tiếp
        const kt = () => G.ma === ma && G.M && !G.het() && (G.M.status === "pause" || G.C.lock);
        if (++tc < 4 && G.M && !G.het()) { S.pull && S.pull(/\/(meta|ctl\/[^/]+)$/); await HS.nghi(700 * tc); while (kt()) ((tc = 0), await HS.nghi(400)); continue; }
        console.warn(e);
        bo();
        if ((b[x.o] || {}).cho) delete b[x.o];
        if (G.ma === ma) u.toast(G.C.lock ? "Bài đang khoá, em chờ thầy cô mở nhé." : !G.M || G.het() ? "Đã hết giờ làm bài nên câu này chưa kịp gửi." : "Câu này chưa gửi được. Em thử lại nhé.", "bad", 3500);
        return false;
      }
    }
  }
  // Gửi nốt mọi câu còn trong hộp
  G.guiHet = () => Promise.all(G.conBu().map(day));
  /* Gửi rồi lấy đáp án. Hai việc đi gần như cùng lúc để đỡ một vòng đi về: lệnh đọc tới ngay sau lệnh ghi thì máy chủ đã cho đọc; lỡ tới sớm hơn thì hỏi lại lúc máy chủ báo đã ghi.
     Câu đã biết đáp án từ lần trước (làm lại) thì chấm ngay trên máy, lệnh gửi chạy phía sau, em không phải chờ.
     Trả về null nếu máy chủ từ chối, { r: null } nếu chưa được biết đúng sai */
  G.dangTra = new Set(); // những câu đang chờ máy chủ trả lời
  G.tra = (i, o, v) => { const h = traCau(i, o, v).finally(() => G.dangTra.delete(h)); G.dangTra.add(h); return h; };
  const traCau = async (i, o, v) => {
    const b = G.biet(), kq = () => ({ r: G.cham(i, String(v)) }), tr = G.tr;
    if (b && G.K[i] && !G.C.lock && G.M.status === "run") {
      G.bay()[o] = { v: String(v), t: S.now(), cho: 1 };
      G.gui(o, v).then((ok) => (ok ? khopGio(tr, o) : HS.ve(true)));
      return kq();
    }
    const gui = G.gui(o, v);
    if (!b) return (await gui) ? { r: null } : null;
    const lay = () => S.layNhanh(p(`key/${i}`)).then((k) => k && (G.K[i] = G.K[i] || k)).catch(() => null), som = S.light ? HS.nghi(45).then(lay) : lay();
    if (!(await gui)) return null;
    // Lệnh đọc đầu về muộn hoặc bị từ chối thì hỏi lại, bên nào có trước thì lấy
    if (!G.K[i]) await Promise.race([som, HS.nghi(90)]);
    if (!G.K[i]) await Promise.race([G.khoa(i), som.then((k) => k || new Promise(() => {}))]);
    khopGio(tr, o);
    return kq();
  };
  // Kết nối thường trực không trả giờ máy chủ: lấy về sau, để điểm trên máy em khớp máy thầy cô. Em không phải chờ việc này
  const khopGio = async (tr, o) => {
    const a = (G.AA[tr] || {})[o], st = G.STA[tr] || {}, ma = G.ma, lay = (d) => S.layNhanh(p(d)).catch(() => null);
    if (!a || S.light) return;
    const [x, t] = await Promise.all([a.mc ? null : lay(`ans/${G.uid}/${tr}/${o}`), mocMay[o] ? null : lay(`st/${G.uid}/${tr}/${o}`)]);
    if (G.ma !== ma || !(G.AA[tr] || {})[o]) return;
    if (x && x.t) G.AA[tr][o] = { v: x.v, t: x.t, mc: 1 };
    if (typeof t === "number") ((st[o] = t), (mocMay[o] = 1));
    if (G.tr === tr) setTimeout(() => G.ma === ma && HS.Dau.chinh(), 1200); // đợi số điểm chạy xong
  };
  // Nộp: gửi bù cho hết rồi mới nộp, vì nộp xong là máy chủ không nhận thêm câu nào
  G.nop = async (viSao) => {
    if (G.DONE || dangNop) return;
    dangNop = true;
    const ma = G.ma, tr = G.tr, d = p(`done/${G.uid}/${tr}`), con = () => G.ma === ma && dangNop && !G.DONE;
    const bao = setTimeout(async () => { if (con()) HS.thongBao("nghi", "Đang nộp bài", "Em đợi một chút nhé."); if (con() && !(await S.thu()) && con()) HS.thongBao("nghi", "Đang nộp bài", "Máy đang mất mạng. Em giữ nguyên trang này, bài đã cất trong máy, có mạng là tự nộp."); }, 1500);
    await G.guiHet();
    // Phòng Thi được sửa đáp án nhiều lần: trước khi nộp thì so bài trên máy với bài máy chủ đang giữ, lệch câu nào ghi lại câu đó
    if (G.M && G.M.edit && G.ma === ma) {
      const co = await S.get(p(`ans/${G.uid}/${tr}`)).catch(() => null);
      if (co) for (const [o, x] of u.entries(G.bay())) if (x && x.v != null && (!co[o] || co[o].v !== x.v)) await G.gui(o, x.v);
    }
    for (let lan = 0, tc = 0; G.ma === ma && !G.DONE; ) {
      try {
        await S.ghiChac(d, S.TS);
        G.DONE = S.now();
      } catch (e) {
        if (!tuChoi(e)) { await doiMang(Math.min(5000, 600 * 2 ** lan++)); continue; }
        const co = await S.get(d).catch(() => 0); // máy thầy cô có thể đã thu bài trước
        if (co) G.DONE = co;
        else if (G.het() || ++tc > 2) { if (!G.het()) u.toast("Chưa nộp được bài. Em thử lại nhé.", "bad", 4000); break; }
        else await HS.nghi(700);
      }
    }
    clearTimeout(bao);
    dangNop = false;
    if (G.ma !== ma) return;
    if (G.DONE) ((G.DN = Object.assign({}, G.DN, { [tr]: G.DONE })), HS.nho(kNhap(), null), viSao && u.toast(viSao, "", 4500));
    HS.ve(true);
  };
  // Mở lượt mới. w: các câu còn sai (vòng sửa), g: điểm mang sang
  G.luotMoi = async (w, g) => {
    if (w) HS.nho(kVa(), JSON.stringify({ tr: G.tr + 1, w, g: g == null ? null : g }));
    G.begun = false;
    await S.update(p(`p/${G.uid}`), { try: G.tr + 1 }).catch(() => u.toast("Chưa mở được lượt mới. Em thử lại nhé.", "bad"));
  };

  /* ---------- Điểm ---------- */
  G.suaSai = () => G.khu() === "nhip" && A.va(G.M) > 0 && G.tr > 1;
  // Vòng sửa câu sai: câu sửa đúng được nửa số điểm, cộng vào điểm vòng trước
  G.diemCau = (r, i) => (r.items[i] ? (G.suaSai() ? Math.round(r.items[i].pts / 2) : r.items[i].pts) : 0);
  G.tong = (r = G.run()) => (G.G0 || 0) + r.items.reduce((s, _, i) => s + G.diemCau(r, i), 0);

  /* ---------- Vật phẩm (chỉ khu nhịp độ, em tự làm) ---------- */
  G.vpTat = false;
  G.vpCo = () => { const c = G.cfg(); return !!c.pw && !G.vpTat && G.khu() === "nhip" && !G.dan() && (c.pw !== 2 || G.biet()); };
  const vpN = () => (G.cfg().pw === 2 ? G.run().dung : Object.keys(G.bay()).filter((o) => o < A.L2).length);
  const co5 = () => u.vals(G.Q).some((q) => q.h != null);
  G.vpKho = () => (G.vpCo() ? A.pwLeft(A.pwGrant(G.ma, G.uid, G.tr, vpN(), G.M, co5()), Object.values(G.vp())) : []);
  G.vpThieu = () => { const b = G.cfg().pw === 2 ? A.PWN : 3; return b - (vpN() % b); };
  // Chìa mở 50:50 nằm trong đáp án của những câu em đã trả lời
  const chia = () => (u.vals(G.K).find((k) => k && k.x) || {}).x;
  G.vpDung = (k, i) => { const q = G.Q[i]; return q.type !== "essay" && !A.ks(q.type) && (k !== "bang" || G.cfg().pw !== 2 || (q.h != null && !!chia())); };
  G.vpBo = (i) => (G.cfg().pw === 2 && G.vp()[i] === "bang" && G.Q[i].h != null && chia() ? A.mo5(G.Q[i], chia(), i) : []);
  G.vpGhi = async (i, k) => {
    try { await S.set(p(`pw/${G.uid}/${G.tr}/${i}`), k); G.vp()[i] = k; return true; } catch (e) { console.warn(e); G.vpTat = true; return false; }
  };
  // Đang được chọn lại: đã dùng vật phẩm, lần đầu chưa đúng, chưa chọn lần hai
  G.chonLai = (i) => { const a = G.cua(i); return G.cfg().pw === 2 && G.vp()[i] === "khien" && !!a && !G.cua2(i) && !!G.K[i] && a.v !== "" && A.ratio(G.Q[i].type, G.K[i].k, a.v, G.cfg().tf) < 1; };
  G.xong = (i) => !!G.cua(i) && !G.chonLai(i);
  /* ---------- Làm lại câu sai ở cuối bài ----------
     G.dsSua: mọi câu lần đầu chưa đúng (cả câu đã làm lại rồi), theo thứ tự làm bài; G.canSua: những câu trong đó còn chờ làm lại */
  G.oSua = (i) => A.oSua(i, G.cfg().pw === 2 && G.vp()[i] === "khien" && !!G.cua2(i));
  G.dsSua = () => {
    if (!A.suaCuoi(G.M)) return [];
    const c = (v, i) => A.ratio(G.Q[i].type, G.K[i].k, v, G.cfg().tf);
    return G.ord().filter((i) => { const q = G.Q[i], a = G.cua(i), k = G.vp()[i] === "khien" && G.cfg().pw === 2 && G.cua2(i); return a && G.K[i] && q.type !== "essay" && !A.ks(q.type) && G.oSua(i) != null && c(a.v, i) < 1 && !(k && c(k.v, i) === 1); });
  };
  G.canSua = () => G.dsSua().filter((i) => !G.bay()[G.oSua(i)]);

  // Số giây được phép của câu i (0: không hẹn giờ), đã nhân phần thời gian riêng thầy cô cho em
  G.han = (i) => A.limitOf(G.Q[i], G.cfg()) * (Number(G.C.x) || 1);
  G.bieuCam = (k) => S.set(p(`em/${G.uid}`), { k, t: S.TS }).catch((e) => console.warn(e));
  G.doiAv = async (c) => { G.P && (G.P.av = c); await S.set(p(`p/${G.uid}/av`), c).catch(() => {}); };
})();
