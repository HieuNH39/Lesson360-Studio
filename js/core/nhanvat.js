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
    ["loai", "Nhân vật", [["Bạn nhỏ", "0"], ["Mèo", "b"], ["Gấu trúc", "b"], ["Thỏ", "b"], ["Robot", "c"], ["Người ngoài hành tinh", "c"], ["Cáo", "c"], ["Chú Tễu", "b"]]],
    ["toc", "Kiểu tóc", [["Tóc ngắn", "0"], ["Mái bằng", "0"], ["Tóc bob", "0"], ["Đuôi ngựa", "0"], ["Hai bím", "0"], ["Không tóc", "0"], ["Tóc xoăn", "a"], ["Tóc dài", "a"], ["Tóc nhọn", "a"], ["Búi tó", "a"], ["Mohican", "b"], ["Hai búi", "b"]]],
    ["mautoc", "Màu tóc", [["Đen", "0"], ["Nâu", "0"], ["Hạt dẻ", "0"], ["Vàng", "a"], ["Đỏ", "a"], ["Hồng", "a"], ["Tím", "a"], ["Xanh biển", "a"], ["Xanh lá", "a"], ["Bạc", "b"]]],
    ["mat", "Mắt", [["Tròn", "0"], ["Cười", "a"], ["Long lanh", "a"], ["Ngầu", "a"], ["Ngôi sao", "b"], ["Trái tim", "b"]]],
    ["mieng", "Miệng", [["Mỉm cười", "0"], ["Cười to", "a"], ["Lè lưỡi", "a"], ["Ngạc nhiên", "a"]]],
    ["ao", "Trang phục", [["Áo phông", "0"], ["Đồng phục", "0"], ["Áo hoodie", "a"], ["Áo thể thao", "a"], ["Áo dài", "b"], ["Võ phục", "b"], ["Vest", "b"], ["Bộ ông già Noel", "c"], ["Áo tấc", "c"], ["Siêu nhân", "c"], ["Phi hành gia", "d"], ["Hoàng gia", "e"], ["Áo cờ đỏ sao vàng", "a"], ["Áo tứ thân", "b"], ["Áo bà ba", "b"], ["Áo thổ cẩm", "b"], ["Giáp tướng quân", "d"], ["Trang phục Văn Lang", "c"]]],
    ["mauao", "Màu áo", free(["Cam", "Xanh dương", "Xanh lá", "Đỏ", "Vàng", "Hồng", "Tím", "Trắng", "Đen", "Ngọc"])],
    ["mu", "Mũ", [["Không", "0"], ["Mũ lưỡi trai", "a"], ["Nơ", "a"], ["Mũ len", "a"], ["Nón lá", "a"], ["Khăn đóng", "b"], ["Mấn", "b"], ["Mũ Noel", "b"], ["Mũ tốt nghiệp", "b"], ["Sừng tuần lộc", "b"], ["Vương miện", "d"], ["Mũ phi hành gia", "d"], ["Nón quai thao", "b"], ["Mũ cối", "a"], ["Mũ lông chim Lạc", "c"], ["Mũ trụ tướng quân", "d"], ["Đầu lân", "e"], ["Khăn mỏ quạ", "a"]]],
    ["kinh", "Kính", [["Không", "0"], ["Kính tròn", "a"], ["Kính râm", "a"], ["Kính ngôi sao", "b"], ["Kính bơi", "a"]]],
    ["lung", "Sau lưng, tay cầm", [["Không", "0"], ["Ba lô", "a"], ["Lồng đèn ông sao", "b"], ["Quạt giấy", "a"], ["Áo choàng", "b"], ["Cánh thiên thần", "c"], ["Ba lô phản lực", "d"], ["Bút chì khổng lồ", "a"], ["Trống đồng", "c"], ["Cánh rồng", "e"], ["Cờ Tổ quốc", "a"], ["Sáo trúc", "a"], ["Đàn bầu", "c"], ["Quang gánh", "b"], ["Gươm thần", "d"], ["Nỏ thần", "d"], ["Tò he", "a"]]],
    ["thu", "Thú cưng", [["Không", "0"], ["Gà con", "b"], ["Mèo con", "b"], ["Trâu con", "c"], ["Cú thông thái", "c"], ["Robot mini", "c"], ["Rồng con", "e"], ["Rùa vàng", "d"], ["Chim Lạc", "d"], ["Lân con", "e"], ["Cá chép", "b"]]],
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
  const SKIN = ["#FFE3CF", "#FFD2C0", "#F9CFA0", "#EDB47C", "#D59660", "#A96B42", "#74452B", "#9FE07E", "#86CBFA", "#C5A4F6"];
  const HAIR = ["#23202B", "#5A3825", "#8A4B2A", "#F0C04A", "#D8432F", "#F781B3", "#8D5CF0", "#3B82F6", "#36B56A", "#DDE3EC"];
  const CLO = ["#F37021", "#2F6BE8", "#1FA35B", "#DE2F3B", "#F7C325", "#F472A8", "#8552E8", "#F4F6FA", "#2A2F3D", "#14B3A8"];
  let T = null, loading = null;
  NV.ready = () => loading || (loading = (window.THREE && window.THREE.Scene ? Promise.resolve() : u.loadScript("js/vendor/three.l360.min.js")).then(() => ((T = window.THREE), true)));
  const mats = {};
  const mat = (c, o = {}) => {
    const k = c + JSON.stringify(o);
    return mats[k] || (mats[k] = new T.MeshStandardMaterial(Object.assign({ color: c, roughness: 0.62, metalness: 0.02 }, o)));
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
  const G = (k, f) => geo[k] || (geo[k] = f());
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

  // Đầu ở (0,1.55), bán kính 1; thân quanh gốc toạ độ; chân ở y≈-0.95
  NV.build = (code) => {
    const c = NV.parse(code), v = (k) => c[NV.ID[k]];
    const root = new T.Group(), body = new T.Group(), head = new T.Group();
    head.position.y = 1.42;
    root.add(body);
    body.add(head);
    const kind = v("loai"), fur = [null, "#F6A94A", "#FBFBFD", "#F3E6EA", "#C9D6E6", "#8EE07A", "#F0762E", "#F2A27C"][kind];
    const skin = fur || SKIN[v("da")], cl = CLO[v("mauao")], hc = HAIR[v("mautoc")];
    const metal = { metalness: 0.55, roughness: 0.3 };
    const sk = kind === 4 ? mat(skin, metal) : mat(skin);
    /* --- Đầu --- */
    const HS = [1.02, 0.95, 0.94];
    if (kind === 4) head.add(M3(box(1.86, 1.55, 1.5, 0.32), sk));
    else head.add(M3(sph(), sk, [0, 0, 0], HS));
    if (kind === 1) for (const s of [-1, 1]) add(head, M3(cone(0.36, 0.62, 4), sk, [s * 0.62, 0.92, 0], [1, 1, 0.6], [0, Math.PI / 4, -s * 0.32]), M3(cone(0.22, 0.42, 4), "#FFC4CF", [s * 0.6, 0.9, 0.13], [1, 1, 0.45], [0, Math.PI / 4, -s * 0.32]), ...[-0.1, 0.08].map((y) => M3(cyl(0.012, 0.012, 0.42), "#8A5A20", [s * 0.92, -0.24 + y, 0.5], 1, [0, s * 0.6, Math.PI / 2 + s * y * 2])));
    if (kind === 2) for (const s of [-1, 1]) add(head, M3(sph(0.34), "#2B2B33", [s * 0.72, 0.74, -0.05]), M3(sph(0.33), "#2B2B33", [s * 0.4, 0.06, 0.72], [0.95, 1.15, 0.5], [0, s * 0.42, s * 0.4]));
    if (kind === 3) for (const s of [-1, 1]) add(head, M3(cap(0.2, 0.75), sk, [s * 0.38, 1.3, -0.05], [1, 1, 0.6], [0, 0, -s * 0.14]), M3(cap(0.11, 0.6), "#FFB6C8", [s * 0.38, 1.3, 0.05], [1, 1, 0.6], [0, 0, -s * 0.14]));
    if (kind === 4) add(head, M3(cyl(0.04, 0.04, 0.4), "#7E8EA5", [0, 0.95, 0]), M3(sph(0.13), mat("#FF5A5F", { emissive: "#FF2A3A", emissiveIntensity: 0.7 }), [0, 1.2, 0]), M3(box(1.5, 0.95, 0.2, 0.2), "#14213A", [0, -0.02, 0.72]), ...[-1, 1].map((s) => M3(cyl(0.22, 0.22, 0.2), "#7E8EA5", [s * 1.0, 0, 0], 1, [0, 0, Math.PI / 2])));
    if (kind === 5) for (const s of [-1, 1]) add(head, M3(cyl(0.035, 0.035, 0.6), sk, [s * 0.42, 1.08, 0], 1, [0, 0, -s * 0.35]), M3(sph(0.14), "#FACC15", [s * 0.54, 1.4, 0]));
    if (kind === 6) for (const s of [-1, 1]) add(head, M3(cone(0.38, 0.75, 4), sk, [s * 0.62, 0.95, 0], [1, 1, 0.5], [0, Math.PI / 4, -s * 0.3]), M3(cone(0.2, 0.4, 4), "#3A2A26", [s * 0.72, 1.2, 0.02], [1, 1, 0.55], [0, Math.PI / 4, -s * 0.3]), M3(sph(0.45), "#FFF4E8", [s * 0.42, -0.34, 0.58], [1, 0.75, 0.7]));
    if (kind === 0) for (const s of [-1, 1]) head.add(M3(sph(0.2), sk, [s * 1.0, -0.08, 0], [0.55, 1, 0.8]));
    if (kind === 7) { add(head, ...[-1, 1].map((s) => M3(sph(0.2), sk, [s * 1.0, -0.08, 0], [0.55, 1, 0.8])), M3(cap(0.13, 0.3), "#23202B", [0, 1.12, 0], 1), M3(tor(0.13, 0.05), "#DE2F3B", [0, 1.0, 0], 1, [Math.PI / 2, 0, 0]), ...[-1, 1].map((s) => add(new T.Group(), M3(sph(0.24), "#23202B", [s * 0.72, 0.62, 0.15], [1, 0.8, 1])))); }
    /* --- Mặt --- */
    const dark = kind === 4 ? mat("#5EEAD4", { emissive: "#22D3EE", emissiveIntensity: 0.9 }) : mat("#221A24", { roughness: 0.25 });
    const fz = kind === 4 ? 0.95 : 0.86, eye = v("mat"), ex = kind === 5 ? 0.42 : 0.36, ey = -0.02;
    for (const s of [-1, 1]) {
      const g = new T.Group();
      g.position.set(s * ex, ey, fz);
      g.rotation.y = kind === 4 ? 0 : s * 0.36;
      if (eye === 1) g.add(M3(tor(0.13, 0.036, Math.PI), dark, [0, -0.05, 0]));
      else if (eye === 4) g.add(M3(flat("es", star(0.21)), mat("#FBBF24", { emissive: "#F59E0B", emissiveIntensity: 0.4 }), [0, 0, 0.02]));
      else if (eye === 5) g.add(M3(flat("eh", heart(0.19)), mat("#F43F5E", { emissive: "#F43F5E", emissiveIntensity: 0.3 }), [0, 0, 0.02]));
      else {
        const k = eye === 2 ? 1.28 : kind === 5 ? 1.5 : 1;
        g.add(M3(sph(0.145), dark, [0, 0, 0], [k * 0.9, k * 1.2, 0.4]));
        if (kind !== 4) add(g, M3(sph(0.05), mat("#FFFFFF", { emissive: "#FFFFFF", emissiveIntensity: 0.5 }), [0.045, 0.08 * k, 0.05], k), ...(eye === 2 ? [M3(sph(0.03), mat("#FFFFFF", { emissive: "#FFFFFF", emissiveIntensity: 0.5 }), [-0.05, -0.07, 0.06])] : []));
        if (eye === 3) g.add(M3(box(0.36, 0.07, 0.06, 0.02), kind ? "#3A2A26" : hc, [0, 0.23, 0.03], 1, [0, 0, s * 0.3]));
      }
      head.add(g);
      if (kind !== 4) head.add(M3(sph(0.13), mat(kind === 5 ? "#5FC24C" : "#FF9A9A", { transparent: true, opacity: 0.55 }), [s * 0.62, -0.3, 0.68], [1, 0.62, 0.35], [0, s * 0.7, 0]));
    }
    const mo = v("mieng"), my = -0.36, mz = kind === 4 ? 0.95 : 0.88;
    if (kind === 1 || kind === 6 || kind === 2 || kind === 3) head.add(M3(sph(0.075), kind === 3 ? "#F58CA5" : "#3A2A26", [0, -0.2, 0.95], [1.2, 0.8, 0.7]));
    if (mo === 0) head.add(M3(tor(0.15, 0.03, Math.PI), dark, [0, my + 0.03, mz], 1, [0, 0, Math.PI]));
    else if (mo === 3) head.add(M3(sph(0.11), "#8C2F3C", [0, my - 0.04, mz], [0.85, 1.1, 0.4]));
    else {
      head.add(M3(G("mh", () => { const g = new T.SphereGeometry(0.19, 26, 16, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2); return g; }), "#8C2F3C", [0, my + 0.05, mz - 0.02], [1.1, 1.1, 0.5]));
      head.add(M3(sph(0.09), "#FF7B8F", [0, my - (mo === 2 ? 0.14 : 0.08), mz + 0.03], [1, mo === 2 ? 1.25 : 0.6, 0.6]));
    }
    /* --- Tóc --- */
    const hat = v("mu"), st = kind ? 5 : v("toc"), H = mat(hc, { roughness: 0.5 });
    const under = hat > 0 && ![2, 9, 10, 6, 14].includes(hat); // mũ trùm: bỏ phần tóc cao trên đỉnh
    const capG = (th) => G("hc" + th, () => new T.SphereGeometry(1.06, 40, 24, 0, Math.PI * 2, 0, th));
    if (st !== 5) {
      const h = new T.Group();
      head.add(h);
      if (st !== 10) h.add(M3(capG(Math.PI * 0.5), H, [0, 0.03, -0.05], [1.03, 1, 1], [-0.42, 0, 0]));
      const back = (y, s) => h.add(M3(sph(), H, [0, y, -0.2], s));
      if (st === 0) { back(0.05, [1.05, 0.92, 0.9]); [-0.5, -0.17, 0.17, 0.5].forEach((x, i) => h.add(M3(cone(0.24, 0.5), H, [x, 0.62 - Math.abs(x) * 0.25, 0.72 - Math.abs(x) * 0.2], [1, 1, 0.6], [2.6, 0, x * 0.7 + (i % 2 ? 0.1 : -0.1)]))); }
      if (st === 1) { back(0.02, [1.06, 0.95, 0.9]); [-0.66, -0.34, 0, 0.34, 0.66].forEach((x) => h.add(M3(cap(0.19, 0.22), H, [x, 0.42, 0.86 - x * x * 0.55], [1, 1, 0.55], [-0.35, x * 0.7, 0]))); }
      if (st === 2) { h.add(M3(sph(), H, [0, -0.18, -0.24], [1.2, 1.02, 0.88])); [-1, 1].forEach((s) => h.add(M3(cap(0.24, 0.62), H, [s * 0.98, -0.25, 0.22], [0.8, 1, 0.9]))); h.add(M3(sph(0.5), H, [0.28, 0.6, 0.55], [1.25, 0.55, 0.62], [0, 0.3, -0.35])); }
      if (st === 3) { back(0.05, [1.04, 0.92, 0.9]); h.add(M3(sph(0.48), H, [-0.32, 0.6, 0.55], [1.2, 0.5, 0.6], [0, -0.3, 0.35])); add(h, M3(sph(0.2), cl, [0, 0.55, -1.02]), M3(cap(0.3, 0.75), H, [0, 0.05, -1.35], [1, 1, 0.9], [0.45, 0, 0])); }
      if (st === 4) { back(0.05, [1.04, 0.92, 0.9]); [-0.42, 0.42].forEach((x) => h.add(M3(sph(0.46), H, [x, 0.6, 0.52], [1.05, 0.5, 0.62], [0, x, -x * 0.9]))); [-1, 1].forEach((s) => add(h, M3(sph(0.14), cl, [s * 1.05, -0.3, -0.1]), ...[0, 1, 2].map((i) => M3(sph(0.23 - i * 0.03), H, [s * (1.14 + i * 0.05), -0.52 - i * 0.28, 0]))))}
      if (st === 6) { for (let i = 0; i < 34; i++) { const a = i * 2.4, y = 1 - (i / 33) * 1.15, r = Math.sqrt(Math.max(0, 1 - y * y)); const z = Math.sin(a) * r; if (z > 0.55 && y < 0.5) continue; h.add(M3(sph(0.31), H, [Math.cos(a) * r * 1.0, y * 0.98 + 0.05, z * 0.94 - 0.05])); } }
      if (st === 7) { h.add(M3(cap(0.9, 1.1), H, [0, -0.62, -0.38], [1.16, 1, 0.62])); [-0.42, 0.42].forEach((x) => h.add(M3(sph(0.48), H, [x, 0.58, 0.52], [1.05, 0.55, 0.62], [0, x, -x * 1.1]))); [-1, 1].forEach((s) => h.add(M3(cap(0.17, 1.1), H, [s * 0.98, -0.55, 0.25], [0.8, 1, 0.9]))); }
      if (st === 8) { back(0.05, [1.03, 0.92, 0.9]); [[0, 1.12, 0.1, 0], [-0.45, 1.0, 0.15, 0.4], [0.45, 1.0, 0.15, -0.4], [-0.8, 0.7, 0, 0.85], [0.8, 0.7, 0, -0.85], [-0.25, 0.85, 0.6, 0.25], [0.3, 0.85, 0.6, -0.3], [0, 0.95, -0.5, 0]].forEach(([x, y, z, r]) => (under && y > 0.8 ? 0 : h.add(M3(cone(0.3, 0.72), H, [x, y, z], 1, [z * 0.8, 0, r])))); }
      if (st === 9) { back(0.05, [1.04, 0.92, 0.9]); h.add(M3(sph(0.5), H, [0.3, 0.62, 0.5], [1.2, 0.5, 0.62], [0, 0.3, -0.35])); if (!under) add(h, M3(sph(0.36), H, [0, 1.22, -0.12]), M3(tor(0.24, 0.07), cl, [0, 0.98, -0.1], 1, [Math.PI / 2, 0, 0])); }
      if (st === 10 && !under) for (let i = 0; i < 6; i++) h.add(M3(cone(0.24, 0.85), H, [0, 1.02 - Math.abs(i - 2.2) * 0.12, 0.68 - i * 0.3], [0.7, 1, 1.2], [0.75 - i * 0.38, 0, 0]));
      if (st === 11) { back(0.05, [1.04, 0.92, 0.9]); [-0.42, 0.42].forEach((x) => h.add(M3(sph(0.46), H, [x, 0.6, 0.52], [1.05, 0.5, 0.62], [0, x, -x * 0.9]))); if (!under) [-1, 1].forEach((s) => add(h, M3(sph(0.35), H, [s * 0.72, 1.0, -0.1]), M3(tor(0.2, 0.06), cl, [s * 0.6, 0.82, -0.08], 1, [Math.PI / 2, s * 0.6, 0]))); }
    }
    /* --- Thân, tay, chân --- */
    const ao = v("ao"), A = mat(cl), dk = shade(cl, 0.72), long = [4, 8, 13].includes(ao), W = "#FFFFFF";
    const main = ao === 7 ? mat("#D92B36") : ao === 10 ? mat("#EEF2F8") : ao === 5 ? mat("#FAFAFC") : ao === 6 ? mat("#2B3350") : ao === 1 ? mat("#FFFFFF") : ao === 11 ? mat("#8E1F3A") : ao === 12 ? mat("#DA251D") : ao === 13 ? mat("#7A3B1E") : ao === 15 ? mat("#1F2A52") : ao === 16 ? mat("#8C2F1E") : ao === 17 ? sk : A;
    const tor0 = G("torso", () => new T.LatheGeometry([[0, -0.5], [0.52, -0.48], [0.6, -0.3], [0.56, 0], [0.46, 0.3], [0.3, 0.5], [0, 0.55]].map(([x, y]) => new T.Vector2(x, y)), 40));
    body.add(M3(tor0, main, [0, 0.02, 0], [1, 1, 0.82]));
    const arms = [], legs = [];
    const pants = ao === 5 ? "#FAFAFC" : ao === 7 ? "#D92B36" : ao === 10 ? "#EEF2F8" : ao === 6 ? "#2B3350" : long ? "#FBFBFD" : ao === 9 ? cl : ao === 11 ? "#F6E7C8" : ao === 3 ? dk : ao === 13 || ao === 14 ? "#23232B" : ao === 15 ? "#1F2A52" : ao === 16 ? "#5B2A1E" : ao === 17 ? skin : "#33415C";
    const shoe = ao === 7 ? "#23232B" : ao === 10 ? "#F37021" : ao === 9 ? "#DE2F3B" : ao === 11 ? "#E8B53A" : "#F4F6FA";
    for (const s of [-1, 1]) {
      const a = new T.Group();
      a.position.set(s * 0.46, 0.3, 0);
      const short = [0, 1, 3, 12, 17].includes(ao);
      a.add(M3(cap(0.17, short ? 0.12 : 0.46), main, [0, short ? -0.08 : -0.26, 0]));
      if (short) a.add(M3(cap(0.13, 0.36), sk, [0, -0.34, 0]));
      a.add(M3(sph(0.18), ao === 10 || ao === 7 ? (ao === 7 ? "#23232B" : "#F37021") : sk, [0, -0.6, 0]));
      if (ao === 7) a.add(M3(tor(0.16, 0.07), W, [0, -0.46, 0], 1, [Math.PI / 2, 0, 0]));
      if (long) a.add(M3(cyl(0.2, 0.3, 0.3), main, [0, -0.42, 0]));
      a.rotation.z = s * 0.42;
      body.add(a);
      arms.push(a);
      const l = new T.Group();
      l.position.set(s * 0.25, -0.42, 0);
      add(l, M3(cap(0.2, 0.24), pants, [0, -0.16, 0]), M3(sph(0.24), kind && kind !== 5 && ![7, 10, 9, 11, 16].includes(ao) ? sk : ao === 17 ? sk : shoe, [0, -0.42, 0.09], [0.92, 0.62, 1.3]));
      body.add(l);
      legs.push(l);
    }
    const front = (g, m, p, s, r) => body.add(M3(g, m, p, s, r));
    if (ao === 0) front(flat("ts", star(0.17)), W, [0, 0.06, 0.47], 1, [-0.12, 0, 0]);
    if (ao === 1) { [-1, 1].forEach((s) => front(flat("co" + s, [[0, 0], [s * 0.24, 0.1], [s * 0.2, -0.12]]), cl, [0, 0.36, 0.34], 1, [-0.45, 0, 0])); front(flat("kh", [[0, 0.1], [0.1, -0.1], [0.05, -0.36], [-0.05, -0.36], [-0.1, -0.1]]), cl, [0, 0.26, 0.45], 1, [-0.2, 0, 0]); front(tor(0.5, 0.05), "#33415C", [0, -0.36, 0], [1.12, 0.95, 1], [Math.PI / 2, 0, 0]); }
    if (ao === 2) { front(tor(0.36, 0.13), A, [0, 0.46, -0.06], [1.1, 0.9, 1], [Math.PI / 2 + 0.25, 0, 0]); front(box(0.56, 0.26, 0.12, 0.06), dk, [0, -0.18, 0.44]); [-1, 1].forEach((s) => front(cyl(0.02, 0.02, 0.24), W, [s * 0.12, 0.2, 0.44], 1, [-0.2, 0, 0])); }
    if (ao === 3) { [-1, 1].forEach((s) => front(box(0.09, 0.66, 0.06, 0.03), W, [s * 0.4, 0, 0.28], 1, [0, s * 0.7, 0])); front(flat("s1", [[-0.03, -0.17], [0.06, -0.17], [0.06, 0.17], [-0.02, 0.17], [-0.11, 0.08], [-0.03, 0.08]]), W, [0, 0.02, 0.48], 1.1); }
    if (long) { const skirt = G("tk", () => new T.LatheGeometry([[0.5, 0.05], [0.58, -0.35], [0.66, -0.78]].map(([x, y]) => new T.Vector2(x, y)), 40)); front(skirt, mat(ao === 13 ? "#7A3B1E" : cl, { side: T.DoubleSide }), [0, -0.18, 0], [1, 0.82, 0.8]); front(cyl(0.29, 0.32, 0.16), ao === 13 ? "#7A3B1E" : A, [0, 0.52, 0], [1, 1, 0.85]); const go = "#F6D365"; if (ao === 8) { front(tor(0.12, 0.03), go, [0, 0.04, 0.47]); [[-0.22, -0.2], [0.22, -0.2], [0, -0.44]].forEach(([x, y]) => front(tor(0.08, 0.022), go, [x, y, 0.49])); } else if (ao === 13) { front(flat("yem", [[0, 0.32], [0.24, 0.02], [0.2, -0.3], [-0.2, -0.3], [-0.24, 0.02]]), "#E6483D", [0, 0.1, 0.44], 1, [-0.12, 0, 0]); front(tor(0.56, 0.07), "#2BA36B", [0, -0.24, 0], [1.06, 0.88, 1], [Math.PI / 2, 0, 0]); [["#2BA36B", -0.1], ["#F472A8", 0.1]].forEach(([k, x]) => front(box(0.13, 0.56, 0.05, 0.02), k, [x, -0.52, 0.56], 1, [-0.12, 0, x])); } else [0.3, 0.12, -0.06].forEach((y, i) => front(sph(0.04), go, [0.08 + i * 0.09, y, 0.42 + i * 0.03])); }
    if (ao === 5) { front(tor(0.54, 0.075), cl, [0, -0.2, 0], [1.08, 0.88, 1], [Math.PI / 2, 0, 0]); front(cap(0.06, 0.24), cl, [0.1, -0.38, 0.5], 1, [0, 0, 0.3]); front(cap(0.06, 0.24), cl, [-0.08, -0.38, 0.5], 1, [0, 0, -0.3]); [-1, 1].forEach((s) => front(box(0.07, 0.62, 0.05, 0.02), "#D9DEE8", [s * 0.13, 0.17, 0.44], 1, [-0.2, 0, s * 0.42])); }
    if (ao === 6) { front(flat("sm", [[0, -0.3], [0.17, 0.28], [-0.17, 0.28]]), W, [0, 0.14, 0.44], 1, [-0.2, 0, 0]); front(flat("tie", [[0, 0.1], [0.07, -0.04], [0, -0.3], [-0.07, -0.04]]), cl, [0, 0.24, 0.49], 1, [-0.2, 0, 0]); [-0.2, -0.36].forEach((y) => front(sph(0.035), "#F6D365", [0.09, y, 0.5])); }
    if (ao === 7) { front(tor(0.55, 0.08), "#23232B", [0, -0.24, 0], [1.08, 0.9, 1], [Math.PI / 2, 0, 0]); front(box(0.2, 0.17, 0.07, 0.03), "#F6C945", [0, -0.24, 0.52]); front(tor(0.34, 0.12), W, [0, 0.47, 0], [1.05, 0.9, 1], [Math.PI / 2, 0, 0]); [0.24, 0.02].forEach((y) => front(sph(0.06), W, [0, y, 0.47])); }
    if (ao === 9) { front(flat("sd", [[0, -0.24], [0.24, 0.05], [0.15, 0.2], [-0.15, 0.2], [-0.24, 0.05]]), "#FACC15", [0, 0.1, 0.46], 1, [-0.12, 0, 0]); front(flat("sd2", star(0.13)), "#DE2F3B", [0, 0.1, 0.53], 1, [-0.12, 0, 0]); front(tor(0.55, 0.06), "#FACC15", [0, -0.3, 0], [1.05, 0.88, 1], [Math.PI / 2, 0, 0]); }
    if (ao === 10) { front(box(0.5, 0.34, 0.14, 0.05), "#B8C4D6", [0, 0.02, 0.45]); [["#DE2F3B", -0.14], ["#22C55E", 0], ["#2F6BE8", 0.14]].forEach(([k, x]) => front(sph(0.05), k, [x, 0.07, 0.54])); front(tor(0.36, 0.1), "#F37021", [0, 0.48, 0], 1, [Math.PI / 2, 0, 0]); }
    if (ao === 11) { front(tor(0.36, 0.13), W, [0, 0.46, 0], [1.1, 0.95, 1], [Math.PI / 2, 0, 0]); [0.2, 0, -0.2].forEach((y) => front(sph(0.05), "#F6C945", [0, y, 0.49])); [-1, 1].forEach((s) => front(cyl(0.13, 0.16, 0.08), "#F6C945", [s * 0.5, 0.36, 0], 1, [0, 0, -s * 0.5])); front(tor(0.56, 0.06), "#F6C945", [0, -0.34, 0], [1.05, 0.88, 1], [Math.PI / 2, 0, 0]); }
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
    /* --- Kính --- */
    const kv = v("kinh");
    if (kv) {
      const lens = kv === 1 ? new T.MeshStandardMaterial({ color: "#CFEFFF", transparent: true, opacity: 0.28, roughness: 0.05 }) : mat(kv === 2 ? "#14161D" : kv === 3 ? "#F472A8" : "#38BDF8", { roughness: 0.12, metalness: 0.3 });
      const rim = mat(kv === 1 ? "#2B2B33" : kv === 3 ? "#F6C945" : kv === 4 ? "#F37021" : "#14161D");
      for (const s of [-1, 1]) {
        const g = new T.Group();
        g.position.set(s * 0.37, 0, 0.97);
        g.rotation.y = s * 0.3;
        if (kv === 3) add(g, M3(flat("ks", star(0.36, 5, 0.52)), rim), M3(flat("ks2", star(0.27, 5, 0.52)), lens, [0, 0, 0.05]));
        else add(g, M3(tor(0.27, 0.04), rim, [0, 0, 0], kv === 2 ? [1.1, 0.85, 1] : 1), M3(cyl(0.26, 0.26, 0.03), lens, [0, 0, 0], kv === 2 ? [1.1, 1, 0.85] : 1, [Math.PI / 2, 0, 0]));
        head.add(g);
        head.add(M3(cyl(0.025, 0.025, 0.75), rim, [s * 0.86, 0.03, 0.55], 1, [Math.PI / 2, 0, -s * 0.5]));
      }
      head.add(M3(cyl(0.03, 0.03, 0.2), rim, [0, 0.03, 1.03], 1, [0, 0, Math.PI / 2]));
    }
    /* --- Lưng, tay cầm --- */
    const lg = v("lung"), fx = [], bg = new T.Group();
    body.add(bg);
    const hand = () => { const g = new T.Group(); g.position.set(0, -0.62, 0.12); arms[1].add(g); arms[1].rotation.z = 1.05; g.rotation.z = -1.05; return g; };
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
    /* --- Thú cưng --- */
    const pt = v("thu");
    if (pt) {
      const p = new T.Group();
      p.position.set(1.45, -0.55, 0.35);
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
      root.add(p);
      const y0 = p.position.y, fly = [4, 5, 6, 8, 10].includes(pt);
      if (fly) p.position.y = 0.55;
      fx.push((t) => ((p.position.y = (fly ? 0.55 : y0) + (fly ? Math.sin(t * 2) * 0.12 : Math.abs(Math.sin(t * 2.4)) * 0.1)), (p.rotation.y = Math.sin(t * 0.8) * 0.4 - 0.25)));
    }
    /* --- Hiệu ứng --- */
    const hu = v("hieu");
    if (hu) {
      const g = new T.Group(), P = [];
      root.add(g);
      const E = (c, k = 0.6) => mat(c, { emissive: c, emissiveIntensity: k });
      const mk = [null, () => M3(flat("sp", star(0.15, 4, 0.28), 0.03), E("#FDE68A", 0.9)), (i) => M3(sph(0.12 + (i % 3) * 0.05), new T.MeshStandardMaterial({ color: "#BFE9FF", transparent: true, opacity: 0.45, roughness: 0.05 })), () => M3(flat("hd", star(0.15, 5, 0.6), 0.03), "#F9A8C9"), () => M3(flat("sn", star(0.13, 6, 0.4), 0.03), E("#FFFFFF", 0.35)), (i) => M3(flat("ht", heart(0.16), 0.05), i % 2 ? "#F43F5E" : "#FB7185"), (i) => M3(cone(0.16, 0.42), E(i % 2 ? "#FF7A1A" : "#FFC02E", 0.9)), null, () => { const g = new T.Group(); for (let k = 0; k < 7; k++) { const a = (k / 7) * 6.283; g.add(M3(sph(0.09), k % 2 ? "#F9A8C9" : "#F472A8", [Math.cos(a) * 0.1, 0.05, Math.sin(a) * 0.1], [0.55, 1.4, 0.55], [Math.sin(a) * 0.6, 0, -Math.cos(a) * 0.6])); } g.add(M3(sph(0.05), "#FACC15", [0, 0.07, 0])); return g; }, () => { const g = new T.Group(); for (let k = 0; k < 5; k++) { const a = (k / 5) * 6.283; g.add(M3(sph(0.075), "#FBC02D", [Math.cos(a) * 0.09, Math.sin(a) * 0.09, 0], [1, 1, 0.4])); } g.add(M3(sph(0.04), "#E3762E", [0, 0, 0.04])); return g; }, () => { const g = new T.Group(); g.add(M3(cyl(0.17, 0.12, 0.34, 12), E("#FF9A3C", 0.8)), M3(sph(0.17), E("#FFB55C", 0.8), [0, 0.17, 0], [1, 0.35, 1])); return g; }][hu];
      if (hu === 7) ["#F43F5E", "#F59E0B", "#FACC15", "#22C55E", "#3B82F6", "#8B5CF6"].forEach((k, i) => g.add(M3(tor(2.35 - i * 0.13, 0.066, Math.PI), E(k, 0.35), [0, -0.5, -1.25])));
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
  function stage(w, h, ratio) {
    const r = new T.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true, powerPreference: "low-power" });
    r.setPixelRatio(ratio);
    r.setSize(w, h, false);
    r.shadowMap.enabled = true;
    r.shadowMap.type = T.PCFSoftShadowMap;
    const s = new T.Scene(), c = new T.PerspectiveCamera(26, w / h, 0.1, 50);
    s.add(new T.HemisphereLight("#FFFFFF", "#C9B8D8", 1.75));
    const k = new T.DirectionalLight("#FFF6EA", 1.75);
    k.position.set(3, 5, 5.5);
    k.castShadow = true;
    k.shadow.mapSize.set(1024, 1024);
    Object.assign(k.shadow.camera, { left: -3, right: 3, top: 4, bottom: -2 });
    k.shadow.radius = 5;
    k.shadow.bias = -0.0008;
    k.shadow.normalBias = 0.03;
    s.add(k);
    const f = new T.DirectionalLight("#9CC4FF", 1.3);
    f.position.set(-4, 2.5, -3.5);
    s.add(f);
    return { r, s, c };
  }
  const pose = (o, t, act) => {
    const d = o.userData, k = act && t - act.t0;
    d.fx.forEach((f) => f(t));
    d.body.position.y = Math.sin(t * 2) * 0.025;
    d.body.rotation.z = 0;
    d.head.rotation.set(Math.sin(t * 1.3) * 0.03, Math.sin(t * 0.7) * 0.12, Math.sin(t * 1.1) * 0.03);
    d.arms.forEach((a, i) => (a.rotation.z = d.armZ[i] + Math.sin(t * 2 + i) * 0.05));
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
        const step = () => {
          // Dáng "vui" (giơ tay) chỉ chụp sau khi mọi dáng đứng đã xong
          const at = q.findIndex((x) => !/!vui/.test(x)), key = q.splice(Math.max(0, at), 1)[0];
          if (!key) return void (busy = false);
          const [code, act] = key.split("!");
          try {
            // "lon": ảnh nét gấp đôi cho bục vinh danh và lúc gọi tên
            const big = act === "lon", k = big ? (shot2 = shot2 || stage(460, 460, 1)) : (shot = shot || stage(200, 200, 1));
            const o = NV.build(code);
            pose(o, 0.6);
            if (act) o.userData.arms.forEach((a, i) => (a.rotation.z = i ? 2.05 : -2.05));
            k.s.add(o);
            const wide = NV.parse(code)[NV.ID.thu] ? 0.32 : 0;
            k.c.position.set(wide * 0.6, 1.3, 9.9 + wide * 2);
            k.c.lookAt(wide, 1.14, 0);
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
  NV.live = async (el, code, { zoom = 1, turn = true } = {}) => {
    await NV.ready();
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
    fl.position.y = -1.02;
    st.s.add(fl);
    const cam = () => {
      const a = el.clientWidth / Math.max(1, el.clientHeight);
      st.c.aspect = a;
      st.c.position.set(0, 1.2, (a < 0.85 ? 10.6 * (0.85 / a) : 10.6) / zoom);
      st.c.lookAt(0, 0.92, 0);
      st.c.updateProjectionMatrix();
    };
    cam();
    let o = null, act = null, alive = true, ry = 0, drag = null, dull = false;
    const piv = new T.Group();
    st.s.add(piv);
    const set = (c) => {
      if (o) piv.remove(o);
      o = NV.build(c);
      piv.add(o);
    };
    set(code);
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
      st.r.dispose();
      st.r.forceContextLoss && st.r.forceContextLoss();
    };
    requestAnimationFrame(loop);
    return { stop, act: (n, d = 1.4) => (act = { n, d, t0: now() }), set: (c) => ((code1 = c), dull ? (el.innerHTML = `<div class="nv-st">${NV.html(c, Math.min(el.clientWidth, el.clientHeight) || 180)}</div>`) : set(c)) };
  };
  L360.NV = NV;
})();
