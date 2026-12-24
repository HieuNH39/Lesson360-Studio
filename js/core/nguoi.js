/* Người mẫu hoạt hình: lưới thân, mặt, tóc nắn từ mẫu VRoid (giấy phép CC0) về vóc dáng "ba đầu", xương khớp mềm; quần áo vẽ bằng mã trên rập vải.
   Dữ liệu ở assets/nguoi/*.bin và *.webp, sinh bằng tools/nguoi. */
(function () {
  const L360 = window.L360, NG = (L360.NG = {});
  let T = null;
  const kho = {}, V = "?v=" + (window.L360_NG || "1"), GOC = "assets/nguoi/";
  const K = { DAU: [0, 0.4, 0.02], CO: [0, 0.3, 0], NGUC: [0, 0.02, 0], VAI: [0.055, 0.235, 0], TAY: [0.255, 0.205, 0], DT1: 0.4, DT2: 0.36, DUI: [0.135, -0.5, 0], GOI: [0.125, -0.96, 0.02], CHAN: [0.12, -1.43, -0.02] };
  NG.K = K;
  /* ---------- Nạp ---------- */
  const doc = (buf) => {
    const dv = new DataView(buf), n = dv.getUint32(4, true), h = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 8, n))), o0 = 8 + n;
    const lay = (k) => { const a = h.a[k]; if (!a) return null; const C = { uint16: Uint16Array, int16: Int16Array, uint8: Uint8Array, int8: Int8Array, uint32: Uint32Array }[a[0]]; return new C(buf, o0 + a[2], a[3]); };
    const g = new T.BufferGeometry(), N = h.n, p = lay("P"), P = new Float32Array(N * 3), u = lay("U"), U = new Float32Array(N * 2);
    for (let i = 0; i < N; i++) { for (let k = 0; k < 3; k++) P[i * 3 + k] = p[i * 4 + k] * h.r + h.lo[k]; for (let k = 0; k < 2; k++) U[i * 2 + k] = (u[i * 2 + k] / 65535) * (h.uh[k] - h.ul[k]) + h.ul[k]; }
    g.setAttribute("position", new T.BufferAttribute(P, 3)); g.setAttribute("uv", new T.BufferAttribute(U, 2));
    g.setAttribute("normal", new T.BufferAttribute(lay("N"), 4, true));
    if (h.a.J) { g.setAttribute("skinIndex", new T.BufferAttribute(lay("J"), 4)); g.setAttribute("skinWeight", new T.BufferAttribute(lay("W"), 4, true)); }
    if (h.a.X) g.setAttribute("aX", new T.BufferAttribute(lay("X"), 1, true));
    const M = [], ten = {};
    Object.keys(h.a).filter((k) => /^M_.*_i$/.test(k)).forEach((k) => { const t = k.slice(2, -2), ix = lay(k), d = lay("M_" + t + "_d"), D = new Float32Array(N * 3); for (let i = 0; i < ix.length; i++) for (let q = 0; q < 3; q++) D[ix[i] * 3 + q] = d[i * 4 + q] / 8000; ten[t] = M.length; M.push(new T.BufferAttribute(D, 3)); });
    if (M.length) { g.morphAttributes.position = M; g.morphTargetsRelative = true; g.userData.ten = ten; }
    g.setIndex(new T.BufferAttribute(lay("T"), 1));
    if (h.vung) g.userData.vung = h.vung;
    g.boundingSphere = new T.Sphere(new T.Vector3(0, 0, 0), 4);
    return g;
  };
  const tai = (k, f) => (kho[k] ? kho[k] : (kho[k] = { p: f().then((v) => (kho[k].v = v)) }));
  NG.luoi = (t) => tai("L" + t, () => fetch(GOC + t + ".bin" + V).then((r) => { if (!r.ok) throw new Error(t); return r.arrayBuffer(); }).then(doc));
  NG.anh = (t) => tai("A" + t, () => new Promise((ok, loi) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => loi(new Error(t)); i.src = GOC + t + ".webp" + V; }));
  const co = (x) => x.v;
  /* ---------- Chất liệu ---------- */
  const SK = `#include <common>
    #include <skinning_pars_vertex>
    #include <morphtarget_pars_vertex>`;
  const TH = `#include <beginnormal_vertex>
      #include <skinbase_vertex>
      #include <skinnormal_vertex>
      #include <begin_vertex>
      #include <morphtarget_vertex>
      #ifdef BAY
        if (uMu > 0.) { vec3 q1 = transformed - vec3(0., .90, 0.); float r1 = length(q1 * vec3(1., .96, .96)); transformed -= normalize(q1) * max(r1 - .505, 0.) * smoothstep(uMu - .12, uMu + .12, transformed.y); }
        float k = aX * aX; transformed += uBay * k; transformed.x += sin(uT * 2.1 + position.y * 5. + position.x * 3.) * .018 * k; transformed.z += cos(uT * 1.7 + position.y * 4.) * .014 * k;
      #endif
      #include <skinning_vertex>`;
  const VS = SK + `
    varying vec2 vU; varying vec3 vN, vP, vQ; 
    #ifdef BAY
      attribute float aX; uniform vec3 uBay; uniform float uT, uMu;
    #endif
    void main(){ vU = uv; vQ = position;
      ${TH}
      vec4 w = modelMatrix * vec4(transformed, 1.); vP = w.xyz; vN = normalize(mat3(modelMatrix) * objectNormal); gl_Position = projectionMatrix * viewMatrix * w; }`;
  const FS = `varying vec2 vU; varying vec3 vN, vP, vQ; uniform sampler2D uMap; uniform vec3 uDe, uDay2; uniform float uKg; uniform vec3 uMau, uTo, uL, uLc, uVi, uC0, uC1, uC2; uniform float uNg, uV, uNen, uMo, uMem, uBong;
    void main(){ vec4 t = texture2D(uMap, vU); 
      #ifdef CAT
        if (t.a < .5) discard;
      #endif
      vec3 c = t.rgb * uMau; float a = t.a * uMo;
      #ifdef TOC
        float g = t.r; c = mix(uC0, uC1, smoothstep(.10, .66, g)); c = mix(c, uC2, smoothstep(.74, 1.02, g) * .75);
      #endif
      #ifdef GIAY
        float q = abs(abs(vQ.x) - .115), de = smoothstep(-1.565, -1.560, vQ.y); 
        if (uKg > .5) { c = mix(c, uDay2, smoothstep(.205, .213, vQ.z)); float d1 = smoothstep(.045, .040, q) * smoothstep(.02, .03, vQ.z) * smoothstep(.185, .175, vQ.z); c = mix(c, uDay2, d1 * smoothstep(.45, .6, abs(sin(vQ.z * 95.)))); c = mix(c, uDay2, smoothstep(.014, .010, abs(vQ.y + 1.545 - (vQ.z + .1) * .16)) * smoothstep(.05, .06, q) * step(vQ.z, .12)); }
        c = mix(uDe, c, de);
      #endif
      #ifdef PHANG
        gl_FragColor = vec4(c * uLc * uNen, a);
      #else
      vec3 n = normalize(vN), v = normalize(cameraPosition - vP);
      #ifdef HAI
        if (!gl_FrontFacing) n = -n;
      #endif
      float d = dot(n, uL), s1 = smoothstep(uNg - uMem, uNg + uMem, d); vec3 dk = c * uTo, o = mix(dk, c, s1); o *= 1. + .05 * smoothstep(.5, 1., d);
      float f = 1. - max(dot(n, v), 0.); o += uVi * smoothstep(.62, .8, f * (.7 + .5 * max(n.y, 0.) + .25 * n.x)) * uV * (c * .5 + .22);
      
      #if defined(TOC) && !defined(CAT)
        o = mix(o, uC2 * 1.18 + .05, smoothstep(.25, .7, t.g) * smoothstep(-.25, .3, d) * .72);
      #endif
      vec3 h = normalize(uL + v); o += smoothstep(.93, .97, dot(n, h)) * uBong * .4;
      gl_FragColor = vec4(o * uLc * uNen, a);
      #endif
      #include <colorspace_fragment>
    }`;
  const lin = (h) => new T.Color(h), den = () => { const D = L360.NV.DEN; if (!D.uL.value) L360.NV.to("#fff"); return D; };
  let trang = null;
  /* o: map, mau, to (sắc tối), c0,c1,c2 (dải màu tóc), toc, phang, cat, hai, bay */
  const chat = (o) => {
    if (!trang) { trang = new T.DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1, T.RGBAFormat); trang.needsUpdate = true; }
    const D = {}; for (const k of ["toc", "phang", "cat", "hai", "bay", "giay"]) if (o[k]) D[k.toUpperCase()] = 1;
    const m = new T.ShaderMaterial({ defines: D, vertexShader: VS, fragmentShader: FS, side: o.hai ? T.DoubleSide : 0, transparent: !!o.trong, depthWrite: o.ghi !== false, uniforms: Object.assign({ uMap: { value: o.map || trang }, uMau: { value: lin(o.mau || "#fff") }, uTo: { value: lin(o.to || "#C3B5E0") }, uC0: { value: lin(o.c0 || "#000") }, uC1: { value: lin(o.c1 || "#000") }, uC2: { value: lin(o.c2 || "#000") }, uNg: { value: o.ng == null ? 0.05 : o.ng }, uMem: { value: o.mem || 0.05 }, uV: { value: o.vien == null ? 0.5 : o.vien }, uMo: { value: 1 }, uBong: { value: o.bong || 0 }, uBay: { value: o.vB || new T.Vector3() }, uMu: { value: o.mu || 0 }, uT: { value: 0 }, uDe: { value: lin(o.de || "#fff") }, uDay2: { value: lin(o.day2 || "#fff") }, uKg: { value: o.giay === 2 ? 1 : 0 } }, den()) });
    return m;
  };
  const vien = (o) => new T.ShaderMaterial({ side: T.BackSide, defines: Object.assign({}, o.bay ? { BAY: 1 } : {}, o.map ? { ANH: 1 } : {}), uniforms: Object.assign({ uC: { value: lin(o.mau) }, uDay: { value: o.day || 1 }, uMap: { value: o.map || null }, uBay: { value: o.vB || new T.Vector3() }, uMu: { value: o.mu || 0 }, uT: { value: 0 } }, den()),
    vertexShader: SK + `
    uniform float uNet, uDay; varying vec2 vU;
    #ifdef BAY
      attribute float aX; uniform vec3 uBay; uniform float uT, uMu;
    #endif
    void main(){ vU = uv;
      ${TH}
      vec4 p = modelViewMatrix * vec4(transformed, 1.); vec3 n = normalize(normalMatrix * objectNormal); p.xyz += n * min(uNet * -p.z, .03) * uDay; gl_Position = projectionMatrix * p; }`,
    fragmentShader: `uniform vec3 uC, uLc; uniform float uNen; varying vec2 vU; uniform sampler2D uMap; void main(){ 
      #ifdef ANH
        if (texture2D(uMap, vU).a < .5) discard;
      #endif
      gl_FragColor = vec4(uC * uLc * uNen, 1.);
      #include <colorspace_fragment>
    }` });
  Object.assign(NG, { chat, vien });
  const vai = (w, h, f, o = {}) => { const c = document.createElement("canvas"); c.width = w; c.height = h; f(c.getContext("2d"), w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.flipY = false; t.anisotropy = 8; t.wrapS = t.wrapT = o.lap ? T.RepeatWrapping : T.ClampToEdgeWrapping; return t; };
  NG.vai = vai;
  const HA = {}; // hoạ tiết dùng chung
  const taHA = (k, f) => HA[k] || (HA[k] = f());
  /* ---------- Mắt ---------- */
  // Hai con ngươi trên tấm 1024×512: tâm (256,256) và (768,256), bán trục khoảng 117×128
  const veMat = (x, mau, kieu) => {
    const NV = L360.NV, toi = NV.pha(mau, "#120A26", 0.62), dam = NV.pha(mau, "#120A26", 0.3), sang = NV.pha(mau, "#FFFFFF", 0.45);
    [256, 768].forEach((cx, i) => {
      const cy = 256, rx = 114, ry = 262, g = x.createLinearGradient(0, cy - ry, 0, cy + ry);
      x.save(); x.beginPath(); x.ellipse(cx, cy, rx, ry, 0, 0, 7); x.clip();
      g.addColorStop(0, toi); g.addColorStop(0.42, dam); g.addColorStop(0.72, mau); g.addColorStop(1, sang); x.fillStyle = g; x.fillRect(cx - rx, cy - ry, rx * 2, ry * 2);
      // quầng sáng đáy mắt
      const q = x.createRadialGradient(cx, cy + ry * 0.62, 6, cx, cy + ry * 0.62, ry * 0.62); q.addColorStop(0, NV.pha(mau, "#FFFFFF", 0.7)); q.addColorStop(0.5, NV.pha(mau, "#FFFFFF", 0.32) + "AA"); q.addColorStop(1, "rgba(255,255,255,0)"); x.globalCompositeOperation = "screen"; x.globalAlpha = 0.75; x.fillStyle = q; x.fillRect(cx - rx, cy - ry, rx * 2, ry * 2); x.globalAlpha = 1; x.globalCompositeOperation = "source-over";
      // tia mống mắt
      x.strokeStyle = "rgba(255,255,255,.14)"; x.lineWidth = 3; for (let k = 0; k < 22; k++) { const a = (k / 22) * 6.283; x.beginPath(); x.moveTo(cx + Math.cos(a) * rx * 0.5, cy + Math.sin(a) * ry * 0.5); x.lineTo(cx + Math.cos(a) * rx * 0.9, cy + Math.sin(a) * ry * 0.9); x.stroke(); }
      // đồng tử
      x.save(); x.translate(cx, cy + 4); x.scale(rx / ry, 1);
      if (kieu === "sao" || kieu === "tim") { x.scale(1, 1); x.fillStyle = kieu === "sao" ? "#FFE45C" : "#FF5A8A"; x.strokeStyle = "rgba(20,8,40,.55)"; x.lineWidth = 10; x.beginPath(); if (kieu === "sao") for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + (k * Math.PI) / 5, r = k % 2 ? 74 : 160; x[k ? "lineTo" : "moveTo"](Math.cos(a) * r, Math.sin(a) * r); } else { x.moveTo(0, 130); x.bezierCurveTo(-230, -20, -130, -190, 0, -80); x.bezierCurveTo(130, -190, 230, -20, 0, 130); } x.closePath(); x.fill(); x.stroke(); }
      else { const p = x.createRadialGradient(0, 0, 20, 0, 0, 112); p.addColorStop(0, "#0B0618"); p.addColorStop(0.75, "#150B2A"); p.addColorStop(1, NV.pha(toi, "#0B0618", 0.4) + "00"); x.fillStyle = p; x.beginPath(); x.arc(0, 0, 112, 0, 7); x.fill(); }
      x.restore();
      // bóng mi trên, viền
      const b = x.createLinearGradient(0, cy - ry, 0, cy - ry * 0.25); b.addColorStop(0, "rgba(14,6,34,.85)"); b.addColorStop(1, "rgba(14,6,34,0)"); x.fillStyle = b; x.fillRect(cx - rx, cy - ry, rx * 2, ry);
      x.restore(); x.strokeStyle = NV.pha(toi, "#0B0618", 0.45); x.lineWidth = 15; x.beginPath(); x.ellipse(cx, cy, rx - 6, ry - 7, 0, 0, 7); x.stroke();
      // đốm sáng: lớn trên trái, nhỏ dưới phải
      x.fillStyle = "#FFFFFF"; x.beginPath(); x.ellipse(cx - 34, cy - 92, 37, 74, -0.12, 0, 7); x.fill(); x.globalAlpha = 0.95; x.beginPath(); x.ellipse(cx + 40, cy + 104, 17, 34, -0.1, 0, 7); x.fill(); x.globalAlpha = 0.7; x.beginPath(); x.ellipse(cx + 44, cy - 60, 9, 18, 0, 0, 7); x.fill(); x.globalAlpha = 1;
      if (kieu === "lonh") { x.beginPath(); x.ellipse(cx - 46, cy + 128, 13, 27, 0, 0, 7); x.fill(); x.beginPath(); x.ellipse(cx + 12, cy + 176, 24, 20, 0, 0, 7); x.globalAlpha = 0.6; x.fill(); x.globalAlpha = 1; }
    });
  };
  // Tấm nét mặt 1024×1536: ngươi mắt (vẽ), viền mắt, lông mi, lông mày (nhuộm), miệng, lòng trắng
  const tamNet = (mau, kieu, long) => taHA(["net", mau, kieu, long].join(), () => vai(1024, 1536, (x) => {
    const im = co(NG.anh("net")), nhuom = (sx, sy, w, h, c, k) => { const b = document.createElement("canvas"); b.width = w; b.height = h; const y = b.getContext("2d"); y.drawImage(im, sx, sy, w, h, 0, 0, w, h); y.globalCompositeOperation = "source-atop"; y.globalAlpha = k; y.fillStyle = c; y.fillRect(0, 0, w, h); x.drawImage(b, sx, sy); };
    veMat(x, mau, kieu);
    const NV = L360.NV; nhuom(0, 512, 1024, 256, NV.pha(long, "#1A0E1E", 0.72), 0.96); nhuom(0, 768, 512, 256, NV.pha(long, "#1A0E1E", 0.72), 0.96); nhuom(512, 768, 512, 256, NV.pha(long, "#2A1522", 0.4), 0.92);
    x.drawImage(im, 0, 1024, 1024, 512, 0, 1024, 1024, 512);
  }));
  const tamDa = (k) => taHA("da" + k, () => { const im = co(NG.anh(k)); return vai(im.width, im.height, (x) => x.drawImage(im, 0, 0)); });
  NG.tamDa = tamDa;
  /* ---------- Khung xương ---------- */
  // Mỗi khớp là một nhóm xoay được (0 = thõng tay, đứng thẳng); xương da nằm trong khớp, giữ tư thế dang tay của lưới gốc
  const khung = () => {
    const B = (p, x) => { const b = new T.Bone(); b.position.set(...x); p && p.add(b); return b; }, h = (a, b, s = 1) => [(a[0] - (b ? b[0] : 0)) * s, a[1] - (b ? b[1] : 0), a[2] - (b ? b[2] : 0)];
    const than = B(null, [0, 0, 0]), nguc = B(than, K.NGUC), coo = B(nguc, h(K.CO, K.NGUC)), dau = B(coo, h(K.DAU, K.CO)), ds = [than, nguc, coo, dau], arms = [], kt = [], tay = [], legs = [], dg = [], ban = [], dich = [[0, 0, 0], K.NGUC, K.CO, K.DAU];
    [1, -1].forEach((s) => {
      const V0 = [K.VAI[0] * s, K.VAI[1], K.VAI[2]], T0 = [K.TAY[0] * s, K.TAY[1], K.TAY[2]], v = B(nguc, h(V0, K.NGUC)), a = new T.Group(), k = new T.Group(), t = new T.Group();
      a.position.set(...h(T0, K.NGUC)); nguc.add(a); k.position.set(0, -K.DT1, 0); a.add(k); t.position.set(0, -K.DT2, 0); k.add(t);
      const xs = [a, k, t].map((g) => { const b = B(g, [0, 0, 0]); b.rotation.z = -s * Math.PI / 2; return b; });
      ds.push(v, ...xs); dich.push(V0, T0, [T0[0] + s * K.DT1, T0[1], T0[2]], [T0[0] + s * (K.DT1 + K.DT2), T0[1], T0[2]]);
      const i = s > 0 ? 1 : 0; arms[i] = a; kt[i] = k; tay[i] = t;
    });
    [1, -1].forEach((s) => {
      const f = (p) => [p[0] * s, p[1], p[2]], l = B(than, f(K.DUI)), g = B(l, h(f(K.GOI), f(K.DUI))), c = B(g, h(f(K.CHAN), f(K.GOI))); ds.push(l, g, c); dich.push(f(K.DUI), f(K.GOI), f(K.CHAN)); const i = s > 0 ? 1 : 0; legs[i] = l; dg[i] = g; ban[i] = c;
    });
    const sk = new T.Skeleton(ds, dich.map((p) => new T.Matrix4().makeTranslation(-p[0], -p[1], -p[2])));
    return { than, nguc, co: coo, dau, arms, kt, tay, legs, dg, ban, sk };
  };
  NG.khung = khung;
  // Gắn một lưới có xương, kèm vỏ viền nét
  NG.gan = (r, X, g, m, o = {}) => { const a = new T.SkinnedMesh(g, m); a.bind(X.sk, new T.Matrix4()); a.frustumCulled = false; r.add(a); if (o.thu != null) a.renderOrder = o.thu; if (o.net) { const b = new T.SkinnedMesh(g, vien({ mau: o.net, day: o.day, map: o.map })); b.bind(X.sk, new T.Matrix4()); b.frustumCulled = false; b.renderOrder = -1; r.add(b); } return a; };
  NG.ganDau = (p, g, m, o = {}) => { const h = new T.Group(); h.position.set(-K.DAU[0], -K.DAU[1], -K.DAU[2]); const a = new T.Mesh(g, m); a.frustumCulled = false; h.add(a); if (o.thu != null) a.renderOrder = o.thu; if (o.net) { const b = new T.Mesh(g, vien({ mau: o.net, day: o.day, bay: o.bay, vB: o.vB, mu: o.mu })); b.frustumCulled = false; b.renderOrder = -1; h.add(b); h.userData.net = b; } p.add(h); return a; };
  /* ---------- Vải ---------- */
  // Vẽ hoạ tiết ve(x, W, H) lên tấm trải trụ rồi phủ nếp gấp của rập
  NG.tam = (W, H, ve, nep, k = 1, h = H) => vai(W, H, (x) => { ve(x, W, h); if (nep) { x.save(); x.globalCompositeOperation = "multiply"; x.globalAlpha = k; x.drawImage(co(NG.anh("nep_" + nep)), 0, 0, W, H); x.restore(); } if (h < H) x.clearRect(0, h, W, H - h); }, { lap: 1 });
  // Lưới da chỉ gồm vài vùng: 0 thân, 1 cổ, 2 bắp tay, 3 cẳng tay, 4 bàn tay, 5 đùi, 6 ống chân, 7 bàn chân
  NG.da = (vung) => taHA("gda" + vung, () => { const g = co(NG.luoi("da")), d = g.userData.vung, ix = g.index.array, l = []; let o = 0; d.forEach((n, i) => { if (vung.includes(String(i))) for (let k = o * 3; k < (o + n) * 3; k++) l.push(ix[k]); o += n; }); const h = g.clone(); h.setIndex(l); return h; });
  NG.dat = (t) => { T = t; };
  NG.nap = (l, a) => Promise.all([...l.map((x) => NG.luoi(x).p), ...a.map((x) => NG.anh(x).p)]);
  NG.g = (t) => co(NG.luoi(t)); NG.i = (t) => co(NG.anh(t));
  NG.tamNet = tamNet;
})();
/* ---------- Ghép người từ mã nhân vật: thân + áo quần theo bộ trong NV.TP + mặt + tóc ---------- */
(function () {
  const L360 = window.L360, NG = L360.NG, NV = () => L360.NV;
  const T = () => window.THREE;
  const kep = (v, a, b) => Math.max(a, Math.min(b, v)), muot = (a, b, x) => { const t = kep((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  // Rập cho từng kiểu áo, tay, quần cũ
  const AO = { rong: "ao_rong", phao: "ao_rong" }, TAY = { dai: ["tay_om", "trong", 1], day: ["tay_rong", "trong", 1], ngan: ["tay_rong", "trong", 0.45], rong: ["tay_loe", "trong", 1], loe: ["tay_loe", "trong", 1], phong: ["tay_phong", "tphong", 0.42], phao: ["tay_rong", "trong", 1], ngan2: ["tay_ngan", "trong", 0.45] }, KT = (D) => (D.tay === "ngan" && !AO[D.th] ? "ngan2" : D.tay), QUAN = { bo: ["quan_tay", 1], bom: ["quan_tay", 1], rong: ["quan_rong", 1], ngan: ["quan_tay", 0.42] };
  const NO = [2, 3, 4, 9, 11, 15, 17, 19]; // kiểu tóc có nơ, dây buộc riêng
  NG.TOC = Array.from({ length: 20 }, (_, i) => (i === 5 ? "" : String(i)));
  const NEN = [["mat_da", "mat_net", "da", "toc_gay"], ["net", "da_mat", "da_than_f", "toc", "toc_gay", "nep_om", "nep_rong", "nep_trong", "nep_tphong", "nep_quan", "nep_vay"]];
  const GIAY = { the: "giay_nu", ham: "giay_nu", bot: "giay_nu", ten: "giay_tay", hai: "giay_nu", dep: "giay_nu" };
  // Những tệp cần có trước khi dựng mã này
  NG.napMa = (c) => {
    const N = NV(), v = (k) => c[N.ID[k]], D = (N.TP.B[v("ao")] || N.TP.B[0])("#FFFFFF"), l = [...NEN[0], AO[D.th] || "ao_om"], t = TAY[KT(D)], q = QUAN[D.quan];
    if (t) l.push(t[0]); if (q) l.push(q[0]); if (GIAY[D.giay[0]]) l.push(GIAY[D.giay[0]]); if (D.giay[0] === "bot" || D.vo) l.push("quan_om");
    const h = NG.MAUTHU[v("loai")] ? "th" : NG.TOC[v("toc")]; if (h) { l.push("toc_" + h); if (NO.includes(+h)) l.push("toc_" + h + "n"); }
    NG.dat(T());
    return NG.nap(l, NEN[1]);
  };
  /* ---------- Áo quần ---------- */
  // Trọng số xương cho váy, tà: phần dưới hông đi theo hai đùi
  const xuongVay = (g) => {
    const p = g.attributes.position, n = p.count, J = new Uint8Array(n * 4), W = new Float32Array(n * 4);
    for (let i = 0; i < n; i++) { const x = p.getX(i), y = p.getY(i), k = muot(-0.42, -1.25, y) * 0.8, s = muot(-0.16, 0.16, x), g2 = muot(-1.0, -1.5, y) * 0.45 * k; J.set([0, 12, 15, s > 0.5 ? 13 : 16], i * 4); W.set([1 - k, (k - g2) * s, (k - g2) * (1 - s), g2], i * 4); }
    g.setAttribute("skinIndex", new (T().BufferAttribute)(J, 4)); g.setAttribute("skinWeight", new (T().BufferAttribute)(W, 4));
    return g;
  };
  const KHO = {};
  // Một bộ đồ: danh sách mảnh có xương [lưới, chất liệu, viền, ảnh] và các khối gắn cứng
  const bo = (ao, cl, skin) => {
    const k = [ao, cl, skin].join();
    if (KHO[k]) return KHO[k];
    const N = NV(), TP = N.TP, Th = T();
    TP.da = TP.dam = skin;
    const D = (TP.B[ao] || TP.B[0])(cl), M = [], NET = "#2A1C38", rong = !!AO[D.th];
    const mk = (g, map, o = {}) => M.push({ g, m: NG.chat({ map, hai: 1, cat: 1, mau: o.mau || "#FFFFFF" }), net: o.net || NET, map, day: o.day });
    // tay
    const t = TAY[KT(D)];
    if (t) { const h = Math.round(512 * t[2]); mk(NG.g(t[0]), NG.tam(512, 512, D.vt, t[1], 1, h)); }
    // quần
    const q = QUAN[D.quan];
    if (q) { const h = Math.round(1024 * q[1]); mk(NG.g(q[0]), NG.tam(1024, 1024, D.vq, "quan", 0.85, h), { net: "#241A34" }); }
    if (D.vo) mk(NG.g("quan_om"), NG.tam(512, 512, (x, W, H) => { x.fillStyle = D.vo[0]; x.fillRect(0, H * 0.66, W, H); x.fillStyle = D.vo[1]; x.fillRect(0, H * 0.67, W, H * 0.03); }));
    // giày
    const [gk, gc = "#333", gd = "#222", gl = "#fff"] = D.giay;
    if (GIAY[gk]) { const g = NG.g(GIAY[gk]); M.push({ g, m: NG.chat({ mau: gc, hai: 1, giay: gk === "the" || gk === "ham" ? 2 : 1, de: gk === "the" || gk === "ham" ? (gc === "#FFFFFF" && gl === "#FFFFFF" ? "#D9DEEC" : "#FFFFFF") : gd, day2: gl === gc ? "#C9D1E4" : gl }), net: "#241A34" }); }
    if (gk === "bot") mk(NG.g("quan_om"), NG.tam(512, 512, (x, W, H) => { x.fillStyle = gc; x.fillRect(0, H * 0.72, W, H); x.fillStyle = gl; x.fillRect(0, H * 0.72, W, H * 0.03); }), { day: 2.2 });
    // vùng da lộ ra
    const da = "1" + (D.tay === "khong" ? "023" : D.tay === "ngan" || D.tay === "phong" ? "23" : "") + "4" + (!D.quan ? "56" : D.quan === "ngan" ? "56" : "") + (GIAY[gk] ? "" : "7");
    // phụ kiện dựng khối của bộ cũ: váy, tà thành lưới có xương; vòng, khuy, đai gắn vào thân
    const b = { body: new Th.Group(), arms: [new Th.Group(), new Th.Group()], legs: [new Th.Group(), new Th.Group()], cl }, cung = { than: [], tay: [[], []], khuyu: [[], []], dui: [[], []], goi: [[], []] };
    if (D.them) D.them(b);
    const S = rong ? [0.97, 1.02, 1.1] : [0.83, 0.9186, 0.93], dy = rong ? -0.075 : -0.028, hop = new Th.Box3(), mt = new Th.Matrix4().compose(new Th.Vector3(0, dy, 0.02), new Th.Quaternion(), new Th.Vector3(...S));
    b.body.updateMatrixWorld(true);
    let eo = 0;
    b.body.children.slice().forEach((x) => {
      hop.setFromObject(x);
      if (x.isMesh && hop.min.y < -0.6 && hop.max.y < -0.05) {
        const g = x.geometry.clone().applyMatrix4(new Th.Matrix4().multiplyMatrices(mt, x.matrixWorld)); g.computeVertexNormals(); xuongVay(g); if (hop.max.y > -0.3 && !rong) eo = hop.max.y * S[1] + dy; g.boundingSphere = new Th.Sphere(new Th.Vector3(), 4);
        const u = x.material.uniforms, map = x.material.defines.ANH ? u.uMap.value : NG.tam(512, 256, (y, W, H) => { y.fillStyle = "#FFFFFF"; y.fillRect(0, 0, W, H); }, "vay");
        if (map && map.image && map.image.getContext && !map.nepRoi) { const c = map.image, y = c.getContext("2d"); y.save(); y.globalCompositeOperation = "multiply"; y.globalAlpha = 0.8; y.drawImage(NG.i("nep_vay"), 0, 0, c.width, c.height); y.restore(); map.nepRoi = 1; map.needsUpdate = true; }
        M.push({ g, m: NG.chat({ map, hai: 1, mau: "#" + u.uMau.value.getHexString() }), net: x.material.userData.net || NET });
      } else cung.than.push(x);
    });
    b.arms.forEach((a, i) => a.children.slice().forEach((x) => cung[x.position.y < -0.38 ? "khuyu" : "tay"][i].push(x)));
    b.legs.forEach((a, i) => a.children.slice().forEach((x) => cung[x.position.y < -0.46 ? "goi" : "dui"][i].push(x)));
    // thân
    { const W = 1024, H = 512, y0 = 0.36, y1 = rong ? -0.62 : -0.58, ym = rong ? (b) => 0.33 + (b - 0.4) * 1.05 : (b) => 0.33 + (b - 0.39) * 0.9186, Y = (b) => ((y0 - ym(b)) / (y0 - y1)) * H, X = (a) => W / 2 + (a * W) / 2.08, h = Math.min(H, Math.round(eo ? ((y0 - eo + 0.10) / (y0 - y1)) * H : Y(rong ? -0.5 : -0.47)));
      mk(NG.g(AO[D.th] || "ao_om"), NG.tam(W, H, (x) => D.ve(x, X, Y, W, h), rong ? "rong" : "om", 1, h)); }
    const ks = Object.keys(KHO);
    if (ks.length > 30) { KHO[ks[0]].M.forEach((x) => x.map && x.map.dispose()); delete KHO[ks[0]]; }
    return (KHO[k] = { M, da, cung, S, dy, choang: b.choang || 0, taym: D.taym });
  };
  const DAT = "#F9DFD0"; // màu trung bình của tấm da gốc
  NG.nhuomDa = (h) => { const a = new (T().Color)(h), b = new (T().Color)(DAT); return "#" + new (T().Color)(Math.min(1, a.r / b.r), Math.min(1, a.g / b.g), Math.min(1, a.b / b.b)).getHexString(); };
  // Mắt, miệng: chọn biểu cảm bằng biến dạng
  const MAT = [{ mVui: 0.75 }, { cuoi: 1, mVui: 0.9 }, { mVui: 0.8, matTo: 0.35 }, { matDu: 0.75, mayGian: 0.9, mVui: 0.35 }, { mVui: 0.8, matTo: 0.3 }, { mVui: 0.9, matTo: 0.3 }, { nhamT: 1, mVui: 1 }, { nham: 0.45, mBuon: 0.1 }], MIENG = [{}, { mCuoi: 0.9, mVui: 0 }, { mA: 0.5, mVui: 0.6 }, { mO: 0.75, mVui: 0 }];
  NG.dung = (o) => {
    const Th = T(), N = NV(), r = o.goc, X = NG.khung(), nenDa = NG.nhuomDa(o.da), netDa = N.pha(o.da, "#6B2430", 0.62), toDa = "#EDBBB6", K = NG.K, B = bo(o.ao, o.cl, o.da);
    r.add(X.than);
    const da = NG.chat({ map: NG.tamDa("da_than_f"), mau: nenDa, to: toDa });
    NG.gan(r, X, NG.da(B.da.replace("4", B.taym ? "" : "4")), da, { net: netDa });
    if (B.taym) NG.gan(r, X, NG.da("4"), NG.chat({ mau: B.taym }), { net: "#2A1C38" });
    B.M.forEach((x) => NG.gan(r, X, x.g, x.m, { net: x.net, map: x.map, day: x.day }));
    const cu = (p, S, y, z = 0) => { const g = new Th.Group(); g.position.set(0, y, z); g.scale.set(...S); p.add(g); return g; };
    // giá gắn đồ kiểu cũ (toạ độ cũ của thân, đầu, tay, chân)
    const than = cu(X.than, B.S, B.dy, 0.02), dau = cu(X.dau, o.thu ? [0.6, 0.6, 0.6] : [0.56, 0.56, 0.56], (o.thu ? 0.93 : o.mu ? 0.875 : 0.92) - K.DAU[1], 0.0), tay = X.arms.map((a) => cu(a, [0.8, 1, 0.8], 0)), kt = X.kt.map((a) => cu(a, [0.8, 1, 0.8], 0.36)), dui = X.legs.map((a) => cu(a, [0.8, 1, 0.8], 0)), goi = X.dg.map((a) => cu(a, [0.85, 1, 0.85], 0.46));
    B.cung.than.forEach((x) => than.add(x.clone(true)));
    [0, 1].forEach((i) => { B.cung.tay[i].forEach((x) => tay[i].add(x.clone(true))); B.cung.khuyu[i].forEach((x) => kt[i].add(x.clone(true))); B.cung.dui[i].forEach((x) => dui[i].add(x.clone(true))); B.cung.goi[i].forEach((x) => goi[i].add(x.clone(true))); });
    /* Mặt */
    const f = [], gio = new Th.Vector3(), H = [];
    if (o.mat != null) {
      const f1 = NG.ganDau(X.dau, NG.g("mat_da"), NG.chat({ map: NG.tamDa("da_mat"), mau: nenDa, to: "#F1C2BC", ng: -0.14 }), { net: netDa }), f2 = NG.ganDau(X.dau, NG.g("mat_net"), NG.chat({ map: NG.tamNet(o.mong, { 2: "lonh", 4: "sao", 5: "tim" }[o.mat] || "tron", o.toc[0]), phang: 1, trong: 1 }), { thu: 2 });
      f.push(f1, f2);
      const dich = Object.assign({}, MAT[o.mat] || MAT[0], MIENG[o.mieng] || {});
      f.forEach((m) => { m.userData.dich = dich; m.userData.ten = m.geometry.userData.ten; });
      f.dat = (k) => f.forEach((m) => { for (const q in m.userData.ten) { const i = m.userData.ten[q]; let v = dich[q] || 0; if (k && k[q] != null) v = k[q]; m.morphTargetInfluences[i] = v; } });
      f.dat();
    }
    /* Tóc */
    if (o.kt != null) {
      const c = o.toc;
      NG.ganDau(X.dau, NG.g("toc_gay"), NG.chat({ map: NG.tamDa("toc_gay"), toc: 1, cat: 1, c0: c[0], c1: c[1], c2: c[2], to: "#A99BD6", ng: -0.05 }));
      if (o.kt) {
        const m = NG.chat({ map: NG.tamDa("toc"), toc: 1, c0: c[0], c1: c[1], c2: c[2], bay: 1, to: "#A99BD6", ng: -0.05, vB: gio, mu: o.mu });
        const a = NG.ganDau(X.dau, NG.g("toc_" + o.kt), m, { net: N.pha(c[0], "#0C0614", 0.35), bay: 1, vB: gio, mu: o.mu });
        H.push(m, a.parent.userData.net.material);
        if (NO.includes(+o.kt) && !o.mu) NG.ganDau(X.dau, NG.g("toc_" + o.kt + "n"), NG.chat({ mau: o.no || "#FF5A7E", bong: 0.6 }), { net: "#3A1230" });
      }
    }
    return { X, than, dau, tay, kt, dui, goi, choang: B.choang, mat: f, gio, H };
  };
})();
/* ---------- Cánh vẽ tay: thiên thần, rồng, bướm ---------- */
(function () {
  const NG = window.L360.NG;
  const long = (x, bx, by, a, dai, day, c1, c2, vien) => { x.save(); x.translate(bx, by); x.rotate(a); const g = x.createLinearGradient(0, 0, 0, dai); g.addColorStop(0, c1); g.addColorStop(1, c2); x.fillStyle = g; x.strokeStyle = vien; x.lineWidth = 4.5; x.lineJoin = "round"; x.beginPath(); x.moveTo(-day * 0.35, 0); x.bezierCurveTo(-day * 0.62, dai * 0.35, -day * 0.58, dai * 0.82, -day * 0.06, dai); x.bezierCurveTo(day * 0.5, dai * 0.86, day * 0.6, dai * 0.4, day * 0.35, 0); x.closePath(); x.fill(); x.stroke(); x.strokeStyle = vien; x.globalAlpha = 0.45; x.lineWidth = 3; x.beginPath(); x.moveTo(0, dai * 0.08); x.quadraticCurveTo(day * 0.05, dai * 0.5, -day * 0.03, dai * 0.9); x.stroke(); x.restore(); };
  const cong = (P, t) => { const n = P.length - 1, i = Math.min(n - 1, Math.floor(t * n)), k = t * n - i, p = (j) => P[Math.max(0, Math.min(n, j))], q = [0, 1].map((d) => { const a = p(i - 1)[d], b = p(i)[d], c = p(i + 1)[d], e = p(i + 2)[d]; return 0.5 * (2 * b + (c - a) * k + (2 * a - 5 * b + 4 * c - e) * k * k + (3 * b - a - 3 * c + e) * k * k * k); }); return q; };
  const VE = {
    thien(x) {
      const P = [[60, 430], [150, 250], [330, 130], [560, 120], [760, 215], [900, 380]], v = "#7D93D6";
      const lop = (n, t0, t1, l0, l1, w, a0, a1, c1, c2, off) => { for (let i = 0; i < n; i++) { const k = i / (n - 1), t = t1 + (t0 - t1) * k, [px, py] = cong(P, t), l = l1 + (l0 - l1) * Math.pow(k, 0.8), a = a1 + (a0 - a1) * k; long(x, px, py + off, a, l, w * (0.8 + 0.2 * (1 - k)), c1, c2, v); } };
      lop(13, 0.05, 1, 380, 560, 92, 0.12, -0.75, "#F2F6FF", "#C4D3FF", 10); lop(12, 0.05, 0.92, 250, 330, 84, 0.1, -0.62, "#FFFFFF", "#DCE6FF", 0); lop(12, 0.03, 0.86, 130, 185, 74, 0.08, -0.5, "#FFFFFF", "#F0F5FF", -10);
      x.strokeStyle = v; x.lineWidth = 62; x.lineCap = "round"; x.lineJoin = "round"; const net = () => { x.beginPath(); for (let i = 0; i <= 30; i++) { const [a, b] = cong(P, (i / 30) * 0.86); x[i ? "lineTo" : "moveTo"](a, b); } x.stroke(); }; net(); x.strokeStyle = "#FFFFFF"; x.lineWidth = 52; net();
    },
    rong(x) {
      const goc = [70, 520], co = [360, 130], N = [[960, 150], [985, 470], [800, 760], [520, 880], [230, 800]], g = x.createLinearGradient(100, 100, 900, 850); g.addColorStop(0, "#C2224A"); g.addColorStop(0.55, "#8E1F6A"); g.addColorStop(1, "#4A1F8A");
      x.beginPath(); x.moveTo(...goc); x.quadraticCurveTo(150, 250, ...co); x.quadraticCurveTo(650, 60, ...N[0]); for (let i = 0; i < N.length - 1; i++) { const m = [(N[i][0] + N[i + 1][0]) / 2, (N[i][1] + N[i + 1][1]) / 2]; x.quadraticCurveTo(m[0] + (co[0] - m[0]) * 0.34, m[1] + (co[1] - m[1]) * 0.34, ...N[i + 1]); } x.quadraticCurveTo(220, 640, ...goc); x.closePath(); x.fillStyle = g; x.fill(); x.strokeStyle = "#2A0A2E"; x.lineWidth = 12; x.lineJoin = "round"; x.stroke();
      x.save(); x.clip(); x.globalAlpha = 0.28; x.strokeStyle = "#FF8FA8"; x.lineWidth = 4; N.forEach(([a, b]) => { for (let k = 0.35; k < 0.95; k += 0.14) { x.beginPath(); x.moveTo(co[0] + (a - co[0]) * k, co[1] + (b - co[1]) * k); x.quadraticCurveTo(co[0] + (a - co[0]) * k - 50, co[1] + (b - co[1]) * k + 40, co[0] + (a - co[0]) * k - 90, co[1] + (b - co[1]) * k + 96); x.stroke(); } }); x.restore();
      const xuong = (a, b, w) => { x.lineCap = "round"; const m = [(a[0] + b[0]) / 2 + 14, (a[1] + b[1]) / 2 - 26]; [["#2A0A2E", w + 14], ["#F5A13C", w], ["#FFD98A", w * 0.35]].forEach(([c, l]) => { x.strokeStyle = c; x.lineWidth = l; x.beginPath(); x.moveTo(...a); x.quadraticCurveTo(...m, ...b); x.stroke(); }); }; N.forEach((n) => xuong(co, n, 15)); xuong(goc, co, 34); x.fillStyle = "#FFE9B8"; x.strokeStyle = "#2A0A2E"; x.lineWidth = 9; x.beginPath(); x.moveTo(330, 140); x.quadraticCurveTo(330, 50, 390, 20); x.quadraticCurveTo(405, 80, 396, 140); x.closePath(); x.fill(); x.stroke();
    },
    buom(x, c) {
      const NV = L360.NV, d = NV.pha(c, "#1A0E30", 0.55), s = NV.pha(c, "#FFFFFF", 0.6);
      const canh = (P, gx, gy, r) => { x.beginPath(); x.moveTo(...P[0]); for (let i = 1; i < P.length; i++) x.bezierCurveTo(...P[i]); x.closePath(); const g = x.createRadialGradient(gx, gy, 20, gx, gy, r); g.addColorStop(0, s); g.addColorStop(0.45, c); g.addColorStop(0.85, d); g.addColorStop(1, "#150A26"); x.fillStyle = g; x.fill(); x.strokeStyle = "#150A26"; x.lineWidth = 16; x.stroke(); };
      canh([[70, 560], [160, 600, 330, 560, 470, 610], [640, 680, 640, 860, 480, 930], [330, 980, 200, 850, 150, 720], [120, 650, 90, 610, 70, 560]], 200, 640, 470);
      canh([[60, 540], [90, 380, 300, 60, 660, 50], [900, 45, 980, 170, 930, 330], [880, 500, 640, 620, 420, 610], [250, 600, 120, 590, 60, 540]], 180, 480, 860);
      x.strokeStyle = "rgba(21,10,38,.55)"; x.lineWidth = 6; [[880, 150], [900, 330], [760, 500], [560, 580], [640, 90]].forEach(([a, b]) => { x.beginPath(); x.moveTo(80, 530); x.quadraticCurveTo(a * 0.55, b * 0.7 + 90, a, b); x.stroke(); }); [[520, 880], [570, 720], [380, 900]].forEach(([a, b]) => { x.beginPath(); x.moveTo(90, 570); x.quadraticCurveTo(a * 0.6, b * 0.85, a, b); x.stroke(); });
      x.fillStyle = "#FFFFFF"; [[905, 160, 17], [925, 240, 13], [905, 330, 16], [850, 420, 13], [770, 500, 15], [820, 95, 12], [720, 72, 14], [565, 760, 13], [540, 840, 15], [460, 905, 13]].forEach(([a, b, r]) => { x.beginPath(); x.arc(a, b, r, 0, 7); x.fill(); }); [[640, 230, 60], [430, 720, 46]].forEach(([a, b, r]) => { x.fillStyle = "#150A26"; x.beginPath(); x.arc(a, b, r, 0, 7); x.fill(); x.fillStyle = s; x.beginPath(); x.arc(a, b, r * 0.72, 0, 7); x.fill(); x.fillStyle = c; x.beginPath(); x.arc(a, b, r * 0.42, 0, 7); x.fill(); x.fillStyle = "#FFFFFF"; x.beginPath(); x.arc(a - r * 0.3, b - r * 0.3, r * 0.16, 0, 7); x.fill(); });
    }
  };
  const KC = {};
  // Một cặp cánh gắn sau lưng; trả về nhóm và hàm vỗ
  NG.canh = (k, c, { co = 2.1, x0 = 0.1, y0 = 0.1, z0 = -0.42, nhip = 3, bien = 0.3, mo = 0.35 } = {}) => {
    const T = window.THREE, id = k + c, g = new T.Group(), hai = [];
    const m = KC[id] || (KC[id] = NG.chat({ map: NG.vai(1024, 1024, (x) => VE[k](x, c)), hai: 1, cat: 1, ng: -0.9, vien: 0 }));
    const geo = KC.geo || (KC.geo = (() => { const q = new T.PlaneGeometry(1, 1, 14, 6), p = q.attributes.position; q.translate(0.5, 0, 0); for (let i = 0; i < p.count; i++) { const a = p.getX(i); p.setZ(i, -0.34 * a * a + 0.1 * Math.sin(a * 3)); } const u = q.attributes.uv; for (let i = 0; i < u.count; i++) u.setY(i, 1 - u.getY(i)); q.computeVertexNormals(); return q; })());
    [-1, 1].forEach((s) => { const h = new T.Group(), w = new T.Mesh(geo, m); w.scale.set(co * s, co, co); w.frustumCulled = false; h.add(w); h.position.set(s * x0, y0, z0); g.add(h); hai.push([h, s]); });
    return { g, vo: (t) => hai.forEach(([h, s]) => { const q = Math.sin(t * nhip); h.rotation.set(0, -s * (mo + q * bien), s * (0.06 + q * 0.05)); }) };
  };
})();
/* ---------- Kính vẽ trên tấm cong ôm mặt ---------- */
(function () {
  const NG = window.L360.NG, L = 292, R = 732, Y = 190; // tâm hai mắt trên tấm 1024×384
  const sang = (x, cx, cy, w, h) => { x.save(); x.globalAlpha = 0.6; x.fillStyle = "#FFFFFF"; x.beginPath(); x.moveTo(cx - w * 0.55, cy - h * 0.1); x.lineTo(cx - w * 0.05, cy - h * 0.72); x.lineTo(cx + w * 0.18, cy - h * 0.72); x.lineTo(cx - w * 0.42, cy + h * 0.12); x.fill(); x.globalAlpha = 0.4; x.beginPath(); x.moveTo(cx + w * 0.3, cy - h * 0.68); x.lineTo(cx + w * 0.42, cy - h * 0.62); x.lineTo(cx - w * 0.24, cy + h * 0.32); x.lineTo(cx - w * 0.34, cy + h * 0.22); x.fill(); x.restore(); };
  const cau = (x, c, w, y = Y - 20) => { x.strokeStyle = c; x.lineWidth = w; x.lineCap = "round"; x.beginPath(); x.moveTo(L + 146, y); x.quadraticCurveTo(512, y - 46, R - 146, y); x.stroke(); [[L - 150, 60], [R + 150, 964]].forEach(([a, b]) => { x.beginPath(); x.moveTo(a, y - 14); x.lineTo(b, y - 26); x.stroke(); }); };
  const hai = (f) => [L, R].forEach((cx, i) => f(cx, i ? 1 : -1));
  const VE = {
    1: (x) => { hai((cx) => { x.fillStyle = "rgba(214,238,255,.20)"; x.beginPath(); x.arc(cx, Y, 146, 0, 7); x.fill(); sang(x, cx, Y, 140, 120); }); hai((cx) => { x.strokeStyle = "#2A1E33"; x.lineWidth = 19; x.beginPath(); x.arc(cx, Y, 146, 0, 7); x.stroke(); }); cau(x, "#2A1E33", 17); },
    6: (x) => { hai((cx) => { x.fillStyle = "rgba(255,247,222,.18)"; x.beginPath(); x.roundRect(cx - 158, Y - 112, 316, 224, 96); x.fill(); sang(x, cx, Y, 145, 105); }); hai((cx) => { [["#8A5A12", 17], ["#F5C84C", 10], ["#FFF0B8", 3]].forEach(([c, w]) => { x.strokeStyle = c; x.lineWidth = w; x.beginPath(); x.roundRect(cx - 158, Y - 112, 316, 224, 96); x.stroke(); }); }); cau(x, "#8A5A12", 15); cau(x, "#F5C84C", 8); },
    2: (x) => { hai((cx, s) => { const g = x.createLinearGradient(0, Y - 120, 0, Y + 120); g.addColorStop(0, "#0E0B1C"); g.addColorStop(0.6, "#2C2550"); g.addColorStop(1, "#6A4FA8"); x.beginPath(); x.moveTo(cx - s * 160, Y - 92); x.quadraticCurveTo(cx, Y - 128, cx + s * 176, Y - 112); x.quadraticCurveTo(cx + s * 178, Y + 60, cx + s * 60, Y + 116); x.quadraticCurveTo(cx - s * 90, Y + 128, cx - s * 140, Y + 10); x.closePath(); x.fillStyle = g; x.fill(); x.strokeStyle = "#0A0714"; x.lineWidth = 16; x.lineJoin = "round"; x.stroke(); sang(x, cx, Y, 130, 110); }); cau(x, "#0A0714", 18, Y - 62); },
    3: (x) => { const sao = (cx, r) => { x.beginPath(); for (let i = 0; i < 10; i++) { const a = -1.5708 + (i * Math.PI) / 5, q = i % 2 ? r * 0.56 : r; x[i ? "lineTo" : "moveTo"](cx + Math.cos(a) * q, Y + 8 + Math.sin(a) * q); } x.closePath(); }; hai((cx) => { const g = x.createLinearGradient(0, 40, 0, 340); g.addColorStop(0, "#FF5FA2"); g.addColorStop(1, "#FFB04A"); sao(cx, 176); x.fillStyle = g; x.globalAlpha = 0.86; x.fill(); x.globalAlpha = 1; [["#8A2457", 26], ["#FFE27A", 14]].forEach(([c, w]) => { x.strokeStyle = c; x.lineWidth = w; x.lineJoin = "round"; x.stroke(); }); sang(x, cx, Y + 6, 90, 80); }); cau(x, "#8A2457", 17); cau(x, "#FFE27A", 8); },
    4: (x) => { x.strokeStyle = "#1D2440"; x.lineWidth = 46; x.beginPath(); x.moveTo(0, Y - 20); x.lineTo(1024, Y - 20); x.stroke(); hai((cx) => { const g = x.createLinearGradient(cx - 140, 60, cx + 140, 330); g.addColorStop(0, "#5CE1FF"); g.addColorStop(0.55, "#2F7BFF"); g.addColorStop(1, "#7A4DFF"); x.beginPath(); x.roundRect(cx - 168, Y - 116, 336, 232, 104); x.fillStyle = g; x.globalAlpha = 0.9; x.fill(); x.globalAlpha = 1; [["#7A2E0A", 34], ["#FF8A3C", 22]].forEach(([c, w]) => { x.strokeStyle = c; x.lineWidth = w; x.stroke(); }); sang(x, cx, Y, 140, 105); }); cau(x, "#7A2E0A", 24, Y); cau(x, "#FF8A3C", 13, Y); }
  };
  const K = {};
  NG.kinh = (k) => {
    if (!VE[k]) return null;
    const T = window.THREE, g = K.g || (K.g = (() => { const q = new T.PlaneGeometry(1.04, 0.39, 26, 1), p = q.attributes.position, u = q.attributes.uv; for (let i = 0; i < p.count; i++) { const a = p.getX(i); p.setZ(i, 0.555 - 0.62 * a * a - 0.9 * Math.pow(Math.abs(a), 4)); u.setY(i, 1 - u.getY(i)); } return q; })());
    const m = K[k] || (K[k] = NG.chat({ map: NG.vai(1024, 384, VE[k]), hai: 1, trong: 1, phang: 1, ghi: false })), o = new T.Mesh(g, m);
    o.position.set(0, 0.673 - NG.K.DAU[1] + 0.0, -NG.K.DAU[2]); o.renderOrder = 4; o.frustumCulled = false;
    return o;
  };
})();
/* ---------- Mũ thú trùm đầu ---------- */
(function () {
  const NG = window.L360.NG, K = {};
  // Chỏm cầu hở mặt: trục hướng ra trước, hơi chúi xuống
  const vo = () => K.vo || (K.vo = (() => {
    const T = window.THREE, n = 56, m = 26, P = [], I = [], Fw = new T.Vector3(0, -0.16, 1).normalize(), R = new T.Vector3(1, 0, 0), U = new T.Vector3().crossVectors(Fw, R), v = new T.Vector3();
    for (let j = 0; j <= m; j++) for (let i = 0; i <= n; i++) { const f = (i / n) * 6.2832, th0 = 0.80 + 0.13 * Math.sin(f) * (Math.sin(f) > 0 ? 0.35 : 1.5) + 0.10 * Math.abs(Math.cos(f)), a = th0 + (3.14159 - th0) * (j / m); v.copy(Fw).multiplyScalar(Math.cos(a)).addScaledVector(R, Math.sin(a) * Math.cos(f)).addScaledVector(U, Math.sin(a) * Math.sin(f)); let x = v.x * 0.605, y = v.y * 0.61, z = v.z * 0.605; if (y < -0.36) { const k = Math.min(1, (-0.36 - y) / 0.22); x *= 1 - 0.42 * k; z = z * (1 - 0.42 * k) - 0.02 * k; } P.push(x, y + 0.925, z); }
    for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) { const a = j * (n + 1) + i; I.push(a, a + n + 1, a + 1, a + 1, a + n + 1, a + n + 2); }
    const g = new T.BufferGeometry(); g.setAttribute("position", new T.Float32BufferAttribute(P, 3)); g.setAttribute("uv", new T.Float32BufferAttribute(new Float32Array((P.length / 3) * 2), 2)); g.setIndex(I); g.computeVertexNormals();
    const mep = []; for (let i = 0; i < n; i++) mep.push(new T.Vector3(P[i * 3], P[i * 3 + 1], P[i * 3 + 2])); g.userData.mep = new T.TubeGeometry(new T.CatmullRomCurve3(mep, true), 72, 0.036, 8, true);
    return g;
  })());
  const MAU = { 1: ["#FFB65E", "#FFF3E0"], 2: ["#FBFBFF", "#2B2A3A"], 3: ["#FFF4F7", "#FFC2D4"], 6: ["#FF8A3C", "#FFFFFF"], 8: ["#FFA63A", "#FFFFFF"], 9: ["#9A78EA", "#EFE6FF"], 10: ["#3CCB8C", "#C8F7DC"], 11: ["#EDB046", "#FFF1D2"], 12: ["#A5BBE0", "#FFD9E6"], 13: ["#AF7044", "#FFDDB8"] };
  NG.MAUTHU = MAU;
  NG.muThu = (k, X) => {
    const N = window.L360.NV, { M3, sph, to } = N.cu, [c1, c2] = MAU[k], g = vo();
    NG.ganDau(X.dau, g, NG.chat({ mau: c1, hai: 1, vien: 0.7 }), { net: N.pha(c1, "#1B0F2E", 0.72) });
    NG.ganDau(X.dau, g.userData.mep, NG.chat({ mau: k === 2 ? "#FFFFFF" : c2 }), { net: N.pha(c1, "#1B0F2E", 0.72) });
    // khuôn mặt con vật trên vành mũ
    const T = window.THREE, h = new T.Group(), den = "#241628"; h.position.set(0, -NG.K.DAU[1], -NG.K.DAU[2]); X.dau.add(h);
    const O = (x, y, z, r, s, c, q) => { const m = M3(sph(1), to(c, { bong: q ? 1 : 0, net: q === 2 ? 0 : undefined }), [x, y, z], [r * s[0], r * s[1], r * s[2]]); h.add(m); return m; }, dat = (x, el) => { const e = el, r = 0.6, cx = x / r; return [x, 0.925 + Math.sin(e) * r * 1.0, Math.cos(e) * r * Math.sqrt(Math.max(0, 1 - cx * cx))]; };
    [-1, 1].forEach((s) => { if (k === 2) { const p = dat(s * 0.17, 1.0); O(p[0], p[1], p[2], 0.1, [0.95, 1.05, 0.6], "#2B2A3A", 2); } const p = dat(s * 0.165, 1.02); O(p[0], p[1] + 0.012, p[2] + 0.012, 0.047, [1, 1.15, 0.8], den, 2); O(p[0] - 0.014, p[1] + 0.045, p[2] + 0.038, 0.015, [1, 1, 1], "#FFFFFF", 2); if (k !== 9 && k !== 10) { const q = dat(s * 0.27, 0.86); O(q[0], q[1], q[2], 0.045, [1.1, 0.7, 0.5], "#FF9DB2", 2); } });
    const mz = dat(0, 0.8);
    if (k === 9) { O(mz[0], mz[1] + 0.03, mz[2] + 0.02, 0.055, [0.8, 1, 1.1], "#FFB02E"); } else if (k !== 12) { O(mz[0], mz[1], mz[2], 0.105, [1.35, 0.85, 0.7], c2, 2); O(mz[0], mz[1] + 0.055, mz[2] + 0.062, 0.03, [1.25, 0.85, 0.8], k === 11 ? "#8A5A2A" : k === 3 || k === 1 || k === 8 ? "#FF7C93" : den, 2); }
    return c1;
  };
})();
