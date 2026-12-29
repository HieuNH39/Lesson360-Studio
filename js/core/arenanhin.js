/* 360° Arena – phần TÍNH cho mọi màn của thầy cô (màn chiếu, trang điều khiển). Không đụng tới giao diện.
     V = Nhin.tinh(D, rows)   mọi con số cần để vẽ một phiên: từng bạn, cả lớp, từng câu, mục tiêu, danh hiệu
     Nhin.doi(cu, V)          so hai lần tính liên tiếp: ai vừa trả lời (đúng sai, cộng bao nhiêu), ai vừa vượt lên, ai vừa dẫn đầu
     Nhin.gio(V, D, now)      các đồng hồ, gọi mỗi khi cần
   Thay áo màn hình chỉ sửa phần vẽ (js/core/arenabang.js, js/core/arenaman.js). Tả từng trường: xem chú thích ngay cạnh. */
(function () {
  const L360 = window.L360;
  const u = L360.u;
  const A = L360.Arena;
  const N = (L360.Nhin = {});
  N.YEU = 0.6; // dưới 60 % là câu cần dạy lại
  const lam = (p) => Math.round(p * 100);
  // Đề bài dạng chữ thường, nhớ lại để không bóc HTML mỗi lần vẽ
  const nhoDe = new Map();
  const de = (q) => { const k = q.q || q.mat || ""; if (!nhoDe.has(k)) (nhoDe.size > 600 && nhoDe.clear(), nhoDe.set(k, A.plain(q.q) || A.plain(q.mat) || "Câu có hình")); return nhoDe.get(k); };
  N.muc = (p) => (p == null ? "" : p >= 70 ? "tot" : p >= 50 ? "vua" : "kem");

  /* ---------- Tên ---------- */
  // Tên gọn hai chữ, không trùng trong lớp: "Phương Thảo", bị trùng thì "Phương Thảo (2)" hoặc thêm chữ đầu của họ
  N.ten = (rows) => {
    const o = {}, c = {};
    rows.forEach((r) => ((o[r.uid] = A.short(r.show)), (c[o[r.uid]] = (c[o[r.uid]] || 0) + 1)));
    rows.forEach((r) => { if (c[o[r.uid]] > 1 && r.show !== o[r.uid]) o[r.uid] = `${o[r.uid].replace(/ \(\d+\)$/, "")} ${r.so ? `(${r.so})` : r.show.trim()[0] + "."}`; });
    return o;
  };
  // Tên gọi một chữ cho chỗ hẹp: "Thảo", hoặc "P. Thảo" nếu lớp có hai bạn tên Thảo
  N.goi = (rows) => {
    const g = (r) => String(r.show || "").replace(/ \(\d+\)$/, "").trim().split(/\s+/), c = {}, o = {};
    rows.forEach((r) => { const k = g(r).pop(); c[k] = (c[k] || 0) + 1; });
    rows.forEach((r) => { const w = g(r), k = w[w.length - 1]; o[r.uid] = c[k] > 1 && w.length > 1 ? `${w[w.length - 2][0]}. ${k}${r.so ? ` (${r.so})` : ""}` : k; });
    return o;
  };
  const theoTen = (a, b) => a.goi1.localeCompare(b.goi1, "vi") || a.du.localeCompare(b.du, "vi");

  /* ---------- Rời màn hình ---------- → { lan, tong (ms), cuoi } */
  N.roi = (r, m, now = L360.store.now()) => {
    const l = r.viol.map((v) => (v.back || (r.fin && r.fin > v.t ? r.fin : A.isOver(m) ? v.t : now)) - v.t);
    return { lan: l.length, tong: l.reduce((a, b) => a + Math.max(0, b), 0), cuoi: r.viol.length ? r.viol[r.viol.length - 1].t : 0 };
  };

  /* ================= MỘT PHIÊN ================= */
  N.tinh = (D, rows) => {
    const m = D.meta, st = D.state || {}, cf = m.cfg || {}, khu = A.khu(m), het = A.isOver(m), i = st.i || 0, gv = m.pace === "gv" && m.mode === "toc", ten = N.ten(rows), goi = N.goi(rows), thi = m.mode === "thi";
    const ban = rows.map((r, k) => {
      const T = A.thanh(r, D), t = A.tinhTrang(r, m), x = r.tinh;
      return {
        uid: r.uid, r, // r: dòng gốc của A.board, dùng khi cần chi tiết hơn
        hang: k + 1, // hạng hiện tại (tinh thông: theo độ cao)
        ten: ten[r.uid], goi: goi[r.uid], goi1: goi[r.uid].replace(/^.\. /, ""), du: r.show, av: r.p.av || "~0", vao: r.p.at || 0,
        diem: r.game, toiDa: T.max, thanh: { p: T.p, doan: T.doan }, // doan: [{ i câu, w bề rộng 0..1, p phần điểm đạt 0..1, k 'd' đúng | 'm' một phần | 's' sai | 'c' chờ chấm }]
        chuoi: r.fin || r.done >= m.n ? 0 : r.streak || 0, // số câu đúng liền đang giữ
        dung: r.ok, sai: r.wrong, lam: r.done, n: m.n, dang: Math.min(m.n, r.done + 1),
        tt: t.k, lau: t.lau || 0, // 'lam' | 'roi' đang rời màn hình | 'mat' mất kết nối | 'xong'
        roi: N.roi(r, m), khoa: !!(r.ctl && r.ctl.lock), doi: r.ctl && r.ctl.tm != null ? r.ctl.tm : null,
        gui: gv ? !!(r.items[i] && r.items[i].v != null) : null, // đã gửi câu đang hỏi
        cuoi: r.items.filter((q) => q.v != null).reduce((a, q) => (!a || q.t > a.t ? q : a), null), // câu vừa trả lời
        tinh: x ? { vt: x.vt, p: x.p, vung: x.vung, tong: x.tong, trai: x.trai, dinh: x.dinh, ket: x.ket, sua: x.sua, lai: x.lai, con: x.con } : null // p: độ cao; vung: số câu vững; lai: số lần phải làm lại
      };
    });
    const L = A.caLop(rows, m), cau = A.byQuestion(D, rows).map((c) => {
      const p = c.n ? lam(c.sum / c.n) : null, si = rows.length;
      return { i: c.i, c, de: de(c.q), loai: c.q.type, ks: c.ks, tl: c.tl, n: c.n, p, sau: c.n ? lam((c.sum2 || c.sum) / c.n) : null, dung: si ? c.sum / si : 0, sai: si ? (c.n - c.sum) / si : 0, giay: c.n ? Math.max(1, Math.round(c.ms / c.n / 1000)) : 0, muc: N.muc(p) };
    });
    const cham = cau.filter((c) => c.loai !== "essay" && !c.ks && c.n).sort((a, b) => a.p - b.p || a.i - b.i), C = khu === "tinh" ? A.climb(rows, m) : null;
    return {
      luc: L360.store.now(), // lúc tính: đồng hồ "đang rời" chạy tiếp từ đây
      ma: D.code || "", ten: m.title, khu, thi, gv, nha: m.kind === "home", cd: A.cd(m), n: m.n, i, lop: m.cls || "", si: m.ls ? Object.keys(m.ls).length : 0, giay: cf.paper ? 1 : 0,
      tt: het ? "het" : m.status === "wait" ? "cho" : m.status === "pause" ? "nghi" : "chay",
      ban, // theo hạng
      theoTen: ban.slice().sort(theoTen), // xếp theo tên gọi
      theoVao: ban.slice().sort((a, b) => a.vao - b.vao || (a.uid < b.uid ? -1 : 1)), // ai vào trước đứng trước
      caLop: { dung: L.dung, sai: L.sai, p: L.p, xong: L.xong, N: rows.length }, // dung, sai: 0..1 trên tổng số câu cả lớp phải làm; p: % đúng trên câu đã trả lời
      cau, vuong: cau.filter((c) => c.n >= Math.max(3, rows.length * 0.25) && c.p < 50).sort((a, b) => a.p - b.p).slice(0, 3).map((c) => c.i), // câu cả lớp đang vướng
      kho: cham, // câu có chấm, khó trước
      yeu: cham.filter((c) => c.p < N.YEU * 100), // cần dạy lại
      tinh: C ? { p: lam(C.cls), muc: lam(C.goal), dat: C.ok, dinh: ban.filter((b) => b.tinh.dinh).length, sua: ban.reduce((s, b) => s + b.tinh.sua, 0), lai: ban.reduce((s, b) => s + b.tinh.lai, 0), ben: ban.filter((b) => b.tinh.sua).sort((a, b) => b.tinh.sua - a.tinh.sua).slice(0, 3) } : null,
      giai: het && !thi ? A.awards(rows, m).map((x) => ({ ten: x.ten, tx: x.tx, ban: ban.find((b) => b.uid === x.r.uid) })) : [], // danh hiệu
      kin: thi || cf.lb === false // không cho cả lớp thấy điểm từng bạn
    };
  };

  /* ---------- Vừa có gì đổi ---------- → [{ k:'dap', b, dung (true|false|null một phần), them, i } | { k:'len', b, tu, den } | { k:'dan', b }] */
  N.doi = (cu, V) => {
    if (!cu) return [];
    const o = Object.fromEntries(cu.ban.map((b) => [b.uid, b])), l = [];
    V.ban.forEach((b) => {
      const c = o[b.uid];
      if (!c) return;
      if (b.lam > c.lam || (b.cuoi && c.cuoi && b.cuoi.t > c.cuoi.t)) l.push({ k: "dap", b, i: b.cuoi ? b.cuoi.i : null, dung: b.cuoi && b.cuoi.r === 1 ? true : b.cuoi && b.cuoi.r > 0 ? null : false, them: Math.max(0, b.diem - c.diem) });
      if (b.hang < c.hang && b.diem > c.diem) l.push({ k: "len", b, tu: c.hang, den: b.hang });
      if (b.hang === 1 && c.hang > 1 && b.diem > 0) l.push({ k: "dan", b });
    });
    return l;
  };

  /* ---------- Đồng hồ ---------- → { cau: giây còn lại của câu đang hỏi, tongCau, tran: giây còn lại của cả trận, dem: đếm ngược vào trận } (null khi không có) */
  N.gio = (D, now = L360.store.now()) => {
    const m = D.meta, st = D.state || {}, cf = m.cfg || {}, i = st.i || 0, o = { cau: null, tongCau: 0, tran: null, dem: 0 };
    if (m.pace === "gv" && (st.open || {})[i] === 1) {
      const lim = A.limitOf((D.q || {})[i] || {}, cf);
      if (lim) ((o.tongCau = lim + (Number((st.more || {})[i]) || 0)), (o.cau = Math.min(o.tongCau, Math.max(0, o.tongCau - (now - ((st.at || {})[i] || now)) / 1000))));
    }
    if (Number(cf.total) && st.t0) o.tran = Math.max(0, cf.total * 60 + (Number(st.moreAll) || 0) - (now - Math.max(st.t0, st.go || 0)) / 1000);
    if (m.status === "run" && st.go && !A.isOver(m)) o.dem = Math.max(0, Math.ceil((st.go - now) / 1000));
    return o;
  };
})();
