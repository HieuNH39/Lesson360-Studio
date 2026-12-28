/* 360° Arena – máy học sinh: phần TÍNH của từng dạng câu.
   Tệp này không đụng màn hình, âm thanh hay đồng hồ nên chạy thử được bằng node (tests/arena/loai.test.js). Phần VẼ nằm ở js/hs/cau.js.
   Muốn đổi mặt mũi của một dạng câu thì chỉ sửa cau.js: vẽ theo M.nhin(), báo việc em làm qua các hàm dưới đây, thế là đáp án gửi đi vẫn đúng khuôn.

   M = HS.Loai.tao(q, { v, ord })        q: câu đã qua A.norm · v: giá trị đang có · ord: thứ tự bày phương án
     M.v        giá trị gửi đi, đúng khuôn của A.ratio; null khi em chưa làm gì
     M.du()     đủ để bấm Trả lời chưa
     M.tam()    giá trị nộp khi hết giờ: phần em đã làm được, "" nếu chưa làm gì
     M.ngay     true: chạm một lần là gửi luôn
     M.so(n)    phím số, n tính từ 0
     M.nhin()   trạng thái để vẽ lúc đang làm
     M.kq({k, es, r})  kết quả từng phần để vẽ phản hồi; k = null khi chưa được lộ đáp án
   Thao tác riêng từng dạng (mọi thao tác trả về true: giá trị đổi · "cam": chỉ đổi thứ em đang cầm · false: không có gì đổi):
     mcq, khaosat, multi   chon(j) · bo([j…]) gạch sẵn · lai(j) vừa chọn sai, được chọn lại
     tf                    chon(ý, "1" | "0")
     dien, essay           go(chữ)
     maytu                 go(ô, chữ)
     sapxep                dua(thẻ, vị trí) · cham(thẻ)
     ghep                  noi(trái, phải) · thao(trái) · chamT(trái) · chamP(phải)
     phanloai              tha(thẻ, nhóm | "?") · chamThe(thẻ) · chamNhom(nhóm) · chamKho()
     chotrong              dien(từ, ô) · chamO(ô) · chamThe(từ)
   Khuôn giá trị: một đáp án "2" · nhiều "0,2" · đúng/sai "10?1" · điền "chữ" · ghép, phân loại, chỗ trống "1,?,0" · sắp xếp "2,0,1" · mây từ "a|b". */
