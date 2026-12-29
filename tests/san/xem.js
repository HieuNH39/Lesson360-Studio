/* Dữ liệu giả cho tests/san/xem.html. window.DAT({b, e, h, …}) đổi cảnh mà không tải lại trang. */
(async () => {
  const L = window.L360, u = L.u, q = new URLSearchParams(location.search), P = Object.fromEntries(q), tro = P.tro || "trongtran", vai = P.vai || "chieu", nDoi = Number(P.doi || 4), N = Number(P.n || 28);
  const TEN = ["Hoài An", "Tuấn Minh", "Minh Châu", "Thuỳ Dương", "Bảo Anh", "Gia Huy", "Khánh Linh", "Đức Anh", "Ngọc Hà", "Quang Huy", "Hà My", "Nhật Nam", "Phương Thảo", "Việt Hoàng", "Thanh Trúc", "Hải Đăng", "Mai Phương", "Trung Kiên", "Diệu Linh", "Anh Tú", "Thu Hà", "Minh Quân", "Bích Ngọc", "Hoàng Long", "Yến Nhi", "Tiến Dũng", "Lan Anh", "Quốc Bảo"];
  for (const m of (await (await fetch("arenachieu.html")).text()).matchAll(/src="(js\/(?:tohe\/[^"]+|core\/(?:tohe|anhsang)\.js[^"]*))"/g)) await u.loadScript(m[1]);
  const cau = await (await fetch("tests/san/cau.json")).json(), D = { q: {}, key: {}, p: {}, on: {}, ctl: {}, ans: {}, san: { c: {}, ph: {}, nh: {}, kq: {}, r: {}, do: {} }, state: { open: {}, at: {} }, meta: { status: "run", n: cau.length, tries: 1, cls: "10A2", cfg: Object.assign({ khu: "san", tro, team: nDoi, time: 30, exp: true, tf: "bo" }, JSON.parse(P.cfg || "{}")) } };
  const A = L.Arena; let gio0 = Date.now(), e0 = 0, chay = P.chay === "1", t0 = performance.now();
  cau.forEach((c, i) => { const { key, exp, ...x } = c; D.q[i] = x; D.key[i] = { k: key, e: exp || "" }; });
  const T0 = 1.8e12, gio = () => T0 + e0 * 1000 + (chay ? performance.now() - t0 : 0), rd = (s) => (u.hash(String(s)) % 1000) / 1000;
  for (let i = 0; i < N; i++) { const id = "hs" + String(i).padStart(2, "0") + "abcdefghijkl"; D.p[id] = { name: TEN[i % TEN.length], av: L.TH.rand("lop" + i), try: 1 }; D.on[id] = { t: T0, d: 1 }; if (nDoi) D.ctl[id] = { tm: i % nDoi }; }
  const IDS = Object.keys(D.p), lay = (d) => { const p = String(d).replace(/^arena\/s\/[^/]+\/?/, ""); return p ? u.get(D, p) : D; };
  L.store = { TS: T0, now: gio, get: async (d) => lay(d), set: async () => {}, update: async () => {}, on: (d, cb) => { const f = () => cb(lay(d)); f(); const h = setInterval(f, 400); return () => clearInterval(h); }, onSlow: (d, cb) => (cb(lay(d)), () => {}), auth: { user: { uid: IDS[0] } }, light: false };
  L.A_paper = true; const Tr = await L.San.nap(tro, vai === "may" ? "may" : "chieu");
  const san = {};
  // Trống Trận: dựng một hiệp đủ số liệu
  san.trongtran = (o) => {
    const h = Number(o.h || 0), NN = Number(o.N || 6), i = Number(o.i == null ? h % cau.length : o.i), n = nDoi, tin = Array.from({ length: n }, (_, k) => (k * 5 + h) % 18), giu = (o.giu || "-1,-1,-1,-1,-1"), a = Number(o.a == null ? h % 5 : o.a);
    IDS.forEach((id, j) => { const tm = j % n, dung = rd(id + i) < 0.66; if (i >= 0 && o.b !== "mo" && !(o.b === "hoi" && rd(id + "x") > 0.6)) { const k = D.key[i].k, nO = (D.q[i].opts || []).length || 4; D.ans[id] = { 1: { [i]: { v: dung ? String(k) : String((Number(k) + 1 + Math.floor(rd(id) * (nO - 1))) % nO), t: T0 } } }; D.san.c[id] = { [i]: rd(id + "c") < 0.6 ? 1 : 0 }; } (D.san.ph[h] = D.san.ph[h] || {})[tm] = Object.assign((D.san.ph[h] || {})[tm] || {}, { [id]: Math.floor(rd(id + h) * 3) }); (D.san.nh[h] = D.san.nh[h] || {})[tm] = Object.assign((D.san.nh[h] || {})[tm] || {}, { [id]: String(45 + Math.floor(rd(id + "n") * 55)) }); });
    const s = { b: o.b === "mo" ? "hoi" : o.b, h, N: NN, i, a, t: T0, d: 30, tin: tin.join(), dt: Array.from({ length: n }, (_, k) => IDS[k].slice(0, 10)).join(), giu, cong: Array.from({ length: n }, (_, k) => 60 + ((k * 37) % 90)).join(), qn: Array.from({ length: n }, (_, k) => `${10 + k * 3}/${4 + (k % 3)}/7`).join() };
    if (o.c) s.c = 1;
    if (o.b === "danh" && Number(o.e) > 10) { const w = Number(o.w || 0), sq = [43, 38, 46, 34].slice(0, n), st = [20, 10, 20, 0].slice(0, n), sn = [16, 14, 12, 13].slice(0, n), S0 = sq.map((x, k) => x + st[k] + sn[k]); if (w >= 0) sq[w] += Math.max(0, Math.max(...S0) - S0[w] + 3); const S1 = sq.map((x, k) => x + st[k] + sn[k]), gm = giu.split(","); gm[a] = w; s.lc = "0,1,2,0"; s.kq = { w, s: S1.join(), sq: sq.join(), st: st.join(), sn: sn.join(), l: "0,1,2,0", q: "12,10,14,9", nh: "80,70,60,66", gm: gm.join(), cm: s.cong, a }; }
    return s;
  };
  window.DAT = (o) => { o = Object.assign({}, P, o); e0 = Number(o.e || 0); t0 = performance.now(); chay = o.chay == 1; if (o.b === "cho") D.state.san = null; else D.state.san = (san[tro] || (window.SAN_GIA || {})[tro])(o, { D, IDS, T0, nDoi, rd, cau, L }); D.state.i = D.state.san ? D.state.san.i : 0; if (D.state.san && D.state.san.i >= 0) D.state.open[D.state.san.i] = D.state.san.b === "hoi" ? 1 : 2; if (window.TRO) window.TRO.capNhat(); };
  window.D_ = D; DAT({});
  const el = document.getElementById("tro"); document.body.classList.add(vai);
  const o = vai === "may" ? { ma: "x", uid: IDS[Number(P.em || 0)], lay: () => ({ meta: D.meta, state: D.state, p: D.p[IDS[Number(P.em || 0)]], ctl: D.ctl[IDS[Number(P.em || 0)]] || {} }) } : { ma: "x", lay: () => D };
  window.TRO = await L.San.mo(el, vai, o); document.title = "xong";
})().catch((e) => { console.error(e); document.title = "LỖI " + e.message; });
