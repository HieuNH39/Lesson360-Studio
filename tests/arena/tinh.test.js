/* Kiểm thử phần tính của 360° Arena (không cần trình duyệt): node tests/arena/tinh.test.js */
const fs = require("fs"), path = require("path"), vm = require("vm"), assert = require("assert");
const G = path.join(__dirname, "../..");
const doc = (f, cx) => vm.runInContext(fs.readFileSync(path.join(G, f), "utf8"), cx, { filename: f });
const cx = vm.createContext({ console, crypto: require("crypto").webcrypto, setTimeout, clearTimeout, setInterval, clearInterval, location: { href: "https://x/arena.html", search: "" }, document: { querySelector: () => null, querySelectorAll: () => [], addEventListener() {}, documentElement: { classList: { add() {} } } }, URL, navigator: { userAgent: "" }, performance });
cx.window = cx;
cx.L360 = { store: { now: () => 1e6, TS: 0 }, cfg: {} };
cx.addEventListener = () => {};
doc("js/core/util.js", cx);
doc("js/core/arena.js", cx);
const A = cx.L360.Arena, gan = (a, b, t) => assert(Math.abs(a - b) < 1e-6, `${t}: ${a} khác ${b}`);
let n = 0;
const thu = (ten, f) => { f(); n++; console.log("  đạt", ten); };

const mcq = (o = {}) => Object.assign({ type: "mcq", q: "?", opts: ["a", "b", "c", "d"], pt: 1, time: 0 }, o);
const phien = (meta, soCau, them = {}) => {
  const q = {}, key = {};
  for (let i = 0; i < soCau; i++) ((q[i] = mcq()), (key[i] = { k: "0" }));
  return Object.assign({ code: "123456", meta: Object.assign({ mode: "toc", kind: "live", pace: "hs", status: "run", n: soCau, cfg: {} }, meta), q, key, p: { e1: { name: "Nguyễn An", try: 1, at: 1 } }, ans: {}, st: {} }, them);
};
// ds: [[câu, đúng?], …] theo thứ tự làm → ans đúng quy ước ô = i + n·k
const lam = (D, id, ds, t0 = 1000) => {
  const k = {}, a = {};
  ds.forEach(([i, ok], j) => { const l = (k[i] = (k[i] == null ? -1 : k[i]) + 1); a[A.o(i, l, D.meta.n)] = { v: ok ? "0" : "2", t: t0 + j * 1000 }; });
  D.ans[id] = { 1: a };
  return D;
};

