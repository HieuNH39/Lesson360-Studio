/* Bản đang sửa của trang Ảnh, PDF → Word: lưu ngay trên máy (IndexedDB "l360-anhword"), mỗi tài khoản chỉ thấy bản của mình.
   ban: thẻ tóm tắt để liệt kê { ma, gv, ten, luc, trang[], … } · chu: văn bản { ma, doc } · anh: ảnh trang gốc để đối chiếu, khoá "mã bản|mã trang" */
(function () {
  const L360 = window.L360;
  const GIU = 12; // số bản gần nhất giữ lại cho mỗi tài khoản
  let dbp = null;
  const moDb = () =>
    dbp ||
    (dbp = new Promise((ok, loi) => {
      if (!window.indexedDB) return loi(new Error("Trình duyệt không cho lưu trên máy"));
      const h = setTimeout(() => loi(new Error("Kho trên máy không trả lời")), 6000);
      const q = indexedDB.open("l360-anhword", 1);
      q.onupgradeneeded = () => {
        q.result.createObjectStore("ban", { keyPath: "ma" });
        q.result.createObjectStore("chu", { keyPath: "ma" });
        q.result.createObjectStore("anh");
      };
      q.onsuccess = () => {
        clearTimeout(h);
        const d = q.result;
        d.onversionchange = () => (d.close(), (dbp = null));
        d.onclose = () => (dbp = null);
        ok(d);
      };
      q.onerror = () => (clearTimeout(h), loi(q.error || new Error("IndexedDB")));
    }).catch((e) => {
      dbp = null;
      throw e;
    }));
  async function lam(ngan, che, fn) {
    const d = await moDb();
    return new Promise((ok, loi) => {
      let t, r;
      try {
        t = d.transaction(ngan, che);
        r = fn((n) => t.objectStore(n));
      } catch (e) {
        dbp = null;
        return loi(e);
      }
      t.oncomplete = () => ok(r && "result" in r ? r.result : undefined);
      t.onerror = t.onabort = () => loi(t.error || new Error("IndexedDB"));
    });
  }
  const cua = (ma) => IDBKeyRange.bound(`${ma}|`, `${ma}|\uffff`);
  const ds = async (gv) => ((await lam(["ban"], "readonly", (k) => k("ban").getAll())) || []).filter((x) => x.gv === gv).sort((a, b) => b.luc - a.luc);
  const xoa = (ma) => lam(["ban", "chu", "anh"], "readwrite", (k) => (k("ban").delete(ma), k("chu").delete(ma), void k("anh").delete(cua(ma))));
  L360.BanWord = {
    ds,
    xoa,
    mo: async (ma) => {
      const ban = await lam(["ban"], "readonly", (k) => k("ban").get(ma)), chu = await lam(["chu"], "readonly", (k) => k("chu").get(ma));
      return ban && chu ? { ban, doc: chu.doc } : null;
    },
    luu: (ban, doc) => lam(["ban", "chu"], "readwrite", (k) => (k("ban").put(ban), void k("chu").put({ ma: ban.ma, doc }))),
    luuAnh: (ma, trang, buf) => lam(["anh"], "readwrite", (k) => void k("anh").put(buf, `${ma}|${trang}`)),
    anh: (ma, trang) => lam(["anh"], "readonly", (k) => k("anh").get(`${ma}|${trang}`)),
    /** Bỏ các bản cũ nhất, chỉ giữ GIU bản gần đây */
    don: async (gv) => {
      for (const x of (await ds(gv)).slice(GIU)) await xoa(x.ma);
    },
    GIU
  };
})();
