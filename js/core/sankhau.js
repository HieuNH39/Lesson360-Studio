/* 360° Arena – sân khấu màn chiếu 1600×900: nhân vật của từng học sinh là một diễn viên sống xuyên suốt trận.
   Các cảnh chỉ đổi chỗ đứng của diễn viên nên nhân vật đi từ phòng chờ ra đường đua, lên núi, lên bục mà không bị vẽ lại.
   Chỉ dùng transform và opacity để máy tính lớp học yếu vẫn chạy mượt. */
(function () {
  const L360 = window.L360;
  const u = L360.u;
  const A = L360.Arena;
  const SK = (L360.SK = {});
  let box = null, calm = false, hop = 0;
  const ac = new Map();
  const still = () => calm || (window.matchMedia && matchMedia("(prefers-reduced-motion:reduce)").matches);

  SK.mount = (el, o = {}) => {
    if (box !== el) (ac.clear(), (el.innerHTML = ""));
    box = el;
    calm = !!o.calm;
    clearInterval(hop);
    // Lâu lâu vài bạn nhảy lên hoặc vẫy tay, thay vì cả lớp nhún liên tục
    hop = setInterval(() => {
      if (document.hidden || still() || !ac.size) return;
      const l = [...ac.values()].filter((a) => !a.off && !a.busy);
      for (let i = 0; i < Math.min(3, Math.ceil(l.length / 9)); i++) SK.cheer(l[Math.floor(Math.random() * l.length)], 1);
    }, 1100);
  };
  const cx = document.createElement("canvas").getContext("2d"), wd = {};
  const wide = (t) => {
    if (wd[t]) return wd[t];
    cx.font = '700 18px "Nunito","Be Vietnam Pro",sans-serif';
    return (wd[t] = cx.measureText(t).width + 19);
  };
  SK.get = (id) => ac.get(id);
  // Ảnh dáng giơ tay chỉ chụp khi cần tới, để lúc cả lớp ùa vào phòng máy chỉ phải dựng mỗi bạn một ảnh
  const vui = (a) => {
    if (a.v2 || !a.av) return;
    a.v2 = 1;
    a.b.children[2].innerHTML = A.av(a.av, 150, "vui");
  };
  SK.cheer = (a, n = 2) => {
    if (typeof a === "string") a = ac.get(a);
    if (!a || a.busy || still()) return;
    a.busy = 1;
    if (!a.lon) vui(a);
    a.e.classList.add("vui");
    a.b.animate([{ transform: "translateY(0) scale(1.04,.94)" }, { transform: "translateY(-46px) scale(.97,1.05)", offset: 0.45 }, { transform: "translateY(0) scale(1.05,.93)", offset: 0.88 }, { transform: "none" }], { duration: 520, iterations: n, easing: "ease-in-out" }).onfinish = () => ((a.busy = 0), a.e.classList.toggle("vui", !!a.vui));
  };

  /* Đặt lại toàn bộ diễn viên. l: [{ id, av, ten, x, y, s, cls, tag, vui, name, lon, z, w }]; x, y là vị trí bàn chân */
  SK.set = (l, { ms = 900, drop = true } = {}) => {
    if (!box) return;
    const seen = new Set();
    let k = 0;
    l.forEach((d) => {
      seen.add(d.id);
      let a = ac.get(d.id);
      const s = d.s || 1;
      if (!a) {
        const e = u.html(`<div class="sk-a"><div class="sk-b"><i class="sk-sh"></i><div class="sk-p1"></div><div class="sk-p2"></div></div><div class="sk-n"><em></em><b></b></div></div>`);
        a = { e, b: e.firstElementChild, n: e.lastElementChild };
        ac.set(d.id, a);
        box.appendChild(e);
        if (drop && !still()) {
          const t = Math.min(900, k++ * 70);
          a.b.animate([{ transform: "translateY(-620px) rotate(-14deg)", opacity: 0 }, { transform: "translateY(0) scale(1.14,.8)", opacity: 1, offset: 0.62 }, { transform: "translateY(-38px) scale(.96,1.05)", offset: 0.8 }, { transform: "none" }], { duration: 760, delay: t, easing: "cubic-bezier(.4,0,.7,1)", fill: "backwards" });
        }
        e.style.transition = "none";
      }
      const pos = `translate3d(${Math.round(d.x)}px,${Math.round(d.y)}px,0) scale(${Math.round(s * 1000) / 1000})`;
      if (a.pos !== pos) {
        const far = a.x != null && Math.abs(a.x - d.x) + Math.abs(a.y - d.y) > 60;
        if (a.pos) a.e.style.transition = `transform ${ms}ms cubic-bezier(.35,.1,.25,1)`;
        a.e.style.transform = pos;
        if (far && !still() && !a.busy) {
          const n = Math.max(1, Math.round(ms / 300));
          a.b.animate([{ transform: "none" }, { transform: `translateY(-20px) rotate(${d.x > a.x ? 5 : -5}deg)` }, { transform: "none" }], { duration: ms / n, iterations: n });
        }
        Object.assign(a, { pos, x: d.x, y: d.y, s });
      }
      const z = String(d.z != null ? d.z : Math.round(d.y));
      if (a.z !== z) a.e.style.zIndex = a.z = z;
      a.vui = d.vui;
      const cls = `sk-a ${d.cls || ""}${d.lon ? " to" : ""}${d.vui || (a.busy && a.e.classList.contains("vui")) ? " vui" : ""}`;
      if (a.e.className !== cls) a.e.className = cls;
      const im = d.av + (d.lon ? "!lon" : "");
      if (a.im !== im) {
        Object.assign(a, { im, av: d.av, lon: d.lon, v2: 0 });
        a.b.children[1].innerHTML = A.av(d.av, 150, d.lon ? "lon" : "");
        a.b.children[2].innerHTML = "";
      }
      if (d.vui && !d.lon) vui(a);
      const nm = d.name === false ? "" : d.ten;
      if (a.ten !== nm) a.n.lastElementChild.textContent = a.ten = nm;
      const tag = d.tag || "";
      if (a.tag !== tag) a.n.firstElementChild.innerHTML = a.tag = tag;
      // Tên dài hơn chỗ đứng thì thu nhỏ chữ (tối đa 26%) trước khi phải cắt bớt
      const w = Math.round(d.w || 150), kc = nm ? Math.max(0.74, Math.min(1, w / wide(nm))) : 1;
      const ns = `translateX(-50%) scale(${Math.round((1000 / s) * kc) / 1000})`;
      if (a.ns !== ns) a.n.style.transform = a.ns = ns;
      const mw = Math.round(w / kc) + "px";
      if (a.w !== mw) a.n.style.maxWidth = a.w = mw;
    });
    ac.forEach((a, id) => {
      if (seen.has(id)) return;
      ac.delete(id);
      a.off = 1;
      a.e.style.transition = "opacity .35s";
      a.e.style.opacity = 0;
      setTimeout(() => a.e.remove(), 400);
    });
  };

  /* ---------- Xếp chỗ ---------- */
  // Đứng thành đám đông trong khung (y0: đỉnh đầu hàng cuối, y1: chân hàng đầu). Khoảng cách hàng luôn chừa đủ chỗ
  // cho bảng tên nên đầu người hàng trước không che tên người hàng sau. Người vào trước đứng giữa hàng đầu.
  SK.crowd = (n, x0, x1, y0, y1, smax = 1.25) => {
    if (!n) return [];
    let best = null;
    for (let k = 1; k <= 7; k++) {
      const per = Math.ceil(n / k), s = Math.min(smax, (x1 - x0) / per / 112, (y1 - y0 - (k - 1) * 36) / (126 * k));
      // Chấm điểm cách xếp: nhân vật càng to càng tốt, nhưng chỗ đứng hẹp hơn 104 px thì tên bị cắt
      const q = s * Math.min(1, (x1 - x0) / per / 104);
      if (!best || q > best.q + 0.01) best = { q, s, per, k };
    }
    const { s, per } = best, dy = 126 * s + 36;
    return Array.from({ length: n }, (_, i) => {
      const row = Math.floor(i / per), j = i % per, c = Math.min(per, n - row * per), gap = Math.min((x1 - x0) / per, 190 * s);
      // thứ tự từ giữa ra hai bên: 0, 1, -1, 2, -2…
      const at = (j % 2 ? 1 : -1) * Math.ceil(j / 2) + (c % 2 ? 0 : -0.5) + (row % 2 && c === per && per > 2 ? 0.25 : row % 2 ? 0 : per > 2 ? -0.25 : 0);
      return { x: (x0 + x1) / 2 + at * gap, y: y1 - row * dy, s: s * (1 - row * 0.03), w: gap - 6 };
    });
  };
  // Hàng khán giả một dòng ở mép dưới
  SK.strip = (n, x0, x1, y, smax = 0.5) => {
    const gap = Math.min(150 * smax, (x1 - x0) / Math.max(1, n));
    return Array.from({ length: n }, (_, i) => ({ x: (x0 + x1) / 2 + (i - (n - 1) / 2) * gap, y, s: Math.min(smax, Math.max(0.3, gap / 82)), w: gap }));
  };
  // Đường đua: mỗi bạn một làn cố định, chỉ chạy ngang nên mắt dễ theo
  SK.race = (rows, m, x0, x1, y0, y1) => {
    const n = rows.length, L = n <= 3 ? Math.max(1, n) : n <= 12 ? 3 : n <= 24 ? 4 : 5, h = (y1 - y0) / L, s = Math.min(1.3, (h - 38) / 128);
    const lead = Math.max(1, ...rows.map((r) => r.game)), did = rows.reduce((a, r) => a + r.done, 0) / (n * m.n || 1), W = x1 - x0, lx = W * Math.min(1, 0.06 + 0.94 * did);
    const out = {}, gap = Math.max(96, 108 * s), some = rows.some((r) => r.game > 0), ln = Array.from({ length: L }, () => []), k = {};
    rows.slice().sort((a, b) => (a.p.at || 0) - (b.p.at || 0) || (a.uid < b.uid ? -1 : 1)).forEach((r, i) => (k[r.uid] = i % L));
    rows.forEach((r) => ln[k[r.uid]].push(r));
    ln.forEach((l, j) => {
      const x = l.map((r) => (some ? lx * Math.pow(Math.max(0, r.game) / lead, 0.85) : 0)), g = Math.min(gap, W / Math.max(1, l.length - 0.4));
      for (let i = 1; i < x.length; i++) x[i] = Math.min(x[i], x[i - 1] - g);
      // Lúc xuất phát cả làn còn sát nhau: dàn từ vạch xuất phát trở lên thành hàng chờ
      for (let i = x.length - 1, min = 0; i >= 0; i--, min += g) x[i] = Math.max(x[i], min);
      l.forEach((r, i) => (out[r.uid] = { x: x0 + x[i], y: y0 + h * (j + 1) - 33, s, w: g }));
    });
    return { pos: out, L, h };
  };
  /* Đường mòn lên núi: 41 điểm (tỉ lệ theo ảnh nui.webp), do tools/canh/vatthe.py in ra */
  const DM = [[0.027,0.912],[0.076,0.92],[0.14,0.922],[0.214,0.918],[0.297,0.908],[0.382,0.892],[0.467,0.87],[0.547,0.844],[0.619,0.815],[0.681,0.783],[0.733,0.751],[0.773,0.719],[0.804,0.687],[0.806,0.663],[0.76,0.652],[0.708,0.639],[0.655,0.623],[0.6,0.604],[0.547,0.584],[0.498,0.563],[0.453,0.541],[0.413,0.519],[0.379,0.497],[0.351,0.475],[0.33,0.453],[0.313,0.432],[0.328,0.414],[0.36,0.396],[0.393,0.378],[0.424,0.36],[0.452,0.341],[0.478,0.323],[0.501,0.305],[0.52,0.287],[0.536,0.269],[0.548,0.252],[0.557,0.235],[0.562,0.218],[0.564,0.202],[0.548,0.186],[0.533,0.169]];
  SK.trail = (t, x, y, w, h) => {
    const k = Math.max(0, Math.min(1, t)) * 40, i = Math.min(39, Math.floor(k)), f = k - i;
    return [x + w * (DM[i][0] + (DM[i + 1][0] - DM[i][0]) * f), y + h * (DM[i][1] + (DM[i + 1][1] - DM[i][1]) * f)];
  };

  /* ---------- Hiệu ứng ---------- */
  // Bắn một quả cầu sáng từ nhân vật tới một điểm
  SK.shoot = (id, x, y, big, done) => {
    const a = ac.get(id);
    if (!a || still() || !box) return done && done();
    const e = u.html(`<i class="sk-o ${big ? "big" : ""}"></i>`), x0 = a.x, y0 = a.y - 70 * a.s, mx = (x0 + x) / 2, my = Math.min(y0, y) - 150;
    box.appendChild(e);
    SK.cheer(a, 1);
    e.animate(Array.from({ length: 9 }, (_, i) => { const t = i / 8, q = 1 - t; return { transform: `translate3d(${q * q * x0 + 2 * q * t * mx + t * t * x}px,${q * q * y0 + 2 * q * t * my + t * t * y}px,0) scale(${0.6 + t * 0.7})` }; }), { duration: 620, easing: "ease-in" }).onfinish = () => (e.remove(), done && done());
  };
  // Một món đồ bay từ (x, y) tới tay nhân vật rồi hiện chữ
  SK.bay = (src, x, y, id, chu, big) => {
    const a = ac.get(id);
    if (!a || still() || !box) return;
    const e = u.html(`<img class="sk-do ${big ? "big" : ""}" src="${src}" alt="">`), x1 = a.x, y1 = a.y - 90 * a.s, mx = (x + x1) / 2, my = Math.min(y, y1) - 130;
    box.appendChild(e);
    e.animate(Array.from({ length: 9 }, (_, i) => { const t = i / 8, q = 1 - t; return { transform: `translate3d(${q * q * x + 2 * q * t * mx + t * t * x1}px,${q * q * y + 2 * q * t * my + t * t * y1}px,0) rotate(${t * 360}deg) scale(${1.1 - t * 0.35})` }; }), { duration: 900, easing: "ease-in-out" }).onfinish = () => (e.remove(), SK.cheer(a, 1), SK.pop(x1 - 26, y1 - 70, chu, big ? "chi" : ""));
  };
  SK.pop = (x, y, t, cls = "") => {
    if (!box || still()) return;
    const e = u.html(`<b class="sk-pop ${cls}" style="left:${x}px;top:${y}px">${t}</b>`);
    box.appendChild(e);
    setTimeout(() => e.remove(), 1100);
  };
})();
