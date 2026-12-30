/* Phòng học: tạo phòng, điều khiển tiến trình (giáo viên), tham gia và nộp bài (học sinh),
   thống kê – minh chứng – tổng kết phiên dạy cho bảng dữ liệu INSIGHT. */
(function () {
  const L360 = window.L360;
  const u = L360.u;
  const S = () => L360.store;
  const Pack = L360.Pack;
  const R = (room, sub) => `rooms/${room}` + (sub ? "/" + sub : "");

  const AN_HAN = 12000; // khoá rồi vẫn nhận bài đang gửi dở thêm 12 giây (khớp luật Firebase)
  const DOI_CONG_BO = 3600; // công bố ngay sau khi khoá: chờ các máy gửi nốt bài đang làm
  const MA = /^S\d{2,3}$/;
  const NHOM = /^g[1-9]$/;

  /* Mọi thứ máy học sinh gửi lên đều đi qua đây trước khi dùng: chỉ giữ mã học sinh đúng mẫu, chữ cắt ngắn, số là số.
     (Khi hiện ra trang vẫn thoát kí tự lần nữa bằng u.esc.) */
  const chu = (x, n) => (typeof x === "string" ? x : typeof x === "number" ? String(x) : "").slice(0, n);
  const so = (x, a = -1e9, b = 1e9) => {
    const v = typeof x === "number" ? x : typeof x === "string" && /^-?\d+([.]\d+)?$/.test(x.trim()) ? Number(x) : NaN;
    return isFinite(v) ? Math.max(a, Math.min(b, v)) : null;
  };
  const mang = (x, n) => {
    if (Array.isArray(x)) return n ? Array.from({ length: n }, (_, i) => (x[i] === undefined ? null : x[i])) : x;
    if (!x || typeof x !== "object") return [];
    const k = Object.keys(x).filter((y) => /^\d{1,2}$/.test(y)).map(Number);
    return Array.from({ length: n || Math.max(0, ...k.map((y) => y + 1)) }, (_, i) => (x[i] === undefined ? null : x[i]));
  };
  const TEN_SO = { level: [1, 3], o: [0, 99], choice: [0, 99], item: [0, 99], amount: [0, 1e6], x: [-1e6, 1e6], y: [-1e6, 1e6], s: [0, 99] };
  function giaTri(v, sau = 0, ten = "") {
    if (v == null || typeof v === "boolean") return v;
    if (typeof v === "number") return isFinite(v) ? v : null;
    if (typeof v === "string") return TEN_SO[ten] ? so(v, ...TEN_SO[ten]) : v.slice(0, 4000);
    if (sau > 3) return null;
    if (Array.isArray(v)) return v.slice(0, 100).map((x) => giaTri(x, sau + 1));
    const o = {};
    Object.keys(v).slice(0, 60).forEach((k) => {
      if (!/^[A-Za-z0-9_-]{1,12}$/.test(k)) return;
      const x = giaTri(v[k], sau + 1, k);
      if (TEN_SO[k] && typeof x !== "number" && !(x && typeof x === "object")) return; // số, hoặc bảng nhiều số (số đo, mức từng tiêu chí)
      if (x !== null) o[k] = x;
    });
    return o;
  }
  const locMa = (o, fn) => {
    const r = {};
    if (o && typeof o === "object") Object.keys(o).forEach((c) => MA.test(c) && (r[c] = fn(o[c])));
    return r;
  };
  // Bộ nhớ: bài nộp không đổi thì không lọc lại (28 em × nhiều câu, cập nhật liên tục)
  function sach(d, cu) {
    if (!d || typeof d !== "object") return {};
    const o = Object.assign({}, d);
    if (d.roster) o.roster = locMa(d.roster, (r) => Object.assign({ name: chu(r && r.name, 40), group: NHOM.test((r && r.group) || "") ? r.group : "" }, r && r.uid ? { uid: chu(r.uid, 128) } : {}, r && r.t ? { t: so(r.t) } : {}));
    if (d.presence) o.presence = locMa(d.presence, (p) => ({ on: !!(p && p.on), h: so(p && p.h) || 0, t: so(p && p.t, 0, 1e15) || 0 }));
    if (d.focus) o.focus = locMa(d.focus, (p) => ({ away: !!(p && p.away), out: so(p && p.out, 0, 999) || 0, t: so(p && p.t, 0, 1e15) || 0 }));
    if (d.fb)
      o.fb = locMa(d.fb, (p) => {
        const r = { vui: so(p && p.vui, 1, 4), hieu: so(p && p.hieu, 1, 3), trang: {} };
        if (p && p.trang && typeof p.trang === "object") Object.keys(p.trang).forEach((k) => /^[A-Za-z0-9_-]{1,60}$/.test(k) && (r.trang[k] = { s: so((p.trang[k] || {}).s, 1, 3) }));
        return r;
      });
    const nop = (x, by) => {
      if (!x || typeof x !== "object") return null;
      const v = giaTri(x.v);
      return v == null ? null : Object.assign({ v, t: so(x.t, 0, 1e15) || 0 }, by ? { by: MA.test(x.by || "") ? x.by : "" } : {}, x.n ? { n: true } : {});
    };
    const cuS = (cu && cu.__s) || {};
    const s1 = {};
    if (d.subs) {
      o.subs = {};
      Object.keys(d.subs).forEach((k) => {
        const g = d.subs[k];
        if (!g || typeof g !== "object") return;
        const sig = Object.keys(g).map((c) => c + ((g[c] || {}).t || 0)).join();
        if (cuS[k] && cuS[k].sig === sig) return (o.subs[k] = cuS[k].v), (s1[k] = cuS[k]);
        const r = {};
        Object.keys(g).forEach((c) => {
          const x = MA.test(c) ? nop(g[c]) : null;
          if (x) r[c] = x;
        });
        o.subs[k] = r;
        s1[k] = { sig, v: r };
      });
    }
    if (d.gsubs) {
      o.gsubs = {};
      Object.keys(d.gsubs).forEach((k) => {
        const r = {};
        Object.keys(d.gsubs[k] || {}).forEach((g) => {
          const x = NHOM.test(g) ? nop(d.gsubs[k][g], true) : null;
          if (x) r[g] = x;
        });
        o.gsubs[k] = r;
      });
    }
    if (d.gwork) {
      o.gwork = {};
      Object.keys(d.gwork).forEach((k) => {
        o.gwork[k] = {};
        Object.keys(d.gwork[k] || {}).forEach((g) => NHOM.test(g) && (o.gwork[k][g] = nhomSach(d.gwork[k][g])));
      });
    }
    Object.defineProperty(o, "__s", { value: s1, enumerable: false });
    return o;
  }
  function nhomSach(x) {
    x = x && typeof x === "object" ? x : {};
    const o = { sec: MA.test(x.sec || "") ? x.sec : "", roles: locMa(x.roles, (v) => so(v, 0, 30)), yk: locMa(x.yk, (v) => so(v, 0, 99)), draft: {}, contrib: {} };
    u.entries(x.draft).forEach(([f, v]) => /^[A-Za-z0-9]{1,12}$/.test(f) && (o.draft[f] = chu(v, 4000)));
    u.entries(x.contrib).slice(0, 200).forEach(([id, c]) => c && MA.test(c.code || "") && /^[\w-]{1,40}$/.test(id) && (o.contrib[id] = { code: c.code, field: /^[A-Za-z0-9]{1,12}$/.test(c.field || "") ? c.field : "", text: chu(c.text, 600), t: so(c.t) || 0 }));
    if (x.nop) o.nop = so(x.nop);
    return o;
  }

  /* Phần của riêng giáo viên không bao giờ xuống máy học sinh: dấu "[GV …]" trong chữ, lời giảng, danh sách cần kiểm tra, đáp án. */
  const DAU_GV = /\s*\[\s*GV\b[^\]]*\]\s*/g;
  const boGV = (x) => {
    if (typeof x === "string") return x.indexOf("[") >= 0 ? x.replace(DAU_GV, " ").replace(/ {2,}/g, " ").trim() : x;
    if (Array.isArray(x)) return x.map(boGV);
    if (x && typeof x === "object") {
      const o = {};
      Object.keys(x).forEach((k) => (o[k] = boGV(x[k])));
      return o;
    }
    return x;
  };
  // Các chỗ thầy cô cần kiểm tra trước khi chiếu
  function canKiem(pack) {
    const out = [];
    u.vals(pack.canKiemTra).forEach((x) => out.push(typeof x === "string" ? x : [x && x.o, x && x.nd].filter(Boolean).join(": ")));
    (pack.steps || []).forEach((st, i) => {
      const s = JSON.stringify(st);
      const them = (t) => out.push(`Bước ${i + 1} (${st.title}): ${t}`);
      (s.match(/\[\s*GV\b[^\]]{0,120}\]/g) || []).forEach((t) => them(t.replace(/\\n/g, " ").replace(/^\[\s*|\s*\]$/g, "")));
      u.vals(st.canKiemTra).forEach((t) => them(typeof t === "string" ? t : (t && t.nd) || ""));
      (st.pages || []).forEach((p, j) => u.vals(p.canKiemTra).forEach((t) => them(`trang ${j + 1}, ${typeof t === "string" ? t : (t && t.nd) || ""}`)));
    });
    return [...new Set(out.filter(Boolean))];
  }
  const khongDiem = (p) => !!(p && (p.khongDiem || p.subjectId === "hdtn"));
  // Bộ nhận diện của bài: chọn một lần ở máy giáo viên, ghi vào phòng để màn chiếu và mọi máy học sinh dùng đúng bộ đó
  const ndCua = (p) => {
    try {
      const n = L360.NhanDien && L360.NhanDien.chon(p);
      return n ? { bo: n.bo, mau: n.mau, hat: n.hat } : null;
    } catch (e) {
      return null;
    }
  };

  const Room = {
    R,
    MA,
    AN_HAN,
    sach,
    nhomSach,
    giaTri,
    mang,
    so,
    boGV,
    canKiem,
    khongDiem,
    ndCua,
    laMa: (c) => MA.test(c || ""),
    async exists(room) {
      return !!(await S().get(R(room, "meta")));
    },
    async create({ pack, room, className, classSize, groupCount, teacher, lock, lop, live }) {
      const p = Pack.normalize(pack);
      // Lớp có danh sách (quản trị viên tải lên): sĩ số, mã S01… và tên hiển thị lấy từ danh sách.
      const ds = lop && lop.hs && lop.hs.length ? L360.Lop.roster(lop) : null;
      const groups = Pack.groups(p, groupCount);
      const siSo = ds ? ds.length : Math.max(1, Math.min(L360.cfg.maxClassSize || 45, Number(classSize) || L360.cfg.defaultClassSize || 30));
      const meta = {
        title: p.title,
        subject: p.subject || "",
        subjectId: p.subjectId || "",
        grade: p.grade || "",
        lessonRef: p.lessonRef || "",
        label: Pack.label(p),
        baiKey: (p.bai && p.bai.key) || "",
        className: ds ? lop.ten : className || "",
        classSize: siSo,
        maMax: "S" + u.pad(siSo),
        classId: ds ? `${lop.nam}/${lop.id}` : null,
        groups,
        teacherUid: teacher.uid,
        teacherName: teacher.name || teacher.email || "",
        packId: p.id,
        createdAt: S().TS,
        status: "open",
        mode: S().mode,
        lock: lock !== false,
        live: live ? true : null,
        khongDiem: khongDiem(p) || null,
        nd: ndCua(p),
        ppct: p.ppct ? { doc: p.ppct.doc, bai: p.ppct.bai, so: p.ppct.so } : null
      };
      await S().set(R(room, "meta"), meta);
      await S().set(`priv/${room}`, { pack: p });
      const pub = await tachAnh(room, boGV(Object.assign(Pack.publicMeta(p), { khongDiem: khongDiem(p) || null, nd: meta.nd })), {});
      await S().set(R(room, "pub/meta"), pub);
      await S().set(R(room, "state"), { step: -1, phase: "observe", q: 0, round: 1, screen: "content", v: 1 });
      if (ds) await S().update(R(room), Object.fromEntries(ds.map((x) => [`roster/${x.code}`, { name: x.name }])));
      // Sổ phòng của giáo viên (để dọn phòng cũ); không ghi được cũng không sao
      S().set(`mine/${teacher.uid}/phong/${room}`, { t: S().TS, ten: String(p.title).slice(0, 120), lop: meta.className }).catch(() => {});
      return { pack: p, meta };
    },
    async wipe(room, uid) {
      await S().remove(`priv/${room}`).catch(() => {});
      await S().remove(R(room));
      if (uid) await S().remove(`mine/${uid}/phong/${room}`).catch(() => {});
    },
    // Phòng của tôi trên máy chủ, cũ nhất trước: [{room, t, ten, lop}]
    async phongCu(uid, ngay) {
      const v = (await S().get(`mine/${uid}/phong`).catch(() => null)) || {};
      const moc = S().now() - (ngay || 0) * 864e5;
      return u.entries(v).filter(([, x]) => x && (Number(x.t) || 0) < moc).map(([room, x]) => ({ room, t: Number(x.t) || 0, ten: String(x.ten || ""), lop: String(x.lop || "") })).sort((a, b) => a.t - b.t);
    },
    // Dọn phòng: xoá tên học sinh, bài làm, trạng thái của phòng. Bản tổng kết tiết học (minh chứng) vẫn giữ.
    async donPhong(uid, ds) {
      let n = 0;
      for (const x of ds) {
        const m = await S().get(R(x.room, "meta")).catch(() => null);
        if (m && m.teacherUid !== uid) await S().remove(`mine/${uid}/phong/${x.room}`).catch(() => {});
        else {
          if (m) await Room.wipe(x.room, uid);
          else await S().remove(`mine/${uid}/phong/${x.room}`).catch(() => {});
          n++;
        }
      }
      return n;
    },
    codes(classSize) {
      const n = Number(classSize) || 30;
      return Array.from({ length: n }, (_, i) => "S" + u.pad(i + 1));
    },
    online(room, code) {
      const p = room && room.presence && room.presence[code];
      if (!p) return false;
      if (L360.isLocal) return Date.now() - (p.t || 0) < 20000;
      // Máy học sinh ở chế độ tiết kiệm kết nối báo nhịp mỗi 40 giây
      return !p.h || S().now() - (p.t || 0) < 100000;
    },
    joined(room) {
      return u.entries(room && room.roster).filter(([c, r]) => r && r.uid && MA.test(c));
    },
    // Điểm danh: vắng = chưa vào lớp lúc bắt đầu tiết và vẫn chưa vào; muộn = vào sau khi tiết đã bắt đầu.
    attendance(room) {
      const meta = (room && room.meta) || {};
      const ab = meta.absent || {};
      const roster = (room && room.roster) || {};
      const started = !!(room && room.state && room.state.startedAt);
      const absent = started ? Object.keys(ab).filter((c) => !(roster[c] && roster[c].uid)).sort() : [];
      const late = Object.keys(ab).filter((c) => roster[c] && roster[c].uid).sort();
      return { started, absent, late, isAbsent: (c) => absent.includes(c), isLate: (c) => late.includes(c) };
    },
    remaining(state) {
      if (!state || state.phase !== "open" || !state.dur || !state.openedAt) return null;
      return state.dur - (S().now() - state.openedAt) / 1000;
    },
    // Tín hiệu hiểu bài của trang đang chiếu: {1: [mã…], 2: [...], 3: [...]} (1 hiểu, 2 chưa rõ, 3 cần ví dụ)
    tinHieu(data, key) {
      const r = { 1: [], 2: [], 3: [] };
      u.entries(data && data.fb).forEach(([c, x]) => {
        const s = x && x.trang && x.trang[key] && x.trang[key].s;
        if (r[s]) r[s].push(c);
      });
      return r;
    },
    // Phút dự kiến cho từng trang của một bước bài giảng (giây)
    giayTrang(step, i) {
      const pg = (step.pages || [])[i] || {};
      const rieng = Number(pg.giay) || (Number(pg.phut) || 0) * 60;
      if (rieng) return rieng;
      const ps = step.pages || [];
      const tong = (Number(step.minutes) || 0) * 60;
      const nang = (p) => (L360.Nac && L360.Nac.laDau(p) ? 0.35 : 1 + Math.min(1.5, (L360.Nac ? L360.Nac.tong(p) : 0) * 0.15) + (L360.Viec && L360.Viec.cua(step, ps.indexOf(p)) ? 0.6 : 0));
      const da = ps.reduce((a, p) => a + (Number(p.giay) || (Number(p.phut) || 0) * 60), 0);
      const con = ps.filter((p) => !(Number(p.giay) || Number(p.phut)));
      const t = con.reduce((a, p) => a + nang(p), 0) || 1;
      return tong ? Math.max(15, Math.round((Math.max(0, tong - da) * nang(pg)) / t)) : 0;
    }
  };

  /* Ảnh tải từ máy (dạng data:) nằm riêng ở pub/anh, mỗi máy học sinh chỉ tải một lần dù trang được gửi lại nhiều nấc. */
  async function tachAnh(room, o, daCo) {
    const viec = [];
    const di = (x) => {
      if (typeof x === "string") {
        if (x.length < 1500 || !/^data:image\//.test(x)) return x;
        const h = "a" + u.hash(x).toString(36) + x.length.toString(36);
        if (!daCo[h]) (daCo[h] = 1), viec.push(S().set(R(room, "pub/anh/" + h), x));
        return "anh:" + h;
      }
      if (Array.isArray(x)) return x.map(di);
      if (x && typeof x === "object") {
        const r = {};
        Object.keys(x).forEach((k) => (r[k] = di(x[k])));
        return r;
      }
      return x;
    };
    const r = di(o);
    if (viec.length) await Promise.all(viec);
    return r;
  }
  const khoAnh = {};
  // Thay "anh:<mã>" bằng ảnh thật. lay(mã) → Promise<chuỗi>
  Room.ghepAnh = async (o, lay) => {
    const can = new Set();
    JSON.stringify(o == null ? null : o, (k, x) => (typeof x === "string" && /^anh:\w+$/.test(x) && can.add(x.slice(4)), x));
    for (const h of can) if (khoAnh[h] == null) khoAnh[h] = (await lay(h).catch(() => "")) || "";
    const di = (x) => (typeof x === "string" ? (/^anh:\w+$/.test(x) ? khoAnh[x.slice(4)] || "" : x) : Array.isArray(x) ? x.map(di) : x && typeof x === "object" ? Object.fromEntries(Object.entries(x).map(([k, v]) => [k, di(v)])) : x);
    return can.size ? di(o) : o;
  };

  /* ---------- Bộ điều khiển của giáo viên ---------- */
  class Host {
    // o.nghe === false: chỉ dùng để ra lệnh (màn chiếu bấm phím), dữ liệu do nơi gọi đặt vào this.data
    constructor(room, pack, onChange, o = {}) {
      this.room = room;
      this.pack = Pack.normalize(pack);
      this.data = {};
      this.onChange = onChange;
      this._anh = {};
      if (o.nghe === false) return;
      this.unsub = S().onSlow(R(room), (v) => {
        this.data = sach(v, this.data);
        this.onChange && this.onChange(this.data);
      }, 120);
      this.tickH = setInterval(() => this.tick(), 500);
    }
    destroy() {
      this.unsub && this.unsub();
      clearInterval(this.tickH);
    }
    get state() {
      return this.data.state || { step: -1, phase: "observe" };
    }
    get meta() {
      return this.data.meta || {};
    }
    get step() {
      return this.pack.steps[this.state.step] || null;
    }
    get type() {
      return this.step ? L360.types[this.step.type] : null;
    }
    get khongDiem() {
      return khongDiem(this.pack) || !!(this.step && this.step.khongDiem);
    }
    get hienDan() {
      return this.data.state && this.data.state.hienHet ? false : true;
    }
    key(st) {
      return this.step ? L360.subKey(this.step, st || this.state) : null;
    }
    subsFor(key) {
      return (this.data.subs && this.data.subs[key]) || {};
    }
    gsubsFor(key) {
      return (this.data.gsubs && this.data.gsubs[key]) || {};
    }
    /* Ghi trạng thái. k = khoá của câu đang mở (luật chỉ nhận bài của khoá này); câu vừa rời đi mà chưa công bố
       thì còn nhận bài đang làm dở thêm vài giây (kc, kcAt). them: các nhánh khác của phòng ghi cùng lúc. */
    async patchState(obj, them) {
      const cu = this.state;
      const moi = Object.assign({}, cu, obj);
      const p = Object.assign({ v: (cu.v || 0) + 1 }, obj);
      const step = this.pack.steps[moi.step];
      const k = step ? L360.subKey(step, moi) : null;
      if (k !== (cu.k || null)) {
        p.k = k;
        const con = cu.k && (cu.phase === "open" || cu.phase === "locked");
        p.kc = con ? cu.k : null;
        p.kcAt = con ? S().TS : null;
        p.tr = step && step.type === "auction" && step.truongNhom !== false ? true : null;
      }
      if (obj.phase && obj.phase !== "open" && cu.phase === "open") p.lockAt = S().TS;
      if (obj.step != null || obj.page != null) p.pageAt = S().TS;
      const w = {};
      Object.keys(p).forEach((x) => (w["state/" + x] = p[x]));
      if (them) Object.assign(w, them);
      // Cập nhật ngay bản trên máy này để hai lần bấm liền nhau không trùng số thứ tự
      const tam = Object.assign({}, cu);
      Object.keys(p).forEach((x) => (tam[x] = p[x] && typeof p[x] === "object" && p[x][".sv"] ? S().now() : p[x]));
      this.data = Object.assign(Object.defineProperty({}, "__s", { value: this.data.__s, enumerable: false }), this.data, { state: tam });
      await S().update(R(this.room), w);
    }
    // Báo cho máy học sinh lấy lại phần nội dung vừa đổi (máy học sinh chỉ hỏi định kì mỗi trạng thái)
    nhac() {
      return this.patchState({});
    }
    // Nội dung công khai của một câu/trang, đã bỏ phần của giáo viên, ảnh nặng để riêng
    async noiDung(step, st) {
      return tachAnh(this.room, boGV(Pack.publicItem(step, st)), this._anh);
    }
    async release(st) {
      const step = this.step;
      if (!step) return;
      await S().set(R(this.room, `pub/items/${L360.subKey(step, st)}`), await this.noiDung(step, st));
    }
    async goto(i, o = {}) {
      const n = this.pack.steps.length;
      i = Math.max(-1, Math.min(n, i));
      const step = this.pack.steps[i];
      const cuoi = step && step.pages ? step.pages.length - 1 : 0;
      const st = { step: i, phase: "observe", q: 0, round: 1, page: o.cuoi ? cuoi : 0, hien: 0, cuon: 0, kq: null, zoom: null, screen: "content", openedAt: null, dur: 0, vcmd: null, loc: null, stepAt: S().TS };
      if (o.cuoi && step && step.pages && L360.Nac) st.hien = L360.Nac.tong(step.pages[cuoi]);
      const first = i >= 0 && !this.state.startedAt;
      if (first) st.startedAt = S().TS;
      const them = {};
      // Bắt đầu tiết: học sinh chưa vào lớp được ghi là vắng (vào sau thì thành "muộn").
      if (first) {
        const roster = this.data.roster || {};
        const ab = Object.fromEntries(Room.codes(this.meta.classSize).filter((c) => !(roster[c] && roster[c].uid)).map((c) => [c, true]));
        them["meta/absent"] = Object.keys(ab).length ? ab : null;
      }
      // Hết tiết: công bố nhiệm vụ về nhà – chuẩn bị bài sau cho màn chiếu và học sinh.
      if (i >= n) them["pub/homework"] = boGV(Pack.homework(this.pack));
      if (step) {
        const t = L360.types[step.type] || {};
        if (t.moSan) Object.assign(st, t.moSan(step, st) || {});
        if (t.releaseOnEnter) them[`pub/items/${L360.subKey(step, st)}`] = await this.noiDung(step, st);
        if (t.noSubmit && step.ghiBai) them[`pub/notes/${step.id}`] = { t: step.title, x: boGV(step.ghiBai) };
        if (step.type === "auction" || step.type === "groupwork") Object.assign(them, this.truongMacDinh());
      }
      await this.patchState(st, them);
      if (step) {
        const t = L360.types[step.type] || {};
        if (t.onEnter) await t.onEnter(this, step);
      }
    }
    next() {
      return this.goto(this.state.step + 1);
    }
    prev(o) {
      return this.goto(this.state.step - 1, o);
    }
    defaultDur() {
      const s = this.step;
      if (!s) return 0;
      const t = this.type || {};
      if (t.timerFor) return t.timerFor(s, this.state) || 0;
      return Number(s.timer) || 0;
    }
    async open(dur) {
      const st = Object.assign({}, this.state);
      const step = this.step;
      if (!step) return;
      await this.patchState({ phase: "open", openedAt: S().TS, dur: dur == null ? this.defaultDur() : dur }, { [`pub/items/${L360.subKey(step, st)}`]: await this.noiDung(step, st) });
    }
    async lock() {
      await this.patchState({ phase: "locked" });
      const step = this.step;
      if (step && step.type === "groupwork") setTimeout(() => this.nopHoSoDo(step), 2500);
    }
    // Hết giờ mà thư kí chưa bấm Nộp: lấy bản hồ sơ đang soạn làm bài của nhóm, không để mất công cả nhóm
    async nopHoSoDo(step) {
      const gw = (this.data.gwork && this.data.gwork[step.id]) || {};
      const da = this.gsubsFor(step.id);
      const w = {};
      Object.keys(gw).forEach((g) => {
        const d = gw[g].draft || {};
        if (!da[g] && Object.values(d).some((x) => String(x).trim())) w[`gsubs/${step.id}/${g}`] = { v: { fields: d }, by: gw[g].sec || "S01", t: S().TS, n: true };
      });
      if (Object.keys(w).length) await S().update(R(this.room), w).then(() => this.nhac()).catch(() => {});
    }
    reopen() {
      return this.patchState({ phase: "open", openedAt: S().TS, dur: this.defaultDur() }, { [`pub/answers/${this.key()}`]: null });
    }
    // Chờ các máy gửi nốt bài đang làm dở rồi mới công bố đáp án
    get choNop() {
      const st = this.state;
      return st.phase === "locked" && st.lockAt ? Math.max(0, DOI_CONG_BO - (S().now() - st.lockAt)) : 0;
    }
    async reveal() {
      const step = this.step;
      if (!step || this._cong) return;
      this._cong = true;
      try {
        // Việc nhỏ của bài giảng không tính điểm: hiện ngay, luật vẫn nhận thêm vài giây cho em đang gõ dở
        const nhanh = step.type === "slide";
        if (this.state.phase === "open" && !nhanh) await this.lock();
        const k0 = this.key();
        const ms = nhanh ? 0 : this.choNop;
        if (ms > 50) {
          this.onChange && this.onChange(this.data);
          await new Promise((r) => setTimeout(r, ms));
          if (this.key() !== k0) return;
        }
        const ans = boGV(Pack.answerItem(step, this.state));
        const w = {};
        if (ans != null) w[`pub/answers/${k0}`] = await tachAnh(this.room, ans, this._anh);
        const note = (ans && ans.ghiBai) || (step.ghiBai && !step.questions && step.type !== "slide" ? boGV(step.ghiBai) : "");
        if (note) w[`pub/notes/${k0}`] = { t: step.title, x: note };
        // Với hoạt động hai vòng: công bố cho cả vòng 1.
        if (step.type === "poll2" && ans != null) w[`pub/answers/${L360.subKey(step, { round: 1 })}`] = ans;
        await this.patchState({ phase: "revealed", screen: "content", kq: step.type === "slide" ? true : null }, w);
      } finally {
        this._cong = false;
        this.onChange && this.onChange(this.data);
      }
    }
    async round2() {
      const st = Object.assign({}, this.state, { round: 2 });
      const t = this.type;
      await this.patchState({ round: 2, phase: "open", openedAt: S().TS, dur: t && t.timerFor ? t.timerFor(this.step, st) : 45 }, { [`pub/items/${L360.subKey(this.step, st)}`]: await this.noiDung(this.step, st) });
    }
    async setQ(q, autoOpen) {
      const st = Object.assign({}, this.state, { q });
      const patch = { q, phase: "observe", openedAt: null, dur: 0, screen: "content", loc: null };
      const them = {};
      if (autoOpen) {
        them[`pub/items/${L360.subKey(this.step, st)}`] = await this.noiDung(this.step, st);
        const t = this.type;
        Object.assign(patch, { phase: "open", openedAt: S().TS, dur: t && t.timerFor ? t.timerFor(this.step, st) : 0 });
      }
      await this.patchState(patch, them);
    }
    addTime(sec) {
      const st = this.state;
      if (st.phase !== "open") return;
      const rem = Room.remaining(st);
      if (rem == null) return this.patchState({ openedAt: S().TS, dur: sec });
      return this.patchState({ dur: (st.dur || 0) + sec });
    }
    setScreen(mode) {
      return this.patchState({ screen: mode });
    }
    /* ---------- Bài giảng nhiều trang, hiện dần từng ý ---------- */
    get trang() {
      const s = this.step;
      return s && s.pages ? s.pages[Math.min(s.pages.length - 1, this.state.page || 0)] || null : null;
    }
    async setPage(p, hien = 0) {
      const step = this.step;
      const n = step && step.pages ? step.pages.length : 1;
      p = Math.max(0, Math.min(n - 1, p));
      const st = Object.assign({}, this.state, { page: p, hien: hien === "het" ? L360.Nac.tong(step.pages[p]) : hien });
      const t = this.type || {};
      const patch = { page: p, hien: st.hien, cuon: 0, kq: null, zoom: null, screen: "content", phase: "observe", openedAt: null, dur: 0 };
      if (t.moSan) Object.assign(patch, t.moSan(step, st) || {});
      await this.patchState(patch, { [`pub/items/${L360.subKey(step, st)}`]: await this.noiDung(step, Object.assign({}, st, patch)) });
    }
    async setHien(n) {
      const step = this.step;
      const pg = this.trang;
      if (!pg) return;
      const tong = L360.Nac.tong(pg);
      n = Math.max(0, Math.min(tong, n));
      const st = Object.assign({}, this.state, { hien: n });
      const patch = { hien: n, kq: null };
      const them = {};
      // "Đoán rồi lật": lật ô đầu tiên là thôi nhận bài
      const v = L360.Viec && L360.Viec.cua(step, st.page || 0);
      if (v && v.kieu === "doan" && n > (this.state.hien || 0)) {
        if (st.phase === "open") Object.assign(patch, { phase: "locked" }), (st.phase = "locked");
        if (n >= tong) (patch.phase = st.phase = "revealed"), (them[`pub/answers/${this.key()}`] = boGV(Pack.answerItem(step, st)));
      }
      them[`pub/items/${L360.subKey(step, st)}`] = await this.noiDung(step, st);
      await this.patchState(patch, them);
    }
    /* Nút "Tiếp" (phím →, PageDown, bút trình chiếu): hiện kết quả việc nhỏ → hiện ý kế tiếp → sang trang → sang bước.
       Trả về mô tả việc sẽ làm khi chỉ hỏi (o.xem). */
    viecTiep() {
      const st = this.state;
      const step = this.step;
      if (!step) return null;
      if (step.type === "slide") {
        const pg = this.trang;
        const tong = L360.Nac ? L360.Nac.tong(pg) : 0;
        const v = L360.Viec && L360.Viec.cua(step, st.page || 0);
        const h = st.hien || 0;
        const n = Object.keys(this.subsFor(this.key())).length;
        const coKq = v && v.kieu !== "doan" && st.phase !== "revealed";
        if (coKq && v.kieu !== "dien" && h === 0 && n) return { chu: `Hiện kết quả của lớp (${n} em đã gửi)`, lam: () => this.reveal() };
        if (h < tong) return { chu: v && v.kieu === "doan" ? `Lật ô ${h + 1}/${tong}` : `Hiện tiếp ${h + 1}/${tong}`, lam: () => this.setHien(h + 1) };
        if (coKq && n) return { chu: `Hiện kết quả của lớp (${n} em đã gửi)`, lam: () => this.reveal() };
        if ((st.page || 0) < step.pages.length - 1) return { chu: `Trang ${(st.page || 0) + 2}/${step.pages.length}`, lam: () => this.setPage((st.page || 0) + 1) };
        return { chu: st.step < this.pack.steps.length - 1 ? "Bước tiếp theo" : "Tổng kết", lam: () => this.next() };
      }
      const t = this.type || {};
      const c = t.controls ? t.controls({ host: this, state: st, step, groups: this.meta.groups || [] }) : Room.nutChung(this);
      if (st.phase === "open") return { chu: "Khoá nộp bài", hoi: true, lam: () => this.lock() };
      const chinh = c.find((b) => /primary|ok/.test(b.cls || ""));
      if (chinh && !(st.phase === "revealed" && /xếp hạng/i.test(chinh.label))) return { chu: chinh.label.replace(/^[^\p{L}\d]+/u, ""), lam: chinh.fn };
      return { chu: "Bước tiếp theo", lam: () => this.next() };
    }
    async lui() {
      const st = this.state;
      const step = this.step;
      if (!step) return st.step > 0 ? this.prev() : null;
      if (step.type === "slide") {
        if ((st.hien || 0) > 0) return this.setHien(st.hien - 1);
        if ((st.page || 0) > 0) return this.setPage(st.page - 1, "het");
      }
      if (st.step > 0) return this.prev({ cuoi: true });
    }
    // Điều khiển video trên màn chiếu.
    videoCmd(c, t) {
      return this.patchState({ vcmd: { c, t: t == null ? null : Number(t), n: Date.now() } });
    }
    async askAt(i, t) {
      const st = Object.assign({}, this.state, { q: i });
      const dur = this.type && this.type.timerFor ? this.type.timerFor(this.step, st) : 25;
      await this.patchState({ q: i, phase: "open", openedAt: S().TS, dur, screen: "content", vcmd: { c: "pause", t: Number(t) || 0, n: Date.now() } }, { [`pub/items/${L360.subKey(this.step, st)}`]: await this.noiDung(this.step, st) });
    }
    async videoResume(nextQ) {
      const st = Object.assign({}, this.state, { q: nextQ });
      await this.patchState({ q: nextQ, phase: "observe", openedAt: null, dur: 0, vcmd: { c: "play", t: null, n: Date.now() } }, { [`pub/items/${L360.subKey(this.step, st)}`]: Object.assign(await this.noiDung(this.step, st), { text: "" }) });
    }
    // Gọi tên ngẫu nhiên (ưu tiên bạn chưa được gọi).
    async pick() {
      const roster = this.data.roster || {};
      const online = this.joinedCodes().filter((c) => Room.online(this.data, c));
      const pool = online.length ? online : this.joinedCodes();
      if (!pool.length) return null;
      this._picked = this._picked || [];
      let cand = pool.filter((c) => !this._picked.includes(c));
      if (!cand.length) {
        this._picked = [];
        cand = pool;
      }
      const code = cand[Math.floor(Math.random() * cand.length)];
      this._picked.push(code);
      const r = roster[code] || {};
      const g = (this.meta.groups || []).find((x) => x.id === r.group);
      await S().set(R(this.room, "pub/overlay"), { kind: "pick", code, name: r.name || "", group: g ? g.name : "", color: g ? g.color : "", pool: pool.slice(0, 40), n: Date.now() });
      return code;
    }
    // Chiếu nội dung ghi vở cỡ chữ lớn (toàn màn chiếu) để học sinh chép.
    showNote(title, text) {
      return S().set(R(this.room, "pub/overlay"), { kind: "note", title: title || "Ghi vào vở", text: boGV(String(text || "")), n: Date.now() });
    }
    closeOverlay() {
      return S().set(R(this.room, "pub/overlay"), null);
    }
    setSound(on) {
      return this.patchState({ sound: !!on });
    }
    async feature(key, code, text) {
      const cur = u.get(this.data, `pub/featured/${key}/${code}`);
      await this.patchState({}, { [`pub/featured/${key}/${code}`]: cur ? null : String(text || "").slice(0, 400) || "★" });
    }
    // nd: nội dung của lô vừa thắng, chỉ gửi xuống sau khi trao và máy nhóm thắng mới hiện
    award(stepId, g, lo, nd) {
      return this.patchState({}, Object.assign(lo == null ? { [`pub/awards/${stepId}`]: g } : { [`pub/awards/${stepId}__${lo}`]: g }, nd === undefined ? {} : { [`pub/answers/${stepId}`]: nd }));
    }
    // Trưởng nhóm: người duy nhất được đặt giá, mặc định là bạn vào lớp có số thứ tự nhỏ nhất của nhóm
    get truong() {
      return (this.data.pub && this.data.pub.truong) || {};
    }
    truongMacDinh() {
      const w = {};
      const co = Room.joined(this.data).sort((a, b) => a[0].localeCompare(b[0]));
      (this.meta.groups || []).forEach((g) => {
        const m = co.filter(([, r]) => r.group === g.id).map(([c]) => c);
        const cu = this.truong[g.id];
        if (m.length && (!cu || !m.includes(cu))) w[`pub/truong/${g.id}`] = m[0];
      });
      return w;
    }
    datTruong(g, code) {
      return this.patchState({}, { [`pub/truong/${g}`]: code });
    }
    releaseCode(code) {
      return this.patchState({ rv: (this.state.rv || 0) + 1 }, { [`roster/${code}/uid`]: null, [`presence/${code}`]: null });
    }
    moveGroup(code, g) {
      return this.patchState({ rv: (this.state.rv || 0) + 1 }, { [`roster/${code}/group`]: g });
    }
    setSecretary(stepId, g, code) {
      return this.patchState({}, { [`gwork/${stepId}/${g}/sec`]: code });
    }
    // Học sinh có mặt (đã vào lớp).
    joinedCodes() {
      return Room.joined(this.data).map(([c]) => c);
    }
    tick() {
      const st = this.state;
      if (st.phase !== "open" || !this.step) return;
      const rem = Room.remaining(st);
      if (rem != null && rem <= 0) {
        this.lock();
        return;
      }
      const t = this.type || {};
      if (t.autoLockWhenAll) {
        const subs = this.subsFor(this.key());
        const present = this.joinedCodes().filter((c) => Room.online(this.data, c));
        if (present.length && present.every((c) => subs[c])) this.lock();
      }
    }
    /* ---------- Thống kê và minh chứng ---------- */
    stats() {
      return Stats.forRoom(this.pack, this.data);
    }
    async end(feedback) {
      // Mỗi phòng một bản tổng kết: bấm hai lần hay lưu lại đều ghi đè đúng bản đó
      if (this._ket) return this._ket;
      this._ket = (async () => {
        const summary = Stats.summary(this.pack, this.data, this.room, feedback);
        await S().set(`sessions/${summary.sid}`, summary);
        await this.goto(this.pack.steps.length);
        await S().update(R(this.room), { "meta/status": "ended", "meta/sid": summary.sid });
        return summary;
      })();
      try {
        return await this._ket;
      } finally {
        this._ket = null;
      }
    }
  }
  Room.Host = Host;
  // Nút điều khiển chung cho hoạt động không tự khai nút
  Room.nutChung = (host) => {
    const st = host.state;
    const step = host.step;
    const T = host.type;
    if (!step || !T || T.noSubmit) return [];
    const c = [];
    const dur = host.defaultDur();
    if (st.phase === "observe") c.push({ label: `▶ Mở nhận bài${dur ? ` (${u.fmtSec(dur)})` : ""}`, cls: "primary", fn: () => host.open() });
    if (st.phase === "open") c.push({ label: "■ Khoá nộp bài", cls: "dark", fn: () => host.lock() }, { label: "+30 giây", fn: () => host.addTime(30) }, { label: "+1 phút", fn: () => host.addTime(60) });
    if (st.phase === "locked") {
      const ans = Pack.answerItem(step, st);
      const coNghia = T.luonCongBo || (ans && Object.values(ans).some((v) => v != null && v !== ""));
      if (coNghia || step.type === "auction") c.push({ label: "✓ Công bố", cls: "ok", fn: () => host.reveal() });
      c.push({ label: "↻ Mở lại", fn: () => host.reopen() });
    }
    return c;
  };

  /* ---------- Học sinh ---------- */
  const Student = {
    saved(room) {
      try {
        return JSON.parse(localStorage.getItem("l360:join:" + room) || "null");
      } catch (e) {
        return null;
      }
    },
    async join(room, code, name, group) {
      if (!MA.test(code)) throw new Error("Mã học sinh không đúng.");
      const user = await S().auth.signInStudent();
      const meta = await S().get(R(room, "meta"));
      if (!meta) throw new Error("Không tìm thấy phòng " + room + ". Em kiểm tra lại mã phòng trên màn chiếu.");
      if (meta.status === "ended") throw new Error("Tiết học trong phòng này đã kết thúc.");
      const cur = await S().get(R(room, `roster/${code}`));
      if (cur && cur.uid && cur.uid !== user.uid) {
        if (!L360.isLocal) throw new Error(`Mã ${code} đã có người dùng. Nếu đó là mã của em, nhờ thầy cô bấm "Giải phóng mã" rồi vào lại.`);
        const pres = await S().get(R(room, `presence/${code}`));
        if (pres && Date.now() - (pres.t || 0) < 20000) throw new Error(`Mã ${code} đang được dùng trên thiết bị khác. Em báo thầy cô nhé.`);
      }
      const grp = cur && cur.group && !group ? cur.group : group;
      // Lớp có danh sách: tên do hệ thống đặt sẵn, học sinh không tự đặt tên.
      if (meta.classId) name = (cur && cur.name) || "";
      const nguoi = { uid: user.uid, name: String(name || (cur && cur.name) || "").slice(0, 20), group: grp || "", t: S().TS };
      try {
        // Ghi danh và ánh xạ tài khoản → mã trong cùng một lần ghi (luật: mỗi máy chỉ giữ một mã)
        await S().update(R(room), { [`roster/${code}`]: nguoi, [`uids/${user.uid}`]: code });
      } catch (e) {
        // Máy chủ còn dùng luật bản cũ: ghi lần lượt
        try {
          await S().set(R(room, `roster/${code}`), nguoi);
          await S().set(R(room, `uids/${user.uid}`), code);
        } catch (e2) {
          throw new Error("Chưa vào được lớp. Nếu máy này đang giữ mã khác, em nhờ thầy cô giải phóng mã đó trước.");
        }
      }
      localStorage.setItem("l360:join:" + room, JSON.stringify({ code, name, group: grp }));
      return { meta, code, uid: user.uid };
    },
    submit(room, key, code, value, tuDong) {
      return S().set(R(room, `subs/${key}/${code}`), Object.assign({ v: value, t: S().TS }, tuDong ? { n: true } : {}));
    },
    gsubmit(room, key, g, code, value, tuDong) {
      return S().set(R(room, `gsubs/${key}/${g}`), Object.assign({ v: value, by: code, t: S().TS }, tuDong ? { n: true } : {}));
    },
    tinHieu(room, code, key, s) {
      return S().update(R(room, `fb/${code}`), { [`trang/${key}`]: s ? { s, t: S().TS } : null });
    }
  };
  Room.Student = Student;

  /* ---------- Thống kê ---------- */
  function hsFeedback(data) {
    const all = Object.values((data && data.fb) || {}).filter((x) => x && (x.vui || x.hieu));
    if (!all.length) return null;
    const vui = [0, 0, 0, 0];
    const hieu = [0, 0, 0];
    all.forEach((x) => {
      if (x.vui >= 1 && x.vui <= 4) vui[x.vui - 1]++;
      if (x.hieu >= 1 && x.hieu <= 3) hieu[x.hieu - 1]++;
    });
    const nv = vui.reduce((a, b) => a + b, 0);
    const nh = hieu.reduce((a, b) => a + b, 0);
    return { n: all.length, vui, hieu, thich: nv ? Math.round(((vui[2] + vui[3]) / nv) * 100) : null, hieuBai: nh ? Math.round(((hieu[1] + hieu[2]) / nh) * 100) : null };
  }
  const Stats = {
    // Danh sách các lượt nộp bài có thể thống kê của một gói bài học.
    keysOf(pack, data) {
      const out = [];
      pack.steps.forEach((s, i) => {
        const t = L360.types[s.type];
        if (!t || (t.noSubmit && !t.coViec)) return;
        const ks = t.keys ? t.keys(s, data.meta || {}) : [{ key: s.id, label: s.title }];
        ks.forEach((k) => out.push(Object.assign({ step: s, index: i, type: t }, k)));
      });
      return out;
    },
    forRoom(pack, data) {
      const joined = Room.joined(data).map(([c]) => c);
      const rows = Stats.keysOf(pack, data).map((k) => {
        const group = k.type.groupMode;
        const subs = group ? (data.gsubs && data.gsubs[k.key]) || {} : (data.subs && data.subs[k.key]) || {};
        const n = Object.keys(subs).length;
        let right = 0;
        let gradable = 0;
        if (k.type.isCorrect && !khongDiem(pack) && !k.step.khongDiem) {
          for (const c in subs) {
            const ok = k.type.isCorrect(k.step, k.key, subs[c].v);
            if (ok === true || ok === false) {
              gradable++;
              if (ok) right++;
            }
          }
        }
        const opened = !!(data.pub && data.pub.items && data.pub.items[k.key]);
        const denom = group ? ((data.meta && data.meta.groups) || []).length : joined.length;
        return {
          key: k.key,
          label: k.label,
          stepTitle: k.step.title,
          stepIndex: k.index,
          type: k.step.type,
          opened,
          n,
          rate: opened && denom ? u.pct(n, denom) : null,
          correct: gradable ? u.pct(right, gradable) : null,
          group
        };
      });
      return { joined: joined.length, rows };
    },
    score(pack, data, code) {
      let pts = 0;
      if (khongDiem(pack)) return 0;
      Stats.keysOf(pack, data).forEach((k) => {
        if (!k.type.points || k.step.khongDiem) return;
        const ans = data.pub && data.pub.answers && data.pub.answers[k.key];
        const sub = data.subs && data.subs[k.key] && data.subs[k.key][code];
        if (ans == null || !sub) return;
        if (k.type.points && k.type.points.length >= 3) pts += Number(k.type.points(k.step, k.key, sub.v)) || 0;
        else if (k.type.isCorrect(k.step, k.key, sub.v)) pts += k.type.points(k.step);
      });
      return pts;
    },
    leaderboard(pack, data) {
      const roster = data.roster || {};
      const list = Object.keys(roster)
        .filter((c) => roster[c] && roster[c].uid !== undefined)
        .map((c) => ({ code: c, name: roster[c].name || "", group: roster[c].group || "", pts: Stats.score(pack, data, c) }))
        .sort((a, b) => b.pts - a.pts || a.code.localeCompare(b.code));
      const groups = ((data.meta && data.meta.groups) || []).map((g) => {
        const mem = list.filter((x) => x.group === g.id);
        return Object.assign({}, g, { n: mem.length, avg: mem.length ? Math.round(mem.reduce((a, x) => a + x.pts, 0) / mem.length) : 0 });
      });
      groups.sort((a, b) => b.avg - a.avg);
      return { list, groups };
    },
    summary(pack, data, room, feedback) {
      const st = Stats.forRoom(pack, data);
      const meta = data.meta || {};
      const opened = st.rows.filter((r) => r.opened && !r.group);
      const graded = opened.filter((r) => r.correct != null);
      const p2 = pack.steps
        .filter((s) => s.type === "poll2" && s.answer != null)
        .map((s) => {
          const r1 = st.rows.find((r) => r.key === L360.subKey(s, { round: 1 }));
          const r2 = st.rows.find((r) => r.key === L360.subKey(s, { round: 2 }));
          return { title: s.title, r1: r1 && r1.correct, r2: r2 && r2.correct };
        })
        .filter((x) => x.r1 != null && x.r2 != null);
      const self = { 1: 0, 2: 0, 3: 0 };
      pack.steps
        .filter((s) => s.type === "text" && s.selfAssess)
        .forEach((s) => {
          u.vals(data.subs && data.subs[s.id]).forEach((x) => {
            const lv = x && x.v && x.v.level;
            if (self[lv] != null) self[lv]++;
          });
        });
      const startedAt = (data.state && data.state.startedAt) || meta.createdAt || Date.now();
      const sid = meta.sid || `${u.isoDay(startedAt)}-${room}-${u.hash(`${room}|${meta.createdAt || startedAt}`).toString(36).slice(0, 5)}`;
      const lb = Stats.leaderboard(pack, data);
      return {
        sid,
        room,
        teacherUid: meta.teacherUid || "",
        teacherName: meta.teacherName || "",
        subject: pack.subject || meta.subject || "",
        subjectId: pack.subjectId || meta.subjectId || "",
        grade: pack.grade || meta.grade || "",
        label: Pack.label(pack),
        baiKey: (pack.bai && pack.bai.key) || "",
        tiet: pack.tiet || null,
        design: pack.design || null,
        phases: Pack.phaseCount(pack),
        className: meta.className || "",
        title: pack.title,
        packId: pack.id,
        startedAt,
        endedAt: Date.now(),
        day: u.isoDay(startedAt),
        classSize: meta.classSize || null,
        classId: meta.classId || null,
        joined: st.joined,
        absent: Room.attendance(data).absent.map((c) => ({ code: c, name: ((data.roster || {})[c] || {}).name || "" })),
        late: Room.attendance(data).late.map((c) => ({ code: c, name: ((data.roster || {})[c] || {}).name || "" })),
        steps: pack.steps.length,
        interactive: opened.length,
        participation: opened.length ? Math.round(u.avg(opened.map((r) => r.rate || 0))) : null,
        correctRate: graded.length ? Math.round(u.avg(graded.map((r) => r.correct))) : null,
        rows: st.rows.filter((r) => r.opened).map((r) => ({ label: r.label, step: r.stepTitle, type: r.type, n: r.n, rate: r.rate, correct: r.correct })),
        hard: graded
          .slice()
          .sort((a, b) => a.correct - b.correct)
          .slice(0, 3)
          .map((r) => ({ label: r.label, step: r.stepTitle, correct: r.correct })),
        peer: p2,
        selfAssess: self,
        quizAvg: !khongDiem(pack) && lb.list.length ? Math.round(u.avg(lb.list.map((x) => x.pts))) : null,
        prepMinutes: (pack.meta && pack.meta.prepMinutes) || null,
        aiTool: (pack.meta && pack.meta.aiTool) || "",
        madeWithAI: !!(pack.meta && pack.meta.madeWithAI),
        feedback: feedback || null,
        hs: hsFeedback(data),
        mode: L360.store.mode
      };
    },
    // Góp ý nhanh của học sinh cuối tiết (thích/hiểu bài) – tổng hợp vào minh chứng tiết học.
    hsFeedback: (data) => hsFeedback(data),
    // Tệp CSV minh chứng cá nhân.
    csvIndividual(pack, data) {
      const keys = Stats.keysOf(pack, data).filter((k) => !k.type.groupMode && data.pub && data.pub.items && data.pub.items[k.key]);
      const head = ["Mã HS", "Tên gọi", "Nhóm"];
      keys.forEach((k) => {
        head.push(`${k.label} – trả lời`);
        if (k.type.isCorrect && !khongDiem(pack)) head.push(`${k.label} – đúng`);
      });
      if (!khongDiem(pack)) head.push("Điểm quiz");
      const groups = Object.fromEntries(((data.meta && data.meta.groups) || []).map((g) => [g.id, g.name]));
      const rows = [head];
      Room.joined(data)
        .sort((a, b) => a[0].localeCompare(b[0]))
        .forEach(([code, r]) => {
          const row = [code, r.name || "", groups[r.group] || ""];
          keys.forEach((k) => {
            const sub = data.subs && data.subs[k.key] && data.subs[k.key][code];
            row.push(sub ? k.type.describe(k.step, k.key, sub.v) : "");
            if (k.type.isCorrect && !khongDiem(pack)) {
              const ok = sub ? k.type.isCorrect(k.step, k.key, sub.v) : null;
              row.push(ok == null ? "" : ok ? 1 : 0);
            }
          });
          if (!khongDiem(pack)) row.push(Stats.score(pack, data, code));
          rows.push(row);
        });
      return u.csv(rows);
    },
    csvGroups(pack, data) {
      const groups = (data.meta && data.meta.groups) || [];
      const keys = Stats.keysOf(pack, data).filter((k) => k.type.groupMode);
      const rows = [["Nhóm", "Hoạt động", "Nội dung nộp", "Người nộp"]];
      groups.forEach((g) => {
        keys.forEach((k) => {
          const s = data.gsubs && data.gsubs[k.key] && data.gsubs[k.key][g.id];
          rows.push([g.name, k.label, s ? k.type.describe(k.step, k.key, s.v) : "", s ? s.by : ""]);
        });
        // Điểm đánh giá đồng đẳng (triển lãm).
        pack.steps
          .filter((s) => s.type === "expo")
          .forEach((s) => {
            const key = L360.subKey(s, { q: groups.indexOf(g) });
            const subs = u.vals(data.subs && data.subs[key]);
            if (!subs.length) return;
            const crit = (s.criteria || []).map((c, i) => `${c}: ${u.round1(u.avg(subs.map((x) => x.v && x.v.scores && x.v.scores[i])))}`);
            rows.push([g.name, `${s.title} – đánh giá đồng đẳng (${subs.length} lượt)`, crit.join(" | "), ""]);
          });
      });
      return u.csv(rows);
    }
  };
  Room.Stats = Stats;
  L360.Room = Room;
})();
/* Phím điều khiển bài dạy, dùng ở cả máy giáo viên và màn chiếu: → PageDown Space Enter: tiếp; ← PageUp: lùi; B hoặc dấu chấm: màn đen.
   Đang nhận bài thì phải bấm hai lần liền mới khoá, tránh bấm nhầm khi học sinh đang làm. */
