/* 360° Arena – nhân vật Tò He (bản khung để các nhóm gộp; hình vẽ tạm, hàm và tham số đã cố định).
   L360.TH.rand(seed) → mã "~…" · doc(ma) → đối tượng · svg(ma,{khung,tt,pha,mau2,co}) · canvas(ma,{…,co}) → Promise<canvas>
   dai(ma,{tt,co,n}) → Promise<{anh,n,w,h,giay,ve(ctx,t,x,y,cao,{lat})}> dải khung hình · song(el,ma,{tt,khung}) → {doi(tt,{giu}),dat(ma),huy()} */
(function () {
  const L360 = window.L360, TH = {};
  const KHE = ["da", "loai", "toc", "mautoc", "mat", "mieng", "ao", "mauao", "mu", "kinh", "lung", "thu", "hieu"];
  const MAX = [12, 14, 20, 12, 12, 10, 36, 12, 32, 10, 20, 14, 15];
  const BOT = ["#E5432D", "#F2A71B", "#2E4FA3", "#8CBF3F", "#7A57C7", "#F07BA0", "#F2703A", "#F1E9DA", "#2B2A3C", "#1FA39A", "#8A5236", "#A9B4C4"];
  TH.TT = ["thuong", "vui", "reo", "buon", "nghi", "chay", "leo", "trong", "ngac"];
  TH.MAU = { da: BOT, mautoc: BOT, mauao: BOT };
  const bam = (s) => { let h = 2166136261; for (const c of String(s)) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0; };
  const xx = (seed) => { let a = seed == null ? (Math.random() * 4294967296) >>> 0 : bam(seed); return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
  TH.ma = (o) => "~" + KHE.map((k) => (o[k] || 0).toString(36)).join("");
  TH.doc = (ma) => {
    if (ma && typeof ma === "object") return ma;
    const c = /^[@~][0-9a-z]+$/.test(ma || "") ? [...ma.slice(1)].map((x) => parseInt(x, 36)) : [], o = {};
    KHE.forEach((k, i) => (o[k] = c[i] >= 0 && c[i] < MAX[i] ? c[i] : 0));
    o.ma = TH.ma(o);
    return o;
  };
  TH.rand = (seed) => { const r = xx(seed), n = (k) => Math.floor(r() * k), o = { da: n(12), mautoc: n(12), toc: n(6), ao: n(2), mauao: n(12) }; if (o.mautoc === o.da) o.mautoc = (o.da + 5) % 12; return TH.ma(o); };
  const KH = { than: "-20 -30 240 300", dau: "20 -20 160 160", ban: "0 -30 200 200" };
  TH.svg = (ma, { khung = "than", tt = "thuong", pha = 0, mau2, co } = {}) => {
    const o = TH.doc(ma), a = BOT[o.da], b = mau2 || BOT[o.mautoc], c = BOT[o.mauao], K = "#241A33", s = Math.sin(pha * Math.PI * 2), vb = KH[khung] || KH.than, [, , w, h] = vb.split(" ").map(Number);
    const y = tt === "reo" || tt === "vui" ? -8 : tt === "chay" || tt === "leo" ? -5 * Math.abs(s) : 0, ch = tt === "chay" || tt === "leo" ? s * 14 : 0, t = tt === "reo" ? -150 : tt === "vui" ? -110 : tt === "trong" ? -70 - s * 30 : 14, t2 = tt === "trong" ? -70 + s * 30 : tt === "nghi" ? -130 : t;
    const mieng = { vui: "M88 100Q100 114 112 100Z", reo: "M86 98Q100 120 114 98Z", buon: "M90 106Q100 98 110 106", ngac: "M95 100a5 6 0 1 0 10 0a5 6 0 1 0 -10 0" }[tt] || "M91 101Q101 108 111 100";
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}" ${co ? `width="${co}" height="${Math.round((co * h) / w)}"` : ""} aria-hidden="true"><ellipse cx="100" cy="252" rx="46" ry="7" fill="rgba(20,8,52,.25)"/><g transform="translate(0 ${y})"><rect x="72" y="${200 - Math.max(0, ch)}" width="24" height="50" rx="11" fill="${b}"/><rect x="104" y="${200 + Math.min(0, ch)}" width="24" height="50" rx="11" fill="${a}"/><g transform="rotate(${t} 66 148)"><rect x="55" y="140" width="21" height="58" rx="10.500" fill="${a}"/></g><g transform="rotate(${-t2} 134 148)"><rect x="124" y="140" width="21" height="58" rx="10.500" fill="${b}"/></g><path d="M66 134H134L142 210Q100 222 58 210Z" fill="${c}" stroke="${c}" stroke-width="8" stroke-linejoin="round"/><path d="M100 34C92 10 108 -8 126 -14C122 0 134 8 120 34Z" fill="${b}"/><rect x="38" y="26" width="124" height="106" rx="50" fill="${a}"/><path d="M40 66C52 30 120 14 158 62C160 40 134 26 100 26S46 36 40 66Z" fill="${b}"/><ellipse cx="78" cy="84" rx="7" ry="10" fill="${K}"/><ellipse cx="122" cy="84" rx="7" ry="10" fill="${K}"/><path d="${mieng}" fill="${/Z/.test(mieng) ? K : "none"}" stroke="${K}" stroke-width="4" stroke-linecap="round"/></g></svg>`;
  };
  const kho = new Map();
  const ve = (ma, op) => { const s = TH.svg(ma, op), im = new Image(); im.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(s); return im.decode().then(() => im); };
  TH.canvas = (ma, op = {}) => {
    const co = Math.round(op.co || 200), k = [TH.doc(ma).ma, op.khung, op.tt, op.pha, op.mau2, co].join("|");
    if (!kho.has(k)) kho.set(k, ve(ma, Object.assign({}, op, { co })).then((im) => { const c = document.createElement("canvas"); c.width = im.naturalWidth; c.height = im.naturalHeight; c.getContext("2d").drawImage(im, 0, 0); return c; }));
    return kho.get(k);
  };
  TH.dai = async (ma, { tt = "chay", co = 200, n = 8 } = {}) => {
    const l = await Promise.all(Array.from({ length: n }, (_, i) => TH.canvas(ma, { tt, co, pha: i / n }))), w = l[0].width, h = l[0].height, anh = document.createElement("canvas");
    anh.width = w * n; anh.height = h; l.forEach((c, i) => anh.getContext("2d").drawImage(c, i * w, 0));
    return { anh, n, w, h, giay: 0.6, ve(x, t, X, Y, cao, { lat } = {}) { const i = Math.floor(((((t / 0.6) % 1) + 1) % 1) * n), r = (cao * w) / h; x.save(); x.translate(X, Y); if (lat) x.scale(-1, 1); x.drawImage(anh, i * w, 0, w, h, -r / 2, -cao * 0.94, r, cao); x.restore(); } };
  };
  TH.song = (el, ma, { tt = "thuong", khung = "than" } = {}) => {
    let c = ma, t = tt, hen = 0;
    const dat = () => (el.innerHTML = TH.svg(c, { tt: t, khung }));
    dat();
    return { doi(x, { giu } = {}) { t = x; dat(); clearTimeout(hen); if (giu) hen = setTimeout(() => { t = "thuong"; dat(); }, giu); }, dat(m) { c = m; dat(); }, huy() { clearTimeout(hen); el.innerHTML = ""; } };
  };
  L360.TH = TH;
})();
