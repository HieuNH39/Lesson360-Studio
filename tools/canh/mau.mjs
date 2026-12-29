// Kiểm bảng màu chủ đề: tương phản chữ (WCAG); dải màu phiến đáp án (mau.phieu) không mang sắc đỏ, hồng, xanh lá và khác hẳn màu đúng, sai (CIEDE2000).
//   node tools/canh/mau.mjs
import fs from "fs";
import vm from "vm";
import path from "path";
import { fileURLToPath } from "url";
const goc = path.join(path.dirname(fileURLToPath(import.meta.url)), "../..");
const w = { document: { currentScript: null }, addEventListener() {}, matchMedia: null }; w.window = w;
vm.runInNewContext(fs.readFileSync(path.join(goc, "js/core/canh.js"), "utf8"), w);
const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255), lin = (v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
const Y = (h) => { const [r, g, b] = rgb(h).map(lin); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
const tp = (a, b) => { const x = Y(a), y = Y(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
const lab = (h) => { const [r, g, b] = rgb(h).map(lin), f = (t) => (t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116); const X = f((0.4124 * r + 0.3576 * g + 0.1805 * b) / 0.95047), y = f(0.2126 * r + 0.7152 * g + 0.0722 * b), Z = f((0.0193 * r + 0.1192 * g + 0.9505 * b) / 1.08883); return [116 * y - 16, 500 * (X - y), 200 * (y - Z)]; };
const de = (p, q) => { const [L1, a1, b1] = lab(p), [L2, a2, b2] = lab(q), R = Math.PI / 180, C1 = Math.hypot(a1, b1), C2 = Math.hypot(a2, b2), Cb = (C1 + C2) / 2, G = 0.5 * (1 - Math.sqrt(Cb ** 7 / (Cb ** 7 + 25 ** 7))), A1 = a1 * (1 + G), A2 = a2 * (1 + G), c1 = Math.hypot(A1, b1), c2 = Math.hypot(A2, b2), h = (x, y) => { const v = Math.atan2(y, x) / R; return v < 0 ? v + 360 : v; }, h1 = h(A1, b1), h2 = h(A2, b2); let dh = h2 - h1; if (dh > 180) dh -= 360; if (dh < -180) dh += 360; const dL = L2 - L1, dC = c2 - c1, dH = 2 * Math.sqrt(c1 * c2) * Math.sin((dh * R) / 2), Lm = (L1 + L2) / 2, Cm = (c1 + c2) / 2; let hm = (h1 + h2) / 2; if (Math.abs(h1 - h2) > 180) hm += hm < 180 ? 180 : -180; const T = 1 - 0.17 * Math.cos((hm - 30) * R) + 0.24 * Math.cos(2 * hm * R) + 0.32 * Math.cos((3 * hm + 6) * R) - 0.2 * Math.cos((4 * hm - 63) * R), SL = 1 + (0.015 * (Lm - 50) ** 2) / Math.sqrt(20 + (Lm - 50) ** 2), SC = 1 + 0.045 * Cm, SH = 1 + 0.015 * Cm * T, RT = -2 * Math.sqrt(Cm ** 7 / (Cm ** 7 + 25 ** 7)) * Math.sin(60 * Math.exp(-(((hm - 275) / 25) ** 2)) * R); return Math.sqrt((dL / SL) ** 2 + (dC / SC) ** 2 + (dH / SH) ** 2 + RT * (dC / SC) * (dH / SH)); };
let xau = 0;
for (const c of w.L360.Canh.ds()) {
  const m = c.mau, k = [["chu/phien", m.chu, m.phien, 7], ["chu2/phien", m.chu2, m.phien, 4.5], ...m.o.map((o, i) => ["chu/o" + "ABCD"[i], m.chu, o, 4.8]), ["chu/dung", m.chu, m.dung, 4.8], ["chu/sai", m.chu, m.sai, 4.8], ["chuNhan/nhan", m.chuNhan, m.nhan, 4.8], ["nhan/phien", m.nhan, m.phien, 4.5], ["dungS/phien", m.dungS, m.phien, 4.5], ["saiS/phien", m.saiS, m.phien, 4.5]];
  const dai = Array.from({ length: 9 }, (_, i) => "#" + [1, 3, 5].map((j) => Math.round(parseInt(m.phieu[0].slice(j, j + 2), 16) * (1 - i / 8) + parseInt(m.phieu[1].slice(j, j + 2), 16) * (i / 8)).toString(16).padStart(2, "0")).join(""));
  const sac = dai.map((h) => { const [, A, B] = lab(h), C = Math.hypot(A, B), g = (Math.atan2(B, A) * 180) / Math.PI; return [C, g < 0 ? g + 360 : g]; }), kd = Math.min(...dai.map((o) => Math.min(de(o, m.dung), de(o, m.sai)))), tr = Math.min(...dai.map((o) => tp("#FFFFFF", o)));
  const loi = k.filter(([, a, b, g]) => tp(a, b) < g).map(([t, a, b, g]) => `${t}=${tp(a, b).toFixed(2)}<${g}`);
  if (tr < 4.5) loi.push("chữ trắng trên phiến " + tr.toFixed(2)); if (kd < 14) loi.push("phiến giống đúng/sai " + kd.toFixed(0));
  const lac = sac.find(([C, g]) => C > 11 && !((g > 58 && g < 100) || (g > 185 && g < 315))); if (lac) loi.push("phiến lạc sắc đỏ, hồng hoặc xanh lá, góc " + lac[1].toFixed(0));
  xau += loi.length;
  console.log(c.id.padEnd(10), "nhỏ nhất", Math.min(...k.map(([, a, b]) => tp(a, b))).toFixed(2), "· trắng trên phiến", tr.toFixed(2), "· khác đúng/sai", kd.toFixed(0), loi.length ? "✗ " + loi.join(" · ") : "✓");
}
process.exit(xau ? 1 : 0);
