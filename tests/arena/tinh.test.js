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
thu("Tinh thông: đúng thì lên, sai thì tụt nhẹ, không dưới trại", () => {
  const D = lam(phien({ cfg: { khu: "tinh" } }, 8), "e1", [[0, 1], [1, 1], [2, 0]]);
  let T = A.tinh(D, "e1");
  gan(T.p, 2 / 8, "đã vững");
  gan(T.vt, 0.25, "sai ở đúng trại 25% thì đứng yên");
  assert.equal(T.trai, 1);
  lam(D, "e1", [[0, 1], [1, 1], [2, 1], [3, 0]]);
  T = A.tinh(D, "e1");
  assert(T.vt < 3 / 8 && T.vt > 0.25, "sai một câu thì tụt nhẹ: " + T.vt);
  lam(D, "e1", [[0, 1], [1, 1], [2, 1], [3, 0], [4, 0], [5, 0], [6, 0], [7, 0]]);
  T = A.tinh(D, "e1");
  gan(T.vt, 0.25, "sai nhiều vẫn được trại giữ");
  assert.deepEqual([...T.con], [3, 4, 5, 6, 7]);
  assert.equal(T.ket, null);
});
thu("Tinh thông: câu sai sửa đúng thì vững, về đích", () => {
  const D = lam(phien({ cfg: { khu: "tinh" } }, 4), "e1", [[0, 0], [1, 1], [2, 1], [3, 1], [0, 0], [0, 1]]);
  const T = A.tinh(D, "e1");
  assert.equal(T.vung, 4);
  assert.equal(T.sua, 1);
  assert(T.dinh && T.vt === 1);
  assert.equal(T.luc, 6000);
  assert.equal(T.cau[0].lan, 3);
  const r = A.board(D)[0];
  assert.equal(r.ok, 4);
  assert.equal(r.fix, 1);
  assert.equal(r.d10, 10);
  assert.equal(r.first.ok, 3);
  assert.equal(r.items[0].lan, 3);
});
thu("Tinh thông: kẹt câu nào", () => {
  const D = lam(phien({ cfg: { khu: "tinh" } }, 4), "e1", [[0, 0], [1, 1], [2, 0], [3, 1], [0, 0]]);
  const T = A.tinh(D, "e1");
  assert.equal(T.ket, 0);
  assert.deepEqual([...T.con], [2, 0]);
});
thu("Tinh thông: tự luận, khảo sát không cản đường lên đỉnh", () => {
  const D = phien({ cfg: { khu: "tinh" } }, 3);
  D.q[1] = { type: "essay", q: "?", opts: [] };
  D.q[2] = { type: "khaosat", q: "?", opts: ["a", "b"] };
  D.ans.e1 = { 1: { 0: { v: "0", t: 1 }, 1: { v: "bài viết", t: 2 }, 2: { v: "1", t: 3 } } };
  const T = A.tinh(D, "e1");
  assert.equal(T.tong, 1);
  assert(T.dinh);
});
thu("Tinh thông: hết ô thì sang lượt kế, vẫn gộp đủ", () => {
  const D = phien({ cfg: { khu: "tinh" } }, 3);
  D.p.e1.try = 2;
  D.ans.e1 = { 1: { 0: { v: "0", t: 1 }, 1: { v: "2", t: 2 }, 2: { v: "2", t: 3 } }, 2: { 1: { v: "0", t: 4 }, 2: { v: "0", t: 5 } } };
  const T = A.tinh(D, "e1");
  assert.equal(T.vung, 3);
  assert.equal(T.sua, 2);
  assert.equal(A.board(D)[0].ok, 3);
});
thu("Phiên Leo đỉnh cũ (mỗi vòng một lượt) vẫn tính đúng", () => {
  const D = phien({ cfg: { kc: "dinh", va: 99 } }, 3);
  D.p.e1.try = 2;
  D.ans.e1 = { 1: { 0: { v: "0", t: 1 }, 1: { v: "2", t: 2 }, 2: { v: "2", t: 3 }, 501: { v: "0", t: 4 } }, 2: { 2: { v: "0", t: 5 } } };
  const r = A.board(D)[0];
  assert.equal(r.tinh.vung, 3);
  assert(r.tinh.dinh);
});
thu("hàng câu: câu sai quay lại sau vài câu, đúng thì ra khỏi hàng", () => {
  const D = phien({ cfg: { khu: "tinh" } }, 7), ord = [0, 1, 2, 3, 4, 5, 6];
  lam(D, "e1", [[0, 0]]);
  assert.deepEqual([...A.hangTinh(ord, A.tinh(D, "e1").kq, D)], [1, 2, 3, 4, 0, 5, 6]);
  lam(D, "e1", [[0, 0], [1, 1], [2, 0]]);
  assert.deepEqual([...A.hangTinh(ord, A.tinh(D, "e1").kq, D)], [3, 4, 0, 5, 2, 6]);
  lam(D, "e1", [[0, 0], [1, 1], [2, 1], [3, 1], [4, 1], [0, 1], [5, 1], [6, 0]]);
  assert.deepEqual([...A.hangTinh(ord, A.tinh(D, "e1").kq, D)], [6]);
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
