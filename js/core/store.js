/* Lớp dữ liệu thời gian thực.
   - Chế độ Trực tuyến: Firebase Realtime Database + Authentication (gói miễn phí Spark).
   - Chế độ Diễn tập: lưu trong trình duyệt (localStorage), các tab cùng máy tự đồng bộ.
   Cả hai có chung một giao diện: on / get / set / update / remove / push / now / presence / auth. */
(function () {
  const L360 = window.L360;
  const u = L360.u;
  const cfg = L360.cfg;
  const ROOT = (cfg.dbRoot || "l360").replace(/\/+$/, "");

  const splitPath = (p) => String(p || "").split("/").filter(Boolean);

  function setIn(tree, path, value) {
    const parts = splitPath(path);
    if (!parts.length) return value == null ? {} : value;
    let cur = tree;
    for (let i = 0; i < parts.length - 1; i++) {
      if (cur[parts[i]] == null || typeof cur[parts[i]] !== "object") cur[parts[i]] = {};
      cur = cur[parts[i]];
    }
    const last = parts[parts.length - 1];
    if (value === null || value === undefined) delete cur[last];
    else cur[last] = value;
    // Dọn nhánh rỗng giống Firebase (không lưu object rỗng).
    prune(tree, parts.slice(0, -1));
    return tree;
  }
  function prune(tree, parts) {
    for (let k = parts.length; k > 0; k--) {
      const sub = u.get(tree, parts.slice(0, k).join("/"));
      if (sub && typeof sub === "object" && Object.keys(sub).length === 0) {
        const parent = k === 1 ? tree : u.get(tree, parts.slice(0, k - 1).join("/"));
        delete parent[parts[k - 1]];
      } else break;
    }
  }
  const SERVER_TS = { ".sv": "timestamp" };

  /* ---------------- Chế độ Diễn tập ---------------- */
  // Khung xem trước (trang con): dữ liệu chỉ nằm trong bộ nhớ của khung, không đụng máy chủ và bộ nhớ trình duyệt
  const xem = /[?&]xem=1(&|$)/.test(location.search) && window.parent !== window;
  function LocalStore() {
    const KEY = "l360:db:" + ROOT;
    let kho = "{}";
    const listeners = [];
    let tree = read();
    function read() {
      try {
        return JSON.parse((xem ? kho : localStorage.getItem(KEY)) || "{}") || {};
      } catch (e) {
        return {};
      }
    }
    function resolveTs(v) {
      if (v && typeof v === "object") {
        if (v[".sv"] === "timestamp") return Date.now();
        const o = Array.isArray(v) ? [] : {};
        for (const k in v) o[k] = resolveTs(v[k]);
        return o;
      }
      return v;
    }
    function commit(mutator) {
      // Đọc lại bản mới nhất trước khi ghi để giảm xung đột giữa các tab.
      tree = read();
      mutator(tree);
      try {
        xem ? (kho = JSON.stringify(tree)) : localStorage.setItem(KEY, JSON.stringify(tree));
      } catch (e) {
        u.toast("Bộ nhớ trình duyệt đã đầy – hãy xoá phòng cũ.", "bad");
      }
      notify();
      return Promise.resolve();
    }
    function notify() {
      for (const l of listeners) {
        const v = u.get(tree, l.path);
        const s = JSON.stringify(v === undefined ? null : v);
        if (s !== l.last) {
          l.last = s;
          try {
            l.cb(v === undefined ? null : u.clone(v));
          } catch (e) {
            console.error(e);
          }
        }
      }
    }
    window.addEventListener("storage", (e) => {
      if (e.key === KEY) {
        tree = read();
        notify();
      }
    });
    const api = {
      mode: "local",
      ready: Promise.resolve(),
      on(path, cb) {
        const l = { path: ROOT + "/" + path, cb, last: undefined };
        listeners.push(l);
        const v = u.get(tree, l.path);
        l.last = JSON.stringify(v === undefined ? null : v);
        setTimeout(() => cb(v === undefined ? null : u.clone(v)), 0);
        return () => {
          const i = listeners.indexOf(l);
          if (i >= 0) listeners.splice(i, 1);
        };
      },
      onSlow: (path, cb) => api.on(path, cb),
      // Lọc các con theo một trường (Firebase: orderByChild + equalTo).
      query(path, child, value) {
        return this.get(path).then((v) => {
          const out = {};
          Object.entries(v || {}).forEach(([k, x]) => x && x[child] === value && (out[k] = x));
          return out;
        });
      },
      get(path) {
        tree = read();
        const v = u.get(tree, ROOT + "/" + path);
        return Promise.resolve(v === undefined ? null : u.clone(v));
      },
      // Tên các nhánh con (Firebase: chỉ tải khoá, không tải nội dung).
      keys: (path) => api.get(path).then((v) => Object.keys(v || {})),
      set(path, value) {
        return commit((t) => setIn(t, ROOT + "/" + path, resolveTs(u.clone(value))));
      },
      update(path, obj) {
        return commit((t) => {
          for (const k in obj) setIn(t, ROOT + "/" + path + "/" + k, resolveTs(u.clone(obj[k])));
        });
      },
      ghiChac: (path, v) => api.set(path, v),
      capNhatChac: (path, o) => api.update(path, o),
      layNhanh: (path) => api.get(path),
      thu: () => Promise.resolve(true),
      remove(path) {
        return commit((t) => setIn(t, ROOT + "/" + path, null));
      },
      push(path, value) {
        const key = Date.now().toString(36) + u.uid(6);
        return api.set(path + "/" + key, value).then(() => key);
      },
      now: () => Date.now(),
      TS: SERVER_TS,
      presence(path, value) {
        // Nhịp tim 8 giây; máy khác coi là mất kết nối nếu quá 20 giây.
        const beat = () => api.set(path, Object.assign({}, value, { t: Date.now() }));
        beat();
        const h = setInterval(beat, 8000);
        window.addEventListener("pagehide", () => api.remove(path));
        return () => {
          clearInterval(h);
          api.remove(path);
        };
      },
      wipeLocal() {
        localStorage.removeItem(KEY);
        tree = {};
        notify();
      },
      auth: {
        user: null,
        onChange(cb) {
          setTimeout(() => cb(api.auth.user), 0);
        },
        async signInTeacher(email) {
          api.auth.user = { uid: "local-teacher", email: email || "giaovien@dien-tap", isTeacher: true, verified: true };
          sessionStorage.setItem("l360:teacher", "1");
          return api.auth.user;
        },
        async signUpTeacher(email) {
          return api.auth.signInTeacher(email);
        },
        async signInGoogle() {
          return api.auth.signInTeacher("giaovien@dien-tap");
        },
        async resetPassword() {},
        async sendVerify() {},
        async refresh() {
          return api.auth.user;
        },
        async signOut() {
          sessionStorage.removeItem("l360:teacher");
          api.auth.user = null;
        },
        async signInStudent() {
          let id = sessionStorage.getItem("l360:sid");
          if (!id) {
            id = "local-" + u.uid(10);
            sessionStorage.setItem("l360:sid", id);
          }
          api.auth.user = { uid: id, anonymous: true };
          return api.auth.user;
        },
        restoreTeacher() {
          if (sessionStorage.getItem("l360:teacher") || localStorage.getItem("l360:teacher-local")) {
            api.auth.user = { uid: "local-teacher", email: "giaovien@dien-tap", isTeacher: true };
          }
          return api.auth.user;
        }
      }
    };
    api.auth.restoreTeacher();
    return api;
  }

  /* ---------------- Chế độ Trực tuyến (Firebase) ---------------- */
  function FirebaseStore() {
    const app = firebase.initializeApp(cfg.firebase);
    const db = firebase.database(app);
    const auth = firebase.auth(app);
    // Chỉ dùng khi kiểm thử với Firebase Emulator (không bật trên bản triển khai thật).
    if (cfg.emulator) {
      db.useEmulator(cfg.emulator.host || "localhost", cfg.emulator.dbPort || 9000);
      auth.useEmulator(`http://${cfg.emulator.host || "localhost"}:${cfg.emulator.authPort || 9099}`);
    }
    let offset = 0;
    /* Chế độ tiết kiệm kết nối (máy học sinh ở lớp học và 360° Arena): đọc, ghi bằng REST thay cho kết nối thường trực,
       nên không chiếm suất trong giới hạn kết nối đồng thời của gói miễn phí. Chuyển sang thời gian thực bằng api.live(). */
    const mayHS = /arenachoi|hocsinh/.test(location.pathname);
    let light = mayHS;
    if (light) db.goOffline();
    db.ref(".info/serverTimeOffset").on("value", (s) => (offset = s.val() || 0));
    const ref = (p) => db.ref(ROOT + "/" + p);
    let currentUser = null;
    const readyP = new Promise((res) => {
      const off = auth.onAuthStateChanged((usr) => {
        currentUser = usr;
        off();
        res();
      });
    });
    const NHIP = 40000; // máy học sinh báo có mặt; trang giáo viên coi là mất kết nối sau 100 giây
    const LT = (() => {
      const em = cfg.emulator, du = new URL(cfg.firebase.databaseURL);
      const ns = du.searchParams.get("ns") || du.hostname.split(".")[0];
      const root = em ? `http://${em.host || "localhost"}:${em.dbPort || 9000}` : du.origin;
      const wait = (ms) => new Promise((r) => setTimeout(r, ms));
      const subs = new Set();
      let chain = Promise.resolve(), synced = false, plain = false;
      let net = true;
      const netCb = [];
      const setNet = (v) => net !== v && ((net = v), netCb.forEach((f) => f(v)));
      /* ----- Một lệnh, nhiều đường -----
         Đường nối nằm yên một lúc hay bị mạng (bộ phát wifi, tường lửa của trường, nhà mạng) cắt ngầm mà máy không hay: lệnh gửi vào đó treo hàng chục giây dù mạng vẫn tốt.
         Vì vậy quá hẹn mà máy chủ chưa trả lời thì gọi thêm một đường mới, tối đa bốn đường (trình duyệt có thể đưa lại một đường cũ cũng đã chết); bên nào trả lời trước thì lấy, bỏ các bên còn lại. */
      let vong = 350; // một vòng đi về gần đây (ms), để biết chờ bao lâu là lâu
      const hen = () => Math.max(600, Math.min(2200, vong * 3)), DUONG = 4;
      const doVong = (ms) => (vong = vong * 0.7 + Math.min(3000, ms) * 0.3);
      const goi = (url, o, nhieu = true, het = 15000) => new Promise((ok, loi) => {
        const ds = new Set();
        let so = 0, xong = false, h = 0;
        const thoi = (giu) => ((xong = true), clearTimeout(h), ds.forEach((c) => c !== giu && c.abort()));
        const them = () => {
          clearTimeout(h);
          const c = new AbortController(), a = performance.now(), q = setTimeout(() => c.abort(), het);
          so++;
          ds.add(c);
          fetch(url, Object.assign({ signal: c.signal }, o)).then((r) => {
            clearTimeout(q);
            if (xong) return;
            doVong(performance.now() - a);
            thoi(c);
            ok({ r, so });
          }, (e) => {
            clearTimeout(q);
            ds.delete(c);
            if (xong) return;
            if (nhieu && so < DUONG) them();
            else if (!ds.size) (thoi(), loi(Object.assign(e, { so })));
          });
          if (nhieu && so < DUONG) h = setTimeout(them, hen());
        };
        them();
      });
      // Ô chỉ nhận một lần (câu trả lời, giờ nộp…) mà đã gửi hơn một lượt: lượt đầu có thể đã ghi xong nên lượt sau bị từ chối. Đọc lại, đúng là của mình thì coi như xong
      const khop = (a, b) => (a && a[".sv"] ? typeof b === "number" : a && typeof a === "object" ? !!b && typeof b === "object" && Object.keys(a).every((k) => khop(a[k], b[k] === undefined ? null : b[k])) : a === b);
      const daGhi = async (method, path, v) => {
        try {
          if (method === "PATCH") {
            for (const k of Object.keys(v)) if (!khop(v[k], await call("GET", `${path}/${k}`))) return null;
            return { v: null };
          }
          const a = await call("GET", path);
          return (v === undefined ? a === null : khop(v, a)) ? { v: a } : null;
        } catch (e) {
          return null;
        }
      };
      let quaPost = false; // máy chủ đã nhận cách ghi kiểu POST ít nhất một lần
      async function call(method, path, body, o = {}) {
        // Gửi kiểu POST kèm x-http-method-override (Firebase REST hỗ trợ) để trình duyệt khỏi phải hỏi phép CORS trước mỗi lần ghi
        const j = body === undefined ? undefined : JSON.stringify(body), doc = method === "GET";
        for (let k = 0, luot = 0; ; k++) {
          let r = null;
          try {
            const tk = auth.currentUser ? await auth.currentUser.getIdToken(k > 0 && o.re) : "";
            const q = new URLSearchParams(Object.assign({}, tk ? { auth: tk } : {}, em ? { ns } : {}, o.q || {}, !plain && !o.raw && /PUT|PATCH|DELETE/.test(method) ? { "x-http-method-override": method } : {}));
            const x = await goi(`${root}/${ROOT}/${path}.json?${q}`, { method: doc || plain || o.raw ? method : "POST", body: j, cache: "no-store", keepalive: !!o.bye }, !o.bye);
            luot += x.so;
            r = x.r;
          } catch (e) {
            luot += e.so || 0;
            setNet(false);
            // Bài nộp được giữ lại và gửi tiếp chừng nửa phút khi mạng chập chờn
            if (k >= (doc ? 2 : 8)) throw e;
          }
          if (r) setNet(true);
          if (r) {
            if (r.ok && o.raw) plain = true;
            if (r.ok && !doc && !plain) quaPost = true;
            if (r.ok) return r.status === 204 ? null : r.json();
            const t = await r.text().catch(() => "");
            if (r.status === 401 && !doc && (luot > 1 || o.doi) && !/expired|parse|credential/i.test(t)) {
              const a = await daGhi(method, path, body);
              if (a) return a.v;
            }
            // Thẻ đăng nhập hết hạn: xin thẻ mới rồi thử lại một lần
            if (r.status === 401 && /expired|parse|credential/i.test(t) && !o.re) o.re = 1;
            // Phòng khi máy chủ không nhận cách ghi kiểu POST: thử lại một lần bằng đúng phương thức
            else if (r.status < 500 && r.status !== 429 && !plain && !quaPost && !o.raw && /PUT|PATCH|DELETE/.test(method)) {
              o.raw = 1;
              continue;
            } else if (r.status < 500 && r.status !== 429) throw Object.assign(new Error(t || "HTTP " + r.status), { code: r.status === 401 ? "PERMISSION_DENIED" : "HTTP_" + r.status });
            else if (k >= 4) throw new Error("HTTP " + r.status);
          }
          await wait(Math.min(6000, 400 * 2 ** k) + Math.random() * 300);
        }
      }
      const pull = async (l) => {
        if (l.busy) return void (l.again = 1);
        l.busy = 1;
        clearTimeout(l.h);
        try {
          const v = await call("GET", l.path), s = JSON.stringify(v);
          if (!l.off && s !== l.last) ((l.last = s), l.cb(v));
        } catch (e) {
          console.warn("Không đọc được", l.path, e.code || e.message);
        }
        l.busy = 0;
        if (l.off) return;
        if (l.again) return (l.again = 0), pull(l);
        plan(l);
      };
      // every: số mili giây giữa hai lần hỏi, hoặc hàm trả về số đó (lúc chờ thì hỏi dày, lúc đang làm bài thì hỏi thưa)
      const plan = (l) => {
        const t = typeof l.every === "function" ? l.every() : l.every;
        if (t) l.h = setTimeout(() => (document.hidden ? plan(l) : pull(l)), t * (0.85 + Math.random() * 0.3));
      };
      document.addEventListener("visibilitychange", () => light && !document.hidden && subs.forEach(pull));
      window.addEventListener("online", () => light && subs.forEach(pull));
      // Ghi lần lượt để giữ đúng thứ tự như kết nối thường trực. o.rieng: lệnh không cần thứ tự (câu trả lời, giờ hiện câu), đi ngay, không đứng sau lệnh khác
      const write = (m, path, v, touched, o) => {
        const p = o && o.rieng ? call(m, path, v, o) : chain.then(() => call(m, path, v, o));
        if (!(o && o.rieng)) chain = p.catch(() => {});
        return p.then((r) => {
          subs.forEach((l) => touched.some((t) => (l.path + "/").startsWith(t + "/") || (t + "/").startsWith(l.path + "/")) && pull(l));
          return r;
        });
      };
      return {
        call,
        onNet: (f) => (netCb.push(f), f(net)),
        // Máy chủ có trả lời không (kể cả trả lời "không có quyền"): phân biệt mất mạng với hết suất kết nối
        song: () => goi(`${root}/${ROOT}/ping.json${em ? "?ns=" + ns : ""}`, { cache: "no-store" }, true, 5000).then(() => true, () => false),
        hen,
        doVong,
        // doi: cùng lệnh này đã đi đường khác rồi, nên bị từ chối thì phải đọc lại xem đã ghi chưa
        ghiChac: (p, v, doi) => write("PUT", p, v, [p], { rieng: 1, doi }),
        capNhatChac: (p, o, doi) => write("PATCH", p, o, Object.keys(o).map((k) => p + "/" + k), { rieng: 1, doi, q: { print: "silent" } }).then(() => {}),
        get: (p) => call("GET", p),
        query: (p, c, v) => call("GET", p, undefined, { q: { orderBy: JSON.stringify(c), equalTo: JSON.stringify(v) } }).then((x) => x || {}),
        // set trả lại đúng giá trị máy chủ đã lưu (có giờ máy chủ), khỏi phải đọc lại; các lệnh ghi khác xin máy chủ trả lời rỗng cho nhẹ
        set: (p, v) => write(v == null ? "DELETE" : "PUT", p, v == null ? undefined : v, [p]),
        update: (p, o) => write("PATCH", p, o, Object.keys(o).map((k) => p + "/" + k), { q: { print: "silent" } }).then(() => {}),
        push(p, v) {
          // Tự đặt mã trước để gửi lại khi mạng lỗi không bị ghi thành hai dòng
          const k = Date.now().toString(36) + u.uid(8);
          return write("PUT", p + "/" + k, v, [p], { q: { print: "silent" } }).then(() => k);
        },
        on(path, cb, every = 0) {
          const l = { path, cb, every, last: undefined };
          subs.add(l);
          pull(l);
          return () => ((l.off = 1), clearTimeout(l.h), subs.delete(l));
        },
        pull: (re) => subs.forEach((l) => (!re || re.test(l.path)) && pull(l)),
        presence(path, value) {
          let off = false;
          const beat = async () => {
            if (off || document.hidden) return;
            const a = Date.now();
            const r = await call("PUT", path, Object.assign({}, value, { h: 1, t: SERVER_TS }), synced ? { q: { print: "silent" } } : undefined).catch(() => null);
            // Câu trả lời mang giờ máy chủ: dùng để chỉnh lệch đồng hồ của máy
            if (!synced && r && typeof r.t === "number") ((synced = true), (offset = Math.round(r.t - (a + Date.now()) / 2)));
          };
          const h = setInterval(beat, NHIP), bye = () => call("DELETE", path, undefined, { bye: 1 }).catch(() => {});
          beat();
          window.addEventListener("pagehide", bye);
          return () => ((off = true), clearInterval(h), window.removeEventListener("pagehide", bye), bye());
        },
        // Giờ máy chủ khi chưa ghi gì: lấy từ tiêu đề Date của chính trang web
        async clock() {
          if (synced) return;
          const a = Date.now();
          const d = await fetch(location.pathname, { method: "HEAD", cache: "no-store" }).then((r) => Date.parse(r.headers.get("date") || "")).catch(() => NaN);
          const x = d + 500 - (a + Date.now()) / 2;
          if (!synced && Math.abs(x) > 3000) offset = Math.round(x);
        }
      };
    })();
    if (light) LT.clock();
    /* Đường lui: máy chủ miễn phí chỉ giữ 100 kết nối thường trực cùng lúc. Trang nào không giành được suất (hoặc mạng chặn WebSocket) thì tự chuyển
       sang hỏi định kì qua REST, loại không tính vào giới hạn đó, nên phòng vẫn chạy. Tải lại trang thì thử kết nối tức thời lại từ đầu. */
    let duPhong = false, coNoi = false, tuLuc = Date.now(), daNoi = false, tinLuc = Date.now(), dangThu = false, imLang = false;
    // tinLuc: lần gần nhất có tin từ máy chủ qua đường tức thời; imLang: đường ấy vừa im quá hẹn, lệnh kế tiếp đi luôn REST
    const nghi = (ms) => new Promise((r) => setTimeout(r, ms)), coTin = () => ((tinLuc = Date.now()), (imLang = false));
    const biTuChoi = (e) => /PERMISSION_DENIED|^HTTP_4/i.test((e && e.code) || "") || /permission.denied/i.test(String(e && e.message));
    const nghe = new Set(), dangGhi = new Set(), baoNoi = [];
    const theo = (mo) => {
      const l = { mo, tat: mo() };
      nghe.add(l);
      return () => (nghe.delete(l), l.tat());
    };
    // Lệnh ghi qua kết nối thường trực: nếu phải chuyển đường giữa chừng thì gửi lại đúng thứ tự bằng REST
    const ghiRT = (m, path, v) => new Promise((res, rej) => {
      const l = { m, path, v, res, rej };
      dangGhi.add(l);
      (m === "remove" ? ref(path).remove() : ref(path)[m](v)).then(() => (coTin(), dangGhi.delete(l), l.lai || res()), (e) => (coTin(), l.lai || (dangGhi.delete(l), rej(e))));
    });
    // Lệnh đọc đang chờ kết nối thường trực: đợi nối được hoặc đợi chuyển đường, bên nào tới trước thì dùng bên đó
    let doiXong;
    const doiDuong = new Promise((r) => (doiXong = r));
    const docRT = async (rt, lt) => {
      for (let k = 0; ; k++) {
        if (light) return lt();
        try {
          const r = await Promise.race([rt().then((v) => (coTin(), { v })), doiDuong]);
          return r ? r.v : lt();
        } catch (e) {
          if (k > 12 || !/offline/i.test(String(e && e.message))) throw e;
          await Promise.race([new Promise((r) => setTimeout(r, 1500)), doiDuong]);
        }
      }
    };
    const chuyenDuPhong = () => {
      if (duPhong || light) return;
      duPhong = light = true;
      doiXong();
      db.goOffline();
      LT.clock();
      const cho = [...dangGhi];
      dangGhi.clear();
      cho.forEach((l) => ((l.lai = 1), (l.m === "update" ? LT.update(l.path, l.v) : LT.set(l.path, l.m === "remove" ? null : l.v)).then(() => l.res(), l.rej)));
      nghe.forEach((l) => (l.tat(), (l.tat = l.mo())));
      baoNoi.forEach((f) => f(true));
      console.warn("Máy chủ hết suất kết nối tức thời: chuyển sang hỏi định kì.");
      if (!mayHS && u.toast) u.toast("Máy chủ đang đông nên trang này cập nhật chậm hơn vài giây, thầy cô vẫn dạy bình thường. Tải lại trang để thử kết nối nhanh.", "", 9000);
    };
    db.ref(".info/connected").on("value", (s) => ((coNoi = s.val() === true), (tuLuc = Date.now()), coNoi && ((daNoi = true), coTin())));
    /* Nhịp tim: chừng chín giây không có tin gì thì hỏi máy chủ một câu rất ngắn, vừa giữ cho mạng khỏi cắt ngầm, vừa biết đường này còn sống.
       Hỏi mà im trong khi máy chủ vẫn trả lời ở đường khác: đường này đã chết, bỏ đi nối đường mới (lệnh đang chờ được gửi lại). */
    const thuTim = async () => {
      if (dangThu || light || !coNoi || !navigator.onLine) return;
      dangThu = true;
      const a = performance.now(), ok = await Promise.race([ref("ping").get().then(() => true, () => true), nghi(3500).then(() => false)]);
      if (ok) (LT.doVong(performance.now() - a), coTin());
      else if (!light && coNoi && (await LT.song()) && !light) (console.warn("Kết nối tức thời im lặng: nối lại."), (tuLuc = Date.now()), db.goOffline(), db.goOnline());
      dangThu = false;
    };
    ["visibilitychange", "online"].forEach((k) => (k === "online" ? window : document).addEventListener(k, () => ((tuLuc = Date.now()), document.hidden || (Date.now() - tinLuc > 5000 && thuTim()))));
    setInterval(async () => {
      if (light || document.hidden || !navigator.onLine) return;
      if (coNoi) return void (Date.now() - tinLuc > 9000 && thuTim());
      if (Date.now() - tuLuc < (!daNoi ? 9000 : mayHS ? 6000 : 20000)) return;
      if (await LT.song()) !coNoi && chuyenDuPhong();
    }, 3000);
    // Lệnh quan trọng của máy học sinh: đi đường tức thời, quá hẹn chưa thấy máy chủ nhận thì đi thêm đường REST, bên nào xong trước thì lấy
    const ghiHai = (rt, lt) => (light ? lt() : new Promise((ok, loi) => {
      let xong = false, lui = null;
      const a = performance.now(), het = (f, v) => { if (xong) return; xong = true; clearTimeout(h1); clearTimeout(h2); f(v); };
      const h1 = setTimeout(() => {
        imLang = true;
        lui = lt(1);
        lui.then((r) => het(ok, r), (e) => (light || biTuChoi(e)) && het(loi, e));
        thuTim();
      }, imLang ? 0 : LT.hen());
      const h2 = setTimeout(() => het(loi, new Error("Quá hẹn")), 16000); // cả hai đường đều im: trả về để nơi gọi gửi lại
      rt().then(() => (LT.doVong(performance.now() - a), coTin(), het(ok)), (e) => (coTin(), lui ? lui.catch(() => het(loi, e)) : het(loi, e)));
    }));
    const api = {
      mode: "firebase",
      ready: readyP,
      get light() {
        return light;
      },
      /* Máy học sinh xin chuyển sang thời gian thực: nhẹ hơn nhiều so với hỏi định kì, nhưng mỗi máy chiếm một suất.
         Cả hệ thống chỉ dành SUAT suất cho học sinh (đếm ở nhánh net), phần còn lại luôn để cho máy giáo viên và màn chiếu.
         Trả về false nếu hết suất, khi đó vẫn chạy bằng REST. tuy: chỉ chuyển khi đếm được số suất đang dùng. */
      async live(tuy) {
        if (!light) return true;
        const SUAT = 50, dem = () => LT.call("GET", "net", undefined, { q: { shallow: "true" } }).then((x) => Object.keys(x || {}).length, () => null);
        const k = duPhong ? 999 : await dem();
        if (k == null ? tuy : k >= SUAT) return false;
        const ok = await api.noi();
        if (!ok || k == null || !auth.currentUser) return ok;
        const cho = ref("net/" + auth.currentUser.uid), giu = () => (cho.onDisconnect().remove(), cho.set(firebase.database.ServerValue.TIMESTAMP).catch(() => {}));
        await giu();
        let dau = true;
        db.ref(".info/connected").on("value", (s) => (dau ? (dau = false) : s.val() === true && !light && giu())); // nối lại thì giữ suất lại
        // Cả lớp vào cùng một giây thì có thể lố: đếm lại, phần vượt quay về REST
        setTimeout(async () => {
          const n = light ? null : await dem();
          if (n > SUAT + 5 && Math.random() < (n - SUAT) / n) (await cho.remove().catch(() => {}), chuyenDuPhong());
        }, 2500 + Math.random() * 2500);
        return true;
      },
      noi() {
        db.goOnline();
        return new Promise((res) => {
          const c = db.ref(".info/connected"), end = (ok) => {
            clearTimeout(h);
            c.off("value", f);
            ok ? (light = false) : db.goOffline();
            res(ok);
          };
          const f = (s) => s.val() === true && end(true);
          const h = setTimeout(() => end(false), 7000);
          c.on("value", f);
        });
      },
      pull: (re) => light && LT.pull(re),
      // Nghe nhánh lớn đổi liên tục (phiên đông học sinh): gộp các thay đổi, máy càng bận thì càng giãn nhịp
      onSlow: (path, cb, ms = 150) => theo(() => {
        if (light) return LT.on(path, cb, 3500);
        const r = ref(path);
        let last = null, h = 0, gap = 0;
        const run = () => {
          h = 0;
          const a = performance.now();
          cb(last.val());
          gap = Math.min(3000, Math.max(ms, (performance.now() - a) * 5));
        };
        const f = (s) => (coTin(), (last = s), h || (h = setTimeout(run, gap)));
        r.on("value", f, (e) => console.warn("Không đọc được", path, e && e.code));
        return () => (r.off("value", f), clearTimeout(h));
      }),
      on: (path, cb, every) => theo(() => {
        if (light) return LT.on(path, cb, every || (mayHS ? 0 : 5000));
        const r = ref(path);
        const h = (s) => (coTin(), cb(s.val()));
        const err = (e) => console.warn("Không đọc được", path, e && e.code);
        r.on("value", h, err);
        return () => r.off("value", h);
      }),
      get duPhong() {
        return duPhong;
      },
      get: (path) => docRT(() => ref(path).get().then((s) => s.val()), () => LT.get(path)),
      keys: (path) => LT.call("GET", path, undefined, { q: { shallow: "true" } }).then((v) => Object.keys(v || {})),
      query: (path, child, value) => docRT(() => ref(path).orderByChild(child).equalTo(value).get().then((s) => s.val() || {}), () => LT.query(path, child, value)),
      set: (path, v) => light ? LT.set(path, v) : ghiRT("set", path, v),
      // Ghi cho chắc và nhanh (máy học sinh: câu trả lời, giờ hiện câu, giờ nộp). Trả về giá trị máy chủ đã lưu khi biết được
      ghiChac: (path, v) => ghiHai(() => ref(path).set(v), (doi) => LT.ghiChac(path, v, doi)),
      capNhatChac: (path, o) => ghiHai(() => ref(path).update(o), (doi) => LT.capNhatChac(path, o, doi)),
      // Đọc nhanh một nhánh nhỏ: đường tức thời im quá hẹn thì hỏi thêm đường REST
      layNhanh: (path) => light ? LT.get(path) : new Promise((ok, loi) => {
        let lui = null;
        const h = setTimeout(() => ((imLang = true), (lui = LT.get(path)), lui.then(ok, (e) => biTuChoi(e) && loi(e)), thuTim()), imLang ? 0 : LT.hen());
        ref(path).get().then((s) => (coTin(), clearTimeout(h), ok(s.val())), (e) => (clearTimeout(h), lui ? lui.then(ok, loi) : loi(e)));
      }),
      // Máy chủ có đang trả lời không: chỉ khi trả về false mới nói với học sinh là mất mạng
      thu: () => (navigator.onLine === false ? Promise.resolve(false) : LT.song()),
      update: (path, o) => light ? LT.update(path, o) : ghiRT("update", path, o),
      remove: (path) => light ? LT.set(path, null) : ghiRT("remove", path),
      push(path, v) {
        if (light) return LT.push(path, v);
        const k = ref(path).push().key;
        return api.set(path + "/" + k, v).then(() => k);
      },
      now: () => Date.now() + offset,
      TS: firebase.database.ServerValue.TIMESTAMP,
      presence: (path, value) => theo(() => {
        if (light) return LT.presence(path, value);
        const r = ref(path);
        const con = db.ref(".info/connected");
        const dat = () => r.set(Object.assign({}, value, { t: firebase.database.ServerValue.TIMESTAMP })).catch(() => {});
        const h = (s) => {
          if (s.val() === true) {
            r.onDisconnect().remove();
            dat();
          }
        };
        con.on("value", h);
        // Đường cũ chết ngầm thì vài phút sau máy chủ mới dọn và xoá luôn dấu có mặt của đường mới: ghi lại đều đặn
        const nhip = setInterval(() => coNoi && !document.hidden && dat(), NHIP);
        return () => {
          clearInterval(nhip);
          con.off("value", h);
          r.remove();
        };
      }),
      // cb(true) khi nối được, cb(false) chỉ khi máy chủ thật sự không trả lời (đường tức thời đứt một nhịp mà mạng vẫn tốt thì không báo)
      onConnection(cb) {
        let lan = 0;
        const tin = async (v) => {
          const l = ++lan;
          if (v) return cb(true);
          for (await nghi(1200); l === lan; await nghi(4000)) if (!(await api.thu())) return void (l === lan && cb(false));
        };
        if (light && !duPhong) return LT.onNet(tin);
        baoNoi.push(tin);
        LT.onNet((v) => duPhong && tin(v));
        db.ref(".info/connected").on("value", (s) => duPhong || tin(!!s.val()));
      },
      auth: {
        get user() {
          const cu = auth.currentUser || currentUser;
          return cu ? { uid: cu.uid, email: cu.email, name: cu.displayName || "", anonymous: cu.isAnonymous, verified: !!cu.emailVerified } : null;
        },
        onChange(cb) {
          return auth.onAuthStateChanged((usr) => {
            currentUser = usr;
            cb(api.auth.user);
          });
        },
        async signInTeacher(email, pw) {
          await auth.signInWithEmailAndPassword(email, pw);
          return api.auth.user;
        },
        async signUpTeacher(email, pw) {
          await auth.createUserWithEmailAndPassword(email, pw);
          return api.auth.user;
        },
        async signInGoogle() {
          const pv = new firebase.auth.GoogleAuthProvider();
          pv.setCustomParameters({ prompt: "select_account" });
          await auth.signInWithPopup(pv);
          return api.auth.user;
        },
        // Liên kết tài khoản Google vào tài khoản email đang dùng (lần sau đăng nhập bằng Google).
        async linkGoogle() {
          const pv = new firebase.auth.GoogleAuthProvider();
          pv.setCustomParameters({ prompt: "select_account" });
          await auth.currentUser.linkWithPopup(pv);
          return api.auth.user;
        },
        providers() {
          return ((auth.currentUser && auth.currentUser.providerData) || []).map((p) => p.providerId);
        },
        async resetPassword(email) {
          await auth.sendPasswordResetEmail(email);
        },
        // Tài khoản email + mật khẩu: xác minh email trước khi gửi đăng kí.
        async sendVerify() {
          if (auth.currentUser) await auth.currentUser.sendEmailVerification();
        },
        async refresh() {
          if (!auth.currentUser) return null;
          await auth.currentUser.reload();
          await auth.currentUser.getIdToken(true);
          currentUser = auth.currentUser;
          return api.auth.user;
        },
        async signOut() {
          await auth.signOut();
        },
        async signInStudent() {
          // Firebase chỉ cho tạo 100 tài khoản mới mỗi giờ từ một địa chỉ mạng (cả trường thường chung một địa chỉ): báo riêng để mời em vào bằng Google
          if (!auth.currentUser) await auth.signInAnonymously().catch((e) => { throw Object.assign(e, { dong: /quota|too-many/i.test(`${e.code} ${e.message}`) }); });
          return api.auth.user;
        },
        restoreTeacher() {
          return api.auth.user;
        }
      }
    };
    return api;
  }

  // Bản chính thức luôn chạy trực tuyến. Chế độ diễn tập (1 máy) dành cho dùng thử không cần tài khoản và kiểm thử: lần đầu cần thêm dev=1.
  const qsDev = /[?&]dev=1(&|$)/.test(location.search);
  let devOk = qsDev;
  try {
    if (qsDev) localStorage.setItem("l360:dev", "1");
    devOk = devOk || localStorage.getItem("l360:dev") === "1";
  } catch (e) {}
  const askRehearsal = /(?:^|[?&])(che-do|mode)=(dien-tap|rehearsal)/.test(location.search);
  if (askRehearsal && !devOk) {
    const q = location.search.replace(/([?&])(che-do|mode)=(dien-tap|rehearsal)(&|$)/, (m, a, b, c, d) => (d ? a : "")).replace(/^&/, "?");
    history.replaceState(history.state, "", location.pathname + (q === "?" ? "" : q) + location.hash);
  }
  const forcedRehearsal = askRehearsal && devOk;
  // Dùng thử một máy: đường dẫn nội bộ nào thiếu tham số thì thêm vào, để người thử không bị đưa sang trang đăng nhập.
  L360.giuThu = (s) => (forcedRehearsal && !/[?&]che-do=/.test(s) ? s.replace(/(#.*)?$/, (h) => (s.includes("?") ? "&" : "?") + "che-do=dien-tap" + h) : s);
  if (forcedRehearsal)
    ["pointerdown", "click", "auxclick"].forEach((k) =>
      document.addEventListener(
        k,
        (e) => {
          const a = e.target && e.target.closest && e.target.closest("a[href]");
          if (a && a.origin === location.origin && /(\.html|\/)$/.test(a.pathname) && !/[?&]che-do=/.test(a.search)) a.search += (a.search ? "&" : "?") + "che-do=dien-tap";
        },
        true
      )
    );
  const hasFirebase =
    cfg.firebase && cfg.firebase.apiKey && cfg.firebase.databaseURL && typeof window.firebase !== "undefined";
  L360.xem = xem;
  L360.store = !forcedRehearsal && !xem && hasFirebase ? FirebaseStore() : LocalStore();
  L360.isLocal = L360.store.mode === "local";
  L360.modeLabel = L360.isLocal ? "Diễn tập (1 máy)" : "Trực tuyến";
})();
