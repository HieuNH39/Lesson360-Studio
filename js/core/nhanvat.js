/* 360° Arena – nhân vật 3D tự dựng (three.js): cấu hình, danh mục trang phục, ảnh chụp cho danh sách, mô hình động cho phòng chờ và cửa hàng.
   Mã nhân vật: "@" + mỗi khe một kí tự base36, ví dụ "@1021004100000". */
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
    ["toc", "Kiểu tóc", [["Tóc ngắn", "0"], ["Mái bằng", "0"], ["Tóc bob", "0"], ["Đuôi ngựa", "0"], ["Hai bím", "0"], ["Không tóc", "0"], ["Tóc xoăn", "a"], ["Tóc dài", "a"], ["Tóc nhọn", "a"], ["Búi tó", "a"], ["Mohican", "b"], ["Hai búi", "b"], ["Vuốt ngược", "a"], ["Tỉa lớp", "a"], ["Tết vương miện", "b"], ["Đuôi ngựa lệch", "a"], ["Xoăn lọn dài", "b"]]],
    ["mautoc", "Màu tóc", [["Đen", "0"], ["Nâu", "0"], ["Hạt dẻ", "0"], ["Vàng", "a"], ["Đỏ", "a"], ["Hồng", "a"], ["Tím", "a"], ["Xanh biển", "a"], ["Xanh lá", "a"], ["Bạc", "b"]]],
    ["mat", "Mắt", [["Tròn", "0"], ["Cười", "a"], ["Long lanh", "a"], ["Ngầu", "a"], ["Ngôi sao", "b"], ["Trái tim", "b"], ["Nháy mắt", "a"], ["Buồn ngủ", "a"]]],
    ["mieng", "Miệng", [["Mỉm cười", "0"], ["Cười to", "a"], ["Lè lưỡi", "a"], ["Ngạc nhiên", "a"]]],
    ["ao", "Trang phục", [["Áo phông", "0"], ["Đồng phục", "0"], ["Áo hoodie", "a"], ["Áo thể thao", "a"], ["Áo dài", "b"], ["Võ phục", "b"], ["Vest", "b"], ["Bộ ông già Noel", "c"], ["Áo tấc", "c"], ["Siêu nhân", "c"], ["Phi hành gia", "d"], ["Hoàng gia", "e"], ["Áo cờ đỏ sao vàng", "a"], ["Áo tứ thân", "b"], ["Áo bà ba", "b"], ["Áo thổ cẩm", "b"], ["Giáp tướng quân", "d"], ["Trang phục Văn Lang", "c"], ["Áo khoác bóng chày", "b"], ["Áo len cổ lọ", "a"], ["Blouse nhà khoa học", "b"], ["Áo bà ba khăn rằn", "b"], ["Áo khoác gió", "a"]]],
    ["mauao", "Màu áo", free(["Cam", "Xanh dương", "Xanh lá", "Đỏ", "Vàng", "Hồng", "Tím", "Trắng", "Đen", "Ngọc"])],
    ["mu", "Mũ", [["Không", "0"], ["Mũ lưỡi trai", "a"], ["Nơ", "a"], ["Mũ len", "a"], ["Nón lá", "a"], ["Khăn đóng", "b"], ["Mấn", "b"], ["Mũ Noel", "b"], ["Mũ tốt nghiệp", "b"], ["Sừng tuần lộc", "b"], ["Vương miện", "d"], ["Mũ phi hành gia", "d"], ["Nón quai thao", "b"], ["Mũ cối", "a"], ["Mũ lông chim Lạc", "c"], ["Mũ trụ tướng quân", "d"], ["Đầu lân", "e"], ["Khăn mỏ quạ", "a"], ["Tai nghe", "b"], ["Mũ tai bèo", "a"], ["Băng đô thể thao", "a"], ["Vòng hoa", "b"], ["Mũ bảo hiểm", "a"]]],
    ["kinh", "Kính", [["Không", "0"], ["Kính tròn", "a"], ["Kính râm", "a"], ["Kính ngôi sao", "b"], ["Kính bơi", "a"], ["Kính thực tế ảo", "c"], ["Kính gọng vàng", "a"]]],
    ["lung", "Sau lưng, tay cầm", [["Không", "0"], ["Ba lô", "a"], ["Lồng đèn ông sao", "b"], ["Quạt giấy", "a"], ["Áo choàng", "b"], ["Cánh thiên thần", "c"], ["Ba lô phản lực", "d"], ["Bút chì khổng lồ", "a"], ["Trống đồng", "c"], ["Cánh rồng", "e"], ["Cờ Tổ quốc", "a"], ["Sáo trúc", "a"], ["Đàn bầu", "c"], ["Quang gánh", "b"], ["Gươm thần", "d"], ["Nỏ thần", "d"], ["Tò he", "a"], ["Đàn ghi-ta", "b"], ["Cánh bướm", "c"], ["Ván trượt", "a"]]],
    ["thu", "Thú cưng", [["Không", "0"], ["Gà con", "b"], ["Mèo con", "b"], ["Trâu con", "c"], ["Cú thông thái", "c"], ["Robot mini", "c"], ["Rồng con", "e"], ["Rùa vàng", "d"], ["Chim Lạc", "d"], ["Lân con", "e"], ["Cá chép", "b"], ["Cún con", "b"], ["Chim cánh cụt", "b"], ["Drone", "c"]]],
    ["hieu", "Hiệu ứng", [["Không", "0"], ["Lấp lánh", "b"], ["Bong bóng", "b"], ["Hoa đào", "c"], ["Tuyết rơi", "c"], ["Trái tim", "c"], ["Lửa", "d"], ["Cầu vồng", "d"], ["Hoa sen", "c"], ["Hoa mai", "c"], ["Đèn trời", "d"]]]
  ];
  NV.ID = Object.fromEntries(NV.SLOTS.map((s, i) => [s[0], i]));
  const N = NV.SLOTS.length;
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
  NV.rand = () => { const r = (n) => Math.floor(Math.random() * n), c = NV.SLOTS.map(() => 0); c[0] = r(5); c[2] = r(5); c[3] = r(3); c[7] = r(10); return NV.code(c); };

  /* ---------- Dựng hình ---------- */
  const SKIN = ["#F7D3BC", "#F3BFA9", "#EFC398", "#DFA273", "#C48150", "#93593A", "#643D29", "#93CF73", "#79B8EA", "#B697E8"];
  const HAIR = ["#1E1A20", "#4A2D1E", "#7A3F23", "#D9A642", "#B5331F", "#E868A2", "#7547D6", "#2F6FDB", "#2C9A5A", "#C9D1DE"];
  const CLO = ["#EE6A1C", "#2660D9", "#198A4C", "#CC2431", "#EFB81C", "#E7649C", "#7443D3", "#F1F3F7", "#272B37", "#109E94"];
  let T = null, loading = null;
  NV.ready = () => loading || (loading = (window.THREE && window.THREE.Scene ? Promise.resolve() : u.loadScript("js/vendor/three.l360.min.js")).then(() => ((T = window.THREE), true)));
  /* Khối nặn sẵn: đầu, tóc, áo quần, bàn tay, giày… (assets/nv/*.bin, sinh bằng tools/nhanvat/*.py). Chỉ tải khối mà nhân vật đang xem cần. */
  const GEO = {}, DANG = {};
  const doc = (b) => {
    const d = new DataView(b), mau = d.getUint8(3) === 67, n = d.getUint32(4, true), m = d.getUint32(8, true), f = new Float32Array(b, 16, 6), q = new Uint16Array(b, 40, n * 3), nn = new Int8Array(b, 40 + n * 6, n * 3);
    const P = new Float32Array(n * 3), N3 = new Float32Array(n * 3), g = new T.BufferGeometry();
    for (let i = 0; i < n * 3; i++) ((P[i] = f[i % 3] + (q[i] / 65535) * (f[3 + (i % 3)] - f[i % 3])), (N3[i] = nn[i] / 127));
    g.setAttribute("position", new T.BufferAttribute(P, 3));
    g.setAttribute("normal", new T.BufferAttribute(N3, 3));
    let o = 40 + n * 9;
    if (mau) {
      const c = new Uint8Array(b, o, n * 3), C = new Float32Array(n * 3);
      // Màu lưu theo sRGB, bộ dựng hình cần màu tuyến tính
      for (let i = 0; i < n * 3; i++) { const x = c[i] / 255; C[i] = x <= 0.04045 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4); }
      g.setAttribute("color", new T.BufferAttribute(C, 3));
      o += n * 3;
    }
    o += (4 - (o % 4)) % 4;
    g.setIndex(new T.BufferAttribute(new Uint16Array(b, o, m * 3), 1));
    return g;
  };
  const tai = (k) => DANG[k] || (DANG[k] = fetch(`assets/nv/${k}.bin?v=1`).then((x) => { if (!x.ok) throw new Error("Thiếu khối " + k); return x.arrayBuffer(); }).then((b) => (GEO[k] = doc(b))).catch((e) => { delete DANG[k]; throw e; }));
  const DAU = { 1: "meo", 2: "gau", 3: "tho", 5: "alien", 6: "cao", 8: "ho", 9: "cu", 10: "rong", 11: "trau", 12: "voi", 13: "khi" };
  const MUHO = [2, 6, 9, 10, 14, 18, 20, 21]; // mũ không che đỉnh đầu nên giữ nguyên tóc
  const NGAN = [0, 1, 3, 12, 17], QNGAN = [3, 17]; // áo tay ngắn, quần ngắn
  const tocOf = (c) => { const st = c[NV.ID.toc], h = c[NV.ID.mu]; return c[NV.ID.loai] || st === 5 ? "" : `toc${st}${h && !MUHO.includes(h) ? "m" : ""}`; };
  const can = (c) => {
    const k = c[NV.ID.loai], a = c[NV.ID.ao], l = ["ao", "ban", "giay", "de", ...(NGAN.includes(a) ? ["tayngan", "canhtay"] : ["taydai"]), ...(QNGAN.includes(a) ? ["quanngan", "chan"] : ["quan"])];
    if (k !== 4) l.push(DAU[k] || "dau");
    const t = tocOf(c);
    return t ? [...l, t] : l;
  };
  NV.nap = (code) => NV.ready().then(() => Promise.all(can(NV.parse(code)).map(tai)));
  const mats = {};
  const mat = (c, o = {}) => {
    const k = c + JSON.stringify(o);
    return mats[k] || (mats[k] = new T.MeshStandardMaterial(Object.assign({ color: c, roughness: 0.55, metalness: 0.02 }, o)));
  };
  /* Chất liệu có vân nhỏ tính ngay trong shader (sợi vải, len, sợi tóc, lông, da) và ánh viền mềm. Vân tự tắt khi nhân vật nhỏ để không bị rung hạt.
     h: độ cao mặt vân theo toạ độ vật thể q; v: ánh viền; r: độ nhám */
  const CHAT = {
    vai: { h: ".0024*nh(q*34.)+.0022*nh(q*70.)", v: 0.3, r: 0.84, f: 34 },
    len: { h: ".0050*abs(sin(q.x*30.+atan(q.x,q.z)*3.))*abs(sin(q.y*34.))", v: 0.55, r: 0.92, f: 34 },
    da: { h: ".0016*nh(q*44.)", v: 0.2, r: 0.52, f: 44 },
    toc: { h: ".011*nh(vec3(atan(q.x,q.z+.12)*15.+.8*sin(q.y*2.6),q.y*1.7,length(q.xz)*5.))+.005*nh(vec3(atan(q.x,q.z+.12)*46.,q.y*3.,length(q.xz)*9.))", v: 0.22, r: 0.4, f: 22 },
    long: { h: ".012*nh(vec3(q.x*30.,q.y*9.,q.z*30.)+.9*nh(q*5.))+.005*nh(vec3(q.x*64.,q.y*20.,q.z*64.))", v: 0.62, r: 0.88, f: 34 }
  };
  const chat = (c, k, o = {}) => {
    const key = k + c + JSON.stringify(o), C = CHAT[k];
    if (mats[key]) return mats[key];
    const m = (mats[key] = new T.MeshStandardMaterial(Object.assign({ color: c, roughness: C.r, metalness: 0 }, o)));
    m.onBeforeCompile = (s) => {
      s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vQ;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvQ = position;");
      s.fragmentShader = s.fragmentShader
        .replace("#include <common>", `#include <common>\nvarying vec3 vQ;\nfloat hs(vec3 p){ p = fract(p * .3183099 + .1); p *= 17.; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }\nfloat nh(vec3 x){ vec3 i = floor(x), f = fract(x); f = f * f * (3. - 2. * f); return mix(mix(mix(hs(i), hs(i + vec3(1,0,0)), f.x), mix(hs(i + vec3(0,1,0)), hs(i + vec3(1,1,0)), f.x), f.y), mix(mix(hs(i + vec3(0,0,1)), hs(i + vec3(1,0,1)), f.x), mix(hs(i + vec3(0,1,1)), hs(i + vec3(1,1,1)), f.x), f.y), f.z); }\nfloat van(vec3 q){ return ${C.h}; }`)
        .replace("#include <normal_fragment_maps>", `#include <normal_fragment_maps>
          { vec3 fw = fwidth(vQ) * ${C.f.toFixed(1)}; float tat = 1. - smoothstep(.9, 2.2, max(fw.x, max(fw.y, fw.z))); tat *= smoothstep(.12, .5, dot(normal, normalize(vViewPosition))); float h = van(vQ) * tat;
            vec3 sx = dFdx(-vViewPosition), sy = dFdy(-vViewPosition), R1 = cross(sy, normal), R2 = cross(normal, sx); float dt = dot(sx, R1);
            normal = normalize(abs(dt) * normal - sign(dt) * (dFdx(h) * R1 + dFdy(h) * R2)); }`)
        .replace("#include <opaque_fragment>", `outgoingLight += (diffuseColor.rgb * .75 + .06) * pow(1. - saturate(dot(normal, normalize(vViewPosition))), 3.2) * ${C.v.toFixed(2)} * (.55 + .45 * normal.y);\n#include <opaque_fragment>`);
    };
    m.customProgramCacheKey = () => k;
    return m;
  };
  // Tròng mắt vẽ sẵn: viền sẫm, vân toả tia, đồng tử
  const trong = (c) => {
    const key = "trong" + c;
    if (mats[key]) return mats[key];
    const v = document.createElement("canvas"), x = v.getContext("2d"), k = new T.Color(c), rgb = (m) => `rgb(${[k.r, k.g, k.b].map((z) => Math.round(255 * Math.min(1, Math.pow(z, 1 / 2.2) * m))).join(",")})`;
    v.width = v.height = 128;
    const g = x.createRadialGradient(64, 78, 6, 64, 64, 64);
    g.addColorStop(0, rgb(1.7)); g.addColorStop(0.55, rgb(1.05)); g.addColorStop(0.84, rgb(0.62)); g.addColorStop(1, rgb(0.2));
    x.fillStyle = g; x.fillRect(0, 0, 128, 128);
    for (let i = 0; i < 70; i++) { const a = i * 2.399, r0 = 24, r1 = 44 + ((i * 7) % 13); x.strokeStyle = i % 2 ? "rgba(255,255,255,.13)" : "rgba(0,0,0,.13)"; x.lineWidth = 1.4; x.beginPath(); x.moveTo(64 + Math.cos(a) * r0, 64 + Math.sin(a) * r0); x.lineTo(64 + Math.cos(a) * r1, 64 + Math.sin(a) * r1); x.stroke(); }
    x.fillStyle = "#0B0709"; x.beginPath(); x.arc(64, 64, 27, 0, 7); x.fill();
    const t = new T.CanvasTexture(v);
    t.colorSpace = T.SRGBColorSpace;
    return (mats[key] = new T.MeshPhysicalMaterial({ map: t, roughness: 0.12, clearcoat: 1, clearcoatRoughness: 0.04 }));
  };
  const M3 = (g, m, p = [0, 0, 0], s, r) => {
    const x = new T.Mesh(g, typeof m === "string" ? mat(m) : m);
    x.position.set(...p);
    if (s) typeof s === "number" ? x.scale.setScalar(s) : x.scale.set(...s);
    if (r) x.rotation.set(...r);
    x.castShadow = x.receiveShadow = true;
    return x;
  };
  const geo = {};
  NV.MAU = { da: SKIN, mautoc: HAIR, mauao: CLO };
  const G = (k, f) => GEO[k] || geo[k] || (geo[k] = f());
  const sph = (r = 1) => G("s" + r, () => new T.SphereGeometry(r, 36, 26));
  const cyl = (a, b, h, n = 28) => G(`c${a}/${b}/${h}/${n}`, () => new T.CylinderGeometry(a, b, h, n));
  const cone = (r, h, n = 28) => G(`k${r}/${h}/${n}`, () => new T.ConeGeometry(r, h, n));
  const tor = (r, t, a = Math.PI * 2) => G(`t${r}/${t}/${a}`, () => new T.TorusGeometry(r, t, 14, 36, a));
  const cap = (r, h) => G(`p${r}/${h}`, () => new T.CapsuleGeometry(r, h, 10, 22));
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
  const add = (g, ...x) => (x.forEach((y) => g.add(y)), g);
  const shade = (c, k) => "#" + new T.Color(c).multiplyScalar(k).getHexString();

  // Đầu: tâm (0, 1.33), dựng theo sọ bán kính 1 rồi thu còn 0.82; vai ở y≈0.3; đế giày ở y=-1.6
  const HS = 0.82, SAN = -1.6;
  NV.build = (code) => {
    const c = NV.parse(code), v = (k) => c[NV.ID[k]];
    const root = new T.Group(), body = new T.Group(), head = new T.Group();
    head.position.y = 1.33;
    head.scale.setScalar(HS);
    root.add(body);
    body.add(head);
    const kind = v("loai"), con = !!DAU[kind], fur = [null, "#F2A145", "#FAF9F6", "#F7F0EE", "#C9D6E6", "#8BDC74", "#EE7428", "#C97F55", "#F59A2C", "#7B5BC9", "#23A66B", "#7D8595", "#93A5BE", "#7A4A2C"][kind];
    const skin = fur || SKIN[v("da")], cl = CLO[v("mauao")], hc = HAIR[v("mautoc")];
    const kl = { metalness: 0.75, roughness: 0.26 }, metal = kl;
    const sk = kind === 4 ? mat(skin, kl) : chat(skin, con && kind !== 5 && kind !== 10 ? "long" : "da");
    const K = (k, m, p, s, r) => M3(GEO[k] || sph(0.01), m, p, s, r); // khối nặn sẵn
    /* --- Đầu --- */
    if (kind === 4) {
      head.add(M3(box(1.9, 1.62, 1.56, 0.4), sk, [0, 0.02, 0]), M3(cyl(0.34, 0.4, 0.5), mat("#5E6B82", kl), [0, -0.98, -0.1]), M3(cyl(0.035, 0.05, 0.42), mat("#7E8EA5", kl), [0, 1.0, 0]), M3(sph(0.12), mat("#FF5A5F", { emissive: "#FF2A3A", emissiveIntensity: 1.1, roughness: 0.2 }), [0, 1.26, 0]), M3(box(1.56, 1.02, 0.22, 0.26), new T.MeshPhysicalMaterial({ color: "#0B1220", roughness: 0.08, clearcoat: 1 }), [0, 0, 0.74]), ...[-1, 1].flatMap((s) => [M3(cyl(0.26, 0.26, 0.16), mat("#5E6B82", kl), [s * 0.99, 0, 0], 1, [0, 0, Math.PI / 2]), M3(tor(0.17, 0.035), mat("#22D3EE", { emissive: "#22D3EE", emissiveIntensity: 1 }), [s * 1.08, 0, 0], 1, [0, Math.PI / 2, 0])]));
    } else if (con) head.add(K(DAU[kind], chat("#FFFFFF", kind === 5 ? "da" : "long", { vertexColors: true })));
    else head.add(K("dau", sk));
    if (kind === 7) { const T0 = chat("#1E1A20", "toc"); add(head, M3(sph(0.24), T0, [0, 1.12, 0], [1, 1.15, 1]), M3(tor(0.17, 0.05), "#DE2F3B", [0, 0.98, 0], 1, [Math.PI / 2, 0, 0]), ...[-1, 1].map((s) => M3(sph(0.27), T0, [s * 0.76, 0.62, 0.12], [1, 0.85, 1.05]))); }
    /* --- Mặt --- */
    const F = { 1: [0.4, 0.05, 0.71, 1.2, -0.42, 1.115], 2: [0.4, 0, 0.7, 1.05, -0.41, 1.07], 3: [0.4, 0.05, 0.71, 1.2, -0.42, 1.075], 5: [0.42, -0.02, 0.7, 1.5, -0.55, 0.835], 6: [0.4, 0.06, 0.71, 1.15, -0.42, 1.385], 8: [0.4, 0.05, 0.71, 1.18, -0.42, 1.118], 9: [0.39, 0.02, 0.7, 1.5, 0, 0], 10: [0.4, 0.08, 0.7, 1.2, -0.5, 1.29], 11: [0.4, 0.06, 0.7, 1.12, -0.6, 1.2], 12: [0.42, 0.06, 0.7, 1.05, -0.55, 1.435], 13: [0.34, 0.06, 0.71, 1.12, -0.5, 1.05] }[kind] || [0.365, 0.0, 0.725, 1.08, -0.5, 0.95];
    const [ex, ey, ez, ek, my, mz] = F, eye = v("mat"), dark = mat("#241318", { roughness: 0.5 }), trang = mat("#FFFFFF", { emissive: "#FFFFFF", emissiveIntensity: 0.9 }), may = chat(kind === 0 ? hc : kind === 7 ? "#1E1A20" : shade(skin, 0.45), "toc");
    const cau = (k, r, th) => G(k, () => new T.SphereGeometry(r, 30, 16, 0, Math.PI * 2, 0, th)); // chỏm cầu, cực hướng lên
    const long2 = G("iris", () => { const g = new T.SphereGeometry(0.2085, 30, 12, 0, Math.PI * 2, 0, 0.72); g.rotateX(Math.PI / 2); const p = g.attributes.position, uv = g.attributes.uv, R = 0.2085 * Math.sin(0.72); for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / (2 * R) + 0.5, p.getY(i) / (2 * R) + 0.5); return g; });
    if (kind === 4) {
      const e = mat("#5EEAD4", { emissive: "#22D3EE", emissiveIntensity: 1.4 });
      for (const s of [-1, 1]) { const g = new T.Group(); g.position.set(s * 0.36, 0.08, 0.88); if (eye === 1 || (eye === 6 && s > 0)) g.add(M3(tor(0.13, 0.035, Math.PI), e, [0, -0.05, 0])); else if (eye === 4) g.add(M3(flat("es", star(0.2)), e)); else if (eye === 5) g.add(M3(flat("eh", heart(0.18)), e)); else g.add(M3(cap(0.085, eye === 7 ? 0.01 : 0.12), e, [0, 0, 0], [1, 1, 0.3])); head.add(g); }
      head.add(M3(tor(v("mieng") === 1 ? 0.2 : 0.14, 0.028, Math.PI), e, [0, -0.22, 0.88], [1, v("mieng") === 3 ? -0.6 : 0.8, 0.6], [0, 0, Math.PI]));
    } else {
      const da2 = con ? chat(kind === 2 ? "#26252C" : kind === 9 ? "#F3EBFF" : kind === 13 ? "#F1C9A0" : skin, kind === 5 ? "da" : "long") : sk;
      const hong = mats["hong"] || (mats["hong"] = (() => { const v2 = document.createElement("canvas"), x = v2.getContext("2d"); v2.width = 8; v2.height = 64; const g = x.createLinearGradient(0, 0, 0, 64); g.addColorStop(0, "#5a5a5a"); g.addColorStop(0.35, "#3c3c3c"); g.addColorStop(1, "#000"); x.fillStyle = g; x.fillRect(0, 0, 8, 64); return new T.MeshStandardMaterial({ color: "#EE6A6A", alphaMap: new T.CanvasTexture(v2), transparent: true, depthWrite: false, roughness: 0.7 }); })());
      for (const s of [-1, 1]) {
        const g = new T.Group(), nham = eye === 1 || (eye === 6 && s > 0);
        g.position.set(s * ex, ey, ez);
        g.scale.setScalar(ek);
        g.rotation.set(-0.03, s * 0.2, 0);
        if (nham) add(g, M3(sph(0.2), da2, [0, 0, -0.012]), M3(G("nham", () => new T.TubeGeometry(new T.CatmullRomCurve3([-1, -0.6, -0.2, 0.2, 0.6, 1].map((x) => new T.Vector3(x * 0.155, 0.055 - 0.105 * x * x, 0.17).normalize().multiplyScalar(0.2))), 26, 0.017, 8)), dark));
        else if (eye === 4 || eye === 5) add(g, M3(sph(0.2), mat("#FFFFFF", { roughness: 0.15 })), M3(eye === 4 ? flat("es", star(0.19)) : flat("eh", heart(0.17)), mat(eye === 4 ? "#F9B21A" : "#EE3350", { emissive: eye === 4 ? "#B36A00" : "#8A0E22", emissiveIntensity: 0.4, roughness: 0.2 }), [0, 0, 0.19]));
        else {
          const to = eye === 2 ? 1.17 : 1, ir = new T.Group();
          ir.rotation.set(0.02, -s * 0.17, 0);
          add(ir, M3(long2, trong(kind === 5 ? "#120A22" : kind === 1 || kind === 8 ? "#7DA02B" : kind === 9 ? "#F59E1B" : kind === 10 ? "#E0A21E" : v("da") > 6 ? "#5B3FD0" : "#5A3319"), [0, 0, 0], [to, to, 1.004]), M3(sph(0.034), trang, [0.055, 0.075, 0.186], [1, 1, 0.4]), M3(sph(0.016), trang, [-0.05, -0.055, 0.197], [1, 1, 0.4]), ...(eye === 2 ? [M3(sph(0.022), trang, [-0.065, 0.045, 0.193], [1, 1, 0.4])] : []));
          add(g, M3(sph(0.203), kind === 5 ? mat("#1B1030", { roughness: 0.1 }) : mat("#FBF8F4", { roughness: 0.16 })), ir);
          // Mí trên, viền mi
          const mi = new T.Group();
          mi.rotation.x = eye === 7 ? 0.2 : eye === 3 ? -0.12 : eye === 2 ? -0.62 : -0.46;
          if (eye === 3) mi.rotation.z = s * 0.2;
          add(mi, M3(cau("mi", 0.216, 1.38), da2), M3(tor(0.2125, 0.0135, Math.PI), dark, [0, 0.0415, 0], 1, [Math.PI / 2, 0, 0]));
          g.add(mi);
          if (kind !== 9) g.add(M3(cau("mid", 0.212, 1.2), da2, [0, 0, 0], 1, [Math.PI + 0.5, 0, 0]));
        }
        head.add(g);
        // Lông mày
        if (![5, 9, 2].includes(kind) && !(con && eye !== 3)) head.add(M3(G("may", () => { const g = new T.TorusGeometry(0.3, 0.034, 10, 22, 1.05), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), a = Math.atan2(y, x), k = Math.sin(Math.PI * Math.min(1, Math.max(0, a / 1.05))) ** 0.55 * 0.85 + 0.15, r = Math.hypot(x, y); p.setXYZ(i, Math.cos(a) * (0.3 + (r - 0.3) * k), Math.sin(a) * (0.3 + (r - 0.3) * k), p.getZ(i) * k); } g.rotateZ(Math.PI / 2 - 0.525); g.translate(0, -0.3, 0); g.computeVertexNormals(); return g; }), may, [s * (ex + 0.02), ey + 0.35, con ? 0.775 : 0.84], [1, 1, 0.8], [-0.22, s * 0.36, s * (eye === 3 ? 0.34 : eye === 7 ? -0.22 : 0.05)]));
        if (!con || kind === 13) head.add(M3(cau("ma", 0.3, 0.62), hong, [s * 0.44, -0.33, 0.62], 1, [Math.PI / 2 - 0.12, 0, -s * 0.5]));
      }
      const mo = v("mieng");
      const cung = (k, w, h, r) => G(k, () => new T.TubeGeometry(new T.CatmullRomCurve3([-1, -0.55, 0, 0.55, 1].map((x) => new T.Vector3(x * w, h * x * x, -0.09 * x * x * (w / 0.2)))), 26, r, 8));
      if (kind === 9 || kind === 12) { /* cú đã có mỏ, voi có vòi che miệng */ }
      else if (con && kind !== 13 && kind !== 5 && mo === 0) [-1, 1].forEach((s) => head.add(M3(tor(0.085, 0.016, Math.PI * 0.8), dark, [s * 0.085, my + 0.055, mz - 0.03], [1, 0.8, 0.8], [0, s * 0.35, Math.PI * 1.1])));
      else if (mo === 0) add(head, M3(cung("m0", 0.25, 0.15, 0.0185), mat("#7C2F33"), [0, my - 0.02, mz]), M3(cung("m1", 0.1, 0.03, 0.03), con ? da2 : chat(shade(skin, 0.86), "da"), [0, my - 0.085, mz - 0.02], [1, 0.7, 0.8]));
      else if (mo === 3) add(head, M3(sph(0.1), mat("#4F1218"), [0, my - 0.02, mz - 0.03], [0.8, 1.1, 0.42]), M3(tor(0.092, 0.024), mat("#C0525A"), [0, my - 0.02, mz - 0.002], [0.86, 1.14, 0.8]));
      else {
        const nua = G("mh", () => { const g = new T.SphereGeometry(0.2, 26, 16, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2); return g; });
        add(head, M3(nua, mat("#4F1218"), [0, my + 0.06, mz - 0.05], [1.14, 1.05, 0.5]), M3(box(0.34, 0.06, 0.05, 0.02), mat("#FFFFFF", { roughness: 0.2 }), [0, my + 0.026, mz + 0.026]), M3(sph(0.1), mat("#E2616E", { roughness: 0.3 }), [0, my - (mo === 2 ? 0.14 : 0.09), mz + 0.02], [1.05, mo === 2 ? 1.3 : 0.6, 0.55]), M3(cung("m2", 0.225, 0.028, 0.017), mat("#9A3C42"), [0, my + 0.056, mz + 0.05]));
      }
    }
    /* --- Tóc --- */
    const hat = v("mu"), kt = tocOf(c);
    if (kt) {
      head.add(K(kt, chat(hc, "toc")));
      const st = v("toc"), R = chat(cl, "vai"); // dây buộc
      if (st === 3) head.add(M3(tor(0.17, 0.06), R, [0, 0.62, -1.06], 1, [0.25, 0, 0]));
      if (st === 4) [-1, 1].forEach((s) => head.add(M3(tor(0.115, 0.045), R, [s * 1.115, -1.16, 0.1], 1, [Math.PI / 2, 0, 0])));
      if (st === 15) head.add(M3(tor(0.17, 0.06), R, [0.78, 0.9, -0.42], 1, [0.3, 1.0, 0]));
    }
    /* --- Thân, tay, chân --- */
    const ao = v("ao"), dk = shade(cl, 0.7), long = [4, 8, 13, 21].includes(ao), W = "#FFFFFF";
    const mc = { 1: "#FFFFFF", 5: "#F7F6F2", 6: "#232A45", 7: "#C92330", 10: "#E9EDF4", 11: "#7E1A34", 12: "#D2211A", 13: "#6B3218", 15: "#1B254B", 16: "#7C2817", 20: "#FBFCFE", 21: "#26262E" }[ao] || cl;
    const main = ao === 17 ? sk : ao === 10 ? mat(mc, { roughness: 0.38 }) : chat(mc, ao === 19 || ao === 2 ? "len" : "vai"), A = chat(cl, "vai");
    body.add(K("ao", main));
    const arms = [], legs = [];
    const pants = { 3: dk, 5: "#F7F6F2", 6: "#232A45", 7: "#C92330", 9: cl, 10: "#E9EDF4", 11: "#EAD9B4", 13: "#23232B", 14: "#23232B", 15: "#1B254B", 16: "#51241A", 17: "#8C2F1E", 18: "#2B2F3C", 19: "#5A6172", 21: "#26262E", 22: "#2B2F3C" }[ao] || (long ? "#F7F6F2" : "#2E3B57");
    const shoe = { 7: "#23232B", 9: "#CC2431", 10: "#EE6A1C", 11: "#D9A62E", 6: "#2A1A14", 4: "#C9A77A", 8: "#23202B", 13: "#5B3A24", 16: "#5B3A24", 21: "#5B3A24" }[ao] || (ao === 18 || ao === 22 ? cl : "#EEF1F6");
    const P2 = ao === 10 ? mat(pants, { roughness: 0.38 }) : chat(pants, "vai"), S2 = [6, 7, 11].includes(ao) ? mat(shoe, { roughness: 0.22 }) : chat(shoe, "vai");
    body.add(K(QNGAN.includes(ao) ? "quanngan" : "quan", P2));
    if (QNGAN.includes(ao)) body.add(K("chan", sk));
    const tay = ao === 18 ? chat("#F1F3F7", "vai") : ao === 13 ? main : main;
    for (const s of [-1, 1]) {
      const a = new T.Group();
      a.position.set(s * 0.485, 0.29, 0);
      if (NGAN.includes(ao)) a.add(K("tayngan", tay), K("canhtay", sk));
      else a.add(K("taydai", tay));
      a.add(K("ban", ao === 7 ? mat("#23232B", { roughness: 0.4 }) : ao === 10 ? mat("#EE6A1C", { roughness: 0.4 }) : sk, [0, -0.83, 0], [s < 0 ? -1.12 : 1.12, 1.12, 1.12], [0, -s * 0.55, 0]));
      if (ao === 7) a.add(M3(tor(0.125, 0.065), chat(W, "long"), [0, -0.7, 0], 1, [Math.PI / 2, 0, 0]));
      if (ao === 18) a.add(M3(cyl(0.128, 0.132, 0.1), chat(cl, "len"), [0, -0.69, 0]));
      if (long) a.add(M3(cyl(0.135, 0.2, 0.34), main, [0, -0.55, 0]));
      a.rotation.z = s * 0.2;
      body.add(a);
      arms.push(a);
      const l = new T.Group();
      l.position.set(s * 0.25, -1.423, 0.02);
      l.rotation.y = s * 0.16;
      add(l, K("giay", S2), K("de", mat(ao === 6 || ao === 7 ? "#17120F" : "#FFFFFF", { roughness: 0.6 })));
      body.add(l);
      legs.push(l);
    }
    // Chi tiết trên áo gắn vào nhóm riêng, ép cho vừa thân áo mới
    const tr = new T.Group();
    tr.scale.set(0.9, 1, 0.86);
    body.add(tr);
    const front = (g, m, p, s, r) => tr.add(M3(g, m, p, s, r));
    if (ao === 0) front(flat("ts", star(0.17)), W, [0, 0.06, 0.47], 1, [-0.12, 0, 0]);
    if (ao === 1) { [-1, 1].forEach((s) => front(flat("co" + s, [[0, 0], [s * 0.24, 0.1], [s * 0.2, -0.12]]), cl, [0, 0.36, 0.34], 1, [-0.45, 0, 0])); front(flat("kh", [[0, 0.1], [0.1, -0.1], [0.05, -0.36], [-0.05, -0.36], [-0.1, -0.1]]), cl, [0, 0.26, 0.45], 1, [-0.2, 0, 0]); front(tor(0.5, 0.05), "#33415C", [0, -0.36, 0], [1.12, 0.95, 1], [Math.PI / 2, 0, 0]); }
    if (ao === 2) { front(tor(0.36, 0.13), A, [0, 0.46, -0.06], [1.1, 0.9, 1], [Math.PI / 2 + 0.25, 0, 0]); front(box(0.56, 0.26, 0.12, 0.06), dk, [0, -0.18, 0.44]); [-1, 1].forEach((s) => front(cyl(0.02, 0.02, 0.24), W, [s * 0.12, 0.2, 0.44], 1, [-0.2, 0, 0])); }
    if (ao === 3) { [-1, 1].forEach((s) => front(box(0.09, 0.66, 0.06, 0.03), W, [s * 0.4, 0, 0.28], 1, [0, s * 0.7, 0])); front(flat("s1", [[-0.03, -0.17], [0.06, -0.17], [0.06, 0.17], [-0.02, 0.17], [-0.11, 0.08], [-0.03, 0.08]]), W, [0, 0.02, 0.48], 1.1); }
    if (long) { const d2 = chat(mc, "vai", { side: T.DoubleSide }), L0 = ao === 21 ? 0.62 : ao === 13 ? 1.02 : 1.1;
      // Hai tà trước, sau; xẻ hai bên hông. Áo bà ba thì tà ngắn
      const ta = (k, a, w) => G(`ta${k}${ao}`, () => new T.LatheGeometry([[0.5, 0.3], [0.545, 0.1], [0.56, -0.15], [0.6, -L0 * 0.55], [0.655, -L0]].map(([x, y]) => new T.Vector2(x, y)), 26, a, w));
      front(ta("t", -1.36, 2.72), d2, [0, -0.32, 0], [1.02, 1, 0.9]); front(ta("s", Math.PI - 1.36, 2.72), d2, [0, -0.32, 0], [1, 1, 0.9]);
      if (ao !== 21) front(cyl(0.255, 0.275, 0.17), main, [0, 0.58, -0.01], [1, 1, 0.95]); const go = mat("#E9BE4A", { metalness: 0.7, roughness: 0.3 }); if (ao === 21) { const kr = chat("#23232B", "vai"); front(tor(0.27, 0.075), kr, [0, 0.55, 0], [1.1, 0.95, 1], [Math.PI / 2, 0, 0]); for (let i = 0; i < 16; i++) { const a = (i / 16) * 6.283; front(sph(0.03), "#F4F6FA", [Math.sin(a) * 0.36, 0.56 + (i % 2) * 0.05, Math.cos(a) * 0.31]); } [-1, 1].forEach((s) => front(box(0.16, 0.62, 0.05, 0.02), kr, [s * 0.17, 0.22, 0.43], 1, [-0.1, 0, s * 0.06])); [0.2, 0.02, -0.16].forEach((y) => front(sph(0.026), "#D9DCE4", [0, y, 0.475])); } else if (ao === 8) { front(tor(0.12, 0.03), go, [0, 0.04, 0.47]); [[-0.22, -0.2], [0.22, -0.2], [0, -0.44]].forEach(([x, y]) => front(tor(0.08, 0.022), go, [x, y, 0.49])); } else if (ao === 13) { front(flat("yem", [[0, 0.32], [0.24, 0.02], [0.2, -0.3], [-0.2, -0.3], [-0.24, 0.02]]), "#E6483D", [0, 0.1, 0.44], 1, [-0.12, 0, 0]); front(tor(0.56, 0.07), "#2BA36B", [0, -0.24, 0], [1.06, 0.88, 1], [Math.PI / 2, 0, 0]); [["#2BA36B", -0.1], ["#F472A8", 0.1]].forEach(([k, x]) => front(box(0.13, 0.56, 0.05, 0.02), k, [x, -0.52, 0.56], 1, [-0.12, 0, x])); } else [0.3, 0.12, -0.06].forEach((y, i) => front(sph(0.04), go, [0.08 + i * 0.09, y, 0.42 + i * 0.03])); }
    if (ao === 5) { front(tor(0.54, 0.075), cl, [0, -0.2, 0], [1.08, 0.88, 1], [Math.PI / 2, 0, 0]); front(cap(0.06, 0.24), cl, [0.1, -0.38, 0.5], 1, [0, 0, 0.3]); front(cap(0.06, 0.24), cl, [-0.08, -0.38, 0.5], 1, [0, 0, -0.3]); [-1, 1].forEach((s) => front(box(0.07, 0.62, 0.05, 0.02), "#D9DEE8", [s * 0.13, 0.17, 0.44], 1, [-0.2, 0, s * 0.42])); }
    if (ao === 6) { front(flat("sm", [[0, -0.3], [0.17, 0.28], [-0.17, 0.28]]), W, [0, 0.14, 0.44], 1, [-0.2, 0, 0]); front(flat("tie", [[0, 0.1], [0.07, -0.04], [0, -0.3], [-0.07, -0.04]]), cl, [0, 0.24, 0.49], 1, [-0.2, 0, 0]); [-0.2, -0.36].forEach((y) => front(sph(0.035), "#F6D365", [0.09, y, 0.5])); }
    if (ao === 7) { front(tor(0.55, 0.08), "#23232B", [0, -0.24, 0], [1.08, 0.9, 1], [Math.PI / 2, 0, 0]); front(box(0.2, 0.17, 0.07, 0.03), "#F6C945", [0, -0.24, 0.52]); front(tor(0.34, 0.12), W, [0, 0.47, 0], [1.05, 0.9, 1], [Math.PI / 2, 0, 0]); [0.24, 0.02].forEach((y) => front(sph(0.06), W, [0, y, 0.47])); }
    if (ao === 9) { front(flat("sd", [[0, -0.24], [0.24, 0.05], [0.15, 0.2], [-0.15, 0.2], [-0.24, 0.05]]), "#FACC15", [0, 0.1, 0.46], 1, [-0.12, 0, 0]); front(flat("sd2", star(0.13)), "#DE2F3B", [0, 0.1, 0.53], 1, [-0.12, 0, 0]); front(tor(0.55, 0.06), "#FACC15", [0, -0.3, 0], [1.05, 0.88, 1], [Math.PI / 2, 0, 0]); }
    if (ao === 10) { front(box(0.5, 0.34, 0.14, 0.05), "#B8C4D6", [0, 0.02, 0.45]); [["#DE2F3B", -0.14], ["#22C55E", 0], ["#2F6BE8", 0.14]].forEach(([k, x]) => front(sph(0.05), k, [x, 0.07, 0.54])); front(tor(0.36, 0.1), "#F37021", [0, 0.48, 0], 1, [Math.PI / 2, 0, 0]); }
    if (ao === 11) { front(tor(0.36, 0.13), W, [0, 0.46, 0], [1.1, 0.95, 1], [Math.PI / 2, 0, 0]); [0.2, 0, -0.2].forEach((y) => front(sph(0.05), "#F6C945", [0, y, 0.49])); [-1, 1].forEach((s) => front(cyl(0.13, 0.16, 0.08), "#F6C945", [s * 0.5, 0.36, 0], 1, [0, 0, -s * 0.5])); front(tor(0.56, 0.06), "#F6C945", [0, -0.34, 0], [1.05, 0.88, 1], [Math.PI / 2, 0, 0]); }
    if (ao === 18) { front(box(0.05, 0.98, 0.05, 0.02), W, [0, 0.0, 0.47], 1, [-0.05, 0, 0]); [0.26, 0.06, -0.14, -0.34].forEach((y) => front(sph(0.032), mat("#E9EDF4", kl), [0.05, y, 0.49])); front(flat("chuA", [[-0.12, -0.16], [-0.05, -0.16], [-0.03, -0.08], [0.03, -0.08], [0.05, -0.16], [0.12, -0.16], [0.035, 0.16], [-0.035, 0.16]], 0.04), "#F4F6FA", [0.27, 0.12, 0.42], 1, [-0.12, 0.45, 0]); front(tor(0.5, 0.055), chat(dk, "len"), [0, -0.47, 0], [1.1, 0.88, 1], [Math.PI / 2, 0, 0]); front(tor(0.29, 0.06), chat(dk, "len"), [0, 0.54, 0], [1.05, 0.95, 1], [Math.PI / 2, 0, 0]); }
    if (ao === 19) { const l = chat(cl, "len"); front(cyl(0.27, 0.3, 0.2), l, [0, 0.6, 0], [1, 1, 0.95]); front(tor(0.275, 0.05), l, [0, 0.69, 0], [1, 0.95, 1], [Math.PI / 2, 0, 0]); front(tor(0.51, 0.05), l, [0, -0.47, 0], [1.08, 0.88, 1], [Math.PI / 2, 0, 0]); }
    if (ao === 20) { const d2 = chat("#FBFCFE", "vai", { side: T.DoubleSide }); front(G("blu", () => new T.LatheGeometry([[0.5, 0.2], [0.56, -0.1], [0.62, -0.62]].map(([x, y]) => new T.Vector2(x, y)), 34, 0.1, 6.08)), d2, [0, -0.3, 0], [1.02, 1, 0.9]); front(flat("blA", [[0, -0.32], [0.17, 0.3], [-0.17, 0.3]]), chat(cl, "vai"), [0, 0.2, 0.42], 1, [-0.2, 0, 0]); [-1, 1].forEach((s) => front(flat("blV" + s, [[0, -0.36], [s * 0.2, 0.3], [s * 0.3, 0.22], [s * 0.22, 0.02]]), "#E6EAF2", [0, 0.2, 0.455], 1, [-0.2, 0, 0])); front(box(0.17, 0.14, 0.04, 0.02), "#E6EAF2", [0.28, 0.02, 0.43], 1, [-0.05, 0.45, 0]); ["#2660D9", "#CC2431"].forEach((k, i) => front(cyl(0.014, 0.014, 0.18), k, [0.25 + i * 0.05, 0.08, 0.455])); }
    if (ao === 22) { front(box(0.035, 1.0, 0.04, 0.015), mat("#C9D1DE", kl), [0, 0.02, 0.475], 1, [-0.05, 0, 0]); [-1, 1].forEach((s) => front(box(0.2, 0.05, 0.05, 0.02), dk, [s * 0.27, -0.2, 0.43], 1, [0, s * 0.5, s * 0.3])); front(tor(0.3, 0.09), A, [0, 0.55, -0.02], [1.12, 1, 1], [Math.PI / 2 + 0.18, 0, 0]); [-1, 1].forEach((s) => front(cyl(0.013, 0.013, 0.24), W, [s * 0.09, 0.36, 0.42], 1, [-0.2, 0, 0])); front(G("dai", () => new T.LatheGeometry([[0.575, 0.05], [0.578, -0.05]].map(([x, y]) => new T.Vector2(x, y)), 34)), "#F1F3F7", [0, 0.12, 0], [0.98, 1, 0.86]); }
    const vang = "#FFCD00";
    if (ao === 12) front(flat("co", star(0.27)), mat(vang, { emissive: vang, emissiveIntensity: 0.25 }), [0, 0.05, 0.47], 1, [-0.12, 0, 0]);
    if (ao === 14) { front(box(0.05, 0.85, 0.05, 0.02), dk, [0, -0.02, 0.48], 1, [-0.05, 0, 0]); [0.26, 0.08, -0.1, -0.28].forEach((y) => front(sph(0.035), W, [0.05, y, 0.5])); [-1, 1].forEach((s) => front(box(0.22, 0.17, 0.05, 0.03), dk, [s * 0.27, -0.24, 0.42], 1, [0, s * 0.5, 0])); front(tor(0.36, 0.09), "#F4F6FA", [0, 0.46, 0], [1.05, 0.9, 1], [Math.PI / 2, 0, 0]); [0, 1, 2, 3].forEach((i) => front(tor(0.36, 0.03), "#23232B", [0, 0.42 + i * 0.05, 0], [1.2, 1.02, 1], [Math.PI / 2, 0, 0])); }
    if (ao === 15) { [["#DE2F3B", 0.24], ["#FACC15", 0.13], ["#22A35B", 0.02]].forEach(([k, y]) => front(tor(0.5, 0.045), k, [0, y, 0], [1.05 - y * 0.25, 0.86 - y * 0.2, 1], [Math.PI / 2, 0, 0])); for (let i = 0; i < 9; i++) front(box(0.09, 0.09, 0.04, 0.01), ["#DE2F3B", "#FACC15", "#38BDF8"][i % 3], [Math.sin((i - 4) * 0.28) * 0.6, -0.24, Math.cos((i - 4) * 0.28) * 0.5], 1, [0, (i - 4) * 0.28, Math.PI / 4]); front(tor(0.33, 0.045), mat("#DDE3EC", { metalness: 0.7, roughness: 0.25 }), [0, 0.4, 0.08], [1.05, 1, 1], [1.25, 0, 0]); [-0.12, 0, 0.12].forEach((x) => front(cone(0.045, 0.1), mat("#DDE3EC", { metalness: 0.7, roughness: 0.25 }), [x, 0.2, 0.47], 1, [Math.PI, 0, 0])); }
    if (ao === 16) { const br = mat("#D9A441", { metalness: 0.6, roughness: 0.32 }); for (let r = 0; r < 3; r++) for (let i = 0; i < 9; i++) { const a = (i - 4) * 0.36 + (r % 2) * 0.18; front(sph(0.13), br, [Math.sin(a) * (0.47 + r * 0.05), 0.22 - r * 0.19, Math.cos(a) * (0.38 + r * 0.05)], [1, 1, 0.35], [0, a, 0]); } front(cyl(0.2, 0.2, 0.08), br, [0, 0.12, 0.5], 1, [Math.PI / 2, 0, 0]); front(sph(0.1), "#DE2F3B", [0, 0.12, 0.55], [1, 1, 0.5]); [-1, 1].forEach((s) => front(sph(0.25), br, [s * 0.52, 0.34, 0], [1, 0.6, 1])); front(tor(0.56, 0.07), "#DE2F3B", [0, -0.28, 0], [1.05, 0.88, 1], [Math.PI / 2, 0, 0]); }
    if (ao === 17) { const la = ["#C8862F", "#E3B04B"]; for (let i = 0; i < 18; i++) { const a = (i / 18) * Math.PI * 2; front(cap(0.08, 0.4), la[i % 2], [Math.sin(a) * 0.6, -0.42, Math.cos(a) * 0.5], [1, 1, 0.5], [0, a, 0]); } front(tor(0.56, 0.07), "#8C2F1E", [0, -0.2, 0], [1.05, 0.88, 1], [Math.PI / 2, 0, 0]); for (let i = 0; i < 9; i++) { const a = (i - 4) * 0.3; front(sph(0.065), ["#DE2F3B", "#F6F1E1", "#1C8C82"][i % 3], [Math.sin(a) * 0.38, 0.36 - Math.cos(a) * 0.1, Math.cos(a) * 0.38]); } }
    /* --- Mũ --- */
    const hg = new T.Group();
    head.add(hg);
    const gold = mat("#F6C945", { metalness: 0.6, roughness: 0.25 });
    const dome = (m, y = 0.14, s = [1.1, 1.02, 1.08]) => hg.add(M3(G("dome", () => new T.SphereGeometry(1, 40, 20, 0, Math.PI * 2, 0, Math.PI / 2)), m, [0, y + 0.18, -0.03], s));
    if (hat === 1) { dome(A); add(hg, M3(cyl(0.62, 0.62, 0.07), dk, [0, 0.34, 0.86], [1.15, 1, 0.95], [0.12, 0, 0]), M3(sph(0.09), dk, [0, 1.34, -0.03])); }
    if (hat === 2) add(hg, ...[-1, 1].map((s) => M3(cone(0.27, 0.46), cl, [0.62 + s * 0.24, 0.86, 0.36], [1, 1, 0.55], [0, 0, s * Math.PI / 2 - 0.4])), M3(sph(0.12), dk, [0.62, 0.86, 0.4]));
    if (hat === 3) { dome(A, 0.16, [1.12, 1.08, 1.1]); add(hg, M3(tor(1.0, 0.16), W, [0, 0.36, -0.03], [1.08, 1.06, 1], [Math.PI / 2, 0, 0]), M3(sph(0.26), W, [0, 1.48, -0.03])); }
    if (hat === 4) add(hg, M3(cone(1.75, 1.05, 48), mat("#EBD39A", { roughness: 0.85 }), [0, 0.98, 0]), ...[0.45, 0.85, 1.25, 1.66].map((r) => M3(tor(r, 0.015), "#C9A75F", [0, 1.52 - r * 0.6, 0], 1, [Math.PI / 2, 0, 0])), ...[-1, 1].map((s) => M3(cyl(0.03, 0.03, 1.2), "#F472A8", [s * 0.88, -0.2, 0.3], 1, [0, 0, s * 0.55])));
    if (hat === 5) [0, 1, 2, 3].forEach((i) => hg.add(M3(tor(0.93 - i * 0.03, 0.13), i % 2 ? shade("#1E2A56", 1.25) : "#1E2A56", [0, 0.42 + i * 0.16, -0.05 - i * 0.03], [1.06, 1.02, 1.3], [Math.PI / 2 - 0.12, 0, 0])));
    if (hat === 6) [0, 1, 2, 3].forEach((i) => hg.add(M3(tor(0.98 + i * 0.17, 0.12), i % 2 ? "#F6C945" : "#D92B36", [0, 0.36, -0.12 - i * 0.03], [1, 1, 1.6], [-0.25, 0, 0])));
    if (hat === 7) { dome(mat("#D92B36"), 0.16, [1.1, 0.8, 1.06]); add(hg, M3(cone(0.72, 1.0), "#D92B36", [0.2, 1.2, -0.05], 1, [0, 0, -0.35]), M3(cone(0.36, 0.7), "#D92B36", [0.62, 1.5, -0.05], 1, [0, 0, -1.4]), M3(sph(0.2), W, [0.98, 1.42, -0.05]), M3(tor(1.0, 0.18), W, [0, 0.38, -0.03], [1.07, 1.05, 1.1], [Math.PI / 2, 0, 0])); }
    if (hat === 8) { dome(mat("#1F2740"), 0.12, [1.06, 0.62, 1.04]); add(hg, M3(box(2.1, 2.1, 0.12, 0.05), "#1F2740", [0, 0.98, -0.03], 1, [Math.PI / 2, 0, Math.PI / 4]), M3(sph(0.08), gold, [0, 1.07, 0]), M3(cyl(0.025, 0.025, 0.7), gold, [0.95, 0.7, 0.4]), M3(cone(0.1, 0.3), gold, [0.95, 0.28, 0.4])); }
    if (hat === 9) { hg.add(M3(tor(1.02, 0.07, Math.PI), "#8A4B2A", [0, 0.12, 0])); [-1, 1].forEach((s) => add(hg, M3(cap(0.075, 0.75), "#A0673A", [s * 0.62, 1.4, 0], 1, [0, 0, -s * 0.35]), M3(cap(0.06, 0.34), "#A0673A", [s * 0.96, 1.48, 0], 1, [0, 0, -s * 1.1]), M3(cap(0.05, 0.24), "#A0673A", [s * 0.6, 1.72, 0], 1, [0, 0, s * 0.45]), M3(sph(0.11), "#D92B36", [s * 0.48, 1.05, 0.1]))); }
    if (hat === 10) { hg.add(M3(cyl(0.72, 0.64, 0.34, 40), gold, [0, 1.0, -0.03])); for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2; add(hg, M3(cone(0.17, 0.42), gold, [Math.sin(a) * 0.64, 1.34, Math.cos(a) * 0.64 - 0.03]), M3(sph(0.075), i % 2 ? "#DE2F3B" : "#2F6BE8", [Math.sin(a) * 0.71, 1.02, Math.cos(a) * 0.71 - 0.03])); } hg.rotation.z = -0.1; }
    if (hat === 11) { hg.add(M3(G("bub", () => new T.SphereGeometry(1.42, 40, 30)), new T.MeshStandardMaterial({ color: "#BFE6FF", transparent: true, opacity: 0.2, roughness: 0.05, metalness: 0.1, depthWrite: false }), [0, 0.12, 0])); hg.add(M3(tor(0.92, 0.13), "#F4F6FA", [0, -0.94, 0], 1, [Math.PI / 2, 0, 0])); add(hg, M3(cyl(0.03, 0.03, 0.5), "#B8C4D6", [1.05, 1.25, 0], 1, [0, 0, -0.6]), M3(sph(0.1), "#F37021", [1.2, 1.46, 0])); hg.children.forEach((x, i) => !i && (x.castShadow = false)); }
    if (hat === 12) { const la = mat("#EBD39A", { roughness: 0.85 }); add(hg, M3(cyl(1.62, 1.62, 0.09, 48), la, [0, 0.98, 0]), M3(tor(1.6, 0.12), la, [0, 0.9, 0], 1, [Math.PI / 2, 0, 0]), M3(cyl(0.62, 0.8, 0.22, 40), "#D9B96E", [0, 0.84, 0]), ...[0.5, 0.9, 1.3].map((r) => M3(tor(r, 0.014), "#C9A75F", [0, 1.03, 0], 1, [Math.PI / 2, 0, 0])), ...[-1, 1].flatMap((s) => [M3(cap(0.045, 1.5), "#E5395B", [s * 1.12, 0.05, 0.25], 1, [0, 0, s * 0.18]), M3(cone(0.1, 0.42), "#E5395B", [s * 1.0, -0.88, 0.25])])); }
    if (hat === 13) { const x = mat("#5E7A45"); dome(x, 0.16, [1.1, 0.86, 1.1]); add(hg, M3(cyl(1.38, 1.46, 0.08, 48), x, [0, 0.36, 0.02], [0.98, 1, 1.05]), M3(tor(1.09, 0.05), "#4A6137", [0, 0.44, -0.02], 1, [Math.PI / 2, 0, 0]), M3(cyl(0.18, 0.18, 0.06), "#DA251D", [0, 0.72, 0.99], 1, [Math.PI / 2 - 0.35, 0, 0]), M3(flat("mc", star(0.14)), "#FFCD00", [0, 0.72, 1.04], 1, [-0.35, 0, 0])); }
    if (hat === 14) { hg.add(M3(tor(1.02, 0.1), "#8C2F1E", [0, 0.42, -0.02], [1.03, 1, 1.4], [Math.PI / 2 - 0.1, 0, 0])); for (let i = 0; i < 11; i++) { const a = (i - 5) * 0.23; add(hg, M3(cap(0.1, 0.95 - Math.abs(i - 5) * 0.08), ["#F6F1E1", "#C8862F", "#1C8C82"][i % 3], [Math.sin(a) * 1.15, 0.45 + Math.cos(a) * 0.95, -0.1], [1, 1, 0.35], [0, 0, -a])); } add(hg, M3(cyl(0.2, 0.2, 0.06), mat("#D9A441", { metalness: 0.6, roughness: 0.3 }), [0, 0.5, 1.02], 1, [Math.PI / 2 - 0.15, 0, 0]), M3(flat("ss", star(0.15, 8, 0.5)), "#FFE9A6", [0, 0.5, 1.07], 1, [-0.15, 0, 0])); }
    if (hat === 15) { const br = mat("#D9A441", { metalness: 0.6, roughness: 0.3 }); dome(br, 0.16, [1.1, 0.98, 1.08]); add(hg, M3(tor(1.06, 0.1), "#8C2F1E", [0, 0.4, -0.03], [1.03, 1.02, 1.2], [Math.PI / 2, 0, 0]), M3(cone(0.13, 0.5), br, [0, 1.52, -0.03]), M3(sph(0.24), "#DE2F3B", [0, 1.84, -0.06], [1, 1.35, 1]), M3(flat("tq", star(0.24, 5, 0.5)), "#FFE27A", [0, 0.72, 1.0], 1, [-0.35, 0, 0]), ...[-1, 1].map((s) => M3(box(0.16, 0.75, 0.5, 0.06), br, [s * 1.08, -0.05, -0.1]))); }
    if (hat === 16) { const d = mat("#E3262E"); dome(d, 0.1, [1.24, 1.12, 1.22]); add(hg, M3(tor(1.16, 0.17), "#FFFFFF", [0, 0.32, 0], [1.02, 1.02, 1], [Math.PI / 2 - 0.12, 0, 0]), M3(cone(0.16, 0.6), "#F6C945", [0, 1.55, 0.35], 1, [0.3, 0, 0]), ...[-1, 1].flatMap((s) => [M3(sph(0.27), "#FFFFFF", [s * 0.45, 0.82, 0.95]), M3(sph(0.13), "#221A24", [s * 0.45, 0.84, 1.18]), M3(tor(0.29, 0.06), "#F6C945", [s * 0.45, 0.82, 1.0]), M3(sph(0.3), "#F6C945", [s * 1.18, 0.95, 0], [0.45, 1, 0.8], [0, 0, -s * 0.5]), M3(sph(0.13), "#22A35B", [s * 0.92, 0.55, 0.85])]), M3(sph(0.2), "#F6C945", [0, 0.55, 1.22], [1.3, 0.8, 0.8])); }
    if (hat === 17) { dome(mat("#23202B"), 0.1, [1.1, 0.98, 1.08]); add(hg, ...[-1, 1].map((s) => M3(cap(0.2, 0.95), "#23202B", [s * 0.98, -0.2, 0.1], [0.6, 1, 1.1], [0, 0, s * 0.12])), M3(cone(0.26, 0.5, 4), "#23202B", [0, 0.72, 0.92], [1.3, 1, 0.35], [2.8, 0, 0])); }
    if (hat === 18) { const e = mat("#1B1F2B", { roughness: 0.3 }); add(hg, M3(tor(1.12, 0.065, Math.PI), e, [0, 0.02, -0.03]), ...[-1, 1].flatMap((s) => [M3(cyl(0.3, 0.3, 0.2), cl, [s * 1.12, -0.04, -0.02], 1, [0, 0, Math.PI / 2]), M3(cyl(0.27, 0.32, 0.14), e, [s * 1.0, -0.04, -0.02], 1, [0, 0, Math.PI / 2]), M3(tor(0.2, 0.025), mat("#FFFFFF", { emissive: cl, emissiveIntensity: 0.9 }), [s * 1.225, -0.04, -0.02], 1, [0, Math.PI / 2, 0])])); }
    if (hat === 19) { const x = chat(cl, "vai", { side: T.DoubleSide }); add(hg, M3(G("beo", () => new T.LatheGeometry([[0, 0.86], [0.62, 0.84], [0.86, 0.72], [1.06, 0.16], [1.1, 0.08], [1.52, -0.28], [1.54, -0.3]].map(([a, b]) => new T.Vector2(a, b)), 44)), x, [0, 0.42, -0.02], [1.02, 1, 1.04], [-0.05, 0, 0]), M3(tor(1.085, 0.02), dk, [0, 0.55, -0.02], [1.02, 1.04, 1], [Math.PI / 2, 0, 0])); }
    if (hat === 20) add(hg, M3(G("bdo", () => new T.LatheGeometry([[1.045, 0.11], [1.075, 0], [1.05, -0.11]].map(([a, b]) => new T.Vector2(a, b)), 44)), chat(cl, "len"), [0, 0.36, -0.05], [1.04, 1, 1.02], [-0.16, 0, 0]), M3(box(0.36, 0.05, 0.03, 0.01), W, [0, 0.53, 0.98], 1, [-0.3, 0, 0]));
    if (hat === 21) for (let i = 0; i < 15; i++) { const a = (i / 15) * 6.283, k = ["#F472A8", "#FFFFFF", "#FACC15", "#FB923C", "#C084FC"][i % 5], f = new T.Group(); f.position.set(Math.sin(a) * 1.02, 0.56 + Math.cos(a) * 0.06, Math.cos(a) * 0.98 - 0.04); f.rotation.set(0.2, a, 0); for (let j = 0; j < 5; j++) { const b = (j / 5) * 6.283; f.add(M3(sph(0.085), chat(k, "vai"), [Math.cos(b) * 0.095, Math.sin(b) * 0.095, 0.05], [1, 1, 0.5])); } add(f, M3(sph(0.055), "#F6B81C", [0, 0, 0.09]), M3(sph(0.11), chat("#2C9A5A", "vai"), [0.14, -0.1, -0.02], [1.2, 0.5, 0.35], [0, 0, i])); hg.add(f); }
    if (hat === 22) { const x = new T.MeshPhysicalMaterial({ color: cl, roughness: 0.25, clearcoat: 1, clearcoatRoughness: 0.08 }); dome(x, 0.02, [1.2, 1.16, 1.2]); add(hg, M3(G("bh", () => new T.SphereGeometry(1, 40, 14, Math.PI * 0.9, Math.PI * 1.2, Math.PI / 2, 0.42)), x, [0, 0.2, -0.05], [1.2, 1.1, 1.2], [-0.12, 0, 0]), M3(box(1.5, 0.08, 0.5, 0.04), dk, [0, 0.42, 1.12], 1, [0.18, 0, 0]), M3(tor(1.19, 0.035), "#17191F", [0, 0.18, -0.03], [1, 1, 1], [Math.PI / 2, 0, 0]), ...[-1, 1].map((s) => M3(cap(0.03, 1.0), "#17191F", [s * 0.86, -0.42, 0.18], 1, [0, 0, s * 0.42]))); }
    /* --- Kính --- */
    const kv = v("kinh");
    if (kv === 5) add(head, M3(box(1.5, 0.62, 0.5, 0.2), new T.MeshPhysicalMaterial({ color: "#F1F3F7", roughness: 0.25, clearcoat: 0.6 }), [0, ey, ez + 0.32]), M3(box(1.24, 0.4, 0.06, 0.16), new T.MeshPhysicalMaterial({ color: "#10131C", roughness: 0.08, clearcoat: 1 }), [0, ey, ez + 0.575]), ...[-1, 1].map((s) => M3(box(0.06, 0.2, 1.3, 0.02), "#2B2F3C", [s * 0.97, ey + 0.02, 0.25], 1, [0, -s * 0.12, 0])));
    else if (kv) {
      const lens = kv === 1 || kv === 6 ? new T.MeshStandardMaterial({ color: "#CFEFFF", transparent: true, opacity: 0.28, roughness: 0.05 }) : mat(kv === 2 ? "#14161D" : kv === 3 ? "#F472A8" : "#38BDF8", { roughness: 0.12, metalness: 0.3 });
      const rim = mat(kv === 1 ? "#2B2B33" : kv === 3 || kv === 6 ? "#E9BE4A" : kv === 4 ? "#F37021" : "#14161D");
      for (const s of [-1, 1]) {
        const g = new T.Group();
        g.position.set(s * ex, ey, ez + 0.24 * ek);
        g.scale.setScalar(Math.max(1, ek));
        g.rotation.y = s * 0.3;
        if (kv === 3) add(g, M3(flat("ks", star(0.36, 5, 0.52)), rim), M3(flat("ks2", star(0.27, 5, 0.52)), lens, [0, 0, 0.05]));
        else add(g, M3(tor(0.27, 0.04), rim, [0, 0, 0], kv === 2 ? [1.1, 0.85, 1] : 1), M3(cyl(0.26, 0.26, 0.03), lens, [0, 0, 0], kv === 2 ? [1.1, 1, 0.85] : 1, [Math.PI / 2, 0, 0]));
        head.add(g);
        head.add(M3(cyl(0.025, 0.025, 0.75), rim, [s * 0.87, 0.03, 0.5], 1, [Math.PI / 2, 0, s * 0.33]));
      }
      head.add(M3(cyl(0.03, 0.03, 0.2), rim, [0, ey + 0.03, ez + 0.27], 1, [0, 0, Math.PI / 2]));
    }
    /* --- Lưng, tay cầm --- */
    const lg = v("lung"), fx = [], bg = new T.Group();
    body.add(bg);
    bg.position.z = 0.12;
    const hand = () => { const g = new T.Group(); g.position.set(0, -0.96, 0.07); g.scale.setScalar(0.92); arms[1].add(g); arms[1].rotation.z = 0.95; g.rotation.z = -0.95; return g; };
    if (lg === 1) add(bg, M3(box(0.82, 0.86, 0.4, 0.14), dk, [0, 0.05, -0.6]), M3(box(0.56, 0.34, 0.14, 0.07), cl, [0, -0.12, -0.84]), ...[-1, 1].map((s) => M3(tor(0.3, 0.05, Math.PI), dk, [s * 0.27, 0.16, 0.08], [0.5, 1, 1.3], [0, Math.PI / 2, 0])));
    if (lg === 2) { const g = hand(); const s = M3(flat("od", star(0.46), 0.14), mat("#E11D2E", { emissive: "#FF5A1F", emissiveIntensity: 0.55 }), [0, 0.85, 0.05]); add(g, M3(cyl(0.03, 0.03, 1.1), "#8A4B2A", [0, 0.25, 0]), s, M3(tor(0.5, 0.03), "#F6C945", [0, 0.85, 0.05])); fx.push((t) => (s.rotation.y = Math.sin(t * 1.4) * 0.5)); }
    if (lg === 3) { const g = hand(); for (let i = 0; i < 9; i++) { const a = (i / 8 - 0.5) * 2.3; g.add(M3(box(0.15, 0.82, 0.03, 0.01), i % 2 ? "#FFF4E0" : "#DE2F3B", [Math.sin(a) * 0.48, Math.cos(a) * 0.48, 0.02 * i], 1, [0, 0, -a])); } }
    if (lg === 4 || ao === 9 || ao === 11) { const ca = M3(G("cape", () => { const g = new T.PlaneGeometry(1.5, 1.5, 12, 12), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i), k = (0.75 - y) / 1.5; p.setX(i, p.getX(i) * (0.55 + k * 0.6)); p.setZ(i, -k * 0.35 - Math.cos(p.getX(i) * 3) * 0.08 * k); } g.computeVertexNormals(); return g; }), mat(ao === 11 ? "#8E1F3A" : ao === 9 && lg !== 4 ? "#DE2F3B" : cl, { side: T.DoubleSide }), [0, -0.2, -0.5]); bg.add(ca); fx.push((t) => (ca.rotation.x = 0.08 + Math.sin(t * 2.2) * 0.07)); }
    if (lg === 5 || lg === 9) for (const s of [-1, 1]) { const g = new T.Group(); g.position.set(s * 0.3, 0.2, -0.48); g.scale.setScalar(1.45); if (lg === 5) [0, 1, 2, 3].forEach((i) => g.add(M3(cap(0.16, 0.75 - i * 0.12), "#FFFFFF", [s * (0.42 + i * 0.03), 0.3 - i * 0.26, -i * 0.03], [1, 1, 0.45], [0, 0, -s * (0.95 + i * 0.32)]))); else add(g, M3(flat("rw" + s, [[0, 0], [s * 0.5, 0.75], [s * 1.35, 0.85], [s * 1.12, 0.35], [s * 1.2, -0.12], [s * 0.78, 0.02], [s * 0.6, -0.4], [s * 0.32, -0.12]], 0.05), "#8E1F3A"), M3(cap(0.05, 0.8), "#F37021", [s * 0.25, 0.38, 0.03], 1, [0, 0, -s * 0.58]), M3(cap(0.045, 0.75), "#F37021", [s * 0.92, 0.8, 0.03], 1, [0, 0, -s * 1.45])); bg.add(g); fx.push((t) => (g.rotation.y = s * (0.25 + Math.sin(t * 3) * 0.28))); }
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
    if (lg === 17) { const g = new T.Group(); g.position.set(-0.05, 0.05, -0.62); g.rotation.set(0, 0, -0.85); g.scale.setScalar(1.22); const go1 = new T.MeshPhysicalMaterial({ color: "#C9772B", roughness: 0.3, clearcoat: 0.8 }); add(g, M3(cyl(0.44, 0.44, 0.2, 40), go1, [0, -0.36, 0], 1, [Math.PI / 2, 0, 0]), M3(cyl(0.33, 0.33, 0.2, 40), go1, [0, 0.14, 0], 1, [Math.PI / 2, 0, 0]), M3(cyl(0.13, 0.13, 0.21, 30), "#1E1510", [0, -0.05, 0], 1, [Math.PI / 2, 0, 0]), M3(box(0.13, 1.15, 0.09, 0.03), "#4A2A18", [0, 0.92, 0]), M3(box(0.2, 0.3, 0.09, 0.04), "#2E1A10", [0, 1.6, 0]), ...[-1, 1].flatMap((s) => [0, 1, 2].map((i) => M3(sph(0.03), mat("#E9EDF4", kl), [s * 0.13, 1.52 + i * 0.08, 0])))); bg.add(g); front(box(0.09, 1.25, 0.04, 0.02), "#4A2A18", [0, 0.05, 0.47], 1, [-0.05, 0, 0.72]); }
    if (lg === 18) for (const s of [-1, 1]) { const g = new T.Group(); g.position.set(s * 0.1, 0.2, -0.5); const w1 = mat(cl, { roughness: 0.35, emissive: cl, emissiveIntensity: 0.18, side: T.DoubleSide }), tron = (k, w, h, x, y, r) => M3(sph(1), k, [s * x, y, 0], [w, h, 0.035], [0, 0, s * r]); add(g, tron(w1, 0.62, 0.42, 0.68, 0.42, 0.5), tron(w1, 0.42, 0.34, 0.5, -0.32, -0.6), tron(mat("#1E1A20"), 0.655, 0.45, 0.69, 0.42, 0.5), tron(mat("#1E1A20"), 0.45, 0.365, 0.505, -0.325, -0.6), ...[[0.95, 0.62, 0.09], [0.78, 0.3, 0.07], [0.62, -0.42, 0.07]].map(([x, y, q]) => M3(sph(q), mat("#FFF3C4", { emissive: "#FFE08A", emissiveIntensity: 0.4 }), [s * x, y, 0.03], [1, 1, 0.3]))); g.children[2].position.z = g.children[3].position.z = -0.02; bg.add(g); fx.push((t) => (g.rotation.y = s * (0.3 + Math.sin(t * 5) * 0.42))); }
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
    const hu = v("hieu");
    if (hu) {
      const g = new T.Group(), P = [];
      root.add(g);
      const E = (c, k = 0.6) => mat(c, { emissive: c, emissiveIntensity: k });
      const mk = [null, () => M3(flat("sp", star(0.15, 4, 0.28), 0.03), E("#FDE68A", 0.9)), (i) => M3(sph(0.12 + (i % 3) * 0.05), new T.MeshStandardMaterial({ color: "#BFE9FF", transparent: true, opacity: 0.45, roughness: 0.05 })), () => M3(flat("hd", star(0.15, 5, 0.6), 0.03), "#F9A8C9"), () => M3(flat("sn", star(0.13, 6, 0.4), 0.03), E("#FFFFFF", 0.35)), (i) => M3(flat("ht", heart(0.16), 0.05), i % 2 ? "#F43F5E" : "#FB7185"), (i) => M3(cone(0.16, 0.42), E(i % 2 ? "#FF7A1A" : "#FFC02E", 0.9)), null, () => { const g = new T.Group(); for (let k = 0; k < 7; k++) { const a = (k / 7) * 6.283; g.add(M3(sph(0.09), k % 2 ? "#F9A8C9" : "#F472A8", [Math.cos(a) * 0.1, 0.05, Math.sin(a) * 0.1], [0.55, 1.4, 0.55], [Math.sin(a) * 0.6, 0, -Math.cos(a) * 0.6])); } g.add(M3(sph(0.05), "#FACC15", [0, 0.07, 0])); return g; }, () => { const g = new T.Group(); for (let k = 0; k < 5; k++) { const a = (k / 5) * 6.283; g.add(M3(sph(0.075), "#FBC02D", [Math.cos(a) * 0.09, Math.sin(a) * 0.09, 0], [1, 1, 0.4])); } g.add(M3(sph(0.04), "#E3762E", [0, 0, 0.04])); return g; }, () => { const g = new T.Group(); g.add(M3(cyl(0.17, 0.12, 0.34, 12), E("#FF9A3C", 0.8)), M3(sph(0.17), E("#FFB55C", 0.8), [0, 0.17, 0], [1, 0.35, 1])); return g; }][hu];
      if (hu === 7) ["#F43F5E", "#F59E0B", "#FACC15", "#22C55E", "#3B82F6", "#8B5CF6"].forEach((k, i) => g.add(M3(tor(2.3 - i * 0.13, 0.066, Math.PI), E(k, 0.35), [0, -0.7, -1.25])));
      else {
        for (let i = 0; i < 16; i++) { const m = mk(i); m.castShadow = false; g.add(m); P.push([m, i * 2.399, 1.5 + (i % 4) * 0.16, i / 16]); }
        fx.push((t) => P.forEach(([m, a, r, k], i) => {
          if (hu === 6) { const q = (t * 0.7 + k) % 1; m.position.set(Math.sin(a) * 1.35, -0.85 + q * 1.3, Math.cos(a) * 1.1 - 0.3); m.scale.setScalar(1.25 * (1 - q * 0.8)); return; }
          const dn = hu === 3 || hu === 4 || hu === 9, q = (t * (dn ? 0.16 : 0.12) + k) % 1;
          m.position.set(Math.sin(a + t * 0.25) * r, dn ? 3 - q * 4 : -0.9 + q * 3.7, Math.cos(a + t * 0.25) * r * 0.8 - 0.35);
          m.rotation.set(hu < 3 || hu === 8 || hu === 10 ? 0 : t + i, hu === 1 ? 0 : t * 0.8 + i, 0);
          if (hu === 1) m.scale.setScalar(0.5 + 0.6 * Math.abs(Math.sin(t * 2.4 + i)));
        }));
      }
    }
    root.userData = { head, body, arms, legs, fx, armZ: arms.map((a) => a.rotation.z) };
    return root;
  };

  /* ---------- Sân khấu ---------- */
  // Ánh sáng phòng chụp: ba tấm sáng mềm làm bóng phản chiếu, đèn chính có bóng đổ, đèn viền sau lưng
  function stage(w, h, ratio) {
    const r = new T.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true, powerPreference: "low-power" });
    r.setPixelRatio(ratio);
    r.setSize(w, h, false);
    r.shadowMap.enabled = true;
    r.shadowMap.type = T.PCFSoftShadowMap;
    r.toneMapping = T.NeutralToneMapping;
    r.toneMappingExposure = 1.06;
    const s = new T.Scene(), c = new T.PerspectiveCamera(26, w / h, 0.1, 50);
    const phong = new T.Scene(), tam = (mau, k, p, sx, sy) => { const m = new T.Mesh(new T.PlaneGeometry(sx, sy), new T.MeshBasicMaterial({ color: new T.Color(mau).multiplyScalar(k), side: T.DoubleSide })); m.position.set(...p); m.lookAt(0, 0, 0); phong.add(m); };
    phong.add(new T.Mesh(new T.SphereGeometry(12, 24, 16), new T.MeshBasicMaterial({ color: "#6F7C9C", side: T.DoubleSide })));
    tam("#FFF4E6", 9, [4.5, 5, 5], 5, 4); tam("#DCE8FF", 4.5, [-6, 2.5, 3], 4, 5); tam("#FFFFFF", 6, [0, 8, -1], 8, 5); tam("#9DB8FF", 6, [-4, 3, -7], 5, 5); tam("#FFD9B8", 2.2, [0, -6, 3], 9, 5);
    const pm = new T.PMREMGenerator(r);
    s.environment = pm.fromScene(phong, 0.03).texture;
    s.environmentIntensity = 0.62;
    pm.dispose();
    const k = new T.DirectionalLight("#FFF1DF", 2.1);
    k.position.set(3.2, 5.2, 5.2);
    k.castShadow = true;
    k.shadow.mapSize.set(1024, 1024);
    Object.assign(k.shadow.camera, { left: -2.6, right: 2.6, top: 3.2, bottom: -2.6 });
    k.shadow.radius = 6;
    k.shadow.bias = -0.0006;
    k.shadow.normalBias = 0.028;
    s.add(k);
    const f = new T.DirectionalLight("#8FB4FF", 1.9);
    f.position.set(-4, 3, -4);
    s.add(f);
    return { r, s, c };
  }
  const pose = (o, t, act) => {
    const d = o.userData, k = act && t - act.t0;
    d.fx.forEach((f) => f(t));
    d.body.position.y = Math.sin(t * 2) * 0.025;
    d.body.rotation.z = 0;
    d.head.rotation.set(Math.sin(t * 1.3) * 0.03, Math.sin(t * 0.7) * 0.12, Math.sin(t * 1.1) * 0.025);
    d.arms.forEach((a, i) => { a.rotation.z = d.armZ[i] + Math.sin(t * 2 + i) * 0.04; a.rotation.x = Math.sin(t * 1.6 + i * 3) * 0.05; });
    if (act && k < act.d) {
      const q = k / act.d;
      if (act.n === "nhay") { d.body.position.y = Math.abs(Math.sin(q * Math.PI * 3)) * 0.55 * (1 - q * 0.4); d.arms[0].rotation.z = -2.5; d.arms[1].rotation.z = 2.5; }
      if (act.n === "vay") d.arms[1].rotation.z = 2.5 + Math.sin(k * 11) * 0.35;
      if (act.n === "xoay") o.rotation.y = q * Math.PI * 2;
      if (act.n === "buon") { d.head.rotation.x = 0.35; d.body.rotation.z = Math.sin(k * 5) * 0.05; }
    } else o.rotation.y = 0;
  };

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
            const big = act === "lon", mat0 = act === "dau", k = big ? (shot2 = shot2 || stage(460, 460, 1)) : (shot = shot || stage(200, 200, 1));
            const o = NV.build(code);
            pose(o, 0.6);
            if (act && !mat0) o.userData.arms.forEach((a, i) => (a.rotation.z = i ? 2.05 : -2.05));
            k.s.add(o);
            const wide = NV.parse(code)[NV.ID.thu] ? 0.3 : 0;
            if (mat0) (k.c.position.set(0.5, 1.55, 5.6), k.c.lookAt(0, 1.4, 0));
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
      if (NV.weak) throw 0; // máy đã tỏ ra yếu: dùng ảnh tĩnh từ đầu
      st = stage(w, h, Math.min(2, window.devicePixelRatio || 1));
    } catch (e) {
      el.innerHTML = NV.html(code, Math.min(w, h));
      return { set: (c) => (el.innerHTML = NV.html(c, Math.min(w, h))), act() {}, stop() {} };
    }
    st.r.domElement.style.cssText = "width:100%;height:100%;display:block;touch-action:pan-y";
    el.innerHTML = "";
    el.append(st.r.domElement);
    const fl = new T.Mesh(new T.CircleGeometry(1.7, 48), new T.MeshBasicMaterial({ color: "#050914", transparent: true, opacity: 0.28 }));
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
    // Vẽ khoảng 30 hình/giây; máy yếu thì chuyển sang ảnh tĩnh để không làm chậm bài
    let lt = 0, slow = 0, nf = 0, code1 = code;
    const loop = (t) => {
      if (!alive) return;
      if (!cv.isConnected) return stop();
      requestAnimationFrame(loop);
      if (t - lt < 30 || document.hidden) return;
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
          el.innerHTML = `<div class="nv-st">${NV.html(code1, Math.min(el.clientWidth, el.clientHeight) || 180)}</div>`;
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
    return { stop, act: (n, d = 1.4) => (act = { n, d, t0: now() }), set: (c) => ((code1 = c), dull ? (el.innerHTML = `<div class="nv-st">${NV.html(c, Math.min(el.clientWidth, el.clientHeight) || 180)}</div>`) : set(c)) };
  };
  L360.NV = NV;
})();