(function () {
  const L360 = window.L360, A = L360.Arena, HS = (L360.HS = L360.HS || {});
  const Loai = (HS.Loai = {}), T = {};
  const CHU = "ABCDEFGH", chu = "abcdefgh";
  const trong = (l) => l.every((x) => x === "?");
  // Chuỗi "1,?,0" → mảng n phần tử, ô lạ hoặc thiếu thành "?"
  const tach = (v, n, toi) => { const a = v == null ? [] : String(v).split(","); return Array.from({ length: n }, (_, i) => (/^\d+$/.test(a[i]) && Number(a[i]) < toi ? String(Number(a[i])) : "?")); };
  const cat = (s, n) => String(s == null ? "" : s).slice(0, n);
  Loai.soCho = (q) => (String(q.q).match(/\[\[\d+\]\]/g) || []).length; // số chỗ trống trong câu

  /* ---------- Chọn phương án: một đáp án, nhiều đáp án, khảo sát ---------- */
  T.mcq = T.multi = T.khaosat = (M, q, o) => {
    const nhieu = q.type === "multi", ord = o.ord && o.ord.length ? o.ord : q.opts.map((_, i) => i), bo = new Set(), lai = new Set();
    const ds = () => String(M.v == null ? "" : M.v).split(",").filter((x) => x !== "").map(Number);
    const ghi = (a) => ((M.v = a.sort((x, y) => x - y).join(",")), true);
    M.ngay = !nhieu;
    M.nhieu = nhieu;
    M.chon = (j) => {
      j = Number(j);
      if (!ord.includes(j) || bo.has(j)) return false;
      if (!nhieu) return ghi([j]);
      const a = ds();
      return ghi(a.includes(j) ? a.filter((x) => x !== j) : a.concat(j));
    };
    M.so = (n) => ord[n] != null && M.chon(ord[n]);
    M.bo = (l) => { l.forEach((j) => bo.add(Number(j))); if (ds().some((j) => bo.has(j))) M.v = ds().filter((j) => !bo.has(j)).join(",") || null; };
    M.lai = (j) => { bo.add(Number(j)); lai.add(Number(j)); M.v = null; };
    M.du = () => ds().length > 0;
    M.nhin = () => { const c = ds(); return { o: ord.map((j, p) => ({ j, p, chu: CHU[p] || String(p + 1), chon: c.includes(j), bo: bo.has(j), lai: lai.has(j) })) }; };
    // kq: ok đúng · no sai · nua: bộ em chọn chưa trúng nhưng chưa được nói rõ ô nào · "" không liên quan. sot: đáp án đúng em bỏ sót
    M.kq = ({ k = null, r = null }) => {
      const c = ds(), d = k == null ? null : String(k).split(",").filter((x) => x !== "").map(Number);
      return { o: ord.map((j, p) => { const em = c.includes(j), dung = !!d && d.includes(j); return { j, p, em, dung, sot: nhieu && dung && !em, kq: d ? (dung ? "ok" : em ? "no" : "") : !em || r == null ? "" : r === 1 ? "ok" : nhieu ? "nua" : "no" }; }) };
    };
  };

  /* ---------- Đúng, Sai từng ý ---------- */
  T.tf = (M, q) => {
    const n = q.opts.length, a = Array.from({ length: n }, (_, i) => (/[01]/.test(String(M.v || "")[i] || "") ? String(M.v)[i] : "?"));
    M.chon = (i, x) => { if (!(i in a) || a[i] === String(x)) return false; a[i] = String(x) === "1" ? "1" : "0"; M.v = a.join(""); return true; };
    M.so = (i) => i in a && M.chon(i, a[i] === "1" ? "0" : "1"); // bấm số của ý: lần đầu là Đúng, bấm lại là Sai
    M.du = () => n > 0 && !a.includes("?");
    M.nhin = () => ({ y: a.map((x, i) => ({ i, chu: chu[i] || String(i + 1), em: x === "?" ? "" : x })) });
    M.kq = ({ k = null, es = null }) => ({ y: a.map((x, i) => ({ i, em: x === "?" ? "" : x, dung: k == null ? "" : String(k)[i], kq: k == null ? "" : x === String(k)[i] ? "ok" : "no", es: (es || [])[i] || "" })) });
  };

  /* ---------- Gõ chữ ---------- */
  T.dien = (M, q) => {
    M.go = (t) => { const x = cat(t, 200); if (x === (M.v || "")) return false; M.v = x; return true; };
    M.du = () => A.fold(M.v) !== "";
    M.nhin = () => ({ chu: M.v || "" });
    M.kq = ({ k = null, r = null }) => ({ em: M.v || "", kq: r == null ? "" : r === 1 ? "ok" : "no", dapAn: k != null && r !== 1 ? A.vText(q, k) : "" });
  };
  T.essay = (M) => {
    M.go = (t) => { const x = cat(t, 5000); if (x === (M.v || "")) return false; M.v = x; return true; };
    M.du = () => !!String(M.v || "").trim();
    M.nhin = () => ({ chu: M.v || "", tu: (String(M.v || "").trim().match(/\S+/g) || []).length });
    M.kq = () => ({ em: M.v || "" });
  };
  T.maytu = (M) => {
    const a = Array.from({ length: 3 }, (_, i) => String(M.v || "").split("|")[i] || "");
    M.go = (i, t) => {
      a[i] = cat(String(t).replace(/\|/g, " "), 30);
      const co = new Set(), v = a.map((x) => x.replace(/\s+/g, " ").trim()).filter((x) => { const f = A.fold(x); return f && !co.has(f) && co.add(f); }).join("|"); // gõ trùng thì chỉ tính một
      if (v === (M.v || "")) return false;
      M.v = v;
      return true;
    };
    M.du = () => !!M.v;
    M.nhin = () => ({ tu: a.slice() });
    M.kq = () => ({ tu: a.slice() });
  };

  /* ---------- Sắp xếp ---------- thứ tự bày ra lúc đầu không bao giờ là thứ tự đúng (A.toPub), nên em phải đổi ít nhất một thẻ mới tính là đã làm */
  T.sapxep = (M, q) => {
    const n = q.opts.length, v0 = String(M.v == null ? "" : M.v).split(",").map(Number), hop = v0.length === n && v0.slice().sort((x, y) => x - y).every((x, i) => x === i) && M.v != null;
    let l = hop ? v0 : q.opts.map((_, i) => i), cam = null;
    if (!hop) M.v = null;
    M.viTri = (j) => l.indexOf(j);
    M.dua = (j, p) => {
      const m = l.filter((x) => x !== j);
      m.splice(Math.max(0, Math.min(n - 1, p)), 0, j);
      cam = null;
      if (m.join() === l.join()) return false;
      l = m;
      M.v = l.join(",");
      return true;
    };
    M.cham = (j) => { if (cam == null) return (cam = j), "cam"; const c = cam; cam = null; return (c !== j && M.dua(c, l.indexOf(j))) || "cam"; };
    M.buong = () => (cam = null);
    M.so = () => false;
    M.du = () => M.v != null;
    M.nhin = () => ({ l: l.slice(), cam });
    M.kq = ({ k = null }) => {
      const d = k == null ? null : String(k).split(",").map(Number), co = M.v != null;
      return { l: l.slice(), dung: d, the: l.map((j, p) => ({ j, p, kq: !d ? "" : co && d[p] === j ? "ok" : "no", em: co ? p + 1 : 0 })) };
    };
  };

  /* ---------- Ghép cặp ---------- mỗi vế phải chỉ nối với một vế trái */
  T.ghep = (M, q) => {
    const n = q.opts.length;
    let l = tach(M.v, n, q.rs.length), cam = null; // cam: { ben: "T" | "P", so }
    const ghi = () => ((M.v = trong(l) ? "" : l.join(",")), true), camT = () => (cam && cam.ben === "T" ? cam.so : null), camP = () => (cam && cam.ben === "P" ? cam.so : null);
    M.noi = (i, j) => { const x = String(j); cam = null; if (l[i] === x) return "cam"; l = l.map((y) => (y === x ? "?" : y)); l[i] = x; return ghi(); };
    M.thao = (i) => { cam = null; if (l[i] === "?") return false; l[i] = "?"; return ghi(); };
    M.chamT = (i) => { if (camP() != null) return M.noi(i, camP()); cam = camT() === i ? null : { ben: "T", so: i }; return "cam"; };
    // Chạm vế phải đã nối thì nhấc đầu sợi đó lên, chạm tiếp chỗ mới là chuyển sang
    M.chamP = (j) => { if (camT() != null) return M.noi(camT(), j); const i = l.indexOf(String(j)); cam = camP() === j ? null : i >= 0 && !cam ? { ben: "T", so: i } : { ben: "P", so: j }; return "cam"; };
    M.buong = () => (cam = null);
    M.so = (j) => { const i = camT() != null ? camT() : l.indexOf("?"); return j < q.rs.length && i >= 0 && M.noi(i, j); };
    M.du = () => n > 0 && !l.includes("?");
    M.nhin = () => ({ l: l.slice(), camT: camT(), camP: camP() });
    M.kq = ({ k = null }) => { const d = k == null ? null : String(k).split(","); return { l: l.slice(), dung: d, cap: l.map((x, i) => ({ i, em: x, dung: d ? d[i] : "", kq: d ? (x === d[i] ? "ok" : "no") : "" })) }; };
  };

  /* ---------- Phân loại thẻ vào nhóm ---------- */
  T.phanloai = (M, q) => {
    const n = q.opts.length, g = q.rs.length;
    let l = tach(M.v, n, g), cam = null;
    M.tha = (i, d) => { const x = d === "?" || !(Number(d) < g) ? "?" : String(d); cam = null; if (l[i] === x) return "cam"; l[i] = x; M.v = trong(l) ? "" : l.join(","); return true; };
    M.chamThe = (i) => { if (cam != null && cam !== i && l[i] !== "?") return M.tha(cam, l[i]); cam = cam === i ? null : i; return "cam"; };
    M.chamNhom = (j) => cam != null && M.tha(cam, j);
    M.chamKho = () => cam != null && l[cam] !== "?" && M.tha(cam, "?");
    M.buong = () => (cam = null);
    M.so = (j) => { const i = cam != null ? cam : l.indexOf("?"); return j < g && i >= 0 && M.tha(i, j); }; // số của nhóm: xếp thẻ đang cầm, không thì thẻ đầu tiên còn lại
    M.du = () => n > 0 && !l.includes("?");
    M.nhin = () => ({ l: l.slice(), cam });
    M.kq = ({ k = null }) => { const d = k == null ? null : String(k).split(","); return { l: l.slice(), dung: d, the: l.map((x, i) => ({ i, em: x, dung: d ? d[i] : "", kq: d ? (x === d[i] ? "ok" : "no") : "" })) }; };
  };

  /* ---------- Kéo từ vào chỗ trống ---------- q.dup: có từ dùng được ở nhiều chỗ */
  T.chotrong = (M, q) => {
    const n = Loai.soCho(q), m = q.opts.length;
    let l = tach(M.v, n, m), cam = null;
    const ghi = () => ((M.v = trong(l) ? "" : l.join(",")), true), het = (j) => !q.dup && l.includes(String(j));
    M.ke = () => (cam != null ? cam : l.indexOf("?")); // chỗ sẽ nhận từ kế tiếp, -1 khi đã kín
    M.dien = (j, k = M.ke()) => { const x = String(j); if (!(k in l) || !(j < m)) return false; cam = null; if (l[k] === x) return "cam"; if (!q.dup) l = l.map((y) => (y === x ? "?" : y)); l[k] = x; return ghi(); };
    M.chamO = (k) => { const co = l[k] !== "?"; cam = k; if (!co) return "cam"; l[k] = "?"; return ghi(); };
    M.chamThe = (j) => !het(j) && M.dien(j);
    M.buong = () => (cam = null);
    M.so = (j) => j < m && M.chamThe(j);
    M.du = () => n > 0 && !l.includes("?");
    M.nhin = () => ({ l: l.slice(), ke: M.ke(), het: q.opts.map((_, j) => het(j)) });
    M.kq = ({ k = null }) => { const d = k == null ? null : String(k).split(","); return { l: l.slice(), dung: d, o: l.map((x, i) => ({ i, em: x, dung: d ? d[i] : "", kq: d ? (x === d[i] ? "ok" : "no") : "" })) }; };
  };

  Loai.tao = (q, o = {}) => {
    const M = { q, loai: q.type, ngay: false, v: o.v == null || o.v === "" ? null : String(o.v) };
    (T[q.type] || T.mcq)(M, q, o);
    M.tam = () => (M.v == null ? "" : M.v);
    return M;
  };
  Loai.ngay = (q) => q.type === "mcq" || q.type === "khaosat";
  Loai.du = (q, v) => Loai.tao(q, { v }).du();
  // Đếm phần đúng để nói cho em biết: { ok, n, ten } hoặc null với dạng không chia phần
  const TEN = { tf: "ý", ghep: "cặp", phanloai: "thẻ", chotrong: "chỗ", sapxep: "vị trí" };
  Loai.dem = (q, k, v) => {
    if (!TEN[q.type] || k == null) return null;
    const x = Loai.tao(q, { v }).kq({ k }), a = x.y || x.cap || x.the || x.o;
    return { ok: a.filter((y) => y.kq === "ok").length, n: a.length, ten: TEN[q.type] };
  };
})();
