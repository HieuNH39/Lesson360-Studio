/* 360° Arena – màn chiếu: TINH THÔNG và VINH DANH.
   Đầu Tò He đi trên đường lên (Canh.duong); nhiều bạn cùng chỗ thì xếp quây sát nhau, quá sáu thì gom "+N". Trái ba ô số lớn, phải danh sách cả lớp chia theo năm bậc khoa bảng.
   Danh sách đứng yên: thầy cô tự kéo để xem, hoặc bấm một bậc ở hàng trên để tới thẳng bậc ấy. Trong một bậc xếp theo tên nên điểm đổi mà tên không chạy; em nào lên bậc mới thì vài giây một lần mới chuyển nhóm.
   Kết thúc: diều sáo chở ba bạn được ghi nhận (lên đỉnh đầu tiên, bền chí nhất, tiến bộ nhất), không xếp hơn thua. */
(function () {
  const L360 = window.L360, u = L360.u, A = L360.Arena, C = L360.Chieu, { vn } = C, esc = u.esc, { Canh } = L360;
  const DAU = 48, NS = "http://www.w3.org/2000/svg"; // cỡ một đầu nhân vật trên đường
  // Cách xếp trong một cụm: toạ độ tính theo cỡ đầu, không chạm nhau
  const CUM = { 1: [[0, 0]], 2: [[-0.53, 0], [0.53, 0]], 3: [[0, -0.5], [-0.55, 0.46], [0.55, 0.46]], 4: [[-0.53, -0.53], [0.53, -0.53], [-0.53, 0.53], [0.53, 0.53]], 5: [[-0.55, -0.53], [0.55, -0.53], [-1.08, 0.53], [0, 0.53], [1.08, 0.53]], 6: [[-1.07, -0.53], [0, -0.53], [1.07, -0.53], [-1.07, 0.53], [0, 0.53], [1.07, 0.53]] };
  const TAM = { 1: 0.52, 2: 1.06, 3: 1.06, 4: 1.06, 5: 1.6, 6: 1.6 }; // nửa bề ngang của cụm

  const CONG = 46; // nửa bề ngang cổng Xuất phát của cảnh (cả ba cảnh cùng một chỗ): bạn chưa vững câu nào đứng chờ trước cổng, không che chữ trên cổng

  // Chia chỗ trong một cụm sao cho các bạn đang đứng đó phải nhích ít nhất, để không ai lướt qua ai. ds: [{x, y} | null (vừa tới)]; o: [[x, y]…]
  const chiaCho = (ds, o) => {
    const n = ds.length, dung = o.map(() => false), dang = new Array(n);
    let tot = Infinity, kq = null;
    const thu = ds.map((d, i) => i).sort((a, b) => (ds[a] ? 0 : 1) - (ds[b] ? 0 : 1)); // bạn đã đứng sẵn chọn trước
    const di = (k, phi) => {
      if (phi >= tot) return;
      if (k === n) return void ((tot = phi), (kq = dang.slice()));
      const i = thu[k], d = ds[i];
      for (let j = 0; j < o.length; j++) {
        if (dung[j]) continue;
        dung[j] = true; dang[i] = j;
        di(k + 1, phi + (d ? (d.x - o[j][0]) ** 2 + (d.y - o[j][1]) ** 2 : j * 0.01));
        dung[j] = false;
        if (!d) break; // các bạn vừa tới như nhau, lấy chỗ trống đầu tiên
      }
    };
    di(0, 0);
    return kq || ds.map((_, i) => i);
  };

  C.tinh = (e, K) => {
    e.innerHTML = `<div class="ti"><svg class="ti-d" aria-hidden="true"><path/></svg><div class="ti-n"></div><section class="ti-o"></section><aside class="ti-l"></aside></div>`;
    const g = e.firstElementChild, svg = u.$(".ti-d", e), n = u.$(".ti-n", e), o = u.$(".ti-o", e), al = u.$(".ti-l", e), co = new Map(), gom = new Set();
    let cuoi = null, cdCu = "", luc = 0, hen = 0, V1 = null, mung = false;
    // ----- Danh sách theo bậc
    const NHIP = 5000, XEM = 3500, yen = () => matchMedia("(prefers-reduced-motion:reduce)").matches; // hai lần chia lại cách nhau ít nhất NHIP; đang kéo xem thì đợi yên tay XEM
    al.innerHTML = `<nav class="ti-t" aria-label="Năm bậc">${A.BAC.map((b, i) => `<button type="button" data-b="${i}" title="${b.ten}: ${b.nho.toLowerCase()}">${A.bacIc(i)}<b>0</b></button>`).join("")}</nav><div class="ti-c">${A.BAC.map((b, i) => `<section data-b="${i}" style="--m:${b.mau}"><h2>${A.bacIc(i)}<span>${b.ten}<small>${b.nho}</small></span><i>0</i></h2><div></div></section>`).join("")}</div>`;
    const nut = u.$$(".ti-t button", al), kc = u.$(".ti-c", al), muc = u.$$("section", kc), hang = new Map();
    let yenTu = 0, lucDs = 0, henDs = 0, bacCu = null;
    const cham = () => (yenTu = Date.now()), thoiKeo = C.keo(kc, cham);
    ["wheel", "pointerdown", "pointermove", "touchmove"].forEach((k) => kc.addEventListener(k, cham, { passive: true }));
    const soi = () => { const y = kc.scrollTop + 4; let k = -1; muc.forEach((x, i) => { if (!x.hidden && x.offsetTop <= y) k = i; }); nut.forEach((b, i) => b.classList.toggle("on", i === k)); };
    kc.addEventListener("scroll", soi, { passive: true });
    nut.forEach((b, i) => (b.onclick = () => { cham(); kc.scrollTo({ top: muc[i].offsetTop, behavior: yen() ? "auto" : "smooth" }); }));
    // Từng em: số câu đã vững đổi ngay tại chỗ, không đụng tới thứ tự
    const mot = (b, hep) => {
      let x = hang.get(b.uid);
      if (!x) { const e = u.html(`<div class="ti-h" data-hs="${b.uid}"><img class="dau" alt="" draggable="false"><b></b><span><em></em><i></i></span></div>`); hang.set(b.uid, (x = { e, im: u.$("img", e), t: u.$("b", e), s: u.$("em", e), n: u.$("i", e) })); }
      if (x.av !== b.av) x.im.src = A.thAnh((x.av = b.av), { khung: "dau" });
      const t = C.tenVua(b, hep ? 112 : 164, 18), v = String(b.tinh.vung), n = `/${b.tinh.tong}`;
      if (x.tv !== t) x.t.textContent = x.tv = t;
      if (x.sv !== v) x.s.textContent = x.sv = v;
      if (x.nv !== n) x.n.textContent = x.nv = n;
      x.e.classList.toggle("mat", b.tt === "mat");
    };
    const xepDs = () => {
      if (bacCu && Date.now() - yenTu < XEM) return void (henDs = setTimeout(xepDs, 700));
      henDs = 0;
      lucDs = Date.now();
      const nhom = A.BAC.map(() => []), nay = new Map();
      V1.theoTen.forEach((b) => { const k = A.bac(b.tinh); nhom[k].push(b); nay.set(b.uid, k); });
      // Giữ nguyên chỗ thầy cô đang nhìn: lấy một em không đổi bậc ở mép trên khung làm mốc
      const y0 = kc.scrollTop, neo = y0 > 4 && bacCu ? V1.ban.map((b) => hang.get(b.uid)).filter((x, i) => x && x.e.isConnected && bacCu.get(V1.ban[i].uid) === nay.get(V1.ban[i].uid) && x.e.offsetTop >= y0).sort((a, b) => a.e.offsetTop - b.e.offsetTop)[0] : null, d0 = neo ? neo.e.offsetTop - y0 : 0;
      nhom.forEach((l, i) => {
        const o1 = muc[i].lastElementChild;
        l.forEach((b, k) => { const e = hang.get(b.uid).e; if (o1.children[k] !== e) o1.insertBefore(e, o1.children[k] || null); });
        muc[i].hidden = !l.length;
        u.$("h2 i", muc[i]).textContent = u.$("b", nut[i]).textContent = l.length;
        nut[i].disabled = !l.length;
      });
      hang.forEach((x, id) => nay.has(id) || (x.e.remove(), hang.delete(id)));
      if (neo) kc.scrollTop = neo.e.offsetTop - d0;
      if (bacCu) nay.forEach((k, id) => { const e = hang.get(id).e; if (bacCu.has(id) && bacCu.get(id) !== k && !yen() && e.animate) e.animate([{ opacity: 0, background: `${A.BAC[k].mau}66` }, { opacity: 1, background: `${A.BAC[k].mau}66`, offset: 0.2 }, { opacity: 1, background: `${A.BAC[k].mau}00` }], { duration: 2600, easing: "ease-out" }); });
      bacCu = nay;
      soi();
    };
    const dsVe = () => {
      if (!V1) return;
      const hep = K.H() > 1040; // màn 4:3: danh sách hẹp lại để không chạm khúc ngoặt của đường
      al.classList.toggle("hep", hep);
      V1.ban.forEach((b) => mot(b, hep));
      const doi = !bacCu || V1.ban.length !== bacCu.size || V1.ban.some((b) => bacCu.get(b.uid) !== A.bac(b.tinh));
      if (!bacCu || V1.ban.some((b) => !bacCu.has(b.uid)) || [...bacCu.keys()].some((id) => !V1.ban.some((b) => b.uid === id))) (clearTimeout(henDs), (yenTu = 0), xepDs());
      else if (doi && !henDs) henDs = setTimeout(xepDs, Math.max(600, NHIP - (Date.now() - lucDs)));
    };
    const cho = (duong, p) => { const q = duong.vt(p); return K.canhKhung(q.x, q.y); };
    // Gom những bạn đứng gần nhau thành cụm, cụm nào chạm nhau thì nhập lại
    const cum = (V, duong) => {
      // Ba bảng chữ trong cảnh (cổng Xuất phát, bảng "100% vững", cổng trên đỉnh) luôn đọc được: chưa vững câu nào thì đứng chờ trước cổng,
      // lên đỉnh rồi thì đứng một hàng dưới cổng, cụm nào tới gần bảng "100% vững" thì né sang trái hoặc xuống dưới bảng
      const g0 = K.canhKhung(0, 0), s = K.canhKhung(1, 0).x - g0.x, bx = (x) => g0.x + x * s, by = (y) => g0.y + y * s;
      const doi = V.theoVao.filter((b) => !b.tinh.vt), dinh = V.theoVao.filter((b) => b.tinh.dinh);
      const l = V.theoVao.filter((b) => b.tinh.vt && !b.tinh.dinh).map((b) => ({ p: Math.min(b.tinh.vt, 0.935), b: [b] }));
      const dat = (c) => {
        const q = cho(duong, c.p), n = c.b.length;
        c.x = q.x;
        c.y = q.y;
        if (c.b === dinh) return (c.hang = true), void (c.y = Math.max(q.y, by(176) + DAU / 2 + 8));
        c.r = TAM[Math.min(6, n)] * DAU;
        if (c.b === doi) return void (c.x -= CONG * s + c.r + 10);
        if (c.p < 0.2) c.x = Math.max(c.x, cho(duong, 0).x + CONG * s + 8 + c.r); // vừa rời cổng Xuất phát thì đứng hẳn sang phải, không che chữ trên cổng
        const h = (n > 2 ? 1.03 : 0.5) * DAU, tren = c.y - 6 - h;
        if (c.x + c.r <= bx(650) || c.x - c.r >= bx(784) || tren >= by(306) || c.y + h <= by(258)) return;
        if (c.p >= 0.885) c.x = bx(650) - c.r;
        else c.y += by(306) - tren;
      };
      l.forEach(dat);
      for (let lap = 0; lap < 60; lap++) {
        let i, j, hit = null;
        for (i = 0; i < l.length && !hit; i++) for (j = i + 1; j < l.length; j++) {
          const a = l[i], b = l[j], dx = Math.abs(a.x - b.x), dy = Math.abs(a.y - b.y), hy = (a.b.length > 2 ? 1.06 : 0.53) * DAU + (b.b.length > 2 ? 1.06 : 0.53) * DAU;
          if (dx < a.r + b.r + 3 && dy < hy + 3 && Math.abs(a.p - b.p) < 0.34) { hit = [i, j]; break; }
        }
        if (!hit) break;
        const [a, b] = [l[hit[0]], l[hit[1]]], n1 = a.b.length, n2 = b.b.length;
        a.p = (a.p * n1 + b.p * n2) / (n1 + n2);
        a.b = a.b.concat(b.b);
        dat(a);
        l.splice(hit[1], 1);
      }
      [[0, doi], [1, dinh]].forEach(([p, b]) => { if (!b.length) return; const c = { p, b }; dat(c); l.push(c); });
      return l;
    };
    const duongVe = () => {
        hen = 0;
        luc = Date.now();
        const V = V1, duong = Canh.duong(V.cd), T = V.tinh, H = K.H(), canh = K.canh();
        canh && canh.nhan && canh.nhan(T.p / 100);
        // ----- đường lên: nét đứt trắng
        const kh = `${V.cd}|${H}|${K.canhKhung(0, 0).x}|${innerWidth}`;
        if (kh !== cdCu) {
          cdCu = kh;
          svg.setAttribute("viewBox", `0 0 1600 ${H}`);
          svg.firstElementChild.setAttribute("d", Array.from({ length: 161 }, (_, i) => { const q = cho(duong, i / 160); return `${i ? "L" : "M"}${q.x.toFixed(1)} ${q.y.toFixed(1)}`; }).join(""));
          cuoi = null;
        }
        // ----- các bạn trên đường
        const l = cum(V, duong), dich = new Map(), nhom = [];
        l.forEach((c) => {
          const M = c.hang ? 5 : 6, du = c.b.length > M, m = Math.min(M, c.b.length), xep = c.hang ? Array.from({ length: m }, (_, i) => [(i - (m - 1) / 2) * 1.07, 0]) : CUM[m];
          // ai vừa nhúc nhích thì được hiện mặt, còn lại gom vào "+N"
          const b = du ? c.b.slice().sort((x, y) => (y.cuoi ? y.cuoi.t : 0) - (x.cuoi ? x.cuoi.t : 0)) : c.b;
          const o = xep.map((q) => [c.x + q[0] * DAU, c.y - 6 + q[1] * DAU]), hien = du ? b.slice(0, M - 1) : b;
          const cho1 = chiaCho(hien.map((x) => { const q = co.get(x.uid); return q && !q.an && Math.abs(q.vt - x.tinh.vt) < 1e-4 ? q : null; }), du ? o.slice(0, M - 1) : o);
          hien.forEach((x, i) => dich.set(x.uid, { x: o[cho1[i]][0], y: o[cho1[i]][1], an: false }));
          if (du) b.slice(M - 1).forEach((x) => dich.set(x.uid, { x: o[M - 1][0], y: o[M - 1][1], an: true }));
          if (du) nhom.push({ x: c.x + xep[M - 1][0] * DAU, y: c.y - 6 + xep[M - 1][1] * DAU, n: b.length - M + 1, k: Math.round(c.p * 1000) });
        });
        V.ban.forEach((b) => {
          const t = dich.get(b.uid);
          let q = co.get(b.uid);
          const moi = !q;
          if (moi) {
            q = { el: u.html(`<img class="ti-b" data-hs="${b.uid}" alt="${esc(b.ten)}" title="${esc(b.ten)}" draggable="false">`) };
            co.set(b.uid, q);
            n.appendChild(q.el);
          }
          if (q.av !== b.av) q.el.src = A.thAnh((q.av = b.av), { khung: "dau" });
          const cu = q.vt, len = !moi && cuoi && b.tinh.vt > cu + 1e-4, xuong = !moi && cuoi && b.tinh.vt < cu - 1e-4, f = (p, z) => `translate(${(p.x - DAU / 2).toFixed(1)}px,${(p.y - DAU / 2).toFixed(1)}px)${z ? ` scale(${z})` : ""}`, dong = q.el.animate && !matchMedia("(prefers-reduced-motion:reduce)").matches;
          if ((len || xuong) && dong) {
            // Đi đúng theo đường, không cắt ngang núi: thu nhỏ trong một đốm sáng, chạy SAU LƯNG các bạn đang đứng, tới nơi mới hiện đủ cỡ
            const m = 14, D = len ? Math.min(1700, 900 + (b.tinh.vt - cu) * 2600) : 620, z = [], an0 = q.an, sang = u.html(`<i class="ti-q"></i>`);
            for (let i = 0; i <= m; i++) { const w = i === 0 ? { x: q.x, y: q.y } : i === m ? t : cho(duong, cu + ((b.tinh.vt - cu) * i) / m); z.push(i && i < m ? { x: w.x, y: w.y - 6 } : w); }
            q.chay && q.chay.forEach((a) => a.cancel());
            q.sang && q.sang.remove();
            n.prepend((q.sang = sang));
            q.el.classList.add("di");
            q.el.dataset.deDuoc = ""; // đang chạy sau lưng các bạn: phép thử chồng lấn bỏ qua
            const nho = 0.46, a1 = q.el.animate(z.map((w, i) => ({ transform: f(w, i === 0 ? (an0 ? 0.2 : 1) : i === m ? 1 : nho), offset: i === 0 ? 0 : i === m ? 1 : 0.14 + (0.7 * (i - 1)) / (m - 2), easing: i === m - 1 ? "cubic-bezier(.3,1.5,.5,1)" : "linear", ...(t.an ? { opacity: i === m ? 0 : 1 } : i === 0 && an0 ? { opacity: 0 } : { opacity: 1 }) })), { duration: D, easing: "linear" });
            const a2 = sang.animate(z.map((w, i) => ({ transform: f(w), opacity: i === 0 || i === m ? 0 : 1, offset: i === 0 ? 0 : i === m ? 1 : 0.14 + (0.7 * (i - 1)) / (m - 2) })), { duration: D, easing: "linear", fill: "both" });
            q.chay = [a1, a2];
            a1.onfinish = () => { q.el.classList.remove("di"); delete q.el.dataset.deDuoc; sang.remove(); q.chay = null; };
            if (len) setTimeout(() => {
              const toi = b.tinh.dinh && !q.dinh;
              if (toi) K.tren.no(t.x, t.y, { mau: "#FFD98A", co: 200, t: 560 });
              else { const s = u.html(`<i class="ti-s" style="left:${t.x.toFixed(1)}px;top:${t.y.toFixed(1)}px"></i>`); n.prepend(s); setTimeout(() => s.remove(), 700); }
              if (toi) {
                K.keu("dich");
                K.tren.vong(t.x, t.y, { mau: "#FFE3B0", co: 260, t: 700 });
                if (!mung) ((mung = true), K.tren.phao(t.x, t.y - 30, { luc: 0.55, so: 34 })); // giấy kim chỉ dành cho bạn đầu tiên, để đỉnh núi không lúc nào cũng rối
              } else if (b.tinh.trai > q.trai) K.keu("trai");
              q.dinh = b.tinh.dinh;
              q.trai = b.tinh.trai;
            }, D * 0.86);
          } else if (dong && !t.an && (moi ? !!cuoi : q.an)) {
            // vừa vào phòng, hoặc vừa ra khỏi ô "+N": hiện ngay tại chỗ, không trượt ngang qua bạn khác
            q.el.style.transition = "none"; q.el.style.transform = f(t); void q.el.offsetWidth; q.el.style.transition = "";
            q.el.animate([{ transform: f(t, 0.3), opacity: 0 }, { transform: f(t, 0.3), opacity: 0, offset: 0.45 }, { transform: f(t, 1), opacity: 1 }], { duration: 640, easing: "cubic-bezier(.3,1.3,.5,1)" });
          }
          if (moi || !len) ((q.dinh = b.tinh.dinh), (q.trai = b.tinh.trai));
          if (!(t.an && !q.an && !moi && !len && !xuong)) q.el.style.transform = f(t); // vào ô "+N" thì mờ đi tại chỗ
          q.el.classList.toggle("an", t.an);
          q.el.classList.toggle("mat", b.tt === "mat");
          Object.assign(q, { x: t.x, y: t.y, vt: b.tinh.vt, an: t.an });
        });
        co.forEach((q, id) => dich.has(id) || (q.el.remove(), q.sang && q.sang.remove(), co.delete(id)));
        // Ô "+N": cụm cũ thì ô đi theo cụm; cụm mới thì ô hiện sau khi các bạn đã tới nơi
        const con = new Set();
        nhom.forEach((x) => {
          let q = null, gan = 1.7 * DAU;
          gom.forEach((g) => { const d = Math.hypot(g.x - x.x, g.y - x.y); if (!con.has(g) && d < gan) ((gan = d), (q = g)); });
          if (!q) (q = { el: n.appendChild(u.html(`<b class="ti-g ${cuoi ? "moi" : ""}"></b>`)) }, gom.add(q));
          con.add(q);
          Object.assign(q, x);
          q.el.textContent = `+${x.n}`;
          q.el.style.transform = `translate(${x.x - DAU / 2}px,${x.y - DAU / 2}px)`;
        });
        gom.forEach((q) => con.has(q) || (q.el.remove(), gom.delete(q)));
        cuoi = V;
    };
    return {
      ve(V) {
        const T = V.tinh, dau = !V1, doi = V1 && V1.cd !== V.cd;
        V1 = V;
        // Nhiều bạn cùng trả lời: dồn lại, tối đa 1,6 giây xếp chỗ một lần, để các cụm kịp đứng yên
        if (dau) mung = T.dinh > 0;
        if (dau || doi) (clearTimeout(hen), duongVe());
        else if (!hen) hen = setTimeout(duongVe, Math.max(60, 1600 - (Date.now() - luc)));
        const roi = V.ban.reduce((s, b) => s + b.roi.lan, 0);
        K.thay(o, `<div data-nhom="o1"><b>${T.dinh}<i>/${V.ban.length}</i></b><span>lên đỉnh</span></div><div class="lai" data-nhom="o2"><b>${vn(T.lai)}</b><span>câu phải làm lại</span></div><div class="roi" data-nhom="o3"><b>${roi}</b><span>lượt rời màn hình</span></div>`);
        dsVe();
      },
      cuon: (h) => (cham(), kc.scrollBy({ top: h * 138, behavior: yen() ? "auto" : "smooth" })), // phím mũi tên lên, xuống
      huy() { clearTimeout(hen); clearTimeout(henDs); thoiKeo(); }
    };
  };

  /* ================= VINH DANH: DIỀU SÁO ================= */
  // Diều sáo làng quê: thân lá cong như trăng khuyết căng trên khung tre, ba ống sáo gác trên lưng, hai dải đuôi. Vẽ quanh gốc (0, 0).
  const RN = 184, day = (k) => ((L360.TH.DAY && L360.TH.DAY.du ? L360.TH.DAY.du[k] : [0.36, 0.64][k]) * RN - RN / 2).toFixed(1); // bề rộng nhân vật đu dưới diều; hoành độ hai dây
  const dieu = (i, m1, m2, m3) => {
    const d1 = day(0), d2 = day(1);
    const gan = Array.from({ length: 9 }, (_, k) => { const t = (k - 4) / 4.6, x = t * 176, y = 10 - 79 * (1 - t * t), y2 = 10 - 33 * (1 - t * t); return `M${x.toFixed(1)} ${y.toFixed(1)}L${(x * 0.93).toFixed(1)} ${y2.toFixed(1)}`; }).join("");
    const sao = (y, r, h) => `<rect x="${-r}" y="${y}" width="${2 * r}" height="${h}" rx="${h / 2}" fill="url(#sa${i})" stroke="#5B3A17" stroke-width="1.500"/><ellipse cx="${-r + 5}" cy="${y + h / 2}" rx="4" ry="${h / 2 - 1}" fill="#5B3A17"/><ellipse cx="${r - 5}" cy="${y + h / 2}" rx="4" ry="${h / 2 - 1}" fill="#5B3A17"/><path d="M-16 ${y}h32v3h-32z" fill="#8A5A24"/>`;
    return `<svg viewBox="-190 -150 380 300" aria-hidden="true"><defs><linearGradient id="di${i}" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="${m1}"/><stop offset=".55" stop-color="${m2}"/><stop offset="1" stop-color="${m3}"/></linearGradient><linearGradient id="sa${i}" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#F6DDA2"/><stop offset=".5" stop-color="#D9A94F"/><stop offset="1" stop-color="#9C6A28"/></linearGradient><linearGradient id="du${i}" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="${m3}"/><stop offset="1" stop-color="${m1}"/></linearGradient></defs>
      <path d="M-70 -28L${d1} 74M70 -28L${d2} 74" stroke="#FFF6DF" stroke-opacity=".9" stroke-width="2.200"/>
      <path d="M-158 0c-24 30 8 52-10 92-4 12-14 18-20 14M158 0c24 30-8 52 10 92 4 12 14 18 20 14" fill="none" stroke="url(#du${i})" stroke-width="8" stroke-linecap="round"/>
      <path d="M-178 12C-120 -98 120 -98 178 12C98 -36 -98 -36 -178 12Z" fill="url(#di${i})"/><path d="${gan}" stroke="#FFF3D6" stroke-opacity=".42" stroke-width="2" stroke-linecap="round"/><path d="M-178 12C-120 -98 120 -98 178 12" fill="none" stroke="#FFF3D6" stroke-opacity=".85" stroke-width="3" stroke-linecap="round"/><path d="M-178 12C-98 -36 98 -36 178 12" fill="none" stroke="#3B2110" stroke-opacity=".28" stroke-width="3"/>
      <circle cy="-46" r="13" fill="#FFF3D6" fill-opacity=".92"/><path d="M0 -56l2.700 6.400 6.900.6-5.200 4.500 1.600 6.700L0 -41.300l-6 3.500 1.600-6.700-5.200-4.500 6.900-.6z" fill="${m2}"/>
      <path d="M0 -146V-68" stroke="#8A5A24" stroke-width="6" stroke-linecap="round"/>${sao(-102, 66, 15)}${sao(-120, 48, 13)}${sao(-136, 31, 11)}</svg>`;
  };
  const MAU = [["#FFD166", "#F08A2E", "#C9402B"], ["#8FE3B8", "#23A08A", "#125E73"], ["#FFC2A1", "#E2645A", "#8E2F5B"]];
  C.dinh = (e, K, dien) => {
    e.innerHTML = `<div class="vd"><div class="vd-l"></div><p class="vd-c"></p></div>`;
    const l = u.$(".vd-l", e), c = u.$(".vd-c", e);
    let cu = "", nv = [];
    const huyN = () => { nv.forEach((x) => x.huy()); nv = []; };
    if (dien) (K.khuc("vinhdanh"), setTimeout(() => K.tren.kim({ so: 60 }), 1500));
    return {
      ve(V) {
        const T = V.tinh, dinh = V.ban.filter((b) => b.tinh.dinh).sort((a, b) => a.r.tinh.luc - b.r.tinh.luc), da = new Set(), lay = (x) => (x && !da.has(x.uid) ? (da.add(x.uid), x) : null);
        // tiến bộ nhất: phần câu vững thêm được so với lần làm đầu
        const lan1 = (b) => { const f = b.r.first ? b.r.first.items : []; return f.filter((x) => x.r === 1).length; };
        const G = [["Lên đỉnh đầu tiên", lay(dinh[0]), (b) => `Vững cả ${b.tinh.tong} câu`], ["Bền chí nhất", lay(V.ban.filter((b) => b.tinh.sua && !da.has(b.uid)).sort((a, b) => b.tinh.sua - a.tinh.sua)[0]), (b) => `Sửa đúng ${b.tinh.sua} câu từng sai`], ["Tiến bộ nhất", lay(V.ban.filter((b) => !da.has(b.uid) && b.tinh.vung > lan1(b)).sort((a, b) => b.tinh.vung - lan1(b) - (a.tinh.vung - lan1(a)))[0]), (b) => `Từ ${lan1(b)} lên ${b.tinh.vung} câu`]].filter((x) => x[1]);
        const n = G.length, x0 = n === 1 ? [800] : n === 2 ? [540, 1060] : [330, 800, 1270];
        K.thay(c, `<b>${T.p}%</b> số câu cả lớp đã vững${T.dat ? `, vượt mục tiêu ${T.muc}%` : `, mục tiêu là ${T.muc}%`}. <b>${T.dinh}</b> bạn lên tới đỉnh, <b>${T.sua}</b> câu sai đã sửa đúng.`);
        const kh = G.map(([t, b]) => t + b.uid + b.av).join();
        if (kh === cu) return;
        cu = kh;
        huyN();
        l.innerHTML = G.map(([t, b, f], i) => `<div class="vd-d" data-hs="${b.uid}" style="left:${x0[i]}px;--i:${i}"><b class="vd-t">${esc(C.tenVua(b, 330, 30, "du"))}</b><div class="vd-n">${dieu(i, ...MAU[i])}<div class="vd-s"></div></div><p><b>${t}</b>${f(b)}</p></div>`).join("");
        nv = G.map(([, b], i) => L360.TH.song(l.children[i].querySelector(".vd-s"), b.av, { tt: "du", nhan: b.du }));
      },
      huy() { huyN(); K.tren.kim(null); }
    };
  };
})();
