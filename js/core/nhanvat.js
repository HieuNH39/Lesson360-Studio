/* 360° Arena – nhân vật 3D kiểu hoạt hình, dựng hoàn toàn bằng mã (three.js): tô bóng hai nấc, viền nét, mắt vẽ tay, tóc từng lọn, áo quần vẽ trên vải rồi quấn quanh thân.
   Mã nhân vật: "@" + mỗi khe một kí tự base36, ví dụ "@1021004100000". Trang phục nằm ở js/core/trangphuc.js. */
(function () {
  const L360 = window.L360;
  const u = L360.u;
  const NV = {};
  /* ---------- Danh mục. Bậc giá: 0 miễn phí, a 50, b 100, c 200, d 400, e 800 xu ---------- */
  NV.PRICE = { 0: 0, a: 50, b: 100, c: 200, d: 400, e: 800 };
  const free = (l) => l.map((n) => [n, "0"]);
  NV.SLOTS = [
    ["da", "Màu da", free(["Sáng", "Hồng", "Vàng", "Mật ong", "Bánh mật", "Nâu", "Nâu đậm", "Xanh lá", "Xanh trời", "Tím"])],
    ["loai", "Nhân vật", [["Bạn nhỏ", "0"], ["Mèo", "b"], ["Gấu trúc", "b"], ["Thỏ", "b"], ["Robot", "c"], ["Người ngoài hành tinh", "c"], ["Cáo", "c"], ["Chú Tễu", "b"], ["Hổ", "b"], ["Cú mèo", "c"], ["Rồng nhí", "d"], ["Trâu vàng", "b"], ["Voi con", "b"], ["Khỉ", "b"]]],
    ["toc", "Kiểu tóc", [["Tóc ngắn", "0"], ["Mái bằng", "0"], ["Tóc bob", "0"], ["Đuôi ngựa", "0"], ["Hai bím", "0"], ["Đầu đinh", "0"], ["Tóc xoăn", "a"], ["Tóc dài", "a"], ["Tóc nhọn", "a"], ["Búi tó", "a"], ["Mohican", "b"], ["Hai búi", "b"], ["Vuốt ngược", "a"], ["Tỉa lớp", "a"], ["Tết vương miện", "b"], ["Đuôi ngựa lệch", "a"], ["Xoăn lọn dài", "b"], ["Hai đuôi ngựa", "b"], ["Rẽ ngôi Hàn", "a"], ["Tóc công chúa", "b"]]],
    ["mautoc", "Màu tóc", [["Đen", "0"], ["Nâu", "0"], ["Hạt dẻ", "0"], ["Vàng", "a"], ["Đỏ", "a"], ["Hồng", "a"], ["Tím", "a"], ["Xanh biển", "a"], ["Xanh lá", "a"], ["Bạc", "b"]]],
    ["mat", "Mắt", [["Tròn", "0"], ["Cười", "a"], ["Long lanh", "a"], ["Ngầu", "a"], ["Ngôi sao", "b"], ["Trái tim", "b"], ["Nháy mắt", "a"], ["Buồn ngủ", "a"]]],
    ["mieng", "Miệng", [["Mỉm cười", "0"], ["Cười to", "a"], ["Lè lưỡi", "a"], ["Ngạc nhiên", "a"]]],
    ["ao", "Trang phục", [["Áo phông", "0"], ["Đồng phục", "0"], ["Áo hoodie", "a"], ["Áo thể thao", "a"], ["Áo dài", "b"], ["Võ phục", "b"], ["Vest", "b"], ["Bộ ông già Noel", "c"], ["Áo tấc", "c"], ["Siêu nhân", "c"], ["Phi hành gia", "d"], ["Hoàng gia", "e"], ["Áo cờ đỏ sao vàng", "a"], ["Áo tứ thân", "b"], ["Áo bà ba", "b"], ["Áo thổ cẩm", "b"], ["Giáp tướng quân", "d"], ["Trang phục Văn Lang", "c"], ["Áo khoác bóng chày", "b"], ["Áo len cổ lọ", "a"], ["Blouse nhà khoa học", "b"], ["Áo bà ba khăn rằn", "b"], ["Áo khoác gió", "a"], ["Trang phục H'Mông", "c"], ["Trang phục Thái", "c"], ["Trang phục Dao đỏ", "c"], ["Trang phục Tày", "b"], ["Trang phục Chăm", "c"], ["Trang phục Khmer", "c"], ["Áo Nhật bình", "d"], ["Áo giao lĩnh", "c"], ["Đồ sân khấu", "d"], ["Techwear", "c"], ["Yếm bò", "b"], ["Đồng phục thuỷ thủ", "b"], ["Áo phao", "b"]]],
    ["mauao", "Màu áo", free(["Cam", "Xanh dương", "Xanh lá", "Đỏ", "Vàng", "Hồng", "Tím", "Trắng", "Đen", "Ngọc"])],
    ["mu", "Mũ", [["Không", "0"], ["Mũ lưỡi trai", "a"], ["Nơ", "a"], ["Mũ len", "a"], ["Nón lá", "a"], ["Khăn đóng", "b"], ["Mấn", "b"], ["Mũ Noel", "b"], ["Mũ tốt nghiệp", "b"], ["Sừng tuần lộc", "b"], ["Vương miện", "d"], ["Mũ phi hành gia", "d"], ["Nón quai thao", "b"], ["Mũ cối", "a"], ["Mũ lông chim Lạc", "c"], ["Mũ trụ tướng quân", "d"], ["Đầu lân", "e"], ["Khăn mỏ quạ", "a"], ["Tai nghe", "b"], ["Mũ tai bèo", "a"], ["Băng đô thể thao", "a"], ["Vòng hoa", "b"], ["Mũ bảo hiểm", "a"], ["Khăn Piêu", "c"], ["Mũ bạc H'Mông", "c"], ["Khăn Dao đỏ", "c"], ["Mũ nồi", "a"], ["Mũ đội ngược", "a"], ["Tai mèo", "a"], ["Nơ lớn", "b"], ["Kính phi công", "b"], ["Vương miện tiểu thư", "d"]]],
    ["kinh", "Kính", [["Không", "0"], ["Kính tròn", "a"], ["Kính râm", "a"], ["Kính ngôi sao", "b"], ["Kính bơi", "a"], ["Kính thực tế ảo", "c"], ["Kính gọng vàng", "a"]]],
    ["lung", "Sau lưng, tay cầm", [["Không", "0"], ["Ba lô", "a"], ["Lồng đèn ông sao", "b"], ["Quạt giấy", "a"], ["Áo choàng", "b"], ["Cánh thiên thần", "c"], ["Ba lô phản lực", "d"], ["Bút chì khổng lồ", "a"], ["Trống đồng", "c"], ["Cánh rồng", "e"], ["Cờ Tổ quốc", "a"], ["Sáo trúc", "a"], ["Đàn bầu", "c"], ["Quang gánh", "b"], ["Gươm thần", "d"], ["Nỏ thần", "d"], ["Tò he", "a"], ["Đàn ghi-ta", "b"], ["Cánh bướm", "c"], ["Ván trượt", "a"]]],
    ["thu", "Thú cưng", [["Không", "0"], ["Gà con", "b"], ["Mèo con", "b"], ["Trâu con", "c"], ["Cú thông thái", "c"], ["Robot mini", "c"], ["Rồng con", "e"], ["Rùa vàng", "d"], ["Chim Lạc", "d"], ["Lân con", "e"], ["Cá chép", "b"], ["Cún con", "b"], ["Chim cánh cụt", "b"], ["Drone", "c"]]],
    ["hieu", "Hiệu ứng", [["Không", "0"], ["Lấp lánh", "b"], ["Bong bóng", "b"], ["Hoa đào", "c"], ["Tuyết rơi", "c"], ["Trái tim", "c"], ["Lửa", "d"], ["Cầu vồng", "d"], ["Hoa sen", "c"], ["Hoa mai", "c"], ["Đèn trời", "d"], ["Sấm sét", "d"], ["Vòng phép", "d"], ["Nốt nhạc", "b"], ["Hào quang", "e"]]]
  ];
  NV.ID = Object.fromEntries(NV.SLOTS.map((s, i) => [s[0], i]));
  // Mã món đồ trên máy chủ: bậc giá + khe + số, VD "c_ao7"
  NV.item = (s, i) => `${NV.SLOTS[s][2][i][1]}_${NV.SLOTS[s][0]}${i}`;
  NV.price = (s, i) => NV.PRICE[NV.SLOTS[s][2][i][1]];
  NV.parse = (code) => {
    const c = /^@[0-9a-z]+$/.test(code || "") ? [...code.slice(1)].map((x) => parseInt(x, 36)) : NV.fromOld(code);
    return NV.SLOTS.map((s, i) => (c[i] >= 0 && c[i] < s[2].length ? c[i] : 0));
  };
  NV.code = (c) => "@" + c.map((x) => x.toString(36)).join("");
  // Nhân vật phẳng của các phiên trước → bản 3D gần nhất
  NV.fromOld = (k) => {
    const o = { phihanh: { ao: 10, mu: 11 }, robot: { loai: 4 }, tinhlinh: { da: 9, hieu: 1 }, meo: { loai: 1 }, aliens: { loai: 5 }, hanhtinh: { da: 1, mautoc: 5 }, tenlua: { lung: 6 }, cu: { thu: 4 } }[k] || {};
    return NV.SLOTS.map((s) => o[s[0]] || 0);
  };
  // Nhân vật khởi đầu: đơn giản, chỉ khác màu da, kiểu tóc và màu áo
  NV.rand = () => { const r = (n) => Math.floor(Math.random() * n), c = NV.SLOTS.map(() => 0); c[0] = r(5); c[2] = r(5); c[3] = r(3); c[6] = r(2); c[7] = r(10); return NV.code(c); };

  const SKIN = ["#FFE3D3", "#FFD3C6", "#FFDDB8", "#F3BE92", "#D99A6C", "#AD7250", "#7F4F38", "#B9EE9C", "#A5DAFF", "#D6BEFF"];
  // Ba nấc màu tóc: tối, chính, sáng
  const TOC3 = [["#17142A", "#2F2A4A", "#7C74AE"], ["#3A1F16", "#6E4330", "#C08A62"], ["#57281A", "#A0592F", "#EDB27A"], ["#A8651C", "#F0B53C", "#FFF0A8"], ["#6E1220", "#D43A34", "#FF9A78"], ["#A83268", "#F582B4", "#FFD6E8"], ["#3E2688", "#8C62E4", "#D4BCFF"], ["#173A94", "#3F7DEB", "#A9D4FF"], ["#0F5A46", "#35B47C", "#B2F2CC"], ["#6F7AA6", "#C6CFEA", "#FFFFFF"]];
  const HAIR = ["#33304A", "#6B432F", "#A8623C", "#FFCF5C", "#E2452F", "#FF93C0", "#9A6BF0", "#4C8DF5", "#3FBF7F", "#DDE4F2"];
  const CLO = ["#FF7A2E", "#3478F6", "#24A866", "#E53946", "#FFC42E", "#FF7FB2", "#8B57EE", "#F6F8FC", "#343A4E", "#16B3A8"];
  const MONG = ["#A85A30", "#9A5A2C", "#3E78D6", "#B0702A", "#B23A2C", "#C0438A", "#6A46C9", "#2B69D6", "#1E8B62", "#5A74B8"]; // màu mắt đi theo màu tóc
  NV.MAU = { da: SKIN, mautoc: HAIR, mauao: CLO };
  const SAN = -1.6, HS = 0.8; // mặt sân; cỡ đầu
  let T = null, loading = null;
  NV.ready = () => loading || (loading = (window.THREE && window.THREE.Scene ? Promise.resolve() : u.loadScript("js/vendor/three.l360.min.js?v=" + (NV.V3 || "3"))).then(() => ((T = NV.T = window.THREE), true)));
  NV.nap = (code) => NV.ready().then(() => { L360.NG.dat(T); return L360.NG.napMa(NV.parse(code)); });
  // Khối 3D của trò chơi (assets/choi/*.bin): toạ độ, pháp tuyến, màu từng đỉnh
  NV.doc = (b) => {
    const d = new DataView(b), mau = d.getUint8(3) === 67, n = d.getUint32(4, true), m = d.getUint32(8, true), f = new Float32Array(b, 16, 6), q = new Uint16Array(b, 40, n * 3), nn = new Int8Array(b, 40 + n * 6, n * 3);
    const P = new Float32Array(n * 3), N3 = new Float32Array(n * 3), g = new T.BufferGeometry();
    for (let i = 0; i < n * 3; i++) ((P[i] = f[i % 3] + (q[i] / 65535) * (f[3 + (i % 3)] - f[i % 3])), (N3[i] = nn[i] / 127));
    g.setAttribute("position", new T.BufferAttribute(P, 3));
    g.setAttribute("normal", new T.BufferAttribute(N3, 3));
    let o = 40 + n * 9;
    if (mau) {
      const c = new Uint8Array(b, o, n * 3), C = new Float32Array(n * 3);
      for (let i = 0; i < n * 3; i++) { const x = c[i] / 255; C[i] = x <= 0.04045 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4); }
      g.setAttribute("color", new T.BufferAttribute(C, 3));
      o += n * 3;
    }
    o += (4 - (o % 4)) % 4;
    g.setIndex(new T.BufferAttribute(new Uint16Array(b, o, m * 3), 1));
    return g;
  };

  /* ---------- Chất liệu hoạt hình ---------- */
  const DEN = { uL: { value: null }, uLc: { value: null }, uVi: { value: null }, uNen: { value: 1 }, uNet: { value: 0.0017 } };
  NV.DEN = DEN;
  const den = () => { if (!DEN.uL.value) { DEN.uL.value = new T.Vector3(0.42, 0.62, 0.66).normalize(); DEN.uLc.value = new T.Color(1, 1, 1); DEN.uVi.value = new T.Color("#FFF6EA"); } return DEN; };
  const lin = (h) => new T.Color(h);
  const VS = `varying vec3 vN, vP, vQ, vE; varying vec2 vU;
    #ifdef DAN
      uniform float uLac;
    #endif
    void main(){ vec3 p = position; vQ = position; vU = uv; vec4 w = modelMatrix * vec4(p, 1.); vP = w.xyz; vN = normalize(mat3(modelMatrix) * normal); vE = normalize(normalMatrix * normal); gl_Position = projectionMatrix * viewMatrix * w; }`;
  const FS = `varying vec3 vN, vP, vQ, vE; varying vec2 vU; uniform vec3 uMau, uTo, uL, uLc, uVi; uniform float uBong, uPhat, uMo, uNg, uV, uNen; uniform sampler2D uMap;
    void main(){ vec3 c = uMau; float a = uMo;
      #ifdef ANH
        vec4 t = texture2D(uMap, vU); c *= t.rgb; a *= t.a; if (a < .02) discard;
      #endif
      vec3 n = normalize(vN), v = normalize(cameraPosition - vP);
      #ifdef HAI
        if (!gl_FrontFacing) n = -n;
      #endif
      float d = dot(n, uL), s1 = smoothstep(uNg - .045, uNg + .045, d), s2 = smoothstep(-.62, -.3, d);
      #ifdef PHANG
        s1 = 1.; s2 = 1.;
      #endif
      vec3 dk = c * uTo; vec3 o = mix(mix(dk * vec3(.86, .85, .95), dk, s2), c, s1);
      o *= 1. + .06 * smoothstep(.55, 1., d);
      #ifdef TOC
        float g = atan(vQ.x, vQ.z), y0 = vQ.y - .70 - .035 * cos(g * 3.) , th = .062 + .034 * sin(g * 41.) + .016 * sin(g * 97. + 2.); float r = smoothstep(th, th - .018, abs(y0)) * smoothstep(-.35, .1, sin(g * 7. + .6)) * smoothstep(.05, .32, d); o = mix(o, c * 1.3 + vec3(.16, .17, .25), r * .78);
        float r2 = smoothstep(.02, .006, abs(y0 + .135 + .03 * sin(g * 41.))) * smoothstep(.2, .5, d); o = mix(o, c * 1.25 + vec3(.10, .11, .17), r2 * .55);
        o *= mix(.84, 1.03, smoothstep(-1.5, .7, vQ.y));
      #endif
      float f = 1. - max(dot(n, v), 0.); o += uVi * smoothstep(.60, .74, f * (.72 + .5 * max(n.y, 0.) + .25 * n.x)) * uV * (c * .55 + .25);
      vec3 h = normalize(uL + v); o += smoothstep(1. - .055 * uBong - .012, 1. - .055 * uBong + .012, dot(n, h)) * min(uBong, 1.) * .55;
      #ifdef KIM
        float k = vE.y * .5 + .5; o = c * (.55 + .75 * smoothstep(.30, .42, k) * smoothstep(.86, .60, k) + .5 * smoothstep(.80, .9, k)); o = mix(o * uTo * 1.15, o, s1);
      #endif
      o = mix(o, c * 1.25 + .05, uPhat); o *= uLc * uNen;
      gl_FragColor = vec4(o, a);
      #include <colorspace_fragment>
    }`;
  const KM = {};
  let trang1 = null;
  /* mau, anh: màu và ảnh vải; to: sắc của mảng tối; bong: độ bóng; kim: kim loại; phat: tự sáng; toc: vệt sáng của tóc; hai: hai mặt; phang: không bóng */
  const to = (mau, o = {}) => {
    const k = o.anh ? 0 : JSON.stringify([mau, o]);
    if (k && KM[k]) return KM[k];
    if (!trang1) { trang1 = new T.DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1, T.RGBAFormat); trang1.needsUpdate = true; }
    const D = {};
    if (o.anh) D.ANH = 1; if (o.toc) D.TOC = 1; if (o.kim) D.KIM = 1; if (o.hai) D.HAI = 1; if (o.phang) D.PHANG = 1;
    const m = new T.ShaderMaterial({
      defines: D, vertexShader: VS, fragmentShader: FS, side: o.hai ? T.DoubleSide : 0, transparent: !!(o.trong || o.mo < 1), depthWrite: o.ghi !== false,
      uniforms: Object.assign({ uMau: { value: lin(mau) }, uTo: { value: lin(o.to || "#C9B9E2") }, uBong: { value: o.bong || 0 }, uPhat: { value: o.phat || 0 }, uMo: { value: o.mo == null ? 1 : o.mo }, uNg: { value: o.ng == null ? 0.12 : o.ng }, uV: { value: o.vien == null ? 0.55 : o.vien }, uMap: { value: o.anh || trang1 } }, den())
    });
    const c = new T.Color(mau), hs = {};
    c.getHSL(hs);
    m.userData.net = o.net === 0 ? null : o.net || pha(mau, "#1B0F2E", 0.72);
    return k ? (KM[k] = m) : m;
  };
  // Viền nét: vỏ lật mặt, phình theo pháp tuyến, dày đều trên màn hình
  const KN = {};
  const net = (h, hai) => KN[h + hai] || (KN[h + hai] = new T.ShaderMaterial({ side: T.BackSide, uniforms: Object.assign({ uC: { value: lin(h) } }, den()), vertexShader: `uniform float uNet; void main(){ vec4 p = modelViewMatrix * vec4(position, 1.); vec3 n = normalize(normalMatrix * normal); p.xyz += n * min(uNet * -p.z, .05) ; gl_Position = projectionMatrix * p; }`, fragmentShader: "uniform vec3 uC; uniform float uNen; void main(){ gl_FragColor = vec4(uC * uNen, 1.);\n#include <colorspace_fragment>\n}" }));
  // Vẽ viền cho cả nhân vật: thêm vỏ vào từng khối
  const vien = (root) => {
    const l = [];
    root.traverse((x) => x.isMesh && x.material.userData.net && !x.userData.kv && l.push(x));
    l.forEach((x) => { const y = new T.Mesh(x.geometry, net(x.material.userData.net, 0)); y.userData.kv = 1; y.renderOrder = -1; x.add(y); });
    return root;
  };
  Object.assign(NV, { to, vien });

  /* ---------- Khối ---------- */
  const geo = {};
  const G = (k, f) => geo[k] || (geo[k] = f());
  const anhVai = (w, h, ve) => { const c = document.createElement("canvas"); c.width = w; c.height = h; ve(c.getContext("2d"), w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.wrapS = T.RepeatWrapping; t.anisotropy = 8; t.generateMipmaps = true; return t; };
  // Cũ → mới: chất liệu gọi theo kiểu trước đây vẫn dùng được
  const mat = (c, o = {}) => to(c, { bong: o.metalness > 0.3 ? 1 : o.roughness < 0.35 ? 0.8 : 0, kim: o.metalness > 0.3, phat: o.emissiveIntensity ? Math.min(1, o.emissiveIntensity) : 0, mo: o.transparent ? o.opacity : undefined, hai: o.side === 2 || o.hai, net: o.transparent ? 0 : undefined });
  const chat = (c, k, o = {}) => to(c, { hai: o.side === 2, toc: k === "toc" });
  const M3 = (g, m, p = [0, 0, 0], s, r) => {
    const x = new T.Mesh(g, typeof m === "string" ? mat(m) : m);
    x.position.set(...p);
    if (s) typeof s === "number" ? x.scale.setScalar(s) : x.scale.set(...s);
    if (r) x.rotation.set(...r);
    return x;
  };
  const sph = (r = 1) => G("s" + r, () => new T.SphereGeometry(r, 32, 22));
  const cyl = (a, b, h, n = 28) => G(`c${a}/${b}/${h}/${n}`, () => new T.CylinderGeometry(a, b, h, n));
  const cone = (r, h, n = 28) => G(`k${r}/${h}/${n}`, () => new T.ConeGeometry(r, h, n));
  const tor = (r, t, a = Math.PI * 2) => G(`t${r}/${t}/${a}`, () => new T.TorusGeometry(r, t, 12, 40, a));
  const cap = (r, h) => G(`p${r}/${h}`, () => new T.CapsuleGeometry(r, h, 8, 20));
  // Khối hộp bo góc
  const box = (w, h, d, r = 0.08) =>
    G(`b${w}/${h}/${d}/${r}`, () => {
      const s = new T.Shape(), x = w / 2 - r, y = h / 2 - r;
      s.moveTo(-x, -h / 2); s.lineTo(x, -h / 2); s.quadraticCurveTo(w / 2, -h / 2, w / 2, -y); s.lineTo(w / 2, y); s.quadraticCurveTo(w / 2, h / 2, x, h / 2); s.lineTo(-x, h / 2); s.quadraticCurveTo(-w / 2, h / 2, -w / 2, y); s.lineTo(-w / 2, -y); s.quadraticCurveTo(-w / 2, -h / 2, -x, -h / 2);
      const bt = Math.min(r, d / 2 - 0.005), dd = d - bt * 2;
      const e = new T.ExtrudeGeometry(s, { depth: dd, bevelEnabled: true, bevelSize: r * 0.6, bevelThickness: bt, bevelSegments: 4, curveSegments: 8 });
      e.translate(0, 0, -dd / 2);
      return e;
    });
  const flat = (k, pts, d = 0.06) =>
    G("f" + k, () => {
      const s = new T.Shape();
      pts.forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y)));
      const e = new T.ExtrudeGeometry(s, { depth: d, bevelEnabled: true, bevelSize: 0.02, bevelThickness: 0.02, bevelSegments: 2 });
      e.translate(0, 0, -d / 2);
      return e;
    });
  const star = (r, n = 5, k = 0.45) => Array.from({ length: n * 2 }, (_, i) => { const a = (i * Math.PI) / n + Math.PI / 2, q = i % 2 ? r * k : r; return [Math.cos(a) * q, Math.sin(a) * q]; });
  const heart = (r) => Array.from({ length: 30 }, (_, i) => { const a = (i / 30) * Math.PI * 2; return [(16 * Math.sin(a) ** 3 * r) / 17, ((13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)) * r) / 17]; });
  const add = (g, ...l) => (l.forEach((x) => x && g.add(x)), g);
  const cong = (a, b, t) => a + (b - a) * t;
  const mem = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  // Nội suy mượt qua các vòng [y, rx, rz, z lệch, x lệch]
  const noi = (R, t) => {
    const n = R.length - 1, f = t * n, i = Math.min(n - 1, Math.floor(f)), k = f - i, g = (j) => R[Math.max(0, Math.min(n, j))];
    return [0, 1, 2, 3, 4].map((c) => { const a = g(i - 1)[c] || 0, b = g(i)[c] || 0, d = g(i + 1)[c] || 0, e = g(i + 2)[c] || 0; return 0.5 * (2 * b + (d - a) * k + (2 * a - 5 * b + 4 * d - e) * k * k + (3 * b - a - 3 * d + e) * k * k * k); });
  };
  const lamMem = (g, seam) => {
    g.computeVertexNormals();
    if (seam) { const N = g.attributes.normal, [n, m] = seam; for (let j = 0; j < m; j++) { const a = j * n, b = a + n - 1, x = N.getX(a) + N.getX(b), y = N.getY(a) + N.getY(b), z = N.getZ(a) + N.getZ(b), l = Math.hypot(x, y, z) || 1; N.setXYZ(a, x / l, y / l, z / l); N.setXYZ(b, x / l, y / l, z / l); } }
    return g;
  };
  /* Ống quấn quanh trục y. Vòng xếp từ trên xuống. u = 0,5 là chính giữa mặt trước; v = 1 ở mép trên.
     nep(a, t): hệ số phồng theo góc và độ dài; tu, den: chỉ quấn một phần vòng (radian, 0 là phía trước) */
  const ong = (R, { n = 44, m = 26, nep, tu = -Math.PI, den: dn = Math.PI, day = 0 } = {}) => {
    const P = [], U = [], I = [], N = n + 1, full = dn - tu > 6.28;
    for (let j = 0; j <= m; j++) { const t = j / m, [y, rx, rz, zc, xc] = noi(R, t); for (let i = 0; i <= n; i++) { const a = tu + ((dn - tu) * i) / n, k = nep ? nep(a, t) : 1; P.push(xc + Math.sin(a) * rx * k, y, zc + Math.cos(a) * rz * k); U.push(i / n, 1 - t); } }
    for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) { const a = j * N + i, b = a + 1, c = a + N, d = c + 1; I.push(a, c, b, b, c, d); }
    if (day) { const c0 = P.length / 3, y = P[m * N * 3 + 1]; P.push(R[R.length - 1][4] || 0, y, R[R.length - 1][3] || 0); U.push(0.5, 0); for (let i = 0; i < n; i++) I.push(m * N + i, c0, m * N + i + 1); }
    const g = new T.BufferGeometry();
    g.setAttribute("position", new T.Float32BufferAttribute(P, 3)); g.setAttribute("uv", new T.Float32BufferAttribute(U, 2)); g.setIndex(I);
    return lamMem(g, full ? [N, m + 1] : null);
  };
  const O = (k, R, o) => G("o" + k, () => ong(R, o));
  // Lọn tóc: dải cong thon đầu, mặt cắt hình hạt thóc. P: các điểm, w: nửa bề ngang, d: nửa độ dày, tam: tâm để lọn quay lưng vào
  const lon = (P, w, d, { m = 15, n = 10, dau = 0.75, nhon = 2.1, tam = [0, 0, 0], xoan = 0, goc = 0.16 } = {}) => {
    const V = (a) => new T.Vector3(...a), c = new T.CatmullRomCurve3(P.map(V)), O0 = V(tam), p = [], I = [], U = [];
    for (let j = 0; j <= m; j++) {
      const t = j / m, q = c.getPoint(t), tg = c.getTangent(t), no = q.clone().sub(O0).normalize();
      no.addScaledVector(tg, -no.dot(tg)).normalize();
      const bi = new T.Vector3().crossVectors(tg, no).normalize(), k = Math.max(0.012, (dau + (1 - dau) * Math.min(1, t * 3)) * (1 - Math.pow(t, nhon)) * (dau >= 1 ? 1 : 0.12 + 0.88 * mem(0, goc, t))), x = xoan * t, cx = Math.cos(x), sx = Math.sin(x);
      for (let i = 0; i < n; i++) { const a = (i / n) * 6.2832, A = Math.cos(a) * w * k, s = Math.sin(a), B = s * d * Math.sqrt(k) * (s > 0 ? 1 : 0.55), A2 = A * cx - B * sx, B2 = A * sx + B * cx; p.push(q.x + bi.x * A2 + no.x * B2, q.y + bi.y * A2 + no.y * B2, q.z + bi.z * A2 + no.z * B2); U.push(i / n, t); }
    }
    for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) { const a = j * n + i, b = j * n + ((i + 1) % n), e = a + n, f = b + n; I.push(a, e, b, b, e, f); }
    return { p, I, U };
  };
  // Gộp nhiều lọn vào một khối để vẽ một lần
  const gopLon = (l) => { const P = [], I = [], U = []; l.forEach((x) => { const o = P.length / 3; for (const a of x.p) P.push(a); for (const a of x.U) U.push(a); for (const a of x.I) I.push(a + o); }); const g = new T.BufferGeometry(); g.setAttribute("position", new T.Float32BufferAttribute(P, 3)); g.setAttribute("uv", new T.Float32BufferAttribute(U, 2)); g.setIndex(I); g.computeVertexNormals(); return g; };
  Object.assign(NV, { cu: { to, anhVai, M3, G, O, ong, sph, cyl, cone, tor, cap, add, cong, mem, lon, gopLon, box, flat, star, heart, CLO, get T() { return T; } } });

  /* ---------- Đầu ---------- */
  // Khối đầu: tròn trên, thon cằm, mặt phẳng nhẹ
  let CON = false; // đầu con vật tròn và phính hơn đầu người
  const mat3 = (x, y, z) => { if (CON) { const h = Math.exp(-((y + 0.42) ** 2) * 5) * 0.1; return [x * (0.99 + h), y * (y < 0 ? 0.88 : 0.95), z * (z > 0 ? 0.92 + h * 0.6 : 0.96)]; } const k = mem(-0.32, -1, y), h = Math.exp(-((y + 0.3) ** 2) * 10) * 0.055; return [x * (0.95 - 0.13 * k + h), y * (y < 0 ? 0.94 : 1), z * (z > 0 ? 0.93 - 0.1 * k : 0.98 - 0.3 * k) + (z > 0 ? 0.05 * k : 0.1 * k)]; };
  const voi = (c, f) => { CON = c; try { return f(); } finally { CON = false; } };
  const dauG = (con) => G("dau2" + (con ? 1 : 0), () => voi(con, () => { const g = new T.SphereGeometry(1, 56, 40), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const [x, y, z] = mat3(p.getX(i), p.getY(i), p.getZ(i)); const m = z > 0 ? 0.03 * Math.exp(-(x * x * 260 + (y + 0.3) ** 2 * 200)) : 0; p.setXYZ(i, x, y, z + (con ? 0 : m)); } return lamMem(g, null); }));
  // Mặt nạ phía trước mang tranh vẽ mắt, miệng. 1 đơn vị = 580 điểm ảnh, tâm tranh ở y = -0,2
  const PX = 580, YT = -0.2;
  const matNa = (con) => G("matna" + (con ? 1 : 0), () => voi(con, () => {
    const n = 44, P = [], U = [], I = [], R = 1.012;
    for (let j = 0; j <= n; j++) for (let i = 0; i <= n; i++) {
      const x = (i / n - 0.5) * 1.72, y = YT + (0.5 - j / n) * 1.56;
      // Chiếu ngược lên mặt cầu đã nắn
      let a = x, b = y;
      for (let k = 0; k < 5; k++) { const [q, w] = mat3(a, b, 1); a += x - q; b += y - w; }
      const r = a * a + b * b, zz = Math.sqrt(Math.max(0.0001, 1 - Math.min(0.96, r)));
      const [X, Y, Z] = mat3(a, b, zz);
      P.push(X * R, Y * R, Z * R + 0.003); U.push(0.5 + (x * PX) / 1024, 0.5 + ((y - YT) * PX) / 1024);
    }
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const a = j * (n + 1) + i, b = a + 1, c = a + n + 1, d = c + 1; I.push(a, c, b, b, c, d); }
    const g = new T.BufferGeometry();
    g.setAttribute("position", new T.Float32BufferAttribute(P, 3)); g.setAttribute("uv", new T.Float32BufferAttribute(U, 2)); g.setIndex(I); g.computeVertexNormals();
    return g;
  }));
  const pha = (h, k, d) => { const a = new T.Color(h), b = new T.Color(k); return "#" + a.lerpColors(new T.Color().copyLinearToSRGB(a), new T.Color().copyLinearToSRGB(b), d).convertSRGBToLinear().getHexString(); };
  NV.pha = pha;
  /* Vẽ khuôn mặt. nham: 0 mở, 1 nhắm (chớp mắt) */
  const veMat = (x, { mat: k, mieng, mong, toc, da, nham, loai }) => {
    x.clearRect(0, 0, 1024, 1024);
    x.lineCap = x.lineJoin = "round";
    const X = (a) => 512 + a * PX, Y = (b) => 512 - (b - YT) * PX, muc = "#2B1A26", nau = pha(da, "#8A2F3A", 0.62);
    // Má hồng
    [-1, 1].forEach((s) => { const cx = X(s * 0.6), cy = Y(-0.47), g = x.createRadialGradient(cx, cy, 4, cx, cy, 78); g.addColorStop(0, "rgba(255,92,112,.42)"); g.addColorStop(1, "rgba(255,92,112,0)"); x.fillStyle = g; x.fillRect(cx - 90, cy - 90, 180, 180); x.strokeStyle = "rgba(226,70,92,.5)"; x.lineWidth = 5; [-18, 0, 18].forEach((d) => { x.beginPath(); x.moveTo(cx + d + 6, cy - 10); x.lineTo(cx + d - 6, cy + 10); x.stroke(); }); });
    const mot = (s) => {
      const nh = nham || k === 1 || (k === 6 && s > 0);
      x.save();
      x.translate(X(s * 0.375), Y(-0.17));
      x.scale(s * 1.34, 1.34);
      const mo = 1.0;
      // Lông mày
      x.strokeStyle = x.fillStyle = pha(toc, muc, 0.45);
      x.beginPath();
      const by = k === 3 ? 18 : k === 7 ? 4 : 0, bz = k === 3 ? 26 : k === 7 ? -14 : 0;
      x.moveTo(-54, -134 + bz); x.quadraticCurveTo(8, -170 - by * 0.2, 68, -138 - by); x.quadraticCurveTo(10, -157 + by * 0.1, -52, -122 + bz); x.closePath(); x.lineWidth = 5; x.fill(); x.stroke();
      if (nh) {
        x.strokeStyle = muc; x.lineWidth = 15; x.beginPath();
        if (k === 1 || k === 6) { x.moveTo(-66, 26); x.quadraticCurveTo(0, -76, 74, 22); } else { x.moveTo(-66, 8); x.quadraticCurveTo(4, 62, 76, 2); }
        x.stroke();
        x.lineWidth = 8; x.beginPath(); const q = k === 1 || k === 6 ? [[62, 4, 88, -8]] : [[70, 12, 92, 22], [50, 30, 66, 48]]; q.forEach(([a, b, c, d]) => { x.moveTo(a, b); x.lineTo(c, d); }); x.stroke();
        return x.restore();
      }
      const tren = k === 7 ? 34 : k === 3 ? 26 : 0, to2 = k === 2 ? 1.08 : 1;
      x.scale(to2 * mo, to2 * mo);
      const vanh = () => { x.beginPath(); x.moveTo(-64, 14); x.bezierCurveTo(-54, -74 + tren, 8, -112 + tren, 58, -66 + tren * 0.8); x.bezierCurveTo(78, -44 + tren * 0.5, 84, -10, 76, 24); x.bezierCurveTo(66, 74, 24, 98, -12, 92); x.bezierCurveTo(-46, 86, -66, 54, -64, 14); x.closePath(); };
      x.save(); vanh(); x.clip();
      let g = x.createLinearGradient(0, -100 + tren, 0, 95); g.addColorStop(0, "#C9CEE6"); g.addColorStop(0.3, "#FFFFFF"); g.addColorStop(1, "#FFFFFF"); x.fillStyle = g; x.fillRect(-120, -130, 240, 260);
      if (k === 4 || k === 5) {
        x.save(); x.translate(4, 6); x.scale(s, 1); x.fillStyle = k === 4 ? "#FFC21F" : "#FF4F78"; x.strokeStyle = k === 4 ? "#C97A00" : "#B01F48"; x.lineWidth = 8; x.beginPath();
        if (k === 4) for (let i = 0; i < 10; i++) { const a = -1.5708 + (i * Math.PI) / 5, r = i % 2 ? 32 : 70; x.lineTo(Math.cos(a) * r, Math.sin(a) * r); } else { x.moveTo(0, 58); x.bezierCurveTo(-92, -6, -58, -76, 0, -32); x.bezierCurveTo(58, -76, 92, -6, 0, 58); }
        x.closePath(); x.fill(); x.stroke(); x.fillStyle = "rgba(255,255,255,.9)"; x.beginPath(); x.ellipse(-20, -20, 12, 16, 0.4, 0, 7); x.fill(); x.restore();
      } else {
        const rx = 61, ry = 84, cy = 2;
        x.beginPath(); x.ellipse(5, cy, rx, ry, 0, 0, 7); g = x.createLinearGradient(0, cy - ry, 0, cy + ry); g.addColorStop(0, pha(mong, "#120812", 0.72)); g.addColorStop(0.42, mong); g.addColorStop(0.78, pha(mong, "#FFD9A8", 0.24)); g.addColorStop(1, pha(mong, "#FFE6C0", 0.5)); x.fillStyle = g; x.fill();
        x.save(); x.clip(); x.globalCompositeOperation = "screen"; for (let i = 0; i < 15; i++) { const a = 0.28 + (i / 14) * 2.58; x.strokeStyle = "rgba(255,255,255,.17)"; x.lineWidth = 4; x.beginPath(); x.moveTo(5 + Math.cos(a) * 26, cy + Math.sin(a) * 38); x.lineTo(5 + Math.cos(a) * 52, cy + Math.sin(a) * 76); x.stroke(); } g = x.createRadialGradient(5, cy + 62, 4, 5, cy + 62, 54); g.addColorStop(0, "rgba(255,255,255,.6)"); g.addColorStop(1, "rgba(255,255,255,0)"); x.fillStyle = g; x.fillRect(-90, 0, 190, 130); x.restore();
        x.strokeStyle = pha(mong, "#120812", 0.72); x.lineWidth = 9; x.beginPath(); x.ellipse(5, cy, rx - 3, ry - 3, 0, 0, 7); x.stroke();
        x.fillStyle = pha(mong, "#0C0510", 0.86); x.beginPath(); x.ellipse(5, cy - 2, 23, 36, 0, 0, 7); x.fill();
      }
      // Bóng mi đổ xuống
      g = x.createLinearGradient(0, -104 + tren, 0, -28 + tren); g.addColorStop(0, "rgba(30,14,46,.62)"); g.addColorStop(1, "rgba(30,14,46,0)"); x.fillStyle = g; x.fillRect(-120, -130, 240, 130);
      x.restore();
      if (k !== 4 && k !== 5) { x.save(); x.scale(s, 1); x.fillStyle = "#FFFFFF"; x.beginPath(); x.ellipse(-17, -32 + tren * 0.7, 19, 25, 0.25, 0, 7); x.fill(); x.beginPath(); x.ellipse(27, 34, 10, 12, 0.2, 0, 7); x.fill(); if (k === 2) { x.beginPath(); x.ellipse(26, -30, 8, 10, 0, 0, 7); x.fill(); x.beginPath(); for (let i = 0; i < 8; i++) { const a = (i * Math.PI) / 4, r = i % 2 ? 4 : 17; x.lineTo(-16 + Math.cos(a) * r, 42 + Math.sin(a) * r); } x.fill(); } x.restore(); }
      // Mi trên dày, đuôi vểnh
      x.fillStyle = muc; x.beginPath();
      if (k === 0 || k === 3 || k === 7) { x.moveTo(-72, 14); x.bezierCurveTo(-62, -80 + tren, 4, -126 + tren, 62, -80 + tren * 0.85); x.bezierCurveTo(76, -68 + tren * 0.6, 86, -54 + tren * 0.5, 100, -40 + tren * 0.35); x.bezierCurveTo(94, -30 + tren * 0.3, 88, -24, 82, -14); x.bezierCurveTo(80, -42 + tren * 0.6, 48, -86 + tren, 6, -89 + tren); x.bezierCurveTo(-30, -91 + tren, -52, -52 + tren * 0.7, -61, 14); x.closePath(); x.fill(); }
      else { x.moveTo(-76, 20); x.bezierCurveTo(-66, -82 + tren, 2, -132 + tren, 64, -84 + tren * 0.85); x.bezierCurveTo(78, -72 + tren * 0.6, 90, -62 + tren * 0.5, 108, -60 + tren * 0.4); x.bezierCurveTo(102, -44 + tren * 0.4, 94, -34 + tren * 0.3, 92, -22); x.bezierCurveTo(102, -22, 108, -22, 114, -26); x.bezierCurveTo(108, -8, 96, 0, 82, 6); x.bezierCurveTo(82, -38 + tren * 0.6, 48, -88 + tren, 6, -90 + tren); x.bezierCurveTo(-30, -92 + tren, -54, -52 + tren * 0.7, -62, 18); x.closePath(); x.fill(); }
      // Mí trên, mi dưới
      x.strokeStyle = nau; x.lineWidth = 5.5; x.beginPath(); x.moveTo(-44, -98 + tren * 0.6); x.quadraticCurveTo(10, -140 + tren * 0.6, 70, -106 + tren * 0.4); x.stroke();
      x.strokeStyle = pha(nau, muc, 0.35); x.lineWidth = 6; x.beginPath(); x.moveTo(72, 42); x.quadraticCurveTo(52, 88, 8, 96); x.stroke();
      x.restore();
    };
    mot(-1); mot(1);
    // Mũi, miệng
    x.strokeStyle = nau; x.lineWidth = 6; x.beginPath(); x.moveTo(X(-0.012), Y(-0.4)); x.quadraticCurveTo(X(0.015), Y(-0.415), X(0.026), Y(-0.4)); x.stroke();
    const my = Y(-0.58), mx = X(0);
    if (loai === 9 || loai === 12) return;
    if (mieng === 0) { x.strokeStyle = pha(nau, muc, 0.3); x.lineWidth = 8.5; x.beginPath(); x.moveTo(mx - 46, my - 10); x.quadraticCurveTo(mx, my + 30, mx + 46, my - 10); x.stroke(); x.lineWidth = 6; x.beginPath(); x.moveTo(mx - 52, my - 14); x.lineTo(mx - 42, my - 6); x.moveTo(mx + 52, my - 14); x.lineTo(mx + 42, my - 6); x.stroke(); }
    else if (mieng === 3) { x.fillStyle = "#8E2436"; x.strokeStyle = muc; x.lineWidth = 7; x.beginPath(); x.ellipse(mx, my + 6, 25, 32, 0, 0, 7); x.fill(); x.stroke(); x.fillStyle = "#FF8B95"; x.beginPath(); x.ellipse(mx, my + 22, 16, 12, 0, 0, 7); x.fill(); }
    else {
      x.fillStyle = "#9C2A3C"; x.strokeStyle = muc; x.lineWidth = 7; x.beginPath(); x.moveTo(mx - 64, my - 22); x.quadraticCurveTo(mx, my - 6, mx + 64, my - 22); x.bezierCurveTo(mx + 58, my + 38, mx + 28, my + 58, mx, my + 58); x.bezierCurveTo(mx - 28, my + 58, mx - 58, my + 38, mx - 64, my - 22); x.closePath(); x.fill();
      x.save(); x.clip(); x.fillStyle = "#FF8792"; x.beginPath(); x.ellipse(mx, my + 54, 38, 28, 0, 0, 7); x.fill(); x.fillStyle = "#fff"; x.fillRect(mx - 60, my - 30, 120, 24); x.beginPath(); x.moveTo(mx - 60, my - 8); x.quadraticCurveTo(mx, my + 10, mx + 60, my - 8); x.fill(); x.restore(); x.stroke();
      if (mieng === 2) { x.fillStyle = "#FF7F8E"; x.lineWidth = 6; x.strokeStyle = "#B23A50"; x.beginPath(); x.moveTo(mx - 4, my + 30); x.lineTo(mx - 4, my + 74); x.quadraticCurveTo(mx + 18, my + 104, mx + 40, my + 74); x.lineTo(mx + 40, my + 28); x.fill(); x.stroke(); x.beginPath(); x.moveTo(mx + 18, my + 40); x.lineTo(mx + 18, my + 70); x.stroke(); }
    }
  };
    /* ---------- Tóc: chỏm ôm sọ và từng lọn nhọn đuôi ---------- */
  const D2R = Math.PI / 180;
  // Điểm trên mặt đầu theo phương vị az (0 là phía trước, dương sang phải) và độ cao el, cách tâm r lần
  const S = (az, el, r = 1.05) => { const a = az * D2R, e = el * D2R, [x, y, z] = mat3(Math.sin(a) * Math.cos(e), Math.sin(e), Math.cos(a) * Math.cos(e)); return [x * r, y * r, z * r]; };
  // Lọn bám theo đầu từ (a0, e0) tới (a1, e1)
  const bam = (a0, e0, a1, e1, w, d = 0.1, o = {}) => { const n = 5, P = []; for (let i = 0; i <= n; i++) { const t = i / n, q = t * t * (3 - 2 * t); P.push(S(cong(a0, a1, q), cong(e0, e1, t), (o.r || 1.045) + Math.sin(Math.PI * t) * (o.phong == null ? 0.07 : o.phong) + (o.hat || 0) * t * t)); } return lon(P, w, d, o); };
  // Lọn tự do theo toạ độ
  const td = (P, w, d = 0.1, o = {}) => lon(P, w, d, o);
  const doi = (f) => [-1, 1].flatMap(f);
  const mai = {
    // Mái lưa thưa rẽ lệch
    lech: () => [[24, 66, -46, 6, 0.2], [18, 70, -26, 12, 0.2], [14, 72, -6, 16, 0.17], [16, 70, 16, 14, 0.18], [20, 68, 36, 10, 0.2], [26, 62, 54, 2, 0.17]].map(([a, b, c, d, w]) => bam(a, b, c, d, w, 0.11, { phong: 0.1, hat: 0.02 })),
    // Mái rủ từng lọn
    ru: () => [[-20, 70, -58, 0, 0.19], [-14, 72, -36, 9, 0.18], [-7, 74, -15, 6, 0.16], [2, 74, 5, 13, 0.14], [9, 74, 20, 7, 0.17], [15, 72, 40, 10, 0.18], [22, 70, 60, 0, 0.18]].map(([a, b, c, d, w]) => bam(a, b, c, d, w, 0.1, { phong: 0.09 })),
    // Mái bằng
    bang: () => [-60, -44, -29, -14, 0, 14, 29, 44, 60].map((a, i) => bam(a * 0.5, 72, a, 8 - (i % 2) * 2.5, 0.155, 0.1, { phong: 0.08, nhon: 5, dau: 0.6 })),
    // Vuốt ngược
    nguoc: () => [-52, -34, -17, 0, 17, 34, 52].map((a) => td([S(a, 24, 1.02), S(a * 0.9, 46, 1.2), S(a * 0.8, 72, 1.24), S(180 - a * 0.7, 74, 1.16), S(180 - a * 0.7, 42, 1.08)], 0.21, 0.12, { dau: 0.35, nhon: 3 })),
    // Rẽ ngôi giữa kiểu Hàn
    giua: () => [...doi((s) => [bam(s * 5, 74, s * 26, 14, 0.19, 0.11, { phong: 0.14 }), bam(s * 8, 72, s * 44, 2, 0.2, 0.11, { phong: 0.14, hat: 0.03 }), bam(s * 14, 68, s * 62, -8, 0.18, 0.1, { phong: 0.12 })])],
    // Hoang dã
    nhon: () => [[-10, 70, -56, 14, 0.2], [-6, 72, -34, 20, 0.19], [-2, 74, -14, 10, 0.17], [4, 74, 8, 24, 0.15], [8, 72, 26, 12, 0.19], [12, 70, 50, 18, 0.2]].map(([a, b, c, d, w]) => bam(a, b, c, d, w, 0.13, { phong: 0.16, hat: 0.08 }))
  };
  // Tóc mai hai bên, tóc sau
  const ben = (e = -14, w = 0.15, o = {}) => doi((s) => [bam(s * 40, 70, s * 74, e, w, 0.1, Object.assign({ goc: 0.4 }, o)), bam(s * 60, 66, s * 90, e - 6, w * 1.1, 0.1, Object.assign({ goc: 0.4 }, o))]);
  const sau = (e, n = 7, w = 0.27, o = {}) => Array.from({ length: n }, (_, i) => { const a = 100 + (i * 160) / (n - 1); return bam(a, 68, a, e - (i % 2) * 7, w, 0.13, Object.assign({ phong: 0.09, goc: 0.4 }, o)); });
  // Tóc dài sau lưng tới y, đuôi cong nhẹ
  const dai = (y, n = 9, w = 0.23, o = {}) => Array.from({ length: n }, (_, i) => { const a = (96 + (i * 168) / (n - 1)) * D2R, x = Math.sin(a), z = Math.cos(a), k = 1 + (o.xoe || 0), g = (i % 2) * 0.12, q = o.gon || 0; return td([S(a / D2R, 56, 1.06), S(a / D2R, 12, 1.12), [x * 1.0 * (1 - q), -0.62, z * 0.98 * (1 - q * 0.6) - 0.02], [x * 0.94 * k * (1 - q), cong(-0.62, y, 0.55), z * 0.8 - 0.1 + (o.song ? 0.07 : 0)], [x * 0.92 * k * (1 - q), y + g, z * 0.72 - 0.16]], w, 0.12, Object.assign({ tam: [0, -0.4, 0], m: 16 }, o)); });
  const chom = (e = -20) => { const g = new T.SphereGeometry(1, 40, 28), p = g.attributes.position, I = g.index.array, o = []; for (let i = 0; i < p.count; i++) { const [x, y, z] = mat3(p.getX(i), p.getY(i), p.getZ(i)); p.setXYZ(i, x * 1.045, y * (1.05 + 0.09 * mem(0.4, 1, y)) + 0.005, z * 1.05); } const giu = (i) => { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), a = Math.atan2(Math.abs(x), z) / D2R; return y > (a < 50 ? 0.62 : a < 78 ? cong(0.62, -0.05, (a - 50) / 28) : a < 100 ? cong(-0.05, Math.sin(e * D2R), (a - 78) / 22) : Math.sin(e * D2R)); }; for (let i = 0; i < I.length; i += 3) if (giu(I[i]) && giu(I[i + 1]) && giu(I[i + 2])) o.push(I[i], I[i + 1], I[i + 2]); g.setIndex(o); g.computeVertexNormals(); return { p: Array.from(p.array), I: o, U: Array.from(g.attributes.uv.array) }; };
  // Búi tròn có xoáy
  const bui = (c, r) => { const l = []; for (let i = 0; i < 7; i++) { const a = (i / 7) * 6.283; l.push(td([[c[0] + Math.cos(a) * r * 0.25, c[1] + r * 0.98, c[2] + Math.sin(a) * r * 0.25], [c[0] + Math.cos(a + 0.5) * r * 0.95, c[1] + r * 0.55, c[2] + Math.sin(a + 0.5) * r * 0.95], [c[0] + Math.cos(a + 1.1) * r * 1.08, c[1] - r * 0.15, c[2] + Math.sin(a + 1.1) * r * 1.08], [c[0] + Math.cos(a + 1.7) * r * 0.6, c[1] - r * 0.85, c[2] + Math.sin(a + 1.7) * r * 0.6]], r * 0.52, r * 0.24, { tam: c, nhon: 5, dau: 0.4 })); } return l; };
  // Bím tết theo đường cong
  const bim = (P, r, n = 7) => { const c = new T.CatmullRomCurve3(P.map((a) => new T.Vector3(...a))), l = []; for (let i = 0; i < n; i++) for (const s of [-1, 1]) { const t0 = i / n, t1 = Math.min(1, t0 + 1.7 / n), a = c.getPoint(t0), b = c.getPoint(t1), k = r * (1 - t0 * 0.35), m = c.getPoint((t0 + t1) / 2); l.push(td([[a.x + s * k * 0.75, a.y, a.z], [m.x + s * k * 0.95, m.y + k * 0.2, m.z + k * 0.5], [b.x - s * k * 0.25, b.y, b.z + k * 0.35]], k * 0.72, k * 0.62, { tam: [m.x, m.y, m.z - 1], nhon: 3, dau: 0.5, m: 7 })); } return l; };
  // Đuôi tóc buộc: gốc c, hướng rủ
  const duoi = (c, h, l, n = 6, w = 0.17, o = {}) => Array.from({ length: n }, (_, i) => { const a = (i / n) * 6.283, k = 0.13 + (i % 2) * 0.05; return td([[c[0], c[1], c[2]], [c[0] + h[0] * 0.28 + Math.cos(a) * k, c[1] + 0.12 + Math.sin(a) * 0.05, c[2] + h[2] * 0.3 + Math.sin(a) * k], [c[0] + h[0] * 0.62 + Math.cos(a) * k * 1.5, c[1] - l * 0.42, c[2] + h[2] * 0.5 + Math.sin(a) * k * 1.3], [c[0] + h[0] * 0.7 + Math.cos(a) * k * 0.7 + (o.cong || 0), c[1] - l * (0.86 + (i % 3) * 0.07), c[2] + h[2] * 0.42 + Math.sin(a) * k * 0.6]], w, 0.12, Object.assign({ tam: [c[0] + h[0] * 0.55, c[1] - l * 0.4, c[2] + h[2] * 0.45], m: 16, dau: 0.55 }, o)); });
  const quan = (n, r0, y0, y1, sd) => { const l = []; let k = sd; const R = () => (k = (k * 16807) % 2147483647) / 2147483647; for (let i = 0; i < n; i++) { const a = (i * 137.5) % 360, e = cong(y1, y0, Math.pow(i / n, 0.8)); const az = a > 180 ? a - 360 : a; if (Math.abs(az) < 56 && e < 34) continue; const c = S(az, e, 1.1), r = r0 * (0.8 + R() * 0.45); l.push(td([[c[0], c[1] + r, c[2]], [c[0] + r, c[1], c[2] + r * 0.4], [c[0], c[1] - r, c[2] + r * 0.2], [c[0] - r * 0.8, c[1] - r * 0.2, c[2]], [c[0] - r * 0.1, c[1] + r * 0.4, c[2] + r * 0.2]].map((q) => [q[0] * 1.02, q[1], q[2] * 1.02]), r * 0.72, r * 0.62, { nhon: 6, dau: 0.6, m: 12 })); } return l; };
  // [phần gắn vào đầu, phần đung đưa: {khối, gốc xoay}, dây buộc [vị trí, cỡ, xoay]]
  const TOC = {
    0: () => ({ g: [chom(-24), ...mai.lech(), ...ben(-10, 0.14), ...sau(-34, 7), td([[0.02, 1.0, 0.1], [0.06, 1.24, 0.12], [0.24, 1.36, 0.1], [0.42, 1.24, 0.12]], 0.075, 0.05, { nhon: 1.6 }), td([[-0.02, 1.0, 0.0], [-0.08, 1.18, 0.02], [-0.22, 1.26, 0.0], [-0.34, 1.17, 0.02]], 0.06, 0.045, { nhon: 1.6 })] }),
    1: () => ({ g: [chom(-26), ...mai.bang(), ...ben(-20, 0.16, { nhon: 4 }), ...sau(-36, 8, 0.25, { nhon: 4 })] }),
    2: () => ({ g: [chom(-26), ...mai.ru(), ...doi((s) => [td([S(s * 52, 58), S(s * 72, 18, 1.12), [s * 1.0, -0.5, 0.36], [s * 0.86, -1.02, 0.42], [s * 0.7, -1.14, 0.5]], 0.2, 0.11, { nhon: 3.4 }), td([S(s * 74, 54), S(s * 92, 14, 1.14), [s * 1.08, -0.5, 0.02], [s * 0.96, -1.04, 0.1], [s * 0.78, -1.18, 0.2]], 0.24, 0.13, { nhon: 3.4 })]), ...Array.from({ length: 6 }, (_, i) => { const a = 112 + i * 27.2, x = Math.sin(a * D2R), z = Math.cos(a * D2R); return td([S(a, 56), S(a, 8, 1.14), [x * 1.04, -0.55, z * 1.0], [x * 0.9, -1.04, z * 0.86], [x * 0.66, -1.16, z * 0.6]], 0.27, 0.13, { nhon: 3.4 }); })] }),
    3: () => ({ g: [chom(-22), ...mai.ru(), ...ben(-34, 0.1), ...sau(-20, 7, 0.27, { phong: 0.05 })], d: [{ l: duoi([0, 0, 0], [0, 0, -0.62], 1.9, 7, 0.2), p: [0, 0.62, -0.92] }], b: [[[0, 0.62, -0.96], 0.17, [0.5, 0, 0]]] }),
    4: () => ({ g: [chom(-24), ...mai.ru(), ...ben(-16, 0.13), ...sau(-28, 7, 0.26, { phong: 0.05 })], d: doi((s) => [{ l: bim([[0, 0, 0], [s * 0.2, -0.35, 0.08], [s * 0.2, -0.85, 0.2], [s * 0.1, -1.3, 0.24]], 0.16, 8), p: [s * 0.84, -0.46, -0.1] }]), b: doi((s) => [[[s * 0.95, -1.74, 0.13], 0.09, [0.2, 0, 0]], [[s * 0.86, -0.46, -0.1], 0.13, [0, 0, s * 0.7]]]) }),
    5: () => ({ g: [] }),
    6: () => ({ g: [chom(-26), ...quan(92, 0.2, -30, 88, 77), ...[-40, -20, 0, 20, 40].map((a, i) => { const c = S(a, 30 - (i % 2) * 6, 1.08), r = 0.17; return td([[c[0], c[1] + r, c[2]], [c[0] + r, c[1], c[2] + 0.06], [c[0], c[1] - r, c[2] + 0.04], [c[0] - r * 0.8, c[1], c[2]], [c[0], c[1] + r * 0.4, c[2] + 0.05]], 0.12, 0.1, { nhon: 6, dau: 0.6 }); })] }),
    7: () => ({ g: [chom(-24), ...mai.ru(), ...doi((s) => [td([S(s * 50, 58), S(s * 68, 16, 1.1), [s * 0.96, -0.6, 0.4], [s * 0.82, -1.2, 0.46], [s * 0.76, -1.62, 0.42]], 0.13, 0.09, { m: 16 })])], d: [{ l: dai(-2.0, 10, 0.25, { xoe: 0.08 }), p: [0, 0, 0] }] }),
    8: () => ({ g: [chom(-24), ...mai.nhon(), ...ben(-6, 0.15, { hat: 0.12 }), ...[[-50, 62, -76, 40, 1.52], [-20, 74, -52, 66, 1.62], [14, 80, 10, 82, 1.66], [44, 70, 66, 58, 1.58], [80, 62, 92, 30, 1.48], [120, 64, 128, 50, 1.6], [180, 74, 180, 66, 1.62], [-120, 64, -128, 50, 1.6], [-84, 60, -96, 22, 1.44], [150, 44, 152, 18, 1.52], [-150, 44, -152, 18, 1.52], [180, 40, 180, 4, 1.5], [128, 26, 132, -14, 1.36], [-128, 26, -132, -14, 1.36], [165, 14, 168, -26, 1.32], [-165, 14, -168, -26, 1.32]].map(([a, b, c, d, r]) => td([S(a, b, 0.98), S(cong(a, c, 0.4), cong(b, d, 0.3), 1.22), S(c, d, r)], 0.27, 0.2, { dau: 0.95, nhon: 1.5 }))] }),
    9: () => ({ g: [chom(-22), ...mai.nguoc(), ...ben(-22, 0.09), ...sau(-24, 7, 0.27, { phong: 0.04 }), ...bui([0, 1.2, -0.32], 0.36)], b: [[[0, 0.98, -0.26], 0.27, [-1.3, 0, 0]]] }),
    10: () => ({ g: [chom(-20), ...[-10, 14, 36, 58, 80, 102, 124, 146].map((e, i) => { const a = (90 - e) * D2R, z = Math.sin(a), y = Math.cos(a), h = 1.52 + Math.sin((i / 7) * Math.PI) * 0.22; return td([[0, y * 0.96, z * 0.96 - 0.02], [0, y * 1.25 + 0.06, z * 1.2], [0, y * h + 0.1, z * h - 0.16]], 0.2, 0.22, { dau: 1, nhon: 1.7, tam: [0.6, 0, 0] }); })] }),
    11: () => ({ g: [chom(-24), ...mai.ru(), ...ben(-30, 0.1), ...sau(-26, 7, 0.27, { phong: 0.05 }), ...doi((s) => bui([s * 0.66, 0.98, -0.18], 0.33))], b: doi((s) => [[[s * 0.54, 0.8, -0.14], 0.24, [0.2, 0, -s * 0.62]]]) }),
    12: () => ({ g: [chom(-24), ...mai.nguoc(), ...doi((s) => [bam(s * 60, 40, s * 96, 4, 0.18, 0.08, { phong: 0.04 }), bam(s * 76, 30, s * 100, -16, 0.16, 0.08, { phong: 0.04 })]), ...sau(-30, 7, 0.27, { phong: 0.05 })] }),
    13: () => ({ g: [chom(-26), ...mai.giua(), ...sau(-30, 7, 0.27, { phong: 0.13 }), ...Array.from({ length: 9 }, (_, i) => { const a = 84 + i * 24, x = Math.sin(a * D2R), z = Math.cos(a * D2R); return td([S(a, 20, 1.04), S(a, -24, 1.12), [x * 0.96, -1.0, z * 0.9], [x * 1.12, -1.3 - (i % 2) * 0.12, z * 1.04]], 0.2, 0.11); })] }),
    14: () => ({ g: [chom(-24), ...mai.ru(), ...ben(-30, 0.1), ...sau(-26, 7, 0.27, { phong: 0.05 }), ...bim([S(-88, 30, 1.1), S(-60, 58, 1.16), S(0, 70, 1.18), S(60, 58, 1.16), S(88, 30, 1.1)], 0.16, 12)], b: [] }),
    15: () => ({ g: [chom(-22), ...mai.lech(), ...ben(-30, 0.1), ...sau(-20, 7, 0.27, { phong: 0.05 })], d: [{ l: duoi([0, 0, 0], [0.55, 0, -0.1], 1.8, 7, 0.19, { cong: 0.12 }), p: [0.78, 0.6, -0.42] }], b: [[[0.82, 0.62, -0.43], 0.16, [0.3, 0.5, -0.9]]] }),
    16: () => ({ g: [chom(-24), ...mai.giua(), ...doi((s) => [td([S(s * 56, 54), S(s * 74, 10, 1.14), [s * 1.12, -0.5, 0.3], [s * 0.86, -0.95, 0.5], [s * 1.0, -1.4, 0.4], [s * 0.8, -1.75, 0.46]], 0.18, 0.13, { m: 20, nhon: 3 })])], d: [{ l: Array.from({ length: 8 }, (_, i) => { const a = (100 + i * 22.8) * D2R, x = Math.sin(a), z = Math.cos(a), f = i % 2 ? 1 : -1; return td([S(a / D2R, 56, 1.06), S(a / D2R, 8, 1.14), [x * 1.16, -0.6, z * 1.04], [x * 0.9 + 0.08 * f, -1.05, z * 0.76], [x * 1.12 - 0.06 * f, -1.5, z * 0.92], [x * 0.84, -1.95, z * 0.72]], 0.25, 0.15, { tam: [0, -0.5, 0], m: 22, nhon: 3 }); }), p: [0, 0, 0] }] }),
    17: () => ({ g: [chom(-24), ...mai.ru(), ...ben(-32, 0.1), ...sau(-24, 7, 0.27, { phong: 0.05 })], d: doi((s) => [{ l: duoi([0, 0, 0], [s * 0.5, 0, -0.05], 2.35, 6, 0.18, { cong: s * 0.16 }), p: [s * 0.82, 0.55, -0.22] }]), b: doi((s) => [[[s * 0.86, 0.57, -0.22], 0.15, [0, 0, -s * 1.0]]]) }),
    18: () => ({ g: [chom(-24), ...mai.giua().map((x) => x), ...doi((s) => [bam(s * 70, 34, s * 92, -8, 0.16, 0.07, { phong: 0.03 })]), ...sau(-26, 7, 0.26, { phong: 0.04 })] }),
    19: () => ({ g: [chom(-24), ...mai.bang(), ...doi((s) => [td([S(s * 58, 56), S(s * 72, 14, 1.12), [s * 0.98, -0.45, 0.36], [s * 0.9, -0.86, 0.4]], 0.2, 0.1, { nhon: 7, dau: 0.8 })])], d: [{ l: dai(-2.25, 11, 0.24, { nhon: 6 }), p: [0, 0, 0] }] })
  };
  // Bóng của mái tóc đổ lên trán: ép các lọn phía trước xuống sát mặt rồi dời xuống một chút
  const bongMai = (l) => {
    const f = l.filter((x) => { let z = 9; for (let i = 2; i < x.p.length; i += 3) z = Math.min(z, x.p[i]); return z > 0.12; });
    if (!f.length) return null;
    const g = gopLon(f), p = g.attributes.position;
    for (let i = 0; i < p.count; i++) { let x = p.getX(i) + 0.012, y = p.getY(i) - 0.075, z = p.getZ(i); const r = Math.hypot(x, y, z), [X, Y, Z] = mat3(x / r, y / r, z / r); p.setXYZ(i, X * 1.006, Y * 1.006, Z * 1.006); }
    g.computeVertexNormals();
    return g;
  };
  // Tóc bồng: nâng phần đỉnh đầu
  const phongDinh = (g) => { const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i), k = mem(0.1, 1.05, y); p.setXYZ(i, p.getX(i) * (1 + 0.035 * mem(-0.6, 0.3, y)), y + 0.1 * k, p.getZ(i)); } g.computeVertexNormals(); return g; };
  const HT = {};
  const tocCua = (k) => HT[k] || (HT[k] = (() => { const o = TOC[k](); return { g: o.g.length ? phongDinh(gopLon(o.g)) : null, s: o.g.length ? bongMai(o.g) : null, d: (o.d || []).map((x) => ({ g: gopLon(x.l), p: x.p })), b: o.b || [] }; })());
  // Đội mũ kín: bỏ phần tóc trên đỉnh, giữ mái, tóc mai, tóc sau
  const HTM = {};
  const tocMu = (k, yc = 0.5) => HTM[k + "/" + yc] || (HTM[k + "/" + yc] = (() => { const o = tocCua(k); if (!o.g) return o; const g = o.g, P = g.attributes.position, I = g.index.array, l = []; for (let i = 0; i < I.length; i += 3) { const y = (P.getY(I[i]) + P.getY(I[i + 1]) + P.getY(I[i + 2])) / 3; if (y < yc) l.push(I[i], I[i + 1], I[i + 2]); } const h = new T.BufferGeometry(); h.setAttribute("position", P); h.setAttribute("normal", g.attributes.normal); h.setAttribute("uv", g.attributes.uv); h.setIndex(l); return { g: h, s: o.s, d: o.d.filter((x) => x.p[1] < 0.5), b: o.b.filter((x) => x[0][1] < 0.5) }; })());

    /* ---------- Dựng nhân vật ---------- */
  const matO = (o) => mat(o.color, o);
  const MUC2 = { 4: 1.2, 12: 1.25, 11: 0, 17: 0.95 }; // mép mũ theo chiều cao đầu
  const MUHO = [2, 6, 9, 10, 11, 12, 14, 18, 20, 21, 28, 29, 30, 31]; // mũ, đồ cài không che đỉnh đầu nên giữ nguyên tóc
  const LONG = [null, "#FFB65E", "#FBFBFF", "#FFEDF1", "#CFDcEC", "#A9F08E", "#FF8E42", "#F6BE92", "#FFA640", "#9A78EA", "#3CCB8C", "#EDB046", "#A5BBE0", "#AF7044"];
  // Tranh vẽ dưới mắt cho từng loài
  const loaiVe = (x, k, c) => {
    const X = (a) => 512 + a * PX, Y = (b) => 512 - (b - YT) * PX, el = (a, b, r, s, m, g = 0) => { x.fillStyle = m; x.beginPath(); x.ellipse(X(a), Y(b), r * PX, s * PX, g, 0, 7); x.fill(); }, sm = "#3A2230";
    const soc = (l, m) => l.forEach(([a, b, w, h, g]) => { x.fillStyle = m; x.save(); x.translate(X(a), Y(b)); x.rotate(g); x.beginPath(); x.moveTo(-w * PX, 0); x.quadraticCurveTo(0, -h * PX, w * PX, 0); x.quadraticCurveTo(0, h * PX * 0.6, -w * PX, 0); x.fill(); x.restore(); });
    const muiDoi = (m, y = -0.4) => { x.fillStyle = m; x.beginPath(); x.moveTo(X(-0.055), Y(y + 0.025)); x.quadraticCurveTo(X(0), Y(y + 0.045), X(0.055), Y(y + 0.025)); x.quadraticCurveTo(X(0.03), Y(y - 0.03), X(0), Y(y - 0.035)); x.quadraticCurveTo(X(-0.03), Y(y - 0.03), X(-0.055), Y(y + 0.025)); x.fill(); };
    const rau = () => { x.strokeStyle = "rgba(90,60,70,.65)"; x.lineWidth = 5; x.lineCap = "round"; [-1, 1].forEach((s) => [[-0.42, 0.03], [-0.5, -0.02]].forEach(([y, d]) => { x.beginPath(); x.moveTo(X(s * 0.52), Y(y)); x.lineTo(X(s * 0.74), Y(y + d)); x.stroke(); })); };
    if (k === 1) { soc([[0, 0.5, 0.045, 0.2, 1.57], [-0.15, 0.47, 0.035, 0.15, 1.75], [0.15, 0.47, 0.035, 0.15, 1.39]], "#E0833A"); el(0, -0.52, 0.27, 0.19, "#FFFFFF"); muiDoi("#FF7C93"); rau(); }
    if (k === 2) { [-1, 1].forEach((s) => el(s * 0.37, -0.12, 0.235, 0.29, "#2B2A3A", s * -0.35)); muiDoi("#2B2A3A"); }
    if (k === 3) { el(0, -0.5, 0.2, 0.14, "#FFFFFF"); muiDoi("#FF8FA8"); rau(); }
    if (k === 6) { [-1, 1].forEach((s) => el(s * 0.42, -0.52, 0.36, 0.27, "#FFFFFF", s * 0.5)); el(0, -0.6, 0.3, 0.22, "#FFFFFF"); muiDoi("#3A2230"); }
    if (k === 8) { soc([[0, 0.52, 0.2, 0.06, 0], [0, 0.4, 0.15, 0.05, 0], [-0.62, 0.02, 0.13, 0.05, 0.5], [0.62, 0.02, 0.13, 0.05, -0.5], [-0.64, -0.2, 0.12, 0.045, 0.1], [0.64, -0.2, 0.12, 0.045, -0.1]], "#5A2A1C"); x.fillStyle = "#5A2A1C"; x.fillRect(X(-0.02), Y(0.55), 24, 110); el(0, -0.53, 0.29, 0.2, "#FFFFFF"); muiDoi("#FF7C93"); rau(); }
    if (k === 9) { [-1, 1].forEach((s) => el(s * 0.33, -0.1, 0.36, 0.38, "#EFE6FF", 0)); }
    if (k === 10) { el(0, -0.54, 0.36, 0.21, "#C8F7DC"); [-1, 1].forEach((s) => el(s * 0.09, -0.42, 0.022, 0.026, sm)); }
    if (k === 11) { el(0, -0.55, 0.4, 0.23, "#FFE3AE"); [-1, 1].forEach((s) => el(s * 0.13, -0.45, 0.034, 0.042, "#8A5A2A")); }
    if (k === 13) { [-1, 1].forEach((s) => el(s * 0.3, -0.12, 0.34, 0.34, "#FFDDB8")); el(0, -0.5, 0.42, 0.28, "#FFDDB8"); [-1, 1].forEach((s) => el(s * 0.035, -0.37, 0.016, 0.02, "#7A4A2C")); }
    if (k === 7) { [-1, 1].forEach((s) => el(s * 0.5, -0.36, 0.13, 0.11, "#FF6A5E")); }
  };
  const MATV = {}, KHUON = {};
  const matVe = (o) => { const k = JSON.stringify(o); return MATV[k] || (MATV[k] = to("#FFFFFF", { anh: (() => { const t = anhVai(1024, 1024, (x) => { const c2 = document.createElement("canvas"); c2.width = c2.height = 1024; const y = c2.getContext("2d"); veMat(y, o); x.clearRect(0, 0, 1024, 1024); if (o.loai) loaiVe(x, o.loai, o.da); x.drawImage(c2, 0, 0); }); return t; })(), phang: 1, trong: 1, vien: 0, net: 0, ghi: false })); };
  // Khớp khuỷu tay, đầu gối: tách mỗi chi thành phần trên và phần dưới quay quanh y = yc
  const KC = new Map();
  const tachG = (g, yc) => { const k = g.uuid + yc; if (KC.has(k)) return KC.get(k); const P = g.attributes.position, I = g.index.array, a = [], b = []; for (let i = 0; i < I.length; i += 3) { const l = [I[i], I[i + 1], I[i + 2]], y = l.map((q) => P.getY(q)); if (Math.max(...y) > yc - 0.05) a.push(...l); if (Math.min(...y) < yc + 0.05) b.push(...l); } const lam = (l) => { const h = new T.BufferGeometry(); for (const q in g.attributes) h.setAttribute(q, g.attributes[q]); h.setIndex(l); return h; }, o = [lam(a), lam(b)]; KC.set(k, o); return o; };
  const tach = (g, yc) => {
    const d = new T.Group(), h = new T.Box3();
    d.name = "duoi";
    d.position.y = yc;
    [...g.children].forEach((x) => {
      if (!x.isMesh) { x.position.y -= yc; return d.add(x); }
      x.updateMatrix();
      x.geometry.computeBoundingBox();
      h.copy(x.geometry.boundingBox).applyMatrix4(x.matrix);
      if (h.min.y > yc - 0.04) return;
      if (h.max.y < yc + 0.06) { x.position.y -= yc; return d.add(x); }
      const [a, b] = tachG(x.geometry, yc), y = x.clone();
      x.geometry = a; y.geometry = b; y.position.y -= yc; d.add(y);
    });
    g.add(d);
  };
  const KT = -0.36, DG = -0.46;
  // Áo quần của một bộ: dựng một lần rồi nhân bản
  const boDo = (ao, cl, skin, taySk) => {
    const k = [ao, cl, skin].join();
    if (KHUON[k]) return KHUON[k];
    const TP = NV.TP, W = "#FFFFFF";
    TP.da = TP.dam = skin;
    const D = (TP.B[ao] || TP.B[0])(cl), b = { body: new T.Group(), arms: [new T.Group(), new T.Group()], legs: [new T.Group(), new T.Group()], cl }, sk = to(skin, { to: "#F0B6B0", vien: 0.18 });
    const R = TP.RT[D.th] || TP.RT.thuong, tr = R[0][0], du = R[R.length - 1][0];
    b.body.add(M3(O("than" + D.th, R, { n: 56, m: 30, day: 1 }), to(W, { anh: TP.vai(D.ve, tr, du), net: "#2A1C38" })), M3(O("co0", [[0.62, 0.15, 0.14], [0.5, 0.145, 0.138], [0.4, 0.15, 0.142], [0.34, 0.15, 0.14]], { m: 8, n: 32 }), sk));
    const ot = TP.OT[D.tay] || TP.OT.dai, hd = D.taym ? to(D.taym) : sk;
    [-1, 1].forEach((s, i) => {
      const a = b.arms[i], ngan = /ngan|phong|khong/.test(D.tay);
      if (ngan) a.add(M3(O("canh", [[0.07, 0.05, 0.05], [0, 0.1, 0.1], [-0.25, 0.094, 0.094], [-0.55, 0.083, 0.083], [-0.76, 0.076, 0.076]], { m: 14, n: 26 }), sk));
      if (D.tay !== "khong") a.add(M3(O("tay" + D.tay, ot, { m: 20, n: 32, day: D.tay === "rong" || D.tay === "loe" ? 0 : 1 }), to(W, { anh: anhVai(256, 256, D.vt), hai: D.tay === "rong" || D.tay === "loe", net: "#2A1C38" })));
      const bx = D.tay === "rong" ? -0.06 : 0;
      a.add(M3(G("banT" + s, () => { const g = new T.SphereGeometry(1, 24, 18), p = g.attributes.position; for (let j = 0; j < p.count; j++) { let x = p.getX(j), y = p.getY(j), z = p.getZ(j); const f = mem(0.2, -1, y); p.setXYZ(j, x * cong(0.072, 0.056, f), y * 0.135 - 0.04, z * cong(0.092, 0.084, f) + 0.012); } g.computeVertexNormals(); return g; }), hd, [0, -0.8 + bx, 0]), M3(cap(0.03, 0.055), hd, [-s * 0.03, -0.8 + bx, 0.095], 1, [-0.5, 0, -s * 0.2]));
    });
    b.legs.forEach((l, i) => {
      const s = i ? 1 : -1, short = !D.quan || D.quan === "ngan";
      if (short) l.add(M3(O("chanT", TP.OQ.chan, { m: 16, n: 26 }), sk));
      if (D.vo) l.add(M3(O("voT", TP.OQ.vo, { m: 8, n: 26 }), to(D.vo[0])), M3(tor(0.108, 0.013), D.vo[1], [0, -0.55, 0], [1, 1.04, 1], [Math.PI / 2, 0, 0]));
      if (D.quan) l.add(M3(O("quan" + D.quan, TP.OQ[D.quan], { m: 20, n: 34 }), to(W, { anh: anhVai(512, 256, D.vq), net: "#241A34" })));
      const g = D.giay[0] === "chan" ? add(new T.Group(), M3(G("banchan", () => { const g = new T.SphereGeometry(1, 24, 16), p = g.attributes.position; for (let j = 0; j < p.count; j++) p.setXYZ(j, p.getX(j) * 0.105, Math.max(-0.7, p.getY(j)) * 0.1, p.getZ(j) * 0.18 + 0.05); g.computeVertexNormals(); return g; }), sk, [0, -1.03, 0])) : TP.giay(...D.giay);
      g.rotation.y = s * 0.14;
      l.add(g);
    });
    if (D.them) D.them(b);
    b.choang = b.choang || 0;
    b.arms.forEach((a) => tach(a, KT));
    b.legs.forEach((l) => tach(l, DG));
    const ks = Object.keys(KHUON);
    if (ks.length > 40) { const c = KHUON[ks[0]]; delete KHUON[ks[0]]; [c.body, ...c.arms, ...c.legs].forEach((g) => g.traverse((x) => x.isMesh && x.material.uniforms && x.material.uniforms.uMap && x.material.defines.ANH && x.material.uniforms.uMap.value.dispose())); }
    return (KHUON[k] = b);
  };
  /* ---------- Mũ, đồ đội đầu ---------- */
  const v3 = (P) => P.map((p) => new T.Vector3(...p));
  const day2 = (k, P, r, n = 40, kin = false) => G("dy" + k, () => new T.TubeGeometry(new T.CatmullRomCurve3(v3(P), kin), n, r, 10, kin));
  // Tấm mỏng có bề dày: f(u, v) → điểm mặt trên
  const tam = (k, f, n = 28, m = 6, d = 0.05) => G("tam" + k, () => {
    const P = [], I = [], U = [], N = n + 1, M = m + 1;
    for (const s of [0, 1]) for (let j = 0; j < M; j++) for (let i = 0; i < N; i++) { const [x, y, z] = f(i / n, j / m); P.push(x, y - s * d, z); U.push(i / n, j / m); }
    const o = N * M, q = (a, b, c, e) => I.push(a, b, c, b, e, c);
    for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) { const a = j * N + i; q(a, a + N, a + 1, a + N + 1); q(o + a, o + a + 1, o + a + N, o + a + N + 1); }
    for (let i = 0; i < n; i++) { q(i, i + 1, o + i, o + i + 1); const a = m * N + i; q(a, o + a, a + 1, o + a + 1); }
    for (let j = 0; j < m; j++) { const a = j * N; q(a, o + a, a + N, o + a + N); const b = a + n; q(b, b + N, o + b, o + b + N); }
    const g = new T.BufferGeometry();
    g.setAttribute("position", new T.Float32BufferAttribute(P, 3)); g.setAttribute("uv", new T.Float32BufferAttribute(U, 2)); g.setIndex(I); g.computeVertexNormals();
    return g;
  });
  const VAIMU = {};
  const vaiMu = (k, w, h, ve, o = {}) => to("#FFFFFF", Object.assign({ anh: VAIMU[k] || (VAIMU[k] = anhVai(w, h, ve)), net: "#241A34" }, o));
  const LUOI = () => tam("luoi", (u, v) => { const a = (u - 0.5) * 2.5, r = 1.06 + v * 0.66 * Math.pow(Math.cos(a * 0.62), 0.6); return [Math.sin(a) * r * 1.02, 0.42 - 0.2 * Math.sin(a) ** 2 * (0.5 + v) - v * v * 0.1, Math.cos(a) * r]; }, 34, 7, 0.055);
  const VOM = [[1.36, 0.03, 0.03, -0.04], [1.34, 0.3, 0.29, -0.04], [1.22, 0.7, 0.68, -0.04], [0.98, 0.99, 0.97, -0.03], [0.66, 1.13, 1.11, -0.03], [0.38, 1.155, 1.135, -0.03]];
  const vomG = () => O("vom", VOM, { n: 56, m: 18 });
  const NOB = (cl, r) => { const h = new T.Group(); NV.TP.no3({ body: h }, cl, [0, 0, 0], r); return h; };
  const MUC = { 4: 0.92, 26: 0.62 }; // tóc giữ lại dưới mức này khi đội mũ
  const doiMu = (hat, hg, cl, dk, A, fx) => {
    const W = "#FFFFFF", gold = to("#FFC83D", { kim: 1, bong: 1 }), bac = to("#E3E9F4", { kim: 1, bong: 1 }), TP = NV.TP, x2 = (f) => [-1, 1].forEach(f);
    const luoiTrai = () => {
      add(hg, M3(vomG(), vaiMu("lt" + cl, 1024, 256, (x, w, h) => { x.fillStyle = cl; x.fillRect(0, 0, w, h); for (let i = 0; i < 6; i++) { const q = ((i + 0.5) / 6) * w; x.fillStyle = pha(cl, "#1A1030", 0.22); x.fillRect(q - 3, 0, 6, h); x.fillStyle = pha(cl, "#FFFFFF", 0.3); x.fillRect(q + 8, 0, 3, h); x.fillRect(q - 11, 0, 3, h); x.fillStyle = pha(cl, "#1A1030", 0.45); x.beginPath(); x.ellipse(((i + 1) / 6) * w, h * 0.42, 7, 7, 0, 0, 7); x.fill(); } TP.sao(x, w / 2, h * 0.63, 50, pha(cl, "#1A1030", 0.35)); TP.sao(x, w / 2, h * 0.62, 44, cl === "#F6F8FC" ? "#FF7A2E" : W); })), M3(LUOI(), dk), M3(sph(0.075), dk, [0, 1.37, -0.04], [1, 0.6, 1]));
      hg.rotation.x = -0.1;
    };
    if (hat === 1) luoiTrai();
    if (hat === 27) { luoiTrai(); hg.rotation.set(0.02, Math.PI, 0); hg.position.z = -0.02; }
    if (hat === 2) { const n = NOB(cl, 0.34); n.position.set(0.66, 0.92, 0.42); n.rotation.set(-0.35, 0.55, -0.5); hg.add(n); }
    if (hat === 3) {
      add(hg, M3(O("vlen", [[1.42, 0.04, 0.04], [1.38, 0.34, 0.33], [1.2, 0.76, 0.74], [0.92, 1.06, 1.03], [0.6, 1.16, 1.13], [0.4, 1.17, 1.14]], { n: 60, m: 18 }), vaiMu("len" + cl, 1024, 256, (x, w, h) => { x.fillStyle = cl; x.fillRect(0, 0, w, h); x.lineWidth = 5; for (let i = 0; i < w; i += 32) for (let j = 0; j < h; j += 18) { x.strokeStyle = pha(cl, "#1A1030", 0.16); x.beginPath(); x.moveTo(i, j); x.lineTo(i + 16, j + 12); x.lineTo(i + 32, j); x.stroke(); } })), M3(O("gaulen", [[0.62, 1.17, 1.14], [0.58, 1.24, 1.21], [0.4, 1.25, 1.22], [0.26, 1.21, 1.18], [0.24, 1.12, 1.09]], { n: 96, m: 12, nep: (a) => 1 + 0.012 * Math.cos(a * 34) }), pha(cl, "#FFFFFF", 0.55)));
      const g = new T.Group(); g.position.set(0, 1.56, -0.02); for (let i = 0; i < 16; i++) { const y = 1 - (i / 15) * 2, r = Math.sqrt(1 - y * y), a = i * 2.4; g.add(M3(sph(0.13), pha(cl, "#FFFFFF", 0.62), [Math.cos(a) * r * 0.15, y * 0.15, Math.sin(a) * r * 0.15])); } hg.add(g);
    }
    if (hat === 4) {
      add(hg, M3(O("nonla", [[1.78, 0.015, 0.015], [1.72, 0.1, 0.1], [1.3, 0.72, 0.72], [0.62, 1.74, 1.74]], { n: 72, m: 20 }), vaiMu("nonla", 1024, 256, (x, w, h) => { x.fillStyle = "#F6E3AE"; x.fillRect(0, 0, w, h); for (let i = 0; i < 90; i++) { x.fillStyle = i % 2 ? "rgba(214,176,98,.42)" : "rgba(255,248,218,.5)"; x.fillRect((i / 90) * w, 0, 5, h); } for (let j = 1; j < 15; j++) { x.fillStyle = "rgba(168,122,52,.75)"; x.fillRect(0, (j / 15) * h, w, 3); } x.fillStyle = "#C2934A"; x.fillRect(0, h - 9, w, 9); }, { hai: 1, net: "#6B4A1E" })), M3(cone(0.1, 0.12, 20), "#C2934A", [0, 1.77, 0]), M3(day2("quai", [[-1.02, 0.55, 0.12], [-1.04, 0.1, 0.24], [-0.86, -0.42, 0.42], [-0.45, -0.92, 0.42], [0, -1.04, 0.38], [0.45, -0.92, 0.42], [0.86, -0.42, 0.42], [1.04, 0.1, 0.24], [1.02, 0.55, 0.12]], 0.035, 50), "#FF7FB2"));
      const n = NOB("#FF7FB2", 0.17); n.position.set(0.76, -0.62, 0.5); n.rotation.set(0, 0.6, 0.5); hg.add(n);
      hg.rotation.x = -0.12;
    }
    if (hat === 5) { const c = cl === "#F6F8FC" ? "#2C3A7A" : cl, c2 = pha(c, "#1A1030", 0.45); add(hg, M3(O("kdong", [[1.02, 0.86, 0.84, -0.06], [0.98, 1.02, 1.0, -0.05], [0.7, 1.15, 1.14, -0.03], [0.36, 1.13, 1.12, -0.02], [0.3, 1.06, 1.05, -0.02]], { n: 60, m: 16 }), vaiMu("kd" + c, 1024, 256, (x, w, h) => { x.fillStyle = c2; x.fillRect(0, 0, w, h); for (let i = 0; i < 7; i++) { const y = h * (0.1 + i * 0.13); x.strokeStyle = i % 2 ? c : pha(c, "#FFFFFF", 0.18); x.lineWidth = 24; x.beginPath(); x.moveTo(0, y + 46); x.quadraticCurveTo(w * 0.42, y + 44, w * 0.5, y - 6); x.quadraticCurveTo(w * 0.58, y + 44, w, y + 46); x.stroke(); x.strokeStyle = pha(c, "#1A1030", 0.6); x.lineWidth = 3; x.stroke(); } })), M3(O("kdnap", [[1.12, 0.03, 0.03, -0.06], [1.1, 0.6, 0.58, -0.06], [0.98, 1.0, 0.98, -0.05]], { n: 40, m: 8 }), c2)); }
    if (hat === 6) { const c = cl === "#F6F8FC" ? "#D92B36" : cl; [0, 1, 2, 3, 4].forEach((i) => { const r = 1.09 + i * 0.1; hg.add(M3(day2("man" + i, Array.from({ length: 15 }, (_, j) => { const a = -2.02 + (j / 14) * 4.04; return [Math.sin(a) * r * 1.03, 0.16 + Math.cos(a) * r, -0.05 - i * 0.035]; }), 0.074, 60), i % 2 ? gold : i === 4 ? pha(c, "#1A1030", 0.2) : c)); }); hg.rotation.x = -0.16; }
    if (hat === 7) {
      const lo = (y, r, k, s) => { for (let i = 0; i < k; i++) { const a = (i / k) * 6.283; hg.add(M3(sph(s), W, [Math.sin(a) * r, y + (i % 2) * 0.03, Math.cos(a) * r * 0.98 - 0.03])); } };
      hg.add(M3(O("noel", [[1.62, 0.02, 0.02, 0, 1.12], [1.74, 0.17, 0.17, 0, 0.92], [1.78, 0.36, 0.35, -0.02, 0.56], [1.56, 0.64, 0.62, -0.04, 0.24], [1.16, 0.92, 0.9, -0.04, 0.06], [0.76, 1.1, 1.08, -0.03, 0], [0.42, 1.14, 1.12, -0.03, 0]], { n: 48, m: 30 }), "#E0303C")); lo(0.44, 1.14, 24, 0.185); add(hg, M3(sph(0.21), W, [1.18, 1.5, 0]), M3(sph(0.1), "#2FA35A", [0.72, 0.66, 0.98], [1.6, 0.7, 0.5], [0, 0, 0.6]), M3(sph(0.1), "#2FA35A", [0.96, 0.7, 0.8], [1.6, 0.7, 0.5], [0, 0.6, -0.5]), M3(sph(0.08), "#FF4F5E", [0.83, 0.64, 0.94]));
    }
    if (hat === 8) { const c = "#262C4A", g = new T.Group(); add(hg, M3(O("tn", [[1.3, 0.86, 0.84, -0.04], [1.0, 1.02, 1.0, -0.04], [0.66, 1.13, 1.11, -0.03], [0.4, 1.15, 1.13, -0.03]], { n: 48, m: 10 }), c)); g.position.set(0, 1.36, -0.03); add(g, M3(box(2.3, 2.3, 0.1, 0.03), to(c, { bong: 0.4 }), [0, 0, 0], 1, [Math.PI / 2, 0, Math.PI / 4]), M3(cyl(0.09, 0.09, 0.05), gold, [0, 0.08, 0]), M3(day2("tua", [[0, 0.08, 0], [0.6, 0.09, 0.3], [1.12, 0.03, 0.5], [1.2, -0.3, 0.52], [1.18, -0.62, 0.52]], 0.024, 30), gold), M3(cyl(0.055, 0.1, 0.34, 14), gold, [1.18, -0.78, 0.52])); g.rotation.set(0.05, 0, -0.06); hg.add(g); }
    if (hat === 9) { hg.add(M3(day2("bd", Array.from({ length: 11 }, (_, i) => { const a = -1.6 + i * 0.32; return [Math.sin(a) * 1.14, 0.1 + Math.cos(a) * 1.16, -0.02]; }), 0.05, 40), "#D92B36")); x2((s) => { hg.add(M3(G("sung" + s, () => gopLon([td([[s * 0.46, 1.12, 0], [s * 0.66, 1.5, -0.04], [s * 0.96, 1.78, 0], [s * 1.0, 2.14, 0.08]], 0.095, 0.095, { dau: 1, nhon: 5, tam: [0, 1, -4] }), td([[s * 0.62, 1.44, 0], [s * 0.5, 1.7, 0.05], [s * 0.54, 1.96, 0.08]], 0.075, 0.075, { dau: 1, nhon: 4, tam: [0, 1, -4] }), td([[s * 0.9, 1.7, 0], [s * 1.16, 1.78, 0.03], [s * 1.34, 1.98, 0.08]], 0.075, 0.075, { dau: 1, nhon: 4, tam: [0, 1, -4] })])), "#B0713C"), M3(sph(1), "#C98A52", [s * 0.84, 0.98, 0.02], [0.27, 0.13, 0.08], [0, 0, s * 0.35]), M3(sph(1), to("#FFC2B0", { net: 0 }), [s * 0.86, 0.98, 0.07], [0.18, 0.075, 0.05], [0, 0, s * 0.35]), M3(sph(0.09), "#FFC83D", [s * 0.46, 1.14, 0.14])); }); }
    if (hat === 10) { const n = 8; hg.add(M3(G("vm", () => { const g = ong([[1.42, 0.86, 0.86], [1.22, 0.8, 0.8], [1.06, 0.8, 0.8], [1.0, 0.82, 0.82]], { n: 96, m: 14 }), p = g.attributes.position, N = 97; for (let j = 0; j <= 14; j++) for (let i = 0; i < N; i++) { const k = j * N + i, f = Math.abs(((i / 96) * n) % 1 - 0.5) * 2, t = 1 - j / 14; p.setY(k, p.getY(k) + (f - 0.55) * 0.42 * Math.pow(t, 1.4)); p.setX(k, p.getX(k) * (1 + 0.1 * f * t)); p.setZ(k, p.getZ(k) * (1 + 0.1 * f * t)); } g.computeVertexNormals(); return g; }), to("#FFC83D", { kim: 1, bong: 1, hai: 1 })), M3(tor(0.82, 0.05), gold, [0, 1.02, 0], 1, [Math.PI / 2, 0, 0])); for (let i = 0; i < n; i++) { const a = (i / n) * 6.283, b = a + 0.3927; add(hg, M3(sph(0.075), to(["#FF4F6D", "#3FA9FF"][i % 2], { bong: 1 }), [Math.sin(a) * 0.83, 1.13, Math.cos(a) * 0.83]), M3(sph(0.07), gold, [Math.sin(b + 0.3927) * 0.95, 1.66, Math.cos(b + 0.3927) * 0.95])); } hg.rotation.set(-0.06, 0, -0.1); hg.position.y = -0.02; }
    if (hat === 11) add(hg, M3(O("vanh", [[-0.72, 0.86, 0.84], [-0.78, 1.02, 0.98], [-0.92, 1.04, 1.0], [-1.0, 0.9, 0.88]], { n: 48, m: 10 }), to("#F4F6FA", { bong: 0.8 })), M3(cyl(0.03, 0.03, 0.42), bac, [1.12, 1.18, 0], 1, [0, 0, -0.7]), M3(sph(0.1), to("#FF7A2E", { phat: 0.5 }), [1.28, 1.36, 0]), M3(G("bub", () => new T.SphereGeometry(1.46, 48, 32)), to("#CFEBFF", { mo: 0.16, vien: 1.6, bong: 1, net: 0, ghi: false }), [0, 0.12, 0]), M3(G("lbub", () => new T.TorusGeometry(1.2, 0.045, 8, 30, 0.8)), to("#FFFFFF", { mo: 0.75, phat: 1, net: 0, ghi: false }), [0, 0.2, 0.82], 1, [0, 0, 2.2]));
    if (hat === 12) { const la = vaiMu("qt", 512, 512, (x, w) => { x.fillStyle = "#F6E3AE"; x.fillRect(0, 0, w, w); for (let j = 0; j < 12; j++) { x.fillStyle = "rgba(168,122,52,.6)"; x.fillRect(0, j * 43, w, 3); } for (let i = 0; i < 60; i++) { x.fillStyle = "rgba(214,176,98,.35)"; x.fillRect(i * 8.6, 0, 3, w); } }, { net: "#6B4A1E" }); add(hg, M3(O("quaithao", [[1.42, 0.02, 0.02], [1.41, 0.6, 0.6], [1.36, 1.5, 1.5], [1.24, 1.7, 1.7], [1.08, 1.68, 1.68], [1.12, 1.58, 1.58], [1.24, 1.4, 1.4], [1.26, 0.4, 0.4]], { n: 64, m: 26 }), la), M3(O("vankhan", [[0.98, 0.78, 0.76], [0.94, 0.96, 0.94], [0.78, 1.08, 1.06], [0.7, 1.06, 1.04]], { n: 40, m: 8 }), "#2B2333")); x2((s) => { add(hg, M3(day2("tq" + s, [[s * 1.2, 1.12, 0.3], [s * 1.18, 0.4, 0.42], [s * 1.04, -0.3, 0.5], [s * 0.98, -0.9, 0.5]], 0.032, 30), "#FF4F7D")); for (let i = 0; i < 5; i++) hg.add(M3(cap(0.022, 0.5), i % 2 ? "#FF7FA3" : "#E5395B", [s * 0.98 + (i - 2) * 0.05, -1.2, 0.5 + (i % 2) * 0.04], 1, [0, 0, (i - 2) * 0.09])); hg.add(M3(sph(0.075), gold, [s * 0.98, -0.92, 0.5])); }); hg.rotation.x = -0.12; hg.position.y = -0.2; }
    if (hat === 13) { const x = "#6E8B4E"; add(hg, M3(O("coi", [[1.3, 0.03, 0.03], [1.28, 0.36, 0.36], [1.14, 0.78, 0.8], [0.84, 1.06, 1.1], [0.54, 1.14, 1.18], [0.46, 1.16, 1.2], [0.36, 1.46, 1.56], [0.28, 1.54, 1.66], [0.24, 1.5, 1.62]], { n: 60, m: 34 }), vaiMu("coi", 1024, 256, (c, w, h) => { c.fillStyle = x; c.fillRect(0, 0, w, h); c.fillStyle = pha(x, "#1A1030", 0.3); c.fillRect(0, h * 0.5, w, 18); c.fillStyle = "rgba(20,30,10,.08)"; for (let i = 0; i < 120; i++) c.fillRect((i / 120) * w, 0, 3, h); }, { net: "#26331A" })), M3(cyl(0.2, 0.2, 0.06), "#DA251D", [0, 0.8, 1.1], 1, [Math.PI / 2 - 0.32, 0, 0]), M3(flat("mc", star(0.15)), "#FFCD00", [0, 0.81, 1.15], 1, [-0.32, 0, 0]), M3(tor(0.2, 0.025), gold, [0, 0.8, 1.13], 1, [-0.32, 0, 0])); hg.rotation.x = -0.06; }
    if (hat === 23) { const nen = "#23243C", d = (x, X, Y, w, h) => TP.nhieuDai(x, X, Y, w, h, [[0.6, null, ["#E23B4E"]], [2.2, "sao8", [nen, "#FF7A2E", "#FFD23F", "#5AD1A0", "#FF7FB2"], "#E23B4E"], [1.2, "zig", ["#E23B4E", "#FFD23F", "#FFFFFF"]], [2.2, "hoa", [nen, "#FFD23F", "#FF7FB2", "#5AD1A0"], "#FFD23F"], [0.6, null, ["#5AD1A0"]]]);
      add(hg, M3(O("pieu", [[1.42, 0.5, 0.46, -0.06], [1.4, 0.72, 0.68, -0.06], [1.2, 0.96, 0.94, -0.05], [0.86, 1.14, 1.13, -0.03], [0.46, 1.19, 1.18, -0.02], [0.4, 1.16, 1.15, -0.02]], { n: 60, m: 18, day: 0 }), vaiMu("pieu", 1024, 256, (x, w, h) => { x.fillStyle = nen; x.fillRect(0, 0, w, h); d(x, 0, h * 0.42, w, h * 0.58); }, { hai: 1 })), M3(O("pnap", [[1.44, 0.03, 0.03, -0.06], [1.42, 0.52, 0.48, -0.06], [1.36, 0.74, 0.7, -0.06]], { n: 40, m: 6 }), nen));
      x2((s) => { hg.add(M3(tam("ptai" + s, (u, v) => { const a = s * (1.35 + u * 0.75), r = 1.2 - 0.1 * v; return [Math.sin(a) * r, 0.62 - v * 1.5, Math.cos(a) * r]; }, 8, 14, 0.001), vaiMu("ptai", 128, 512, (x, w, h) => { x.fillStyle = nen; x.fillRect(0, 0, w, h); d(x, 0, 0, w, h * 0.55); }, { hai: 1 }))); for (let i = 0; i < 4; i++) { const a = s * (1.4 + i * 0.22); hg.add(M3(tor(0.05, 0.028), ["#FF7A2E", "#5AD1A0", "#FF7FB2", "#FFD23F"][i], [Math.sin(a) * 1.12, -0.95, Math.cos(a) * 1.12], 1, [0, a, 0])); } }); }
    if (hat === 24) { add(hg, M3(O("mongv", [[1.32, 0.5, 0.48], [1.34, 0.9, 0.88], [1.24, 1.1, 1.08], [0.9, 1.2, 1.18], [0.5, 1.2, 1.18], [0.42, 1.14, 1.12]], { n: 72, m: 20 }), vaiMu("mongv", 2048, 256, (x, w, h) => TP.nhieuDai(x, 0, 0, w, h, [[1.6, null, ["#1F2344"]], [0.7, "zig", ["#FFD23F", "#E23B4E", "#FFFFFF"]], [2, "xoan", ["#1F2344", "#FF4F8B", "#23D3C2"], "#FF4F8B"], [0.5, null, ["#23D3C2"]], [1.7, "sao8", ["#E23B4E", "#FFFFFF", "#FFD23F"], "#FFD23F"], [0.5, null, ["#1F2344"]]]))), M3(O("mnap", [[1.38, 0.03, 0.03], [1.36, 0.6, 0.58], [1.3, 0.92, 0.9]], { n: 40, m: 6 }), "#1F2344"));
      for (let i = 0; i < 17; i++) { const a = -1.5 + (i / 16) * 3.0; add(hg, M3(day2("xu1", [[0, 0, 0], [0, -0.06, 0.01], [0, -0.12, 0]], 0.012, 6), bac, [Math.sin(a) * 1.2, 0.46, Math.cos(a) * 1.18]), M3(cyl(0.065, 0.065, 0.02, 18), bac, [Math.sin(a) * 1.21, 0.28 + (i % 2) * 0.05, Math.cos(a) * 1.19], 1, [Math.PI / 2, 0, -a])); }
      x2((s) => { for (let i = 0; i < 9; i++) { const y = 1 - i / 4, r = Math.sqrt(Math.max(0, 1 - y * y)), a = i * 2.4; hg.add(M3(sph(0.09), ["#FF4F8B", "#FFD23F", "#23D3C2"][i % 3], [s * 1.12 + Math.cos(a) * r * 0.1, 0.62 + y * 0.1, 0.42 + Math.sin(a) * r * 0.1])); } for (let i = 0; i < 5; i++) hg.add(M3(cap(0.024, 0.5), ["#FF4F8B", "#FFD23F", "#23D3C2"][i % 3], [s * 1.14 + (i - 2) * 0.04, 0.2, 0.42 + (i % 2) * 0.05])); }); }
    if (hat === 25) { const do1 = "#D6262F"; add(hg, M3(O("daod", [[1.5, 0.4, 0.38], [1.52, 0.86, 0.84], [1.4, 1.14, 1.12], [1.1, 1.29, 1.27], [0.72, 1.3, 1.28], [0.44, 1.2, 1.18], [0.38, 1.12, 1.1]], { n: 72, m: 24, nep: (a, t) => 1 + 0.012 * Math.cos(t * 44 + a * 2) }), vaiMu("daod", 1024, 256, (x, w, h) => { x.fillStyle = do1; x.fillRect(0, 0, w, h); for (let i = 0; i < 9; i++) { x.strokeStyle = i % 2 ? pha(do1, "#1A1030", 0.28) : pha(do1, "#FFFFFF", 0.16); x.lineWidth = 6; x.beginPath(); x.moveTo(0, i * 26 + 30); x.bezierCurveTo(w * 0.3, i * 26 - 20, w * 0.7, i * 26 + 66, w, i * 26 + 30); x.stroke(); } TP.dai(x, 0, h * 0.72, w, h * 0.22, "sao8", ["#20213A", "#FFD23F", "#FFFFFF"], { vien: "#FFD23F" }); }))); for (let i = 0; i < 9; i++) { const a = -0.8 + i * 0.2; hg.add(M3(cyl(0.055, 0.055, 0.02, 16), bac, [Math.sin(a) * 1.28, 0.98, Math.cos(a) * 1.3], 1, [Math.PI / 2 - 0.1, 0, -a])); } x2((s) => { for (let i = 0; i < 6; i++) hg.add(M3(cap(0.03, 0.62), i % 2 ? "#FF5A5F" : do1, [s * 1.16 + (i - 2.5) * 0.045, 0.02, 0.3 + (i % 2) * 0.06], 1, [0, 0, s * 0.05])); hg.add(M3(sph(0.13), "#FFD23F", [s * 1.17, 0.42, 0.32])); }); }
    if (hat === 26) { add(hg, M3(O("noi", [[1.42, 0.04, 0.04, -0.05, 0.22], [1.4, 0.6, 0.58, -0.05, 0.2], [1.22, 1.16, 1.12, -0.05, 0.16], [0.98, 1.36, 1.3, -0.04, 0.12], [0.78, 1.26, 1.22, -0.03, 0.04], [0.62, 1.12, 1.1, -0.03, 0]], { n: 56, m: 24 }), cl), M3(O("noiv", [[0.68, 1.11, 1.09, -0.03], [0.64, 1.15, 1.13, -0.03], [0.5, 1.15, 1.13, -0.03], [0.46, 1.1, 1.08, -0.03]], { n: 48, m: 8 }), dk), M3(cap(0.035, 0.12), cl, [0.22, 1.48, -0.05], 1, [0, 0, -0.3])); hg.rotation.z = -0.12; }
    if (hat === 28) { hg.add(M3(day2("bd2", Array.from({ length: 13 }, (_, i) => { const a = -1.65 + i * 0.275; return [Math.sin(a) * 1.13, 0.1 + Math.cos(a) * 1.17, 0.06]; }), 0.045, 44), dk)); x2((s) => hg.add(M3(O("tm", [[0.62, 0.02, 0.02], [0.54, 0.1, 0.07], [0.3, 0.26, 0.12], [0, 0.38, 0.17]], { n: 30, m: 14, day: 1 }), cl === "#F6F8FC" ? W : cl, [s * 0.62, 0.98, 0.04], 1, [0, 0, -s * 0.36]), M3(O("tm2", [[0.44, 0.02, 0.02], [0.36, 0.07, 0.03], [0.2, 0.16, 0.05], [0.02, 0.23, 0.07]], { n: 24, m: 10 }), to("#FFC2D4", { net: 0 }), [s * 0.63, 1.02, 0.15], 1, [0, 0, -s * 0.36]))); }
    if (hat === 29) { const n = NOB(cl, 0.86); n.position.set(0, 1.12, -0.6); n.rotation.x = -0.3; hg.add(n); }
    if (hat === 30) { const dy = to("#4A3428"), k = to("#7FE3FF", { bong: 1 }); add(hg, M3(O("dayk", [[0.98, 1.05, 1.03], [0.94, 1.09, 1.07], [0.8, 1.14, 1.12], [0.76, 1.12, 1.1]], { n: 50, m: 6 }), dy)); x2((s) => add(hg, M3(cyl(0.27, 0.31, 0.2, 28), to("#C98A3A", { kim: 1, bong: 1 }), [s * 0.32, 0.93, 1.06], 1, [Math.PI / 2 - 0.42, 0, -s * 0.22]), M3(cyl(0.21, 0.21, 0.05, 28), k, [s * 0.345, 0.98, 1.155], 1, [Math.PI / 2 - 0.42, 0, -s * 0.22]))); }
    if (hat === 31) { hg.add(M3(day2("tr0", Array.from({ length: 13 }, (_, i) => { const a = -1.25 + i * 0.208; return [Math.sin(a) * 1.13, 0.86 + 0.14 * Math.cos(a), Math.cos(a) * 1.0]; }), 0.034, 40), bac)); [[-0.62, 0.24], [-0.32, 0.36], [0, 0.52], [0.32, 0.36], [0.62, 0.24]].forEach(([a, h], i) => { const p = [Math.sin(a) * 1.13, 0.86 + 0.14 * Math.cos(a), Math.cos(a) * 1.0]; add(hg, M3(G("trv" + i, () => new T.TorusGeometry(h * 0.42, 0.024, 8, 24)), bac, [p[0], p[1] + h * 0.45, p[2] - 0.05], [0.8, 1.15, 1], [-0.25, a, 0]), M3(G("ngoc", () => new T.OctahedronGeometry(0.1, 0)), to(["#7FE3FF", "#FF7FB2"][i % 2], { bong: 1, phat: 0.35 }), [p[0], p[1] + h * 0.45, p[2] - 0.03], h * 1.9, [-0.25, a, 0]), M3(sph(0.04), bac, [p[0], p[1] + h, p[2] - 0.09])); }); }
    return hg;
  };
  /* ---------- Hiệu ứng quanh nhân vật: ảnh hạt vẽ sẵn, chuyển động liên tục ---------- */
  const HA = {};
  const hatAnh = (k) => HA[k] || (HA[k] = anhVai(128, 128, (x) => {
    const q = 64, sang = (c0, c1, r = 62) => { const g = x.createRadialGradient(q, q, 1, q, q, r); g.addColorStop(0, c0); g.addColorStop(1, c1); x.fillStyle = g; x.fillRect(0, 0, 128, 128); }, S4 = (r, w, c) => { x.fillStyle = c; x.beginPath(); for (let i = 0; i < 8; i++) { const a = (i * Math.PI) / 4, R = i % 2 ? w : r; x[i ? "lineTo" : "moveTo"](q + Math.sin(a) * R, q - Math.cos(a) * R); } x.closePath(); x.fill(); };
    const tim = (s, c) => { x.fillStyle = c; x.beginPath(); x.moveTo(q, q + 44 * s); x.bezierCurveTo(q - 74 * s, q - 4 * s, q - 44 * s, q - 58 * s, q, q - 20 * s); x.bezierCurveTo(q + 44 * s, q - 58 * s, q + 74 * s, q - 4 * s, q, q + 44 * s); x.fill(); };
    if (k === "cham") sang("rgba(255,255,255,1)", "rgba(255,255,255,0)");
    if (k === "sao") { sang("rgba(255,236,150,.75)", "rgba(255,200,60,0)"); S4(58, 9, "#FFF6CF"); S4(34, 8, "#FFFFFF"); }
    if (k === "bong") { const g = x.createRadialGradient(q, q, 30, q, q, 54); g.addColorStop(0, "rgba(190,235,255,.05)"); g.addColorStop(0.72, "rgba(170,220,255,.22)"); g.addColorStop(0.9, "rgba(255,190,240,.75)"); g.addColorStop(1, "rgba(160,240,255,0)"); x.fillStyle = g; x.fillRect(0, 0, 128, 128); x.fillStyle = "rgba(255,255,255,.95)"; x.beginPath(); x.ellipse(44, 42, 12, 7, -0.8, 0, 7); x.fill(); x.beginPath(); x.arc(84, 86, 4, 0, 7); x.fill(); }
    if (k === "canh") { const g = x.createLinearGradient(30, 20, 90, 110); g.addColorStop(0, "#FFFFFF"); g.addColorStop(0.45, "#FFC4DC"); g.addColorStop(1, "#FF7FB2"); x.fillStyle = g; x.beginPath(); x.moveTo(64, 116); x.bezierCurveTo(14, 84, 22, 26, 52, 14); x.lineTo(64, 30); x.lineTo(76, 14); x.bezierCurveTo(106, 26, 114, 84, 64, 116); x.fill(); x.strokeStyle = "rgba(226,80,130,.45)"; x.lineWidth = 3; x.beginPath(); x.moveTo(64, 108); x.lineTo(64, 46); x.stroke(); }
    if (k === "tuyet") { sang("rgba(200,235,255,.5)", "rgba(200,235,255,0)"); x.strokeStyle = "#FFFFFF"; x.lineWidth = 6; x.lineCap = "round"; for (let i = 0; i < 6; i++) { x.save(); x.translate(q, q); x.rotate((i * Math.PI) / 3); x.beginPath(); x.moveTo(0, 0); x.lineTo(0, -48); x.moveTo(-13, -40); x.lineTo(0, -28); x.lineTo(13, -40); x.moveTo(-9, -22); x.lineTo(0, -13); x.lineTo(9, -22); x.stroke(); x.restore(); } }
    if (k === "tim") { sang("rgba(255,110,150,.6)", "rgba(255,110,150,0)"); tim(1, "#C2194C"); tim(0.88, "#FF4F7D"); x.fillStyle = "rgba(255,255,255,.85)"; x.beginPath(); x.ellipse(42, 44, 11, 7, -0.7, 0, 7); x.fill(); }
    if (k === "lua") { const g = x.createRadialGradient(q, 78, 2, q, 70, 58); g.addColorStop(0, "rgba(255,255,255,1)"); g.addColorStop(0.35, "rgba(255,255,255,.75)"); g.addColorStop(1, "rgba(255,255,255,0)"); x.fillStyle = g; x.beginPath(); x.moveTo(64, 4); x.bezierCurveTo(72, 34, 112, 58, 100, 94); x.bezierCurveTo(92, 124, 36, 124, 28, 94); x.bezierCurveTo(18, 58, 56, 40, 64, 4); x.fill(); }
    if (k === "sen") { const c = (a, r, w, m) => { x.save(); x.translate(q, 92); x.rotate(a); x.fillStyle = m; x.strokeStyle = "rgba(196,40,104,.55)"; x.lineWidth = 2.5; x.beginPath(); x.moveTo(0, 0); x.bezierCurveTo(-w, -r * 0.35, -w * 0.8, -r * 0.8, 0, -r); x.bezierCurveTo(w * 0.8, -r * 0.8, w, -r * 0.35, 0, 0); x.fill(); x.stroke(); x.restore(); }; [-1.35, 1.35, -0.95, 0.95].forEach((a) => c(a, 58, 24, "#FF9CC2")); [-0.5, 0.5].forEach((a) => c(a, 70, 25, "#FFB7D2")); c(0, 76, 25, "#FFE1EC"); }
    if (k === "mai") { for (let i = 0; i < 5; i++) { const a = (i / 5) * 6.283 - 1.57; x.fillStyle = "#E79A00"; x.beginPath(); x.arc(q + Math.cos(a) * 29, q + Math.sin(a) * 29, 24, 0, 7); x.fill(); x.fillStyle = "#FFD23F"; x.beginPath(); x.arc(q + Math.cos(a) * 28, q + Math.sin(a) * 28, 21, 0, 7); x.fill(); } x.fillStyle = "#E0701A"; for (let i = 0; i < 8; i++) { const a = (i / 8) * 6.283; x.beginPath(); x.arc(q + Math.cos(a) * 12, q + Math.sin(a) * 12, 3.4, 0, 7); x.fill(); } x.fillStyle = "#FFF1B8"; x.beginPath(); x.arc(q, q, 7, 0, 7); x.fill(); }
    if (k === "den") { sang("rgba(255,170,60,.85)", "rgba(255,150,40,0)", 64); const g = x.createLinearGradient(0, 24, 0, 100); g.addColorStop(0, "#FFB04A"); g.addColorStop(0.6, "#FFD98A"); g.addColorStop(1, "#FFF7D8"); x.fillStyle = g; x.beginPath(); x.moveTo(38, 92); x.bezierCurveTo(24, 66, 30, 28, 64, 26); x.bezierCurveTo(98, 28, 104, 66, 90, 92); x.closePath(); x.fill(); x.fillStyle = "#C9601A"; x.fillRect(38, 90, 52, 5); x.fillStyle = "#FFFFFF"; x.beginPath(); x.ellipse(64, 84, 8, 11, 0, 0, 7); x.fill(); }
    if (k === "not") { x.fillStyle = "#FFFFFF"; x.strokeStyle = "#FFFFFF"; x.lineWidth = 9; x.lineCap = "round"; x.beginPath(); x.ellipse(40, 96, 17, 12, -0.4, 0, 7); x.ellipse(92, 84, 17, 12, -0.4, 0, 7); x.fill(); x.beginPath(); x.moveTo(54, 92); x.lineTo(54, 30); x.lineTo(106, 18); x.lineTo(106, 80); x.stroke(); x.lineWidth = 14; x.beginPath(); x.moveTo(56, 36); x.lineTo(104, 25); x.stroke(); }
    if (k === "set") { sang("rgba(130,190,255,.6)", "rgba(90,140,255,0)"); x.fillStyle = "#FFFFFF"; x.strokeStyle = "#7FC4FF"; x.lineWidth = 5; x.lineJoin = "round"; x.beginPath(); x.moveTo(76, 4); x.lineTo(34, 70); x.lineTo(60, 70); x.lineTo(46, 124); x.lineTo(96, 52); x.lineTo(68, 52); x.closePath(); x.fill(); x.stroke(); }
  }));
  const vongAnh = () => HA.vong || (HA.vong = anhVai(512, 512, (x) => { const q = 256; x.translate(q, q); x.strokeStyle = "#FFFFFF"; const v = (r, w, a = 1) => { x.globalAlpha = a; x.lineWidth = w; x.beginPath(); x.arc(0, 0, r, 0, 7); x.stroke(); }; x.shadowColor = "#FFFFFF"; x.shadowBlur = 16; v(240, 5); v(222, 2.5, 0.8); v(150, 4); v(60, 3); for (let i = 0; i < 2; i++) { x.globalAlpha = 0.9; x.lineWidth = 3.5; x.beginPath(); for (let j = 0; j < 4; j++) { const a = (j / 3) * 6.283 + i * Math.PI; x[j ? "lineTo" : "moveTo"](Math.cos(a) * 218, Math.sin(a) * 218); } x.stroke(); } for (let i = 0; i < 24; i++) { x.save(); x.rotate((i / 24) * 6.283); x.globalAlpha = 0.9; x.lineWidth = 4; x.beginPath(); x.moveTo(164, 0); x.lineTo(i % 3 ? 176 : 192, 0); x.stroke(); if (!(i % 4)) { x.fillStyle = "#FFFFFF"; x.beginPath(); x.arc(204, 0, 8, 0, 7); x.fill(); } x.restore(); } }));
  const hieuUng = (k, root, fx, cl) => {
    const E = new T.Group(), R = (i, s = 1) => { const v = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return v - Math.floor(v); };
    root.add(E);
    const hat = (n, anh, f, { cong: c = 0, mau } = {}) => { for (let i = 0; i < n; i++) { const m = new T.SpriteMaterial({ map: hatAnh(anh), transparent: true, depthWrite: false, blending: c ? T.AdditiveBlending : T.NormalBlending }), o = new T.Sprite(m); if (mau) m.color.set(typeof mau === "function" ? mau(i) : mau); E.add(o); fx.push((t) => f(o, m, i, t)); } };
    // Rơi hoặc bay lên quanh người: d < 0 là rơi
    const troi = (n, anh, { d = -1, v = 0.28, r = 1.15, co = 0.2, xoay = 1, lac = 0.22, cong: c = 0, mau } = {}) => hat(n, anh, (o, m, i, t) => { const p = (i * 0.7549 + t * v * (0.8 + R(i, 4) * 0.4)) % 1, y = d < 0 ? 2.5 - p * 4.1 : -1.5 + p * 4.0, a = i * 2.4 + t * 0.3, q = r * (0.75 + R(i, 6) * 0.6); o.position.set(Math.sin(a) * q + Math.sin(t * 1.6 + i) * lac, y, Math.cos(a) * q * 0.9); o.scale.setScalar(co * (0.75 + R(i, 7) * 0.6)); m.rotation = xoay * (t * (R(i, 8) - 0.5) * 2.4 + i); m.opacity = Math.min(1, p * 7, (1 - p) * 5); }, { cong: c, mau });
    const vong = (r, mau, w = 0.32, a = 0.9) => { const m = new T.MeshBasicMaterial({ map: vongAnh(), color: mau, transparent: true, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide, opacity: a }), o = new T.Mesh(G("vongp", () => new T.PlaneGeometry(2, 2)), m); o.rotation.x = -Math.PI / 2; o.position.y = SAN + 0.03; o.scale.setScalar(r); E.add(o); fx.push((t) => { o.rotation.z = t * w; o.scale.setScalar(r * (1 + 0.025 * Math.sin(t * 2.4))); }); return o; };
    // Quầng sáng sau lưng
    const quang = (mau, r = 2.5, a = 0.55) => { const m = new T.SpriteMaterial({ map: hatAnh("cham"), color: mau, transparent: true, depthWrite: false, blending: T.AdditiveBlending, opacity: a }), o = new T.Sprite(m); o.position.set(0, 0.35, -1.1); o.scale.set(r * 1.5, r * 1.8, 1); o.renderOrder = -2; E.add(o); fx.push((t) => (m.opacity = a * (0.85 + 0.15 * Math.sin(t * 2.6)))); return o; };
    if (k === 1) { quang("#FFC84A", 2.4, 0.32); hat(20, "sao", (o, m, i, t) => { const p = (t * 0.55 + i * 0.7549) % 1, a = i * 2.4 + Math.floor(t * 0.55 + i * 0.7549) * 1.3, r = 0.95 + R(i, 3) * 0.7, s = Math.sin(p * Math.PI); o.position.set(Math.sin(a) * r, -1.2 + R(i, 4) * 3.4 + p * 0.3, Math.cos(a) * r * 0.8); o.scale.setScalar(0.12 + s * (0.22 + R(i, 5) * 0.3)); m.opacity = s; m.rotation = p * 0.8; }, { cong: 1 }); }
    if (k === 2) troi(18, "bong", { d: 1, v: 0.16, co: 0.36, xoay: 0, lac: 0.16 });
    if (k === 3) { troi(26, "canh", { v: 0.2, co: 0.19, lac: 0.36 }); quang("#FF9CC2", 2.2, 0.22); }
    if (k === 4) { troi(28, "tuyet", { v: 0.17, co: 0.2, xoay: 0.6 }); vong(1.35, "#9FDCFF", 0.12, 0.4); }
    if (k === 5) troi(18, "tim", { d: 1, v: 0.2, co: 0.27, xoay: 0, lac: 0.16 });
    if (k === 6) { quang("#FF6A1F", 2.7, 0.5); const mau = ["#FF3D12", "#FF7A1A", "#FFB02E", "#FFE27A"].map((c) => new T.Color(c)); hat(46, "lua", (o, m, i, t) => { const p = (i * 0.7549 + t * (0.7 + R(i, 2) * 0.4)) % 1, a = i * 2.4, r = (0.98 - p * 0.35) * (0.85 + R(i, 4) * 0.4); o.position.set(Math.sin(a) * r + Math.sin(t * 5 + i) * 0.05, -1.55 + p * (1.5 + R(i, 5) * 1.2), Math.cos(a) * r * 0.8 - 0.15); const s = (0.62 - p * 0.42) * (0.8 + R(i, 6) * 0.5); o.scale.set(s * 0.8, s * 1.25, 1); m.color.copy(mau[3]).lerp(mau[1], Math.min(1, p * 2)).lerp(mau[0], Math.max(0, p * 2 - 1)); m.opacity = Math.min(1, p * 8) * Math.min(1, (1 - p) * 1.8) * 0.95; o.renderOrder = p < 0.3 ? 2 : 1; }); }
    if (k === 7) {
      const m = new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { t: { value: 0 } }, vertexShader: "varying vec2 q; void main(){ q = uv * 2. - 1.; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }", fragmentShader: "varying vec2 q; uniform float t; void main(){ vec2 p = vec2(q.x, q.y * .5 + .5); float r = length(vec2(p.x, p.y)); float k = (r - .56) / .36; if (k < 0. || k > 1.) discard; vec3 c = .56 + .5 * cos(6.2832 * ((1. - k) * .82 + vec3(0., .33, .67) + .0)); float a = smoothstep(0., .1, k) * smoothstep(1., .9, k) * smoothstep(0., .22, p.y); c += .22 * smoothstep(.06, 0., abs(fract(atan(p.y, p.x) / 3.1416 * .5 - t * .16) - .5) - .02); gl_FragColor = vec4(c, a * .88); }" }), o = new T.Mesh(G("cv", () => new T.PlaneGeometry(4.6, 2.3)), m);
      o.position.set(0, 0.62, -0.95); E.add(o); fx.push((t) => (m.uniforms.t.value = t));
      [-1, 1].forEach((s) => { const g = new T.Group(); g.position.set(s * 1.72, -0.42, -0.85); [[0, 0, 0.32], [0.3, -0.05, 0.24], [-0.3, -0.05, 0.24], [0.1, 0.16, 0.22]].forEach(([x, y, r]) => g.add(M3(sph(1), "#FFFFFF", [x, y, 0], [r, r * 0.86, r]))); E.add(g); fx.push((t) => (g.position.y = -0.42 + Math.sin(t * 1.6 + s) * 0.05)); });
      hat(9, "sao", (o2, m2, i, t) => { const p = (t * 0.4 + R(i)) % 1, a = (0.1 + 0.8 * ((i + 0.5) / 9)) * Math.PI, s = Math.sin(p * Math.PI); o2.position.set(Math.cos(a) * 1.75, -0.5 + Math.sin(a) * 1.85, -0.7); o2.scale.setScalar(0.1 + 0.3 * s); m2.opacity = s; }, { cong: 1 });
    }
    if (k === 8) { troi(16, "sen", { d: 1, v: 0.13, co: 0.34, xoay: 0.25 }); vong(1.3, "#FF9CC2", 0.2, 0.55); }
    if (k === 9) { troi(24, "mai", { v: 0.19, co: 0.22, lac: 0.32 }); quang("#FFD23F", 2.2, 0.24); }
    if (k === 10) { troi(13, "den", { d: 1, v: 0.1, co: 0.5, xoay: 0, r: 1.35, lac: 0.12 }); troi(14, "cham", { d: 1, v: 0.22, co: 0.07, cong: 1, mau: "#FFC46B" }); }
    if (k === 11) { quang("#5AA9FF", 2.6, 0.4); vong(1.35, "#7FC4FF", 0.9, 0.8); hat(14, "set", (o, m, i, t) => { const w = Math.floor(t * 3.2 + R(i) * 7), p = (t * 3.2 + R(i) * 7) % 1, a = R(i + w * 13, 2) * 6.283, r = 0.95 + R(i + w * 7, 3) * 0.6; o.position.set(Math.sin(a) * r, -1.1 + R(i + w * 5, 4) * 3.2, Math.cos(a) * r * 0.7); const s = 0.3 + R(i + w, 5) * 0.4; o.scale.set(s, s, 1); m.rotation = (R(i + w, 6) - 0.5) * 1.6; m.opacity = p < 0.45 ? 1 - p * 1.6 : 0; }, { cong: 1 }); troi(16, "cham", { d: 1, v: 0.6, co: 0.09, cong: 1, mau: "#9FDCFF" }); }
    if (k === 12) { vong(1.55, "#B48CFF", 0.45, 0.95); const v2 = vong(1.0, "#6FE8FF", -0.8, 0.8); v2.position.y = SAN + 0.05; quang("#8B57EE", 2.5, 0.36); troi(26, "cham", { d: 1, v: 0.42, co: 0.12, r: 1.0, lac: 0.05, cong: 1, mau: (i) => ["#C9A8FF", "#7FE3FF", "#FFFFFF"][i % 3] }); }
    if (k === 13) hat(14, "not", (o, m, i, t) => { const p = (i * 0.7549 + t * 0.22) % 1, a = p * 5 + i * 2.4, r = 0.95 + p * 0.45; o.position.set(Math.sin(a) * r, -0.9 + p * 3.3, Math.cos(a) * r * 0.8); o.scale.setScalar((0.24 + R(i, 3) * 0.12) * (1 + 0.12 * Math.sin(t * 7 + i))); m.rotation = Math.sin(t * 3 + i) * 0.3; m.opacity = Math.min(1, p * 6, (1 - p) * 5); }, { mau: (i) => ["#FF5A8A", "#FFC42E", "#3FD0C9", "#8B7BFF", "#FFFFFF"][i % 5] });
    if (k === 14) {
      const m = new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, uniforms: { t: { value: 0 } }, vertexShader: "varying vec2 q; void main(){ q = uv * 2. - 1.; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }", fragmentShader: "varying vec2 q; uniform float t; void main(){ float r = length(q), a = atan(q.y, q.x); float s = .5 + .5 * sin(a * 12. + t * .7) * sin(a * 7. - t * .45); float g = smoothstep(1., .25, r) * (.35 + .65 * s); float v = smoothstep(.035, 0., abs(r - .62 - .015 * sin(t * 2.))) + .6 * smoothstep(.02, 0., abs(r - .7)); vec3 c = mix(vec3(1., .66, .2), vec3(1., .93, .62), s); gl_FragColor = vec4(c, clamp(g * .75 + v * .8, 0., 1.)); }" }), o = new T.Mesh(G("hq", () => new T.PlaneGeometry(4.3, 4.3)), m);
      o.position.set(0, 0.85, -1.15); o.renderOrder = -2; E.add(o); fx.push((t) => (m.uniforms.t.value = t)); troi(18, "sao", { d: 1, v: 0.24, co: 0.24, cong: 1 }); vong(1.35, "#FFC84A", 0.3, 0.7);
    }
    return E;
  };

  const TAIAO = { 1: "nhon", 2: "tron", 3: "dai", 6: "nhon", 8: "tron", 9: "long", 12: "to", 13: "ben" };
  NV.build = (code) => {
    const c = NV.parse(code), v = (k) => c[NV.ID[k]];
    const root = new T.Group(), goc = new T.Group(), fx = [], du = [];
    root.add(goc);
    goc.scale.setScalar(1.16);
    goc.position.y = 0.256;
    const kind = v("loai"), skin = LONG[kind] || SKIN[v("da")], cl = CLO[v("mauao")], hc = kind === 7 ? "#2E2A3E" : HAIR[v("mautoc")], ao = v("ao"), hat = v("mu"), W = "#FFFFFF";
    const dk = pha(cl, "#1A1030", 0.35), A = to(cl), kl = { metalness: 0.75, roughness: 0.26 }, metal = kl, sk = kind === 4 ? mat(skin, kl) : to(skin, { to: kind ? "#DDB4C4" : "#F3BDB4", vien: 0.18, ng: -0.3 });
    const shade = (h, k) => (k < 1 ? pha(h, "#1A1030", 1 - k) : pha(h, "#FFFFFF", k - 1)), con = kind > 0;
    let [ex, ey, ez, ek] = [0.36, -0.1, 0.8, 1];
    /* --- Người: thân mềm có xương, áo quần, mặt, tóc --- */
    const thu = !!L360.NG.MAUTHU[kind], daT = thu ? SKIN[v("da")] : skin, nguoi = kind !== 4, toc3 = TOC3[v("mautoc")], muTrum = hat && !MUHO.includes(hat);
    const Q = L360.NG.dung({ goc, mu: muTrum && !thu ? MUC2[hat] || 1.12 : 0, ao, cl, thu, da: daT, mat: nguoi ? v("mat") : null, mieng: v("mieng"), mong: MONG[v("mautoc")], toc: toc3, no: cl === "#F6F8FC" ? "#FF7FA8" : cl, kt: thu ? "th" : nguoi && kind !== 5 ? L360.NG.TOC[v("toc")] : null });
    const { X, than: body, dau: head, gio } = Q, arms = X.arms, legs = X.legs, kt = X.kt, dg = X.dg, bd = Q;
    if (thu) L360.NG.muThu(kind, X);
    if (Q.mat.length) fx.push((t) => { const n = t % 3.7 > 3.56 || (t % 11.3 > 11.05 && t % 11.3 < 11.17); if (n !== Q.nham) { Q.nham = n; Q.mat.dat(n && v("mat") !== 1 ? { nham: 1, nhamT: 0, matTo: 0, matDu: 0 } : null); } });
    fx.push((t) => Q.H.forEach((m) => (m.uniforms.uT.value = t)));
    /* --- Đầu --- */
    if (kind === 4) {
      [ey, ez] = [0, 0.86];
      head.add(M3(box(1.86, 1.6, 1.56, 0.42), sk, [0, 0, 0]), M3(cyl(0.3, 0.36, 0.5), mat("#6F7F9E", kl), [0, -0.9, -0.1]), M3(cyl(0.035, 0.05, 0.42), mat("#7E8EA5", kl), [0, 1.0, 0]), M3(sph(0.13), mat("#FF5A5F", { emissiveIntensity: 0.6 }), [0, 1.26, 0]), M3(box(1.52, 1.06, 0.2, 0.3), to("#141B33", { bong: 0.9 }), [0, -0.02, 0.74]), ...[-1, 1].map((s) => M3(cyl(0.22, 0.22, 0.2), mat("#FF8E42"), [s * 0.98, 0, 0], 1, [0, 0, Math.PI / 2])));
      const e = to("#5FF5E0", { phat: 1, net: 0 }), eye = v("mat");
      const m = [-1, 1].map((s) => { const g = new T.Group(); g.position.set(s * 0.36, 0.06, 0.86); if (eye === 1 || (eye === 6 && s > 0)) g.add(M3(tor(0.13, 0.035, Math.PI), e, [0, -0.05, 0])); else if (eye === 4) g.add(M3(flat("es", star(0.2)), e)); else if (eye === 5) g.add(M3(flat("eh", heart(0.18)), e)); else g.add(M3(cap(0.095, eye === 7 ? 0.01 : 0.14), e, [0, 0, 0], [1, 1, 0.3])); head.add(g); return g; });
      fx.push((t) => m.forEach((g) => (g.scale.y = t % 3.6 > 3.46 ? 0.12 : 1)));
      head.add(M3(tor(v("mieng") === 1 ? 0.2 : 0.14, 0.03, Math.PI), e, [0, -0.24, 0.86], [1, v("mieng") === 3 ? -0.6 : 0.8, 0.6], [0, 0, Math.PI]));
    }
    /* --- Tai, sừng, mũi của các con vật --- */
    const tai = TAIAO[kind], hong = to("#FF9DB2", { net: 0 }), trong = to(kind === 2 ? "#2B2A3A" : pha(skin, "#FFFFFF", 0.35), { net: 0 }), dam = to(pha(skin, "#4A2418", 0.45));
    if (tai === "nhon") [-1, 1].forEach((s) => head.add(M3(G("tainhon", () => ong([[0.5, 0.02, 0.02], [0.44, 0.09, 0.06], [0.25, 0.21, 0.11], [0, 0.32, 0.17]], { n: 30, m: 14 })), kind === 6 ? sk : sk, [s * 0.6, 0.66, 0.0], [1, kind === 6 ? 1.35 : 1.1, 1], [0, 0, -s * 0.42]), M3(G("tainhon2", () => ong([[0.36, 0.02, 0.02], [0.3, 0.06, 0.03], [0.16, 0.13, 0.05], [0.0, 0.2, 0.07]], { n: 24, m: 10 })), hong, [s * 0.61, 0.7, 0.11], [1, kind === 6 ? 1.35 : 1.1, 1], [0, 0, -s * 0.42]), ...(kind === 6 ? [M3(G("chop", () => ong([[0.52, 0.02, 0.02], [0.45, 0.095, 0.065], [0.34, 0.16, 0.09]], { n: 26, m: 8 })), "#5A3030", [s * 0.6, 0.66, 0.0], [1.03, 1.36, 1.05], [0, 0, -s * 0.42])] : [])));
    if (tai === "tron") [-1, 1].forEach((s) => add(head, M3(sph(1), kind === 2 ? "#2B2A3A" : sk, [s * 0.68, 0.78, -0.05], [0.28, 0.28, 0.16], [0, 0, -s * 0.3]), kind === 2 ? null : M3(sph(1), "#FFE8D6", [s * 0.68, 0.77, 0.08], [0.17, 0.17, 0.07], [0, 0, -s * 0.3])));
    if (tai === "dai") [-1, 1].forEach((s) => { const g = new T.Group(); g.position.set(s * 0.34, 0.82, -0.05); g.add(M3(G("taitho", () => ong([[1.08, 0.03, 0.03], [1.0, 0.13, 0.07], [0.62, 0.2, 0.09], [0.2, 0.17, 0.09], [0, 0.13, 0.09]], { n: 28, m: 18 })), sk), M3(G("taitho2", () => ong([[0.95, 0.02, 0.02], [0.86, 0.08, 0.03], [0.55, 0.12, 0.04], [0.12, 0.08, 0.04]], { n: 24, m: 14 })), hong, [0, 0, 0.065])); g.rotation.z = -s * 0.16; head.add(g); du.push({ o: g, z: -s * 0.16, k: 0.35 }); });
    if (tai === "long") [-1, 1].forEach((s) => head.add(M3(cone(0.17, 0.46, 16), sk, [s * 0.62, 0.88, 0.02], [1, 1, 0.6], [0, 0, -s * 0.55])));
    if (tai === "to") [-1, 1].forEach((s) => { const g = new T.Group(); g.position.set(s * 0.82, 0.08, -0.1); g.add(M3(sph(1), sk, [s * 0.38, 0, 0], [0.5, 0.58, 0.1]), M3(sph(1), "#FFC2D2", [s * 0.4, -0.02, 0.07], [0.34, 0.42, 0.05])); g.rotation.y = -s * 0.35; head.add(g); fx.push((t) => (g.rotation.y = -s * (0.35 + 0.12 * Math.sin(t * 2.2)))); });
    if (kind === 12) { const g = M3(new T.TubeGeometry(new T.CatmullRomCurve3([[0, -0.36, 0.82], [0, -0.52, 1.06], [0, -0.82, 1.12], [0.03, -1.06, 1.16], [0.1, -1.1, 1.36]].map((p) => new T.Vector3(...p))), 26, 0.125, 16), sk); const v2 = new T.Group(); v2.add(g, M3(sph(0.125), sk, [0.1, -1.1, 1.36])); v2.position.set(0, 1.04, 0.16); v2.scale.setScalar(0.72); head.add(v2); }
    if (tai === "ben") [-1, 1].forEach((s) => head.add(M3(sph(1), sk, [s * 1.0, -0.02, -0.02], [0.13, 0.27, 0.23]), M3(sph(1), "#FFDDB8", [s * 1.05, -0.02, 0.06], [0.08, 0.18, 0.15])));
    if (kind === 5) [-1, 1].forEach((s) => { const g = new T.Group(); g.position.set(s * 0.36, 0.85, 0); g.add(M3(cap(0.035, 0.42), sk, [0, 0.24, 0]), M3(sph(0.13), to("#FFE45C", { phat: 0.4 }), [0, 0.55, 0])); g.rotation.z = -s * 0.35; head.add(g); du.push({ o: g, z: -s * 0.35, k: 0.8 }); });
    if (kind === 10) { [-1, 1].forEach((s) => head.add(M3(cone(0.1, 0.42, 16), "#FFD257", [s * 0.4, 1.06, -0.05], 1, [-0.25, 0, -s * 0.28]), M3(sph(1), "#C8F7DC", [s * 1.0, -0.02, -0.1], [0.07, 0.24, 0.2], [0, 0, -s * 0.5]))); [0, 1, 2, 3].forEach((i) => head.add(M3(cone(0.13 - i * 0.015, 0.3, 4), "#FFD257", [0, 1.02 - i * 0.24, -0.2 - i * 0.3], [0.5, 1, 1], [-0.3 - i * 0.42, 0, 0]))); }
    if (kind === 11) [-1, 1].forEach((s) => head.add(M3(new T.TubeGeometry(new T.CatmullRomCurve3([[s * 0.55, 0.72, 0], [s * 0.98, 0.84, 0.02], [s * 1.2, 1.12, 0.06], [s * 1.08, 1.42, 0.1]].map((p) => new T.Vector3(...p))), 20, 0.105, 12), "#FFF1D2"), M3(sph(0.1), "#FFF1D2", [s * 1.08, 1.42, 0.1]), M3(sph(1), sk, [s * 1.0, 0.36, -0.08], [0.26, 0.12, 0.1], [0, 0, s * 0.1])));
    if (kind === 7) { const T0 = to("#2E2A3E", { toc: 1 }); head.add(M3(gopLon(bui([0, 1.16, 0], 0.26)), T0), M3(tor(0.16, 0.05), "#E53946", [0, 0.99, 0], 1, [Math.PI / 2, 0, 0]), ...[-1, 1].map((s) => M3(sph(1), T0, [s * 0.74, 0.62, 0.1], [0.27, 0.22, 0.28]))); }
    // Đuôi thú
    const DU = { 1: [skin, "#E0833A"], 6: [skin, "#FFFFFF"], 8: [skin, "#5A2A1C"], 13: [skin, skin], 10: [skin, "#FFD257"], 3: 1, 2: 1 }[kind];
    if (DU === 1) body.add(M3(sph(0.13), kind === 2 ? "#2B2A3A" : W, [0, -0.42, -0.36]));
    else if (DU) { const g = new T.Group(), to2 = kind === 6; g.position.set(0, -0.4, -0.26); g.add(M3(G("duoith" + (to2 ? 1 : 0), () => { const x = td([[0, 0, 0], [0.05, -0.1, -0.35], [0.18, 0.1, -0.7], [0.3, 0.5, -0.78]], to2 ? 0.2 : 0.075, to2 ? 0.2 : 0.075, { dau: 0.6, nhon: to2 ? 3 : 7, m: 18, n: 14, tam: [0, 0.6, -0.4] }); return gopLon([x]); }), DU[0]), M3(sph(to2 ? 0.13 : 0.085), DU[1], to2 ? [0.29, 0.42, -0.77] : [0.3, 0.48, -0.78])); body.add(g); fx.push((t) => (g.rotation.y = Math.sin(t * 2.6) * 0.35)); }
        /* --- Mũ --- */
    const hg = new T.Group();
    head.add(hg);
    if (hat) doiMu(hat, hg, cl, dk, A, fx);
    const gold = mat("#F6C945", { metalness: 0.6, roughness: 0.25 });
    const dome = (m, y = 0.14, s = [1.1, 1.02, 1.08]) => hg.add(M3(G("dome", () => new T.SphereGeometry(1, 40, 20, 0, Math.PI * 2, 0, Math.PI / 2)), m, [0, y + 0.18, -0.03], s));
    if (hat === 14) { hg.add(M3(tor(1.02, 0.1), "#8C2F1E", [0, 0.42, -0.02], [1.03, 1, 1.4], [Math.PI / 2 - 0.1, 0, 0])); for (let i = 0; i < 11; i++) { const a = (i - 5) * 0.23; add(hg, M3(cap(0.1, 0.95 - Math.abs(i - 5) * 0.08), ["#F6F1E1", "#C8862F", "#1C8C82"][i % 3], [Math.sin(a) * 1.15, 0.45 + Math.cos(a) * 0.95, -0.1], [1, 1, 0.35], [0, 0, -a])); } add(hg, M3(cyl(0.2, 0.2, 0.06), mat("#D9A441", { metalness: 0.6, roughness: 0.3 }), [0, 0.5, 1.02], 1, [Math.PI / 2 - 0.15, 0, 0]), M3(flat("ss", star(0.15, 8, 0.5)), "#FFE9A6", [0, 0.5, 1.07], 1, [-0.15, 0, 0])); }
    if (hat === 15) { const br = mat("#D9A441", { metalness: 0.6, roughness: 0.3 }); dome(br, 0.16, [1.1, 0.98, 1.08]); add(hg, M3(tor(1.06, 0.1), "#8C2F1E", [0, 0.4, -0.03], [1.03, 1.02, 1.2], [Math.PI / 2, 0, 0]), M3(cone(0.13, 0.5), br, [0, 1.52, -0.03]), M3(sph(0.24), "#DE2F3B", [0, 1.84, -0.06], [1, 1.35, 1]), M3(flat("tq", star(0.24, 5, 0.5)), "#FFE27A", [0, 0.72, 1.0], 1, [-0.35, 0, 0]), ...[-1, 1].map((s) => M3(box(0.16, 0.75, 0.5, 0.06), br, [s * 1.08, -0.05, -0.1]))); }
    if (hat === 16) { const d = mat("#E3262E"); dome(d, 0.1, [1.24, 1.12, 1.22]); add(hg, M3(tor(1.16, 0.17), "#FFFFFF", [0, 0.32, 0], [1.02, 1.02, 1], [Math.PI / 2 - 0.12, 0, 0]), M3(cone(0.16, 0.6), "#F6C945", [0, 1.55, 0.35], 1, [0.3, 0, 0]), ...[-1, 1].flatMap((s) => [M3(sph(0.27), "#FFFFFF", [s * 0.45, 0.82, 0.95]), M3(sph(0.13), "#221A24", [s * 0.45, 0.84, 1.18]), M3(tor(0.29, 0.06), "#F6C945", [s * 0.45, 0.82, 1.0]), M3(sph(0.3), "#F6C945", [s * 1.18, 0.95, 0], [0.45, 1, 0.8], [0, 0, -s * 0.5]), M3(sph(0.13), "#22A35B", [s * 0.92, 0.55, 0.85])]), M3(sph(0.2), "#F6C945", [0, 0.55, 1.22], [1.3, 0.8, 0.8])); }
    if (hat === 17) { dome(mat("#23202B"), 0.1, [1.1, 0.98, 1.08]); add(hg, ...[-1, 1].map((s) => M3(cap(0.2, 0.95), "#23202B", [s * 0.98, -0.2, 0.1], [0.6, 1, 1.1], [0, 0, s * 0.12])), M3(cone(0.26, 0.5, 4), "#23202B", [0, 0.72, 0.92], [1.3, 1, 0.35], [2.8, 0, 0])); }
    if (hat === 18) { const e = mat("#1B1F2B", { roughness: 0.3 }); add(hg, M3(tor(1.12, 0.065, Math.PI), e, [0, 0.02, -0.03]), ...[-1, 1].flatMap((s) => [M3(cyl(0.3, 0.3, 0.2), cl, [s * 1.12, -0.04, -0.02], 1, [0, 0, Math.PI / 2]), M3(cyl(0.27, 0.32, 0.14), e, [s * 1.0, -0.04, -0.02], 1, [0, 0, Math.PI / 2]), M3(tor(0.2, 0.025), mat("#FFFFFF", { emissive: cl, emissiveIntensity: 0.9 }), [s * 1.225, -0.04, -0.02], 1, [0, Math.PI / 2, 0])])); }
    if (hat === 19) { const x = chat(cl, "vai", { side: T.DoubleSide }); add(hg, M3(G("beo", () => new T.LatheGeometry([[0, 0.86], [0.62, 0.84], [0.86, 0.72], [1.06, 0.16], [1.1, 0.08], [1.52, -0.28], [1.54, -0.3]].map(([a, b]) => new T.Vector2(a, b)), 44)), x, [0, 0.42, -0.02], [1.02, 1, 1.04], [-0.05, 0, 0]), M3(tor(1.085, 0.02), dk, [0, 0.55, -0.02], [1.02, 1.04, 1], [Math.PI / 2, 0, 0])); }
    if (hat === 20) add(hg, M3(G("bdo", () => new T.LatheGeometry([[1.12, 0.12], [1.165, 0], [1.13, -0.12]].map(([a, b]) => new T.Vector2(a, b)), 44)), chat(cl, "len"), [0, 0.36, -0.05], [1.04, 1, 1.02], [-0.16, 0, 0]), M3(box(0.36, 0.05, 0.03, 0.01), W, [0, 0.53, 0.98], 1, [-0.3, 0, 0]));
    if (hat === 21) for (let i = 0; i < 15; i++) { const a = (i / 15) * 6.283, k = ["#F472A8", "#FFFFFF", "#FACC15", "#FB923C", "#C084FC"][i % 5], f = new T.Group(); f.position.set(Math.sin(a) * 1.02, 0.56 + Math.cos(a) * 0.06, Math.cos(a) * 0.98 - 0.04); f.rotation.set(0.2, a, 0); for (let j = 0; j < 5; j++) { const b = (j / 5) * 6.283; f.add(M3(sph(0.085), chat(k, "vai"), [Math.cos(b) * 0.095, Math.sin(b) * 0.095, 0.05], [1, 1, 0.5])); } add(f, M3(sph(0.055), "#F6B81C", [0, 0, 0.09]), M3(sph(0.11), chat("#2C9A5A", "vai"), [0.14, -0.1, -0.02], [1.2, 0.5, 0.35], [0, 0, i])); hg.add(f); }
    if (hat === 22) { const x = matO({ color: cl, roughness: 0.25, clearcoat: 1, clearcoatRoughness: 0.08 }); dome(x, 0.02, [1.2, 1.16, 1.2]); add(hg, M3(box(1.5, 0.08, 0.5, 0.04), dk, [0, 0.42, 1.12], 1, [0.18, 0, 0]), M3(tor(1.19, 0.035), "#17191F", [0, 0.18, -0.03], [1, 1, 1], [Math.PI / 2, 0, 0]), ...[-1, 1].map((s) => M3(cap(0.03, 1.0), "#17191F", [s * 0.86, -0.42, 0.18], 1, [0, 0, s * 0.42]))); }
        /* --- Kính --- */
    const kv = v("kinh"), gk = new T.Group();
    gk.position.set(0, (0.673 - 0.4 - head.position.y) / 0.56 + 0.1, kind ? 0 : -0.06);
    head.add(gk);
    if (kv === 5) add(gk, M3(box(1.5, 0.62, 0.5, 0.2), matO({ color: "#F1F3F7", roughness: 0.25, clearcoat: 0.6 }), [0, ey, ez + 0.32]), M3(box(1.24, 0.4, 0.06, 0.16), matO({ color: "#10131C", roughness: 0.08, clearcoat: 1 }), [0, ey, ez + 0.575]), ...[-1, 1].map((s) => M3(box(0.06, 0.2, 1.3, 0.02), "#2B2F3C", [s * 0.97, ey + 0.02, 0.25], 1, [0, -s * 0.12, 0])));
    else if (kv) X.dau.add(L360.NG.kinh(kv));
    /* --- Lưng, tay cầm --- */
    let cam = 0;
    const lg = v("lung"), bg = new T.Group();
    body.add(bg);
    bg.position.z = 0.16;
    const hand = () => { const g = new T.Group(); g.position.set(0, -0.47, 0.03); g.scale.setScalar(0.8); kt[1].add(g); g.rotation.z = -0.95; cam = 1; return g; };
    // Áo choàng: vải cong ôm lưng, có nếp, bay nhẹ
    if (lg === 4 || bd.choang) {
      const kc = lg === 4 ? 0 : bd.choang, g = new T.Group(), v1 = kc === 2 ? "#8E1F3C" : kc === 3 ? "#B0262C" : cl;
      g.position.set(0, 0.36, -0.16);
      g.add(M3(G("choang", () => ong([[0, 0.3, 0.06], [-0.25, 0.42, 0.16], [-0.8, 0.52, 0.3], [-1.42, 0.62, 0.42]], { n: 48, m: 24, tu: 1.65, den: 4.63, nep: (a, t) => 1 + 0.09 * t * Math.cos(a * 11) })), to(v1, { hai: 1 })), M3(tor(0.235, 0.05, Math.PI * 1.3), pha(v1, "#FFFFFF", 0.2), [0, 0.02, 0.17], [1.1, 0.8, 1], [Math.PI / 2, 0, -0.47 + Math.PI]));
      body.add(g);
      du.push({ o: g, x: 0.06, k: 0.5, x1: 1 });
    }
        if (lg === 1) add(bg, M3(box(0.82, 0.86, 0.4, 0.14), dk, [0, 0.05, -0.6]), M3(box(0.56, 0.34, 0.14, 0.07), cl, [0, -0.12, -0.84]), ...[-1, 1].map((s) => M3(tor(0.3, 0.05, Math.PI), dk, [s * 0.27, 0.16, 0.08], [0.5, 1, 1.3], [0, Math.PI / 2, 0])));
    if (lg === 2) { const g = hand(); const s = M3(flat("od", star(0.46), 0.14), mat("#E11D2E", { emissive: "#FF5A1F", emissiveIntensity: 0.55 }), [0, 0.85, 0.05]); add(g, M3(cyl(0.03, 0.03, 1.1), "#8A4B2A", [0, 0.25, 0]), s, M3(tor(0.5, 0.03), "#F6C945", [0, 0.85, 0.05])); fx.push((t) => (s.rotation.y = Math.sin(t * 1.4) * 0.5)); }
    if (lg === 3) { const g = hand(); for (let i = 0; i < 9; i++) { const a = (i / 8 - 0.5) * 2.3; g.add(M3(box(0.15, 0.82, 0.03, 0.01), i % 2 ? "#FFF4E0" : "#DE2F3B", [Math.sin(a) * 0.48, Math.cos(a) * 0.48, 0.02 * i], 1, [0, 0, -a])); } }
    if (lg === 5 || lg === 9) { const w = L360.NG.canh(lg === 5 ? "thien" : "rong", "", lg === 5 ? { co: 2.0, y0: 0.0 } : { co: 2.25, y0: 0.05, nhip: 2.4 }); bg.add(w.g); fx.push(w.vo); }
    if (lg === 6) { for (const s of [-1, 1]) add(bg, M3(cap(0.22, 0.62), "#D5DDE9", [s * 0.66, 0.12, -0.62]), M3(cone(0.2, 0.3), "#DE2F3B", [s * 0.66, 0.72, -0.62])); const fl = [-1, 1].map((s) => M3(cone(0.17, 0.6), mat("#FDBA2D", { emissive: "#FF7A00", emissiveIntensity: 1 }), [s * 0.66, -0.6, -0.62], 1, [Math.PI, 0, 0])); add(bg, ...fl); fx.push((t) => fl.forEach((f, i) => (f.scale.y = 1 + Math.sin(t * 22 + i) * 0.25))); }
    if (lg === 7) { const g = hand(); g.rotation.z -= 0.25; add(g, M3(cyl(0.13, 0.13, 1.3, 6), "#F6C945", [0, 0.3, 0]), M3(cone(0.13, 0.3, 6), "#F5D9B0", [0, 1.1, 0]), M3(cone(0.05, 0.11, 6), "#2B2B33", [0, 1.21, 0]), M3(cyl(0.135, 0.135, 0.16), "#F472A8", [0, -0.42, 0])); }
    if (lg === 8) { const g = new T.Group(); g.position.set(0, 0.25, -0.75); g.scale.setScalar(1.4); g.rotation.x = Math.PI / 2; const br = mat("#B8843A", { metalness: 0.65, roughness: 0.38 }); g.add(M3(cyl(0.95, 0.95, 0.12, 48), br)); [0.3, 0.5, 0.7, 0.88].forEach((r) => g.add(M3(tor(r, 0.022), "#E9C06A", [0, 0.07, 0], 1, [Math.PI / 2, 0, 0]))); bg.add(g); }
    if (lg === 10) { const g = hand(); const f = M3(box(0.95, 0.63, 0.03, 0.01), "#DA251D", [0.5, 1.0, 0]); add(g, M3(cyl(0.028, 0.028, 1.9), "#D9B96E", [0, 0.45, 0]), f, M3(flat("lc", star(0.19), 0.05), "#FFCD00", [0.5, 1.0, 0])); fx.push((t) => (g.rotation.y = Math.sin(t * 2.4) * 0.16)); }
    if (lg === 11) { const g = hand(); g.rotation.z = -0.35; add(g, M3(cyl(0.07, 0.07, 1.5), "#C9B35A", [0.1, 0.1, 0.1], 1, [0, 0, Math.PI / 2]), ...[-0.35, -0.15, 0.05, 0.25, 0.45].map((x) => M3(sph(0.03), "#3A2A16", [x, 0.16, 0.13])), ...[-0.6, 0.78].map((x) => M3(tor(0.075, 0.02), "#DE2F3B", [x, 0.1, 0.1], 1, [0, Math.PI / 2, 0])), M3(cone(0.06, 0.32), "#DE2F3B", [0.78, -0.12, 0.1])); }
    if (lg === 12) { const g = new T.Group(); g.position.set(0.05, -0.62, 0.78); g.rotation.set(0.35, 0, 0.04); add(g, M3(box(1.75, 0.13, 0.28, 0.05), "#8A5A2B", [0, 0, 0]), M3(box(1.7, 0.03, 0.22, 0.01), "#E3B977", [0, 0.08, 0]), M3(cap(0.03, 0.8), "#3A2A16", [-0.78, 0.44, 0], 1, [0, 0, 0.18]), M3(sph(0.13), "#C98B3C", [-0.74, 0.26, 0], [1, 1.15, 1]), M3(cyl(0.008, 0.008, 1.55), "#FFF3C4", [0.02, 0.24, 0], 1, [0, 0, Math.PI / 2 + 0.2])); bg.add(g); }
    if (lg === 13) { const g = new T.Group(); g.position.set(0, 0.42, -0.42); g.add(M3(cap(0.045, 3.1), "#C9A75F", [0, 0, 0], 1, [0, 0, Math.PI / 2])); const bk = [-1, 1].map((s) => add(new T.Group(), ...[-1, 1].map((k) => M3(cyl(0.012, 0.012, 0.9), "#8A5A2B", [k * 0.16, -0.45, 0], 1, [0, 0, k * 0.36])), M3(cyl(0.4, 0.27, 0.27), "#D9B96E", [0, -0.98, 0]), ...[0, 1, 2, 3, 4].map((i) => M3(sph(0.13), s < 0 ? "#F37021" : "#7CB342", [Math.cos(i * 1.26) * 0.2, -0.82, Math.sin(i * 1.26) * 0.2])))); bk.forEach((b, i) => b.position.set(i ? 1.5 : -1.5, 0, 0)); add(g, ...bk); bg.add(g); fx.push((t) => bk.forEach((b, i) => (b.rotation.z = Math.sin(t * 2 + i) * 0.08))); }
    if (lg === 14) { const g = hand(); g.rotation.z -= 0.3; add(g, M3(box(0.17, 1.35, 0.05, 0.02), mat("#E8F4FF", { metalness: 0.6, roughness: 0.2, emissive: "#7DD3FC", emissiveIntensity: 0.35 }), [0, 0.92, 0]), M3(cone(0.1, 0.24, 4), mat("#E8F4FF", { metalness: 0.6, roughness: 0.2, emissive: "#7DD3FC", emissiveIntensity: 0.35 }), [0, 1.7, 0], [1, 1, 0.4]), M3(box(0.52, 0.12, 0.14, 0.04), "#F6C945", [0, 0.2, 0]), M3(cyl(0.05, 0.05, 0.36), "#8C2F1E", [0, 0, 0]), M3(sph(0.09), "#1C8C82", [0, -0.2, 0])); }
    if (lg === 15) { const g = new T.Group(); g.position.set(0, 0.2, -0.62); g.rotation.z = 0.55; add(g, M3(tor(0.95, 0.07, Math.PI * 0.85), mat("#D9A441", { metalness: 0.55, roughness: 0.3 }), [0, 0.1, 0], 1, [0, 0, 0.23]), M3(cap(0.07, 1.6), "#8A5A2B", [0, 0.25, 0]), M3(cyl(0.01, 0.01, 1.75), "#FFF3C4", [0, 0.32, 0], 1, [0, 0, Math.PI / 2]), M3(cone(0.1, 0.25, 4), mat("#D9A441", { metalness: 0.55, roughness: 0.3 }), [0, 1.3, 0])); bg.add(g); }
    if (lg === 16) { const g = hand(); add(g, M3(cyl(0.025, 0.025, 1), "#D9B96E", [0, 0.2, 0]), M3(sph(0.2), "#F43F5E", [0, 0.8, 0]), M3(sph(0.15), "#FACC15", [0, 1.06, 0.04]), M3(cone(0.07, 0.14), "#DE2F3B", [0, 1.24, 0.02]), M3(cone(0.045, 0.1), "#F37021", [0, 1.05, 0.21], 1, [Math.PI / 2, 0, 0]), ...[-1, 1].map((s) => M3(sph(0.13), "#38BDF8", [s * 0.2, 0.82, 0], [0.5, 1, 0.8])), ...[0, 1, 2].map((i) => M3(cap(0.045, 0.22), ["#22A35B", "#8552E8", "#FACC15"][i], [(i - 1) * 0.11, 0.72, -0.24], 1, [-0.7, 0, (i - 1) * 0.5]))); }
    if (lg === 17) { const g = new T.Group(); g.position.set(-0.05, 0.05, -0.62); g.rotation.set(0, 0, -0.85); g.scale.setScalar(1.22); const go1 = matO({ color: "#C9772B", roughness: 0.3, clearcoat: 0.8 }); add(g, M3(cyl(0.44, 0.44, 0.2, 40), go1, [0, -0.36, 0], 1, [Math.PI / 2, 0, 0]), M3(cyl(0.33, 0.33, 0.2, 40), go1, [0, 0.14, 0], 1, [Math.PI / 2, 0, 0]), M3(cyl(0.13, 0.13, 0.21, 30), "#1E1510", [0, -0.05, 0], 1, [Math.PI / 2, 0, 0]), M3(box(0.13, 1.15, 0.09, 0.03), "#4A2A18", [0, 0.92, 0]), M3(box(0.2, 0.3, 0.09, 0.04), "#2E1A10", [0, 1.6, 0]), ...[-1, 1].flatMap((s) => [0, 1, 2].map((i) => M3(sph(0.03), mat("#E9EDF4", kl), [s * 0.13, 1.52 + i * 0.08, 0])))); bg.add(g); body.add(M3(box(0.07, 0.86, 0.03, 0.012), "#4A2A18", [0, 0.06, 0.3], 1, [-0.12, 0, 0.72])); }
    if (lg === 18) { const w = L360.NG.canh("buom", cl, { co: 2.0, y0: 0.0, nhip: 5, bien: 0.42, mo: 0.3 }); bg.add(w.g); fx.push(w.vo); }
    if (lg === 19) { const g = new T.Group(); g.position.set(0.05, 0.16, -0.56); g.rotation.z = 0.85; g.scale.setScalar(1.3); add(g, M3(box(0.44, 1.75, 0.07, 0.22), "#26262E", [0, 0, 0.05]), M3(box(0.4, 1.7, 0.05, 0.2), chat(cl, "vai"), [0, 0, -0.01]), M3(flat("vt", star(0.17)), "#FFFFFF", [0, 0, -0.05]), ...[-0.55, 0.55].flatMap((y) => [M3(cyl(0.03, 0.03, 0.44), mat("#C9D1DE", kl), [0, y, -0.12], 1, [0, 0, Math.PI / 2]), ...[-1, 1].map((s) => M3(cyl(0.085, 0.085, 0.09), "#FBF8F4", [s * 0.2, y, -0.12], 1, [0, 0, Math.PI / 2]))])); bg.add(g); }
    /* --- Thú cưng --- */
        const pt = v("thu");
    if (pt) {
      const p = new T.Group();
      p.position.set(1.28, SAN + 0.44, 0.35);
      p.scale.setScalar(0.92);
      const E = (x, y, z, r = 0.06) => [-1, 1].map((s) => M3(sph(r), "#221A24", [s * x, y, z]));
      if (pt === 1) add(p, M3(sph(0.42), "#FBD43B", [0, 0, 0]), M3(sph(0.3), "#FBD43B", [0, 0.46, 0.08]), M3(cone(0.08, 0.17), "#F37021", [0, 0.44, 0.42], 1, [Math.PI / 2, 0, 0]), ...E(0.13, 0.53, 0.32, 0.045), ...[-1, 1].map((s) => M3(sph(0.2), "#F2B91E", [s * 0.4, 0, 0], [0.4, 0.8, 1])), M3(cone(0.08, 0.16), "#DE2F3B", [0, 0.8, 0.05]));
      if (pt === 2) add(p, M3(sph(0.38), "#B8BFCC", [0, -0.02, -0.05], [0.95, 0.95, 1.15]), M3(sph(0.36), "#B8BFCC", [0, 0.45, 0.12]), ...[-1, 1].map((s) => M3(cone(0.13, 0.25, 4), "#B8BFCC", [s * 0.21, 0.78, 0.1], 1, [0, Math.PI / 4, -s * 0.2])), ...E(0.14, 0.5, 0.45), M3(sph(0.04), "#F58CA5", [0, 0.41, 0.48]), M3(cap(0.06, 0.5), "#B8BFCC", [0.32, 0.2, -0.45], 1, [0.4, 0, -0.5]));
      if (pt === 3) add(p, M3(sph(0.45), "#5B6475", [0, 0.02, -0.1], [0.95, 0.85, 1.25]), M3(sph(0.34), "#5B6475", [0, 0.36, 0.38], [1, 0.95, 0.95]), M3(sph(0.2), "#A9B2C2", [0, 0.24, 0.66], [1.15, 0.8, 0.7]), ...E(0.16, 0.44, 0.66, 0.05), ...[-1, 1].map((s) => M3(tor(0.26, 0.055, 2), "#E8DCC0", [s * 0.22, 0.62, 0.32], 1, [0, 0, s > 0 ? -0.5 : 1.65])), ...[[-1, 1], [1, 1], [-1, -1], [1, -1]].map(([a, b]) => M3(cyl(0.11, 0.12, 0.3), "#454D5C", [a * 0.24, -0.36, b * 0.28 - 0.1])));
      if (pt === 4) add(p, M3(sph(0.46), "#6D5BD0", [0, 0.12, 0], [0.92, 1.08, 0.86]), M3(sph(0.32), "#D9D3FB", [0, 0, 0.2], [0.85, 1, 0.7]), ...[-1, 1].flatMap((s) => [M3(cyl(0.18, 0.18, 0.06), W, [s * 0.17, 0.34, 0.38], 1, [Math.PI / 2, 0, 0]), M3(sph(0.075), "#221A24", [s * 0.16, 0.34, 0.42]), M3(cone(0.1, 0.24), "#6D5BD0", [s * 0.28, 0.66, 0.05], 1, [0, 0, -s * 0.35]), M3(sph(0.26), "#5746B8", [s * 0.42, 0.06, 0], [0.4, 1, 0.8])]), M3(cone(0.07, 0.15), "#F37021", [0, 0.22, 0.46], 1, [Math.PI / 2 + 0.4, 0, 0]));
      if (pt === 5) add(p, M3(box(0.62, 0.5, 0.5, 0.12), mat("#DCE6F2", metal), [0, 0.42, 0]), M3(box(0.48, 0.26, 0.08, 0.06), "#14213A", [0, 0.42, 0.26]), ...[-1, 1].map((s) => M3(sph(0.055), mat("#22D3EE", { emissive: "#22D3EE", emissiveIntensity: 1 }), [s * 0.11, 0.43, 0.32])), M3(cyl(0.19, 0.25, 0.34), mat("#9FB2CC", metal), [0, -0.02, 0]), M3(tor(0.24, 0.06), "#F37021", [0, -0.24, 0], 1, [Math.PI / 2, 0, 0]), M3(cyl(0.02, 0.02, 0.2), "#7E8EA5", [0, 0.76, 0]), M3(sph(0.06), "#DE2F3B", [0, 0.88, 0]));
      if (pt === 6) add(p, M3(sph(0.38), "#2BB673", [0, 0, 0], [0.92, 1, 1.05]), M3(sph(0.35), "#2BB673", [0, 0.52, 0.12]), M3(sph(0.2), "#7BE0A8", [0, 0.42, 0.4], [1.05, 0.75, 0.8]), M3(sph(0.27), "#F6E7A8", [0, -0.02, 0.22], [0.8, 1, 0.7]), ...E(0.15, 0.62, 0.4, 0.06), ...[-1, 1].flatMap((s) => [M3(cone(0.07, 0.26), "#F6C945", [s * 0.16, 0.92, 0.02], 1, [-0.3, 0, -s * 0.2]), M3(flat("dw" + s, [[0, 0], [s * 0.34, 0.36], [s * 0.6, 0.24], [s * 0.44, 0.02], [s * 0.36, -0.14]], 0.04), "#F37021", [s * 0.22, 0.12, -0.24])]), M3(cone(0.13, 0.62), "#2BB673", [0, -0.16, -0.52], 1, [-1.9, 0, 0]));
      const go2 = mat("#F2BC3B", { metalness: 0.35, roughness: 0.35 });
      if (pt === 7) add(p, M3(sph(0.52), mat("#D9A441", { metalness: 0.45, roughness: 0.35 }), [0, 0.05, 0], [1, 0.62, 1.12]), ...[0, 1, 2, 3, 4, 5].map((i) => M3(cyl(0.13, 0.15, 0.06, 6), "#B87E26", [Math.sin(i * 1.05) * 0.27, 0.31, Math.cos(i * 1.05) * 0.3], 1, [Math.cos(i * 1.05) * 0.5, 0, -Math.sin(i * 1.05) * 0.5])), M3(cyl(0.15, 0.17, 0.06, 6), "#B87E26", [0, 0.38, 0]), M3(sph(0.25), go2, [0, 0.2, 0.68]), ...E(0.11, 0.27, 0.87, 0.045), ...[[-1, 1], [1, 1], [-1, -1], [1, -1]].map(([a, b]) => M3(sph(0.16), go2, [a * 0.42, -0.2, b * 0.38], [1, 0.7, 1.1])), M3(box(0.06, 0.6, 0.03, 0.01), mat("#E8F4FF", { emissive: "#7DD3FC", emissiveIntensity: 0.4 }), [0, 0.12, 0.95], 1, [0, 0, Math.PI / 2]));
      if (pt === 8) { const b = mat("#D9A441", { metalness: 0.55, roughness: 0.3 }); const wg = [-1, 1].map((s) => M3(flat("lac" + s, [[0, 0.12], [s * 0.45, 0.42], [s * 1.0, 0.52], [s * 0.8, 0.3], [s * 0.95, 0.2], [s * 0.6, 0.08], [s * 0.6, -0.04], [0, -0.12]], 0.04), b, [s * 0.08, 0.05, -0.05], 1, [-0.5, 0, 0])); add(p, M3(sph(0.24), b, [0, 0, 0], [0.85, 0.8, 1.6]), M3(cap(0.08, 0.32), b, [0, 0.26, 0.4], 1, [0.7, 0, 0]), M3(sph(0.14), b, [0, 0.46, 0.56]), M3(cone(0.055, 0.6), "#F6E3B0", [0, 0.44, 0.92], 1, [Math.PI / 2, 0, 0]), M3(cap(0.04, 0.42), "#1C8C82", [0, 0.62, 0.32], 1, [-1.1, 0, 0]), M3(flat("dl", [[0, 0], [0.2, -0.7], [0, -0.55], [-0.2, -0.7]], 0.04), b, [0, 0, -0.35], 1, [1.4, 0, 0]), ...E(0.09, 0.5, 0.65, 0.035), ...wg); fx.push((t) => wg.forEach((w, i) => (w.rotation.z = (i ? 1 : -1) * Math.sin(t * 5) * 0.4))); }
      if (pt === 9) add(p, M3(sph(0.4), "#E3262E", [0, 0, -0.1], [0.95, 0.85, 1.2]), ...[0, 1, 2].map((i) => M3(tor(0.37 - i * 0.03, 0.05), "#F6C945", [0, 0.02, 0.05 - i * 0.22], [1, 0.9, 1])), M3(sph(0.4), "#E3262E", [0, 0.48, 0.3]), M3(tor(0.33, 0.1), W, [0, 0.38, 0.45], 1, [0.3, 0, 0]), M3(cone(0.08, 0.26), "#F6C945", [0, 0.94, 0.32]), ...[-1, 1].flatMap((s) => [M3(sph(0.13), W, [s * 0.17, 0.66, 0.6]), M3(sph(0.065), "#221A24", [s * 0.17, 0.67, 0.71]), M3(sph(0.13), "#F6C945", [s * 0.4, 0.68, 0.2], [0.5, 1, 0.8])]), M3(sph(0.09), "#F6C945", [0, 0.48, 0.72]), ...[[-1, 1], [1, 1], [-1, -1], [1, -1]].map(([a, b]) => M3(cyl(0.12, 0.15, 0.3), "#F6C945", [a * 0.24, -0.34, b * 0.26 - 0.1])));
      if (pt === 10) { const tl = M3(flat("cc", [[0, 0], [0.42, 0.34], [0.3, 0], [0.42, -0.34]], 0.05), "#F6C945", [0, 0, -0.45], 1, [0, Math.PI / 2, 0]); add(p, M3(sph(0.4), "#F2542D", [0, 0, 0], [0.62, 0.8, 1.25]), tl, M3(flat("cv", [[0, 0], [0.35, 0], [0.18, 0.3]], 0.04), "#F6C945", [0, 0.27, 0.18], 1, [0, Math.PI / 2, 0]), ...E(0.2, 0.08, 0.32, 0.055), ...[-1, 1].map((s) => M3(cap(0.018, 0.16), "#F6C945", [s * 0.12, -0.1, 0.5], 1, [0.4, 0, s * 0.8])), ...[0, 1, 2, 3].map((i) => M3(tor(0.3 - i * 0.03, 0.016), "#FFC46B", [0, 0, 0.12 - i * 0.15], [0.8, 1, 1]))); p.rotation.y = -0.8; fx.push((t) => (tl.rotation.y = Math.PI / 2 + Math.sin(t * 6) * 0.35)); }
      if (pt === 11) { const l = chat("#D9A25E", "long"), t2 = chat("#8A5A2B", "long"), w = chat("#FFF6E9", "long"), tl = M3(cap(0.05, 0.26), l, [0, 0.16, -0.5], 1, [-0.7, 0, 0]); add(p, M3(sph(0.36), l, [0, -0.02, -0.12], [0.88, 0.9, 1.15]), M3(sph(0.24), w, [0, -0.02, 0.16], [0.9, 1.1, 0.6]), M3(sph(0.33), l, [0, 0.46, 0.14], [1, 0.95, 0.95]), M3(sph(0.17), w, [0, 0.38, 0.4], [1, 0.75, 0.9]), M3(sph(0.05), "#241318", [0, 0.44, 0.55], [1.2, 0.85, 0.8]), ...E(0.13, 0.54, 0.41, 0.048), ...[-1, 1].map((s) => M3(sph(0.14), t2, [s * 0.32, 0.46, 0.08], [0.45, 1.25, 0.8], [0, 0, s * 0.25])), ...[[-1, 1], [1, 1], [-1, -1], [1, -1]].map(([a, b]) => M3(cap(0.085, 0.16), b > 0 ? w : l, [a * 0.18, -0.3, b * 0.2 - 0.08])), M3(tor(0.23, 0.045), "#CC2431", [0, 0.2, 0.08], 1, [Math.PI / 2 - 0.3, 0, 0]), M3(sph(0.05), gold, [0, 0.14, 0.32]), tl); fx.push((t) => (tl.rotation.z = Math.sin(t * 12) * 0.5)); }
      if (pt === 12) add(p, M3(sph(0.42), chat("#232838", "vai"), [0, 0.04, 0], [0.86, 1.2, 0.8]), M3(sph(0.36), chat("#FFFFFF", "vai"), [0, 0.0, 0.12], [0.76, 1.12, 0.72]), M3(sph(0.3), chat("#232838", "vai"), [0, 0.58, 0.02]), ...[-1, 1].flatMap((s) => [M3(sph(0.14), W, [s * 0.11, 0.58, 0.2], [0.9, 1, 0.6]), M3(sph(0.042), "#17120F", [s * 0.11, 0.6, 0.285]), M3(cap(0.07, 0.34), chat("#232838", "vai"), [s * 0.38, 0.06, 0], [0.6, 1, 1.2], [0, 0, s * 0.35]), M3(sph(0.13), "#F2992E", [s * 0.15, -0.42, 0.14], [1, 0.4, 1.4])]), M3(cone(0.07, 0.17), "#F2992E", [0, 0.5, 0.35], 1, [Math.PI / 2, 0, 0]), M3(tor(0.25, 0.06), chat(cl, "len"), [0, 0.34, 0.02], 1, [Math.PI / 2, 0, 0]), M3(box(0.1, 0.3, 0.05, 0.02), chat(cl, "len"), [0.12, 0.18, 0.28], 1, [0.1, 0, 0.15]));
      if (pt === 13) { const x = mat("#E9EDF4", { roughness: 0.25 }), d = mat("#232838", { roughness: 0.35 }), qs = []; add(p, M3(box(0.52, 0.2, 0.44, 0.09), x, [0, 0, 0]), M3(sph(0.11), d, [0, -0.13, 0.16]), M3(sph(0.055), mat("#0B1220", { roughness: 0.05 }), [0, -0.14, 0.25]), M3(box(0.3, 0.05, 0.02, 0.01), mat("#22D3EE", { emissive: "#22D3EE", emissiveIntensity: 1.2 }), [0, 0.02, 0.22])); [[-1, 1], [1, 1], [-1, -1], [1, -1]].forEach(([a, b]) => { const c0 = M3(box(0.52, 0.018, 0.06, 0.008), mat("#8FA3C8", { transparent: true, opacity: 0.75 }), [a * 0.46, 0.13, b * 0.38]); qs.push(c0); add(p, M3(cap(0.035, 0.4), d, [a * 0.3, 0.03, b * 0.24], 1, [0, -a * b * 0.7, Math.PI / 2]), M3(cyl(0.05, 0.06, 0.13), d, [a * 0.46, 0.06, b * 0.38]), M3(tor(0.27, 0.018), x, [a * 0.46, 0.1, b * 0.38], 1, [Math.PI / 2, 0, 0]), c0); }); fx.push((t) => qs.forEach((q0, i) => (q0.rotation.y = t * 38 + i))); }
      root.add(p);
      const y0 = p.position.y, fly = [4, 5, 6, 8, 10, 13].includes(pt);
      if (fly) p.position.y = 0.35;
      fx.push((t) => ((p.position.y = (fly ? 0.35 : y0) + (fly ? Math.sin(t * 2) * 0.12 : Math.abs(Math.sin(t * 2.4)) * 0.1)), (p.rotation.y = Math.sin(t * 0.8) * 0.4 - 0.25)));
    }
    /* --- Hiệu ứng --- */
        if (v("hieu")) hieuUng(v("hieu"), root, fx, cl);

    vien(root);
    let hs = 7;
    for (const x of NV.code(c)) hs = (hs * 31 + x.charCodeAt(0)) % 997;
    arms.forEach((a, i) => (a.rotation.z = (i ? 1 : -1) * (cam && i ? 0.5 : 0.2)));
    root.userData = { head: X.dau, body: X.than, nguc: X.nguc, arms, legs, kt, dg, fx, du, cam, hs, gio, Q, armZ: arms.map((a) => a.rotation.z), v: { x: 0, y: 0 } };
    return root;
  };
  // Tóc, tà áo đung đưa theo nhịp thở và theo hướng di chuyển
  NV.dua = (d, t, vx = 0, vy = 0) => {
    if (d.gio) d.gio.set(-vx * 0.09 + Math.sin(t * 1.3) * 0.014, vy < 0 ? Math.min(1.2, -vy) * 0.2 : -Math.min(1, vy) * 0.05, -Math.min(1.4, Math.abs(vx)) * 0.07 + Math.cos(t * 1.1) * 0.012);
    d.du.forEach((q, i) => { q.o.rotation.z = (q.z || 0) + (Math.sin(t * 1.9 + i) * 0.045 - vx * 0.11) * q.k; q.o.rotation.x = (q.x || 0) + (Math.sin(t * 1.5 + i * 2) * 0.03 + (q.x1 ? Math.abs(vx) * 0.12 + Math.max(0, -vy) * 0.14 : -Math.max(0, -vy) * 0.18 + Math.max(0, vy) * 0.05)) * q.k; });
  };

  /* ---------- Sân khấu ---------- */
  NV.phong = () => null;
  // Bóng mềm dưới chân
  let bS = null;
  const bongSan = () => bS || (bS = anhVai(128, 128, (x) => { const g = x.createRadialGradient(64, 64, 4, 64, 64, 63); g.addColorStop(0, "rgba(14,8,40,.62)"); g.addColorStop(0.35, "rgba(14,8,40,.42)"); g.addColorStop(0.7, "rgba(14,8,40,.12)"); g.addColorStop(1, "rgba(14,8,40,0)"); x.fillStyle = g; x.fillRect(0, 0, 128, 128); }));
  NV.bongSan = bongSan;
  function stage(w, h, ratio) {
    const r = new T.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true, powerPreference: "low-power" });
    r.setPixelRatio(ratio);
    r.setSize(w, h, false);
    const s = new T.Scene(), c = new T.PerspectiveCamera(26, w / h, 0.1, 50);
    return { r, s, c };
  }
  /* Dáng đứng tự nhiên: thở, đổi trọng tâm, khuỷu tay hơi gập, thỉnh thoảng nhìn quanh; bàn chân luôn đứng yên trên sân */
  NV.dung = (d, t) => {
    const p = d.hs * 0.7, tho = Math.sin(t * 2.1 + p), k = d.hs % 3, lac = Math.sin(t * 0.62 + p), nhin = mem(0.72, 0.92, Math.sin(t * 0.41 + p)) - mem(0.72, 0.92, Math.sin(t * 0.37 + p + 2.6));
    d.body.position.set(0, tho * 0.014, 0);
    d.body.rotation.set(0, lac * 0.05, lac * 0.018);
    d.legs.forEach((l, i) => { l.position.y = -0.5 - tho * 0.014; l.rotation.set(0, -lac * 0.05, -lac * 0.018 + (i ? 1 : -1) * 0.025); d.dg[i].rotation.set(0, 0, 0); });
    d.head.rotation.set(0.02 + Math.sin(t * 1.05 + p) * 0.022, nhin * 0.34 + Math.sin(t * 0.7 + p) * 0.07, Math.sin(t * 0.9 + p) * 0.03 + nhin * 0.04);
    d.arms.forEach((a, i) => { a.rotation.set(-0.05 + Math.sin(t * 2.1 + p + i) * 0.03, 0, d.armZ[i] + (i ? 1 : -1) * tho * 0.02); d.kt[i].rotation.set(-0.36 + tho * 0.04, 0, 0); });
    if (d.cam) { d.kt[1].rotation.set(-0.25, 0, 0.45); } // đang cầm đồ
    else if (k === 1) { d.arms[1].rotation.set(0.12, 0, 0.78 + tho * 0.02); d.kt[1].rotation.set(-0.1, 0, -1.32); } // tay chống hông
    if (k === 2) { d.arms[0].rotation.set(0.1, 0, -0.74 - tho * 0.02); d.kt[0].rotation.set(-0.1, 0, 1.3); }
  };
  const pose = (o, t, act) => {
    const d = o.userData, k = act && t - act.t0;
    d.fx.forEach((f) => f(t));
    NV.dung(d, t);
    let vy = 0;
    if (act && k < act.d) {
      const q = k / act.d, m = mem(0, 0.12, q) * mem(1, 0.86, q);
      if (act.n === "nhay") {
        const n = 3, f = (q * n) % 1, y = Math.sin(f * Math.PI), len = 1 - Math.abs(f * 2 - 1);
        vy = Math.cos(f * Math.PI);
        d.body.position.y = y * 0.62 * m - 0.1 * (1 - y) * m;
        d.legs.forEach((l, i) => { l.position.y = -0.5; l.rotation.set((i ? -0.5 : 0.25) * len * m - 0.28 * (1 - y) * m, 0, (i ? 1 : -1) * 0.12 * len); d.dg[i].rotation.x = ((i ? 1.25 : 0.7) * len + 0.5 * (1 - y)) * m; });
        d.arms.forEach((a, i) => { const s = i ? 1 : -1; a.rotation.set(-0.15 * m, 0, cong(d.armZ[i], s * (2.55 + 0.25 * Math.sin(q * 30)), m)); d.kt[i].rotation.set(0, 0, s * -0.35 * m); });
        d.head.rotation.set(-0.16 * m, Math.sin(q * 9) * 0.12, Math.sin(q * 12) * 0.08);
      }
      if (act.n === "vay") { d.arms[1].rotation.set(-0.1, 0, cong(d.armZ[1], 2.35, m)); d.kt[1].rotation.set(0, 0, (0.35 + Math.sin(k * 11) * 0.42) * m); d.head.rotation.z = 0.12 * m; d.body.rotation.z = -0.04 * m; }
      if (act.n === "xoay") o.rotation.y = mem(0, 1, q) * Math.PI * 2;
      if (act.n === "buon") { d.head.rotation.set(0.32 * m, Math.sin(k * 6) * 0.1, 0); d.body.rotation.x = 0.07 * m; d.arms.forEach((a, i) => { a.rotation.set(-0.12 * m, 0, cong(d.armZ[i], (i ? 1 : -1) * 0.06, m)); d.kt[i].rotation.set(-0.1, 0, 0); }); }
    } else o.rotation.y = 0;
    NV.dua(d, t, 0, vy);
  };
  NV.pose = pose;
    /* ---------- Ảnh chụp dùng cho danh sách (một bộ dựng hình cho cả trang) ---------- */
  const cache = {}, q = [];
  let shot = null, shot2 = null, busy = false, dead = false;
  const put = (code) => u.$$(`[data-nv="${code}"]`).forEach((e) => (e.innerHTML = `<img src="${cache[code]}" alt="">`));
  function pump() {
    if (busy || !q.length || dead) return;
    busy = true;
    NV.ready()
      .then(() => {
        const step = async () => {
          // Dáng "vui" (giơ tay) chỉ chụp sau khi mọi dáng đứng đã xong
          const at = q.findIndex((x) => !/!vui/.test(x)), key = q.splice(Math.max(0, at), 1)[0];
          if (!key) return void (busy = false);
          const [code, act] = key.split("!");
          try {
            await NV.nap(code);
            // "lon": ảnh nét gấp đôi cho bục vinh danh và lúc gọi tên
            const big = act === "lon" || act === "to", mat0 = act === "dau", k = big ? (shot2 = shot2 || stage(460, 460, 1)) : (shot = shot || stage(200, 200, 1));
            const o = NV.build(code);
            pose(o, 0.6);
            if (act && !mat0 && act !== "to" && act !== "gan") o.userData.arms.forEach((a, i) => { const g = i ? 1 : -1; a.rotation.set(-0.1, 0, g * 2.35); o.userData.kt[i].rotation.set(0, 0, g * 0.3); });
            k.s.add(o);
            const wide = NV.parse(code)[NV.ID.thu] ? 0.3 : 0;
            if (mat0) (k.c.position.set(0.5, 1.55, 5.6), k.c.lookAt(0, 1.4, 0));
            else if (act === "gan") (k.c.position.set(wide * 0.6, 0.7, 7.7 + wide * 2.2), k.c.lookAt(wide, 0.52, 0));
            else (k.c.position.set(wide * 0.6, 0.75, 9.9 + wide * 1.4), k.c.lookAt(wide, 0.55, 0));
            k.r.render(k.s, k.c);
            k.s.remove(o);
            cache[key] = k.r.domElement.toDataURL("image/png");
            put(key);
          } catch (e) {
            console.warn(e);
            busy = false;
            return void die();
          }
          (window.requestIdleCallback || ((f) => setTimeout(f, 8)))(step, { timeout: 120 });
        };
        step();
      })
      .catch(() => ((busy = false), die()));
  }
  // Máy không có WebGL: quay về nhân vật phẳng
  const die = () => {
    dead = NV.dead = true;
    u.$$("[data-nv]").forEach((e) => (e.outerHTML = L360.Arena ? L360.Arena.av(e.dataset.nv.split("!")[0], parseInt(e.style.width, 10) || 48) : ""));
  };
  NV.html = (code, size = 48, act = "") => {
    if (!act && size <= 64) act = "dau"; // ảnh nhỏ: chụp cận mặt
    const c = NV.code(NV.parse(code)) + (act ? "!" + act : "");
    if (dead && L360.Arena) return L360.Arena.av(NV.code(NV.parse(code)), size);
    if (!cache[c] && !q.includes(c)) (q.push(c), setTimeout(pump, 0));
    return `<span class="ar-av nv ${size <= 64 ? "nvh" : ""}" data-nv="${c}" style="width:${size}px;height:${size}px">${cache[c] ? `<img src="${cache[c]}" alt="">` : ""}</span>`;
  };
  NV.image = async (code) => {
    const c = NV.code(NV.parse(code));
    NV.html(c);
    for (let i = 0; i < 200 && !cache[c] && !dead; i++) await new Promise((r) => setTimeout(r, 40));
    return cache[c] || "";
  };

  /* ---------- Mô hình động ---------- */
  NV.live = async (el, code, { zoom = 1, turn = true, y = 0.44 } = {}) => {
    await NV.nap(code);
    const w = el.clientWidth || 300, h = el.clientHeight || 340;
    let st;
    try {
      if (NV.weak || (L360.cfg || {}).nvTinh) throw 0; // máy đã tỏ ra yếu: dùng ảnh tĩnh từ đầu
      st = stage(w, h, Math.min(2, window.devicePixelRatio || 1));
    } catch (e) {
      el.innerHTML = NV.html(code, Math.min(w, h), "to");
      return { set: (c) => (el.innerHTML = NV.html(c, Math.min(w, h), "to")), act() {}, stop() {} };
    }
    st.r.domElement.style.cssText = "width:100%;height:100%;display:block;touch-action:pan-y";
    el.innerHTML = "";
    el.append(st.r.domElement);
    const fl = new T.Mesh(G("bong", () => new T.PlaneGeometry(3.3, 2.5)), new T.MeshBasicMaterial({ map: bongSan(), transparent: true, depthWrite: false }));
    fl.rotation.x = -Math.PI / 2;
    fl.position.y = SAN;
    st.s.add(fl);
    let o = null, act = null, alive = true, ry = 0, drag = null, dull = false;
    const cam = () => {
      const a = el.clientWidth / Math.max(1, el.clientHeight);
      st.c.aspect = a;
      st.c.position.set(0, 0.95, (a < 0.8 ? 10.7 * (0.8 / a) : 10.7) / zoom);
      st.c.lookAt(0, y, 0);
      st.c.updateProjectionMatrix();
    };
    cam();
    // Khung đổi cỡ (ảnh trên trang tải xong, xoay máy): dựng lại đúng tỉ lệ để nhân vật không bị lệch
    const ro = window.ResizeObserver && new ResizeObserver(() => { const w2 = el.clientWidth, h2 = el.clientHeight; if (w2 && h2 && alive) (st.r.setSize(w2, h2, false), cam()); });
    if (ro) ro.observe(el);
    const piv = new T.Group();
    st.s.add(piv);
    let lan = 0;
    const set = (c) => {
      const n = ++lan;
      return NV.nap(c).catch(() => {}).then(() => {
        if (n !== lan) return;
        if (o) piv.remove(o);
        o = NV.build(c);
        piv.add(o);
      });
    };
    await set(code);
    const now = () => performance.now() / 1000;
    const cv = st.r.domElement;
    if (turn) {
      cv.style.cursor = "grab";
      cv.onpointerdown = (e) => ((drag = [e.clientX, ry]), cv.setPointerCapture(e.pointerId));
      cv.onpointermove = (e) => drag && (ry = drag[1] + (e.clientX - drag[0]) * 0.012);
      cv.onpointerup = cv.onpointercancel = () => (drag = null);
    }
    const calm = window.matchMedia && matchMedia("(prefers-reduced-motion:reduce)").matches;
    // Vẽ theo nhịp màn hình; máy chậm thì giảm còn 30 hình/giây rồi mới chuyển sang ảnh tĩnh
    let lt = 0, slow = 0, nf = 0, nang = false, code1 = code;
    const loop = (t) => {
      if (!alive) return;
      if (!cv.isConnected) return stop();
      requestAnimationFrame(loop);
      if (t - lt < (nang ? 30 : 12) || document.hidden) return;
      const gap = t - lt;
      lt = t;
      const a = performance.now();
      pose(o, calm ? 0.6 : now(), calm ? null : act);
      piv.rotation.y = ry;
      st.r.render(st.s, st.c);
      if (nf++ > 2 && nf < 60) {
        slow += gap > 140 || performance.now() - a > 45 ? 1 : -0.5;
        if (slow < 0) slow = 0;
        if (slow >= 6) {
          stop();
          dull = NV.weak = true;
          el.innerHTML = `<div class="nv-st">${NV.html(code1, Math.min(el.clientWidth, el.clientHeight) || 180, "to")}</div>`;
        }
      }
    };
    const stop = () => {
      alive = false;
      ro && ro.disconnect();
      st.r.dispose();
      st.r.forceContextLoss && st.r.forceContextLoss();
    };
    requestAnimationFrame(loop);
    return { stop, act: (n, d = 1.4) => (act = { n, d, t0: now() }), set: (c) => ((code1 = c), dull ? (el.innerHTML = `<div class="nv-st">${NV.html(c, Math.min(el.clientWidth, el.clientHeight) || 180, "to")}</div>`) : set(c)) };
  };  L360.NV = NV;

})();
