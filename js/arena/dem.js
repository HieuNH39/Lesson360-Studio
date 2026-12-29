/* 360° Arena – màn chiếu: ĐẾM NGƯỢC. Nền tối đi một nấc, số lớn giữa màn; mỗi nhịp là một tiếng trống: các vòng sáng nối nhau toả ra từ số, mặt sân cũng gợn theo. */
(function () {
  const C = window.L360.Chieu;
  C.dem = (e, K) => {
    e.innerHTML = `<div class="dm"><b></b></div>`;
    const b = e.querySelector("b"), hen = [], den = getComputedStyle(document.documentElement).getPropertyValue("--nhan").trim() || "#FFB43F";
    let cu = null;
    const go = (manh) => {
      const y = K.H() * 0.47;
      [[620, 620, 1], [1150, 800, 0.8], [1800, 1000, 0.6], [2500, 1200, 0.42]].forEach(([co, t, m], i) => hen.push(setTimeout(() => K.duoi.vong(800, y, { mau: i % 2 ? "#FFF1D6" : den, co: co * manh, t, manh: m }), i * 95)));
      hen.push(setTimeout(() => K.duoi.vong(800, K.H() * 0.93, { mau: den, co: 1900 * manh, det: 0.3, t: 1000, manh: 0.8 }), 60));
    };
    return {
      ve() {},
      nhip(g) {
        const s = Math.min(3, g.dem);
        if (s === cu) return;
        cu = s;
        b.textContent = s > 0 ? s : "Bắt đầu!";
        b.className = "";
        void b.offsetWidth;
        b.className = s > 0 ? "nay" : "nay di";
        K.keu(s > 0 ? "dem" : "batdau", { bac: s });
        go(s > 0 ? 1 : 1.3);
      },
      huy() { hen.forEach(clearTimeout); }
    };
  };
})();
