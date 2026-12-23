/* 360° Arena – chủ đề: ảnh nền 3D (assets/arena), hiệu ứng rơi/bay, bảng màu và nhạc nền tổng hợp bằng Web Audio (tự soạn; "Jingle Bells" 1857 đã hết bản quyền). */
(function () {
  const L360 = window.L360;
  const u = L360.u;
  const CD = {};
  // c: hai màu chính; fx: hiệu ứng; m: nhạc
  CD.LS = [
    ["vutru", "Trạm không gian", ["#22D3EE", "#3B82F6"], "sao", { bpm: 112, k: 57, sc: "min", pr: [0, 5, 2, 6], ld: "square", s: 3 }],
    ["tet", "Tết Nguyên đán", ["#FFD34D", "#FF8A3D"], "hoa", { bpm: 124, k: 62, sc: "ngu", pr: [0, 3, 4, 0], ld: "tranh", s: 11, dr: "trong" }],
    ["noel", "Giáng sinh", ["#FF6B6B", "#22C55E"], "tuyet", { bpm: 168, k: 67, sc: "maj", pr: [0, 0, 0, 0, 3, 0, 1, 4], ld: "chuong", mel: "jb", dr: "luc" }],
    ["fpt", "FPT", ["#FF8A3D", "#22C55E"], "giay", { bpm: 126, k: 60, sc: "maj", pr: [0, 4, 5, 3], ld: "square", s: 21 }],
    ["kinhbac", "Kinh Bắc", ["#FFC857", "#F472A8"], "sen", { bpm: 88, k: 62, sc: "ngu", pr: [0, 4, 3, 0], ld: "sao", s: 5, dr: "phach" }],
    ["trungthu", "Trung thu", ["#FFD34D", "#EC4899"], "den", { bpm: 116, k: 60, sc: "ngu", pr: [0, 5, 3, 4], ld: "tranh", s: 29, dr: "trong" }],
    ["bien", "Đại dương", ["#5EEAD4", "#38BDF8"], "bong", { bpm: 92, k: 65, sc: "maj", pr: [0, 5, 3, 4], ld: "chuong", s: 8, dr: "nhe" }],
    ["rung", "Rừng xanh", ["#FDE047", "#4ADE80"], "dom", { bpm: 104, k: 67, sc: "maj", pr: [0, 3, 5, 4], ld: "sao", s: 14, dr: "nhe" }],
    ["aicap", "Ai Cập cổ đại", ["#FFD166", "#38BDF8"], "cat", { bpm: 108, k: 62, sc: "aicap", pr: [0, 1, 0, 6], ld: "sao", s: 17, dr: "trong" }],
    ["neon", "Thành phố neon", ["#F0ABFC", "#22D3EE"], "neon", { bpm: 118, k: 57, sc: "min", pr: [0, 5, 6, 4], ld: "saw", s: 33 }]
  ].map(([id, ten, c, fx, m]) => ({ id, ten, c, fx, m }));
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
  const SC = { maj: [0, 2, 4, 5, 7, 9, 11], min: [0, 2, 3, 5, 7, 8, 10], ngu: [0, 2, 4, 7, 9], aicap: [0, 1, 4, 5, 7, 8, 11] };
  // Jingle Bells (J. L. Pierpont, 1857), điệp khúc: [nốt, số phách]
  const JB = [[4, 1], [4, 1], [4, 2], [4, 1], [4, 1], [4, 2], [4, 1], [7, 1], [0, 1.5], [2, 0.5], [4, 4], [5, 1], [5, 1], [5, 1.5], [5, 0.5], [5, 1], [4, 1], [4, 1], [4, 0.5], [4, 0.5], [4, 1], [2, 1], [2, 1], [4, 1], [2, 2], [7, 2], [4, 1], [4, 1], [4, 2], [4, 1], [4, 1], [4, 2], [4, 1], [7, 1], [0, 1.5], [2, 0.5], [4, 4], [5, 1], [5, 1], [5, 1.5], [5, 0.5], [5, 1], [4, 1], [4, 1], [4, 0.5], [4, 0.5], [7, 1], [7, 1], [5, 1], [2, 1], [0, 4]];
  let ac = null, out = null, tm = 0, song = null, step = 0, nt = 0;
  const hz = (m) => 440 * Math.pow(2, (m - 69) / 12);
  const rnd = (s) => () => ((s = (s * 16807) % 2147483647), s / 2147483647);
  function compose(m) {
    const sc = SC[m.sc], L = sc.length, dg = (d) => m.k + sc[((d % L) + L) % L] + 12 * Math.floor(d / L);
    const lead = {}, N = m.pr.length * 16 * (m.mel ? 1 : 2);
    if (m.mel) {
      let p = 0;
      JB.forEach(([n, b]) => ((lead[p] = [m.k + n, b * 4]), (p += b * 4)));
      return { lead, N: p, dg, m };
    }
    // Hai câu nhạc 4 ô, câu sau nhắc lại câu trước rồi kết về chủ âm
    const r = rnd(m.s * 7919 + 1), RH = [[0, 4, 6, 8, 12], [0, 2, 4, 8, 10, 12], [0, 6, 8, 12, 14], [0, 4, 8, 10, 12, 14]];
    let d = L;
    const bars = [];
    for (let b = 0; b < m.pr.length; b++) {
      const h = RH[Math.floor(r() * RH.length)];
      bars.push(h.map((s, i) => {
        d += [-2, -1, -1, 1, 1, 2][Math.floor(r() * 6)];
        d = Math.max(L - 2, Math.min(L * 2 + 1, d));
        if (i === 0) d = m.sc === "ngu" ? d : L + ((m.pr[b] + [0, 2, 4][Math.floor(r() * 3)]) % L);
        return [s, d, (h[i + 1] || 16) - s];
      }));
    }
    for (let k = 0; k < 2; k++) bars.forEach((B, b) => {
      const endd = k === 1 && b === bars.length - 1;
      (endd ? [[0, L + 2, 4], [4, L + 1, 4], [8, L, 8]] : B).forEach(([s, x, l]) => (lead[(k * bars.length + b) * 16 + s] = [dg(x), l]));
    });
    return { lead, N, dg, m };
  }
  const env = (t, a, d, v) => {
    const g = ac.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(v, t + a);
    g.gain.exponentialRampToValueAtTime(0.0001, t + a + d);
    g.connect(out);
    return g;
  };
  const osc = (ty, f, t, d, g, det = 0) => {
    const o = ac.createOscillator();
    o.type = ty;
    o.frequency.value = f;
    o.detune.value = det;
    o.connect(g);
    o.start(t);
    o.stop(t + d + 0.05);
    return o;
  };
  const LD = {
    square: (f, t, d) => { const g = env(t, 0.006, Math.max(0.14, d * 0.9), 0.07); osc("square", f, t, d, g); osc("triangle", f * 2, t, d, g); },
    saw: (f, t, d) => { const lp = ac.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.setValueAtTime(3200, t); lp.frequency.exponentialRampToValueAtTime(700, t + d + 0.1); lp.connect(env(t, 0.01, d + 0.15, 0.085)); osc("sawtooth", f, t, d + 0.15, lp, 6); osc("sawtooth", f, t, d + 0.15, lp, -6); },
    chuong: (f, t, d) => { const g = env(t, 0.004, 1.1, 0.13); osc("sine", f * 2, t, 1.1, g); osc("sine", f * 5.4, t, 0.3, env(t, 0.002, 0.25, 0.035)); },
    tranh: (f, t, d) => { const g = env(t, 0.003, 0.85, 0.16); const o = osc("triangle", f, t, 0.9, g); o.frequency.setValueAtTime(f * 1.03, t); o.frequency.exponentialRampToValueAtTime(f, t + 0.05); osc("sawtooth", f * 2, t, 0.2, env(t, 0.002, 0.18, 0.03)); },
    sao: (f, t, d) => { const g = env(t, 0.06, d + 0.12, 0.15), o = osc("sine", f, t, d + 0.2, g), v = ac.createOscillator(), vg = ac.createGain(); v.frequency.value = 5.4; vg.gain.value = f * 0.011; v.connect(vg); vg.connect(o.frequency); v.start(t + 0.12); v.stop(t + d + 0.25); osc("triangle", f * 2, t, d + 0.2, env(t, 0.06, d + 0.1, 0.022)); }
  };
  let nb = null;
  const noise = (t, d, v, hp) => {
    if (!nb) { nb = ac.createBuffer(1, ac.sampleRate * 0.4, ac.sampleRate); const a = nb.getChannelData(0); for (let i = 0; i < a.length; i++) a[i] = Math.random() * 2 - 1; }
    const s = ac.createBufferSource(), f = ac.createBiquadFilter();
    s.buffer = nb;
    f.type = "highpass";
    f.frequency.value = hp;
    s.connect(f);
    f.connect(env(t, 0.001, d, v));
    s.start(t);
    s.stop(t + d + 0.05);
  };
  const kick = (t, v = 0.34, f = 130) => { const o = osc("sine", f, t, 0.2, env(t, 0.002, 0.17, v)); o.frequency.exponentialRampToValueAtTime(42, t + 0.12); };
  const DR = {
    pop: (s, t) => { s % 8 === 0 && kick(t); s % 16 === 8 && noise(t, 0.13, 0.13, 1500); s % 4 === 2 && noise(t, 0.035, 0.05, 7000); },
    trong: (s, t) => { [0, 6, 8, 14].includes(s % 16) && kick(t, s % 8 ? 0.2 : 0.36, 170); [3, 11, 13].includes(s % 16) && kick(t, 0.1, 320); s % 8 === 4 && noise(t, 0.09, 0.06, 5200); },
    luc: (s, t) => { s % 4 === 0 && noise(t, 0.05, 0.075, 8000); s % 4 === 2 && noise(t, 0.03, 0.035, 9000); s % 16 === 0 && kick(t, 0.24); },
    phach: (s, t) => { [0, 8, 12].includes(s % 16) && osc("square", 1150, t, 0.04, env(t, 0.001, 0.035, 0.05)); s % 16 === 0 && kick(t, 0.17, 110); },
    nhe: (s, t) => { s % 16 === 0 && kick(t, 0.2); s % 8 === 4 && noise(t, 0.04, 0.04, 6000); }
  };
  function tick() {
    if (!song || ac.state !== "running") return;
    const q = 60 / song.m.bpm / 4;
    if (nt < ac.currentTime - 0.3) nt = ac.currentTime + 0.05;
    while (nt < ac.currentTime + 0.22) {
      const s = step % song.N, b = Math.floor(s / 16) % song.m.pr.length, d = song.m.pr[b];
      const l = song.lead[s];
      if (l) LD[song.m.ld](hz(l[0]), nt, l[1] * q * 0.92);
      if (s % 8 === 0 || (s % 8 === 6 && !song.m.mel)) osc("triangle", hz(song.dg(d + (s % 16 === 8 ? (song.m.sc === "ngu" ? 3 : 4) : 0)) - 24), nt, q * 3, env(nt, 0.01, q * 3.2, 0.2));
      if (s % 16 === 0) [0, 2, 4].forEach((x) => osc("sine", hz(song.dg(d + x) - (song.m.k > 64 ? 12 : 0)), nt, q * 15, env(nt, 0.25, q * 15, 0.032)));
      DR[song.m.dr || "pop"](s, nt);
      nt += q;
      step++;
    }
  }
  CD.music = (id, vol = 0.5) => {
    CD.stop();
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!ac) ac = new AC();
      if (ac.state === "suspended") ac.resume();
      out = ac.createGain();
      out.gain.value = vol;
      const cp = ac.createDynamicsCompressor();
      out.connect(cp);
      cp.connect(ac.destination);
      song = compose(CD.get(id).m);
      step = 0;
      nt = ac.currentTime + 0.1;
      tm = setInterval(tick, 60);
      CD.playing = id;
    } catch (e) {
      console.warn(e);
    }
  };
  CD.stop = () => {
    clearInterval(tm);
    song = null;
    CD.playing = "";
    if (out) {
      const o = out;
      o.gain.setTargetAtTime(0, ac.currentTime, 0.08);
      setTimeout(() => o.disconnect(), 500);
      out = null;
    }
  };
  CD.volume = (v) => out && out.gain.setTargetAtTime(v, ac.currentTime, 0.1);
  document.addEventListener("visibilitychange", () => ac && song && (document.hidden && document.documentElement.classList.contains("arena-play") ? ac.suspend() : ac.resume()));
  CD._ = { compose };
  L360.CD = CD;
})();
