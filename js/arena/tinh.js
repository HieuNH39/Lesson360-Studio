/* 360° Arena – màn chiếu: TINH THÔNG và VINH DANH.
   Đầu Tò He đi trên đường lên (Canh.duong); nhiều bạn cùng chỗ thì xếp quây sát nhau, quá sáu thì gom "+N". Trái ba ô số lớn, phải danh sách theo nhóm Lên đỉnh · Gần đỉnh · Đang leo.
   Kết thúc: diều sáo chở ba bạn được ghi nhận (lên đỉnh đầu tiên, bền chí nhất, tiến bộ nhất), không xếp hơn thua. */
(function () {
  const L360 = window.L360, u = L360.u, A = L360.Arena, C = L360.Chieu, { IC } = C, esc = u.esc, { Canh } = L360;
  const DAU = 48, NS = "http://www.w3.org/2000/svg"; // cỡ một đầu nhân vật trên đường
  // Cách xếp trong một cụm: toạ độ tính theo cỡ đầu, không chạm nhau
  const CUM = { 1: [[0, 0]], 2: [[-0.53, 0], [0.53, 0]], 3: [[0, -0.5], [-0.55, 0.46], [0.55, 0.46]], 4: [[-0.53, -0.53], [0.53, -0.53], [-0.53, 0.53], [0.53, 0.53]], 5: [[-0.55, -0.53], [0.55, -0.53], [-1.08, 0.53], [0, 0.53], [1.08, 0.53]], 6: [[-1.07, -0.53], [0, -0.53], [1.07, -0.53], [-1.07, 0.53], [0, 0.53], [1.07, 0.53]] };
  const TAM = { 1: 0.52, 2: 1.06, 3: 1.06, 4: 1.06, 5: 1.6, 6: 1.6 }; // nửa bề ngang của cụm

  C.tinh = (e, K) => {
    e.innerHTML = `<div class="ti"><svg class="ti-d" aria-hidden="true"><path/></svg><div class="ti-n"></div><section class="ti-o"></section><aside class="ti-l"><div></div></aside></div>`;
    const g = e.firstElementChild, svg = u.$(".ti-d", e), n = u.$(".ti-n", e), o = u.$(".ti-o", e), al = u.$(".ti-l", e), ds = al.firstElementChild, co = new Map(), gom = new Map();
    let cuoi = null, cdCu = "", yenTu = Date.now(), nghi = 0, pha = 0;
    ["wheel", "pointermove", "pointerdown"].forEach((k) => al.addEventListener(k, () => ((yenTu = Date.now()), (pha = 0)), { passive: true }));
    const cho = (duong, p) => { const q = duong.vt(p); return K.canhKhung(q.x, q.y); };
    // Gom những bạn đứng gần nhau thành cụm, cụm nào chạm nhau thì nhập lại
    const cum = (V, duong) => {
      let l = V.theoVao.map((b) => ({ p: b.tinh.vt, b: [b] }));
      const dat = (c) => { const q = cho(duong, c.p); c.x = q.x; c.y = q.y; c.r = TAM[Math.min(6, c.b.length)] * DAU; };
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
      return l;
    };
    return {
      ve(V) {
        const duong = Canh.duong(V.cd), T = V.tinh, H = K.H(), canh = K.canh();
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
          const du = c.b.length > 6, xep = CUM[Math.min(6, c.b.length)];
          // ai vừa nhúc nhích thì được hiện mặt, còn lại gom vào "+N"
          const b = du ? c.b.slice().sort((x, y) => (y.cuoi ? y.cuoi.t : 0) - (x.cuoi ? x.cuoi.t : 0)) : c.b;
          b.forEach((x, i) => { const k = du ? Math.min(5, i) : i, q = xep[k]; dich.set(x.uid, { x: c.x + q[0] * DAU, y: c.y - 6 + q[1] * DAU, an: du && i >= 5 }); });
          if (du) nhom.push({ x: c.x + xep[5][0] * DAU, y: c.y - 6 + xep[5][1] * DAU, n: b.length - 5, k: Math.round(c.p * 1000) });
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
          const cu = q.vt, len = !moi && cuoi && b.tinh.vt > cu + 1e-4, xuong = !moi && cuoi && b.tinh.vt < cu - 1e-4, f = (p) => `translate(${(p.x - DAU / 2).toFixed(1)}px,${(p.y - DAU / 2).toFixed(1)}px)`;
          if (!moi && (len || xuong) && q.el.animate && !matchMedia("(prefers-reduced-motion:reduce)").matches) {
            // đi đúng theo đường, không cắt ngang núi
            const m = 14, K1 = [{ transform: f(q) }];
            for (let i = 1; i < m; i++) { const z = cho(duong, cu + ((b.tinh.vt - cu) * i) / m); K1.push({ transform: f({ x: z.x, y: z.y - 6 }) }); }
            K1.push({ transform: f(t) });
            q.el.animate(K1, { duration: len ? Math.min(1800, 800 + (b.tinh.vt - cu) * 2600) : 520, easing: "cubic-bezier(.3,.1,.3,1)" });
            if (len) setTimeout(() => { K.tren.no(t.x, t.y, { mau: b.tinh.dinh ? "#FFD98A" : "#9CF5CB", co: b.tinh.dinh ? 260 : 120, t: 560 }); if (b.tinh.dinh && !q.dinh) (K.keu("dich"), K.tren.phao(t.x, t.y, { luc: 0.7, so: 40 })); else if (b.tinh.trai > q.trai) K.keu("trai"); q.dinh = b.tinh.dinh; q.trai = b.tinh.trai; }, 900);
          }
          if (moi || !len) ((q.dinh = b.tinh.dinh), (q.trai = b.tinh.trai));
          q.el.style.transform = f(t);
          q.el.classList.toggle("an", t.an);
          q.el.classList.toggle("mat", b.tt === "mat");
          Object.assign(q, { x: t.x, y: t.y, vt: b.tinh.vt });
        });
        co.forEach((q, id) => dich.has(id) || (q.el.remove(), co.delete(id)));
        const con = new Set();
        nhom.forEach((x, i) => { let q = gom.get(i); if (!q) gom.set(i, (q = n.appendChild(u.html(`<b class="ti-g"></b>`)))); con.add(i); q.textContent = `+${x.n}`; q.style.transform = `translate(${x.x - DAU / 2}px,${x.y - DAU / 2}px)`; });
        gom.forEach((q, i) => con.has(i) || (q.remove(), gom.delete(i)));
        cuoi = V;
        // ----- ba ô số
        const roi = V.ban.reduce((s, b) => s + b.roi.lan, 0);
        K.thay(o, `<div class="${T.dat ? "dat" : ""}"><b>${T.dinh}<i>/${V.ban.length}</i></b><span>bạn đã vững hết</span></div><div class="lop"><b>${T.p}<i>%</i></b><span>cả lớp đã vững, mục tiêu ${T.muc}%</span><em><u style="width:${T.p}%"></u><s style="left:${T.muc}%"></s></em></div><div class="lai"><b>${V.ban.reduce((s, b) => s + b.r.tinh.kq.filter((x) => x.r !== 1 && x.r != null).length, 0)}</b><span>câu đã làm lại</span></div><div class="roi"><b>${roi}</b><span>lượt rời màn hình</span></div>`);
        // ----- danh sách theo nhóm
        const N = [["Lên đỉnh", (b) => b.tinh.dinh], ["Gần đỉnh", (b) => !b.tinh.dinh && b.tinh.p >= 0.75], ["Đang leo", (b) => b.tinh.p < 0.75]];
        K.thay(ds, N.map(([t, f], i) => { const x = V.theoTen.filter(f); return x.length ? `<section class="n${i}"><h2>${t}<i>${x.length}</i></h2>${x.map((b) => `<div data-k="${b.uid}" data-hs="${b.uid}">${C.dau(b)}<b>${esc(C.tenVua(b, 176, 18))}</b><span>${b.tinh.vung}<i>/${b.tinh.tong}</i></span></div>`).join("")}</section>` : ""; }).join(""));
      },
      nhip() {
        const het = al.scrollHeight - al.clientHeight;
        if (het < 8 || Date.now() - yenTu < 6000 || Date.now() < nghi) return;
        if (al.scrollTop >= het - 2) { if (pha !== 2) ((pha = 2), (nghi = Date.now() + 4000)); else (al.scrollTo({ top: 0, behavior: "smooth" }), (pha = 0), (nghi = Date.now() + 6500)); return; }
        pha = 1;
        al.scrollBy({ top: 8 });
      },
      huy() {}
    };
  };

  /* ================= VINH DANH: DIỀU SÁO ================= */
  // Diều sáo làng quê: thân lá cong như trăng khuyết, ba ống sáo gác trên lưng, hai dải đuôi. Vẽ quanh gốc (0, 0) là chỗ buộc dây.
  const dieu = (m1, m2, m3) => `<svg viewBox="-190 -150 380 300" aria-hidden="true"><path d="M-176 10C-120 -96 120 -96 176 10C96 -34 -96 -34 -176 10Z" fill="${m1}"/><path d="M-176 10C-120 -96 120 -96 176 10C110 -64 -110 -64 -176 10Z" fill="${m2}"/><path d="M0 -70V-12M-88 -52C-60 -36 -34 -28 0 -24M88 -52C60 -36 34 -28 0 -24" fill="none" stroke="#FFF6DF" stroke-opacity=".7" stroke-width="3" stroke-linecap="round"/><g fill="${m3}" stroke="#3A2413" stroke-width="2"><rect x="-62" y="-106" width="124" height="13" rx="6"/><rect x="-46" y="-122" width="92" height="12" rx="6"/><rect x="-30" y="-137" width="60" height="11" rx="5.500"/></g><path d="M0 -106V-66" stroke="#3A2413" stroke-width="4"/><path d="M-150 -6c-26 34 6 60-16 96M150 -6c26 34-6 60 16 96" fill="none" stroke="${m2}" stroke-width="7" stroke-linecap="round"/><path d="M-60 -34L0 128M60 -34L0 128" stroke="#FFF6DF" stroke-opacity=".75" stroke-width="2"/></svg>`;
  const MAU = [["#F2A93B", "#D9582F", "#E8C98C"], ["#2FA58A", "#1D6F7A", "#E8C98C"], ["#E4785C", "#A33B57", "#E8C98C"]];
  C.dinh = (e, K, dien) => {
    e.innerHTML = `<div class="vd"><header class="bu-h"><img src="assets/img/logo-arena-toi.svg" alt="360° Arena" width="150" height="39"><p></p></header><div class="bu-p"><button type="button" class="t-n" data-a="step">Tiếp</button></div><div class="vd-l"></div><p class="vd-c"></p></div>`;
    const l = u.$(".vd-l", e), c = u.$(".vd-c", e), ten = u.$(".bu-h p", e);
    if (dien) (K.khuc("vinhdanh"), setTimeout(() => K.tren.kim({ so: 60 }), 1500));
    return {
      ve(V) {
        ten.textContent = V.ten;
        const T = V.tinh, dinh = V.ban.filter((b) => b.tinh.dinh).sort((a, b) => a.r.tinh.luc - b.r.tinh.luc), da = new Set(), lay = (x) => (x && !da.has(x.uid) ? (da.add(x.uid), x) : null);
        // tiến bộ nhất: phần câu vững thêm được so với lần làm đầu
        const lan1 = (b) => { const f = b.r.first ? b.r.first.items : []; return f.filter((x) => x.r === 1).length; };
        const G = [["Lên đỉnh đầu tiên", lay(dinh[0]), (b) => `Vững cả ${b.tinh.tong} câu`], ["Bền chí nhất", lay(V.ban.filter((b) => b.tinh.sua && !da.has(b.uid)).sort((a, b) => b.tinh.sua - a.tinh.sua)[0]), (b) => `Sửa đúng ${b.tinh.sua} câu từng sai`], ["Tiến bộ nhất", lay(V.ban.filter((b) => !da.has(b.uid) && b.tinh.vung > lan1(b)).sort((a, b) => b.tinh.vung - lan1(b) - (a.tinh.vung - lan1(a)))[0]), (b) => `Từ ${lan1(b)} lên ${b.tinh.vung} câu`]].filter((x) => x[1]);
        const n = G.length, x0 = n === 1 ? [800] : n === 2 ? [540, 1060] : [330, 800, 1270];
        K.thay(l, G.map(([t, b, f], i) => `<div class="vd-d" data-k="${b.uid}" style="left:${x0[i]}px;--i:${i}"><b class="vd-t">${esc(C.tenVua(b, 330, 30, "du"))}</b><div class="vd-n">${dieu(...MAU[i])}<img src="${A.thAnh(b.av, { khung: "sat", tt: "reo" })}" alt="" draggable="false"></div><p><b>${t}</b>${f(b)}</p></div>`).join(""));
        K.thay(c, `<b>${T.p}%</b> số câu cả lớp đã vững${T.dat ? `, vượt mục tiêu ${T.muc}%` : `, mục tiêu là ${T.muc}%`}. <b>${T.dinh}</b> bạn lên tới đỉnh, <b>${T.sua}</b> câu sai đã sửa đúng.`);
      },
      huy() { K.tren.kim(null); }
    };
  };
})();
