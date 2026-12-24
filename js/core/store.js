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
      set(path, value) {
        return commit((t) => setIn(t, ROOT + "/" + path, resolveTs(u.clone(value))));
      },
      update(path, obj) {
        return commit((t) => {
          for (const k in obj) setIn(t, ROOT + "/" + path + "/" + k, resolveTs(u.clone(obj[k])));
        });
      },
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
    let light = /arenachoi|hocsinh/.test(location.pathname);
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
      async function call(method, path, body, o = {}) {
        // Gửi kiểu POST kèm x-http-method-override (Firebase REST hỗ trợ) để trình duyệt khỏi phải hỏi phép CORS trước mỗi lần ghi
        const j = body === undefined ? undefined : JSON.stringify(body);
        for (let k = 0; ; k++) {
          let r = null;
          try {
            const tk = auth.currentUser ? await auth.currentUser.getIdToken(k > 0 && o.re) : "";
            const q = new URLSearchParams(Object.assign({}, tk ? { auth: tk } : {}, em ? { ns } : {}, o.q || {}, !plain && !o.raw && /PUT|PATCH|DELETE/.test(method) ? { "x-http-method-override": method } : {}));
            r = await fetch(`${root}/${ROOT}/${path}.json?${q}`, { method: method === "GET" || plain || o.raw ? method : "POST", body: j, cache: "no-store", keepalive: !!o.bye });
          } catch (e) {
            setNet(false);
            // Bài nộp được giữ lại và gửi tiếp chừng nửa phút khi mạng chập chờn
            if (k >= (method === "GET" ? 2 : 8)) throw e;
          }
          if (r) setNet(true);
          if (r) {
            if (r.ok && o.raw) plain = true;
            if (r.ok) return r.status === 204 ? null : r.json();
            const t = await r.text().catch(() => "");
            // Thẻ đăng nhập hết hạn: xin thẻ mới rồi thử lại một lần
            if (r.status === 401 && /expired|parse|credential/i.test(t) && !o.re) o.re = 1;
            // Phòng khi máy chủ không nhận cách ghi kiểu POST: thử lại một lần bằng đúng phương thức
            else if (r.status < 500 && r.status !== 429 && !plain && !o.raw && /PUT|PATCH|DELETE/.test(method)) {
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
      // Ghi lần lượt để giữ đúng thứ tự như kết nối thường trực
      const write = (m, path, v, touched) => {
        const p = chain.then(() => call(m, path, v));
        chain = p.catch(() => {});
        return p.then((r) => {
          subs.forEach((l) => touched.some((t) => (l.path + "/").startsWith(t + "/") || (t + "/").startsWith(l.path + "/")) && pull(l));
          return r;
        });
      };
      return {
        call,
        onNet: (f) => (netCb.push(f), f(net)),
        get: (p) => call("GET", p),
        query: (p, c, v) => call("GET", p, undefined, { q: { orderBy: JSON.stringify(c), equalTo: JSON.stringify(v) } }).then((x) => x || {}),
        set: (p, v) => write(v == null ? "DELETE" : "PUT", p, v == null ? undefined : v, [p]).then(() => {}),
        update: (p, o) => write("PATCH", p, o, Object.keys(o).map((k) => p + "/" + k)).then(() => {}),
        push(p, v) {
          // Tự đặt mã trước để gửi lại khi mạng lỗi không bị ghi thành hai dòng
          const k = Date.now().toString(36) + u.uid(8);
          return write("PUT", p + "/" + k, v, [p]).then(() => k);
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
            const r = await call("PUT", path, Object.assign({}, value, { h: 1, t: SERVER_TS })).catch(() => null);
            // Câu trả lời mang giờ máy chủ: dùng để chỉnh lệch đồng hồ của máy
            if (!synced && r && typeof r.t === "number") ((synced = true), (offset = Math.round(r.t - (a + Date.now()) / 2)));
          };
          const h = setInterval(beat, 25000), bye = () => call("DELETE", path, undefined, { bye: 1 }).catch(() => {});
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
    const api = {
      mode: "firebase",
      ready: readyP,
      get light() {
        return light;
      },
      // Chuyển sang thời gian thực. Trả về false nếu máy chủ đã hết suất kết nối (khi đó vẫn dùng REST).
      live() {
        if (!light) return Promise.resolve(true);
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
      onSlow(path, cb, ms = 150) {
        const r = ref(path);
        let last = null, h = 0, gap = 0;
        const run = () => {
          h = 0;
          const a = performance.now();
          cb(last.val());
          gap = Math.min(3000, Math.max(ms, (performance.now() - a) * 5));
        };
        const f = (s) => ((last = s), h || (h = setTimeout(run, gap)));
        r.on("value", f, (e) => console.warn("Không đọc được", path, e && e.code));
        return () => (r.off("value", f), clearTimeout(h));
      },
      on(path, cb, every) {
        if (light) return LT.on(path, cb, every);
        const r = ref(path);
        const h = (s) => cb(s.val());
        const err = (e) => console.warn("Không đọc được", path, e && e.code);
        r.on("value", h, err);
        return () => r.off("value", h);
      },
      get: (path) => light ? LT.get(path) : ref(path).get().then((s) => s.val()),
      query: (path, child, value) => light ? LT.query(path, child, value) : ref(path).orderByChild(child).equalTo(value).get().then((s) => s.val() || {}),
      set: (path, v) => light ? LT.set(path, v) : ref(path).set(v),
      update: (path, o) => light ? LT.update(path, o) : ref(path).update(o),
      remove: (path) => light ? LT.set(path, null) : ref(path).remove(),
      push(path, v) {
        if (light) return LT.push(path, v);
        const r = ref(path).push();
        return r.set(v).then(() => r.key);
      },
      now: () => Date.now() + offset,
      TS: firebase.database.ServerValue.TIMESTAMP,
      presence(path, value) {
        if (light) return LT.presence(path, value);
        const r = ref(path);
        const con = db.ref(".info/connected");
        const h = (s) => {
          if (s.val() === true) {
            r.onDisconnect().remove();
            r.set(Object.assign({}, value, { t: firebase.database.ServerValue.TIMESTAMP }));
          }
        };
        con.on("value", h);
        return () => {
          con.off("value", h);
          r.remove();
        };
      },
      onConnection(cb) {
        if (light) return LT.onNet(cb);
        db.ref(".info/connected").on("value", (s) => cb(!!s.val()));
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
          if (!auth.currentUser) await auth.signInAnonymously();
          return api.auth.user;
        },
        restoreTeacher() {
          return api.auth.user;
        }
      }
    };
    return api;
  }

  // Bản chính thức luôn chạy trực tuyến. Chế độ diễn tập (1 máy) chỉ dành cho kiểm thử nội bộ: cần thêm dev=1.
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
  const hasFirebase =
    cfg.firebase && cfg.firebase.apiKey && cfg.firebase.databaseURL && typeof window.firebase !== "undefined";
  L360.xem = xem;
  L360.store = !forcedRehearsal && !xem && hasFirebase ? FirebaseStore() : LocalStore();
  L360.isLocal = L360.store.mode === "local";
  L360.modeLabel = L360.isLocal ? "Diễn tập (1 máy)" : "Trực tuyến";
})();
