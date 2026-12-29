/* 360° Arena – màn chiếu: ĐẾM NGƯỢC. Một dải sáng ngang giữa màn: 3, 2, 1, Bắt đầu! */
(function () {
  const C = window.L360.Chieu;
  C.dem = (e, K) => {
    e.innerHTML = `<div class="dm"><b></b></div>`;
    const b = e.querySelector("b"), dai = e.firstElementChild;
    let cu = null;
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
        dai.classList.toggle("het", !s);
        K.keu(s > 0 ? "dem" : "batdau", { bac: s });
        if (!s) K.tren.no(800, K.H() / 2, { mau: "#FFD98A", co: 900, t: 700 });
      }
    };
  };
})();