(function () {
  const L360 = window.L360;
  let lan = 0;
  let ban = false;
  L360.phimDay = async (e, host, bao) => {
    const k = e.key;
    const o = e.target && e.target.closest ? e.target.closest("input,textarea,select,[contenteditable=true],button,a,.modal,video,iframe") : null;
    const nut = o && o.matches("button,a");
    if (o && !(nut && !["Enter", " "].includes(k))) return false;
    const tien = ["ArrowRight", "PageDown", "ArrowDown", " ", "Enter"].includes(k);
    const lui = ["ArrowLeft", "PageUp", "ArrowUp"].includes(k);
    const den = k === "b" || k === "B" || k === ".";
    if (!tien && !lui && !den) return false;
    const st = host.state;
    if (st.step < 0 || e.repeat) return false;
    e.preventDefault();
    if (ban) return true;
    ban = true;
    try {
      if (den) await host.patchState({ den: st.den ? null : true });
      else if (st.zoom != null) await host.patchState({ zoom: null });
      else if (host.data.pub && host.data.pub.overlay) await host.closeOverlay();
      else if (lui) await host.lui();
      else {
        const v = host.viecTiep();
        if (v && v.hoi && Date.now() - lan > 1800) {
          lan = Date.now();
          bao && bao("Cả lớp đang làm bài. Bấm lần nữa để khoá.");
        } else if (v) {
          lan = 0;
          await v.lam();
        }
      }
    } catch (err) {
      console.warn("Phím", err);
      bao && bao("Chưa gửi được lệnh, thầy cô bấm lại nhé.");
    } finally {
      ban = false;
    }
    return true;
  };
})();
