/* 360° Arena – Sân chơi: LẬT TRANH, trò khởi động cho cả lớp. Bức tranh thầy cô chọn nằm dưới lớp gạch bông.
   Mỗi câu hỏi: CÂU HỎI → LẬT (lớp trả lời đúng nhiều thì lật nhiều mảnh) → các em đoán trên máy mình, đoán sớm được nhiều điểm. Hết câu thì mở cả bức tranh rồi vinh danh ba em.
   Đáp án của tranh chỉ nằm ở nhánh giáo viên (gr/_tranh); em gửi lời đoán vào san/do/{em}, máy giáo viên so rồi trả kết quả riêng cho em ở san/r/{em}.
   Cách vẽ gạch và khung ở js/san/lattranh.ve.js, máy học sinh ở js/san/lattranh.may.js. */
(function () {
  const L360 = window.L360, u = L360.u, San = L360.San, A = L360.Arena, { kep, muot } = San, $ = (s, e) => u.$(s, e);
  const CAU = 100, DOAN = 12, CUOI = 20; // điểm một câu đúng; số giây để đoán sau mỗi lần lật, sau lần lật cuối
  const lich = (s) => { const xong = 0.9 + (s.m || 0) * 0.36 + (s.m ? 0.4 : 0); return { mo: 0.9, buoc: 0.36, xong, het: xong + (!s.mo ? 3.5 : s.c ? CUOI : s.m ? DOAN : 7) }; }; // chưa lật được mảnh nào thì chưa có gì để đoán
  const thuong = (mo, T) => 200 + Math.round((1 - mo / T) * 60) * 10; // đoán trúng: 200 tới 800 điểm, càng ít mảnh càng nhiều

  /* ---------- So lời đoán với đáp án ---------- 2: trúng · 1: gần đúng · 0: chưa. Không phân biệt hoa thường, dấu, i với y, khoảng trắng; thầy cô ghi nhiều đáp án cách nhau bằng dấu / */
  const gon = (x) => String(x || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/đ/g, "d").replace(/y/g, "i").replace(/[^a-z0-9]+/g, " ").trim();
  const lech = (a, b) => { let h = Array.from({ length: b.length + 1 }, (_, i) => i); for (let i = 1; i <= a.length; i++) { let c = i - 1; h[0] = i; for (let j = 1; j <= b.length; j++) { const t = h[j]; h[j] = Math.min(h[j] + 1, h[j - 1] + 1, c + (a[i - 1] === b[j - 1] ? 0 : 1)); c = t; } } return h[b.length]; };
  const khop = (doan, kw) => {
    const a = gon(doan); let gan = 0;
    if (!a) return 0;
    for (const k of String(kw || "").split(/[/;|]/)) {
      const b = gon(k); if (!b) continue;
      const x = a.replace(/ /g, ""), y = b.replace(/ /g, "");
      if (x === y || (y.length > 3 && ` ${a} `.includes(` ${b} `))) return 2;
      if (lech(x, y) <= Math.max(1, Math.floor(y.length * 0.18)) || (x.length > 3 && x.length >= y.length * 0.5 && ` ${b} `.includes(` ${a} `))) gan = 1;
    }
    return gan;
  };

  /* ================= LUẬT: tính ở máy giáo viên ================= */
  const traLoi = (ctx, s, uid) => { const a = u.get(ctx.D, `ans/${uid}/1/${s.i}`), q = ctx.cau(s.i); if (!a) return { tl: false }; const ks = q && A.ks(q.type); return { tl: true, r: a.v === "" ? 0 : ks ? 1 : San.cham(ctx, s.i, a.v) || 0 }; };
  const caLop = (ctx, s) => { const l = ctx.nguoi.map((x) => ({ x, t: traLoi(ctx, s, x.uid) })).filter((y) => y.x.on || y.t.tl); return { l, n: l.length, tl: l.filter((y) => y.t.tl).length, dung: l.filter((y) => y.t.r === 1).length, r: l.reduce((a, y) => a + (y.t.r || 0), 0) }; };
  const doanRa = (ctx) => { const R = u.get(ctx.D, "san/r") || {}; return ctx.nguoi.map((x) => ({ x, r: R[x.uid] })).filter((y) => y.r && y.r.d === 2).sort((a, b) => (a.r.l || 0) - (b.r.l || 0)); };
  const diemCua = (ctx, uid) => { const nq = ctx.meta.n || 0, r = u.get(ctx.D, `san/r/${uid}`) || {}, o = { dung: 0, lam: 0, chacSai: 0, doan: r.d === 2 ? r.p || 0 : 0, manh: r.d === 2 ? r.m : null }; let d = 0; for (let i = 0; i < nq; i++) { const a = u.get(ctx.D, `ans/${uid}/1/${i}`), k = a ? San.cham(ctx, i, a.v) : null; if (k == null) continue; o.lam++; d += k * CAU; if (k === 1) o.dung++; } o.sao = Math.round(d) + o.doan; return o; };
  const xepHang = (ctx) => ctx.nguoi.map((x) => ({ x, o: diemCua(ctx, x.uid) })).sort((a, b) => b.o.sao - a.o.sao || b.o.doan - a.o.doan || (a.x.uid < b.x.uid ? -1 : 1));
  // Bức tranh của phiên: chỉ trang của thầy cô đọc được. Chưa chọn ảnh thì dùng bức đầu trong bộ có sẵn
  const layTranh = async (ctx) => { for (let n = 0; n < 5; n++) { try { const v = (await ctx.lay("gr/_tranh")) || {}, m = San.TRANH[0], img = /^(data:image\/|assets\/)/.test(v.img || "") ? v.img : ""; return img ? { img: /^assets/.test(img) ? San.ban(img) : img, kw: v.kw || "" } : { img: San.ban(m.tep), kw: m.kw }; } catch (e) { await new Promise((r) => setTimeout(r, 900)); } } return { img: "", kw: "" }; };

  const dan = (ctx, G) => {
    const T = Number(ctx.cfg.manh) || 20, cham = {}; let tranh = null, thu = 0, du = 0;
    layTranh(ctx).then((v) => (tranh = v));
    const mo = (h) => {
      const l = San.cauChoi(ctx), i = l[h], cu = ctx.san || {}, q = ctx.cau(i), t = Math.round(ctx.gio() + (h ? 500 : 1500));
      return G.ghi({ "state/san": { b: "hoi", h, N: l.length, i, t, d: (q && Number(q.time)) || Number(ctx.cfg.time) || 20, T, mo: cu.mo || 0 }, "state/i": i, [`state/open/${i}`]: 1, [`state/at/${i}`]: t });
    };
    const congBo = () => G.ghi({ "state/san/b": "xem", "state/san/t": Math.round(ctx.gio()), [`state/open/${ctx.san.i}`]: 2 });
    // Số mảnh lật theo phần lớp trả lời đúng; luôn chừa lại ít nhất hai mảnh cho tới lúc mở cả tranh
    const raLat = () => {
      const s = ctx.san, L = caLop(ctx, s), p = L.n ? L.r / L.n : 0, max = Math.max(1, Math.round((T * 0.95) / s.N)), m = Math.max(0, Math.min(T - 2 - s.mo, Math.max(p > 0 ? 1 : 0, Math.round(max * p)))), o = { b: "lat", h: s.h, N: s.N, i: s.i, T, t: Math.round(ctx.gio() + 500), mo: s.mo + m, m, dg: L.dung, n: L.n };
      if (s.h + 1 >= s.N) o.c = 1;
      return G.ghi({ "state/san": o });
    };
    const raMo = () => { const s = ctx.san, ob = { "state/san": { b: "mo", h: s.h, N: s.N, T, mo: s.mo, t: Math.round(ctx.gio() + 500), kw: String((tranh && tranh.kw) || "").split(/[/;|]/)[0].trim() } }; xepHang(ctx).forEach(({ x, o }, i) => (ob[`san/r/${x.uid}/k`] = `${o.sao},${i + 1},${o.doan}`)); return G.ghi(ob); };
    const raKet = () => { const s = ctx.san; return G.ghi({ "state/san": { b: "ket", h: s.h, N: s.N, T, mo: s.mo, kw: s.kw || "", t: Math.round(ctx.gio()) }, "san/kq": xepHang(ctx).slice(0, 60).map(({ x, o }) => [x.uid.slice(0, 40), o.sao, o.doan].join("|")).join("\n") || "-", "meta/status": "end", "state/auto": null }); };
    const conDoan = () => ctx.nguoi.filter((x) => x.on && (u.get(ctx.D, `san/r/${x.uid}`) || {}).d !== 2).length;
    const tiep = () => (ctx.san.h + 1 >= ctx.san.N || !conDoan() ? raMo() : mo(ctx.san.h + 1));
    const soDoan = () => {
      if (!tranh || !tranh.kw) return;
      const D = u.get(ctx.D, "san/do") || {}, R = u.get(ctx.D, "san/r") || {}, ob = {}; let l = u.entries(R).filter(([, r]) => r && r.d === 2).length;
      u.entries(D).sort((a, b) => ((a[1] || {}).t || 0) - ((b[1] || {}).t || 0)).forEach(([uid, x]) => {
        const r = R[uid] || {}; if (!x || !x.t || r.d === 2 || r.t === x.t || cham[uid] === x.t) return;
        const d = khop(x.v, tranh.kw); cham[uid] = x.t; ob[`san/r/${uid}`] = d === 2 ? { t: x.t, d, p: thuong(ctx.san.mo || 0, T), m: ctx.san.mo || 0, l: ++l } : { t: x.t, d };
      });
      if (Object.keys(ob).length) Promise.resolve(ctx.guiNhieu(ob)).catch((e) => { console.warn(e); Object.keys(ob).forEach((k) => delete cham[k.split("/")[2]]); });
    };
    const doc = (s) => { const k = ctx.khoa(s.i); return Math.min(16, 4.5 + A.plain((k && k.e) || "").length / 26); };
    const con = (gio) => { const s = ctx.san, e = (gio - s.t) / 1000; return s.b === "hoi" ? s.d - e + (Number((ctx.state.more || {})[s.i]) || 0) : s.b === "xem" ? doc(s) - e : s.b === "lat" ? lich(s).het - e : s.b === "mo" ? 14 - e : 0; };
    return {
      mo: () => { if (tranh || thu++ > 25) mo(0); }, // đợi đọc xong đáp án của tranh, tối đa vài giây
      nhip(gio) {
        const s = ctx.san, c = con(gio); soDoan();
        if (s.b === "hoi") {
          if (gio < s.t + 1500) return void (du = 0);
          const l = ctx.nguoi.filter((x) => x.on), het = l.length && l.every((x) => traLoi(ctx, s, x.uid).tl);
          if (het) du = du || gio;
          if ((het && gio - du > 900) || c < -1.6) { du = 0; congBo(); }
        } else if (s.b === "xem") { if (!s.g && c <= 0) raLat(); }
        else if (s.b === "lat") { if (c <= 0 || ((gio - s.t) / 1000 > lich(s).xong + 2.5 && ctx.nguoi.some((x) => x.on) && !conDoan())) tiep(); }
        else if (s.b === "mo" && c <= 0) raKet();
      },
      viec(gio) {
        const s = ctx.san, c = Math.max(0, Math.ceil(con(gio)));
        if (s.b === "hoi") return { k: "xem", ten: "Công bố đáp án", con: c };
        if (s.b === "xem") return { k: "lat", ten: "Lật tranh", con: s.g ? null : c, dung: !!s.g, giu: true };
        if (s.b === "lat") return (gio - s.t) / 1000 < lich(s).xong ? { k: "", ten: "Đang lật", off: true } : { k: "tiep", ten: s.h + 1 >= s.N ? "Mở cả bức tranh" : "Câu tiếp", con: c };
        if (s.b === "mo") return (gio - s.t) / 1000 < 2.6 ? { k: "", ten: "Đang mở tranh", off: true } : { k: "ket", ten: "Vinh danh", con: c };
        return null;
      },
      lam(k) {
        const s = ctx.san;
        if (k === "xem" && s.b === "hoi") return congBo();
        if (k === "lat" && s.b === "xem") return raLat();
        if (k === "tiep" && s.b === "lat") return tiep();
        if (k === "ket" && s.b === "mo") return raKet();
      },
      dung: (on) => ctx.san.b === "xem" && G.ghi({ "state/san/g": on ? 1 : null, ...(on ? {} : { "state/san/t": Math.round(ctx.gio() - 3000) }) }),
      doiGio: (ms) => ctx.san && ctx.san.t && G.ghi({ "state/san/t": Math.round(ctx.san.t + ms) })
    };
  };

  /* ================= MÀN CHIẾU =================
     Cảnh CÂU HỎI như các trò khác. Cảnh TRANH: bức tranh ở giữa, cột trái là đồng hồ và số mảnh, cột phải là các bạn đã đoán ra; ba phần không chạm nhau.
     Lúc mở cả tranh, khung lùi xuống nhường chỗ cho tên bức tranh ở trên. */
  const chieu = (el, ctx, D) => {
    const v = San.V, Z = v.S, T = San.T, R = San.latVe, it = San.it(), hat = v.hat(260), { Canh, TH, Sang } = L360;
    el.innerHTML = `<div class="tt-che"></div><main class="tt-hoi"></main><div class="dt-ben lt-lop"></div><aside class="lt-t"><b class="lt-g"></b><p class="lt-m"></p><p class="lt-l"></p></aside><aside class="lt-p"><h2></h2><ol></ol></aside><div class="lt-ten" hidden><h1></h1><p></p></div><div class="tt-vd" hidden></div>`;
    const E = { hoi: $(".tt-hoi", el), lop: $(".lt-lop", el), t: $(".lt-t", el), g: $(".lt-g", el), m: $(".lt-m", el), l: $(".lt-l", el), p: $(".lt-p", el), h2: $(".lt-p h2", el), ds: $(".lt-p ol", el), ten: $(".lt-ten", el), h1: $(".lt-ten h1", el), phu: $(".lt-ten p", el), vd: $(".tt-vd", el) }, H = San.hang(el, ctx), sanE = document.createElement("div");
    sanE.className = "sn-nen2 hien"; el.insertBefore(sanE, el.firstChild);
    const nen = Canh ? Canh.dung(sanE, "phoden", { vai: "chieu" }) : null;
    if (Canh) { const m = (Canh.get("sandau").mau || {}).phieu; if (m) { el.style.setProperty("--p1", m[0]); el.style.setProperty("--p2", m[1]); } }
    let S, SD = null, SG = null, s = null, canh = "", khungCu = "", lopCu = "", dsCu = "", ketRoi = "", mocAm = {}, hiepCu = -2, anh = null, tl = 1.5, VAT = [], VD = null, B = null, bang = null, bangK = "", dich = 0, tt = null;
    const px = (n) => (n * S.w) / S.VW, mot = (k, f) => { if (!mocAm[k]) { mocAm[k] = 1; f(); } }, viet = (e, h) => { if (e._h !== h) { e._h = h; e.innerHTML = h; } }, SO = () => (s && s.T) || Number(ctx.cfg.manh) || 20;
    layTranh(ctx).then((x) => { tt = x; if (!x.img) return; const i = new Image(); i.onload = () => { anh = i; tl = kep(i.naturalWidth / i.naturalHeight, 0.6, 2.1); B = null; }; i.src = x.img; });

    /* --- Bảng tranh --- đo theo đơn vị u của giao diện để ba cột luôn khít nhau. dich 0: đang chơi; 1: mở cả tranh */
    const doBang = () => {
      if (!S || !S.VW) return;
      const U = parseFloat(el.style.getPropertyValue("--u")) || 1, k = (U * S.VW) / S.w, W = S.VW, HH = S.VH, vua = (w, h) => { let a = h * tl, b = h; if (a > w) ((a = w), (b = w / tl)); return [a, b]; };
      const [w0, h0] = vua(W - 620 * k, HH - 118 * k), [w1, h1] = vua(W - 620 * k, HH - 250 * k), [cot, hang] = R.luoi(SO(), tl);
      B = { k, cot, hang, w0, h0, w1, h1, y0: HH / 2 - h0 / 2, y1: 156 * k + 34 * k, thu: R.thuTu(SO(), cot, ctx.ma), khung: R.khung(w0 / k, h0 / k, Math.min(2.2, k * S.K)), d: Math.ceil(Math.max(w0 / cot, h0 / hang) * S.K) };
      bangK = "";
      el.style.setProperty("--bw", `${px(w0 / 2 + 34 * k)}px`);
    };
    const o = (i) => { const c = i % B.cot, r = Math.floor(i / B.cot); return [c / B.cot, r / B.hang, 1 / B.cot, 1 / B.hang, (c + r) % 2, c, r]; };
    const phan = (x, i, X, Y, W, Hh) => { const [a, b, c, d] = o(i); if (anh) x.drawImage(anh, a * anh.naturalWidth, b * anh.naturalHeight, c * anh.naturalWidth, d * anh.naturalHeight, X, Y, W, Hh); else { x.fillStyle = "#3A2B55"; x.fillRect(X, Y, W, Hh); } };
    // Phần đứng yên của bảng vẽ sẵn một lần, chỉ mảnh đang lật mới vẽ mỗi khung hình
    const dungBang = (mo, lat) => {
      const k = `${mo.size}|${lat.length}|${anh ? 1 : 0}|${B.w0.toFixed(1)}`; if (bangK === k && bang) return bang;
      bangK = k; bang = bang || document.createElement("canvas"); bang.width = Math.ceil(B.w0 * S.K); bang.height = Math.ceil(B.h0 * S.K);
      const x = bang.getContext("2d"); x.setTransform(bang.width, 0, 0, bang.height, 0, 0); x.clearRect(0, 0, 1, 1);
      for (let i = 0; i < SO(); i++) { if (lat.includes(i)) continue; const [a, b, c, d, g] = o(i); mo.has(i) ? phan(x, i, a, b, c + 0.0006, d + 0.0006) : x.drawImage(R.gach(g, B.d), a, b, c, d); }
      return bang;
    };
    const veTranh = (x, t, dt) => {
      const e = (ctx.gio() - s.t) / 1000, moHet = s.b === "mo", q = kep(e / 0.9, 0, 1); dich += ((moHet ? 1 : 0) - dich) * (it ? 1 : Math.min(1, dt * 5));
      const w = B.w0 + (B.w1 - B.w0) * dich, h = B.h0 + (B.h1 - B.h0) * dich, X = S.VW / 2 - w / 2, Y = B.y0 + (B.y1 - B.y0) * dich, L = lich(s), T0 = SO();
      const san = s.b === "lat" ? s.mo - (s.m || 0) : s.mo, mo = new Set(B.thu.slice(0, san)), sap = moHet ? B.thu.slice(s.mo) : B.thu.slice(san, s.mo), P = sap.map((i, j) => { const z = o(i), t0 = moHet ? 0.7 + (z[5] + z[6]) * 0.1 : L.mo + j * L.buoc; return [i, kep((e - t0) / 0.52, 0, 1), t0]; });
      P.forEach(([i, p, t0], j) => { if (p >= 1) mo.add(i); if (p > 0) mot(`${s.h}|${s.b}|${i}`, () => { if (e - t0 > 0.6) return; T.go(null, 0, moHet ? 0.35 : 0.7); T.vut(0.12); }); if (p > 0.62) mot(`${s.h}|${s.b}|x${i}`, () => { if (e - t0 > 0.9 || !SG || it) return; const [a, b, c, d] = o(i), x1 = px(X + (a + c / 2) * w), y1 = px(Y + (b + d / 2) * h); moHet ? j % 3 || SG.vong(x1, y1, { mau: "#FFE3A6", co: px(w * c * 1.3), t: 520 }) : (SG.no(x1, y1, { mau: "#FFE3A6", co: px(w * c * 1.5), t: 560 }), SG.vong(x1, y1, { mau: "#FFD27A", co: px(w * c * 1.9), t: 640 })); }); });
      const lat = P.filter((y) => y[1] > 0 && y[1] < 1), f = w / B.w0, kk = B.khung, z = B.k * f;
      x.drawImage(kk.c, X - kk.ox * z, Y - kk.oy * z, kk.w * z, kk.h * z);
      x.drawImage(dungBang(mo, lat.map((y) => y[0])), X, Y, w, h);
      lat.forEach(([i, p]) => { const [a, b, c, d, g] = o(i), W = c * w, Hh = d * h, cx = X + (a + c / 2) * w, cy = Y + (b + d / 2) * h, co = Math.cos(p * Math.PI), nang = Math.sin(p * Math.PI); x.save(); x.fillStyle = "#1B1024"; x.fillRect(X + a * w, Y + b * h, W, Hh); x.translate(cx, cy); x.scale(Math.max(0.02, Math.abs(co)) * (1 + nang * 0.1), 1 + nang * 0.1); x.shadowColor = "rgba(0,0,0,.6)"; x.shadowBlur = 16 * nang * S.K; p < 0.5 ? x.drawImage(R.gach(g, B.d), -W / 2, -Hh / 2, W, Hh) : phan(x, i, -W / 2, -Hh / 2, W, Hh); x.shadowBlur = 0; x.fillStyle = p < 0.5 ? `rgba(10,6,20,${(nang * 0.45).toFixed(3)})` : `rgba(255,240,200,${(nang * 0.5).toFixed(3)})`; x.fillRect(-W / 2, -Hh / 2, W, Hh); x.restore(); });
      // vệt sáng chậm rãi lướt qua mặt gạch lúc cả lớp đang nghĩ
      if (!it && !moHet && e > L.xong) { const g0 = ((t * 0.16) % 1) * 1.6 - 0.3; if (g0 < 1.2) { x.save(); x.beginPath(); for (let i = 0; i < T0; i++) if (!mo.has(i)) { const [a, b, c, d] = o(i); x.rect(X + a * w, Y + b * h, c * w, d * h); } x.clip(); x.translate(X + g0 * w, Y); x.transform(1, 0, -0.35, 1, 0, 0); const gr = x.createLinearGradient(-90, 0, 90, 0); gr.addColorStop(0, "rgba(255,250,230,0)"); gr.addColorStop(0.5, "rgba(255,250,230,.26)"); gr.addColorStop(1, "rgba(255,250,230,0)"); x.fillStyle = gr; x.fillRect(-90, 0, 180 + h * 0.35, h); x.restore(); } }
      hat.ve(x, dt);
      VAT = [{ loai: "tranh", ten: "bức tranh", x: X - 34 * z, y: Y - 34 * z, w: w + 68 * z, h: h + 68 * z }];
      if (moHet && e > 0.7 + (B.cot + B.hang) * 0.1 + 0.5) mot("mo|xong", () => { T.do(); T.thang(); if (SG && !it) { SG.quet(px(X), px(Y), px(w), px(h), { t: 900 }); SG.phao(S.w * 0.14, S.h, { goc: -64, luc: 1.35 * px(1), so: 80, mau: ["#FFE08A", "#F4E8CC", "#B5432B", "#7CC4FF"] }); SG.phao(S.w * 0.86, S.h, { goc: -116, luc: 1.35 * px(1), so: 80, mau: ["#FFE08A", "#F4E8CC", "#1E8F8A", "#FF8A5C"] }); } });
      void q;
    };
    const ve = (x, dt, t, st) => { S = st; s = ctx.san; VAT = []; Z.nhe = st.net < 0.99; if (!B) doBang(); if (B && canh === "tranh" && s) veTranh(x, t, dt); };

    /* --- Cảnh câu hỏi --- */
    const vua = () => { if (!E.hoi.firstElementChild || canh !== "hoi") return; const cao = () => [...E.hoi.children].reduce((a, e) => Math.max(a, e.offsetTop + e.offsetHeight), 0), max = E.hoi.clientHeight; let z = 1; E.hoi.style.setProperty("--z", 1); while (cao() > max + 2 && z > 0.5) E.hoi.style.setProperty("--z", (z -= 0.03).toFixed(2)); };
    const cauHoi = (xem) => {
      const k = `${s.h}|${xem}`; if (khungCu === k) return;
      const q = ctx.cau(s.i), key = xem ? ctx.khoa(s.i) : null; if (!q) return;
      khungCu = k;
      const L = caLop(ctx, s), l = ctx.nguoi.map((x) => u.get(ctx.D, `ans/${x.uid}/1/${s.i}`)).filter((a) => a && a.v !== "");
      E.hoi.innerHTML = San.Cau.bang(q, { nhan: `${s.h + 1} / ${s.N}`, key, dem: xem ? San.Cau.dem(q, l.map((a) => a.v)) : null, tong: l.length, dung: L.dung, n: L.n, cs: 0, giai: key && ctx.cfg.exp !== false && A.plain(key.e) ? A.clean(key.e) : "" });
      E.hoi.className = `tt-hoi ${xem ? "xem" : ""}`; vua(); u.$$("img", E.hoi).forEach((im) => im.complete || im.addEventListener("load", vua, { once: true }));
    };
    // Cả lớp một hàng: bạn nào gửi rồi thì sáng; công bố rồi thì bạn đúng giữ sáng, viền xanh
    const veLop = (xem) => {
      const L = caLop(ctx, s), k = JSON.stringify([s.h, xem, L.l.map((y) => [y.x.uid, y.x.av, y.t.tl ? 1 : 0, xem ? y.t.r : 0])]); if (lopCu === k) return;
      lopCu = k; let e = E.lop.firstElementChild; if (!e) { E.lop.innerHTML = "<section><p></p><div></div></section>"; e = E.lop.firstElementChild; }
      const [p, g] = e.children, con = new Map([...g.children].map((x) => [x.dataset.k, x])); E.lop.dataset.dong = L.n > 56 ? 1 : 0;
      viet(p, xem ? `<b>${L.dung}<small>/${L.n}</small></b> bạn trả lời đúng` : `<b>${L.tl}<small>/${L.n}</small></b> bạn đã trả lời`);
      L.l.forEach((y) => { let x = con.get(y.x.uid); if (!x) { x = document.createElement("span"); x.dataset.k = y.x.uid; g.appendChild(x); } con.delete(y.x.uid); if (x._av !== y.x.av) { x._av = y.x.av; x.innerHTML = `<img src="${TH.anh(y.x.av, { khung: "dau", co: 96 })}" alt="">`; } x.title = y.x.ten; x.className = xem ? (y.t.r === 1 ? "co d" : "") : y.t.tl ? "co" : ""; });
      con.forEach((x) => x.remove());
    };
    const veDau = () => { const [a, , b] = H.el.children, n = doanRa(ctx).length; viet(a, `<p class="lt-o">Đã lật <b>${s ? (s.b === "lat" ? s.mo - (s.m || 0) : s.mo) || 0 : 0}</b>/${SO()} mảnh</p>`); viet(b, `<p class="lt-o">${n ? `<b>${n}</b> bạn đã đoán ra` : "Chưa bạn nào đoán ra"}</p>`); };

    /* --- Cột phải: ai đã đoán ra --- */
    const veDoan = () => {
      const l = doanRa(ctx), k = l.map((y) => y.x.uid).join(); if (dsCu === k && E.ds._co) return;
      const cu = new Set([...E.ds.children].map((x) => x.dataset.k)), max = 9, d = l.length > max ? l.slice(l.length - max + 1) : l; dsCu = k; E.ds._co = 1;
      viet(E.h2, l.length ? `<b>${l.length}</b> bạn đã đoán ra` : "Chưa bạn nào đoán ra");
      E.ds.innerHTML = (l.length > max ? `<li class="them" data-k="_">${l.length - max + 1} bạn trước đó</li>` : "") + d.map((y) => `<li data-k="${u.esc(y.x.uid)}"><img src="${TH.anh(y.x.av, { khung: "dau", co: 96 })}" alt=""><span>${u.esc(San.tenNgan(y.x.ten))}</span></li>`).join("");
      [...E.ds.children].forEach((x) => { if (cu.has(x.dataset.k) || !cu.size || it || !x.animate) return; x.animate([{ opacity: 0, transform: "translateX(24px)" }, { opacity: 1, transform: "none" }], { duration: 360, easing: "cubic-bezier(.2,1.2,.3,1)" }); });
      if (l.length > cu.size && cu.size) T.dungCau(0.4);
    };

    const datCanh = (k) => {
      if (canh === k) return;
      const cu = canh; canh = k; el.dataset.canh = k; E.hoi.hidden = E.lop.hidden = k !== "hoi"; E.t.hidden = E.p.hidden = k !== "tranh"; E.vd.hidden = k !== "ket"; if (k !== "tranh") E.ten.hidden = true; H.an(k !== "hoi");
      if (k !== "hoi") khungCu = lopCu = "";
      if (k === "tranh" && cu !== "tranh") { dich = s && s.b === "mo" ? 1 : 0; S && S.hop.animate && !it && S.hop.animate([{ opacity: 0, transform: "scale(.96)" }, { opacity: 1, transform: "none" }], { duration: 320, easing: "cubic-bezier(.2,.9,.25,1)" }); }
      if (S && S.ngung) S.ngung(k === "ket");
    };

    const capNhat = () => {
      s = ctx.san; H.dung();
      if (!S) return;
      if (!s) { veDau(); datCanh("cho"); return; }
      if (hiepCu !== s.h) { hiepCu = s.h; mocAm = {}; khungCu = lopCu = ""; }
      nhip();
    };
    const nhip = () => {
      s = ctx.san; if (!s || !S) return;
      const e = (ctx.gio() - s.t) / 1000;
      el.classList.toggle("nghi", ctx.meta.status === "pause");
      if (s.b === "ket") return ket();
      if (s.b === "hoi" || s.b === "xem") {
        const xem = s.b === "xem"; datCanh("hoi"); veDau();
        if (xem) mot(`${s.h}|xem`, () => T.dungCau()); else mot(`${s.h}|mo`, () => { T.chieng(0.3); T.vut(0.2); });
        cauHoi(xem); veLop(xem);
        if (!xem) { const tong = s.d + (Number((ctx.state.more || {})[s.i]) || 0), c = Math.max(0, Math.ceil(Math.min(tong, tong - e))); H.gio(c, "", c <= 5); if (c <= 5 && c > 0) mot(`${s.h}|g${c}`, () => T.go(null, 0, 0.5)); } else H.gio("");
        return;
      }
      datCanh("tranh"); veDoan();
      const L = lich(s), het = s.b === "mo", c = Math.ceil(L.het - e), ds = doanRa(ctx);
      if (!het) {
        const da = s.mo - (s.m || 0) + (s.m ? Math.max(0, Math.min(s.m, Math.floor((e - L.mo - 0.3) / L.buoc) + 1)) : 0), xong = e > L.xong;
        viet(E.m, `<b>${da}</b><small>/${s.T} mảnh</small>`);
        viet(E.l, xong && s.mo ? (s.c ? "Lần đoán cuối. Em gửi trên máy nhé" : "Em đoán ra chưa? Gửi trên máy nhé") : `${s.dg}/${s.n} bạn đúng,<br>${s.m ? `lật thêm ${s.m} mảnh` : "chưa lật được mảnh nào"}`);
        const dem = xong && s.mo && c > 0; viet(E.g, dem ? String(c) : ""); E.g.className = `lt-g ${dem ? "" : "trong"} ${c <= 5 ? "gap" : ""}`; if (dem && c <= 5) mot(`${s.h}|l${c}`, () => T.go(null, 0, 0.5));
        E.ten.hidden = true; el.classList.remove("lt-het");
      } else {
        el.classList.add("lt-het"); E.p.hidden = !ds.length; viet(E.g, ""); E.g.className = "lt-g trong"; viet(E.m, ""); viet(E.l, "");
        if (e > 0.4) { E.ten.hidden = false; const ten = s.kw || "Bức tranh của thầy cô", som = ds[0]; viet(E.h1, u.esc(ten)); viet(E.phu, som ? `${ds.length} bạn đoán ra, sớm nhất là ${u.esc(som.x.ten)} khi mới lật ${som.r.m} mảnh` : "Chưa bạn nào đoán ra trước lúc mở tranh"); }
      }
    };

    /* --- Vinh danh --- */
    const ket = () => {
      const k = `${s.t}`; if (ketRoi === k) return;
      ketRoi = k; datCanh("ket"); H.gio("");
      const X = xepHang(ctx).filter((y) => y.o.sao > 0), l = X.slice(0, 3);
      VD && VD.huy();
      VD = v.vinhDanh(el, E.vd, { h1: s.kw ? `Bức tranh: ${u.esc(s.kw)}` : "Mở được bức tranh rồi", ts: [], ds: l.map((y) => ({ av: y.x.av, ten: y.x.ten, chu: `${San.so(y.o.sao)} điểm${y.o.doan ? `, đoán ra khi lật ${y.o.manh} mảnh` : ""}` })), mau: ["#B5432B", "#FFE08A"], SD, SG, S, con: () => ketRoi === k && el.isConnected });
    };

    S = v.canh(el, { cao: 900, ve, trong: true, doi: (st) => { S = st; B = null; } });
    el.insertBefore(S.hop, $(".tt-che", el).nextSibling);
    if (Sang) { const g = document.createElement("div"); g.className = "sn-sau"; el.insertBefore(g, S.hop); SD = Sang.lop(g); SG = Sang.lop(el, { z: 4 }); }
    const doU = () => { const r = el.getBoundingClientRect(); if (r.width < 10) return; el.style.setProperty("--u", Math.min(r.width / 1600, r.height / 825).toFixed(4)); el.style.setProperty("--dx", `${((r.height / 900) * 424 * Math.min(1, (r.width / r.height) * 0.6)).toFixed(1)}px`); B = null; vua(); };
    doU();
    const ro = new ResizeObserver(doU); ro.observe(el);
    window.__vat = () => (canh === "tranh" ? VAT : []).map((q) => { const k = S.w / S.VW, r = el.getBoundingClientRect(); return { loai: q.loai, ten: q.ten, x: r.left + q.x * k, y: r.top + q.y * k, w: q.w * k, h: q.h * k }; });
    L360.AN && L360.AN.phat && L360.AN.phat("lattranh", { to: 0.5, moc: ctx.meta.at, gio: ctx.gio });
    const h = setInterval(nhip, 120);
    return { capNhat, huy() { clearInterval(h); ro.disconnect(); VD && VD.huy(); SG && SG.huy(); SD && SD.huy(); S.huy(); nen && nen.huy && nen.huy(); window.__vat = null; el.innerHTML = ""; el.classList.remove("nghi", "lt-het"); delete el.dataset.canh; }, S };
  };

  /* ================= TỔNG KẾT ================= */
  const tinh = (ctx) => {
    const D = ctx.D || {}, nq = ctx.meta.n || 0, hs = {}, cau = [], l = ctx.nguoi;
    for (let i = 0; i < nq; i++) { const c = { i, dung: 0, lam: 0, chacSai: 0 }; l.forEach((x) => { const a = u.get(D, `ans/${x.uid}/1/${i}`), r = a ? San.cham(ctx, i, a.v) : null; if (r == null) return; c.lam++; if (r === 1) c.dung++; }); c.pt = c.lam ? Math.round((c.dung / c.lam) * 100) : null; cau.push(c); }
    l.forEach((x) => (hs[x.uid] = diemCua(ctx, x.uid)));
    const giai = [], som = doanRa(ctx)[0], gioi = xepHang(ctx)[0];
    if (som) giai.push({ ten: "Đoán ra sớm nhất", uid: som.x.uid, nguoi: som.x.ten, chu: `khi mới lật ${som.r.m} mảnh` });
    if (gioi && gioi.o.dung) giai.push({ ten: "Nhiều điểm nhất", uid: gioi.x.uid, nguoi: gioi.x.ten, chu: `${San.so(gioi.o.sao)} điểm` });
    return { doi: [], cau, hs, giai, kho: cau.filter((c) => c.lam && c.pt < 75).sort((a, b) => a.pt - b.pt).slice(0, 2) };
  };

  San.lattranh = { ten: "Lật tranh", mo: San.get("lattranh").mo, luat: San.get("lattranh").luat, can: { doi: null, nhip: "gv" }, dan, chieu, may: (el, ctx) => San.latMay(el, ctx), tinh, _: { lich, thuong, khop, gon, caLop, doanRa, diemCua, xepHang } };
})();
