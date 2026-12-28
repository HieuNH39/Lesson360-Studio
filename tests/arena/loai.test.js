/* Kiểm thử phần tính của mọi dạng câu trên máy học sinh (không cần trình duyệt): node tests/arena/loai.test.js
   Mỗi dạng: em thao tác ngẫu nhiên hàng nghìn lần, giá trị gửi đi phải đúng khuôn, và kết quả từng phần vẽ cho em xem phải khớp A.ratio (hàm chấm của máy giáo viên). */
const fs = require("fs"), path = require("path"), vm = require("vm"), assert = require("assert");
const G = path.join(__dirname, "../.."), cx = vm.createContext({ console, crypto: require("crypto").webcrypto, setTimeout, clearTimeout, setInterval, clearInterval, location: { href: "https://x/arenachoi.html", search: "" }, document: { querySelector: () => null, querySelectorAll: () => [], addEventListener() {}, documentElement: { classList: { add() {} } } }, URL, navigator: { userAgent: "" }, performance });
cx.window = cx;
cx.L360 = { store: { now: () => 1e6, TS: 0 }, cfg: {} };
cx.addEventListener = () => {};
// A.plain, A.clean cần bộ đọc HTML của trình duyệt: ở đây chỉ cần bỏ thẻ
cx.DOMParser = class { parseFromString(s) { const t = String(s).replace(/<[^>]*>/g, "").replace(/&lt;/g, "<").replace(/&amp;/g, "&"); return { body: { textContent: t, childNodes: [{ nodeType: 3, nodeValue: t }] } }; } };
["js/core/util.js", "js/core/arena.js", "js/hs/loai.js"].forEach((f) => vm.runInContext(fs.readFileSync(path.join(G, f), "utf8"), cx, { filename: f }));
const A = cx.L360.Arena, L = cx.L360.HS.Loai;
let n = 0, hat = 7;
const thu = (ten, f) => { f(); n++; console.log("  đạt", ten); };
const nn = (m) => ((hat = (hat * 1103515245 + 12345) % 2147483648), Math.floor((hat / 2147483648) * m)); // số ngẫu nhiên lặp lại được
const bang = (a, b, t) => assert.deepStrictEqual(JSON.parse(JSON.stringify(a)), b, t);
const cau = (o) => A.norm(Object.assign({ q: "?", pt: 1 }, o));
const gan = (a, b, t) => assert(Math.abs(a - b) < 1e-9, `${t}: ${a} khác ${b}`);
// Đưa câu của giáo viên qua đúng đường của phiên thật: xáo trộn, tách đáp án
const phat = (q) => { const { pub, k } = A.toPub(A.norm(Object.assign(A.blank(q.type), q))); return { q: A.norm(pub), k }; };
const dem = (l) => l.filter((x) => x.kq === "ok").length;

