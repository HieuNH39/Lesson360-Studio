/* 360° Arena – chủ đề: ảnh nền 3D (assets/arena), hiệu ứng rơi/bay, bảng màu và nhạc nền (tự soạn; "Jingle Bells" 1857 đã hết bản quyền). */
(function () {
  const L360 = window.L360;
  const u = L360.u;
  const CD = {};
  // c: hai màu chính; fx: hiệu ứng
  CD.LS = [
    ["vutru", "Trạm không gian", ["#22D3EE", "#3B82F6"], "sao"],
    ["tet", "Tết Nguyên đán", ["#FFD34D", "#FF8A3D"], "hoa"],
    ["noel", "Giáng sinh", ["#FF6B6B", "#22C55E"], "tuyet"],
    ["fpt", "FPT", ["#FF8A3D", "#22C55E"], "giay"],
    ["kinhbac", "Kinh Bắc", ["#FFC857", "#F472A8"], "sen"],
    ["trungthu", "Trung thu", ["#FFD34D", "#EC4899"], "den"],
    ["bien", "Đại dương", ["#5EEAD4", "#38BDF8"], "bong"],
    ["rung", "Rừng xanh", ["#FDE047", "#4ADE80"], "dom"],
    ["aicap", "Ai Cập cổ đại", ["#FFD166", "#38BDF8"], "cat"],
    ["neon", "Thành phố neon", ["#F0ABFC", "#22D3EE"], "neon"]
  ].map(([id, ten, c, fx]) => ({ id, ten, c, fx }));
  CD.get = (id) => CD.LS.find((x) => x.id === id) || CD.LS[0];
  CD.thumb = (id) => `assets/arena/${id}-nho.webp`;

  /* ---------- Hiệu ứng ---------- */
  const calm = () => window.matchMedia && matchMedia("(prefers-reduced-motion:reduce)").matches;
  const FX = {
    sao: { n: 26, c: ["#FFFFFF", "#BFE9FF", "#FDE68A"], sh: "sao", vy: 0, tw: 1 },
    hoa: { n: 34, c: ["#FFC2D6", "#F77FA6", "#FFE27A"], sh: "canh", vy: 38, sw: 26 },
    tuyet: { n: 60, c: ["#FFFFFF"], sh: "tron", vy: 42, sw: 18 },
    giay: { n: 30, c: ["#F37021", "#1FA35B", "#2F7DE1", "#FFFFFF"], sh: "vuong", vy: 46, sw: 20 },
    sen: { n: 18, c: ["#F9A8C9", "#F472A8", "#FFE3A1"], sh: "canh", vy: 24, sw: 30 },
    den: { n: 14, c: ["#FFB347", "#FF8A5C", "#FFD166"], sh: "den", vy: -24, sw: 16 },
    bong: { n: 28, c: ["#D9F6FF"], sh: "bong", vy: -44, sw: 14 },
    dom: { n: 30, c: ["#FFF9A8", "#D9F99D"], sh: "sang", vy: -8, sw: 30, tw: 1 },
    cat: { n: 34, c: ["#FFE3A1", "#FFD18A"], sh: "tron", vy: 6, sw: 8, vx: 60, nho: 1 },
    neon: { n: 26, c: ["#22D3EE", "#EC4899", "#FACC15"], sh: "vach", vy: -70, sw: 0 }
  };
  let cv = null, raf = 0;
  function fx(name) {
    cancelAnimationFrame(raf);
    if (cv) (cv.remove(), (cv = null));
    const f = FX[name];
    if (!f || calm()) return;
    cv = document.createElement("canvas");
    cv.className = "cd-fx";
    document.body.prepend(cv);
    const x = cv.getContext("2d");
    let W, H, last = 0;
    const size = () => {
      const d = Math.min(1.5, devicePixelRatio || 1);
      W = innerWidth;
      H = innerHeight;
      cv.width = W * d;
      cv.height = H * d;
      x.setTransform(d, 0, 0, d, 0, 0);
    };
    size();
    window.addEventListener("resize", size);
    const n = Math.round(f.n * Math.min(1.5, Math.max(0.5, (W * H) / 900000)));
    const P = Array.from({ length: n }, (_, i) => ({ x: Math.random() * W, y: Math.random() * H, r: (f.nho ? 1 : 3) + Math.random() * (f.nho ? 2 : 6), c: f.c[i % f.c.length], a: Math.random() * 6.28, v: 0.6 + Math.random() * 0.8 }));
    const my = cv;
    const loop = (t) => {
      if (my !== cv) return window.removeEventListener("resize", size);
      raf = requestAnimationFrame(loop);
      if (document.hidden || t - last < 30) return;
      const dt = Math.min(0.06, (t - last) / 1000);
      last = t;
      x.clearRect(0, 0, W, H);
      P.forEach((p) => {
        p.a += dt * p.v;
        p.y += (f.vy || 0) * p.v * dt;
        p.x += ((f.vx || 0) + Math.sin(p.a) * (f.sw || 0)) * dt;
        if (p.y > H + 20) p.y = -20;
        if (p.y < -30) p.y = H + 20;
        if (p.x > W + 20) p.x = -20;
        x.globalAlpha = f.tw ? 0.3 + 0.7 * Math.abs(Math.sin(p.a * 1.3)) : f.sh === "bong" ? 0.5 : 0.85;
        x.fillStyle = x.strokeStyle = p.c;
        x.save();
        x.translate(p.x, p.y);
        x.beginPath();
        if (f.sh === "tron") (x.arc(0, 0, p.r * 0.6, 0, 6.29), x.fill());
        else if (f.sh === "sang") ((x.shadowColor = p.c), (x.shadowBlur = 12), x.arc(0, 0, p.r * 0.4, 0, 6.29), x.fill());
        else if (f.sh === "bong") ((x.lineWidth = 1.4), x.arc(0, 0, p.r * 1.3, 0, 6.29), x.stroke(), x.beginPath(), x.arc(-p.r * 0.45, -p.r * 0.45, p.r * 0.28, 0, 6.29), x.fill());
        else if (f.sh === "canh") (x.rotate(p.a), x.ellipse(0, 0, p.r * 1.2, p.r * (0.35 + 0.4 * Math.abs(Math.sin(p.a * 1.7))), 0, 0, 6.29), x.fill());
        else if (f.sh === "vuong") (x.rotate(p.a), x.fillRect(-p.r * 0.7, -p.r * 0.7 * Math.sin(p.a * 2), p.r * 1.4, p.r * 1.4 * Math.sin(p.a * 2)));
        else if (f.sh === "vach") x.fillRect(0, 0, 2, p.r * 5);
        else if (f.sh === "den") ((x.shadowColor = "#FF9A3C"), (x.shadowBlur = 18), x.moveTo(-p.r, -p.r * 1.3), x.lineTo(p.r, -p.r * 1.3), x.lineTo(p.r * 0.7, p.r * 1.2), x.lineTo(-p.r * 0.7, p.r * 1.2), x.fill());
        else { for (let k = 0; k < 8; k++) { const a = (k * Math.PI) / 4, q = k % 2 ? p.r * 0.25 : p.r * 0.9; x.lineTo(Math.cos(a) * q, Math.sin(a) * q); } x.fill(); }
        x.restore();
      });
    };
    raf = requestAnimationFrame(loop);
  }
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
    const d = document.documentElement;
    d.dataset.cd = q ? "" : t.id;
    d.style.setProperty("--cd1", q ? "#22D3EE" : t.c[0]);
    d.style.setProperty("--cd2", q ? "#3B82F6" : t.c[1]);
    d.style.setProperty("--cdi", q ? "none" : `url(${new URL(`assets/arena/${t.id}.webp`, location.href)})`);
    d.style.setProperty("--cdd", q ? "none" : `url(${new URL(`assets/arena/${t.id}-doc.webp`, location.href)})`);
    d.classList.toggle("cd-on", !q);
    fx(q ? "" : t.fx);
    return t;
  };

  /* ---------- Nhạc nền ---------- */
  /* Mỗi chủ đề một bản riêng (assets/nhac, soạn bằng tools/nhac). Tệp dài hơn vòng lặp một chút ở hai đầu nên lặp không bị hở. Số là độ dài một vòng, tính bằng giây. */
  const NH = { kinhbac: 78.36735, vutru: 67.36842, tet: 60.0, noel: 40.85106, fpt: 60.95238, trungthu: 64.0, bien: 71.11111, rung: 66.2069, aicap: 72.45283, neon: 62.95082 };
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
    const n = ++lan, k = NH[id] ? id : "vutru";
    CD.playing = k;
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
