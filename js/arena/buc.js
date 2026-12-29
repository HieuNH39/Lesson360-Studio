/* 360° Arena – màn chiếu: BỤC VINH DANH. Ba trống đồng (L360.Canh.trong, chỗ đặt L360.Canh.bucVD, dùng cho mọi chủ đề), số 1, 2, 3 đúc sẵn trên thân.
   Hạng ba, nhì, nhất lần lượt đáp xuống mặt trống theo khúc nhạc (vỡ oà ở giây thứ tám): đèn rọi, mặt trống toả vòng sáng, tên trên đầu, điểm dưới tên.
   Góc phải trên: xem lại, Tiếp. Góc trái trên: vòng đếm giây rồi tự sang Tổng kết. */
(function () {
  const L360 = window.L360, u = L360.u, A = L360.Arena, C = L360.Chieu, { IC, vn } = C, esc = u.esc, { Canh } = L360;
  const CAO = [322, 276, 258], CHU = [31, 27, 27], TU = 26; // chiều cao nhân vật, cỡ chữ tên theo hạng; số giây rồi tự sang Tổng kết
  // Điểm cao nhất của nhân vật trong cả nhịp chuyển động (chỏm tóc, mũ, tay giơ), tính từ mép trên khung hình cao `cao`
  const dinh = (ma, tt, cao) => { const co = (cao * 304) / 380; return Math.min(...[0, 0.2, 0.4, 0.6, 0.8].map((pha) => L360.TH.hop(ma, { khung: "than", tt, co, pha, dauHieu: false }).y)); };
  const SANG = { vien: "#FFC98A", huong: [-0.8, -0.6], vien2: "#8FD0E8", huong2: [0.8, -0.6], troi: "#3A2208", dam: 0.1 };
  C.buc = (e, K, dien) => {
    const hen = [], toi = (ms, f) => hen.push(setTimeout(f, ms)), VD = Canh.bucVD, T = [1, 2, 3].map(Canh.trong);
    const nv = [null, null, null]; // nhân vật sống trên ba mặt trống
    let b = dien ? 0 : 3, V = null, tu = dien ? Date.now() + TU * 1000 + 8000 : 0;
    e.innerHTML = `<div class="bu"><div class="bu-t"><svg viewBox="0 0 56 56" aria-hidden="true"><circle cx="28" cy="28" r="24"/><circle class="v" cx="28" cy="28" r="24" pathLength="100"/></svg><b></b></div><header class="bu-h"><img src="assets/img/logo-arena-toi.svg" alt="360° Arena" width="150" height="39"><p></p></header><div class="bu-p"><button type="button" class="t-n vuong" data-a="phat" title="Xem lại" aria-label="Xem lại">${IC.lui}</button><button type="button" class="t-n" data-a="step">Tiếp</button></div><div class="bu-n">${[1, 2, 0].map((k) => `<img class="bu-tr" src="${T[k].src}" alt="Hạng ${k + 1}" draggable="false" data-de-duoc>`).join("")}<div></div><div></div><div></div></div></div>`;
    const n = u.$(".bu-n", e), tr = [...n.querySelectorAll(".bu-tr")], cho = [...n.children].slice(3), dem = u.$(".bu-t", e), ten = u.$(".bu-h p", e), H = () => K.H();
    const den = () => {
      // đèn hai bên giao nhau ở trống giữa, màu lấy từ chủ đề
      const m = (Canh.get(V.cd).mau || {}), y = H() - VD[0].mat;
      K.duoi.den("t", { x: 520, y: -40, tx: 800, ty: y, rong: 340, mau: m.nhan || "#FFC56B", manh: 0.7 });
      K.duoi.den("p", { x: 1080, y: -40, tx: 800, ty: y, rong: 340, mau: m.nhan2 || "#7FA8FF", manh: 0.55 });
    };
    const len = (k) => {
      b = k;
      ve(V);
      const h = 3 - k, q = VD[h], x = q.x, y = H() - q.mat;
      if (!V.ban[h]) return;
      K.duoi.den("b" + h, { x, y: -40, tx: x, ty: y, rong: 300, mau: ["#FFE3A6", "#E9F2F0", "#FFD9B8"][h], manh: 0.85 });
      // chạm mặt trống: ba vòng sóng nối nhau, dẹt đúng theo mặt trống
      toi(430, () => [0, 120, 260].forEach((ms, i) => K.duoi.vong(x, y, { mau: "#FFE3B0", co: 330 + i * 150, det: 0.2, t: 760, cho: ms, manh: 1 - i * 0.25 })));
      if (h) return K.keu("trai");
      // hạng nhất: tia sáng phía sau, pháo giấy hai bên, bụi kim rơi
      K.duoi.tia("w", { x: 800, y: y - 170, co: 900, mau: "#FFD98A", manh: 0.55 });
      [[270, -62], [1330, -118]].forEach(([px, goc], i) => toi(180 + i * 160, () => K.tren.phao(px, H() + 10, { goc, luc: 1.5, so: 90 })));
      toi(700, () => K.tren.phao(800, H() - 300, { goc: -90, xoe: 70, luc: 1.1, so: 80 }));
      K.tren.kim({ so: 70 });
    };
    if (dien) (K.khuc("vinhdanh"), toi(2500, () => len(1)), toi(5200, () => len(2)), toi(7900, () => len(3)));
    const ve = (v) => {
      V = v;
      den();
      if (ten.textContent !== v.ten) ten.textContent = v.ten;
      const h = H();
      [1, 2, 0].forEach((k, i) => { const q = VD[k], t = T[k]; tr[i].style.cssText = `left:${(q.x - t.mat.x * q.k).toFixed(1)}px;top:${(h - q.mat - t.mat.y * q.k).toFixed(1)}px;width:${(t.w * q.k).toFixed(1)}px`; });
      // mỗi hạng một ô riêng: bạn này đáp xuống không làm bạn kia vẽ lại
      v.ban.slice(0, 3).forEach((x, k) => {
        if (b < 3 - k) return;
        const q = VD[k], cao = CAO[k], tt = k ? "vui" : "reo", w = (cao * 304) / 380, y = h - q.mat - cao * A.CHAN(), o = cho[k]; // hai chân chạm đúng mặt trống
        if (!nv[k] || nv[k].uid !== x.uid) {
          nv[k] && nv[k].n.huy();
          o.innerHTML = `<div class="bu-b" data-hs="${x.uid}"></div><p class="bu-c h${k + 1}" data-de-duoc><b></b><span></span></p>`;
          o.firstElementChild.style.cssText = `width:${w}px;height:${cao}px`;
          nv[k] = { uid: x.uid, av: x.av, n: L360.TH.song(o.firstElementChild, x.av, { tt, nhan: x.du, sang: SANG, dat: { rx: T[k].mat.rx * q.k, ry: T[k].mat.ry * q.k, mau: "#1E0D03", bong: 0.62, phan: 0.16 } }), t: dinh(x.av, tt, cao) };
        } else if (nv[k].av !== x.av) (nv[k].n.dat((nv[k].av = x.av)), (nv[k].t = dinh(x.av, tt, cao)));
        const [nguoi, ten1] = o.children;
        Object.assign(nguoi.style, { left: `${q.x - w / 2}px`, top: `${y.toFixed(1)}px` });
        // tên nằm trên điểm cao nhất của nhân vật, cách 12
        Object.assign(ten1.style, { left: `${q.x}px`, top: `${(y + nv[k].t - 12).toFixed(1)}px` });
        const t1 = C.tenVua(x, 330, CHU[k], "du"), d1 = `${vn(x.diem)} điểm`;
        if (ten1.firstElementChild.textContent !== t1) ((ten1.firstElementChild.style.fontSize = CHU[k] + "px"), (ten1.firstElementChild.textContent = t1));
        if (ten1.lastElementChild.textContent !== d1) ten1.lastElementChild.textContent = d1;
      });
    };
    return {
      ve,
      nhip() {
        const c = tu ? Math.max(0, (tu - Date.now()) / 1000) : 0, hien = tu && c < TU && c > 0;
        dem.classList.toggle("co", !!hien);
        if (hien) ((dem.lastElementChild.textContent = Math.ceil(c)), (u.$(".v", dem).style.strokeDasharray = `${(c / TU) * 100} 100`));
        if (tu && c <= 0) ((tu = 0), K.lam("step"));
      },
      huy() { hen.forEach(clearTimeout); nv.forEach((x) => x && x.n.huy()); ["t", "p", "b0", "b1", "b2"].forEach((x) => K.duoi.den(x, null)); K.duoi.tia("w", null); K.tren.kim(null); }
    };
  };
})();