thu("một đáp án: chạm là gửi, đổi ý được, phím số đi theo thứ tự đang bày", () => {
  const q = cau({ type: "mcq", opts: ["a", "b", "c", "d"] }), M = L.tao(q, { ord: [2, 0, 3, 1] });
  assert(M.ngay && !M.du() && M.v === null && M.tam() === "");
  assert.equal(M.so(0), true); assert.equal(M.v, "2");
  assert.equal(M.chon(1), true); assert.equal(M.v, "1");
  assert.equal(M.so(7), false); assert.equal(M.chon(9), false); assert.equal(M.v, "1");
  bang(M.nhin().o.map((x) => [x.chu, x.j, x.chon]), [["A", 2, false], ["B", 0, false], ["C", 3, false], ["D", 1, true]]);
  bang(M.kq({ k: "2", r: 0 }).o.map((x) => x.kq), ["ok", "", "", "no"]);
  bang(M.kq({ r: 0 }).o.map((x) => x.kq), ["", "", "", "no"], "chưa được lộ đáp án thì chỉ đánh dấu ô em chọn");
});
thu("một đáp án: gạch sẵn 50:50, chọn lại sau khi sai", () => {
  const q = cau({ type: "mcq", opts: ["a", "b", "c", "d"] }), M = L.tao(q);
  M.bo([1, 3]);
  assert.equal(M.chon(1), false); assert.equal(M.so(3), false); assert.equal(M.v, null);
  M.lai(0);
  assert.equal(M.chon(0), false); assert.equal(M.chon(2), true); assert.equal(M.v, "2");
  bang(M.nhin().o.map((x) => [x.bo, x.lai]), [[true, true], [true, false], [false, false], [true, false]]);
});
thu("nhiều đáp án: bật tắt, thứ tự luôn tăng dần, chấm trọn bộ", () => {
  const q = cau({ type: "multi", opts: ["a", "b", "c", "d"] }), M = L.tao(q, { ord: [3, 2, 1, 0] });
  M.chon(3); M.chon(0); assert.equal(M.v, "0,3"); assert(M.du());
  M.chon(3); assert.equal(M.v, "0"); M.chon(0); assert.equal(M.v, ""); assert(!M.du());
  M.chon(2); M.bo([2]); assert.equal(M.v, null, "gạch sẵn phương án đang chọn thì bỏ chọn luôn");
  const N = L.tao(q, { v: "0,1" });
  bang(N.kq({ k: "0,3", r: 0 }).o.map((x) => [x.kq, x.sot]), [["ok", false], ["no", false], ["", false], ["ok", true]]);
  bang(N.kq({ r: 0 }).o.map((x) => x.kq), ["nua", "nua", "", ""], "chưa lộ đáp án thì không được chỉ ô nào sai");
  for (let i = 0; i < 2000; i++) {
    const k = [0, 1, 2, 3].filter(() => nn(2)).join(",") || "1", X = L.tao(q);
    for (let j = nn(7); j >= 0; j--) X.chon(nn(4));
    const o = X.kq({ k, r: A.ratio("multi", k, X.v) }).o;
    assert.equal(A.ratio("multi", k, X.v || ""), o.every((x) => x.em === x.dung) ? 1 : 0);
  }
});
thu("đúng/sai: đủ ý mới gửi được, hết giờ thì nộp phần đã làm", () => {
  const q = cau({ type: "tf", opts: ["a", "b", "c", "d"], key: "1010" }), M = L.tao(q);
  M.chon(1, "0"); assert.equal(M.v, "?0??"); assert(!M.du()); assert.equal(M.tam(), "?0??");
  assert.equal(M.so(1), true); assert.equal(M.v[1], "1"); M.so(1); assert.equal(M.v[1], "0");
  assert.equal(M.so(5), false); assert.equal(M.chon(1, "0"), false);
  M.chon(0, "1"); M.chon(2, 1); M.chon(3, 1); assert(M.du()); assert.equal(M.v, "1011");
  gan(A.ratio("tf", "1010", M.v, "bo"), 0.5, "đúng 3 ý theo cách tính của Bộ");
  gan(A.ratio("tf", "1010", "?0??", "bo"), 0.1, "đúng 1 ý");
  bang(L.dem(q, "1010", "1011"), { ok: 3, n: 4, ten: "ý" });
  for (let i = 0; i < 2000; i++) {
    const k = Array.from({ length: 4 }, () => nn(2)).join(""), X = L.tao(q);
    for (let j = nn(8); j >= 0; j--) X.chon(nn(4), nn(2));
    const y = X.kq({ k }).y;
    gan(A.ratio("tf", k, X.v, "deu"), dem(y) / 4, "từng ý");
    assert.equal(X.du(), !X.v.includes("?"));
    assert.equal(L.tao(q, { v: X.v }).v, X.v, "nạp lại giá trị cũ");
  }
});
thu("điền khuyết: chấm như máy giáo viên, chỉ gõ dấu thì chưa tính là trả lời", () => {
  const { q, k } = phat({ type: "dien", q: "Niên hiệu?", opts: ["Quang Trung", "vua Quang Trung"] }), M = L.tao(q);
  M.go(" . "); assert(!M.du()); M.go("  quang  trung. "); assert(M.du());
  assert.equal(A.ratio("dien", k, M.v), 1); assert.equal(M.kq({ k, r: 1 }).dapAn, ""); assert.equal(M.kq({ k, r: 1 }).kq, "ok");
  M.go("Gia Long"); assert.equal(A.ratio("dien", k, M.v), 0); assert.equal(M.kq({ k, r: 0 }).dapAn, "Quang Trung / vua Quang Trung");
  M.go("x".repeat(900)); assert.equal(M.v.length, 200);
  const S = phat({ type: "dien", q: "pi?", opts: ["3,14"] }); assert.equal(A.ratio("dien", S.k, "3.14"), 1);
});
thu("sắp xếp: phải đổi ít nhất một thẻ, kéo tới đâu đúng tới đó", () => {
  for (let i = 0; i < 1500; i++) {
    const { q, k } = phat({ type: "sapxep", q: "Xếp", opts: ["a", "b", "c", "d", "e"].slice(0, 2 + nn(4)) }), m = q.opts.length, M = L.tao(q);
    assert(!M.du() && M.v === null && M.tam() === "", "chưa đụng vào thì chưa phải câu trả lời");
    assert(A.ratio("sapxep", k, M.nhin().l.join(",")) < 1, "thứ tự bày ra không được là đáp án");
    for (let j = nn(8); j >= 0; j--) nn(2) ? M.dua(nn(m), nn(m)) : (M.cham(nn(m)), M.cham(nn(m)));
    if (M.v == null) continue;
    assert.equal(M.v.split(",").map(Number).sort((a, b) => a - b).join(), q.opts.map((_, x) => x).join(), "không mất thẻ nào");
    gan(A.ratio("sapxep", k, M.v), dem(M.kq({ k }).the) / m, "từng vị trí");
    assert.equal(L.tao(q, { v: M.v }).v, M.v);
    // Xếp theo đáp án thì phải đúng hết
    k.split(",").map(Number).forEach((j, p) => M.dua(j, p));
    assert.equal(A.ratio("sapxep", k, M.v), 1);
  }
  const M = L.tao(cau({ type: "sapxep", opts: ["a", "b", "c"] }), { v: "0,0,2" }); assert.equal(M.v, null, "giá trị hỏng thì bỏ");
});
thu("ghép cặp: một đầu chỉ một sợi, nhấc lên nối lại được, khớp chấm điểm", () => {
  const q0 = cau({ type: "ghep", opts: ["a", "b", "c"], rs: ["x", "y", "z"] }), M = L.tao(q0);
  M.chamT(0); M.chamP(2); assert.equal(M.v, "2,?,?"); M.chamP(1); M.chamT(1); assert.equal(M.v, "2,1,?");
  M.noi(2, 1); assert.equal(M.v, "2,?,1", "vế phải chuyển sang sợi mới"); assert(!M.du());
  assert.equal(M.chamP(2), "cam"); assert.equal(M.nhin().camT, 0, "chạm vế phải đã nối là nhấc sợi"); M.chamP(0); assert.equal(M.v, "0,?,1");
  assert.equal(M.so(2), true); assert.equal(M.v, "0,2,1"); assert(M.du()); assert.equal(M.so(0), false, "đã nối hết thì phím số không đổi gì");
  M.thao(0); M.thao(1); M.thao(2); assert.equal(M.v, ""); assert.equal(M.tam(), "");
  for (let i = 0; i < 1500; i++) {
    const m = 2 + nn(4), { q, k } = phat({ type: "ghep", q: "Ghép", opts: ["a", "b", "c", "d", "e"].slice(0, m), rs: ["1", "2", "3", "4", "5"].slice(0, m) }), X = L.tao(q);
    for (let j = nn(12); j >= 0; j--) [() => X.noi(nn(m), nn(m)), () => X.thao(nn(m)), () => X.chamT(nn(m)), () => X.chamP(nn(m)), () => X.so(nn(m))][nn(5)]();
    const d = (X.v || "").split(",").filter((x) => x && x !== "?");
    assert.equal(new Set(d).size, d.length, "không có hai sợi vào một chỗ");
    gan(A.ratio("ghep", k, X.v || ""), dem(X.kq({ k }).cap) / m, "từng cặp");
    k.split(",").forEach((j, z) => X.noi(z, Number(j)));
    assert.equal(A.ratio("ghep", k, X.v), 1);
  }
});
thu("phân loại: cầm thả, trả về kho, khớp chấm điểm", () => {
  const q0 = cau({ type: "phanloai", opts: ["a", "b", "c"], rs: ["g", "h"] }), M = L.tao(q0);
  assert.equal(M.chamNhom(0), false, "chưa cầm thẻ thì chạm nhóm không có gì"); M.chamThe(1); assert.equal(M.chamNhom(1), true); assert.equal(M.v, "?,1,?");
  M.chamThe(0); M.chamThe(1); assert.equal(M.v, "1,1,?", "đang cầm thẻ mà chạm thẻ đã xếp là bỏ chung nhóm");
  M.chamThe(1); assert.equal(M.chamKho(), true); assert.equal(M.v, "1,?,?"); assert.equal(M.so(0), true); assert.equal(M.v, "1,0,?"); M.so(1); assert(M.du()); assert.equal(M.so(5), false);
  for (let i = 0; i < 1500; i++) {
    const m = 2 + nn(7), g = 2 + nn(3), { q, k } = phat({ type: "phanloai", q: "Xếp", opts: Array.from({ length: m }, (_, x) => "t" + x), rs: Array.from({ length: g }, (_, x) => "g" + x), key: Array.from({ length: m }, () => nn(g)).join(",") }), X = L.tao(q);
    for (let j = nn(14); j >= 0; j--) [() => X.tha(nn(m), nn(3) ? nn(g) : "?"), () => X.chamThe(nn(m)), () => X.chamNhom(nn(g)), () => X.chamKho(), () => X.so(nn(g))][nn(5)]();
    gan(A.ratio("phanloai", k, X.v || ""), dem(X.kq({ k }).the) / m, "từng thẻ");
    k.split(",").forEach((d, z) => X.tha(z, d));
    assert.equal(A.ratio("phanloai", k, X.v), 1);
  }
});
thu("chỗ trống: điền lần lượt, rút ra, từ dùng nhiều chỗ, khớp chấm điểm", () => {
  const { q: q0, k: k0 } = phat({ type: "chotrong", q: "Năm [[1771]] ở [[Tây Sơn]] đánh [[Xiêm]]", opts: ["Thanh", "1789"] }), M = L.tao(q0);
  assert.equal(L.soCho(q0), 3); assert.equal(q0.opts.length, 5);
  const d = k0.split(",").map(Number);
  M.chamThe(d[0]); M.chamThe(d[1]); assert.equal(M.v, `${d[0]},${d[1]},?`); assert.equal(M.chamThe(d[0]), false, "từ đã dùng thì hết");
  M.chamO(0); assert.equal(M.v, `?,${d[1]},?`); M.dien(d[2], 0); M.dien(d[2], 2); assert.equal(M.v, `?,${d[1]},${d[2]}`, "kéo sang chỗ khác thì chỗ cũ trống ra");
  assert.equal(M.nhin().ke, 0); M.chamThe(d[0]); assert(M.du()); assert.equal(M.chamThe(d[1]), false); assert.equal(A.ratio("chotrong", k0, M.v), 1);
  const D = phat({ type: "chotrong", q: "[[la]] chia [[la]] nhân [[ba]]", opts: ["bốn"] }); assert(D.q.dup); const N = L.tao(D.q); D.k.split(",").forEach((x) => N.chamThe(Number(x))); assert.equal(A.ratio("chotrong", D.k, N.v), 1, "một từ điền hai chỗ");
  for (let i = 0; i < 1500; i++) {
    const { q, k } = phat({ type: "chotrong", q: "[[a]] [[b]] [[c]] [[d]]".slice(0, 6 * (1 + nn(4)) - 1), opts: ["e", "f"] }), c = L.soCho(q), m = q.opts.length, X = L.tao(q);
    for (let j = nn(12); j >= 0; j--) [() => X.dien(nn(m), nn(c)), () => X.chamO(nn(c)), () => X.chamThe(nn(m)), () => X.so(nn(m))][nn(4)]();
    const l = (X.v || "").split(",").filter((x) => x && x !== "?"); assert.equal(new Set(l).size, l.length);
    gan(A.ratio("chotrong", k, X.v || ""), dem(X.kq({ k }).o) / c, "từng chỗ");
  }
});
thu("tự luận, khảo sát, đám mây từ: không chấm, gõ trùng chỉ tính một", () => {
  const E = L.tao(cau({ type: "essay" })); E.go("  "); assert(!E.du()); E.go("Quân Tây Sơn\nđi nhanh"); assert(E.du()); assert.equal(E.nhin().tu, 5); assert.equal(A.ratio("essay", "", E.v), null);
  E.go("a".repeat(9000)); assert(E.v.length <= 6000);
  const K = L.tao(cau({ type: "khaosat", opts: ["a", "b"] })); assert(K.ngay); K.so(1); assert.equal(K.v, "1"); assert.equal(A.ratio("khaosat", "", K.v), null); bang(K.kq({}).o.map((x) => x.kq), ["", ""]);
  const T = L.tao(cau({ type: "maytu" })); T.go(0, " Anh  hùng "); T.go(1, "anh hùng"); T.go(2, "áo|vải"); assert.equal(T.v, "Anh hùng|áo vải"); T.go(0, ""); assert.equal(T.v, "anh hùng|áo vải"); assert(T.v.length <= 400);
});
thu("mọi giá trị gửi đi đều qua được luật Firebase (chuỗi, tối đa 400 kí tự trừ tự luận)", () => {
  const ds = [["mcq", { opts: ["a", "b"] }], ["multi", { opts: Array(8).fill("x") }], ["tf", { opts: Array(8).fill("x") }], ["ghep", { opts: Array(8).fill("x"), rs: Array(8).fill("y") }], ["phanloai", { opts: Array(20).fill("x"), rs: Array(6).fill("y") }], ["sapxep", { opts: Array(12).fill("x") }]];
  ds.forEach(([t, o]) => { const M = L.tao(cau(Object.assign({ type: t }, o))); for (let j = 0; j < 200; j++) M.so(nn(8)) || (M.tha && M.tha(nn(20), nn(6))) || (M.dua && M.dua(nn(12), nn(12))); assert(typeof M.tam() === "string" && M.tam().length <= 400, t); });
});
console.log(`Xong ${n} nhóm kiểm thử dạng câu.`);
