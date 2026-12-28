/* 360° Arena – lớp cũ của chủ đề (L360.CD), giữ cho các trang và phiên cũ khỏi vỡ. Danh mục, ảnh, bảng màu lấy từ js/core/canh.js;
   mã chủ đề cũ (tet, noel, kinhbac…) tự đổi sang thế giới mới gần nhất. Trang mới nên gọi thẳng L360.Canh và L360.AN. */
(function () {
  const L360 = window.L360;
  const u = L360.u;
  const Canh = L360.Canh;
  const CD = {};
  const doi = (x) => ({ id: x.id, ten: x.ten, c: [x.mau.nhan, x.mau.nhan2], fx: "", mau: x.mau, khu: x.khu });
  CD.LS = Canh.ds("nhip").map(doi);
  const MOI = {};
  CD.get = (id) => { const x = Canh.get(id); return MOI[x.id] || (MOI[x.id] = CD.LS.find((y) => y.id === x.id) || doi(x)); };
  CD.thumb = (id) => Canh.anh(id, "the");

  /* ---------- Pháo giấy ---------- */
  const calm = () => window.matchMedia && matchMedia("(prefers-reduced-motion:reduce)").matches;
  // Pháo giấy nổ từ một điểm trên màn hình
  CD.no = (px, py, n = 50, cs) => {
    if (calm()) return;
    const c = document.createElement("canvas"), d = Math.min(1.5, devicePixelRatio || 1);
    c.className = "cd-bst";
    c.style.cssText = "width:100%;height:100%";
    document.body.append(c);
    const x = c.getContext("2d"), W = innerWidth, H = innerHeight, cl = cs || ["#FFD84A", "#FF7A2E", "#4C97FF", "#33DDB9", "#FF82B4", "#B47BFF", "#FFFFFF"];
    c.width = W * d;
    c.height = H * d;
    x.scale(d, d);
    const P = Array.from({ length: n }, (_, i) => { const a = -Math.PI / 2 + (Math.random() - 0.5) * 1.9, v = H * (0.55 + Math.random() * 0.95); return { x: px, y: py, vx: Math.cos(a) * v * 0.8 + W * 0.06, vy: Math.sin(a) * v, a: Math.random() * 6, w: 4 + Math.random() * 9, c: cl[i % cl.length], r: 6 + Math.random() * 8, k: i % 4 }; });
    const t0 = performance.now();
    let l = t0;
    const f = (t) => {
      const q = Math.min(0.04, (t - l) / 1000), s = (t - t0) / 1000;
      l = t;
      x.clearRect(0, 0, W, H);
      x.globalAlpha = Math.max(0, Math.min(1, (2.2 - s) * 2));
      P.forEach((p) => {
        p.vy += H * 1.5 * q;
        const k = Math.pow(0.22, q);
        p.vx *= k;
        if (p.vy > H * 0.34) p.vy = H * 0.34;
        p.x += (p.vx + Math.sin(s * 5 + p.a) * 26) * q;
        p.y += p.vy * q;
        p.a += p.w * q;
        x.save();
        x.translate(p.x, p.y);
        x.rotate(p.a);
        x.scale(1, Math.cos(p.a * 1.7));
        x.fillStyle = p.c;
        x.beginPath();
        if (p.k === 0) x.arc(0, 0, p.r * 0.5, 0, 6.3);
        else if (p.k === 1) for (let i = 0; i < 10; i++) { const b = (i * Math.PI) / 5, g = i % 2 ? p.r * 0.34 : p.r * 0.8; x.lineTo(Math.cos(b) * g, Math.sin(b) * g); }
        else x.roundRect ? x.roundRect(-p.r / 2, -p.r * 0.32, p.r, p.r * 0.64, 2) : x.rect(-p.r / 2, -p.r * 0.32, p.r, p.r * 0.64);
        x.fill();
        x.restore();
      });
      s < 2.2 ? requestAnimationFrame(f) : c.remove();
    };
    requestAnimationFrame(f);
  };
  // Pháo giấy mừng (đúng, về đích)
  CD.burst = (n = 60, cs) => {
    if (calm()) return;
    const c = document.createElement("canvas");
    c.className = "cd-bst";
    document.body.append(c);
    const x = c.getContext("2d"), W = (c.width = innerWidth), H = (c.height = innerHeight), cl = cs || ["#FACC15", "#22D3EE", "#F43F5E", "#22C55E", "#A78BFA"];
    const P = Array.from({ length: n }, (_, i) => ({ x: W * (i % 2 ? 0.08 : 0.92), y: H * 0.75, vx: (i % 2 ? 1 : -1) * (W * 0.25 + Math.random() * W * 0.75), vy: -H * (0.7 + Math.random() * 0.9), a: Math.random() * 6, c: cl[i % cl.length], r: 5 + Math.random() * 7 }));
    let t0 = performance.now(), l = t0;
    const f = (t) => {
      const d = Math.min(0.05, (t - l) / 1000);
      l = t;
      x.clearRect(0, 0, W, H);
      P.forEach((p) => {
        p.vy += H * 1.9 * d;
        p.vx *= 0.985;
        p.x += p.vx * d;
        p.y += p.vy * d;
        p.a += d * 8;
        x.save();
        x.translate(p.x, p.y);
        x.rotate(p.a);
        x.fillStyle = p.c;
        x.fillRect(-p.r / 2, (-p.r / 2) * Math.sin(p.a), p.r, p.r * Math.sin(p.a));
        x.restore();
      });
      t - t0 < 2600 ? requestAnimationFrame(f) : c.remove();
    };
    requestAnimationFrame(f);
  };

  /* ---------- Áp chủ đề ---------- */
  let cur = "";
  CD.apply = (id, { calm: q } = {}) => {
    const t = CD.get(id), k = t.id + (q ? "-" : "");
    if (k === cur) return t;
    cur = k;
    const d = document.documentElement, url = (l) => `url("${new URL(Canh.anh(t.id, l), location.href)}")`;
    d.dataset.cd = q ? "" : t.id;
    d.style.setProperty("--cd1", q ? "#22D3EE" : t.c[0]);
    d.style.setProperty("--cd2", q ? "#3B82F6" : t.c[1]);
    d.style.setProperty("--cdi", q ? "none" : url("nen"));
    d.style.setProperty("--cdd", q ? "none" : url("doc"));
    d.classList.toggle("cd-on", !q);
    return t;
  };

  /* ---------- Nhạc nền ---------- */
  /* Mỗi chủ đề một bản riêng (assets/nhac, soạn bằng tools/nhac). Tệp dài hơn vòng lặp một chút ở hai đầu nên lặp không bị hở. Số là độ dài một vòng, tính bằng giây. */
  const NH = { kinhbac: 78.36735, vutru: 67.36842, tet: 60.0, noel: 40.85106, fpt: 60.95238, trungthu: 64.0, bien: 71.11111, rung: 66.2069, aicap: 72.45283, neon: 62.95082 };
  // Chủ đề mới mượn tạm bản nhạc cũ gần nhất khi trang chưa nạp js/core/amnhac.js
  const MUON = { phoden: "kinhbac", gatroi: "vutru", domdom: "rung", vinhdem: "bien", sanhe: "fpt", chuyentau: "trungthu", hoanglien: "rung", caythan: "rung", dentroi: "trungthu", vucsau: "bien" };
  let ac = null, out = null, lan = 0;
  const kho = {};
  const tai = (id) =>
    kho[id] ||
    (kho[id] = fetch(`assets/nhac/${id}.mp3?v=1`)
      .then((x) => { if (!x.ok) throw new Error("Không tải được nhạc"); return x.arrayBuffer(); })
      .then((b) => new Promise((ok, no) => ac.decodeAudioData(b, ok, no)))
      .catch((e) => { delete kho[id]; throw e; }));
  CD.music = (id, vol = 0.5) => {
    CD.stop();
    if (L360.AN && L360.AN.phat) { CD.playing = CD.get(id).id; return L360.AN.phat(CD.playing, { to: vol }); }
    const n = ++lan, k = NH[id] ? id : MUON[CD.get(id).id] || "vutru";
    CD.playing = CD.get(id).id;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!ac) ac = new AC();
      if (ac.state === "suspended") ac.resume();
      const g = (out = ac.createGain());
      g.gain.value = 0;
      g.connect(ac.destination);
      tai(k).then((b) => {
        if (n !== lan) return;
        Object.keys(kho).forEach((x) => x !== k && delete kho[x]); // mỗi lúc chỉ giữ một bản trong bộ nhớ
        const s = ac.createBufferSource();
        s.buffer = b;
        s.loop = true;
        s.loopStart = 0.2;
        s.loopEnd = 0.2 + NH[k];
        s.connect(g);
        g.src = s;
        s.start(0, 0.2);
        g.gain.setTargetAtTime(g.vol || vol, ac.currentTime, 0.25);
        g.on = 1;
      }).catch((e) => console.warn(e));
    } catch (e) {
      CD.playing = "";
      console.warn(e);
    }
  };
  CD.stop = () => {
    lan++;
    if (CD.playing && L360.AN && L360.AN.dung) L360.AN.dung({ ra: 500 });
    CD.playing = "";
    if (!out) return;
    const o = out;
    out = null;
    o.gain.cancelScheduledValues(ac.currentTime);
    o.gain.setTargetAtTime(0, ac.currentTime, 0.12);
    setTimeout(() => { try { o.src && o.src.stop(); } catch (e) {} o.disconnect(); }, 700);
  };
  CD.volume = (v) => { if (out) ((out.vol = v), out.on && out.gain.setTargetAtTime(v, ac.currentTime, 0.1)); };
  document.addEventListener("visibilitychange", () => ac && CD.playing && (document.hidden && document.documentElement.classList.contains("arena-play") ? ac.suspend() : ac.resume()));
  L360.CD = CD;
})();
