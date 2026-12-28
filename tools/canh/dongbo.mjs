// Chép số liệu đường lên từ tệp vẽ (tools/canh/<mã>.js: const D = {...}) sang js/core/canh.js, để nhân vật luôn đứng đúng trên cảnh.
//   node tools/canh/dongbo.mjs          chép
//   node tools/canh/dongbo.mjs --kiem   chỉ đối chiếu, lệch thì báo lỗi
import fs from "fs"; import path from "path"; import { fileURLToPath } from "url";
const G = path.dirname(fileURLToPath(import.meta.url)), F = path.join(G, "../../js/core/canh.js"), kiem = process.argv.includes("--kiem");
let s = fs.readFileSync(F, "utf8"); const a = s.indexOf("  const DUONG = {"), b = s.indexOf("\n  };", a) + 5, cu = new Function(s.slice(a, b) + "\nreturn DUONG")(); let doi = 0;
for (const id of Object.keys(cu)) {
  const f = path.join(G, id + ".js"); if (!fs.existsSync(f)) continue;
  const t = fs.readFileSync(f, "utf8"), i = t.indexOf("  const D = {"), j = t.indexOf("\n  };", i) + 5; if (i < 0) continue;
  const m = new Function(t.slice(i, j) + "\nreturn D")(); if (JSON.stringify(m) !== JSON.stringify(cu[id])) { doi++; cu[id] = m; console.log(id, kiem ? "LỆCH" : "đã chép"); }
}
if (kiem) { console.log(doi ? "✗ đường lên lệch cảnh" : "✓ đường lên khớp cảnh"); process.exit(doi ? 1 : 0); }
const dong = (o) => JSON.stringify(o).replace(/"(\w+)":/g, "$1:").replace(/\b0\./g, ".");
s = s.slice(0, a) + "  const DUONG = {\n" + Object.entries(cu).map(([k, v]) => `    ${k}: ${dong(v)}`).join(",\n") + "\n  };" + s.slice(b);
fs.writeFileSync(F, s); console.log("xong", doi);
