/* Kiểm thử phần tính cho màn chiếu, trang điều khiển (js/core/arenanhin.js), không cần trình duyệt: node tests/arena/nhin.test.js */
const fs = require("fs"), path = require("path"), vm = require("vm"), assert = require("assert");
const G = path.join(__dirname, "../..");
const doc = (f, cx) => vm.runInContext(fs.readFileSync(path.join(G, f), "utf8"), cx, { filename: f });
const cx = vm.createContext({ console, crypto: require("crypto").webcrypto, setTimeout, clearTimeout, setInterval, clearInterval, location: { href: "https://x/arena.html", search: "" }, document: { querySelector: () => null, querySelectorAll: () => [], addEventListener() {}, documentElement: { classList: { add() {} } } }, URL, navigator: { userAgent: "" }, performance });
let GIO = 1e6;
cx.window = cx;
cx.L360 = { store: { now: () => GIO, TS: 0 }, cfg: {} };
cx.addEventListener = () => {};
["js/core/util.js", "js/core/arena.js", "js/core/arenanhin.js"].forEach((f) => doc(f, cx));
const A = cx.L360.Arena, N = cx.L360.Nhin;
A.plain = (x) => String(x || "").replace(/<[^>]+>/g, ""); // bản thật dùng DOMParser của trình duyệt
let n = 0;
const thu = (ten, f) => { f(); n++; console.log("  đạt", ten); };
const J = (x) => JSON.parse(JSON.stringify(x));

const phien = (meta = {}, soCau = 4) => {
  const q = {}, key = {};
  for (let i = 0; i < soCau; i++) ((q[i] = { type: "mcq", q: `Câu số ${i + 1}?`, opts: ["a", "b", "c", "d"], pt: 1, time: 0 }), (key[i] = { k: "0" }));
  return { code: "123456", meta: Object.assign({ title: "Bộ thử", mode: "toc", kind: "live", pace: "hs", status: "run", n: soCau, cfg: Object.assign({ khu: "nhip", cd: "phoden", time: 30, tg: "nhanh" }, meta.cfg) }, Object.assign({}, meta, { cfg: undefined }), {}), q, key, p: {}, on: {}, ans: {}, st: {}, viol: {}, back: {}, done: {}, ctl: {}, state: { t0: 1000 } };
};
const mo = (meta, soCau) => { const D = phien(meta, soCau); D.meta.cfg = Object.assign({ khu: "nhip", cd: "phoden", time: 30, tg: "nhanh" }, (meta || {}).cfg); return D; };
const vao = (D, id, name, at = 1) => { D.p[id] = { name, try: 1, at, av: "~0" }; D.on[id] = { d: 1, t: 1 }; return D; };
const dap = (D, id, i, ok, t, ms = 3000) => { ((D.ans[id] = D.ans[id] || { 1: {} })[1][i] = { v: ok ? "0" : "2", t }); ((D.st[id] = D.st[id] || { 1: {} })[1][i] = t - ms); };
const tinh = (D) => N.tinh(D, A.board(D));

