/* Đánh trùm – di chuyển né đòn, nhân vật tự ném sao vào trùm. Mười con trùm theo chủ đề, cùng một bộ khung: thân vẽ mặt, hai bàn tay bay, phụ kiện riêng. */
(function () {
  const CH = L360.CHOI, u = L360.u, { kep, tron, muot, duoi } = CH;
  // mau: thân, bung: bụng, tay: bàn tay, k: phụ kiện, dn: màu đạn
  const Q = {
    vutru: { ten: "Quái Ba Mắt", mau: "#7A5CF0", bung: "#CFC0FF", tay: "#9A80FF", k: "angten", dn: "#7FF5FF", mat3: 1, san: "#4A3394" },
    tet: { ten: "Lân Quậy", mau: "#E8323C", bung: "#FFD84A", tay: "#FFB02E", k: "lan", dn: "#FFD84A", san: "#B8566A" },
    noel: { ten: "Người Tuyết Khổng Lồ", mau: "#F2F7FF", bung: "#FFFFFF", tay: "#8A5A3A", k: "tuyet", dn: "#BFE4FF", san: "#DCE8FF" },
    fpt: { ten: "Siêu Bọ Bug", mau: "#2FA35A", bung: "#C9F2A8", tay: "#24803F", k: "bo", dn: "#C6F65A", san: "#86CF6A" },
    kinhbac: { ten: "Chằn Tinh", mau: "#5FAE5A", bung: "#E4E89A", tay: "#6FC268", k: "chan", dn: "#FF9A3C", san: "#B98A72" },
    trungthu: { ten: "Quái Bánh Nướng", mau: "#D9893C", bung: "#FFD08A", tay: "#E8A050", k: "banh", dn: "#FFD84A", san: "#7A66A0" },
    bien: { ten: "Bạch Tuộc Mực", mau: "#F0609A", bung: "#FFC2DC", tay: "#FF82B4", k: "tuoc", dn: "#6A4BD8", san: "#EBD199" },
    rung: { ten: "Nấm Khổng Lồ", mau: "#FFF1DC", bung: "#FFFFFF", tay: "#F2DDBC", k: "nam", dn: "#A6E85A", san: "#7CBB5C" },
    aicap: { ten: "Xác Ướp", mau: "#F0E2C4", bung: "#FFF6E0", tay: "#E6D4B0", k: "uop", dn: "#FFCF5A", san: "#EFC890" },
    neon: { ten: "Rô-bốt Nhiễu Sóng", mau: "#4A5AE0", bung: "#1A1450", tay: "#7F8CF5", k: "bot", dn: "#FF5AB0", san: "#33247E" }
  };
  const taoTrum = (T, th) => {
    const NV = L360.NV, cu = NV.cu, { to, M3, sph, cyl, cone, box, tor, cap, ong, G } = cu, d = Q[th], g = new T.Group(), th2 = new T.Group(), sam = (c, k) => NV.pha(c, "#1A1030", k), nhat = (c, k) => NV.pha(c, "#FFFFFF", k);
    g.add(th2);
    // Mặt vẽ thẳng lên da: thường, đau, há miệng
    const ve = (kieu) => cu.anhVai(1024, 1024, (x) => {
      x.fillStyle = d.mau; x.fillRect(0, 0, 1024, 1024);
      const gr = x.createLinearGradient(0, 0, 0, 1024); gr.addColorStop(0, "rgba(255,255,255,.22)"); gr.addColorStop(0.5, "rgba(255,255,255,0)"); gr.addColorStop(1, "rgba(26,10,60,.22)"); x.fillStyle = gr; x.fillRect(0, 0, 1024, 1024);
      if (d.k === "uop") for (let i = 0; i < 15; i++) { x.strokeStyle = "rgba(150,120,80,.55)"; x.lineWidth = 7; x.beginPath(); x.moveTo(0, i * 74 + 10); x.bezierCurveTo(300, i * 74 + 64, 700, i * 74 - 40, 1024, i * 74 + 14); x.stroke(); }
      if (d.k === "banh") { x.strokeStyle = "rgba(130,64,16,.6)"; x.lineWidth = 12; for (let i = 0; i < 9; i++) { x.beginPath(); x.arc(i * 128, 830, 58, 0, 7); x.stroke(); } }
      if (d.k === "bot") { x.strokeStyle = "rgba(127,245,255,.55)"; x.lineWidth = 6; for (let i = 0; i < 8; i++) { x.beginPath(); x.moveTo(i * 128, 0); x.lineTo(i * 128, 1024); x.stroke(); } }
      if (d.k === "tuoc" || d.k === "chan") { x.fillStyle = "rgba(255,255,255,.2)"; for (let i = 0; i < 26; i++) { x.beginPath(); x.ellipse((i * 211) % 1024, 60 + ((i * 97) % 260), 18 + (i % 4) * 7, 14 + (i % 3) * 6, 0, 0, 7); x.fill(); } }
      if (d.k !== "bot") { x.fillStyle = d.bung; x.beginPath(); x.ellipse(512, 860, 170, 230, 0, 0, 7); x.fill(); }
      else { x.fillStyle = "#120C3E"; x.beginPath(); x.roundRect(312, 250, 400, 400, 60); x.fill(); x.strokeStyle = "#7FF5FF"; x.lineWidth = 12; x.stroke(); }
      const X = 512, Y = d.k === "nam" ? 470 : 420, bot = d.k === "bot", mm = bot ? "#7FF5FF" : "#24123C";
      const mat = (cx, cy, r, s) => {
        if (kieu === 1) { x.strokeStyle = mm; x.lineWidth = r * 0.3; x.lineCap = x.lineJoin = "round"; x.beginPath(); x.moveTo(cx - s * r * 0.7, cy - r * 0.55); x.lineTo(cx + s * r * 0.55, cy); x.lineTo(cx - s * r * 0.7, cy + r * 0.55); x.stroke(); return; }
        if (bot) { x.fillStyle = mm; x.beginPath(); x.roundRect(cx - r * 0.55, cy - r * 0.8, r * 1.1, r * 1.6, r * 0.5); x.fill(); }
        else { x.fillStyle = "#FFFFFF"; x.strokeStyle = "#24123C"; x.lineWidth = r * 0.13; x.beginPath(); x.ellipse(cx, cy, r * 0.86, r, 0, 0, 7); x.fill(); x.stroke(); const q = x.createLinearGradient(0, cy - r * 0.6, 0, cy + r * 0.7); q.addColorStop(0, sam(d.dn, 0.55)); q.addColorStop(1, d.dn); x.fillStyle = q; x.beginPath(); x.ellipse(cx - s * r * 0.08, cy + r * 0.12, r * 0.56, r * 0.68, 0, 0, 7); x.fill(); x.fillStyle = "#1A0A2E"; x.beginPath(); x.ellipse(cx - s * r * 0.08, cy + r * 0.12, r * 0.26, r * 0.38, 0, 0, 7); x.fill(); x.fillStyle = "#FFFFFF"; x.beginPath(); x.arc(cx - r * 0.24, cy - r * 0.22, r * 0.2, 0, 7); x.arc(cx + r * 0.2, cy + r * 0.42, r * 0.09, 0, 7); x.fill(); }
        // Mí cau có
        if (!d.mat3 || s) { x.fillStyle = bot ? "#120C3E" : sam(d.mau, 0.2); x.beginPath(); x.moveTo(cx - r * 1.05, cy - r * 1.15); x.lineTo(cx + r * 1.05, cy - r * 1.15); x.lineTo(cx + r * 1.05, cy - r * (s < 0 ? 0.28 : 0.86)); x.lineTo(cx - r * 1.05, cy - r * (s < 0 ? 0.86 : 0.28)); x.fill(); x.strokeStyle = mm; x.lineWidth = r * 0.2; x.lineCap = "round"; x.beginPath(); x.moveTo(cx - r, cy - r * (s < 0 ? 0.84 : 0.28)); x.lineTo(cx + r, cy - r * (s < 0 ? 0.28 : 0.84)); x.stroke(); }
      };
      mat(X - 92, Y, 74, -1); mat(X + 92, Y, 74, 1);
      if (d.mat3) mat(X, Y - 150, 60, 0);
      const my = Y + 138, w = kieu === 2 ? 108 : 86, h = kieu === 2 ? 118 : kieu === 1 ? 26 : 52;
      x.fillStyle = "#4A0E2E"; x.strokeStyle = mm; x.lineWidth = 11; x.lineJoin = "round"; x.beginPath();
      if (kieu === 1) { x.moveTo(X - 80, my + 24); for (let i = 1; i <= 6; i++) x.lineTo(X - 80 + i * 26.6, my + (i % 2 ? -4 : 26)); x.stroke(); }
      else { const mieng = () => { x.beginPath(); x.moveTo(X - w, my - 14); x.quadraticCurveTo(X, my + 8, X + w, my - 14); x.bezierCurveTo(X + w * 0.86, my + h, X + w * 0.4, my + h * 1.25, X, my + h * 1.25); x.bezierCurveTo(X - w * 0.4, my + h * 1.25, X - w * 0.86, my + h, X - w, my - 14); x.closePath(); }; mieng(); x.fill(); x.save(); x.clip(); x.fillStyle = "#FF6A8A"; x.beginPath(); x.ellipse(X, my + h * 1.3, w * 0.6, h * 0.5, 0, 0, 7); x.fill(); x.fillStyle = "#FFFFFF"; for (let i = -3; i < 3; i++) { x.beginPath(); x.moveTo(X + i * 34, my - 22); x.lineTo(X + i * 34 + 34, my - 22); x.lineTo(X + i * 34 + 17, my + 20); x.fill(); } x.restore(); mieng(); x.stroke(); }
      if (d.k !== "bot" && d.k !== "uop") [-1, 1].forEach((s) => { x.fillStyle = "rgba(255,90,120,.42)"; x.beginPath(); x.ellipse(X + s * 158, Y + 84, 34, 22, 0, 0, 7); x.fill(); });
    });
    const A = [0, 1, 2].map(ve), R = d.k === "bot" ? [[5.6, 0.2, 0.2], [5.55, 1.9, 1.6], [5.2, 2.2, 1.85], [3.2, 2.25, 1.9], [1.3, 2.15, 1.8], [0.9, 1.7, 1.45]] : d.k === "nam" ? [[4.9, 0.9, 0.85], [4.2, 1.45, 1.35], [3.0, 1.65, 1.55], [1.6, 1.95, 1.8], [0.8, 1.8, 1.65], [0.5, 1.4, 1.3]] : [[5.8, 0.05, 0.05], [5.6, 0.95, 0.88], [4.9, 1.75, 1.62], [3.8, 2.15, 1.98], [2.5, 2.35, 2.15], [1.3, 2.2, 2.0], [0.7, 1.6, 1.5]];
    const da = to("#FFFFFF", { anh: A[0], net: sam(d.mau, 0.75) }), than = M3(ong(R, { n: 72, m: 40, day: 1 }), da);
    th2.add(than);
    const add = (...l) => l.forEach((x) => th2.add(x)), hai = (f) => [-1, 1].forEach(f), C = (P, r) => new T.TubeGeometry(new T.CatmullRomCurve3(P.map((p) => new T.Vector3(...p))), 24, r, 12);
    if (d.k === "angten") hai((s) => add(M3(C([[s * 0.8, 5.4, 0], [s * 1.2, 6.3, 0], [s * 1.7, 6.9, 0.2]], 0.1), d.mau), M3(sph(0.32), to("#7FF5FF", { phat: 0.6 }), [s * 1.75, 7.0, 0.2])));
    if (d.k === "chan") { hai((s) => add(M3(C([[s * 1.0, 5.2, 0.2], [s * 1.7, 6.0, 0.2], [s * 1.75, 6.9, 0.3]], 0.26), "#FFE9C0"), M3(cone(0.27, 0.6), "#FFE9C0", [s * 1.73, 7.1, 0.32]), M3(cone(0.16, 0.55), "#FFFFFF", [s * 0.55, 2.62, 2.12], 1, [0.1, 0, 0]))); for (let i = 0; i < 9; i++) { const a = (i / 8 - 0.5) * 3.6; add(M3(cone(0.42, 1.2), "#3A2A4A", [Math.sin(a) * 1.5, 5.35, Math.cos(a) * -0.9 - 0.2], 1, [-0.5, 0, -Math.sin(a) * 0.7])); } }
    if (d.k === "lan") { for (let i = 0; i < 26; i++) { const a = (i / 26) * 6.283; if (Math.abs(((a + 3.14) % 6.283) - 3.14) < 0.0) continue; add(M3(sph(0.52), i % 2 ? "#FFFFFF" : "#FFD84A", [Math.sin(a) * 2.35, 3.8 + Math.cos(a) * 2.3, -0.35], [1, 1, 0.8])); } add(M3(cone(0.3, 1.1), "#FFD84A", [0, 6.4, 0.5], 1, [0.2, 0, 0]), M3(sph(0.42), "#33C98A", [0, 5.3, 1.5])); hai((s) => add(M3(sph(0.6), "#FFD84A", [s * 1.9, 5.7, 0], [0.6, 1.1, 0.4], [0, 0, -s * 0.6]))); }
    if (d.k === "tuyet") { add(M3(tor(1.95, 0.34), "#E0404E", [0, 2.35, 0], [1.06, 0.98, 1], [Math.PI / 2, 0, 0]), M3(box(0.7, 1.7, 0.3, 0.1), "#E0404E", [1.05, 1.5, 1.95], 1, [-0.1, 0.3, 0.12]), M3(cone(0.3, 1.5), "#FF8A2E", [0, 3.65, 2.7], 1, [Math.PI / 2, 0, 0]), M3(cyl(1.0, 1.1, 1.3), "#2A2F55", [0, 6.2, 0]), M3(cyl(1.65, 1.65, 0.16), "#2A2F55", [0, 5.55, 0]), M3(cyl(1.12, 1.13, 0.3), "#E0404E", [0, 5.8, 0])); }
    if (d.k === "bo") { hai((s) => add(M3(C([[s * 0.6, 5.5, 0.4], [s * 1.0, 6.5, 0.7], [s * 1.8, 6.8, 0.9]], 0.09), "#1E2A3A"), M3(sph(0.2), "#1E2A3A", [s * 1.85, 6.8, 0.9]), M3(sph(1), "#F37021", [s * 1.15, 3.3, -1.3], [1.4, 2.6, 1.0], [0, 0, -s * 0.16]))); for (let i = 0; i < 6; i++) add(M3(sph(0.3), "#2B2438", [(i % 2 ? 1 : -1) * (1.2 + (i % 3) * 0.35), 2.2 + i * 0.5, -2.0])); }
    if (d.k === "banh") for (let i = 0; i < 16; i++) { const a = (i / 16) * 6.283; add(M3(sph(0.55), "#C97430", [Math.sin(a) * 2.2, 1.25, Math.cos(a) * 2.0]), M3(sph(0.42), "#E8A050", [Math.sin(a) * 1.5, 5.15, Math.cos(a) * 1.4])); }
    if (d.k === "tuoc") for (let i = 0; i < 8; i++) { const a = (i / 8) * 6.283 + 0.39, s = Math.sin(a), k = Math.cos(a); add(M3(C([[s * 1.5, 1.4, k * 1.3], [s * 2.6, 0.5, k * 2.3], [s * 3.5, 0.45, k * 3.1], [s * 3.9, 1.3, k * 3.5]], 0.36), i % 2 ? d.mau : d.tay), M3(sph(0.36), i % 2 ? d.mau : d.tay, [s * 3.9, 1.3, k * 3.5])); }
    if (d.k === "nam") { add(M3(ong([[7.3, 0.1, 0.1], [7.1, 1.5, 1.4], [6.3, 2.8, 2.6], [5.2, 3.5, 3.25], [4.5, 3.6, 3.35], [4.35, 3.2, 3.0], [4.5, 1.5, 1.4]], { n: 64, m: 34 }), "#F0483E")); [[0, 6.6, 2.0, 0.55], [-1.6, 5.9, 2.0, 0.45], [1.7, 6.0, 1.9, 0.5], [-2.7, 5.1, 1.3, 0.38], [2.8, 5.2, 1.2, 0.34], [0.5, 5.2, 3.0, 0.36]].forEach(([x, y, z, r]) => add(M3(sph(1), "#FFFFFF", [x, y, z], [r, r, r * 0.5]))); }
    if (d.k === "uop") { add(M3(ong([[6.1, 1.0, 0.95], [5.9, 1.7, 1.55], [5.2, 2.2, 2.0], [3.6, 2.6, 1.7], [2.4, 2.7, 1.3]], { n: 40, m: 20, tu: 0.85, den: 5.43 }), to("#2F7FC8", { hai: 1 })), M3(tor(1.72, 0.17), to("#FFC83D", { kim: 1, bong: 1 }), [0, 5.2, 0], [1.05, 1, 1], [Math.PI / 2 - 0.15, 0, 0]), M3(sph(0.3), "#E8433E", [0, 5.25, 1.85])); [[1.9, 2.0, 1.4], [-2.0, 3.0, 1.0]].forEach(([x, y, z], i) => add(M3(box(0.32, 1.7, 0.06, 0.02), "#E6D4B0", [x, y - 0.6, z], 1, [0, 0, i ? 0.2 : -0.25]))); }
    if (d.k === "bot") { add(M3(cyl(0.08, 0.08, 1.1), "#8F9CF5", [0, 6.1, 0]), M3(sph(0.32), to("#FF5AB0", { phat: 0.7 }), [0, 6.75, 0])); hai((s) => add(M3(cyl(0.55, 0.55, 0.5), "#7F8CF5", [s * 2.4, 3.9, 0], 1, [0, 0, Math.PI / 2]), M3(cyl(0.3, 0.3, 0.56), to("#FF5AB0", { phat: 0.5 }), [s * 2.45, 3.9, 0], 1, [0, 0, Math.PI / 2]))); }
    // Bàn tay bay
    const tay = [-1, 1].map((s) => { const h = new T.Group(), m = d.tay; h.add(M3(sph(1), m, [0, 0, 0], [0.85, 0.78, 0.62]), ...[-0.5, 0, 0.5].map((x, i) => M3(cap(0.24, 0.42), m, [x, 0.78 - Math.abs(x) * 0.25, 0.05], 1, [0, 0, -x * 0.4])), M3(cap(0.23, 0.32), m, [-s * 0.85, 0.1, 0.1], 1, [0, 0, s * 1.0])); h.s = s; g.add(h); return h; });
    NV.vien(g);
    return { g, th2, tay, da, A, d };
  };
  CH.TRO.trum = {
    dv: " sát thương", diem: 0.42, hd: ["Kéo ngón tay để di chuyển, né vòng đỏ", "Di chuột hoặc ← → để né vòng đỏ, sao tự bay"],
    khoi: ["xu"], san: { fov: 46, hat: 460, xa: 120 },
    async dung(W, K, o) {
      const T = CH.T, NV = L360.NV, cu = NV.cu, { M3, sph, box, flat, star, tor } = cu, { s, c } = W, th = Q[o.th] ? o.th : "kinhbac", d = Q[th];
      const nv = await CH.nhan(o.av, 2.0), PN = await CH.phong(W, [`assets/arena/${th}.webp`], { phong: 1 }), B = taoTrum(T, th);
      nv.g.rotation.y = Math.PI; s.add(nv.g, B.g);
      B.g.position.set(0, 0, -9.5);
      // Sân đấu tròn
      const san = new T.Mesh(new T.CircleGeometry(15, 64), new T.MeshBasicMaterial({ transparent: true, toneMapped: false, map: cu.anhVai(1024, 1024, (x) => { const g = x.createRadialGradient(512, 512, 60, 512, 512, 512); g.addColorStop(0, NV.pha(d.san, "#FFFFFF", 0.3)); g.addColorStop(0.9, d.san); g.addColorStop(1, NV.pha(d.san, "#1A1030", 0.3)); x.fillStyle = g; x.beginPath(); x.arc(512, 512, 508, 0, 7); x.fill(); x.strokeStyle = "rgba(255,255,255,.42)"; [500, 440, 300, 120].forEach((r, i) => { x.lineWidth = i ? 5 : 12; x.beginPath(); x.arc(512, 512, r, 0, 7); x.stroke(); }); for (let i = 0; i < 40; i++) { const a = (i / 40) * 6.283; x.lineWidth = 4; x.beginPath(); x.moveTo(512 + Math.cos(a) * 444, 512 + Math.sin(a) * 444); x.lineTo(512 + Math.cos(a) * 496, 512 + Math.sin(a) * 496); x.stroke(); } }) }));
      san.rotation.x = -Math.PI / 2; san.position.set(0, -0.02, -3.5); san.renderOrder = -30; s.add(san);
      const nen = new T.Mesh(new T.CircleGeometry(46, 48), new T.MeshBasicMaterial({ transparent: true, toneMapped: false, map: cu.anhVai(512, 512, (x) => { const g = x.createRadialGradient(256, 256, 70, 256, 256, 256), c0 = NV.pha(d.san, "#1A1030", 0.18); g.addColorStop(0, c0); g.addColorStop(0.62, c0); g.addColorStop(1, c0 + "00"); x.fillStyle = g; x.fillRect(0, 0, 512, 512); }) })); nen.rotation.x = -Math.PI / 2; nen.position.set(0, -0.06, -4); nen.renderOrder = -31; nen.scale.y = 0.42; s.add(nen);
      const BIEN = 5.4, P = { x: 0, tx: 0, m: 1 + (o.dung || 0), an: 0, st: 0, ba: 0, nem: 0 }, mang = P.m, T0 = 36;
      const TR = { vong: 0, hp: 0, max: 1, x: 0, dau: 0, dn: 2.2, pha: 0, chet: 0, tan: 0 };
      const dat = () => { TR.max = TR.hp = 260 * (1 + 0.4 * TR.vong); };
      dat();
      let dang = 0, con = T0, het = 0;
      const sao = NV.vien(M3(cu.G("saonem", () => flat("saonem2", star(0.36), 0.12)), cu.to("#FFD84A", { phat: 0.45 }))), Sa = [], Da = [], Qu = [];
      const layS = () => { const q = Sa.find((x) => !x.o) || (() => { const m = sao.clone(true); s.add(m); const z = { m }; Sa.push(z); return z; })(); q.o = 1; q.m.visible = true; return q; };
      const vongDo = cu.anhVai(128, 128, (x) => { x.strokeStyle = "#FF2F4F"; x.lineWidth = 12; x.beginPath(); x.arc(64, 64, 54, 0, 7); x.stroke(); x.fillStyle = "rgba(255,47,79,.32)"; x.fill(); });
      const layD = () => { const q = Da.find((x) => !x.o) || (() => { const m = NV.vien(M3(sph(0.62), cu.to(d.dn, { bong: 1, phat: 0.2 }))), v = CH.tam(vongDo, {}); v.rotation.x = -Math.PI / 2; s.add(m, v); const z = { m, v }; Da.push(z); return z; })(); q.o = 1; q.m.visible = q.v.visible = true; return q; };
      const bong = CH.tam("bong", { mau: "#1A1040", mo: 0.45, w: 1.8, h: 1.3 }), bongT = CH.tam("bong", { mau: "#1A1040", mo: 0.5, w: 8, h: 5 }); [bong, bongT].forEach((q) => ((q.rotation.x = -Math.PI / 2), s.add(q)));
      const L = W.lop;
      L.innerHTML = `<div class="ch-tren"><div class="ch-o to"><span>Sát thương</span><b id="cC">0</b></div><div class="ch-gio"><svg viewBox="0 0 44 44"><circle cx="22" cy="22" r="19"/><circle id="cG" cx="22" cy="22" r="19"/></svg><b id="cS"></b></div><div class="ch-o phai" id="cH"></div></div><div class="ch-mang" id="cM"></div><div class="ch-mau"><b id="cT"></b><div><i id="cX"></i></div></div>`;
      const E = (k) => u.$("#" + k, L), eM = E("cM"), eC = E("cC"), eG = E("cG"), eS = E("cS"), eH = E("cH"), eX = E("cX"), eT = E("cT");
      const veM = () => (eM.innerHTML = Array.from({ length: Math.max(mang, P.m) }, (_, i) => `<i class="${i < P.m ? "" : "het"}"></i>`).join(""));
      veM();
      const st0 = (o.luu || {}).st || 0, ban = (o.ban || []).filter((x) => x.u !== o.uid), tenT = () => (eT.textContent = d.ten + (TR.vong ? ` · vòng ${TR.vong + 1}` : ""));
      tenT();
      const veH = () => { const l = ban.filter((x) => x.s > st0 + P.st).sort((a, b) => a.s - b.s); eH.innerHTML = ban.length ? `<span>Hạng</span><b>${l.length + 1}</b><em>${l.length ? `${u.esc(l[0].n)} hơn em ${Math.round(l[0].s - st0 - P.st)}` : "Em đánh mạnh nhất"}</em>` : `<span>Đã hạ</span><b>${TR.vong}</b>`; };
      veH();
      const Z = {
        batdau() { CH.lon(W, `<small>Trùm xuất hiện</small>${d.ten}`, "vang", 1500); CH.am("trong"); setTimeout(() => CH.lon(W, `<span class="ch-tay">${"ontouchstart" in window && innerWidth < 900 ? CH.TRO.trum.hd[0] : CH.TRO.trum.hd[1]}</span>`, "hd", 1500), 1350); setTimeout(() => { if (!het) (dang = 1), CH.am("vao"); }, 2300); },
        het(vi) { if (het) return; het = 1; dang = 2; const t = st0 + P.st; setTimeout(() => Z.xong({ s: P.st, tong: t, luu: { st: t }, vuot: ban.filter((x) => x.s > st0 && x.s < t).map((x) => x.n), loi: vi === "nga" ? "Em đã hết mạng" : vi === "het" ? "Hết giờ trận đấu" : "Hết lượt đánh", dong: [["Trùm đã hạ", TR.vong], ["Tổng sát thương", t.toLocaleString("vi-VN")]] }), vi === "nga" ? 1100 : 800); }
      };
      const dinh = () => { P.m--; veM(); P.an = 1.4; W.rung = 0.6; CH.am("no"); CH.rung(90); nv.nen(-9); eM.classList.remove("rung"); void eM.offsetWidth; eM.classList.add("rung"); W.H.ban({ x: P.x, y: 1.1, z: 0.5 }, 26, { mau: [d.dn, "#FFFFFF"], toc: 7, co: 0.6, loai: "sao", song: 0.6 }); if (P.m <= 0) Z.het("nga"); };
      // Trùm tung đòn: ném thẳng vào chỗ em, rải ba quả, mưa đạn
      const don = () => {
        const kho = TR.vong, k = Math.random();
        const nem = (x, tre, cao) => { const q = layD(); Object.assign(q, { x0: B.g.position.x + (Math.random() < 0.5 ? -2.6 : 2.6), x: kep(x, -BIEN, BIEN), t: -tre, d: Math.max(0.85, 1.35 - kho * 0.09), cao, no: 0 }); };
        if (k < 0.42) nem(P.x, 0, 5); else if (k < 0.75) [-2.6, 0, 2.6].forEach((e, i) => nem(P.x + e, i * 0.12, 5)); else for (let i = 0; i < 4 + Math.min(3, kho); i++) nem((Math.random() * 2 - 1) * BIEN, i * 0.24, 9);
        TR.ha = 0.7; B.da.uniforms.uMap.value = B.A[2]; CH.am("trong");
      };
      W._trum = { P, Da, TR, BIEN };
      W.buoc = (dt, t, dt0) => {
        const lai = K.phai - K.trai; K.lay();
        if (dang === 1) { if (lai) P.tx = P.x + lai * 1.6; else if (K.cx != null && !K.cham) P.tx = ((K.cx / W.w) * 2 - 1) * (BIEN + 1.4); else if (K.dx) P.tx += (K.dx / W.w) * 17; }
        K.dx = 0; P.tx = kep(P.tx, -BIEN, BIEN);
        const x0 = P.x; P.x += kep((P.tx - P.x) * 9 * dt, -11 * dt, 11 * dt); const vx = (P.x - x0) / Math.max(dt, 0.001);
        P.an = Math.max(0, P.an - dt); P.ba = Math.max(0, P.ba - dt);
        /* Trùm */
        if (!TR.chet) {
          TR.pha += dt * (0.62 + TR.vong * 0.12);
          TR.x = Math.sin(TR.pha) * 3.6 + Math.sin(TR.pha * 2.3) * 1.0;
          if (dang === 1 && (TR.dn -= dt) <= 0) { don(); TR.dn = Math.max(1.05, 2.3 - TR.vong * 0.22) + Math.random() * 0.5; }
        } else if ((TR.chet += dt) > 1.5) { TR.chet = 0; TR.vong++; dat(); tenT(); B.th2.visible = true; B.tay.forEach((h) => (h.visible = true)); TR.vao = 1; CH.lon(W, `<small>Vòng ${TR.vong + 1}</small>${d.ten} mạnh hơn!`, "", 1300); CH.am("trong"); }
        TR.vao = duoi(TR.vao == null ? 1 : TR.vao, 0, 3, dt);
        B.g.position.x = dang === 0 ? 0 : duoi(B.g.position.x, TR.x, 6, dt);
        B.g.scale.setScalar((0.92 + TR.vong * 0.05) * (1 - TR.vao * 0.9));
        TR.dau = Math.max(0, TR.dau - dt); TR.ha = Math.max(0, (TR.ha || 0) - dt);
        if (!TR.ha) B.da.uniforms.uMap.value = B.A[TR.dau > 0 ? 1 : 0];
        const tho = Math.sin(t * 3.1); B.th2.scale.set(1 - tho * 0.018 + TR.dau * 0.25, 1 + tho * 0.028 - TR.dau * 0.3, 1 - tho * 0.018 + TR.dau * 0.25); B.th2.position.y = 0.25 + Math.abs(Math.sin(t * 2.2)) * 0.28; B.th2.rotation.set(TR.ha ? 0.12 : 0, kep((P.x - B.g.position.x) * 0.05, -0.4, 0.4), Math.sin(t * 2.2) * 0.05);
        B.tay.forEach((h, i) => { const n = TR.ha > 0 ? muot(kep(TR.ha / 0.7, 0, 1)) : 0; h.position.set(h.s * (3.3 + Math.sin(t * 1.9 + i) * 0.2), 2.6 + Math.sin(t * 2.6 + i * 2) * 0.35 + n * 2.6, 0.9 + (1 - n) * (TR.ha > 0 ? 1.8 : 0)); h.rotation.set(TR.ha > 0 ? 0.5 - n * 1.1 : 0.15, 0, h.s * (-0.35 + n * 0.5) + Math.sin(t * 3 + i) * 0.1); });
        bongT.position.set(B.g.position.x, 0.02, -9.3);
        /* Em ném sao */
        if (dang === 1 && !TR.chet && (P.nem -= dt) <= 0) {
          P.nem = P.ba > 0 ? 0.2 : 0.29; P.vung = 0.26; CH.am("tich");
          (P.ba > 0 ? [-0.7, 0, 0.7] : [0]).forEach((e) => { const q = layS(); Object.assign(q, { x: P.x + 0.3, y: 2.0, z: -0.4, vx: e * 3.2, t: 0 }); });
        }
        P.vung = Math.max(0, (P.vung || 0) - dt);
        for (const q of Sa) if (q.o) {
          q.t += dt; q.z -= 24 * dt; q.x += q.vx * dt; q.y = 2.0 + Math.sin(kep(q.t / 0.38, 0, 1) * Math.PI) * 1.1 + q.t * 2.4;
          q.m.position.set(q.x, q.y, q.z); q.m.rotation.set(0.3, 0, t * 16);
          if (q.z < -7.9) {
            q.o = 0; q.m.visible = false;
            if (!TR.chet && Math.abs(q.x - B.g.position.x) < 2.5 * B.g.scale.x) {
              const manh = Math.abs(q.x - B.g.position.x) < 0.75, n = manh ? 16 : 10; P.st += n; TR.hp -= n; TR.dau = 0.14; CH.am("trung"); CH.nay(W, n, q.x, q.y + 0.6, manh ? "vang to" : "", -7.4); W.H.ban({ x: q.x, y: q.y, z: -7.2 }, manh ? 14 : 7, { mau: ["#FFD84A", "#FFFFFF"], toc: 6, co: 0.6, loai: "sao", song: 0.4 }); if (manh) W.rung = Math.max(W.rung, 0.12);
              if (TR.hp <= 0 && !TR.chet) { TR.chet = 0.01; W.rung = 1; B.th2.visible = false; B.tay.forEach((h) => (h.visible = false)); CH.am("no"); CH.am("thuong"); CH.lon(W, "Hạ trùm!", "vang", 1200); const X = B.g.position.x; W.H.ban({ x: X, y: 3.4, z: -9 }, 90, { mau: [d.mau, d.bung, "#FFD84A", "#FFFFFF"], toc: 13, co: 1.3, loai: "sao", song: 1.1, vz: 8 }); W.H.ban({ x: X, y: 3, z: -8.5 }, 30, { mau: "#FFFFFF", toc: 6, co: 2.6, loai: "khoi", song: 0.9, no: 1 }); P.st += 60; for (const z of Da) if (z.o) (z.o = 0), (z.m.visible = z.v.visible = false); for (let i = 0; i < 1; i++) Qu.push(roi(X)); }
            }
          }
        }
        /* Đạn của trùm: vòng đỏ báo chỗ rơi */
        for (const q of Da) if (q.o) {
          q.t += dt; const k = q.t / q.d; q.m.visible = k > 0; q.v.visible = k > -0.6;
          if (k > 0 && k < 1) { q.m.position.set(tron(q.x0, q.x, k), tron(4.4, 0.6, k) + Math.sin(k * Math.PI) * q.cao * 0.75, tron(-8.4, 0, k)); q.m.rotation.x += dt * 7; }
          q.v.position.set(q.x, 0.03, 0); const r = 1.0 + (1 - kep(k, 0, 1)) * 1.5; q.v.scale.set(r * 1.7, r * 1.7, 1); q.v.material.opacity = 0.35 + 0.6 * kep(k, 0, 1);
          if (k >= 1) { q.o = 0; q.m.visible = q.v.visible = false; CH.am("dat"); W.rung = Math.max(W.rung, 0.12); W.H.ban({ x: q.x, y: 0.3, z: 0.2 }, 14, { mau: [d.dn, "#FFFFFF"], goc: 1.57, xoe: 2.8, toc: 5, co: 0.6, loai: "sang", song: 0.45 }); if (dang === 1 && P.an <= 0 && Math.abs(P.x - q.x) < 1.05) dinh(); }
        }
        /* Quà rơi: ném ba sao một lúc */
        for (const q of Qu) if (!q.het) { q.t += dt; q.g.position.set(tron(q.x0, q.x, kep(q.t, 0, 1)), q.t < 1 ? 4 + Math.sin(q.t * Math.PI) * 3 - q.t * 3.2 : 0.8 + Math.sin(t * 4) * 0.12, tron(-9, 0, kep(q.t, 0, 1))); q.g.rotation.y = t * 2.4; if (q.t > 1 && Math.abs(P.x - q.x) < 1.2) { q.het = 1; s.remove(q.g); P.ba = 6; P.nem = 0; CH.am("thuong"); CH.lon(W, "Ném ba sao!", "xanh", 900); W.H.ban({ x: q.x, y: 1, z: 0.3 }, 20, { mau: ["#FFD84A", "#FF82B4", "#FFFFFF"], toc: 6, co: 0.5, loai: "sao", song: 0.6 }); } if (q.t > 7) (q.het = 1), s.remove(q.g); }
        /* Em */
        nv.g.position.set(P.x, 0, 0); nv.g.rotation.y = duoi(nv.g.rotation.y, Math.PI - kep(vx * 0.09, -0.9, 0.9), 12, dt);
        P.pha = (P.pha || 0) + dt * (4 + Math.abs(vx) * 1.5);
        if (dang === 2) P.m > 0 ? nv.vuiMung(t) : nv.buon(t); else if (Math.abs(vx) > 1.2) nv.chay(P.pha, kep(Math.abs(vx) / 9, 0.35, 1)); else nv.dung(t);
        if (P.vung > 0 && dang === 1) { const k = 1 - P.vung / 0.26; nv.d.arms[1].rotation.set(tron(-2.9, -0.5, k), 0, 0.2); nv.d.kt[1].rotation.set(tron(-1.4, -0.1, k), 0, 0); }
        nv.gio(-vx * 0.09, 0); nv.g.visible = P.an <= 0 || Math.sin(t * 34) > -0.3; nv.buoc(t, dt);
        bong.position.set(P.x, 0.02, 0.05);
        const cy = 4.9, ny = 2.75; c.position.set(P.x * 0.42, cy, W.w / W.h < 0.8 ? 13.5 : 8.8); c.lookAt(P.x * 0.24, ny, -8); c.rotation.z += kep(-vx * 0.0018, -0.02, 0.02);
        PN.chan(0.16, 0.5 + (cy - ny) / (c.position.z + 8) / (2 * Math.tan((c.fov * Math.PI) / 360)) - 0.03, 0.5 + P.x * 0.01);
        CH.so(eC, P.st); eX.style.width = kep(TR.hp / TR.max, 0, 1) * 100 + "%";
        if (dang === 1) { con -= dt0; if (o.het) con = Math.min(con, o.het()); eG.style.strokeDashoffset = 119.4 * (1 - kep(con / T0, 0, 1)); eS.parentNode.classList.toggle("gap", con < 6); if (con <= 0) Z.het(o.het && o.het() <= 0.5 ? "het" : "gio"); }
        CH.so(eS, Math.max(0, Math.ceil(con)));
        if ((Z.k = (Z.k || 0) + 1) % 15 === 1) veH();
      };
      const roi = (x) => { const g = new T.Group(); g.add(M3(box(0.9, 0.8, 0.9, 0.1), "#B47BFF", [0, 0, 0]), M3(box(0.98, 0.18, 0.98, 0.04), "#FFD84A", [0, 0.02, 0]), M3(box(0.18, 0.86, 0.98, 0.04), "#FFD84A", [0, 0, 0])); const n = NV.TP.no3({ body: g }, "#FFD84A", [0, 0.52, 0], 0.32); NV.vien(g); s.add(g); return { g, x0: x, x: kep(x * 0.6 + (Math.random() - 0.5) * 4, -4.4, 4.4), t: 0 }; };
      return Z;
    }
  };
})();
