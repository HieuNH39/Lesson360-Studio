/* 360° Arena – sân khấu màn chiếu: mỗi học sinh là một Tò He sống xuyên suốt trận (phòng chờ → lên núi → lên bục).
   Toạ độ là khung cảnh 1600×900 của L360.Canh; SK.co(khung) co cả lớp nhân vật khớp với cảnh ở mọi cỡ màn hình.
   Mỗi nhân vật là vài ảnh tĩnh (mỗi tư thế một ảnh) và chỉ đổi transform, opacity nên 40 bạn vẫn nhẹ. */
(function () {
  const L360 = window.L360;
  const u = L360.u;
  const A = L360.Arena;
  const SK = (L360.SK = {});
  let box = null, calm = false, K = { s: 1, x: 0, y: 0, w: 1600, h: 900 }, vong = 0;
  const nv = new Map();
  const CAO = 150; // chiều cao ảnh “than” khi k = 1
  const yen = () => calm || !!(window.matchMedia && matchMedia("(prefers-reduced-motion:reduce)").matches);

  SK.mount = (el, o = {}) => {
    if (box !== el) {
      nv.clear();
      el.innerHTML = "";
    }
    box = el;
    calm = !!o.calm;
  };
  // khung: kết quả của Canh.dung(...).khung()
  // dich: cảnh dịch ngang bao nhiêu điểm ảnh (nhường chỗ cho bảng bên phải)
  SK.co = (k, dich = 0) => {
    if (!box || !k) return;
    K = Object.assign({}, k, { x: k.x + dich });
    k = K;
    box.style.transform = `translate(${k.x}px,${k.y}px) scale(${k.s})`;
  };
  // Phần cảnh đang nhìn thấy, tính theo toạ độ cảnh (màn 4:3 bị cắt hai bên)
  SK.thay = () => ({ x0: Math.max(0, -K.x / K.s), x1: Math.min(1600, (K.w - K.x) / K.s), y0: Math.max(0, -K.y / K.s), y1: Math.min(900, (K.h - K.y) / K.s) });
  SK.get = (id) => nv.get(id);
  // Toạ độ cảnh → điểm ảnh trên cửa sổ
  SK.px = (x, y) => [K.x + x * K.s, K.y + y * K.s];
  SK.trong = () => { nv.forEach((a) => a.e.remove()); nv.clear(); };

  /* ---------- Một nhân vật ---------- */
  const dung = (d) => {
    const e = u.html(`<div class="nv"><i class="nv-bong"></i><div class="nv-t"><img alt="" draggable="false"></div><b class="nv-ten"></b></div>`);
    const a = { id: d.id, e, t: e.children[1], im: e.children[1].firstElementChild, n: e.children[2], tt: "", x: d.x, y: d.y, k: d.k, vao: 1 };
    e.dataset.hs = d.id;
    box.appendChild(e);
    nv.set(d.id, a);
    return a;
  };
  const dang = (a, tt) => {
    const s = A.thAnh(a.av, { khung: "than", tt });
    a.tt = tt;
    if (a.src !== s) a.im.src = a.src = s;
  };
  const dat = (a) => {
    const c = a.k;
    a.e.style.transform = `translate3d(${a.x.toFixed(1)}px,${a.y.toFixed(1)}px,0)`;
    if (a.kv !== c) {
      a.kv = c;
      a.t.style.transform = `scale(${(a.lat ? -c : c).toFixed(3)},${c.toFixed(3)})`;
      a.e.firstElementChild.style.transform = `scale(${c.toFixed(3)})`;
    }
    const z = String(a.z != null ? a.z : Math.round(a.y));
    if (a.zv !== z) a.e.style.zIndex = a.zv = z;
  };

  const cx = document.createElement("canvas").getContext("2d"), nhoR = {};
  const rong = (t, co) => {
    if (nhoR[t] == null) ((cx.font = '600 20px "Be Vietnam Pro",sans-serif'), (nhoR[t] = cx.measureText(t).width / 20));
    return nhoR[t] * co;
  };

  /* Đặt cả sân khấu. l: [{ id, av, ten, x, y, k, tt, lat, ten1 (hiện tên), cls, z, di (hàm t→{x,y,k} để đi theo đường), ms }]
     roi: nhân vật mới rơi từ trên xuống (phòng chờ) hay hiện dần. Trả về số bạn mới. */
  SK.set = (l, { roi = false, ms = 700 } = {}) => {
    if (!box) return 0;
    const con = new Set();
    let moi = 0;
    l.forEach((d) => {
      con.add(d.id);
      let a = nv.get(d.id);
      const la = !a;
      if (la) a = dung(d);
      if (a.av !== d.av) ((a.av = d.av), (a.src = ""));
      // Chỗ đứng hẹp thì ghi tên gọi thay cho hai chữ
      const ten = d.ten1 === false ? "" : d.ten2 && d.w && rong(d.ten || "", d.co || 20) > d.w - 24 ? d.ten2 : d.ten || "";
      if (a.ten !== ten) a.n.textContent = a.ten = ten;
      if (d.w && a.w !== d.w) a.n.style.maxWidth = (a.w = d.w) + "px";
      if (d.co && a.co !== d.co) a.n.style.fontSize = (a.co = d.co) + "px";
      const cls = `nv ${d.cls || ""}`;
      if (a.cls !== cls) a.e.className = a.cls = cls;
      if (a.lat !== !!d.lat) ((a.lat = !!d.lat), (a.kv = null));
      a.z = d.z;
      a.nghi = d.tt || "thuong";
      if (la) {
        Object.assign(a, { x: d.x, y: d.y, k: d.k });
        dang(a, a.nghi);
        dat(a);
        if (yen()) return;
        const tre = Math.min(1200, moi++ * 90);
        if (roi) {
          a.t.firstElementChild.animate([{ transform: "translateY(-560px) rotate(-10deg)", opacity: 0 }, { transform: "translateY(0) scale(1.1,.84)", opacity: 1, offset: 0.66 }, { transform: "translateY(-20px) scale(.97,1.04)", offset: 0.84 }, { transform: "none" }], { duration: 640, delay: tre, easing: "cubic-bezier(.45,0,.75,1)", fill: "backwards" });
          a.n.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 260, delay: tre + 420, fill: "backwards" });
        } else a.e.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 300, delay: tre / 3, fill: "backwards" });
        return;
      }
      if (d.di) return void di(a, d.di, d.ms || 1000, d.kieu, d.x, d.y, d.k);
      if (a.di) return void Object.assign(a.di, { x1: d.x, y1: d.y, k1: d.k }); // đang đi theo đường: chỉ đổi chỗ dừng
      if (Math.abs(a.x - d.x) + Math.abs(a.y - d.y) > 0.6 || Math.abs(a.k - d.k) > 0.004) {
        const x0 = a.x, y0 = a.y, k0 = a.k, xa = Math.hypot(d.x - x0, d.y - y0);
        if (yen()) return Object.assign(a, { x: d.x, y: d.y, k: d.k }), dat(a);
        di(a, (t) => ({ x: x0 + (d.x - x0) * t, y: y0 + (d.y - y0) * t, k: k0 + (d.k - k0) * t }), d.ms || ms, xa > 120 ? "chay" : "", d.x, d.y, d.k);
      } else if (a.tt !== a.nghi && !a.ban) dang(a, a.nghi);
    });
    nv.forEach((a, id) => {
      if (con.has(id)) return;
      nv.delete(id);
      a.e.style.transition = "opacity .3s";
      a.e.style.opacity = 0;
      setTimeout(() => a.e.remove(), 340);
    });
    return moi;
  };

  /* ---------- Đi theo đường ---------- một vòng lặp chung cho mọi bạn đang đi */
  // kieu: "leo" đi lên · "tut" tụt xuống · "chay" chạy ngang · "" chỉ dịch chỗ nhẹ
  function di(a, ham, ms, kieu, x1, y1, k1) {
    if (yen()) return Object.assign(a, { x: x1, y: y1, k: k1 }), dat(a);
    const o = ham(1);
    a.di = { ham, ms, t0: 0, kieu, dx: x1 - o.x, dy: y1 - o.y, x1, y1, k1, ox: a.x, oy: a.y };
    if (kieu) (dang(a, kieu === "tut" ? "ngac" : kieu), a.e.classList.add("di-" + kieu));
    if (!vong) vong = requestAnimationFrame(lap);
  }
  const em = (t) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);
  function lap(now) {
    vong = 0;
    let con = 0;
    nv.forEach((a) => {
      const d = a.di;
      if (!d) return;
      if (!d.t0) d.t0 = now;
      const t = Math.min(1, (now - d.t0) / d.ms), q = em(t), p = d.ham(q);
      // Nối mượt: đầu đường khớp chỗ đang đứng, cuối đường khớp chỗ dừng
      const p0 = d.p0 || (d.p0 = d.ham(0)), v = 1 - q;
      a.x = p.x + (d.x1 - d.ham(1).x) * q + (d.ox - p0.x) * v;
      a.y = p.y + (d.y1 - d.ham(1).y) * q + (d.oy - p0.y) * v;
      a.k = p.k != null ? p.k : a.k;
      if (d.kieu === "leo" || d.kieu === "chay") {
        const s = Math.sin((now - d.t0) / 62);
        a.y -= Math.abs(s) * 7 * a.k * Math.sin(Math.PI * t);
      }
      const h = p.huong ? p.huong < 0 : d.kieu && Math.abs(d.x1 - d.ox) > 4 ? d.x1 < d.ox : a.lat;
      if (d.kieu && h !== a.lat) ((a.lat = h), (a.kv = null));
      if (t >= 1) {
        a.di = null;
        Object.assign(a, { x: d.x1, y: d.y1, k: d.k1 });
        if (d.kieu) (a.e.classList.remove("di-" + d.kieu), a.ban || dang(a, a.nghi));
      } else con++;
      dat(a);
    });
    if (con) vong = requestAnimationFrame(lap);
  }

  /* ---------- Cử chỉ ngắn ---------- */
  // Nhảy mừng n lần rồi trở về tư thế cũ
  SK.vui = (id, n = 2, tt = "reo") => {
    const a = typeof id === "string" ? nv.get(id) : id;
    if (!a || a.ban || a.di || yen()) return;
    a.ban = 1;
    dang(a, tt);
    a.t.firstElementChild.animate([{ transform: "translateY(0) scale(1.05,.93)" }, { transform: "translateY(-34px) scale(.97,1.04)", offset: 0.45 }, { transform: "translateY(0) scale(1.06,.92)", offset: 0.88 }, { transform: "none" }], { duration: 460, iterations: n, easing: "ease-in-out" }).onfinish = () => {
      a.ban = 0;
      if (nv.get(a.id) === a && !a.di) dang(a, a.nghi);
    };
  };
  // Lâu lâu vài bạn nhún hoặc vẫy tay, thay vì cả lớp nhún liên tục
  SK.nhun = () => {
    if (document.hidden || yen() || !nv.size) return;
    const l = [...nv.values()].filter((a) => !a.ban && !a.di);
    for (let i = 0; i < Math.min(2, Math.ceil(l.length / 12)); i++) SK.vui(l[Math.floor(Math.random() * l.length)], 1, Math.random() < 0.5 ? "vui" : "reo");
  };
  /* Nhãn tên hiện vài giây trên đầu bạn vừa lên, vừa xuống. Mỗi lúc nhiều nhất năm cái, cái mới tự nhích lên cho khỏi đè cái cũ;
     hết chỗ thì thôi, vì nhân vật vẫn đang đi cho cả lớp thấy. */
  const nhanL = [];
  SK.nhan = (id, chu, cls = "", max = 5) => {
    const a = nv.get(id);
    if (!a || !box || nhanL.length >= max) return;
    const w = rong(chu, 23) + 52, h = 38, x = Math.max(w / 2 + 10, Math.min(1590 - w / 2, a.x));
    let y = a.y - CAO * a.k * 1.02;
    const dung = () => nhanL.some((n) => Math.abs(n.x - x) < (n.w + w) / 2 + 6 && Math.abs(n.y - y) < h + 4);
    for (let i = 0; i < 5 && dung(); i++) y -= h + 4;
    if (dung() || y < 40) return;
    const o = { x, y, w }, e = u.html(`<b class="nv-nhan ${cls}">${u.esc(chu)}</b>`);
    nhanL.push(o);
    e.style.left = x + "px";
    e.style.top = y + "px";
    box.appendChild(e);
    setTimeout(() => (e.remove(), nhanL.splice(nhanL.indexOf(o), 1)), 1900);
  };

  /* ---------- Xếp chỗ ---------- */
  /* Đám đông đứng trên mặt đất của cảnh. v: { x0, x1, y0, y1 } là dải đất (gót chân hàng sau … hàng trước). Bảng tên nằm dưới chân nên các hàng
     cách nhau ít nhất một thân người cộng bảng tên: không ai che tên ai. Bạn vào trước đứng giữa hàng đầu. */
  SK.dam = (n, v, { cao = 214, ten = 30, r0 = 118 } = {}) => {
    if (!n) return [];
    let tot = null;
    const W = v.x1 - v.x0;
    for (let h = 1; h <= 4; h++) {
      const c = Math.ceil(n / h), o = W / c, dai = Math.max(v.y1 - v.y0, h > 2 ? (h - 1) * 112 : 0), h1 = Math.min(cao, o * 1.62, h > 1 ? dai / (h - 1) - ten + 6 : 1e9), q = h1 * Math.min(1, o / r0);
      if (h1 > 40 && (!tot || q > tot.q + 1)) tot = { q, h, c, h1, dai };
    }
    const { h, c, h1, dai } = tot, dy = h > 1 ? Math.min(dai / (h - 1), h1 + ten + 14) : 0;
    return Array.from({ length: n }, (_, i) => {
      const r = Math.floor(i / c), j = i % c, m = Math.min(c, n - r * c), o = Math.min(W / c, h1 * 1.2), so = r % 2 && m === c && c > 2 ? 0.25 : r % 2 ? 0 : h > 1 && c > 2 ? -0.25 : 0;
      const at = (j % 2 ? 1 : -1) * Math.ceil(j / 2) + (m % 2 ? 0 : -0.5) + so;
      return { x: (v.x0 + v.x1) / 2 + at * o, y: v.y1 - r * dy + (((j * 7 + r * 3) % 5) - 2) * 1.6, k: (h1 / CAO) * Math.pow(0.86, r), w: Math.round(o - 3), co: Math.max(16, Math.min(24, o * 0.17)), hang: r };
    });
  };
  // Một hàng ngang ở mép dưới (khán giả)
  SK.hang = (n, x0, x1, y, cao = 84) => {
    const o = Math.min(cao * 0.9, (x1 - x0) / Math.max(1, n));
    return Array.from({ length: n }, (_, i) => ({ x: (x0 + x1) / 2 + (i - (n - 1) / 2) * o, y, k: Math.min(cao, o * 1.7) / CAO, w: o }));
  };
  /* Đường lên của khu Tinh thông: nhiều bạn cùng độ cao thì dàn ngang theo đường cho hết đoạn trống tới nấc bên cạnh, quá đông mới thêm hàng.
     Chưa vững câu nào thì đứng thành đám dưới chân núi. ds: [{ id, p }] ; duong: Canh.duong(id) ; cao: chiều cao nhân vật khi k = 1 ; buoc: 1 / số câu.
     → { id: { x, y, k } } */
  const daiD = new Map();
  SK.duong = (ds, duong, cao, buoc) => {
    if (!daiD.has(duong)) daiD.set(duong, Array.from({ length: 100 }, (_, i) => { const a = duong.vt(i / 100), b = duong.vt((i + 1) / 100); return Math.hypot(b.x - a.x, b.y - a.y); }).reduce((a, b) => a + b, 0));
    const L = daiD.get(duong), nhom = {}, o = {}, kc = cao * 0.56;
    ds.forEach((x) => (nhom[Math.round(x.p * 250)] = nhom[Math.round(x.p * 250)] || []).push(x));
    Object.keys(nhom).forEach((g) => {
      const l = nhom[g], p = l[0].p, m = l.length;
      if (p >= 1) {
        // Trên đỉnh: tốp hình tháp, hàng sau hẹp hơn
        const d = duong.vt(1);
        let r = 0, c = 5, i0 = 0;
        l.forEach((x, i) => {
          if (i - i0 >= c) ((i0 += c), r++, (c += 2));
          const cc = Math.min(c, m - i0), j = i - i0;
          o[x.id] = { x: d.x + (j - (cc - 1) / 2) * kc * d.k * 1.05, y: d.y + r * cao * 0.24 * d.k, k: (cao / CAO) * d.k };
        });
        return;
      }
      if (p <= 0.001) {
        const d = duong.vt(0), c = m <= 8 ? m : m <= 20 ? Math.ceil(m / 2) : Math.ceil(m / 3), x0 = Math.max(110, d.x - 90), g1 = Math.min(kc * 1.12, 880 / c);
        l.forEach((x, i) => {
          const r = Math.floor(i / c), j = i % c;
          o[x.id] = { x: x0 + j * g1 + (r % 2 ? g1 / 2 : 0), y: d.y + 30 - r * cao * 0.26, k: (cao / CAO) * d.k * (1 - r * 0.06) };
        });
        return;
      }
      const k0 = duong.vt(p).k, gap = (kc * k0) / L, cap = Math.max(2, Math.floor((buoc * 0.96) / gap)), hang = Math.ceil(m / cap), g2 = Math.min(gap * 1.5, (buoc * 0.96) / Math.min(cap, m));
      l.forEach((x, i) => {
        const r = Math.floor(i / cap), j = i % cap, c = Math.min(cap, m - r * cap), q = p + (j - (c - 1) / 2 + (r % 2 ? 0.5 : 0)) * g2, d = duong.vt(Math.max(0.004, Math.min(0.996, q)));
        o[x.id] = { x: d.x, y: d.y + (r - (hang - 1) / 2) * cao * 0.22 * d.k, k: (cao / CAO) * d.k };
      });
    });
    return o;
  };

  /* ---------- Giấy màu mừng thắng ---------- */
  SK.phao = (n = 90, mau) => {
    if (yen()) return;
    const c = document.createElement("canvas"), W = (c.width = innerWidth), H = (c.height = innerHeight), x = c.getContext("2d");
    c.className = "sk-phao";
    document.body.append(c);
    const cs = mau || ["#F2A93B", "#E4603F", "#5FD08C", "#FFF3DC"];
    const P = Array.from({ length: n }, (_, i) => ({ x: W * (0.1 + 0.8 * Math.random()), y: -20 - Math.random() * H * 0.5, vy: H * (0.22 + Math.random() * 0.22), a: Math.random() * 6.3, w: 1.5 + Math.random() * 3, c: cs[i % cs.length], r: 5 + Math.random() * 7, l: Math.random() * 6.3 }));
    let t0 = 0, l = 0;
    const f = (t) => {
      if (!t0) t0 = l = t;
      const d = Math.min(0.05, (t - l) / 1000), s = (t - t0) / 1000;
      l = t;
      x.clearRect(0, 0, W, H);
      x.globalAlpha = Math.max(0, Math.min(1, 4.2 - s));
      P.forEach((p) => {
        p.y += p.vy * d;
        p.a += p.w * d;
        x.save();
        x.translate(p.x + Math.sin(s * 1.7 + p.l) * 26, p.y);
        x.rotate(p.a);
        x.scale(1, Math.cos(p.a * 1.9));
        x.fillStyle = p.c;
        x.fillRect(-p.r / 2, -p.r * 0.32, p.r, p.r * 0.64);
        x.restore();
      });
      s < 4.2 ? requestAnimationFrame(f) : c.remove();
    };
    requestAnimationFrame(f);
  };
  SK.yen = yen;
  SK.CAO = CAO;
})();
