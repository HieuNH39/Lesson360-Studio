/* Kho bài soạn trên máy (IndexedDB): bản nháp của từng tài khoản.
   - Mỗi bài một bản ghi {uid, id, goi, luc, cho, xoa, biet}. Không còn dồn cả thư viện vào một ô localStorage khoảng 5 MB,
     và tài khoản nào chỉ thấy bài của tài khoản đó.
   - Đọc, ghi qua bộ nhớ nên gọi được ngay như cũ (L360.Local.list / get / save / remove); IndexedDB ghi theo sau.
   - cho = 1: bài chưa lên máy chủ. js/core/library.js lo gửi, gửi lại và gộp với máy chủ.
   - biet: mã các phiên bản cùng một mạch sửa. Gặp mã lạ nghĩa là bài đã được sửa ở nơi khác, không được ghi đè.
   - Lần chạy đầu chuyển hết bài cũ trong localStorage ("l360:library") sang, đồng thời cất nguyên văn một bản gốc ở ngăn "cu". */
(function () {
  const L360 = window.L360;
  const u = L360.u;
  const Pack = L360.Pack;
  const CU = "l360:library"; // kho cũ
  const KHAN = "l360:khan:"; // bản ghi vội lúc đóng trang
  const LUI = "l360:bai:"; // kho dự phòng khi trình duyệt không cho dùng IndexedDB
  const LA = "?"; // bài cũ chưa rõ của tài khoản nào
  const TAB = u.uid(8);
  const mach = {}; // id → các mã phiên bản mà cửa sổ này đã mở hoặc đã ghi
  const K = { uid: "", kho: new Map(), san: null, hong: false, loiMay: "", roi: false, khoa: false, tab: TAB };

  const LS = (k, v) => {
    try {
      if (v === undefined) return localStorage.getItem(k);
      if (v === null) localStorage.removeItem(k);
      else localStorage.setItem(k, v);
      return true;
    } catch (e) {
      return v === undefined ? null : false;
    }
  };
  const khoaLS = (dau) => {
    const ds = [];
    try {
      for (let i = 0; i < localStorage.length; i++) if (localStorage.key(i).startsWith(dau)) ds.push(localStorage.key(i));
    } catch (e) {}
    return ds;
  };

  /* ---------- IndexedDB ---------- */
  let dbp = null;
  const moDb = () =>
    dbp ||
    (dbp = new Promise((res, rej) => {
      if (L360.xem || !window.indexedDB) return rej(new Error("Trình duyệt không cho lưu bài trên máy"));
      const h = setTimeout(() => rej(new Error("Kho bài trên máy không trả lời")), 6000);
      const q = indexedDB.open("l360-bai", 1);
      q.onupgradeneeded = () => {
        q.result.createObjectStore("bai", { keyPath: ["uid", "id"] }).createIndex("uid", "uid");
        q.result.createObjectStore("cu", { autoIncrement: true });
      };
      q.onsuccess = () => {
        clearTimeout(h);
        const d = q.result;
        d.onversionchange = () => (d.close(), (dbp = null));
        d.onclose = () => (dbp = null);
        res(d);
      };
      q.onerror = () => (clearTimeout(h), rej(q.error || new Error("IndexedDB")));
    }));
  async function lam(ngan, che, fn) {
    const d = await moDb();
    return new Promise((res, rej) => {
      let t, r;
      try {
        t = d.transaction(ngan, che);
        r = fn(t.objectStore(ngan));
      } catch (e) {
        dbp = null;
        return rej(e);
      }
      t.oncomplete = () => res(r && "result" in r ? r.result : undefined);
      t.onerror = t.onabort = () => rej(t.error || new Error("IndexedDB"));
    });
  }

  /* ---------- Phiên bản ---------- */
  // Mã phiên bản của một bài: mã ngẫu nhiên kèm giờ lưu (bài lưu trước ngày 28/12/2026 chỉ có giờ lưu).
  const ma = (m) => (m && (m.rev || m.updatedAt) ? `${m.rev || "t"}-${m.updatedAt || 0}` : "");
  const gio = (m) => (m && (m.updatedAt || m.savedAt)) || 0;
  // So nội dung, bỏ qua thông tin lưu trữ. Máy chủ tự bỏ mảng rỗng và ô trống nên bỏ hết trước khi so.
  const vet = (o) => {
    if (o == null || o === "") return "";
    if (typeof o !== "object") return JSON.stringify(o);
    const ds = Object.keys(o)
      .sort()
      .map((k) => [k, vet(o[k])])
      .filter((x) => x[1]);
    return ds.length ? "{" + ds.map((x) => x[0] + ":" + x[1]).join() + "}" : "";
  };
  const giong = (a, b) => {
    const g = (p) => vet(Object.assign({}, p, { meta: null, updatedAt: null, _sample: null, _school: null }));
    return g(a) === g(b);
  };
  const tenMay = () => {
    const a = navigator.userAgent;
    const tr = /Edg\//.test(a) ? "Edge" : /OPR\//.test(a) ? "Opera" : /CocCoc|coc_coc/i.test(a) ? "Cốc Cốc" : /Chrome|CriOS/.test(a) ? "Chrome" : /Firefox|FxiOS/.test(a) ? "Firefox" : /Safari/.test(a) ? "Safari" : "trình duyệt";
    const may = /iPad/.test(a) || (/Macintosh/.test(a) && navigator.maxTouchPoints > 1) ? "iPad" : /iPhone/.test(a) ? "iPhone" : /Android/.test(a) ? "Android" : /Windows/.test(a) ? "Windows" : /Mac OS/.test(a) ? "Mac" : /Linux|CrOS/.test(a) ? "Linux" : "máy khác";
    return `${tr} trên ${may}`;
  };
  const nguoi = () => (L360.isLocal ? "local-teacher" : ((L360.store && L360.store.auth && L360.store.auth.user) || {}).uid || "");
  const nguon = () => (/giaoan\.html/.test(location.pathname) ? "giaoan" : "studio");

  /* ---------- Ghi ---------- */
  const viec = new Map(); // id → lần ghi máy gần nhất
  let nghe = [];
  const bao = (loai, id, tin) => nghe.forEach((f) => f(loai, id, tin));
  const demCho = () => {
    const n = [...K.kho.values()].filter((r) => r.cho).length;
    if (K.uid && !L360.isLocal && !L360.xem) LS("l360:cho:" + K.uid, n ? String(n) : null);
    return n;
  };
  // Kho dự phòng: chỉ dùng khi IndexedDB hỏng. Thiếu chỗ thì nhường cho bài chưa lên máy chủ.
  function ghiLui() {
    if (L360.xem) return true;
    const ds = [...K.kho.values()].sort((a, b) => b.cho - a.cho || b.luc - a.luc);
    for (const n of [ds.length, Math.ceil(ds.length / 2), ds.filter((r) => r.cho).length]) if (LS(LUI + K.uid, JSON.stringify(ds.slice(0, n)))) return true;
    return false;
  }
  function ghi(r) {
    if (r.uid === K.uid) K.kho.set(r.id, r);
    if (K.roi) LS(KHAN + r.uid + ":" + r.id, JSON.stringify(r));
    const p = (K.hong ? Promise.reject(new Error(K.loiMay)) : lam("bai", "readwrite", (s) => s.put(r)))
      .then(() => ((K.loiMay = ""), gui({ t: "ghi", uid: r.uid, id: r.id }), true))
      .catch((e) => {
        K.loiMay = /quota/i.test(`${e && e.name} ${e && e.message}`) ? "Bộ nhớ của trình duyệt trên máy này đã đầy." : "Trình duyệt này không cho lưu bài trên máy.";
        return ghiLui();
      });
    viec.set(r.id, p);
    demCho();
    bao("ghi", r.id);
    return p;
  }
  function xoaHan(id) {
    const uid = K.uid;
    K.kho.delete(id);
    demCho();
    bao("xoa", id);
    const p = K.hong ? Promise.resolve(ghiLui()) : lam("bai", "readwrite", (s) => s.delete([uid, id])).then(() => (gui({ t: "ghi", uid, id }), true), () => false);
    viec.set(id, p);
    return p;
  }

  /* ---------- Nạp ---------- */
  function mo(uid = nguoi()) {
    if (!uid) return Promise.resolve();
    if (K.uid === uid && K.san) return K.san;
    const cu = K.uid === uid ? K.kho : new Map();
    K.uid = uid;
    K.kho = cu;
    return (K.san = (async () => {
      const nap = (ds) =>
        K.uid === uid &&
        (ds || []).forEach((r) => {
          const c = K.kho.get(r.id);
          if (r && r.id && (!c || c.luc < r.luc)) K.kho.set(r.id, r);
        });
      try {
        await chuyenCu();
        await nhanChuaRo(uid);
        nap(await lam("bai", "readonly", (s) => s.index("uid").getAll(uid)));
        nap(JSON.parse(LS(LUI + uid) || "[]"));
        K.hong = false;
        // Bài nằm ở kho dự phòng từ lúc IndexedDB hỏng: đưa về kho chính
        if (LS(LUI + uid)) (await lam("bai", "readwrite", (s) => K.kho.forEach((r) => s.put(r))), LS(LUI + uid, null));
      } catch (e) {
        if (!L360.xem) console.warn("Kho bài trên máy:", (e && e.message) || e);
        K.hong = true;
        try {
          nap(JSON.parse(LS(LUI + uid) || "[]"));
          nap(docCu().filter((r) => r.uid === uid || r.uid === LA).map((r) => Object.assign(r, { uid })));
        } catch (x) {}
      }
      nhatKhan(uid);
      demCho();
    })());
  }
  // Bản ghi vội lúc đóng trang mới hơn bản trong kho thì lấy bản ghi vội.
  function nhatKhan(uid) {
    khoaLS(KHAN + uid + ":").forEach((k) => {
      let r = null;
      try {
        r = JSON.parse(LS(k));
      } catch (e) {}
      const c = r && K.kho.get(r.id);
      if (r && r.goi && (!c || c.luc < r.luc)) ghi(r).then((ok) => ok && LS(k, null));
      else LS(k, null);
    });
  }

  /* ---------- Chuyển kho cũ ---------- */
  function docCu() {
    let ds = null;
    try {
      ds = JSON.parse(LS(CU) || "[]");
    } catch (e) {}
    return (Array.isArray(ds) ? ds : [])
      .filter((p) => p && typeof p === "object" && (p.steps || p.title))
      .map((p) => {
        const m = p.meta || {};
        const id = String(p.id || Pack.normalize(p).id);
        return { uid: m.authorUid || LA, id, goi: Object.assign({}, p, { id }), luc: gio(m), cho: 1, cu: 1, biet: [ma(m)].filter(Boolean) };
      });
  }
  let dangChuyen = null;
  const chuyenCu = () => dangChuyen || (dangChuyen = chuyenCu1().finally(() => (dangChuyen = null)));
  async function chuyenCu1() {
    const raw = LS(CU);
    if (!raw || L360.xem) return;
    const ds = docCu();
    // Kho cũ xếp bài mới lưu lên đầu: trùng mã thì giữ bản đứng trước.
    const mot = [...new Map(ds.slice().reverse().map((r) => [r.uid + "|" + r.id, r])).values()];
    if (raw.length > 4) await lam("cu", "readwrite", (s) => s.add({ luc: Date.now(), raw }));
    // Một giao dịch cho tất cả: hoặc chuyển đủ, hoặc để nguyên chỗ cũ.
    await lam("bai", "readwrite", (s) =>
      mot.forEach((r) => {
        const q = s.get([r.uid, r.id]);
        q.onsuccess = () => (!q.result || (q.result.luc || 0) < r.luc) && s.put(r);
      })
    );
    const co = new Set((await lam("bai", "readonly", (s) => s.getAllKeys())).map((k) => k.join("|")));
    if (!mot.every((r) => co.has(r.uid + "|" + r.id))) throw new Error("Chưa chuyển đủ bài cũ");
    if (LS(CU) === raw) LS(CU, null);
    K.vuaChuyen = mot.length;
  }
  const taiKhoanKhac = async (uid) => [...new Set((await lam("bai", "readonly", (s) => s.getAllKeys())).map((k) => k[0]))].filter((x) => x !== uid && x !== "local-teacher");
  // Bài cũ không ghi tác giả: máy chỉ có một người dùng thì là của người đó.
  async function nhanChuaRo(uid) {
    if (L360.isLocal) return;
    const khac = await taiKhoanKhac(uid);
    if (khac.length !== 1 || khac[0] !== LA) return;
    const ds = await lam("bai", "readonly", (s) => s.index("uid").getAll(LA));
    await lam("bai", "readwrite", (s) => ds.forEach((r) => (s.put(Object.assign({}, r, { uid })), s.delete([LA, r.id]))));
  }
  // Bài cũ trên máy không thuộc tài khoản đang dùng: [{uid, ten, ds}].
  async function baiLa() {
    if (K.hong || !K.uid || L360.isLocal) return [];
    const khac = await taiKhoanKhac(K.uid).catch(() => []);
    const ds = [];
    for (const x of khac) if (!LS(`l360:bai:boqua:${K.uid}:${x}`)) ds.push(...(await lam("bai", "readonly", (s) => s.index("uid").getAll(x)).catch(() => [])).filter((r) => r.cu && r.goi));
    const nhom = {};
    ds.forEach((r) => (nhom[r.uid] = nhom[r.uid] || { uid: r.uid, ten: (r.goi.meta && r.goi.meta.authorName) || "", ds: [] }).ds.push(r));
    return Object.values(nhom);
  }
  async function nhanBai(tuUid) {
    const ds = (await lam("bai", "readonly", (s) => s.index("uid").getAll(tuUid)).catch(() => [])).filter((r) => r.cu && r.goi);
    let n = 0;
    for (const r of ds) {
      const c = K.kho.get(r.id);
      if (!c || c.luc < r.luc) (await ghi(Object.assign({}, r, { uid: K.uid, cho: 1 })), n++);
      if (tuUid === LA) await lam("bai", "readwrite", (s) => s.delete([LA, r.id])).catch(() => {});
    }
    return n;
  }

  /* ---------- Các cửa sổ cùng máy ---------- */
  let kenh = null;
  try {
    kenh = L360.xem ? null : new BroadcastChannel("l360-bai");
  } catch (e) {}
  const gui = (m) => kenh && kenh.postMessage(Object.assign({ tab: TAB }, m));
  if (kenh)
    kenh.onmessage = async ({ data: m }) => {
      if (!m || m.tab === TAB || m.uid !== K.uid) return;
      if (m.t === "ghi" && !K.hong) {
        const r = await lam("bai", "readonly", (s) => s.get([m.uid, m.id])).catch(() => null);
        if (m.uid !== K.uid) return;
        r ? K.kho.set(m.id, r) : K.kho.delete(m.id);
      }
      bao(m.t, m.id, m);
      if (m.t === "mo" && K.dangMo === m.id) gui({ t: "dang", uid: K.uid, id: m.id });
    };

  /* ---------- Lưu một bài ---------- */
  const laKhac = (c, p) => {
    if (!c || c.xoa || !c.goi) return false;
    const v = ma(c.goi.meta);
    if (!v || (mach[p.id] && mach[p.id].has(v)) || v === ma(p.meta)) return false;
    // Trang Giáo án dựng lại chính bản nó đã lưu, chưa ai sửa trong Studio
    if (c.goi.meta.nguon === "giaoan" && nguon() === "giaoan") return false;
    return !giong(c.goi, p);
  };
  const tenBan = (ten, luc) => `${String(ten || "Bài học").replace(/ \((bản|bản ở máy khác) \d\d:\d\d[^)]*\)$/, "")} (bản ${u.fmtDateTime(luc || Date.now()).slice(0, 11)})`;
  // Bản thứ hai của cùng một bài: mã mới, tên kèm giờ, để hai bản cùng nằm trong “Tiết của tôi”.
  const banMoi = (p, luc) => {
    const n = u.clone(p);
    n.id = `${String(p.id || "bai").replace(/-ban-[a-z0-9]{4}$/, "").slice(0, 60)}-ban-${u.uid(4)}`;
    n.title = tenBan(p.title, luc);
    n.meta = Object.assign({}, n.meta, { rev: "", tach: p.id });
    return n;
  };
  function luu(pack, o = {}) {
    const uid = nguoi();
    if (uid && K.uid !== uid) mo(uid);
    const p = Pack.normalize(pack);
    delete p._sample;
    delete p._school;
    p.id = p.id.replace(/[.#$/[\]\s]+/g, "-").slice(0, 100); // máy chủ không nhận các kí tự này trong mã bài
    const nen = ma(p.meta);
    const m = mach[p.id] || (mach[p.id] = new Set());
    if (nen) m.add(nen);
    const c = K.kho.get(p.id);
    if (!o.de && laKhac(c, p)) return luu(banMoi(p), o); // không hỏi được (đang đóng trang): giữ cả hai bản
    const rev = u.uid(10);
    p.meta = Object.assign({}, p.meta, { updatedAt: Math.max(Date.now(), (c && c.luc + 1) || 0), rev, nguon: nguon(), may: tenMay() });
    const v = ma(p.meta);
    m.add(v);
    const biet = [...new Set([...((c && c.biet) || []), nen, v].filter(Boolean))].slice(-40);
    ghi({ uid: K.uid || uid, id: p.id, goi: u.clone(p), luc: p.meta.updatedAt, cho: 1, biet, de: o.de ? 1 : undefined });
    return p;
  }

  K.dau = { ma, gio, giong, laKhac, banMoi, tenBan, tenMay, nguoi, nguon, demCho };
  Object.assign(K, {
    mo,
    ghi,
    luu,
    xoaHan,
    baiLa,
    nhanBai,
    gui,
    nghe: (f) => (nghe.push(f), () => (nghe = nghe.filter((x) => x !== f))),
    lay: (id) => K.kho.get(id) || null,
    ds: () => [...K.kho.values()].filter((r) => !r.xoa && r.goi).sort((a, b) => b.luc - a.luc),
    dsCho: () => [...K.kho.values()].filter((r) => r.cho),
    xong: (id) => viec.get(id) || Promise.resolve(!K.hong),
    // Cất bản bị thay vào ngăn “cu” để còn lấy lại được khi cần
    cat: (goi, ly) => (K.hong ? Promise.resolve() : lam("cu", "readwrite", (s) => s.add({ luc: Date.now(), ly, raw: JSON.stringify(goi) })).catch(() => {})),
    banCat: () => lam("cu", "readonly", (s) => s.getAll()).catch(() => []),
    // Phiên bản v có thuộc mạch sửa của cửa sổ này không; them: ghi nhận bản vừa mở
    trongMach: (id, v) => !!(mach[id] && mach[id].has(v)),
    themMach: (id, v) => v && (mach[id] = mach[id] || new Set()).add(v)
  });
  L360.KhoBai = K;

  // Lúc đóng trang, IndexedDB có thể chưa kịp ghi xong: ghi thêm một bản vội vào localStorage, lần mở sau tự nhặt lại.
  const roi = () => ((K.roi = true), setTimeout(() => (K.roi = false), 4000));
  addEventListener("beforeunload", roi);
  addEventListener("pagehide", roi);
  addEventListener("pageshow", () => (K.roi = false));

  L360.Local = {
    list: () => K.ds().map((r) => Pack.normalize(r.goi)),
    samples: () => (L360.packs || []).map((p) => Object.assign(Pack.normalize(p), { _sample: true })),
    all() {
      const mine = L360.Local.list();
      const ids = new Set(mine.map((p) => p.id));
      return mine.concat(L360.Local.samples().filter((p) => !ids.has(p.id)));
    },
    get(id) {
      const r = K.lay(id);
      return r && !r.xoa ? Pack.normalize(r.goi) : L360.Local.samples().find((p) => p.id === id) || null;
    },
    save: (pack, o) => (K.khoa ? Pack.normalize(pack) : luu(pack, o)),
    remove(id) {
      const r = K.lay(id);
      if (!r) return;
      if (L360.isLocal) xoaHan(id);
      else ghi(Object.assign({}, r, { goi: null, xoa: 1, cho: 1, luc: Date.now() }));
    },
    ready: () => mo()
  };
  L360.Library = L360.Local; // tương thích mã cũ
})();
