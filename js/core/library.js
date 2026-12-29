/* Thư viện dùng chung của trường: mỗi tiết học giáo viên soạn có thể chia sẻ cho mọi giáo viên,
   gắn với một bài trong SGK và ghi tên người tạo. Bản nháp riêng của từng giáo viên lưu theo tài khoản.
   Dữ liệu: lib/meta/{id} (thông tin rút gọn) · lib/pack/{id} (gói đầy đủ) · lib/uses/{id}/{uid} · drafts/{uid}/{id}
   · mine/{uid}/bai/{id} (mục lục bản nháp: mã phiên bản, dấu đã xoá) · mine/{uid}/mo/{id} (bài đang mở ở đâu).
   Bản nháp ghi vào máy trước (js/core/khobai.js) rồi mới gửi lên máy chủ. Gửi chưa được thì giữ lại, báo rõ và tự gửi khi có mạng;
   bài đã bị sửa ở nơi khác thì hỏi, không ghi đè. */
(function () {
  const L360 = window.L360;
  const u = L360.u;
  const S = () => L360.store;
  const Pack = L360.Pack;
  const Kho = L360.KhoBai;
  const { ma, gio, giong } = Kho.dau;

  const metaOf = (p, t) => {
    const b = p.bai || {};
    const l = b.key && L360.Curr ? L360.Curr.lesson(b.key) : null;
    return {
      t: p.title,
      s: p.subjectId || "",
      g: String(p.grade || ""),
      k: b.key || "",
      bk: (l && l.bookId) || "",
      so: String(b.so || (l && l.so) || ""),
      ten: b.ten || (l && l.ten) || "",
      ti: (p.tiet && p.tiet.so) || 1,
      tg: (p.tiet && p.tiet.tong) || 1,
      st: (p.design && p.design.style) || "",
      pa: (p.design && p.design.palette) || "",
      n: p.steps.length,
      m: p.steps.reduce((a, s) => a + (s.minutes || 0), 0),
      ty: [...new Set(p.steps.map((s) => s.type))].join(","),
      ai: !!(p.meta && p.meta.madeWithAI),
      by: t ? t.uid : "",
      byName: t ? t.name || t.email || "" : "",
      up: S().TS
    };
  };
  const sampleMeta = () =>
    L360.Local.samples().map((p) => Object.assign(metaOf(p, null), { id: p.id, by: "mau", byName: "Lesson 360° (bài mẫu)", sample: true, up: 0 }));

  const Lib = {
    metaOf,
    async listMeta() {
      const m = (await S().get("lib/meta").catch(() => null)) || {};
      const list = u.entries(m).map(([id, x]) => Object.assign({ id }, x));
      const ids = new Set(list.map((x) => x.id));
      return list.concat(sampleMeta().filter((x) => !ids.has(x.id)));
    },
    async forLesson(key) {
      return (await Lib.listMeta()).filter((x) => x.k === key).sort((a, b) => a.ti - b.ti || (b.up || 0) - (a.up || 0));
    },
    countBy(list) {
      const c = {};
      list.forEach((x) => x.k && (c[x.k] = (c[x.k] || 0) + 1));
      return c;
    },
    async getPack(id) {
      const p = await S().get(`lib/pack/${id}`).catch(() => null);
      if (p) return Pack.normalize(p);
      const s = L360.Local.samples().find((x) => x.id === id);
      return s || null;
    },
    async uses(id) {
      return Object.keys((await S().get(`lib/uses/${id}`).catch(() => null)) || {}).length;
    },
    async markUse(id, t) {
      if (!t || !id) return;
      await S().set(`lib/uses/${id}/${t.uid}`, S().TS).catch(() => {});
    },
    // Chia sẻ lên thư viện trường (ghi tên người tạo). Bài của người khác → tạo bản mới mang tên mình.
    async publish(pack, t) {
      const p = Pack.normalize(pack);
      const cur = await S().get(`lib/meta/${p.id}/by`).catch(() => null);
      if (cur && cur !== t.uid) p.id = `${p.id.slice(0, 60)}-${u.uid(4).toLowerCase()}`;
      p.meta = Object.assign({}, p.meta, { authorUid: t.uid, authorName: t.name || t.email || "", publishedAt: Date.now() });
      delete p._sample;
      delete p._school;
      ["rev", "nguon", "may", "tach"].forEach((k) => delete p.meta[k]); // thông tin lưu nháp, không đưa lên thư viện
      await S().set(`lib/pack/${p.id}`, JSON.parse(JSON.stringify(p)));
      await S().set(`lib/meta/${p.id}`, metaOf(p, t));
      return p;
    },
    async unpublish(id) {
      await S().remove(`lib/meta/${id}`);
      await S().remove(`lib/pack/${id}`);
    },
    // Nhân bản về bản nháp của mình để chỉnh sửa.
    duplicate(pack, t) {
      const p = Pack.normalize(pack);
      p.id = `${p.id.replace(/-ban-sao.*$/, "").slice(0, 56)}-ban-sao-${u.uid(4).toLowerCase()}`;
      p.title = p.title.replace(/ \(bản sao\)$/, "") + " (bản sao)";
      p.meta = Object.assign({}, p.meta, { copiedFrom: pack.id, copiedFromAuthor: (pack.meta && pack.meta.authorName) || "", authorUid: t ? t.uid : "", authorName: t ? t.name : "" });
      delete p._sample;
      return Lib.drafts.save(p, t);
    },
    drafts: {
      // Mọi bài nháp của tài khoản (bài soạn ở máy khác được lấy về trước). Mất mạng thì trả ngay bài có trên máy.
      async list(t) {
        await Kho.mo(t ? t.uid : undefined);
        if (t && !L360.isLocal) {
          await Promise.race([dongBo(), doi(Kho.ds().length ? 2500 : 15000)]);
          if (Kho.dsCho().length) guiCho();
          kiemBaiLa();
        }
        return L360.Local.list();
      },
      async get(id, t) {
        await Kho.mo(t ? t.uid : undefined);
        if (t && !L360.isLocal) await Promise.race([layMot(id), doi(Kho.lay(id) ? 3000 : 12000)]);
        const r = Kho.lay(id);
        return r && !r.xoa ? Pack.normalize(r.goi) : null;
      },
      /* Lưu: xong khi bài đã nằm chắc trên máy và máy chủ đã nhận (chờ tối đa 4,5 giây; chậm hơn thì gửi tiếp ngầm).
         o.de = true: ghi đè, không hỏi · o.moi = true: lưu thành bài mới, giữ nguyên bài cũ. Trả về bài đã lưu (mã có thể đổi). */
      async save(pack, t, o = {}) {
        await Kho.mo(t ? t.uid : undefined);
        if (Kho.khoa) return Pack.normalize(pack);
        let p = o.moi ? Kho.dau.banMoi(Pack.normalize(pack)) : Pack.normalize(pack);
        const c = Kho.lay(p.id);
        if (!o.de && Kho.dau.laKhac(c, p)) {
          const chon = await hoiHaiBan(p, c.goi);
          if (Kho.khoa) return p;
          if (chon === "kia") {
            await Kho.cat(p, "thay bằng bản kia");
            taiLai(p.id);
            return Pack.normalize(Kho.lay(p.id).goi);
          }
          if (chon === "minh") await Kho.cat(c.goi, "bị ghi đè");
          else p = Kho.dau.banMoi(p);
          o = { de: true, chuyen: chon === "hai" };
        }
        p = Kho.luu(p, o);
        const may = Kho.xong(p.id);
        if (!t || L360.isLocal) {
          if (!(await may)) throw new Error("Chưa lưu được bài. " + Kho.loiMay);
          if (o.chuyen) taiLai(p.id);
          return p;
        }
        const gui = day(p.id, true);
        const duoc = await may;
        const kq = await Promise.race([
          gui,
          doi(4500).then(() => {
            if (X.hoi[p.id]) return gui;
            // Mạng chậm: để máy chủ nhận sau, báo cho thầy cô biết bài mới nằm trên máy
            if (!X.lan) (X.lan = 1), (X.loi = Object.assign(new Error("cham"), { cham: 1 }));
            veNhan();
            return "";
          })
        ]);
        if (!duoc && !(kq || (await gui))) {
          X.mat = p;
          veNhan();
          throw new Error(`Chưa lưu được bài “${p.title}”. ${Kho.loiMay} ${chuLoi(X.loi)}`);
        }
        if (X.mat && X.mat.id === p.id) X.mat = null;
        if (o.chuyen) taiLai(p.id);
        const r = kq && kq !== p.id && Kho.lay(kq);
        return r && r.goi ? Pack.normalize(r.goi) : p;
      },
      async remove(id, t) {
        await Kho.mo(t ? t.uid : undefined);
        L360.Local.remove(id);
        await Kho.xong(id);
        if (t && !L360.isLocal) await Promise.race([day(id), doi(4500)]);
      }
    },
    /* Bản nháp đã được sửa sau lần cuối trang Giáo án lưu nó? → { id, ten, luc, pack }, chưa sửa hoặc chưa có → null. */
    async moiHon(id, moc = 0) {
      const p = await Lib.drafts.get(id, L360.Auth.teacher);
      const m = (p && p.meta) || {};
      const sua = m.nguon ? m.nguon !== "giaoan" : !!m.savedAt; // trước 28/12/2026 chỉ Studio ghi savedAt
      return p && sua && gio(m) > moc ? { id, ten: p.title, luc: gio(m), pack: p } : null;
    },
    // Hỏi trước khi trang Giáo án ghi đè các tiết đã sửa trong Studio → "mo" | "de" | "moi" | "" (đóng hộp).
    async hoiGhiDe(packs) {
      const ds = (await Promise.all([].concat(packs || []).map((p) => Lib.moiHon(p.id).catch(() => null)))).filter(Boolean);
      return ds.length ? hoiBa(ds) : "de";
    },
    // Khoá localStorage riêng cho từng tài khoản. Dữ liệu cũ dùng chung khoá được chuyển cho người đang đăng nhập.
    khoa(k) {
      const uid = Kho.dau.nguoi();
      if (!uid) return k;
      const n = `${k}:${uid}`;
      try {
        const cu = localStorage.getItem(k);
        if (cu != null) {
          localStorage.removeItem(k);
          if (localStorage.getItem(n) == null)
            try {
              localStorage.setItem(n, cu);
            } catch (e) {
              localStorage.setItem(k, cu);
              return k;
            }
        }
      } catch (e) {}
      return n;
    },
    dangMo: (id) => dangMo(id),
    guiCho: () => guiCho(),
    dongBo: () => dongBo(true),
    xemBanCat: () => xemBanCat()
  };
  L360.Lib = L360.library = Lib;

  /* ==================== Gửi lên máy chủ, gộp với bản ở nơi khác ==================== */
  const X = { khongMl: 0, db: null, luc: 0, gui: null, hen: 0, lan: 0, loi: null, hoi: {}, moId: "", tatMo: null, cuaSo: 0, may: null, banKhac: null, them: 0, an: "", xong: 0, mat: null, traLoi: null };
  const doi = (ms) => new Promise((r) => setTimeout(r, ms));
  const coMang = () => navigator.onLine !== false;
  const han = (p, ms) => Promise.race([p, doi(ms).then(() => Promise.reject(Object.assign(new Error("Máy chủ chưa trả lời"), { cham: 1 })))]);
  const matMang = () => Object.assign(new Error("Máy đang mất mạng"), { mang: 1 });
  const chuLoi = (e) => {
    const m = String((e && (e.code || "")) + " " + ((e && e.message) || e || ""));
    if (!e) return "";
    if (e.mang || !coMang()) return "Máy đang mất mạng. Có mạng lại, bài tự gửi đi.";
    if (e.cham || /network|fetch|offline|timeout/i.test(m)) return "Mạng đang chậm hoặc chập chờn. Bài tự gửi lại sau ít phút.";
    if (/permission|denied/i.test(m)) return "Máy chủ từ chối ghi. Nhờ quản trị viên xuất bản lại luật Firebase (docs/TRIEN-KHAI.md).";
    if (/invalid|contains/i.test(m)) return "Bài có nội dung máy chủ không nhận.";
    return "Máy chủ báo lỗi. Bài tự gửi lại sau ít phút.";
  };
  const duong = (id) => ({ goc: `drafts/${Kho.uid}/${id}`, ml: `mine/${Kho.uid}/bai/${id}` });
  // Bài và mục lục ghi cùng một lệnh. Luật trên máy chủ chưa mở nhánh mục lục thì cả lệnh bị từ chối: ghi riêng bài như trước và nhớ cho cả phiên.
  const tuChoi = (e) => /permission|denied|unauthorized|\b401\b/i.test(String((e && (e.code || "")) + " " + ((e && e.message) || e || "")));
  const rieng = (v) => Object.fromEntries(Object.entries(v).filter(([k]) => k.startsWith("drafts/")));
  const ghiBai = (v) =>
    X.khongMl
      ? S().update("", rieng(v))
      : S()
          .update("", v)
          .catch((e) => {
            if (!tuChoi(e)) throw e;
            return S().update("", rieng(v)).then(() => void (X.khongMl = 1));
          });

  // Gộp một bài vừa lấy từ máy chủ vào kho trên máy.
  function ap(id, kia) {
    if (!kia || typeof kia !== "object") return;
    const p = Pack.normalize(Object.assign({}, kia, { id }));
    const sv = ma(p.meta), luc = gio(p.meta), r = Kho.lay(id);
    const moi = { uid: Kho.uid, id, goi: p, luc, cho: 0, biet: [sv].filter(Boolean) };
    if (!r) return void Kho.ghi(moi);
    if (!r.cho) return void (ma(r.goi && r.goi.meta) !== sv && Kho.ghi(moi));
    if (!r.cu) return; // bài đang chờ gửi: day() so phiên bản rồi mới gộp
    // Bài chuyển từ kho cũ: bản nào mới hơn thì giữ
    Kho.ghi(luc >= r.luc ? moi : Object.assign({}, r, { cu: undefined, biet: [...r.biet, sv] }));
  }
  function dongBo(ep) {
    if (!Kho.uid || L360.isLocal || (!ep && Date.now() - X.luc < 60000)) return X.db || Promise.resolve();
    return (
      X.db ||
      (X.db = dongBo1(Kho.uid)
        .then(() => (X.luc = Date.now()))
        .catch((e) => console.warn("Chưa lấy được danh sách bài nháp:", (e && e.message) || e))
        .finally(() => ((X.db = null), veNhan())))
    );
  }
  async function dongBo1(uid) {
    if (!coMang()) throw matMang();
    const truoc = Date.now(), n0 = Kho.ds().length;
    const goc = `drafts/${uid}`;
    const [ml, khoa] = await Promise.all([S().get(`mine/${uid}/bai`).then((v) => v || {}, (e) => (tuChoi(e) && (X.khongMl = 1), {})), S().keys(goc).catch(() => null)]);
    // Chỉ tải những bài mà bản trên máy chưa có hoặc đã cũ
    const lay = khoa && khoa.filter((id) => !(Kho.lay(id) && ml[id] && Kho.lay(id).biet.includes(ml[id].r)));
    let co = khoa;
    if (!lay || lay.length > 12) {
      const tat = (await S().get(goc)) || {};
      if (Kho.uid !== uid) return;
      Object.entries(tat).forEach(([id, p]) => ap(id, p));
      co = Object.keys(tat);
    } else for (let i = 0; i < lay.length; i += 4) await Promise.all(lay.slice(i, i + 4).map(async (id) => ap(id, await S().get(`${goc}/${id}`))));
    if (Kho.uid !== uid) return;
    const cos = new Set(co), bo = {};
    co.forEach((id) => {
      const r = Kho.lay(id);
      if (r && !r.cho && (!ml[id] || ml[id].x)) bo[`mine/${uid}/bai/${id}`] = { r: ma(r.goi.meta), t: r.luc || 0 };
    });
    if (Object.keys(bo).length && !X.khongMl) S().update("", bo).catch(() => {});
    [...Kho.kho.values()].forEach((r) => {
      if (r.cho || cos.has(r.id)) return;
      if (ml[r.id] && ml[r.id].x) Kho.xoaHan(r.id); // đã xoá ở máy khác
      else if (!X.khongMl) Kho.ghi(Object.assign({}, r, { cho: 1 })); // máy chủ không có: gửi lại
    });
    // Lấy về chậm hơn lúc trang đã dựng xong danh sách: mời hiện thêm
    if (Date.now() - truoc > 2400 && Kho.ds().length > n0 && !X.moId && /(studio|giaovien)\.html/.test(location.pathname)) X.them = Kho.ds().length - n0;
  }
  async function layMot(id) {
    if (!coMang() || (Date.now() - X.luc < 15000 && Kho.lay(id))) return;
    const { goc } = duong(id);
    const r = Kho.lay(id);
    const m = await S().get(goc + "/meta").catch(() => null);
    if (r && (!m || r.biet.includes(ma(m)))) return;
    const p = await S().get(goc).catch(() => null);
    if (p) ap(id, p);
  }

  const dangDay = {}, treo = {};
  // Gửi một bài. Trả về mã bài sau khi gửi (khác mã cũ khi thầy cô chọn giữ cả hai bản), "" nếu chưa gửi được.
  function day(id, hoi) {
    if (dangDay[id]) return dangDay[id].then((x) => (Kho.lay(x || id) && Kho.lay(x || id).cho && x ? day(x, hoi) : x));
    return (dangDay[id] = day1(id, hoi)
      .then((x) => ((X.loi = null), (X.lan = 0), x))
      .catch((e) => {
        if (!e.mang) console.warn("Chưa gửi được bài", id, (e && (e.code || e.message)) || e);
        X.loi = e;
        X.lan++;
        henGui();
        return "";
      })
      .finally(() => (delete dangDay[id], veNhan())));
  }
  async function day1(id, hoi) {
    let r = Kho.lay(id);
    if (!r || !r.cho || L360.isLocal) return id;
    if (!coMang()) throw matMang();
    const { goc, ml } = duong(id);
    const m = await han(S().get(goc + "/meta"), 8000);
    const sv = ma(m);
    r = Kho.lay(id);
    if (!r || !r.cho) return id;
    const la = sv && !r.de && !r.cu && !r.biet.includes(sv); // máy chủ có phiên bản mà bài này chưa từng thấy
    if (r.xoa) {
      if (la) {
        // Vừa được sửa ở máy khác: không xoá nữa
        await Kho.xoaHan(id);
        ap(id, await han(S().get(goc), 20000));
        u.toast("Bài vừa được sửa ở máy khác nên chưa xoá.", "", 5000);
        return id;
      }
      await han(ghiBai({ [goc]: null, [ml]: { r: "", x: 1, t: S().TS } }), 12000);
      await Kho.xoaHan(id);
      return id;
    }
    const v = ma(r.goi.meta);
    if (sv === v) return Kho.ghi(Object.assign({}, r, { cho: 0, cu: undefined, de: undefined })), id;
    if (r.cu && m && gio(m) >= r.luc) return ap(id, await han(S().get(goc), 20000)), id;
    if (la) {
      const kia = Pack.normalize(Object.assign({}, await han(S().get(goc), 20000), { id }));
      if (!giong(kia, r.goi)) return gop(id, kia, hoi);
    }
    // Lệnh ghi trước của đúng phiên bản này còn đang chờ mạng thì đợi tiếp, không gửi chồng
    let t = treo[id];
    const goi = JSON.stringify(r.goi);
    if (!t || t.v !== v) {
      t = treo[id] = { v, p: ghiBai({ [goc]: JSON.parse(goi), [ml]: { r: v, t: S().TS } }) };
      const bo = () => treo[id] === t && delete treo[id];
      t.p.then(() => {
        bo();
        const s = Kho.lay(id);
        if (s && !s.xoa && s.cho && ma(s.goi.meta) === v) Kho.ghi(Object.assign({}, s, { cho: 0, cu: undefined, de: undefined }));
        if (X.lan) X.xong = Date.now();
        veNhan();
      }, bo);
    }
    await han(t.p, 12000 + goi.length / 40);
    return id;
  }
  // Hai bản khác nhau của cùng một bài: bài đang mở ở cửa sổ này thì hỏi, gửi ngầm thì giữ cả hai.
  async function gop(id, kia, hoi) {
    const sv = ma(kia.meta);
    const chon = hoi || (X.moId === id && !document.hidden) ? await hoiHaiBan(Kho.lay(id).goi, kia) : "hai";
    const r = Kho.lay(id); // có thể đã sửa tiếp trong lúc hỏi
    if (chon === "minh") {
      await Kho.cat(kia, "bị ghi đè");
      Kho.ghi(Object.assign({}, r, { biet: [...r.biet, sv] }));
      return day1(id);
    }
    const banKia = { uid: Kho.uid, id, goi: kia, luc: gio(kia.meta), cho: 0, biet: [sv] };
    if (chon === "kia") {
      await Kho.cat(r.goi, "thay bằng bản kia");
      await Kho.ghi(banKia);
      taiLai(id);
      return id;
    }
    const p = Kho.luu(Kho.dau.banMoi(r.goi, r.luc), { de: true });
    await Kho.xong(p.id);
    await Kho.ghi(banKia);
    if (X.moId === id) taiLai(p.id);
    else u.toast(`Bài “${kia.title}” được sửa ở hai nơi nên có hai bản trong “Tiết của tôi”.`, "", 8000);
    day(p.id);
    return p.id;
  }
  function guiCho() {
    if (X.gui || L360.isLocal || !Kho.uid) return X.gui || Promise.resolve();
    clearTimeout(X.hen);
    return (X.gui = (async () => {
      if (Kho.dsCho().some((r) => r.cu)) await dongBo(true); // vừa chuyển từ kho cũ: so cả loạt với máy chủ trước
      for (const r of Kho.dsCho()) if (!(await day(r.id)) && X.loi && (X.loi.mang || X.loi.cham)) break;
    })().finally(() => ((X.gui = null), Kho.dsCho().length && henGui(), veNhan())));
  }
  function henGui() {
    clearTimeout(X.hen);
    X.hen = setTimeout(guiCho, Math.min(60000, 4000 * 2 ** Math.min(4, X.lan)));
  }

  /* ==================== Hộp hỏi ==================== */
  const taiLai = (id) => {
    if (!/studio\.html/.test(location.pathname) || !X.moId) return;
    Kho.khoa = true; // trang sắp tải lại: không cho bản đang mở ghi đè nữa
    const q = new URLSearchParams(location.search);
    q.set("sua", id);
    location.replace(location.pathname + "?" + q);
  };
  const soBuoc = (p) => `${(p.steps || []).length} hoạt động`;
  function hoiHaiBan(minh, kia) {
    const id = minh.id;
    if (X.hoi[id]) return X.hoi[id];
    if (Kho.dau.nguon() === "giaoan") {
      if (X.traLoi && Date.now() - X.traLoi.luc < 20000) return Promise.resolve(X.traLoi.chon);
      return (X.hoi[id] = hoiBa([{ id, ten: kia.title, luc: gio(kia.meta), pack: kia }]).then((x) => {
        delete X.hoi[id];
        const chon = x === "de" ? "minh" : x === "moi" ? "hai" : "kia";
        X.traLoi = { luc: Date.now(), chon };
        return chon;
      }));
    }
    const o = (ten, p, phu) => `<div class="lb-ban"><b>${ten}</b><span>${u.esc(phu)}</span><small>${u.esc(soBuoc(p))}</small></div>`;
    return (X.hoi[id] = new Promise((res) => {
      let chon = "hai";
      const m = u.modal(
        `<h2>Bài này vừa được sửa ở nơi khác</h2><p>“${u.esc(minh.title)}” đang có hai bản khác nhau. Thầy cô muốn giữ bản nào?</p>
        <div class="lb-hai">${o("Bản đang mở ở đây", minh, `sửa lúc ${u.fmtDateTime(Date.now())}`)}${o("Bản ở nơi khác", kia, `lưu lúc ${u.fmtDateTime(gio(kia.meta))}${kia.meta && kia.meta.may ? " · " + kia.meta.may : ""}`)}</div>
        <div class="row lb-nut"><button class="btn primary" data-c="hai">Giữ cả hai bản</button><button class="btn" data-c="minh">Dùng bản đang mở</button><button class="btn" data-c="kia">Lấy bản kia</button></div>
        <p class="small muted">Giữ cả hai: bản đang mở được lưu thành một bài riêng, tên kèm giờ sửa.</p>`,
        { onClose: () => res(chon) }
      );
      u.$$("[data-c]", m.el).forEach((b) => (b.onclick = () => ((chon = b.dataset.c), m.close())));
    }).finally(() => delete X.hoi[id]));
  }
  function hoiBa(ds) {
    return new Promise((res) => {
      let chon = "";
      const m = u.modal(
        `<h2>Bài này đã được sửa trong Studio</h2><p>${ds.length > 1 ? `${ds.length} tiết đã được sửa` : `“${u.esc(ds[0].ten)}” đã được sửa`} sau lần lưu từ trang Giáo án (lần cuối ${u.fmtDateTime(Math.max(...ds.map((x) => x.luc)))}). Lưu lại từ đây sẽ mất phần đã sửa.</p>
        <div class="col lb-nut"><button class="btn primary" data-c="mo">Mở bản đang có</button><button class="btn" data-c="moi">Lưu thành bản mới, giữ bản đang có</button><button class="btn" data-c="de">Ghi đè bằng giáo án ở trang này</button></div>`,
        { onClose: () => res(chon) }
      );
      u.$$("[data-c]", m.el).forEach((b) => (b.onclick = () => ((chon = b.dataset.c), m.close())));
    });
  }
  // Các bản bị thay hoặc bị ghi đè còn cất trên máy này: lấy lại thành một bài riêng.
  async function xemBanCat() {
    await Kho.mo();
    const ds = (await Kho.banCat()).filter((x) => x.ly).slice(-20).reverse();
    const m = u.modal(`<h2>Bản đã thay còn cất trên máy này</h2>${ds.length ? `<div class="col lb-cat">${ds.map((x, i) => { const p = JSON.parse(x.raw); return `<div class="row"><span class="grow"><b>${u.esc(p.title)}</b><br><small class="muted">${u.fmtDateTime(x.luc)} · ${u.esc(soBuoc(p))}</small></span><button class="btn sm" data-i="${i}">Lấy lại</button></div>`; }).join("")}</div>` : `<p class="muted">Chưa có bản nào.</p>`}`);
    u.$$("[data-i]", m.el).forEach((b) => (b.onclick = async () => {
      const x = ds[Number(b.dataset.i)];
      b.disabled = true;
      await Lib.drafts.save(Kho.dau.banMoi(JSON.parse(x.raw), x.luc), L360.Auth.teacher, { de: true });
      b.textContent = "Đã lấy lại";
      u.toast("Đã đưa vào “Tiết của tôi”.", "ok");
    }));
  }
  // Bài soạn bằng tài khoản khác từ thời kho chung: không trộn vào, chỉ báo để thầy cô tự quyết.
  let daHoiLa = false;
  async function kiemBaiLa() {
    if (daHoiLa || !/studio\.html/.test(location.pathname)) return;
    daHoiLa = true;
    const truoc = Kho.ds().length;
    const ds = await Kho.baiLa();
    if (Kho.ds().length > truoc) guiCho();
    if (!ds.length) return;
    const n = ds.reduce((a, g) => a + g.ds.length, 0);
    const ai = ds.map((g) => g.ten).filter(Boolean);
    const bo = () => (ds.forEach((g) => { try { localStorage.setItem(`l360:bai:boqua:${Kho.uid}:${g.uid}`, "1"); } catch (e) {} }), (X.la = null), veNhan());
    X.la = {
      chu: `Trên máy này có ${n} bài soạn bằng tài khoản khác`,
      phu: `${ai.length ? `Tác giả: ${[...new Set(ai)].join(", ")}. ` : ""}Nếu đó cũng là bài của thầy cô, chép về tài khoản đang dùng.`,
      nut: [["Chép về", async () => {
        if (!(await u.confirm(`Chép **${n} bài** về tài khoản đang đăng nhập? Chỉ chép khi đó là bài của thầy cô.`, "Chép về"))) return;
        let k = 0;
        for (const g of ds) k += await Kho.nhanBai(g.uid);
        bo();
        u.toast(`Đã chép ${k} bài về “Tiết của tôi”.`, "ok", 4000);
        guiCho();
        setTimeout(() => !X.moId && location.reload(), 1200);
      }], ["Không phải của tôi", bo]]
    };
    veNhan();
  }

  /* ==================== Bài đang mở ở đâu ==================== */
  function dangMo(id) {
    id = id || "";
    if (X.moId === id || !Kho.uid) return;
    if (X.moId) Kho.gui({ t: "dong", uid: Kho.uid, id: X.moId });
    if (X.tatMo) X.tatMo();
    Object.assign(X, { moId: id, tatMo: null, cuaSo: 0, may: null, banKhac: null, an: "" });
    Kho.dangMo = id;
    if (id) {
      if (Kho.lay(id) && Kho.lay(id).goi) Kho.themMach(id, ma(Kho.lay(id).goi.meta));
      Kho.gui({ t: "mo", uid: Kho.uid, id });
      if (!L360.isLocal && !S().light) {
        const goc = `mine/${Kho.uid}/mo/${id}`;
        const tat = [
          S().presence(`${goc}/${Kho.tab}`, { m: Kho.dau.tenMay() }),
          S().on(goc, (v) => {
            const k = Object.entries(v || {}).filter(([t, x]) => t !== Kho.tab && x && S().now() - (x.t || 0) < 12 * 36e5);
            X.may = k.length ? k[k.length - 1][1].m || "máy khác" : null;
            veNhan();
          }),
          S().on(`mine/${Kho.uid}/bai/${id}/r`, (v) => {
            X.banKhac = v && Kho.lay(id) && !Kho.trongMach(id, v) ? v : null;
            veNhan();
          })
        ];
        X.tatMo = () => tat.forEach((f) => f && f());
      }
    }
    veNhan();
  }
  // Studio ghi mã bài đang mở lên địa chỉ trang (?sua=…): theo đó để biết bài nào đang được sửa.
  const theoDiaChi = () => {
    const q = new URLSearchParams(location.search);
    dangMo(/^(cua-toi|tao)$/.test(q.get("tab") || "") ? "" : q.get("sua"));
  };
  function theoStudio() {
    if (!/studio\.html/.test(location.pathname) || X.theo) return;
    X.theo = true;
    ["pushState", "replaceState"].forEach((k) => {
      const g = history[k].bind(history);
      history[k] = (...a) => (g(...a), setTimeout(theoDiaChi, 0));
    });
    addEventListener("popstate", () => setTimeout(theoDiaChi, 0));
    addEventListener("pagehide", () => X.moId && Kho.gui({ t: "dong", uid: Kho.uid, id: X.moId }));
    theoDiaChi();
  }
  Kho.nghe((loai, id, m) => {
    if (m && id && id === X.moId) {
      if (loai === "mo" || loai === "dang") X.cuaSo = 1;
      if (loai === "dong") X.cuaSo = 0;
      // Cửa sổ khác vừa lưu chính bài đang mở ở đây
      const v = loai === "ghi" && Kho.lay(id) && Kho.lay(id).goi ? ma(Kho.lay(id).goi.meta) : "";
      if (v) X.banKhac = Kho.trongMach(id, v) ? null : v;
    }
    veNhan();
  });

  /* ==================== Nhãn tình trạng lưu ==================== */
  let henVe = 0;
  const veNhan = () => {
    clearTimeout(henVe);
    henVe = setTimeout(ve, 60);
  };
  function noiDung() {
    if (X.mat)
      return { k: "mat", loai: "bad", chu: "Bài chưa được lưu", phu: `${Kho.loiMay} ${chuLoi(X.loi)}`.trim(), nut: [["Lưu lại", () => Lib.drafts.save(X.mat, L360.Auth.teacher, { de: true }).catch(() => {})], ["Tải bài về máy", () => u.download(`${u.slug(X.mat.title)}.l360.json`, JSON.stringify(X.mat), "application/json")]] };
    const cho = Kho.uid && !L360.isLocal ? Kho.dsCho().length : 0;
    if (X.banKhac) return { k: "bk" + X.banKhac, loai: "warn", chu: "Bài này vừa được sửa ở nơi khác", phu: "Bản đang mở ở đây là bản cũ hơn.", nut: [["Tải bản mới", () => location.reload()]], x: 1 };
    if (cho && (X.lan || !coMang())) return { k: "cho" + cho, loai: "warn", chu: cho > 1 ? `${cho} bài đã lưu trên máy, chưa lên máy chủ` : "Đã lưu trên máy, chưa lên máy chủ", phu: chuLoi(X.loi || matMang()), nut: coMang() ? [["Gửi lại", () => ((X.lan = 0), veNhan(), guiCho())]] : [] };
    if (!cho && X.xong && Date.now() - X.xong < 4000) return setTimeout(veNhan, 4100), { k: "xong", loai: "ok", chu: "Đã gửi lên máy chủ", phu: "", nut: [] };
    if (X.moId && (X.cuaSo || X.may)) return { k: "mo" + X.moId, loai: "warn", chu: X.cuaSo ? "Bài này đang mở ở một cửa sổ khác" : `Bài này đang mở ở nơi khác (${X.may})`, phu: "Thầy cô sửa ở một nơi thôi để khỏi lẫn hai bản.", nut: [], x: 1 };
    if (X.them) return { k: "them", loai: "", chu: `Vừa lấy thêm ${X.them} bài soạn ở máy khác`, phu: "", nut: [["Hiện ra", () => location.reload()]], x: 1 };
    if (X.la) return Object.assign({ k: "la", loai: "" }, X.la);
    return null;
  }
  function ve() {
    let v = noiDung();
    if (v && (v.k === X.an || document.documentElement.classList.contains("sb-live"))) v = null;
    let c = u.$("#lbNhan");
    const root = document.documentElement;
    if (!v) return c && (c.remove(), root.style.removeProperty("--lb-h"));
    if (c && c.dataset.k === v.k + v.phu) return;
    if (!c) {
      c = document.createElement("div");
      c.id = "lbNhan";
      c.setAttribute("role", "status");
      c.setAttribute("aria-live", "polite");
      document.body.appendChild(c);
    }
    c.dataset.k = v.k + v.phu;
    c.className = "lb-nhan no-print " + v.loai;
    c.innerHTML = `<i></i><div><b>${u.esc(v.chu)}</b>${v.phu ? `<small>${u.esc(v.phu)}</small>` : ""}</div>${v.nut.map((n, i) => `<button class="btn sm" data-n="${i}">${u.esc(n[0])}</button>`).join("")}${v.x ? `<button class="cn-x" title="Đóng" aria-label="Đóng">×</button>` : ""}`;
    u.$$("[data-n]", c).forEach((b) => (b.onclick = () => v.nut[Number(b.dataset.n)][1]()));
    if (v.x) u.$(".cn-x", c).onclick = () => ((X.an = v.k), ve());
    root.style.setProperty("--lb-h", c.offsetHeight + 10 + "px");
  }

  /* ==================== Gắn vào mọi trang của giáo viên ==================== */
  const coBai = (uid) => {
    try {
      return !!(localStorage.getItem("l360:cho:" + uid) || localStorage.getItem("l360:library"));
    } catch (e) {
      return false;
    }
  };
  let daGan = false;
  async function gan(t) {
    if (!t || L360.xem) return;
    const can = /(studio|giaoan|giaovien|thuvien)\.html/.test(location.pathname);
    const canh = () => {
      if (daGan || L360.isLocal) return;
      daGan = true;
      const thu = () => Kho.dsCho().length && ((X.lan = 0), guiCho());
      addEventListener("online", () => setTimeout(thu, 800));
      addEventListener("offline", veNhan);
      document.addEventListener("visibilitychange", () => !document.hidden && thu());
      if (S().onConnection) S().onConnection((v) => v && thu());
    };
    // Trang không dùng bài soạn: chỉ mở kho khi còn bài chưa gửi hoặc chưa chuyển kho cũ
    if (!can) return void (coBai(t.uid) && setTimeout(() => Kho.mo(t.uid).then(() => (canh(), guiCho())), 1500));
    await Kho.mo(t.uid);
    canh();
    // Trang Dạy học đọc kho trên máy ngay khi dựng: lấy trước bài soạn ở máy khác
    if (/giaovien\.html/.test(location.pathname) && !u.qs("phong")) await Promise.race([dongBo(), doi(3000)]);
    theoStudio();
    setTimeout(() => Kho.dsCho().length && guiCho(), 1200);
  }
  if (L360.Auth) {
    const vao = L360.Auth.requireTeacher, ra = L360.Auth.signOut;
    L360.Auth.requireTeacher = async (...a) => {
      const t = await vao.apply(L360.Auth, a);
      await gan(t);
      return t;
    };
    L360.Auth.signOut = async () => {
      if (!L360.isLocal && Kho.dsCho().length) {
        await Promise.race([guiCho(), doi(4000)]);
        const n = Kho.dsCho().length;
        if (n && !(await u.confirm(`Còn **${n} bài** mới nằm trên máy này, chưa lên máy chủ. Bài vẫn được giữ trên máy và tự gửi khi thầy cô đăng nhập lại ở đúng máy này.`, "Vẫn đăng xuất"))) return;
      }
      return ra();
    };
  }
})();