thu("từng bạn: hạng, điểm, thanh, chuỗi, đang làm câu mấy", () => {
  const D = vao(vao(mo(), "e1", "Nguyễn Thu Trang"), "e2", "Lê Gia Bảo", 2);
  dap(D, "e1", 0, 1, 5000); dap(D, "e1", 1, 1, 9000); dap(D, "e2", 0, 0, 6000);
  const V = tinh(D), [a, b] = V.ban;
  assert.deepEqual([a.uid, a.hang, a.dung, a.sai, a.lam, a.dang, a.chuoi], ["e1", 1, 2, 0, 2, 3, 2]);
  assert.deepEqual([b.uid, b.hang, b.dung, b.sai, b.diem, b.chuoi], ["e2", 2, 0, 1, 0, 0]);
  assert.equal(a.thanh.doan.length, 2);
  assert.equal(a.thanh.doan[0].k, "d");
  assert.equal(b.thanh.doan[0].k, "s");
  assert(Math.abs(a.thanh.doan.reduce((s, x) => s + x.w, 0) - 0.5) < 1e-9, "hai trên bốn câu thì nửa thanh");
  assert(a.diem > 0 && a.diem <= a.toiDa * 1.5);
});
thu("cả lớp: phần đúng, phần sai, % đúng, câu vướng, câu cần dạy lại dưới 60 %", () => {
  const D = mo();
  for (let k = 0; k < 10; k++) { vao(D, "h" + k, "Bạn " + k, k); dap(D, "h" + k, 0, k < 9, 5000 + k); dap(D, "h" + k, 1, k < 3, 9000 + k); dap(D, "h" + k, 2, k < 6, 12000 + k); }
  const V = tinh(D);
  assert.equal(V.caLop.p, 60);
  assert(Math.abs(V.caLop.dung - 18 / 40) < 1e-9 && Math.abs(V.caLop.sai - 12 / 40) < 1e-9);
  assert.deepEqual(J(V.vuong), [1]);
  assert.deepEqual(J(V.yeu.map((c) => c.i)), [1]); // câu 60 % không nằm trong danh sách
  assert.deepEqual(J(V.kho.map((c) => c.i)), [1, 2, 0]);
  assert.equal(V.cau[1].giay, 3);
  assert.equal(V.cau[3].p, null);
});
thu("tình trạng: rời màn hình (đang tính giờ), mất kết nối, xong", () => {
  const D = mo();
  ["a", "b", "c"].forEach((x, i) => vao(D, x, "Bạn " + x, i));
  D.viol.a = { v1: { k: "tab", t: GIO - 9000 }, v0: { k: "tab", t: GIO - 60000 } };
  D.back.a = { v0: GIO - 50000 };
  delete D.on.b;
  D.done.c = { 1: GIO - 1000 };
  const V = tinh(D), o = Object.fromEntries(V.ban.map((x) => [x.uid, x]));
  assert.deepEqual([o.a.tt, o.a.lau, o.a.roi.lan, o.a.roi.tong], ["roi", 9000, 2, 19000]);
  assert.equal(o.b.tt, "mat");
  assert.equal(o.c.tt, "xong");
  assert.equal(V.caLop.xong, 1);
});
thu("so hai lần: ai vừa trả lời, cộng bao nhiêu, ai vượt lên, ai dẫn đầu", () => {
  const D = vao(vao(mo(), "e1", "Trang"), "e2", "Bảo", 2);
  dap(D, "e1", 0, 1, 5000);
  const V1 = tinh(D);
  dap(D, "e2", 0, 1, 6000); dap(D, "e2", 1, 1, 8000);
  const V2 = tinh(D), l = N.doi(V1, V2), d = l.find((x) => x.k === "dap");
  assert.deepEqual([d.b.uid, d.dung, d.i], ["e2", true, 1]);
  assert.equal(d.them, V2.ban[0].diem);
  assert(l.some((x) => x.k === "len" && x.tu === 2 && x.den === 1) && l.some((x) => x.k === "dan" && x.b.uid === "e2"));
  assert.equal(N.doi(null, V2).length, 0);
  assert.equal(N.doi(V2, V2).length, 0);
});
thu("tinh thông: độ cao, trại, kẹt câu, đã sửa, mục tiêu cả lớp", () => {
  const D = vao(mo({ cfg: { khu: "tinh", cd: "hoanglien", goal: 80 }, tries: 0, show: 1 }), "e1", "Trang"), n = D.meta.n;
  const lam = (o, ok, t) => dap(D, "e1", o, ok, t);
  lam(0, 1, 2000); lam(1, 0, 3000); lam(2, 1, 4000); lam(1 + n, 0, 5000);
  let b = tinh(D).ban[0];
  assert.deepEqual([b.tinh.vung, b.tinh.tong, b.tinh.ket, b.tinh.dinh], [2, 4, 1, false]);
  lam(1 + 2 * n, 1, 6000); lam(3, 1, 7000);
  b = tinh(D).ban[0];
  assert.deepEqual([b.tinh.vung, b.tinh.sua, b.tinh.lai, b.tinh.dinh, b.tinh.p], [3, 1, 2, false, 7 / 8], "đã sửa đúng nhưng chưa kiểm lại");
  lam(1 + 3 * n, 1, 8000);
  const V = tinh(D);
  b = V.ban[0];
  assert.deepEqual([b.tinh.vung, b.tinh.sua, b.tinh.dinh, b.tinh.ket], [4, 1, true, null]);
  assert.deepEqual([V.tinh.p, V.tinh.muc, V.tinh.dat, V.tinh.dinh, V.tinh.sua, V.tinh.lai], [100, 80, true, 1, 1, 2]);
});
thu("đồng hồ: câu thầy cô dẫn có cộng giờ, cả trận hẹn phút, đếm ngược", () => {
  const D = mo({ pace: "gv" });
  D.state = { t0: 1, i: 1, open: { 1: 1 }, at: { 1: GIO - 10000 }, more: { 1: 15 } };
  let g = N.gio(D);
  assert.deepEqual([g.cau, g.tongCau], [35, 45]);
  const T = mo({ cfg: { khu: "nhip", total: 5 } });
  T.state = { t0: GIO - 60000, go: GIO - 60000, moreAll: 120 };
  assert.equal(N.gio(T).tran, 360);
  T.state.go = GIO + 2500;
  assert.equal(N.gio(T).dem, 3);
});
thu("Phòng Thi và phiên tắt bảng xếp hạng thì không lộ điểm từng bạn", () => {
  assert.equal(tinh(vao(mo({ mode: "thi" }), "e1", "An")).kin, true);
  assert.equal(tinh(vao(mo({ cfg: { khu: "nhip", lb: false } }), "e1", "An")).kin, true);
  assert.equal(tinh(vao(mo(), "e1", "An")).kin, false);
});
thu("tên gọn không trùng; xếp theo tên gọi, theo lúc vào", () => {
  const D = mo();
  vao(D, "a", "Nguyễn Phương Thảo", 3); vao(D, "b", "Trần Phương Thảo", 1); vao(D, "c", "Lê An", 2);
  const V = tinh(D), t = Object.fromEntries(V.ban.map((x) => [x.uid, x.ten]));
  assert.notEqual(t.a, t.b);
  assert.deepEqual(J(V.theoVao.map((x) => x.uid)), ["b", "c", "a"]);
  assert.equal(V.theoTen[0].uid, "c");
});
console.log(`Xong: ${n} phép thử đều đạt.`);
