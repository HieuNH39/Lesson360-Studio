// Chạy bộ tính báo giảng ngoài trình duyệt: node dong_co.js kich_ban.json > ket_qua.json
const fs = require("fs"), vm = require("vm"), path = require("path");
const root = path.join(__dirname, "../..");
const u = { vals: (o) => (o && typeof o === "object" ? Object.values(o) : []), entries: (o) => (o && typeof o === "object" ? Object.entries(o) : []), pad: (n, w = 2) => String(n).padStart(w, "0") };
const w = { L360: { u, store: {} } };
vm.runInNewContext(fs.readFileSync(path.join(root, "js/core/baogiang.js"), "utf8"), { window: w, console, Date, Set, Map, Math, JSON, Object, String, Number, Array, RegExp });
const BG = w.L360.BaoGiang, syl = {};
for (const k of [6, 7, 8, 9, 10, 11, 12]) syl[k] = JSON.parse(fs.readFileSync(path.join(root, `data/baogiang/2026-2027/K${k}.json`), "utf8"));
const sotiet = JSON.parse(fs.readFileSync(path.join(root, "data/baogiang/2026-2027/sotiet.json"), "utf8"));
const out = JSON.parse(fs.readFileSync(process.argv[2], "utf8")).map((c) => {
  const t = Object.assign({}, c.tpl, { from: new Date(c.tpl.from + "T00:00:00") });
  t.rows.forEach((r) => (r.thu = BG.thuOf(r.thu)));
  const r = BG.fill(t, Object.assign({ syl, sotiet }, c.opt));
  return { rows: r.rows.map((o) => [o.out, o.lv, o.flag]), gaps: r.gaps, need: r.need, audit: BG.audit(syl, c.opt.ledger || {}, t.tuan).length };
});
process.stdout.write(JSON.stringify(out));
