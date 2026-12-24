/* 360° Arena – bộ máy trò chơi chạy trên máy học sinh.
   Lo phần chung cho mọi trò: sân khấu WebGL, chất liệu, bầu trời, hạt sáng, dáng chạy nhảy của nhân vật, máy quay, điều khiển chạm/chuột/phím, bảng thông tin, âm thanh.
   Mỗi trò nằm ở một tệp riêng trong js/choi và đăng kí vào CHOI.TRO[mã kiểu chơi]. */
(function () {
  const L360 = window.L360;
  const u = L360.u;
  const CH = (L360.CHOI = { TRO: {} });
  let T = null;
  const kep = (x, a, b) => Math.max(a, Math.min(b, x));
  const tron = (a, b, t) => a + (b - a) * t;
  const muot = (x) => x * x * (3 - 2 * x);
  // Đuổi mượt, không phụ thuộc số hình mỗi giây
  const duoi = (a, b, k, dt) => b + (a - b) * Math.exp(-k * dt);
  Object.assign(CH, { kep, tron, muot, duoi });
  // Số ngẫu nhiên theo mã phòng: mọi máy trong phòng gặp cùng một bản đồ
  CH.xx = (s) => { let a = (typeof s === "number" ? s : u.hash(String(s))) >>> 0; return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };

  /* ---------- Khối 3D ---------- */
  const KH = {}, CHO = {};
  const taiK = (k) => CHO[k] || (CHO[k] = fetch(`assets/choi/${k}.bin?v=${CH.V || 1}`).then((x) => { if (!x.ok) throw new Error("Thiếu khối " + k); return x.arrayBuffer(); }).then((b) => (KH[k] = L360.NV.doc(b))).catch((e) => { delete CHO[k]; throw e; }));
  CH.nap = (l) => L360.NV.ready().then(() => ((T = CH.T = window.THREE), Promise.all(l.map(taiK))));
  CH.khoi = (k) => KH[k];
  const ANH = {};
  CH.anh = (url) => ANH[url] || (ANH[url] = new Promise((ok, no) => new T.TextureLoader().load(url, (t) => { t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; ok(t); }, undefined, no)));

  /* ---------- Chất liệu dùng chung: màu từng đỉnh, sáng trời – đất, nắng, ánh viền, sương ---------- */
  // Một bộ biến chung cho cả cảnh nên đổi giờ trong ngày, đổi vùng trời chỉ cần đổi ở đây
  CH.sang = () => ({
    uTren: { value: new T.Color("#C7DBFF") }, uDuoi: { value: new T.Color("#8C7A6A") }, uNang: { value: new T.Color("#FFE6BF") }, uHuong: { value: new T.Vector3(0.45, 0.75, 0.6).normalize() },
    uVien: { value: new T.Color("#FFFFFF") }, uSuong: { value: new T.Color("#DDE9F7") }, uXa: { value: new T.Vector2(18, 60) }, uGio: { value: 0 }
  });
  CH.chat = (S, o = {}) => { const m = CH.chat0(S, o); m.userData.net = o.net === 0 ? null : o.net || "#2B1846"; return m; };
  CH.chat0 = (S, o) => new T.ShaderMaterial({
    uniforms: Object.assign({ uMau: { value: new T.Color(o.mau || "#FFFFFF") }, uBong: { value: o.bong || 0 }, uChoi: { value: o.choi || 0 }, uMo: { value: o.mo == null ? 1 : o.mo }, uLoe: { value: 0 }, uV: { value: o.vien == null ? 0.32 : o.vien } }, S),
    vertexColors: true, transparent: !!o.trong, side: o.hai ? T.DoubleSide : 0, depthWrite: o.ghi !== false,
    vertexShader: `varying vec3 vC, vN, vP; uniform float uGio;
      void main(){ vec3 p = position; mat4 m = modelMatrix;
      #ifdef USE_INSTANCING
        m = modelMatrix * instanceMatrix;
      #endif
        vC = color;
      #ifdef USE_INSTANCING_COLOR
        vC *= instanceColor;
      #endif
        vec4 w = m * vec4(p, 1.);
        ${o.gio ? `w.x += sin(uGio * 1.7 + w.x * 1.3 + w.z) * ${o.gio.toFixed(3)} * max(0., p.y);` : ""}
        vN = normalize(mat3(m) * normal); vP = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
    fragmentShader: `varying vec3 vC, vN, vP; uniform vec3 uTren, uDuoi, uNang, uHuong, uVien, uSuong, uMau; uniform vec2 uXa; uniform float uBong, uChoi, uMo, uLoe, uV;
      void main(){ vec3 n = normalize(vN), v = normalize(cameraPosition - vP); if (!gl_FrontFacing) n = -n;
        vec3 c0 = vC * uMau; float d = dot(n, uHuong);
        vec3 toi = mix(uDuoi, uTren, smoothstep(-.5, .5, n.y)) * .62, sg = uTren * .42 + uNang * .72;
        vec3 c = c0 * mix(toi, sg, smoothstep(.06, .16, d)) * (1. + .10 * smoothstep(.62, .70, d));
        float f = 1. - max(dot(n, v), 0.); c += uVien * smoothstep(.62, .74, f * (.6 + .5 * max(n.y, 0.))) * uV * (c0 * .55 + .25);
        c += uNang * smoothstep(.955, .975, dot(n, normalize(uHuong + v))) * uBong * .6;
        c = mix(c, c0 * 1.35, uChoi); c = mix(c, vec3(1.25), uLoe);
        c = mix(c, uSuong, smoothstep(uXa.x, uXa.y, distance(cameraPosition, vP)));
        c = c / (1. + max(vec3(0.), c - .82) * .55);
        gl_FragColor = vec4(c, uMo);
        #include <colorspace_fragment>
      }`
  });
  CH.vat = (k, m, s = 1) => { const x = new T.Mesh(typeof k === "string" ? KH[k] : k, m); x.scale.setScalar(s); return L360.NV.vien(x); };

  /* ---------- Ảnh mềm vẽ sẵn: đốm sáng, khói, bóng đổ, tia ---------- */
  const VE = {};
  CH.dom = (k) => {
    if (VE[k]) return VE[k];
    const c = document.createElement("canvas"), x = c.getContext("2d"), n = (c.width = c.height = 128), g = x.createRadialGradient(64, 64, 0, 64, 64, 64);
    if (k === "bong") { g.addColorStop(0, "rgba(255,255,255,.9)"); g.addColorStop(0.45, "rgba(255,255,255,.55)"); g.addColorStop(1, "rgba(255,255,255,0)"); x.fillStyle = g; x.fillRect(0, 0, n, n); }
    if (k === "sang") { g.addColorStop(0, "#fff"); g.addColorStop(0.16, "rgba(255,255,255,.85)"); g.addColorStop(0.4, "rgba(255,255,255,.24)"); g.addColorStop(1, "rgba(255,255,255,0)"); x.fillStyle = g; x.fillRect(0, 0, n, n); }
    if (k === "khoi") { for (let i = 0; i < 16; i++) { const a = i * 2.4, r = 10 + (i % 5) * 5, px = 64 + Math.cos(a) * r, py = 64 + Math.sin(a) * r * 0.8, q = x.createRadialGradient(px, py, 0, px, py, 26 + (i % 3) * 5); q.addColorStop(0, "rgba(255,255,255,.3)"); q.addColorStop(1, "rgba(255,255,255,0)"); x.fillStyle = q; x.fillRect(0, 0, n, n); } }
    if (k === "sao") { x.translate(64, 64); x.fillStyle = "#fff"; x.beginPath(); for (let i = 0; i < 8; i++) { const a = (i * Math.PI) / 4, r = i % 2 ? 7 : 56; x.lineTo(Math.cos(a) * r, Math.sin(a) * r); } x.fill(); const q = x.createRadialGradient(0, 0, 0, 0, 0, 34); q.addColorStop(0, "rgba(255,255,255,.95)"); q.addColorStop(1, "rgba(255,255,255,0)"); x.fillStyle = q; x.fillRect(-64, -64, 128, 128); }
    if (k === "vong") { x.strokeStyle = "#fff"; x.lineWidth = 9; x.beginPath(); x.arc(64, 64, 52, 0, 7); x.stroke(); x.globalAlpha = 0.35; x.lineWidth = 18; x.beginPath(); x.arc(64, 64, 52, 0, 7); x.stroke(); }
    if (k === "vuong") { x.fillStyle = "#fff"; x.fillRect(24, 40, 80, 48); }
    if (k === "la") { x.fillStyle = "#fff"; x.beginPath(); x.moveTo(12, 64); x.quadraticCurveTo(64, 14, 116, 64); x.quadraticCurveTo(64, 114, 12, 64); x.fill(); }
    if (k === "may") { const R = CH.xx(7); for (let i = 0; i < 46; i++) { const px = 22 + R() * 84, py = 58 + R() * 24 - Math.sin(((px - 22) / 84) * Math.PI) * 22, r = 10 + R() * 17, q = x.createRadialGradient(px, py, 0, px, py, r); q.addColorStop(0, "rgba(255,255,255,.3)"); q.addColorStop(1, "rgba(255,255,255,0)"); x.fillStyle = q; x.fillRect(0, 0, n, n); } }
    const t = new T.CanvasTexture(c);
    t.colorSpace = T.SRGBColorSpace;
    return (VE[k] = t);
  };
  CH.tam = (tex, o = {}) => { const m = new T.Mesh(CH._tam || (CH._tam = new T.PlaneGeometry(1, 1)), new T.MeshBasicMaterial({ map: typeof tex === "string" ? CH.dom(tex) : tex, color: o.mau || "#FFFFFF", transparent: true, opacity: o.mo == null ? 1 : o.mo, depthWrite: false, depthTest: o.sau !== false, blending: o.cong ? T.AdditiveBlending : T.NormalBlending, toneMapped: false, fog: false })); if (o.w) m.scale.set(o.w, o.h || o.w, 1); return m; };
  // Tấm chữ trong cảnh 3D
  CH.chu = (txt, o = {}) => {
    const c = document.createElement("canvas"), x = c.getContext("2d"), f = `${o.dam || 800} 44px Montserrat, "Be Vietnam Pro", sans-serif`;
    x.font = f;
    const w = Math.ceil(x.measureText(txt).width) + (o.nen ? 52 : 20);
    c.width = w; c.height = 72;
    x.font = f; x.textBaseline = "middle"; x.textAlign = "center";
    if (o.nen) { x.fillStyle = o.nen; x.beginPath(); x.roundRect(4, 6, w - 8, 60, 30); x.fill(); }
    else { x.strokeStyle = "rgba(10,16,40,.55)"; x.lineWidth = 9; x.lineJoin = "round"; x.strokeText(txt, w / 2, 38); }
    x.fillStyle = o.mau || "#FFFFFF"; x.fillText(txt, w / 2, 38);
    const t = new T.CanvasTexture(c);
    t.colorSpace = T.SRGBColorSpace;
    const h = o.cao || 0.42;
    return CH.tam(t, { w: (h * w) / 72, h, sau: o.sau });
  };

  /* ---------- Hạt: một lần vẽ cho tất cả ---------- */
  function hat(N = 420) {
    const g = new T.BufferGeometry(), P = new Float32Array(N * 3), C = new Float32Array(N * 4), Z = new Float32Array(N * 3), H = Array.from({ length: N }, () => ({ s: 0 }));
    const at = (n, a, k) => { const b = new T.BufferAttribute(a, k); b.setUsage(T.DynamicDrawUsage); g.setAttribute(n, b); return b; };
    const aP = at("position", P, 3), aC = at("mau", C, 4), aZ = at("co", Z, 3);
    // Bốn hình trong một ảnh: sáng, sao, khói, giấy
    const c = document.createElement("canvas"), x = c.getContext("2d");
    c.width = 512; c.height = 128;
    ["sang", "sao", "khoi", "la"].forEach((k, i) => x.drawImage(CH.dom(k).image, i * 128, 0));
    const tex = new T.CanvasTexture(c);
    const m = new T.ShaderMaterial({
      uniforms: { t: { value: tex }, k: { value: 1 } }, transparent: true, depthWrite: false, blending: T.NormalBlending,
      vertexShader: `attribute vec4 mau; attribute vec3 co; varying vec4 vC; varying vec2 vK; uniform float k; void main(){ vC = mau; vK = co.yz; vec4 p = modelViewMatrix * vec4(position, 1.); gl_Position = projectionMatrix * p; gl_PointSize = min(co.x * k / -p.z, 240.); }`,
      fragmentShader: `uniform sampler2D t; varying vec4 vC; varying vec2 vK; void main(){ vec2 q = gl_PointCoord - .5; float a = vK.y, c = cos(a), s = sin(a); q = mat2(c, -s, s, c) * q * 1.2 + .5; if (q.x < 0. || q.x > 1. || q.y < 0. || q.y > 1.) discard; float al = texture2D(t, vec2((q.x + floor(vK.x + .5)) / 4., q.y)).a; float cong = step(vK.x, 1.5); gl_FragColor = vec4(vC.rgb * (1. + cong * .35 * al), al * vC.a);
#include <colorspace_fragment>
}`
    });
    const o = new T.Points(g, m);
    o.frustumCulled = false; o.renderOrder = 20;
    let i0 = 0, co = false;
    const KI = { sang: 0, sao: 1, khoi: 2, la: 3 };
    // Bắn n hạt từ p. o: mau, toc, goc, xoe, song, co, nang (trọng lực), can (cản), loai
    const ban = (p, n, q = {}) => {
      const ms = [].concat(q.mau || "#FFFFFF").map((z) => new T.Color(z));
      for (let k = 0; k < n; k++) {
        const h = H[(i0 = (i0 + 1) % N)], a = (q.goc == null ? Math.random() * 6.283 : q.goc + (Math.random() - 0.5) * (q.xoe || 0)), v = (q.toc || 2) * (0.35 + Math.random() * 0.65), e = ms[k % ms.length];
        Object.assign(h, { s: (q.song || 0.7) * (0.6 + Math.random() * 0.4), x: p.x + (Math.random() - 0.5) * (q.rong || 0), y: p.y + (Math.random() - 0.5) * (q.day || 0), z: (p.z || 0) + (Math.random() - 0.5) * (q.sau || 0.3), vx: Math.cos(a) * v + (q.vx || 0), vy: Math.sin(a) * v + (q.vy || 0), vz: (Math.random() - 0.5) * (q.vz || 0) + (q.vz0 || 0), g: q.nang || 0, d: q.can || 1.5, r: e.r, g2: e.g, b: e.b, c: (q.co || 0.3) * (0.6 + Math.random() * 0.8), l: KI[q.loai] || 0, a: Math.random() * 6.28, w: (Math.random() - 0.5) * (q.quay == null ? 5 : q.quay), mo: q.mo || 1, no: q.no || 0 });
        h.s0 = h.s;
      }
      co = true;
    };
    const buoc = (dt) => {
      if (!co) return;
      co = false;
      for (let i = 0; i < N; i++) {
        const h = H[i];
        if (h.s <= 0) { C[i * 4 + 3] = 0; Z[i * 3] = 0; continue; }
        co = true;
        h.s -= dt;
        const e = Math.exp(-h.d * dt), q = kep(h.s / h.s0, 0, 1);
        h.vx *= e; h.vy = h.vy * e + h.g * dt; h.vz *= e;
        h.x += h.vx * dt; h.y += h.vy * dt; h.z += h.vz * dt; h.a += h.w * dt;
        P[i * 3] = h.x; P[i * 3 + 1] = h.y; P[i * 3 + 2] = h.z;
        C[i * 4] = h.r; C[i * 4 + 1] = h.g2; C[i * 4 + 2] = h.b; C[i * 4 + 3] = h.mo * Math.min(1, q * 2.2);
        Z[i * 3] = h.c * (h.no ? 1 + (1 - q) * h.no : 0.35 + 0.65 * q); Z[i * 3 + 1] = h.l; Z[i * 3 + 2] = h.a;
      }
      aP.needsUpdate = aC.needsUpdate = aZ.needsUpdate = true;
    };
    return { o, m, ban, buoc };
  }

  /* ---------- Nhân vật trong trò chơi ---------- */
  // Gốc đặt ở bàn chân. cao: chiều cao thật trong cảnh
  CH.nhan = async (code, cao = 1.6) => {
    await L360.NV.nap(code);
    const o = L360.NV.build(code), d = o.userData, g = new T.Group(), nay = new T.Group();
    o.position.y = 1.6;
    nay.add(o);
    g.add(nay);
    nay.scale.setScalar(cao / 3.75);
    o.traverse((m) => m.isMesh && (m.castShadow = m.receiveShadow = false));
    const k0 = cao / 3.75, S = { ep: 0, ve: 0, vui: 0 };
    // a, b: góc dang hai tay; x: đánh tay trước sau; k: gập khuỷu
    const tay = (a, b, x = 0, k = 0.3) => { d.arms[0].rotation.set(x, 0, d.armZ[0] - a); d.arms[1].rotation.set(-x, 0, d.armZ[1] + b); d.kt[0].rotation.set(-k, 0, 0); d.kt[1].rotation.set(-k, 0, 0); };
    const chan = (i, x, g, z = 0) => { d.legs[i].position.y = -0.5; d.legs[i].rotation.set(x, 0, z); d.dg[i].rotation.set(g, 0, 0); };
    let vx = 0, vy0 = 0;
    const c = {
      g, o, d, S,
      // Bẹp – giãn khi nhảy, chạm đất
      nen: (v) => (S.ve += v),
      gio: (x, y) => ((vx = x), (vy0 = y)), // gió thổi tóc, tà áo
      buoc(t, dt) {
        const f = -S.ep * 260 - S.ve * 17;
        S.ve += f * dt; S.ep = kep(S.ep + S.ve * dt, -0.4, 0.5);
        nay.scale.set(k0 * (1 - S.ep * 0.5), k0 * (1 + S.ep), k0 * (1 - S.ep * 0.5));
        d.fx.forEach((x) => x(t));
        d.v.x = duoi(d.v.x, vx, 7, dt); d.v.y = duoi(d.v.y, vy0, 7, dt);
        L360.NV.dua(d, t, d.v.x, d.v.y);
      },
      dung: (t) => L360.NV.dung(d, t),
      // Chạy: đùi đưa trước sau, gối gập khi chân thu về, khuỷu tay vuông góc
      chay(p, k = 1) {
        const s = Math.sin(p), co = Math.cos(p);
        chan(0, s * 0.98 * k - 0.12 * k, (0.28 + 1.35 * Math.max(0, -Math.cos(p - 0.35))) * k); chan(1, -s * 0.98 * k - 0.12 * k, (0.28 + 1.35 * Math.max(0, Math.cos(p - 0.35))) * k);
        tay(0.12, 0.12, -s * 1.1 * k, 1.45 * k);
        d.body.position.y = Math.abs(co) * 0.15 * k - 0.04; d.body.rotation.set(0.17 * k, s * 0.16 * k, s * 0.03);
        d.head.rotation.set(-0.12 * k, -s * 0.12 * k, -s * 0.03);
      },
      // vy > 0: vươn lên, một gối co; vy < 0: dang tay rơi
      bay(vy, t, nghieng = 0) {
        const len = muot(kep(vy / 14 + 0.5, 0, 1)), w = Math.sin(t * 17) * 0.16 * (1 - len);
        d.arms[0].rotation.set(tron(-0.2, 0.25, len), 0, -tron(1.75, 2.75, len) - w); d.arms[1].rotation.set(tron(-0.2, 0.25, len), 0, tron(1.75, 2.75, len) - w);
        d.kt[0].rotation.set(0, 0, tron(-0.5, 0.35, len)); d.kt[1].rotation.set(0, 0, -tron(-0.5, 0.35, len));
        chan(0, tron(-0.55, -1.05, len), tron(0.85, 1.55, len), -0.1); chan(1, tron(0.2, 0.38, len), tron(0.7, 0.45, len), 0.1);
        d.body.position.y = 0; d.body.rotation.set(tron(0.12, -0.08, len), 0, 0);
        d.head.rotation.set(tron(0.26, -0.26, len), 0, -nghieng * 0.12);
      },
      truot(t) { chan(0, -1.5, 0.35, -0.1); chan(1, -1.05, 1.35, 0.12); d.body.rotation.set(-0.72, 0, 0); d.body.position.y = -0.62; tay(0.75, 0.75, 0.5, 0.3); d.head.rotation.set(0.5, 0, Math.sin(t * 9) * 0.03); },
      // k: 0 lấy đà → 1 vung hết tay
      nem(k) { const q = muot(kep(k, 0, 1)); d.arms[1].rotation.set(tron(-2.9, -0.55, q), 0, 0.25); d.kt[1].rotation.set(tron(-1.5, -0.1, q), 0, 0); d.arms[0].rotation.set(tron(-1.1, 0.5, q), 0, -0.3); d.kt[0].rotation.set(-0.7, 0, 0); d.body.rotation.set(tron(-0.1, 0.22, q), tron(-0.5, 0.4, q), 0); chan(0, tron(-0.35, -0.6, q), 0.5); chan(1, tron(0.3, 0.45, q), 0.3); },
      keo(p, k) { const w = Math.sin(p); d.body.rotation.set(-0.3 - k * 0.32 - w * 0.05, 0, 0); d.body.position.y = -0.12 - k * 0.08; d.arms.forEach((a, i) => { a.rotation.set(-1.35 + k * 0.25, 0, i ? -0.12 : 0.12); d.kt[i].rotation.set(-0.15 - k * 0.6, 0, 0); }); chan(0, -0.75 - k * 0.2, 0.55 + k * 0.3, -0.08); chan(1, -0.25 + w * 0.08, 0.7, 0.08); d.head.rotation.set(0.25 + k * 0.1, 0, w * 0.05); },
      vuiMung(t) { const y = Math.abs(Math.sin(t * 6.5)), s = Math.sin(t * 6.5); d.body.position.y = y * 0.5; d.body.rotation.set(0, 0, 0); d.arms[0].rotation.set(0, 0, -2.5 + s * 0.25); d.arms[1].rotation.set(0, 0, 2.5 + s * 0.25); d.kt[0].rotation.set(0, 0, 0.4); d.kt[1].rotation.set(0, 0, -0.4); chan(0, -0.7 * y, 1.3 * y); chan(1, 0.2 * y, 0.9 * y); d.head.rotation.set(-0.14, Math.sin(t * 3) * 0.2, 0); },
      buon(t) { d.body.position.y = 0; d.body.rotation.set(0.1, 0, 0); tay(-0.12, -0.12, 0, 0.1); chan(0, 0, 0); chan(1, 0, 0); d.head.rotation.set(0.42, Math.sin(t * 5) * 0.12, 0); },
      tay, chan
    };
    c.dung(0.6);
    return c;
  };

  /* ---------- Sân khấu ---------- */
  CH.san = (el, o = {}) => {
    const cv = document.createElement("canvas"), dpr = Math.min(window.devicePixelRatio || 1, 2);
    cv.className = "ch-cv";
    el.append(cv);
    const r = new T.WebGLRenderer({ canvas: cv, antialias: true, alpha: false, powerPreference: "high-performance", stencil: false });
    let tl = dpr;
    r.setPixelRatio(tl);
    r.toneMapping = T.NeutralToneMapping;
    r.toneMappingExposure = 1.1;
    const s = new T.Scene(), c = new T.PerspectiveCamera(o.fov || 34, 1, 0.1, o.xa || 240), S = CH.sang();
        const n1 = new T.DirectionalLight("#FFF1DF", 2.4), n2 = new T.DirectionalLight("#9DB8FF", 1.6);
    n1.position.set(3, 5, 5); n2.position.set(-4, 3, -4);
    s.add(n1, n2);
    const H = hat(o.hat || 420);
    s.add(H.o);
    const W = { r, s, c, S, H, el, cv, n1, n2, w: 1, h: 1, t: 0, dung: false, rung: 0, cham: 1 };
    const co = () => {
      const w = el.clientWidth || innerWidth, h = el.clientHeight || innerHeight;
      if (w === W.w && h === W.h) return;
      W.w = w; W.h = h;
      r.setSize(w, h, false);
      c.aspect = w / h;
      H.m.uniforms.k.value = (h * tl) / (2 * Math.tan((c.fov * Math.PI) / 360));
      W.onco && W.onco();
      c.updateProjectionMatrix();
    };
    co();
    const ro = window.ResizeObserver ? new ResizeObserver(co) : null;
    ro && ro.observe(el);
    // Máy yếu thì giảm độ nét từng nấc để giữ chuyển động mượt
    let lt = 0, tb = 0, nk = 0, raf = 0;
    const nhip = (t) => {
      if (W.dung) return;
      raf = requestAnimationFrame(nhip);
      const g = lt ? t - lt : 16;
      lt = t;
      if (document.hidden) return;
      if (g < 200) {
        tb += g;
        if (++nk >= 45) {
          const f = tb / nk;
          if (f > 21 && tl > 0.8) { tl = Math.max(0.8, tl * 0.8); r.setPixelRatio(tl); W.w = 0; co(); }
          tb = nk = 0;
        }
      }
      W.di(Math.min(0.034, g / 1000));
    };
    W.di = (dt0) => {
      const dt = dt0 * W.cham;
      W.t += dt;
      S.uGio.value = W.t;
      W.buoc && W.buoc(dt, W.t, dt0);
      H.buoc(dt);
      if (W.rung > 0.001) { c.position.x += (Math.random() - 0.5) * W.rung; c.position.y += (Math.random() - 0.5) * W.rung; W.rung = duoi(W.rung, 0, 9, dt0); }
      r.render(s, c);
    };
    W.chay = () => (cancelAnimationFrame(raf), (raf = requestAnimationFrame(nhip)));
    W.huy = () => { W.dung = true; cancelAnimationFrame(raf); ro && ro.disconnect(); r.dispose(); r.forceContextLoss && r.forceContextLoss(); cv.remove(); };
    // Toạ độ màn hình của một điểm trong cảnh
    const v3 = new T.Vector3();
    W.man = (x, y, z = 0) => { v3.set(x, y, z).project(c); return [(v3.x * 0.5 + 0.5) * W.w, (0.5 - v3.y * 0.5) * W.h]; };
    return W;
  };

  /* ---------- Phông tranh vẽ: một dãy ảnh, chuyển dần từ ảnh này sang ảnh kia ---------- */
  CH.phong = async (W, urls, o = {}) => {
    const A = await Promise.all(urls.map((x) => CH.anh(x)));
    const U = { a: { value: A[0] }, b: { value: A[Math.min(1, A.length - 1)] }, k: { value: 0 }, r: { value: new T.Vector4(1, 1, 0, 0) }, r2: { value: new T.Vector4(1, 1, 0, 0) }, t: { value: new T.Color("#FFFFFF") } };
    A.forEach((t) => ((t.wrapS = o.lap ? T.MirroredRepeatWrapping || T.RepeatWrapping : T.ClampToEdgeWrapping), (t.needsUpdate = true)));
    const m = new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({ uniforms: U, depthTest: false, depthWrite: false, vertexShader: "varying vec2 v; void main(){ v = position.xy * .5 + .5; gl_Position = vec4(position.xy, 0., 1.); }", fragmentShader: "varying vec2 v; uniform sampler2D a, b; uniform float k; uniform vec4 r, r2; uniform vec3 t; void main(){ vec3 c = texture2D(a, v * r.xy + r.zw).rgb, d = texture2D(b, v * r2.xy + r2.zw).rgb; gl_FragColor = vec4(mix(c, d, k) * t, 1.);\n#include <colorspace_fragment>\n}" }));
    m.frustumCulled = false; m.renderOrder = -100;
    W.s.add(m);
    // Ảnh luôn phủ kín khung; phong: phần thừa để trôi. x, y từ 0 đến 1
    const dat = (q, x, y) => { const s = W.w / W.h, i = 16 / 9, z = o.phong || 1.22, h = 1 / z, w = (h * s) / i, g = w > 1 ? 1 / w : 1; q.value.set(w * g, h * g, o.lap ? x : (1 - w * g) * x, (1 - h * g) * y); };
    // Đặt tranh sao cho đường chân trời của tranh (yt, tính từ đáy ảnh) nằm đúng độ cao ys của màn hình (tính từ đáy)
    const chan = (yt, ys, x = 0.5) => { const sm = W.w / W.h, i = 16 / 9, h = Math.min(1 / (o.phong || 1), (1 - yt) / Math.max(0.05, 1 - ys), i / sm), w = (h * sm) / i; U.k.value = 0; U.r.value.set(w, h, (1 - w) * x, yt - ys * h); };
    return { U, m, so: A.length, chan, den(f, x = 0.5, yf = (n, k) => k) { const n = kep(Math.floor(f), 0, A.length - 1), k = f - n, e = 0.24; U.a.value = A[n]; U.b.value = A[Math.min(A.length - 1, n + 1)]; U.k.value = n >= A.length - 1 ? 0 : muot(kep((k - (1 - e)) / e, 0, 1)); dat(U.r, x, yf(n, k)); dat(U.r2, x, yf(n + 1, k - 1)); } };
  };

  /* ---------- Điều khiển: kéo ngón tay, di chuột, phím mũi tên ---------- */
  CH.lai = (el) => {
    const K = { trai: 0, phai: 0, dx: 0, cx: null, cham: 0, an: [], keo: null }, off = [], on = (e, n, f, o) => (e.addEventListener(n, f, o), off.push(() => e.removeEventListener(n, f, o)));
    let id = null, x0 = 0, y0 = 0, xl = 0, t0 = 0;
    on(el, "pointerdown", (e) => { if (e.target.closest("button")) return; id = e.pointerId; x0 = xl = e.clientX; y0 = e.clientY; t0 = performance.now(); K.cham = 1; K.x = e.clientX; K.y = e.clientY; K.an.push({ k: "xuong", x: e.clientX, y: e.clientY }); try { el.setPointerCapture(id); } catch (er) {} });
    on(el, "pointermove", (e) => {
      if (e.pointerType === "mouse") K.cx = e.clientX;
      if (e.pointerId !== id) return;
      K.dx += e.clientX - xl; xl = e.clientX; K.x = e.clientX; K.y = e.clientY;
      const X = e.clientX - x0, Y = e.clientY - y0;
      // Vuốt: báo một lần khi đi đủ xa
      if (K.vuot !== false && Math.max(Math.abs(X), Math.abs(Y)) > 26 && !K.da) { K.da = 1; K.an.push({ k: Math.abs(X) > Math.abs(Y) ? (X > 0 ? "phai" : "trai") : Y > 0 ? "xuongduoi" : "len" }); }
      if (K.da && K.lap && Math.abs(X) > 60) { K.da = 0; x0 = e.clientX; y0 = e.clientY; }
    });
    const tha = (e) => { if (e.pointerId !== id) return; id = null; K.cham = 0; if (!K.da && performance.now() - t0 < 350) K.an.push({ k: "go", x: e.clientX, y: e.clientY }); K.an.push({ k: "tha", x: e.clientX, y: e.clientY }); K.da = 0; };
    on(el, "pointerup", tha); on(el, "pointercancel", tha);
    const ph = (e, v) => {
      if (/^(INPUT|TEXTAREA)$/.test((e.target || {}).tagName)) return;
      const k = { ArrowLeft: "trai", a: "trai", A: "trai", ArrowRight: "phai", d: "phai", D: "phai", ArrowUp: "len", w: "len", W: "len", " ": "len", ArrowDown: "xuongduoi", s: "xuongduoi", S: "xuongduoi", Enter: "len" }[e.key];
      if (!k) return;
      e.preventDefault();
      if (k === "trai" || k === "phai") (K[k] = v), v && (K.cx = null);
      if (v && !e.repeat) K.an.push({ k, phim: 1 });
    };
    on(window, "keydown", (e) => ph(e, 1)); on(window, "keyup", (e) => ph(e, 0));
    on(el, "contextmenu", (e) => e.preventDefault());
    K.lay = () => K.an.splice(0);
    K.huy = () => off.forEach((f) => f());
    return K;
  };

  /* ---------- Âm thanh của trò chơi ---------- */
  const N5 = [523.3, 587.3, 659.3, 784, 880, 1046.5, 1174.7, 1318.5, 1568, 1760, 2093];
  CH.am = (k, n = 0) => {
    const s = L360.sound;
    if (!CH.tieng || !s || !s.tone) return;
    const t = s.tone, z = s.noise;
    ({
      nhay: () => t(300, { dur: 0.16, type: "sine", vol: 0.2, slide: 2.1 }),
      dat: () => (t(150, { dur: 0.09, type: "sine", vol: 0.16, slide: 0.6 }), z({ dur: 0.05, vol: 0.06, hp: 500 })),
      xu: () => { const f = N5[Math.min(10, n)]; t(f, { dur: 0.09, type: "triangle", vol: 0.2 }); t(f * 1.5, { t: 0.055, dur: 0.2, type: "triangle", vol: 0.17 }); },
      trong: () => { t(98, { dur: 0.55, type: "sine", vol: 0.5, slide: 0.62 }); t(392, { dur: 0.9, type: "triangle", vol: 0.14 }); t(587, { t: 0.02, dur: 0.8, type: "sine", vol: 0.1 }); },
      vut: () => { z({ dur: 0.35, vol: 0.14, hp: 900 }); t(240, { dur: 0.4, type: "sine", vol: 0.12, slide: 3.2 }); },
      nga: () => t(520, { dur: 0.6, type: "triangle", vol: 0.2, slide: 0.22 }),
      no: () => { z({ dur: 0.28, vol: 0.3, hp: 200 }); t(120, { dur: 0.3, type: "sine", vol: 0.4, slide: 0.4 }); },
      trung: () => { z({ dur: 0.08, vol: 0.18, hp: 700 }); t(220, { dur: 0.12, type: "square", vol: 0.1, slide: 0.5 }); },
      chuan: () => [0, 2, 4].forEach((i) => t(N5[Math.min(10, i + Math.min(5, n))], { t: i * 0.028, dur: 0.32, type: "triangle", vol: 0.17 })),
      thuong: () => [523.3, 659.3, 784, 1046.5, 1318.5].forEach((f, i) => t(f, { t: i * 0.06, dur: 0.4, type: "triangle", vol: 0.18 })),
      dem: () => t(660, { dur: 0.14, type: "triangle", vol: 0.22 }),
      vao: () => (t(988, { dur: 0.4, type: "triangle", vol: 0.24 }), t(1318, { t: 0.02, dur: 0.4, type: "sine", vol: 0.14 })),
      tich: () => t(1200, { dur: 0.03, type: "square", vol: 0.05 }),
      mo: () => { z({ dur: 0.2, vol: 0.1, hp: 2000 }); [392, 523.3, 659.3].forEach((f, i) => t(f, { t: 0.1 + i * 0.07, dur: 0.3, type: "triangle", vol: 0.17 })); },
      cuop: () => [659, 622, 587, 494].forEach((f, i) => t(f, { t: i * 0.09, dur: 0.18, type: "sawtooth", vol: 0.06 }))
    })[k]();
  };
  CH.rung = (x) => CH.tieng !== null && navigator.vibrate && navigator.vibrate(x);

  /* ---------- Bảng thông tin (DOM) ---------- */
  // Chữ nảy lên tại một điểm của cảnh
  CH.nay = (W, txt, x, y, cls = "", z = 0) => {
    const [a, b] = W.man(x, y, z), e = u.html(`<b class="ch-nay ${cls}" style="left:${a.toFixed(0)}px;top:${b.toFixed(0)}px">${txt}</b>`);
    W.lop.append(e);
    setTimeout(() => e.remove(), 1000);
  };
  // Chữ lớn giữa màn hình
  CH.lon = (W, txt, cls = "", ms = 1100) => {
    u.$$(".ch-lon", W.lop).forEach((x) => x.remove());
    const e = u.html(`<div class="ch-lon ${cls}">${txt}</div>`);
    W.lop.append(e);
    setTimeout(() => e.remove(), ms);
  };
  // Số chạy
  CH.so = (e, v, f = (x) => Math.round(x).toLocaleString("vi-VN")) => { if (e._v !== v) { e._v = v; e.textContent = f(v); } };

  /* ---------- Màn chuyển: vệt màu quét chéo, tên trò chơi nảy lên giữa ---------- */
  CH.chuyen = (img, giua, ms = 900) => new Promise((ok) => {
    const e = u.html(`<div class="ch-ch" aria-hidden="true"><i></i><i></i><i></i>${img ? `<img src="${img}" alt="">` : ""}</div>`);
    document.body.append(e);
    setTimeout(() => Promise.resolve(giua && giua()).catch((er) => console.warn(er)).then(() => setTimeout(() => { e.classList.add("ra"); ok(); setTimeout(() => e.remove(), 520); }, ms - 460)), 430);
  });

  /* ---------- Mở một lượt chơi ----------
     o: { kc, el, av, ten, seed, dung (số câu đúng của lượt), cau (số câu), luu (tiến độ các lượt trước), ban ([{u,n,a,s}] điểm của các bạn), hang, ma, th, het() → số giây còn lại của trận }
     Trả về { s: điểm cộng thêm, tong, luu, dong: [[nhãn, giá trị]…] } */
  CH.mo = async (o) => {
    const G = CH.TRO[o.kc], el = u.html(`<div class="ch" data-kc="${o.kc}"><div class="ch-lop"></div></div>`);
    let W = null, K = null, V = null;
    CH.tieng = o.tieng !== false;
    CH.dang = { dung: () => V && V.het && V.het("het") };
    const nap = CH.nap(G.khoi || []).then(() => (G.truoc ? G.truoc(o) : 0));
    nap.catch(() => {});
    await CH.chuyen(L360.Arena.LGO(o.kc), async () => {
      document.body.append(el);
      document.documentElement.classList.add("ch-mo");
      await nap;
      W = CH.san(el, G.san || {});
      W.lop = u.$(".ch-lop", el);
      K = CH.lai(el);
      V = await G.dung(W, K, o);
      W.di(0.016);
      W.chay();
    });
    if (!V) { el.remove(); document.documentElement.classList.remove("ch-mo"); CH.dang = null; throw new Error("Không mở được trò chơi"); }
    const kq = await new Promise((ok) => (V.xong = ok, V.batdau()));
    CH.dang = null;
    await ketLuot(el, W, o, kq);
    await CH.chuyen("", () => { K.huy(); W.huy(); el.remove(); document.documentElement.classList.remove("ch-mo"); }, 620);
    return kq;
  };
  // Bảng kết quả một lượt: tia sáng, số chạy, hạng mới
  const ketLuot = (el, W, o, kq) => new Promise((ok) => {
    const T0 = o.tren || [], v = CH.TRO[o.kc].dv || "", e = u.html(`<div class="ch-kq"><div class="ch-tia"></div><div class="ch-kqb"><p class="ch-kq1">${kq.loi || "Hết lượt chơi"}</p><b class="ch-kq2"><span>+0</span>${v}</b><div class="ch-kq3">${(kq.dong || []).map(([a, b]) => `<p><span>${a}</span><b>${b}</b></p>`).join("")}</div>${kq.vuot && kq.vuot.length ? `<p class="ch-kq4">Vừa vượt ${u.esc(kq.vuot.slice(0, 3).join(", "))}${kq.vuot.length > 3 ? ` và ${kq.vuot.length - 3} bạn` : ""}</p>` : ""}<button type="button" class="ch-nut">${o.tiep || "Trả lời tiếp"}</button></div></div>`);
    el.append(e);
    CH.am("thuong");
    const s = u.$(".ch-kq2 span", e), t0 = performance.now(), f = (t) => { const k = kep((t - t0 - 250) / 800, 0, 1); s.textContent = "+" + Math.round(kq.s * (1 - Math.pow(1 - k, 3))).toLocaleString("vi-VN"); k < 1 && e.isConnected && requestAnimationFrame(f); };
    requestAnimationFrame(f);
    let da = 0;
    const di = () => !da && ((da = 1), ok()), b = u.$(".ch-nut", e);
    b.onclick = di;
    setTimeout(di, o.nhanh ? 2200 : 3800);
  });
})();