thu("khu của phiên mới, phiên cũ, Phòng Thi", () => {
  assert.equal(A.khu({ mode: "toc", cfg: { khu: "tinh" } }), "tinh");
  assert.equal(A.khu({ mode: "toc", cfg: { khu: "san", tro: "vuan" } }), "san");
  assert.equal(A.khu({ mode: "toc", cfg: { kc: "dinh" } }), "tinh");
  ["dua", "trum", "kho", "keoco", "xay", "dat", "tranh", undefined].forEach((kc) => assert.equal(A.khu({ mode: "toc", cfg: { kc } }), "nhip"));
  assert.equal(A.khu({ mode: "thi", cfg: {} }), "thi");
  assert.equal(A.tenKhu({ mode: "toc", khu: "san", tro: "vuan" }), "Vụ án 0 giờ");
});
const TINH = { cfg: { khu: "tinh" } }, bay = (n) => Array.from({ length: n }, (_, i) => i);
thu("Tinh thông: đúng ngay lần đầu là vững; sai thì đứng yên hoặc tụt nhẹ, không dưới trại", () => {
  const D = lam(phien(TINH, 8), "e1", [[0, 1], [1, 1], [2, 0]]);
  let T = A.tinh(D, "e1");
  assert.deepEqual([T.dung, T.vung, T.lai, T.tong], [2, 2, 1, 8]);
  gan(T.p, 0.25, "độ cao");
  gan(T.vt, 0.25, "sai ở đúng trại 25% thì đứng yên");
  assert.equal(T.trai, 1);
  lam(D, "e1", [[0, 1], [1, 1], [2, 1], [3, 0]]);
  T = A.tinh(D, "e1");
  assert(T.vt < 3 / 8 && T.vt > 0.25, "sai một lần thì tụt nhẹ: " + T.vt);
  lam(D, "e1", [[0, 1], [1, 1], [2, 1], [3, 0], [3, 0], [3, 0], [3, 0], [3, 0]]);
  T = A.tinh(D, "e1");
  assert(T.vt >= 0.25, "sai nhiều vẫn được trại giữ");
  assert.equal(T.ket, 3);
  assert.equal(T.lai, 5);
});
thu("Tinh thông: sai thì chính câu đó quay lại ngay; đúng rồi được kiểm lại ở chốt sau", () => {
  const D = phien(TINH, 8), o = bay(8), hang = (ds) => (lam(D, "e1", ds), [...A.hangTinh(o, A.tinh(D, "e1").kq, D)]), nhan = (i) => A.nhanTinh(A.tinh(D, "e1").cau[i]);
  assert.deepEqual(JSON.parse(JSON.stringify(A.doan(o))), [[0, 1], [2, 3], [4, 5], [6, 7]]);
  const ds = [[0, 1], [1, 1], [2, 0]];
  assert.deepEqual(hang(ds), [2, 3, 4, 5, 6, 7]);
  assert.equal(nhan(2), "Lần 2");
  ds.push([2, 0]);
  assert.equal(hang(ds)[0], 2);
  assert.equal(nhan(2), "Lần 3");
  ds.push([2, 1]);
  assert.deepEqual(hang(ds), [3, 4, 5, 2, 6, 7], "câu 3 được hỏi lại ở cuối đoạn sau");
  let T = A.tinh(D, "e1");
  assert.deepEqual([T.dung, T.vung, T.sua, T.lai], [3, 2, 1, 2]);
  gan(T.p, 5 / 16, "sửa đúng thì bước lên nửa bước");
  assert.deepEqual([...T.con], [2]);
  ds.push([3, 1], [4, 1], [5, 1]);
  assert.deepEqual(hang(ds), [2, 6, 7]);
  assert.equal(nhan(2), "Kiểm lại");
  ds.push([2, 0]);
  assert.deepEqual(hang(ds), [2, 6, 7]);
  assert.equal(nhan(2), "Lần 2");
  ds.push([2, 1]);
  assert.deepEqual(hang(ds), [6, 7, 2], "trượt lần kiểm lại thì kiểm lại ở chốt sau nữa");
  ds.push([6, 1], [7, 1]);
  assert.deepEqual(hang(ds), [2]);
  assert.equal(A.lichTinh(o, A.tinh(D, "e1").kq, D).kiem.length, 1);
  assert(!A.tinh(D, "e1").dinh, "còn câu chưa kiểm lại thì chưa lên đỉnh");
  ds.push([2, 1]);
  assert.deepEqual(hang(ds), []);
  T = A.tinh(D, "e1");
  assert(T.dinh && T.vt === 1 && T.p === 1);
  assert.equal(T.luc, 1000 * ds.length);
  const r = A.board(D)[0];
  assert.deepEqual([r.ok, r.fix, r.d10, r.first.ok, r.items[2].lan], [8, 1, 10, 7, 6]);
});
thu("Tinh thông: sai ở đoạn cuối thì kiểm lại ở chặng cuối trước khi lên đỉnh", () => {
  const D = lam(phien(TINH, 4), "e1", [[0, 1], [1, 1], [2, 0], [2, 1], [3, 0], [3, 1]]), L = A.lichTinh(bay(4), A.tinh(D, "e1").kq, D);
  assert.deepEqual([...L.hang], [2, 3]);
  assert.deepEqual([L.doan, L.tong], [2, 2]);
});
thu("Tinh thông: chia đoạn", () => {
  assert.deepEqual([1, 2, 5, 6, 7, 8, 15, 16, 24, 25, 60].map(A.soDoan), [1, 2, 2, 3, 3, 4, 4, 5, 5, 6, 6]);
  for (let n = 1; n < 61; n++) { const d = A.doan(bay(n)), l = d.map((x) => x.length); assert.equal(l.reduce((a, b) => a + b, 0), n); assert(Math.max(...l) - Math.min(...l) <= 1, "đoạn lệch nhau quá một câu"); }
});
thu("Tinh thông: chạy thử 400 em ngẫu nhiên, lịch luôn đúng luật và luôn về đích", () => {
  let hat = 7; const ng = () => (hat = (hat * 16807) % 2147483647) / 2147483647;
  for (let v = 0; v < 400; v++) {
    const n = 1 + Math.floor(ng() * 30), D = phien(TINH, n), ord = bay(n).sort(() => ng() - 0.5), kq = [], p = 0.35 + ng() * 0.6, tt = {}, hoi = {};
    let cao = 0, truoc = null, doan = 0;
    for (let b = 0; ; b++) {
      assert(b < 4000, "không về đích");
      const L = A.lichTinh(ord, kq, D);
      if (!L.hang.length) break;
      assert(L.doan >= doan, "đoạn không lùi"); doan = L.doan;
      assert.equal(new Set(L.hang).size, L.hang.length, "hàng không lặp câu");
      const i = L.hang[0], d = ng() < p;
      if (truoc) assert.equal(i, truoc.i, "sai thì đúng câu đó quay lại");
      if (tt[i] === 2) assert(L.doan > hoi[i] || L.doan === L.tong, "kiểm lại phải ở chốt sau (hoặc chặng cuối)");
      assert(tt[i] !== 3, "câu vững không hỏi lại");
      kq.push({ i, r: d ? 1 : 0, t: b }); truoc = d ? null : { i };
      tt[i] = d ? (tt[i] === 1 ? 2 : 3) : 1; if (tt[i] === 2) hoi[i] = L.doan;
      lam(D, "e1", kq.map((x) => [x.i, x.r]));
      if (b % 7 === 0) { const T = A.tinh(D, "e1"); assert(T.p >= cao - 1e-9, "độ cao thật không giảm"); cao = T.p; assert(T.vt <= T.p + 1e-9 && T.vt >= A.TRAI[T.trai] - 1e-9); }
    }
    assert(A.tinh(D, "e1").dinh, "hết hàng là lên đỉnh");
  }
});
thu("Tinh thông: tự luận, khảo sát không cản đường lên đỉnh", () => {
  const D = phien(TINH, 3);
  D.q[1] = { type: "essay", q: "?", opts: [] };
  D.q[2] = { type: "khaosat", q: "?", opts: ["a", "b"] };
  D.ans.e1 = { 1: { 0: { v: "0", t: 1 }, 1: { v: "bài viết", t: 2 }, 2: { v: "1", t: 3 } } };
  const T = A.tinh(D, "e1");
  assert.equal(T.tong, 1);
  assert(T.dinh);
  assert.equal(A.hangTinh(bay(3), T.kq, D).length, 0);
});
thu("Tinh thông: hết ô thì sang lượt kế, vẫn gộp đủ", () => {
  const D = phien(TINH, 3);
  D.p.e1.try = 2;
  D.ans.e1 = { 1: { 0: { v: "0", t: 1 }, 1: { v: "2", t: 2 }, 2: { v: "2", t: 3 } }, 2: { 1: { v: "0", t: 4 }, 2: { v: "0", t: 5 }, 4: { v: "0", t: 6 }, 5: { v: "0", t: 7 } } };
  const T = A.tinh(D, "e1");
  assert.equal(T.vung, 3);
  assert.equal(T.sua, 2);
  assert.equal(A.board(D)[0].ok, 3);
});
thu("Phiên Leo đỉnh cũ (mỗi vòng một lượt, đúng một lần là xong) vẫn tính đúng", () => {
  const D = phien({ cfg: { kc: "dinh", va: 99 } }, 3);
  D.p.e1.try = 2;
  D.ans.e1 = { 1: { 0: { v: "0", t: 1 }, 1: { v: "2", t: 2 }, 2: { v: "2", t: 3 }, 501: { v: "0", t: 4 } }, 2: { 2: { v: "0", t: 5 } } };
  const r = A.board(D)[0];
  assert.equal(r.tinh.vung, 3);
  assert(r.tinh.dinh && r.tinh.p === 1);
});
thu("thanh điểm: đoạn xanh theo điểm đạt, câu sai là đoạn đỏ, phần còn lại trống", () => {
  const D = phien({ cfg: { khu: "nhip", time: 20 } }, 4);
  D.q[3].pt = 2;
  D.st.e1 = { 1: { 0: 0, 1: 10000, 2: 40000 } };
  D.ans.e1 = { 1: { 0: { v: "0", t: 1 }, 1: { v: "1", t: 12000 }, 2: { v: "0", t: 50000 } } };
  const r = A.board(D)[0], T = A.thanh(r, D);
  assert.equal(T.max, 5000);
  assert.deepEqual([...T.doan.map((x) => x.k)], ["d", "s", "d"]);
  gan(T.con, 0.4, "câu chưa làm (hệ số 2) chiếm 2/5 thanh");
  gan(T.doan[0].w, 0.2, "mỗi câu hệ số 1 chiếm 1/5");
  assert(T.doan[2].p < T.doan[0].p, "trả lời chậm thì đoạn xanh ngắn hơn");
  assert(T.p > 0 && T.p <= 0.4);
  const L = A.caLop([r], D.meta);
  gan(L.dung, 0.5, "phần đúng của lớp");
  gan(L.sai, 0.25, "phần sai của lớp");
  assert.equal(L.p, 67);
});
thu("không tính giờ: câu đúng lấp đầy đoạn của mình", () => {
  const D = phien({ cfg: { khu: "nhip", tg: "khong", time: 30 } }, 2);
  D.ans.e1 = { 1: { 0: { v: "0", t: 5 } } };
  gan(A.thanh(A.board(D)[0], D).p, 0.5, "đúng 1/2 câu");
});
thu("L22: hai em trùng tên được đánh số theo thứ tự vào", () => {
  const D = phien({ cfg: { khu: "nhip" } }, 2, { p: { b: { name: "nguyễn  an", try: 1, at: 5 }, a: { name: "Nguyễn An", try: 1, at: 2 }, c: { name: "Bình", try: 1, at: 3 } } });
  const t = Object.fromEntries(A.board(D).map((r) => [r.uid, r.name]));
  assert.equal(t.a, "Nguyễn An");
  assert.equal(t.b, "nguyễn  an (2)");
  assert.equal(t.c, "Bình");
});
thu("L26: phần trăm tính trên tất cả câu, làm 1/4 câu thì 25%", () => {
  const D = phien({ cfg: { khu: "nhip" }, status: "end" }, 4);
  D.ans.e1 = { 1: { 0: { v: "0", t: 5 } } };
  const r = A.board(D)[0];
  assert.equal(r.acc, 100);
  assert.equal(A.phanTram(r), 25);
});
console.log(`Xong: ${n} phép thử đều đạt.`);
