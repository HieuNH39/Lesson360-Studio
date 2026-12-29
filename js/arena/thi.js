/* 360° Arena – màn chiếu: PHÒNG THI. Đồng hồ lớn bên trái, bên phải ai đã nộp, ai đang làm câu mấy; không lộ điểm, không lộ đúng sai. */
(function () {
  const L360 = window.L360, C = L360.Chieu, { IC } = C, esc = L360.u.esc;
  C.thi = (e, K) => {
    e.innerHTML = `<div class="ti0"><aside class="ti0-t"></aside><section class="ti0-l"></section></div>`;
    const [t, l] = [...e.firstElementChild.children], o = t.appendChild(document.createElement("div"));
    return {
      ve(V) {
        const n = V.ban.length, cot = n <= 14 ? 2 : n <= 33 ? 3 : 4, R = Math.max(8, Math.ceil(n / cot)), lam = V.ban.reduce((s, b) => s + b.lam, 0), cf = K.D().meta.cfg || {};
        K.thay(o, `${Number(cf.total) ? `<div data-nhom="gio"><b id="tx" class="ti0-g"></b><p>thời gian còn lại</p></div>` : ""}<p class="ti0-n"><b>${V.caLop.xong}<i>/${n}</i></b>bạn đã nộp</p><p class="ti0-n"><b>${n ? Math.round((lam / (n * V.n)) * 100) : 0}<i>%</i></b>số câu cả lớp đã làm</p>`);
        l.style.cssText = `grid-template-columns:repeat(${cot},minmax(0,1fr));grid-template-rows:repeat(${R},minmax(0,1fr))`;
        K.thay(l, V.theoTen.map((b) => `<div data-k="${b.uid}" data-hs="${b.uid}" data-tt="${b.tt}">${C.dau(b)}<b>${esc(C.tenVua(b, cot === 2 ? 300 : cot === 3 ? 160 : 100, 19))}</b><i><u style="width:${((b.lam / b.n) * 100).toFixed(1)}%"></u></i><em>${b.tt === "xong" ? IC.xong : b.tt === "roi" ? IC.mat : b.tt === "mat" ? IC.song : `${b.lam}/${b.n}`}</em></div>`).join(""));
      }
    };
  };
})();
