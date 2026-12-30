/* 360° Arena – màn chiếu: PHÒNG CHỜ.
   Khung treo từ thanh trên: ① địa chỉ, ② mã phòng, mã QR; khung nhỏ nối dưới: tự bắt đầu, Bắt đầu; ô đếm người.
   Tò He đứng thành hàng trên sân, mỗi bạn một đĩa sáng, tên ngay dưới đĩa. Bạn vừa vào: đèn rọi xuống, đáp xuống chỗ đứng. */
(function () {
  const L360 = window.L360, u = L360.u, A = L360.Arena, C = L360.Chieu, { IC } = C, esc = u.esc, AHost = L360.AHost;
  // Số cột và chiều cao nhân vật theo số bạn: [tối đa bao nhiêu bạn, cột, cao tối đa, cỡ chữ tên]. Tới 48 bạn vẫn chỉ ba hàng
  const BAC = [[8, 0, 200, 20], [18, 9, 146, 18], [30, 10, 104, 17], [36, 12, 104, 16], [42, 14, 104, 15.5], [48, 16, 102, 15], [76, 19, 72, 13.5], [999, 24, 58, 12]];
  const TREN = 428, LE = 34; // mép trên của sân, lề hai bên
  const SAT = 5; // từ đĩa tới tên; từ tên tới bạn hàng dưới luôn gấp ba, nhìn là biết tên của ai
  // Lớp đông, nhân vật nhỏ: bỏ hiệu ứng bay quanh người (đèn trời, tuyết…) cho đỡ rối; dưới 19 bạn thì giữ nguyên
  const gonMa = new Map(), gon = (av) => { if (!gonMa.has(av)) { const T = L360.TH; gonMa.set(av, T.ma(Object.assign({}, T.doc(av), { hieu: 0, ma: "" }))); } return gonMa.get(av); };
  C.cho = (e, K) => {
    e.innerHTML = `<section class="ch-k"></section><section class="ch-b"></section><p class="ch-d"></p><p class="ch-0"><b>Chờ các bạn vào…</b><span></span></p><div class="ch-n"></div>`;
    const [k, b, d, o0, n] = [...e.children], co = new Map();
    let dau = true, D = null, quetT = 0, song = true;
    const roi = new Map(); // đèn đang rọi: mã → các hẹn giờ
    const vao = (x) => {
      // đèn rọi tắt dần sau khi bạn ấy đáp xuống; nhiều bạn vào cùng lúc thì chỉ rọi vài bạn, không dồn thành quầng lớn
      if (roi.size >= 3) return;
      const id = "v" + x.id;
      K.duoi.den(id, { x: x.x, y: 60, tx: x.x, ty: x.y + x.cao, rong: x.cao * 1.6, mau: "#FFE9C4", manh: 1 });
      roi.set(id, [setTimeout(() => K.duoi.vong(x.x, x.y + x.cao, { mau: "#FFE3B0", co: x.cao * 1.7, det: 0.3, t: 620 }), 600), setTimeout(() => (K.duoi.den(id, null), roi.delete(id)), 1000)]);
    };
    return {
      ve(V) {
        D = K.D();
        const cf = D.meta.cfg || {}, giay = !!cf.paper, dc = A.diaChi(), i = dc.indexOf("/"), host = i < 0 ? dc : dc.slice(0, i), duong = i < 0 ? "" : dc.slice(i), N = V.ban.length, s = AHost.nextStep() || {};
        const quet = new URL(`arena.html#/quet/${K.ma}`, location.href.split("#")[0]).href;
        K.thay(k, `<div class="ch-1"><div class="ch-h"><i>1</i><span>${giay ? "Lấy thẻ" : "Vào trang"}</span>${giay ? `<b class="ch-dc">Đúng số của em</b>` : `<b class="ch-dc ${duong ? "hai" : ""}">${esc(host)}${duong ? `<br>${esc(duong)}` : ""}</b><button type="button" class="ch-c" data-a="cdc" title="Sao chép địa chỉ" aria-label="Sao chép địa chỉ">${IC.chep}</button>`}</div>
            <div class="ch-h"><i>2</i><span>${giay ? "Giơ thẻ" : "Nhập mã"}</span>${giay ? `<b class="ch-dc">Chữ em chọn ở trên cùng</b>` : `<b class="ch-ma">${K.ma}</b><button type="button" class="ch-c" data-a="cm" title="Sao chép mã" aria-label="Sao chép mã">${IC.chep}</button>`}</div></div>
          <div class="ch-q">${u.qr(giay ? quet : A.link(K.ma), 8)}<span>${giay ? "Thầy cô quét" : "Quét để vào"}</span></div>`);
        const hen = K.hen();
        K.thay(b, `<div class="ch-a">${IC.gio}${hen ? `<span>Tự bắt đầu sau <b id="henT"></b></span><button type="button" data-a="henH" title="Bỏ hẹn" aria-label="Bỏ hẹn">${IC.dong}</button>` : `<span>Tự bắt đầu sau</span><select data-v="henP" aria-label="Số phút">${[1, 2, 3, 5, 10].map((x) => `<option value="${x}" ${K.henP() === x ? "selected" : ""}>${x} phút</option>`).join("")}</select><button type="button" data-a="henB" ${N ? "" : "disabled"} title="Hẹn giờ" aria-label="Hẹn giờ">${IC.choi}</button>`}</div><button type="button" class="nc" data-a="step" ${s.off ? "disabled" : ""}>Bắt đầu</button>`);
        K.thay(d, `${IC.nguoi}<b>${N}${V.si ? `<small>/${V.si}</small>` : ""}</b>`);
        o0.hidden = !!N;
        K.thay(o0.lastElementChild, giay ? "Giơ thẻ lên, thầy cô quét là có tên" : L360.isLocal ? "Bản dùng thử một máy: mở trang chủ ở tab khác rồi nhập mã này" : "Mở điện thoại, vào trang trên hoặc quét mã");
        // ----- Xếp chỗ: mỗi bạn một ô, hàng cuối canh giữa
        const l = V.theoVao, [, c0, tran, chu] = BAC.find((x) => N <= x[0]), cot = c0 || Math.max(1, N), hang = Math.max(1, Math.ceil(N / cot)), o = Math.min(200, (1600 - 2 * LE) / cot), vung = K.H() - TREN - 14, ten = chu + 9;
        // một ô từ trên xuống: người, thành đĩa (5% chiều cao), khe hẹp, tên, khe rộng
        const cao = Math.floor(Math.min(tran, (vung / hang - ten - SAT * 4) / 1.05)), buoc = Math.min(vung / hang, cao * 1.05 + ten + SAT * (hang > 1 ? 5 : 4)), y0 = TREN + (vung - buoc * hang) * (hang > 1 ? 0.55 : 0.34);
        n.style.cssText = `--cao:${cao}px;--o:${Math.floor(o)}px;--chu:${chu}px`;
        const con = new Set(), moi = [], ph = (L360.Canh.get(V.cd).mau || {}).phieu || ["#B8432F", "#27377F"];
        l.forEach((x, j) => {
          const h = Math.floor(j / cot), trong = h === hang - 1 ? N - cot * (hang - 1) : cot, cx = 800 + ((j % cot) - (trong - 1) / 2) * o, y = Math.round(y0 + h * buoc);
          con.add(x.uid);
          let q = co.get(x.uid);
          if (!q) {
            q = { el: u.html(`<div class="ng" data-hs="${x.uid}"><div class="ng-i"><div class="ng-h"><i></i><img alt="" draggable="false"></div><span></span></div></div>`), id: x.uid };
            q.t = u.$("span", q.el);
            q.im = u.$("img", q.el);
            co.set(x.uid, q);
            q.el.style.transition = "none";
            n.appendChild(q.el);
            if (!dau) (q.el.classList.add("roi"), moi.push(q), setTimeout(() => q.el.classList.remove("roi"), 1450));
          }
          // Dồn chỗ: cùng hàng thì trượt (thứ tự giữ nguyên nên không ai lướt qua ai); đổi hàng thì ẩn đi rồi hiện ở chỗ mới sau khi hàng đã đứng yên
          if (q.h != null && q.h !== h) { q.el.style.transition = "none"; q.el.classList.remove("doi", "roi"); void q.el.offsetWidth; q.el.classList.add("doi"); clearTimeout(q.hen); q.hen = setTimeout(() => q.el.classList.remove("doi"), 900); }
          Object.assign(q, { x: cx, y, cao, h });
          // đĩa đứng ăn theo dải màu của chủ đề: bên trái màu đầu, bên phải màu cuối; Sân chơi đã chia đội thì lấy màu đội
          const dm = V.khu === "san" && x.doi != null && L360.San && L360.San.DOI && L360.San.DOI[x.doi], md = (dm ? L360.Sang.pha(dm.m, dm.m, 0) : L360.Sang.pha(ph[0], ph[1], Math.max(0, Math.min(1, (cx - 200) / 1200)))).join(" ");
          if (q.md !== md) q.el.style.setProperty("--d", (q.md = md));
          q.el.style.transform = `translate(${Math.round(cx - o / 2)}px,${y}px)`;
          const av = x.av + (N > 18 ? "-" : "");
          if (q.av !== av) (q.av = av), q.im.src = A.thAnh(N > 18 ? gon(x.av) : x.av, { khung: "than" });
          const t = C.tenVua(x, o - 21, chu);
          if (q.tn !== t) q.t.textContent = q.tn = t;
        });
        requestAnimationFrame(() => co.forEach((q) => (q.el.style.transition = "")));
        co.forEach((q, id) => { if (!con.has(id)) (co.delete(id), q.el.classList.add("di"), setTimeout(() => q.el.remove(), 320)); });
        moi.length && setTimeout(() => song && moi.slice(-5).forEach((q) => co.get(q.id) === q && vao(q)), 260); // chờ hàng dồn xong rồi mới đáp xuống
        dau = false;
        this.nhip();
      },
      nhip() {
        const t = u.$("#henT", b), h = K.hen(), nut = u.$(".nc", b);
        if (nut && !nut.disabled && Date.now() - quetT > 6500) ((quetT = Date.now()), L360.Sang.quet(nut, { t: 900 }));
        if (t && h) { const s = Math.max(0, Math.ceil((h - Date.now()) / 1000)), v = `${Math.floor(s / 60)}:${u.pad(s % 60)}`; if (t.textContent !== v) t.textContent = v; }
      },
      // nhân vật của một bạn, để biểu cảm bay lên từ đó
      cho: (uid) => { const q = co.get(uid); return q ? { x: q.x, y: q.y } : null; },
      vui: (uid) => { const q = co.get(uid); if (q) (q.el.classList.remove("nhun"), void q.el.offsetWidth, q.el.classList.add("nhun")); },
      huy() { song = false; roi.forEach((h, id) => (h.forEach(clearTimeout), K.duoi.den(id, null))); roi.clear(); }
    };
  };
})();
