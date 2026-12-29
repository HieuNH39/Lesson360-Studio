/* 360° Arena – màn chiếu: BỤC VINH DANH. Ba trụ tròn tối, đèn rọi hai màu; hạng ba, nhì, nhất lần lượt đáp xuống theo khúc nhạc (vỡ oà ở giây thứ tám).
   Góc phải trên: xem lại, Tiếp. Góc trái trên: vòng đếm giây rồi tự sang Tổng kết. */
(function () {
  const L360 = window.L360, u = L360.u, A = L360.Arena, C = L360.Chieu, { IC, vn } = C, esc = u.esc;
  // [tâm x, cách đáy màn, nửa bề ngang, nửa bề dọc của mặt trụ, cao nhân vật, cỡ chữ tên]
  const TRU = [[800, 252, 190, 41, 352, 34], [476, 188, 156, 34, 290, 28], [1124, 126, 156, 34, 270, 28]];
  const TU = 26; // giây, rồi tự sang Tổng kết
  C.buc = (e, K, dien) => {
    const hen = [], toi = (ms, f) => hen.push(setTimeout(f, ms));
    let b = dien ? 0 : 3, V = null, tu = dien ? Date.now() + TU * 1000 + 8000 : 0;
    e.innerHTML = `<div class="bu"><div class="bu-t"><svg viewBox="0 0 56 56" aria-hidden="true"><circle cx="28" cy="28" r="24"/><circle class="v" cx="28" cy="28" r="24" pathLength="100"/></svg><b></b></div><header class="bu-h"><img src="assets/img/logo-arena-toi.svg" alt="360° Arena" width="150" height="39"><p></p></header><div class="bu-p"><button type="button" class="t-n vuong" data-a="phat" title="Xem lại" aria-label="Xem lại">${IC.lui}</button><button type="button" class="t-n" data-a="step">Tiếp</button></div><div class="bu-n"></div></div>`;
    const n = u.$(".bu-n", e), dem = u.$(".bu-t", e), ten = u.$(".bu-h p", e);
    const H = () => K.H();
    const den = () => {
      const y = H() - TRU[0][1];
      K.duoi.den("t", { x: 560, y: -40, tx: 800, ty: y + 10, rong: 330, mau: "#FFC56B", manh: 0.85 });
      K.duoi.den("p", { x: 1040, y: -40, tx: 800, ty: y + 10, rong: 330, mau: "#7FA8FF", manh: 0.7 });
    };
    const len = (k) => {
      b = k;
      ve(V);
      const h = 3 - k, [x, y] = TRU[h];
      if (!V.ban[h]) return;
      K.duoi.den("b" + h, { x, y: -40, tx: x, ty: H() - y, rong: 260, mau: ["#FFE3A6", "#E9EEF6", "#F0C39A"][h], manh: 0.8 });
      setTimeout(() => K.duoi.vong(x, H() - y, { mau: "#FFE3B0", co: 420, det: 0.24, t: 700 }), 420);
      if (h) return K.keu("trai");
      // hạng nhất: tia sáng phía sau, pháo giấy hai bên, bụi kim rơi
      K.duoi.tia("w", { x: 800, y: H() - TRU[0][1] - 190, co: 900, mau: "#FFD98A", manh: 0.55 });
      [[300, -62], [1300, -118]].forEach(([px, goc], i) => setTimeout(() => K.tren.phao(px, H() + 10, { goc, luc: 1.5, so: 90 }), 180 + i * 160));
      setTimeout(() => K.tren.phao(800, H() - 300, { goc: -90, xoe: 70, luc: 1.1, so: 80 }), 700);
      K.tren.kim({ so: 70 });
    };
    if (dien) (K.khuc("vinhdanh"), toi(2500, () => len(1)), toi(5200, () => len(2)), toi(7900, () => len(3)));
    const ve = (v) => {
      V = v;
      den();
      if (ten.textContent !== v.ten) ten.textContent = v.ten;
      const h = H();
      K.thay(n, `<svg class="bu-s" viewBox="0 0 1600 ${h}" aria-hidden="true"><defs><linearGradient id="buT" x1="0" x2="1"><stop offset="0" stop-color="#26242E"/><stop offset=".3" stop-color="#17161D"/><stop offset=".7" stop-color="#08080C"/><stop offset="1" stop-color="#020204"/></linearGradient><linearGradient id="buM" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#3B3945"/><stop offset="1" stop-color="#1D1C25"/></linearGradient><radialGradient id="buL"><stop offset="0" stop-color="#FFE9BE" stop-opacity=".5"/><stop offset="1" stop-color="#FFE9BE" stop-opacity="0"/></radialGradient></defs>${[1, 2, 0].map((k) => { const [x, y, r, q] = TRU[k], Y = h - y; return `<path fill="url(#buT)" d="M${x - r} ${Y}V${h + 60}H${x + r}V${Y}A${r} ${q} 0 0 1 ${x - r} ${Y}Z"/><ellipse cx="${x}" cy="${Y}" rx="${r}" ry="${q}" fill="url(#buM)"/><ellipse cx="${x}" cy="${Y + 2}" rx="${r * 0.7}" ry="${q * 0.68}" fill="#0E0D13"/>${b >= 3 - k && v.ban[k] ? `<ellipse cx="${x}" cy="${Y + 2}" rx="${r * 0.7}" ry="${q * 0.68}" fill="url(#buL)"/>` : ""}`; }).join("")}</svg>
        ${TRU.map(([x, y, , q], k) => `<p class="bu-so h${k + 1}" style="left:${x}px;top:${h - y + q + 10}px"><b>${k + 1}</b>${b >= 3 - k && v.ban[k] ? `<span>${vn(v.ban[k].diem)} điểm</span>` : ""}</p>`).join("")}
        ${v.ban.slice(0, 3).map((x, k) => { if (b < 3 - k) return ""; const [cx, y, , , cao, chu] = TRU[k]; return `<div class="bu-b" data-k="${x.uid}" style="left:${cx}px;top:${h - y - cao + 22}px;--cao:${cao}px"><b style="font-size:${chu}px">${esc(C.tenVua(x, 300, chu, "du"))}</b><img src="${A.thAnh(x.av, { khung: "sat", tt: k ? "vui" : "reo" })}" alt="" draggable="false"></div>`; }).join("")}`);
    };
    return {
      ve,
      nhip() {
        const c = tu ? Math.max(0, (tu - Date.now()) / 1000) : 0, hien = tu && c < TU && c > 0;
        dem.classList.toggle("co", !!hien);
        if (hien) ((dem.lastElementChild.textContent = Math.ceil(c)), (u.$(".v", dem).style.strokeDasharray = `${(c / TU) * 100} 100`));
        if (tu && c <= 0) ((tu = 0), K.lam("step"));
      },
      huy() { hen.forEach(clearTimeout); ["t", "p", "b0", "b1", "b2"].forEach((x) => K.duoi.den(x, null)); K.duoi.tia("w", null); K.tren.kim(null); }
    };
  };
})();
