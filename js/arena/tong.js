/* 360° Arena – màn chiếu: TỔNG KẾT. Thanh cả lớp, ba việc làm tiếp (Chơi lại, Giao luyện tập, Chữa bài), rồi bảng từng bạn từng câu và các câu cần dạy lại. */
(function () {
  const L360 = window.L360, u = L360.u, A = L360.Arena, C = L360.Chieu, { IC } = C, esc = u.esc;
  C.tong = (e, K) => {
    e.innerHTML = `<div class="tk"><div class="lm-l"></div><div class="tk-n"></div><section class="tk-k"><header class="tk-h"></header><div class="tk-b"></div></section></div>`;
    const [l0, nut, khung] = [...e.firstElementChild.children], [h, b] = [...khung.children];
    let lop = null, chu = "";
    return {
      ve(V) {
        const m = K.D().meta, k = K.tk, T = V.tinh, nn = V.cau.reduce((s, c) => s + c.n, 0), sau = nn ? Math.round((V.cau.reduce((s, c) => s + (c.c.sum2 || c.c.sum), 0) / nn) * 100) : 0, va = A.va(m), bang = k.the === "bang" && !V.kin, c = T ? "Cả lớp đã vững" : "Cả lớp đúng";
        if (chu !== c) ((chu = c), (lop = C.caLop(l0, c)));
        lop.ve(V, T ? { p: T.p, dung: T.p / 100, sai: 0 } : va ? { p: sau } : {});
        const n = V.yeu.length;
        K.thay(nut, k.giao ? `${n ? `<button type="button" class="nc" data-a="giaoS">${n} câu lớp còn sai nhiều</button>` : ""}${m.set ? `<button type="button" class="${n ? "np" : "nc"}" data-a="giaoC">Cả bộ ${V.n} câu</button>` : ""}<button type="button" class="np" data-a="giao">Quay lại</button>`
          : `${m.set ? `<button type="button" class="np" data-a="lai">${IC.lui}Chơi lại</button>` : ""}<button type="button" class="np" data-a="giao">${IC.tiep}Giao luyện tập</button>${V.kho.length ? `<button type="button" class="nc" data-a="chua">Chữa bài</button>` : ""}`);
        K.thay(h, `<nav role="tablist">${V.kin ? "" : `<button type="button" role="tab" data-a="tkt" data-i="bang" aria-selected="${bang}">Từng bạn, từng câu</button>`}<button type="button" role="tab" data-a="tkt" data-i="day" aria-selected="${!bang}">Cần dạy lại${n ? ` <i>${n}</i>` : ""}</button></nav><p><b>${V.ban.length}</b> bạn tham gia, <b>${V.ban.filter((x) => x.tt === "xong" || x.lam >= x.n).length}</b> bạn làm hết bài${T ? `, <b>${nn ? Math.round((V.cau.reduce((s, x) => s + x.c.sum, 0) / nn) * 100) : 0}%</b> đúng ngay lần đầu` : nn ? `, trung bình <b>${Math.round(V.cau.reduce((s, x) => s + x.c.ms, 0) / nn / 1000)}</b> giây mỗi câu` : ""}</p>`);
        const oq = (x) => (x.v == null ? "" : x.r === 1 ? "d" : x.r > 0 ? "m" : x.r === 0 ? "s" : "c"), cham = new Set(V.kho.map((x) => x.i));
        const dong = (x) => `<button type="button" data-a="cau" data-i="${x.i}" class="${x.muc}"><b>${x.i + 1}</b><span>${esc(x.de)}</span><em>${x.p}%</em></button>`;
        K.thay(b, bang
          ? `<table class="tk-x"><thead><tr><th></th>${V.cau.map((x) => `<th class="${x.muc}"><button type="button" data-a="cau" data-i="${x.i}" title="Chữa câu ${x.i + 1}" ${cham.has(x.i) ? "" : "disabled"}>${x.i + 1}</button></th>`).join("")}<th>Đúng</th></tr></thead><tbody>${V.theoTen.map((x) => `<tr data-hs="${x.uid}"><td>${C.dau(x)}${esc(C.tenVua(x, 170, 19))}</td>${(x.r.first || x.r).items.map((q, i) => `<td><i class="${oq(q)}${va && oq(q) === "s" && x.r.items[i].r === 1 ? " sua" : ""}"></i></td>`).join("")}<td>${A.phanTram(x.r)}%</td></tr>`).join("")}</tbody></table>`
          : k.tatCa || n ? `<div class="tk-l">${(k.tatCa ? V.kho : V.yeu).map(dong).join("")}</div>${V.kho.length > n ? `<button type="button" class="t-n tk-m" data-a="tatCa">${k.tatCa ? "Chỉ hiện câu cần dạy lại" : `Xem cả ${V.kho.length} câu`}</button>` : ""}`
          : `<div class="th-0">${IC.xong}<b>Không câu nào dưới ${L360.Nhin.YEU * 100}%</b><p>Lớp nắm khá đều, thầy cô có thể sang bài mới.</p>${V.kho.length ? `<button type="button" class="t-n" data-a="tatCa">Xem cả ${V.kho.length} câu</button>` : ""}</div>`);
      }
    };
  };
})();
