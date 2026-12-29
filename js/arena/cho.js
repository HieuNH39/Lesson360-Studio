/* 360° Arena – màn chiếu: PHÒNG CHỜ.
   Khung treo từ thanh trên: ① địa chỉ, ② mã phòng, mã QR; khung nhỏ nối dưới: tự bắt đầu, Bắt đầu; ô đếm người.
   Tò He đứng thành hàng trên sân, mỗi bạn một ô riêng, tên trong viên tối trên đầu. Bạn vừa vào: đèn rọi xuống, đáp xuống chỗ đứng. */
(function () {
  const L360 = window.L360, u = L360.u, A = L360.Arena, C = L360.Chieu, { IC } = C, esc = u.esc, AHost = L360.AHost;
  // Số cột và chiều cao nhân vật theo số bạn: [tối đa bao nhiêu bạn, cột, cao tối đa, cỡ chữ tên]
  const BAC = [[8, 0, 176, 19], [18, 9, 138, 18], [30, 10, 102, 17], [48, 12, 88, 16], [70, 14, 74, 15], [999, 18, 60, 13]];
  const TREN = 444, LE = 50; // mép trên của sân, lề hai bên
  C.cho = (e, K) => {
    e.innerHTML = `<section class="ch-k"></section><section class="ch-b"></section><p class="ch-d"></p><p class="ch-0">Chờ các bạn vào…</p><div class="ch-n"></div>`;
    const [k, b, d, o0, n] = [...e.children], co = new Map();
    let dau = true, D = null;
    const vao = (x) => {
      // đèn rọi tắt dần sau khi bạn ấy đáp xuống; nhiều bạn vào cùng lúc thì chỉ rọi vài bạn cuối
      const id = "v" + x.id;
      K.duoi.den(id, { x: x.x, y: 60, tx: x.x, ty: x.y + x.cao, rong: x.cao * 1.5, mau: "#FFE3B0", manh: 0.95 });
      setTimeout(() => (K.duoi.den(id, null), K.duoi.vong(x.x, x.y + x.cao, { mau: "#FFE3B0", co: x.cao * 1.7, det: 0.3, t: 620 })), 560);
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
        // ----- Xếp chỗ: mỗi bạn một ô, hàng cuối canh giữa
        const l = V.theoVao, [, c0, tran, chu] = BAC.find((x) => N <= x[0]), cot = c0 || Math.max(1, N), hang = Math.max(1, Math.ceil(N / cot)), o = Math.min(200, (1600 - 2 * LE) / cot), vung = K.H() - TREN - 18, ten = chu + 12;
        const cao = Math.floor(Math.min(tran, vung / hang - ten - 12)), buoc = Math.min(vung / hang, cao + ten + (hang > 1 ? 18 : 0)), y0 = TREN + (vung - buoc * hang) * 0.42;
        n.style.cssText = `--cao:${cao}px;--o:${Math.floor(o)}px;--chu:${chu}px`;
        const con = new Set(), moi = [];
        l.forEach((x, j) => {
          const h = Math.floor(j / cot), trong = h === hang - 1 ? N - cot * (hang - 1) : cot, cx = 800 + ((j % cot) - (trong - 1) / 2) * o, y = Math.round(y0 + h * buoc);
          con.add(x.uid);
          let q = co.get(x.uid);
          if (!q) {
            q = { el: u.html(`<div class="ng" data-hs="${x.uid}"><div class="ng-i"><span></span><img alt="" draggable="false"></div></div>`), id: x.uid };
            q.t = u.$("span", q.el);
            q.im = u.$("img", q.el);
            co.set(x.uid, q);
            q.el.style.transition = "none";
            n.appendChild(q.el);
            if (!dau) (q.el.classList.add("roi"), moi.push(q), setTimeout(() => q.el.classList.remove("roi"), 1000));
          }
          Object.assign(q, { x: cx, y: y + ten, cao });
          q.el.style.transform = `translate(${Math.round(cx - o / 2)}px,${y}px)`;
          if (q.av !== x.av) q.im.src = A.thAnh((q.av = x.av), { khung: "sat" });
          const t = C.tenVua(x, o - 24, chu);
          if (q.tn !== t) q.t.textContent = q.tn = t;
        });
        requestAnimationFrame(() => co.forEach((q) => (q.el.style.transition = "")));
        co.forEach((q, id) => { if (!con.has(id)) (co.delete(id), q.el.classList.add("di"), setTimeout(() => q.el.remove(), 320)); });
        moi.slice(-5).forEach(vao);
        dau = false;
        this.nhip();
      },
      nhip() {
        const t = u.$("#henT", b), h = K.hen();
        if (t && h) { const s = Math.max(0, Math.ceil((h - Date.now()) / 1000)), v = `${Math.floor(s / 60)}:${u.pad(s % 60)}`; if (t.textContent !== v) t.textContent = v; }
      },
      // nhân vật của một bạn, để biểu cảm bay lên từ đó
      cho: (uid) => { const q = co.get(uid); return q ? { x: q.x, y: q.y } : null; },
      vui: (uid) => { const q = co.get(uid); if (q) (q.el.classList.remove("nhun"), void q.el.offsetWidth, q.el.classList.add("nhun")); }
    };
  };
})();
