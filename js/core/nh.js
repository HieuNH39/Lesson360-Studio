/* Phân hệ Ngân hàng & đề (chỉ lớp 6–12): lớp dữ liệu dùng chung cho Ngân hàng câu hỏi, Tạo đề, Kho đề, Phiếu bài tập,
   Học liệu và Quản trị dữ liệu.
   - Kho chung hệ thống: dữ liệu khởi tạo đóng gói theo mã nguồn (data/nh/*), chỉ đọc.
   - Kho trường, kho tổ: Firebase nh/<loại>/truong…, nh/<loại>/to/<tổ>…  – phân quyền bằng luật bảo mật (firebase/database.rules.json).
   - Kho cá nhân: mine/<uid>/nh/<loại>… – chỉ chủ tài khoản đọc, ghi.
   - Trạng thái kiểm duyệt của câu hỏi dùng chung ghi ở nh/st/<mã câu>, lịch sử ở nh/rv/<mã câu>, nhật ký ở nh/log. */
(function () {
  const L360 = window.L360;
  const u = L360.u;
  const S = () => L360.store;
  const NH = {};
  const cache = { shards: {}, dyn: {} };
  const GRADES = [6, 7, 8, 9, 10, 11, 12];
  const SCOPES = { chung: "Kho chung hệ thống", truong: "Kho của trường", to: "Kho của tổ", mine: "Kho của tôi" };
  NH.GRADES = GRADES;
  NH.SCOPES = SCOPES;

  /* ---------------- Danh mục ---------------- */
  const getJson = async (p) => {
    const r = await fetch(p, { cache: "no-cache" });
    if (!r.ok) throw new Error(`Không tải được ${p} (${r.status})`);
    return r.json();
  };
  NH.tax = () => cache.tax || (cache.tax = getJson("data/nh/taxonomy.json").then((t) => ((NH.T = t), indexTax(t), t)));
  NH.index = () => cache.index || (cache.index = getJson("data/nh/index.json"));
  function indexTax(t) {
    const by = (arr) => Object.fromEntries(arr.map((x) => [x.id, x]));
    t.by = { subj: by(t.subjects), dang: by(t.dang), md: by(t.md), status: by(t.status), nguon: by(t.nguon), phep: by(t.phep), loaiDe: by(t.loaiDe), loaiPhieu: by(t.loaiPhieu), loaiHL: by(t.loaiHocLieu), to: by(t.to), tuLieu: by(t.tuLieu), tuLuan: by(t.tuLuan), series: by(t.series), canCu: by(t.canCu), tpl: by(t.matrixTemplates), xm: by(t.xacMinh), pham: by(t.phamViDung), mt: by(t.mucTieuHL), scheme: by(t.mdSchemes) };
  }
  const T = () => NH.T;
  NH.capOf = (lop) => (Number(lop) <= 9 ? "thcs" : "thpt");
  NH.okGrade = (lop) => GRADES.includes(Number(lop));
  NH.subjectsFor = (lop) => T().subjects.filter((s) => s.levels.includes(NH.capOf(lop)));
  NH.subjName = (mon, lop) => {
    const s = T().by.subj[mon];
    if (!s) return mon || "";
    return lop && NH.capOf(lop) === "thcs" && s.thcsName ? s.thcsName : s.name;
  };
  NH.subjShort = (mon) => (T().by.subj[mon] || {}).name || mon;
  NH.name = (kind, id) => ((T().by[kind] || {})[id] || {}).name || id || "";
  NH.mdName = (md, scheme) => {
    if (!scheme || scheme === "4m") return NH.name("md", md);
    const sc = T().by.scheme[scheme];
    const it = sc && sc.items.find((x) => x.of.includes(md));
    return it ? it.name : NH.name("md", md);
  };
  NH.mdGroup = (md, scheme) => {
    const sc = T().by.scheme[scheme || "4m"];
    const it = sc && sc.items.find((x) => x.of.includes(md));
    return it ? it.id : md;
  };
  NH.shardKey = (mon, lop) => `${mon}-${lop}`;
  NH.parseShard = (k) => {
    const m = /^(.+)-(\d+)$/.exec(k || "");
    return m ? { mon: m[1], lop: Number(m[2]) } : null;
  };
  NH.toOfSubject = (mon) => (T().by.subj[mon] || {}).to || "";

  /* ---------------- Người dùng và quyền ---------------- */
  // Vai trò: super (Super Admin), admin, qtdl (quản trị dữ liệu), tt (tổ trưởng), gv (giáo viên), ro (chỉ xem, khai thác).
  NH.me = async (teacher) => {
    if (cache.me && cache.me.uid === teacher.uid) return cache.me;
    const uid = teacher.uid;
    const local = L360.isLocal;
    const get = (p) => S().get(p).catch(() => null);
    const [qtdl, ro, sup, to, anySuper] = local ? [null, null, true, null, true] : await Promise.all([get(`nh/role/qtdl/${uid}`), get(`nh/role/ro/${uid}`), get(`nh/role/super/${uid}`), get(`nh/to/${uid}`), get("nh/role/super")]);
    const isAdmin = !!teacher.isAdmin;
    const me = {
      uid,
      name: teacher.name || teacher.acc || "",
      acc: teacher.acc || "",
      subjects: teacher.subjects || [],
      isAdmin,
      isSuper: isAdmin && (sup === true || !anySuper),
      isQtdl: qtdl === true || isAdmin,
      isLeader: !!teacher.isLeader,
      ro: ro === true && !isAdmin && qtdl !== true,
      // Tổ phải do quản trị dữ liệu gán (nh/to/<uid>) – luật máy chủ dựa vào đó; ở chế độ diễn tập dùng tổ suy từ môn dạy.
      toGuess: (teacher.subjects || []).map((m) => (T().by.subj[m] || {}).to).find(Boolean) || "",
      toSaved: !!to
    };
    me.to = to || (local ? me.toGuess : "");
    me.role = me.isSuper ? "super" : isAdmin ? "admin" : me.isQtdl ? "qtdl" : me.isLeader ? "tt" : me.ro ? "ro" : "gv";
    me.roleName = { super: "Super Admin", admin: "Quản trị viên", qtdl: "Quản trị dữ liệu", tt: "Tổ trưởng chuyên môn", gv: "Giáo viên", ro: "Chỉ xem, khai thác" }[me.role];
    cache.me = me;
    NH.ME = me;
    return me;
  };
  // Quyền thao tác (cùng nguyên tắc với luật bảo mật Firebase – máy chủ mới là nơi kiểm tra cuối cùng).
  NH.can = (act, x) => {
    const me = NH.ME;
    if (!me) return false;
    const sc = x && x._scope;
    switch (act) {
      case "write-scope": // x = mã kho
        if (me.ro) return x === "mine";
        if (x === "mine") return true;
        if (x === "truong") return me.isQtdl || me.isLeader;
        if (String(x).startsWith("to:")) return me.isQtdl || x === "to:" + me.to;
        return false;
      case "edit":
        if (!x || sc === "chung") return false;
        if (sc === "mine") return true;
        if (me.ro) return false;
        if (me.isQtdl) return true;
        if (sc === "truong") return me.isLeader && x.by === me.uid;
        if (String(sc).startsWith("to:")) return x.by === me.uid || (me.isLeader && sc === "to:" + me.to);
        return false;
      case "review": // duyệt, từ chối, ngừng dùng
        if (!x || sc === "mine" || me.ro) return false;
        if (me.isQtdl) return true;
        return me.isLeader && NH.toOfSubject(x.mon) === me.to;
      case "import-shared":
        return me.isQtdl || me.isLeader;
      case "admin":
        return me.isQtdl;
      case "roles":
        return me.isAdmin;
      default:
        return false;
    }
  };
  NH.writableScopes = () => {
    const me = NH.ME;
    const out = [{ id: "mine", name: SCOPES.mine }];
    if (!me || me.ro) return out;
    if (me.to) out.push({ id: "to:" + me.to, name: `Kho ${NH.name("to", me.to).replace(/^Tổ /, "tổ ")}` });
    if (me.isQtdl) T().to.filter((t) => t.id !== me.to).forEach((t) => out.push({ id: "to:" + t.id, name: `Kho ${t.name.replace(/^Tổ /, "tổ ")}` }));
    if (me.isQtdl || me.isLeader) out.push({ id: "truong", name: SCOPES.truong });
    return out;
  };
  NH.scopeName = (sc) => (sc === "chung" ? SCOPES.chung : sc === "truong" ? SCOPES.truong : sc === "mine" ? SCOPES.mine : String(sc).startsWith("to:") ? "Kho " + NH.name("to", sc.slice(3)).replace(/^Tổ /, "tổ ") : sc);
  // Đường dẫn lưu theo kho.
  NH.base = (kind, scope) => {
    if (scope === "mine") return `mine/${NH.ME.uid}/nh/${kind}`;
    if (scope === "truong") return `nh/${kind}/truong`;
    if (String(scope).startsWith("to:")) return `nh/${kind}/to/${scope.slice(3)}`;
    throw new Error("Kho không hợp lệ: " + scope);
  };
  // Các kho người dùng được đọc (trừ kho chung đóng gói theo mã nguồn).
  NH.readScopes = () => {
    const me = NH.ME;
    const out = ["truong", "mine"];
    if (me.isQtdl || me.isLeader) T().to.forEach((t) => out.push("to:" + t.id));
    else if (me.to) out.push("to:" + me.to);
    return [...new Set(out)];
  };

  /* ---------------- Nhật ký ---------------- */
  NH.log = (a, target, detail) => {
    const me = NH.ME;
    if (!me) return Promise.resolve();
    return S()
      .push("nh/log", { a, t: String(target || "").slice(0, 200), d: detail ? String(detail).slice(0, 500) : "", by: me.uid, name: me.name, at: S().TS || Date.now() })
      .catch((e) => console.warn("Không ghi được nhật ký", e));
  };

  /* ---------------- Câu hỏi ---------------- */
  NH.seedShard = async (mon, lop) => {
    const k = NH.shardKey(mon, lop);
    if (!(k in cache.shards))
      cache.shards[k] = fetch(`data/nh/q/${k}.json`, { cache: "no-cache" })
        .then((r) => (r.ok ? r.json() : null))
        .catch(() => null);
    return cache.shards[k];
  };
  // Trạng thái kiểm duyệt dùng chung (nh/st) – đọc một lần, làm mới sau khi duyệt.
  NH.statusMap = async (force) => {
    if (!cache.st || force) cache.st = S().get("nh/st").then((v) => v || {}).catch(() => ({}));
    return cache.st;
  };
  NH.effStatus = (q, stmap) => ((q._scope !== "mine" && stmap && stmap[q.id] && stmap[q.id].s) || q.st || "ai");
  const deco = (q, scope, extra) => Object.assign(q, { _scope: scope }, extra || {});
  // Toàn bộ câu hỏi của một môn – lớp từ mọi kho người dùng được đọc.
  NH.loadShard = async (mon, lop, { force } = {}) => {
    const k = NH.shardKey(mon, lop);
    if (cache.dyn[k] && !force) return cache.dyn[k];
    const p = (async () => {
      const [seed, stmap] = await Promise.all([NH.seedShard(mon, lop), NH.statusMap(force)]);
      const cds = seed ? seed.cd : [];
      const tls = {};
      (seed ? seed.tl : []).forEach((t) => (tls[t.id] = Object.assign({ _scope: "chung" }, t)));
      const qs = (seed ? seed.q : []).map((q) => deco(Object.assign({ mon, lop, cap: NH.capOf(lop), st: seed.st, nguon: seed.nguon }, q), "chung"));
      const scopes = NH.readScopes();
      const dyn = await Promise.all(scopes.map((sc) => S().get(`${NH.base("q", sc)}/${k}`).catch(() => null)));
      dyn.forEach((obj, i) =>
        Object.values(obj || {}).forEach((q) => {
          if (!q || !q.id) return;
          if (q._tl) Object.values(q._tl).forEach((t) => (tls[t.id] = Object.assign({ _scope: scopes[i] }, t)));
          qs.push(deco(q, scopes[i]));
        })
      );
      qs.forEach((q) => (q._st = NH.effStatus(q, stmap)));
      return { mon, lop, cap: NH.capOf(lop), cd: cds, tl: tls, q: qs, seedN: seed ? seed.q.length : 0 };
    })();
    cache.dyn[k] = p;
    return p;
  };
  NH.forget = (mon, lop) => {
    if (mon) delete cache.dyn[NH.shardKey(mon, lop)];
    else cache.dyn = {};
  };
  NH.topicName = (sh, cd) => ((sh.cd || []).find((c) => c.id === cd) || {}).ten || cd || "";
  NH.lessonName = (sh, cd, bai) => {
    const c = (sh.cd || []).find((x) => x.id === cd);
    return ((c && c.bai.find((b) => b.id === bai)) || {}).ten || "";
  };
  NH.newId = (mon, lop) => `${mon}_${lop}_${u.uid(9).toLowerCase().replace(/[^a-z0-9]/g, "x")}`;
  const CLEAN = (q) => {
    const o = {};
    Object.keys(q).forEach((k) => {
      if (k[0] === "_" && k !== "_tl") return;
      if (q[k] === undefined || q[k] === "" || (Array.isArray(q[k]) && !q[k].length && k !== "pa")) return;
      o[k] = q[k];
    });
    return o;
  };
  /* Vị trí đáp án: câu nhiều lựa chọn mới vào kho được xếp để A, B, C, D ra đều nhau trong cả môn – lớp (người soạn và trợ lý AI hay để ở A).
     Phương án dẫn chiếu (“Cả A và B”) giữ nguyên chỗ, phương án toàn số xếp tăng dần, chữ cái nhắc trong lời giải đổi theo. */
  const CHU = "ABCDEFGH";
  const DAN = /(cả\s+[A-H]\s*(và|,|lẫn)|[A-H]\s+và\s+[A-H]\b|(tất\s+)?cả\s+(các\s+)?(phương án|đáp án|ý|câu)\s*(trên|đều)|(ba|bốn|các)\s+(phương án|đáp án|ý)\s+trên|không\s+(có\s+)?(phương án|đáp án|ý)\s+nào)/i;
  const LA_SO = /^\s*(năm\s+|khoảng\s+)?[-–−]?\d[\d.,]*\s*([%‰°a-zà-ỹ²³/]{0,12})\s*(TCN)?\s*\.?$/i;
  NH.xepDapAn = (q, dem = {}) => {
    const n = (q.pa || []).length, a = CHU.indexOf(q.da);
    if (q.dang !== "mcq" || n < 3 || a < 0 || a >= n || q.pa.some((x) => DAN.test(x))) return q;
    let tt;
    if (q.pa.every((x) => LA_SO.test(x))) {
      const gt = (x) => (/TCN/i.test(x) ? -1 : 1) * Number((x.replace(/[–−]/g, "-").replace(/\.(?=\d{3}\b)/g, "").replace(",", ".").match(/-?\d+(\.\d+)?/) || [0])[0]);
      tt = q.pa.map((_, i) => i).sort((x, y) => gt(q.pa[x]) - gt(q.pa[y]) || x - y);
    } else {
      const it = Math.min(...[...Array(n).keys()].map((i) => dem[CHU[i]] || 0));
      const cho = [...Array(n).keys()].filter((i) => (dem[CHU[i]] || 0) === it); // các vị trí đang ít đáp án nhất
      const vt = cho[u.hash(q.de + q.pa.join("|")) % cho.length];
      tt = q.pa.map((_, i) => i).filter((i) => i !== a);
      tt.splice(vt, 0, a);
    }
    const moi = {};
    tt.forEach((cu, i) => (moi[CHU[cu]] = CHU[i]));
    dem[moi[q.da]] = (dem[moi[q.da]] || 0) + 1;
    return Object.assign({}, q, {
      pa: tt.map((i) => q.pa[i]),
      da: moi[q.da],
      lg: q.lg && q.lg.replace(/((?:[Đđ]áp án|[Pp]hương án|[Ll]ựa chọn|[Cc]họn|[Ýý])\s+)([A-H])(?![\p{L}\p{N}])/gu, (m, t, c) => t + (moi[c] || c))
    });
  };
  const demVt = {};
  async function demDapAn(mon, lop) {
    const k = NH.shardKey(mon, lop);
    if (!demVt[k]) {
      const sh = await NH.loadShard(mon, lop).catch(() => null);
      demVt[k] = {};
      ((sh && sh.q) || []).forEach((q) => q.dang === "mcq" && (demVt[k][q.da] = (demVt[k][q.da] || 0) + 1));
    }
    return demVt[k];
  }
  // Lưu câu hỏi vào một kho (kiểm tra hợp lệ trước; câu thiếu dữ liệu không được để trạng thái Đã kiểm duyệt).
  NH.saveQ = async (q, scope) => {
    if (!NH.okGrade(q.lop)) throw new Error("Chỉ nhận câu hỏi lớp 6–12.");
    if (!NH.can("write-scope", scope)) throw new Error("Thầy cô chưa có quyền ghi vào " + NH.scopeName(scope) + ".");
    const issues = NH.validateQ(q).filter((x) => x.lv === "err");
    if (issues.length) throw new Error("Câu hỏi chưa hợp lệ: " + issues.map((x) => x.msg).join("; "));
    const me = NH.ME;
    const isNew = !q.id || q._scope !== scope;
    const o = CLEAN(isNew && q.dang === "mcq" && !q.from && !q._giuCho ? NH.xepDapAn(q, await demDapAn(q.mon, q.lop)) : q);
    o.cap = NH.capOf(o.lop);
    if (isNew) {
      o.id = NH.newId(o.mon, o.lop);
      o.by = me.uid;
      o.byName = me.name;
      o.at = Date.now();
    }
    o.up = Date.now();
    o.upBy = me.uid;
    if (scope === "mine") o.st = o.st && o.st !== "duyet" ? o.st : o.st || "cxm";
    else if (!o.st || (isNew && o.st === "duyet" && !me.isQtdl)) o.st = me.isQtdl && o.st === "duyet" ? "duyet" : o.st === "ai" ? "ai" : "cho";
    if (!o.nguon) o.nguon = { loai: "gv", ten: `Giáo viên ${me.name} đóng góp`, tacGia: me.name, luc: u.isoDay(Date.now()), phep: "noi-bo", pham: ["day-hoc"], xm: "chua" };
    const path = `${NH.base("q", scope)}/${NH.shardKey(o.mon, o.lop)}/${o.id}`;
    await S().set(path, o);
    NH.log(isNew ? "q.create" : "q.edit", o.id, `${NH.scopeName(scope)} · ${NH.subjShort(o.mon)} ${o.lop}`);
    NH.forget(o.mon, o.lop);
    return deco(o, scope);
  };
  NH.removeQ = async (q) => {
    if (!NH.can("edit", q)) throw new Error("Thầy cô không có quyền xoá câu này.");
    await S().remove(`${NH.base("q", q._scope)}/${NH.shardKey(q.mon, q.lop)}/${q.id}`);
    NH.log("q.delete", q.id, NH.scopeName(q._scope));
    NH.forget(q.mon, q.lop);
  };
  NH.copyToMine = async (q, extra) => {
    const c = Object.assign(CLEAN(q), { id: "", st: "cxm", from: q.id }, extra || {});
    c._scope = "";
    if (q.tl) {
      const sh = await NH.loadShard(q.mon, q.lop);
      const t = sh.tl[q.tl];
      if (t) c._tl = { [t.id]: CLEAN(t) };
    }
    return NH.saveQ(c, "mine");
  };
  // Đổi trạng thái kiểm duyệt (kho chung, trường, tổ: ghi nh/st + lịch sử; kho cá nhân: ghi vào câu).
  NH.setStatus = async (q, s, note) => {
    const me = NH.ME;
    if (q._scope === "mine") {
      await S().update(`${NH.base("q", "mine")}/${NH.shardKey(q.mon, q.lop)}/${q.id}`, { st: s, up: Date.now() });
    } else {
      if (!NH.can("review", q)) throw new Error("Thầy cô không có quyền kiểm duyệt câu này.");
      if (s === "duyet") {
        const errs = NH.validateQ(q).filter((x) => x.lv === "err");
        if (errs.length) throw new Error("Chưa duyệt được: " + errs.map((x) => x.msg).join("; "));
      }
      const rec = { s, by: me.uid, name: me.name, at: Date.now(), mon: q.mon, note: (note || "").slice(0, 500) };
      await S().set(`nh/st/${q.id}`, rec);
      await S().push(`nh/rv/${q.id}`, rec);
    }
    q._st = s;
    NH.log("q.status", q.id, `${NH.name("status", s)}${note ? " – " + note : ""}`);
    if (cache.st) cache.st.then((m) => (m[q.id] = { s, by: me.uid, at: Date.now() }));
  };
  NH.history = (qid) => S().get(`nh/rv/${qid}`).then((v) => Object.values(v || {}).sort((a, b) => a.at - b.at)).catch(() => []);

  /* ---------------- Kiểm tra chất lượng một câu ---------------- */
  const blanksOf = (s) => (String(s || "").match(/_{3,}/g) || []).length;
  NH.validateQ = (q) => {
    const out = [];
    const err = (msg) => out.push({ lv: "err", msg });
    const warn = (msg) => out.push({ lv: "warn", msg });
    if (!q.mon || !T().by.subj[q.mon]) err("chưa chọn môn");
    if (!NH.okGrade(q.lop)) err("lớp phải từ 6 đến 12");
    else if (q.mon && T().by.subj[q.mon] && !T().by.subj[q.mon].levels.includes(NH.capOf(q.lop))) err("môn không có ở cấp học này");
    if (!T().by.dang[q.dang]) err("chưa chọn dạng câu hỏi");
    if (!T().by.md[q.md]) err("chưa chọn mức độ nhận thức");
    if (!String(q.de || "").trim()) err("chưa có nội dung câu hỏi");
    const pa = q.pa || [];
    switch (q.dang) {
      case "mcq": {
        if (pa.length < 2) err("cần ít nhất 2 phương án");
        if (pa.some((x) => !String(x).trim())) err("có phương án để trống");
        const i = "ABCDEFGH".indexOf(q.da);
        if (i < 0 || i >= pa.length) err("đáp án không nằm trong các phương án");
        if (new Set(pa.map((x) => u.fold(String(x)).trim())).size !== pa.length) err("có phương án trùng nhau");
        if (pa.length !== 4) warn("thường dùng 4 phương án");
        break;
      }
      case "multi": {
        const da = Array.isArray(q.da) ? q.da : [];
        if (pa.length < 3) err("cần ít nhất 3 phương án");
        if (da.length < 2) err("cần ít nhất 2 đáp án đúng");
        if (da.some((l) => "ABCDEFGH".indexOf(l) >= pa.length)) err("đáp án không nằm trong các phương án");
        break;
      }
      case "tf":
        if (pa.length < 2) err("cần ít nhất 2 ý");
        if (!Array.isArray(q.da) || q.da.length !== pa.length || q.da.some((x) => typeof x !== "boolean")) err("mỗi ý cần ghi rõ Đúng hoặc Sai");
        if (pa.length !== 4) warn("câu đúng – sai theo định dạng mới thường có 4 ý");
        break;
      case "short":
        if (!String(q.da || "").trim()) err("chưa có đáp án");
        else if (String(q.da).length > 60) warn("đáp án trả lời ngắn khá dài");
        break;
      case "fill": {
        const n = blanksOf(q.de);
        const da = Array.isArray(q.da) ? q.da : String(q.da || "").split(";").filter((x) => x.trim());
        if (!n) err("chưa đánh dấu chỗ trống (___)");
        if (da.length !== n) err(`có ${n} chỗ trống nhưng ${da.length} đáp án`);
        break;
      }
      case "match":
        if (pa.length < 3 || pa.some((p) => !Array.isArray(p) || !p[0] || !p[1])) err("cần ít nhất 3 cặp ghép đầy đủ");
        break;
      case "order":
        if (pa.length < 3 || pa.some((x) => !String(x).trim())) err("cần ít nhất 3 mục để sắp xếp");
        break;
      case "essay":
        if (!String(q.hdc || "").trim()) err("câu tự luận cần hướng dẫn chấm");
        break;
    }
    if (!(Number(q.diem) > 0)) err("chưa có điểm");
    if (!(Number(q.tg) > 0)) warn("chưa có thời gian dự kiến");
    if (!q.cd) warn("chưa gắn chủ đề");
    if (!q.yc) warn("chưa gắn yêu cầu cần đạt");
    if (!q.lg && q.dang !== "essay") warn("chưa có lời giải / giải thích");
    if (!q.nguon || !q.nguon.ten) warn("chưa có thông tin nguồn");
    if (q.nguon && (q.nguon.loai === "han-che" || q.nguon.xm === "khong-dat")) err("nguồn hạn chế hoặc không đạt xác minh bản quyền");
    const txt = [q.de].concat(q.dang === "match" ? pa.flat() : pa).join(" ");
    if (/\s{2,}\S/.test(String(q.de || "").replace(/\n/g, " "))) warn("có khoảng trắng thừa");
    const op = (txt.match(/\(/g) || []).length, cp = (txt.match(/\)/g) || []).length;
    if (op !== cp) warn("ngoặc đơn chưa cân");
    return out;
  };

  /* ---------------- Tìm kiếm, lọc ---------------- */
  NH.fold = (s) => u.fold(String(s || "")).toLowerCase();
  NH.textOf = (q) => [q.de, ...(q.pa || []).flat(), Array.isArray(q.da) ? q.da.join(" ") : q.da, q.lg, q.yc].filter((x) => typeof x === "string").join(" ");
  NH.filter = (qs, f = {}) => {
    const words = NH.fold(f.text || "")
      .split(/\s+/)
      .filter(Boolean);
    let out = qs.filter((q) => {
      if (f.cd && f.cd.length && !f.cd.includes(q.cd)) return false;
      if (f.bai && f.bai.length && !f.bai.includes(q.bai)) return false;
      if (f.md && f.md.length && !f.md.includes(q.md)) return false;
      if (f.dang && f.dang.length && !f.dang.includes(q.dang)) return false;
      if (f.dk && f.dk.length && !f.dk.includes(Number(q.dk))) return false;
      if (f.st && f.st.length && !f.st.includes(q._st)) return false;
      if (f.nguon && f.nguon.length && !f.nguon.includes((q.nguon || {}).loai)) return false;
      if (f.scope && f.scope.length && !f.scope.some((s) => (s === "to" ? String(q._scope).startsWith("to:") : q._scope === s))) return false;
      if (f.bs && f.bs !== "all" && q.bs && q.bs !== f.bs && q.bs !== "chung") return false;
      if (f.hk && f.hk !== "0" && f.hkOf && f.hkOf(q) && String(f.hkOf(q)) !== String(f.hk)) return false;
      if (f.tl && !q.tl) return false;
      if (!f.showOff && (q._st === "tuchoi" || q._st === "ngung") && !(f.st && f.st.length)) return false;
      if (words.length) {
        const t = q._fold || (q._fold = NH.fold(NH.textOf(q)));
        if (!words.every((w) => t.includes(w))) return false;
      }
      return true;
    });
    const sort = f.sort || "cd";
    const cdIdx = f.cdOrder || {};
    const cmp = {
      cd: (a, b) => (cdIdx[a.cd] ?? 999) - (cdIdx[b.cd] ?? 999) || "NB TH VD VDC".indexOf(a.md) - "NB TH VD VDC".indexOf(b.md),
      new: (a, b) => (b.at || 0) - (a.at || 0),
      dkUp: (a, b) => a.dk - b.dk,
      dkDown: (a, b) => b.dk - a.dk,
      fit: (a, b) => score(b) - score(a)
    }[sort];
    function score(q) {
      if (!words.length) return 0;
      const t = NH.fold(q.de);
      return words.reduce((s, w) => s + (t.includes(w) ? 2 : 1), 0) + (q._st === "duyet" ? 1 : 0);
    }
    if (cmp) out = out.slice().sort(cmp);
    return out;
  };

  /* ---------------- Trùng lặp, tương tự ---------------- */
  const grams = (s) => {
    const t = " " + NH.fold(s).replace(/[^a-z0-9 ]+/g, " ").replace(/\s+/g, " ").trim() + " ";
    const g = new Set();
    for (let i = 0; i < t.length - 2; i++) g.add(t.slice(i, i + 3));
    return g;
  };
  NH.sim = (a, b) => {
    const A = a._g || (a._g = grams(NH.textOf(a))), B = b._g || (b._g = grams(NH.textOf(b)));
    let inter = 0;
    A.forEach((x) => B.has(x) && inter++);
    return inter / Math.max(1, A.size + B.size - inter);
  };
  // Tìm câu trùng (≥ 0,92) và tương tự (≥ 0,75) trong một tập.
  NH.dupes = (items, pool, { same = 0.92, near = 0.75 } = {}) =>
    items.map((q) => {
      let best = null;
      for (const p of pool) {
        if (p === q || (p.id && p.id === q.id)) continue;
        const s = NH.sim(q, p);
        if (!best || s > best.s) best = { s, p };
      }
      return best && best.s >= near ? { q, p: best.p, s: best.s, kind: best.s >= same ? "trùng" : "tương tự" } : null;
    });

  /* ---------------- Chính tả (âm tiết tiếng Việt có dấu không có trong từ điển) ---------------- */
  NH.dict = () =>
    cache.dict ||
    (cache.dict = fetch("data/vi/vilm.txt")
      .then((r) => r.text())
      .then((t) => {
        const set = new Set();
        for (const line of t.split("\n")) {
          if (line === "#bi") break;
          if (!line || line[0] === "#") continue;
          set.add(line.slice(0, line.indexOf("\t")));
        }
        return set;
      })
      .catch(() => null));
  const TONES = { "̀": 1, "́": 1, "̉": 1, "̃": 1, "̣": 1 };
  const canon = (w) => {
    let d = w.normalize("NFD");
    for (const [a, b] of [["o", "a"], ["o", "e"], ["u", "y"]])
      for (const t in TONES) if (d.endsWith(a + t + b) && !(a === "u" && d.length > 3 && d[d.length - 4] === "q")) d = d.slice(0, -3) + a + b + t;
    return d.normalize("NFC");
  };
  NH.spell = async (text) => {
    const set = await NH.dict();
    if (!set) return [];
    const bad = new Set();
    String(text || "")
      .split(/[^A-Za-zÀ-ỹĐđ]+/)
      .forEach((w) => {
        if (!w || !/[À-ỹĐđ]/.test(w) || w.length > 7) return;
        if (/[A-Z].*[A-Z]/.test(w)) return;
        const lw = w.toLowerCase();
        if (!set.has(lw) && !set.has(canon(lw))) bad.add(w);
      });
    return [...bad];
  };

  /* ---------------- Hiển thị ---------------- */
  // Định dạng gọn: **đậm**, ^{mũ}, _{chỉ số}, ___ chỗ trống, xuống dòng.
  NH.fmt = (s) =>
    u
      .esc(String(s == null ? "" : s))
      .replace(/\*\*(.+?)\*\*/g, "<b>$1</b>")
      .replace(/\^\{([^}]*)\}/g, "<sup>$1</sup>")
      .replace(/_\{([^}]*)\}/g, "<sub>$1</sub>")
      .replace(/_{3,}/g, '<span class="nh-blank">&nbsp;</span>')
      .replace(/\n/g, "<br>");
  NH.plain = (s) =>
    String(s == null ? "" : s)
      .replace(/\*\*(.+?)\*\*/g, "$1")
      .replace(/\^\{([^}]*)\}/g, "^$1")
      .replace(/_\{([^}]*)\}/g, "$1");
  const PALETTE = ["#3D6FD8", "#E9844A", "#2E9E6B", "#B4237A", "#7A55C9", "#0C9A9A"];
  // Biểu đồ cột / đường / tròn từ số liệu (vẽ SVG; xuất Word thì chuyển thành ảnh).
  NH.chartSvg = (c, { w = 560, h = 300 } = {}) => {
    const esc = u.esc;
    const labels = c.labels || [];
    const series = c.series || [];
    if (c.kind === "pie") {
      const vals = (series[0] || { values: [] }).values.map((v) => Math.max(0, v || 0));
      const tot = vals.reduce((a, b) => a + b, 0) || 1;
      let a0 = -Math.PI / 2;
      const cx = 150, cy = h / 2, r = Math.min(120, h / 2 - 20);
      const parts = vals.map((v, i) => {
        const a1 = a0 + (v / tot) * Math.PI * 2;
        const large = a1 - a0 > Math.PI ? 1 : 0;
        const p = `<path d="M${cx},${cy} L${cx + r * Math.cos(a0)},${cy + r * Math.sin(a0)} A${r},${r} 0 ${large} 1 ${cx + r * Math.cos(a1)},${cy + r * Math.sin(a1)} Z" fill="${PALETTE[i % 6]}" stroke="#fff" stroke-width="1.5"/>`;
        const mid = (a0 + a1) / 2;
        const lab = v / tot > 0.04 ? `<text x="${cx + r * 0.62 * Math.cos(mid)}" y="${cy + r * 0.62 * Math.sin(mid) + 4}" text-anchor="middle" font-size="12" fill="#fff" font-weight="700">${Math.round((v / tot) * 1000) / 10}%</text>` : "";
        a0 = a1;
        return p + lab;
      });
      const leg = labels.map((l, i) => `<rect x="${300}" y="${30 + i * 22}" width="14" height="14" fill="${PALETTE[i % 6]}"/><text x="${320}" y="${42 + i * 22}" font-size="13">${esc(l)}</text>`);
      return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" font-family="Arial, sans-serif">${parts.join("")}${leg.join("")}</svg>`;
    }
    const all = series.flatMap((s) => s.values).filter((v) => typeof v === "number");
    const max = Math.max(1, ...all);
    const step = Math.pow(10, Math.floor(Math.log10(max)));
    const top = Math.ceil(max / step) * step;
    const L = 56, R = 16, Tp = 28, B = 46;
    const pw = w - L - R, ph = h - Tp - B;
    const x = (i) => L + (pw / labels.length) * (i + 0.5);
    const y = (v) => Tp + ph - (v / top) * ph;
    let g = "";
    for (let k = 0; k <= 4; k++) {
      const v = (top / 4) * k;
      g += `<line x1="${L}" x2="${w - R}" y1="${y(v)}" y2="${y(v)}" stroke="#E3E8EF"/><text x="${L - 6}" y="${y(v) + 4}" font-size="11" text-anchor="end" fill="#555">${Math.round(v * 100) / 100}</text>`;
    }
    const bars = series.filter((s, i) => c.kind === "bar" || (c.kind === "combo" && i === 0));
    const lines = series.filter((s, i) => c.kind === "line" || (c.kind === "combo" && i > 0));
    const bw = (pw / labels.length) * 0.7 / Math.max(1, bars.length);
    bars.forEach((s, si) =>
      s.values.forEach((v, i) => {
        if (typeof v !== "number") return;
        const bx = x(i) - (bw * bars.length) / 2 + si * bw;
        g += `<rect x="${bx}" y="${y(v)}" width="${bw - 2}" height="${Tp + ph - y(v)}" fill="${PALETTE[si % 6]}"/><text x="${bx + bw / 2 - 1}" y="${y(v) - 4}" font-size="10.5" text-anchor="middle">${v}</text>`;
      })
    );
    lines.forEach((s, si) => {
      const col = PALETTE[(si + bars.length) % 6];
      const pts = s.values.map((v, i) => (typeof v === "number" ? `${x(i)},${y(v)}` : null)).filter(Boolean);
      g += `<polyline points="${pts.join(" ")}" fill="none" stroke="${col}" stroke-width="2.5"/>`;
      s.values.forEach((v, i) => typeof v === "number" && (g += `<circle cx="${x(i)}" cy="${y(v)}" r="3.5" fill="${col}"/><text x="${x(i)}" y="${y(v) - 7}" font-size="10.5" text-anchor="middle">${v}</text>`));
    });
    labels.forEach((l, i) => (g += `<text x="${x(i)}" y="${h - B + 16}" font-size="11.5" text-anchor="middle">${esc(l)}</text>`));
    g += `<line x1="${L}" x2="${w - R}" y1="${Tp + ph}" y2="${Tp + ph}" stroke="#555"/>`;
    const units = [...new Set(series.map((s) => s.unit).filter(Boolean))];
    if (units.length) g += `<text x="${L}" y="${16}" font-size="11.5" fill="#333">(${esc(units.join("; "))})</text>`;
    if (c.axis) g += `<text x="${w - R}" y="${h - 8}" font-size="11.5" text-anchor="end" fill="#333">${esc(c.axis)}</text>`;
    const leg = series.map((s, i) => `<rect x="${L + 120 * i + 120}" y="${4}" width="12" height="12" fill="${PALETTE[(c.kind === "combo" && i > 0 ? i : i) % 6]}"/><text x="${L + 120 * i + 136}" y="${14}" font-size="11.5">${esc(s.name)}</text>`);
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" font-family="Arial, sans-serif">${g}${series.length > 1 || c.kind !== "bar" ? leg.join("") : ""}</svg>`;
  };
  NH.tableHtml = (rows) => `<table class="nh-tbl">${rows.map((r, i) => `<tr>${r.map((c) => (i === 0 ? `<th>${NH.fmt(c)}</th>` : `<td>${NH.fmt(c)}</td>`)).join("")}</tr>`).join("")}</table>`;
  NH.tlHtml = (t) =>
    !t
      ? ""
      : `<div class="nh-tl"><div class="nh-tlh">${u.esc(NH.name("tuLieu", t.loai))}: <b>${NH.fmt(t.ten)}</b></div>${(t.nd || [])
          .map((b) => (b.t === "table" ? NH.tableHtml(b.rows) : b.t === "chart" ? `<div class="nh-chart">${NH.chartSvg(b)}</div>` : b.t === "img" ? `<img src="${u.esc(b.src)}" alt="${u.esc(b.cap || "")}" style="max-width:100%">` : `<p>${NH.fmt(b.text)}</p>`))
          .join("")}${t.nguon ? `<div class="tiny muted">Nguồn: ${u.esc(t.nguon)}</div>` : ""}</div>`;
  const L = (i) => "ABCDEFGH"[i];
  // Thứ tự hiển thị của ghép đôi, sắp xếp (xáo theo mã câu để ổn định).
  NH.permOf = (q, n) => {
    const idx = [...Array(n).keys()];
    const s = u.shuffle(idx, u.hash(q.id || q.de || ""));
    if (n > 1 && s.every((v, i) => v === i)) s.push(s.shift());
    return s;
  };
  NH.qHtml = (q, opt = {}) => {
    const { ans = false, sol = false, meta = false, num = null, sh = null, tl = null } = opt;
    const pa = q.pa || [];
    let body = "";
    if (q.dang === "mcq" || q.dang === "multi") {
      const da = q.dang === "mcq" ? [q.da] : q.da || [];
      body = `<ol class="nh-opts ${pa.every((x) => NH.plain(x).length < 28) ? "short" : ""}">${pa.map((p, i) => `<li class="${ans && da.includes(L(i)) ? "ok" : ""}"><b>${L(i)}.</b> ${NH.fmt(p)}</li>`).join("")}</ol>`;
    } else if (q.dang === "tf") {
      body = `<table class="nh-tf">${pa.map((p, i) => `<tr><td><b>${"abcdefgh"[i]})</b> ${NH.fmt(p)}</td>${ans ? `<td class="${q.da[i] ? "ok" : "no"}">${q.da[i] ? "Đúng" : "Sai"}</td>` : '<td class="tf-box">Đ □ &nbsp; S □</td>'}</tr>`).join("")}</table>`;
    } else if (q.dang === "match") {
      const perm = NH.permOf(q, pa.length);
      body = `<div class="nh-match"><ol>${pa.map((p, i) => `<li>${NH.fmt(p[0])}</li>`).join("")}</ol><ol type="a">${perm.map((k) => `<li>${NH.fmt(pa[k][1])}</li>`).join("")}</ol></div>${ans ? `<div class="nh-ans">Đáp án: ${pa.map((p, i) => `${i + 1}–${"abcdefgh"[perm.indexOf(i)]}`).join(", ")}</div>` : ""}`;
    } else if (q.dang === "order") {
      const perm = NH.permOf(q, pa.length);
      body = `<ul class="nh-order">${perm.map((k, j) => `<li><b>${j + 1}.</b> ${NH.fmt(pa[k])}</li>`).join("")}</ul>${ans ? `<div class="nh-ans">Thứ tự đúng: ${pa.map((p, i) => perm.indexOf(i) + 1).join(" → ")}</div>` : ""}`;
    } else if (q.dang === "short" || q.dang === "fill") {
      if (ans) body = `<div class="nh-ans">Đáp án: ${NH.fmt(Array.isArray(q.da) ? q.da.join("; ") : q.da)}</div>`;
    } else if (q.dang === "essay" && q.da && ans) body = `<div class="nh-ans">Đáp án: ${NH.fmt(q.da)}</div>`;
    const t = tl || (q.tl && sh && sh.tl && sh.tl[q.tl]);
    const media = (q.media || []).map((m) => (m.type === "chart" ? `<div class="nh-chart">${NH.chartSvg(m)}</div>` : m.type === "table" ? NH.tableHtml(m.rows || []) : m.src ? `<figure class="nh-fig"><img src="${u.esc(m.src)}" alt="${u.esc(m.cap || "")}">${m.cap ? `<figcaption>${u.esc(m.cap)}</figcaption>` : ""}</figure>` : "")).join("");
    const metaHtml = meta
      ? `<div class="nh-meta">${[NH.name("dang", q.dang), NH.mdName(q.md), `Độ khó ${q.dk}/5`, `${q.diem} điểm`, q.tg ? `${Math.round(q.tg / 6) / 10} phút` : ""].filter(Boolean).map((x) => `<span>${u.esc(x)}</span>`).join("")}</div>`
      : "";
    const solHtml = sol && (q.lg || q.hdc) ? `<div class="nh-sol">${q.lg ? `<div><b>Lời giải:</b> ${NH.fmt(q.lg)}</div>` : ""}${q.hdc ? `<div><b>Hướng dẫn chấm:</b><br>${NH.fmt(q.hdc)}</div>` : ""}</div>` : "";
    return `<div class="nh-q">${t ? NH.tlHtml(t) : ""}<div class="nh-stem">${num != null ? `<b class="nh-num">Câu ${num}${q.dang === "essay" ? ` (${q.diem} điểm)` : ""}.</b> ` : ""}${NH.fmt(q.de)}</div>${media}${body}${metaHtml}${solHtml}</div>`;
  };
  NH.stBadge = (s) => {
    const x = T().by.status[s] || { name: s, tone: "muted" };
    return `<span class="nh-st ${x.tone}" title="${u.esc(x.note || "")}">${u.esc(x.name)}</span>`;
  };
  NH.srcBadge = (n) => {
    if (!n) return "";
    const ai = n.loai === "ai";
    return `<span class="nh-src ${ai ? "ai" : ""}" title="${u.esc([n.ten, n.tacGia, n.luc, NH.name("phep", n.phep)].filter(Boolean).join(" · "))}">${ai ? "AI tạo" : u.esc(NH.name("nguon", n.loai))}</span>`;
  };

  /* ---------------- Tài liệu (ma trận, đề, phiếu, học liệu, nguồn) theo kho ---------------- */
  // Firebase bỏ mọi mảng, đối tượng rỗng khi lưu (phần chưa có câu, ô ma trận trống…): đọc lên phải dựng lại,
  // không thì một đề hay một phiếu còn trống làm hỏng cả trang.
  const mang = (x) => u.vals(x).filter((v) => v != null);
  const duMt = (m) => Object.assign(m, { parts: mang(m.parts), rows: mang(m.rows).map((r) => Object.assign(r, { cells: r.cells || {} })) });
  const duWs = (w) => Object.assign(w, { sections: mang(w.sections).map((x) => (x.t === "cau-hoi" ? Object.assign(x, { items: mang(x.items) }) : x)) });
  const DU = {
    mt: duMt,
    de: (d) => {
      d.versions = mang(d.versions).map((v) => Object.assign(v, { parts: mang(v.parts).map((p) => Object.assign(p, { items: mang(p.items) })) }));
      if (d.mt) duMt(d.mt);
      return Object.assign(d, { qs: d.qs || {}, tls: d.tls || {}, picks: d.picks || {} });
    },
    ws: (d) => {
      if (d.ws) duWs(d.ws);
      Object.values(d.vers || {}).forEach(duWs);
      return d;
    }
  };
  NH.listDocs = async (kind, { scopes } = {}) => {
    const scs = scopes || NH.readScopes();
    const res = await Promise.all(scs.map((sc) => S().get(NH.base(kind, sc)).catch(() => null)));
    const out = [];
    res.forEach((obj, i) => Object.values(obj || {}).forEach((d) => d && d.id && out.push(Object.assign(DU[kind] ? DU[kind](d) : d, { _scope: scs[i] }))));
    return out.sort((a, b) => (b.up || b.at || 0) - (a.up || a.at || 0));
  };
  NH.saveDoc = async (kind, doc, scope) => {
    if (!NH.can("write-scope", scope)) throw new Error("Thầy cô chưa có quyền ghi vào " + NH.scopeName(scope) + ".");
    const me = NH.ME;
    const o = CLEAN(doc);
    const moved = doc._scope && doc._scope !== scope;
    if (!o.id || moved) {
      o.id = `${kind}_${u.uid(10).toLowerCase().replace(/[^a-z0-9]/g, "x")}`;
      o.by = me.uid;
      o.byName = me.name;
      o.at = Date.now();
    }
    o.up = Date.now();
    if (o.lop != null && !NH.okGrade(o.lop)) throw new Error("Chỉ nhận lớp 6–12.");
    await S().set(`${NH.base(kind, scope)}/${o.id}`, o);
    NH.log(`${kind}.save`, o.id, `${NH.scopeName(scope)} · ${o.ten || ""}`);
    return Object.assign(o, { _scope: scope });
  };
  NH.removeDoc = async (kind, doc) => {
    await S().remove(`${NH.base(kind, doc._scope)}/${doc.id}`);
    NH.log(`${kind}.delete`, doc.id, `${NH.scopeName(doc._scope)} · ${doc.ten || ""}`);
  };

  /* ---------------- Bộ sưu tập cá nhân ---------------- */
  NH.cols = () => S().get(`mine/${NH.ME.uid}/nh/col`).then((v) => Object.values(v || {}).sort((a, b) => (b.up || 0) - (a.up || 0))).catch(() => []);
  NH.addToCol = async (colId, name, items) => {
    const uid = NH.ME.uid;
    const id = colId || "col_" + u.uid(8).toLowerCase();
    const base = `mine/${uid}/nh/col/${id}`;
    const cur = (await S().get(base).catch(() => null)) || { id, ten: name || "Bộ sưu tập", at: Date.now(), q: {}, hl: {} };
    items.forEach((it) => {
      if (it.kind === "hl") (cur.hl = cur.hl || {})[it.id] = { at: Date.now() };
      else (cur.q = cur.q || {})[it.id] = { sh: it.sh, sc: it.sc || "chung", at: Date.now() };
    });
    cur.up = Date.now();
    if (name) cur.ten = name;
    await S().set(base, cur);
    return cur;
  };
  NH.removeCol = (id) => S().remove(`mine/${NH.ME.uid}/nh/col/${id}`);

  /* ---------------- Chuyển dữ liệu giữa các trang ---------------- */
  NH.handoff = (purpose, data) => {
    try {
      localStorage.setItem("l360:nh:handoff", JSON.stringify({ purpose, data, at: Date.now() }));
    } catch (e) {
      u.toast("Không chuyển được dữ liệu sang trang khác (bộ nhớ trình duyệt đầy).", "bad");
    }
  };
  NH.takeHandoff = (purpose) => {
    try {
      const v = JSON.parse(localStorage.getItem("l360:nh:handoff") || "null");
      if (!v || v.purpose !== purpose || Date.now() - v.at > 3600e3) return null;
      localStorage.removeItem("l360:nh:handoff");
      return v.data;
    } catch (e) {
      return null;
    }
  };
  // Lấy câu hỏi theo danh sách {id, sh} (mọi kho).
  NH.resolve = async (refs) => {
    const shards = [...new Set(refs.map((r) => r.sh))];
    const map = {};
    for (const k of shards) {
      const p = NH.parseShard(k);
      if (!p) continue;
      const sh = await NH.loadShard(p.mon, p.lop);
      sh.q.forEach((q) => (map[q.id] = { q, sh }));
    }
    return refs.map((r) => map[r.id]).filter(Boolean);
  };

  /* ---------------- Phạm vi lớp 6–12 cho dữ liệu nhập ---------------- */
  NH.guessGrade = (s) => {
    const m = /(?:lớp|lop|khối|khoi)\s*(\d{1,2})/i.exec(String(s || ""));
    const n = m ? Number(m[1]) : NaN;
    return NH.okGrade(n) ? n : null;
  };
  NH.guessSubject = (s) => {
    const f = NH.fold(s);
    const map = [
      ["gdktpl", /kinh te va phap luat|ktpl|gdktpl/],
      ["gdqp", /quoc phong|gdqp/],
      ["gdcd", /cong dan|gdcd/],
      ["hdtn", /trai nghiem|huong nghiep|hdtn/],
      ["gddp", /dia phuong|gddp/],
      ["khtn", /khoa hoc tu nhien|khtn/],
      ["ngu-van", /ngu van|van hoc/],
      ["lich-su", /lich su/],
      ["dia-li", /dia li|dia ly/],
      ["toan", /\btoan\b/],
      ["tieng-anh", /tieng anh|english/],
      ["vat-li", /vat li|vat ly/],
      ["hoa-hoc", /hoa hoc/],
      ["sinh-hoc", /sinh hoc/],
      ["tin-hoc", /tin hoc/],
      ["cong-nghe", /cong nghe/],
      ["am-nhac", /am nhac/],
      ["mi-thuat", /mi thuat|my thuat/],
      ["gdtc", /the chat|gdtc/]
    ];
    const hit = map.find(([, re]) => re.test(f));
    return hit ? hit[0] : null;
  };

  L360.NH = NH;
})();
