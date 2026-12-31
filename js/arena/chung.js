/* 360° Arena – màn chiếu: đồ nghề dùng chung cho các màn trong js/arena/.
   Mỗi màn một tệp, một hàm:  L360.Chieu.<tên>(e, K) → { ve(V), nhip(g)?, huy()? }
     e  khung trống rộng 1600, cao K.H() (≥ 900) điểm, gốc ở góc trên trái, đã co vừa cửa sổ
     V  dữ liệu đã tính sẵn (js/core/arenanhin.js): màn chỉ vẽ, không tính
     g  đồng hồ (Nhin.gio), nhip gọi 5 lần mỗi giây
     K  đồ nghề do js/pages/arenachieu.js đưa: ma, D(), H(), thay(el, html), vua(el, khoá), keu(tiếng), khuc(khúc), lam(việc), duoi / tren (lớp ánh sáng dưới, trên giao diện), diem(el) (toạ độ khung của một phần tử)
   Màn: cho (phòng chờ) · dem (đếm ngược) · lam (em tự làm) · dan (thầy cô dẫn, chữa bài) · thi · buc (vinh danh) · tong (tổng kết) · tinh. Sửa màn này không đụng màn kia.
   Bố cục: thanh trên luôn thấy; khung chính giữa rộng 1084; hai lề 258 dành cho cảnh, bảng chủ đề và bảng trợ giúp mở vào lề phải nên không che nội dung. */
(function () {
  const L360 = window.L360, u = L360.u, A = L360.Arena, { Canh, AHost: H } = L360, esc = u.esc;
  const C = (L360.Chieu = L360.Chieu || {});

  /* ---------- Biểu tượng: nét 2, đầu tròn; loại đặc dùng fill ---------- */
  const I = (p, dac) => `<svg viewBox="0 0 24 24" ${dac ? 'fill="currentColor"' : 'fill="none" stroke="currentColor" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round"'} aria-hidden="true">${p}</svg>`;
  C.IC = {
    chep: I('<rect x="8.500" y="8.500" width="11.500" height="11.500" rx="2"/><path d="M15.500 5.500V5a1.500 1.500 0 0 0-1.500-1.500H5A1.500 1.500 0 0 0 3.500 5v9A1.500 1.500 0 0 0 5 15.500h.5"/>'),
    mau: I('<path d="M12 2.500C6.500 2.500 2.500 6.700 2.500 12s4.200 9.500 9.300 9.500c1.600 0 2.400-1 2.400-2.200 0-1.300-.9-1.700-.9-2.800 0-1 .8-1.800 1.900-1.800h2.300c2.400 0 4-1.800 4-4.300 0-4.500-4.300-7.900-9.500-7.900zM7 13a1.500 1.500 0 1 1 0-3 1.500 1.500 0 0 1 0 3zm3-4.500a1.500 1.500 0 1 1 0-3 1.500 1.500 0 0 1 0 3zm5 0a1.500 1.500 0 1 1 0-3 1.500 1.500 0 0 1 0 3zm3 4.200a1.500 1.500 0 1 1 0-3 1.500 1.500 0 0 1 0 3z"/>', 1),
    phao: I('<path d="M4 20l4.500-11.500 7 7zM13 7.500c0-2 1-3.500 3-4M17 11c1.500-1.500 3-1.500 4-.5M14.500 9.500L18 6M9.500 3.500h.01M20.500 14.500h.01M19.500 3.500h.01"/>'),
    loa: I('<path d="M4 9.500v5h3.500L12 18.500v-13L7.500 9.500zM15.800 9.200a4 4 0 0 1 0 5.600M18.400 6.700a7.500 7.500 0 0 1 0 10.600"/>'), tat: I('<path d="M4 9.500v5h3.500L12 18.500v-13L7.500 9.500zM16 9.500l5 5M21 9.500l-5 5"/>'),
    nhac: I('<path d="M9 18V6l10-2v12"/><circle cx="6.500" cy="18" r="2.500"/><circle cx="16.500" cy="16" r="2.500"/>'), trong: I('<ellipse cx="12" cy="9" rx="8" ry="3.500"/><path d="M4 9v6c0 2 3.600 3.500 8 3.500s8-1.500 8-3.500V9M7 11.800v5.400M12 12.500v6M17 11.800v5.400"/>'), may: I('<rect x="7" y="2.500" width="10" height="19" rx="2.500"/><path d="M11 18.500h2"/>'),
    to: I('<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>'), gio: I('<circle cx="12" cy="12" r="8.500"/><path d="M12 7v5l3.200 2"/>'), choi: I('<path d="M7.500 4.800v14.400L19.500 12z"/>', 1), dung: I('<path d="M8.500 5v14M15.500 5v14"/>'),
    dong: I('<path d="M6 6l12 12M18 6L6 18"/>'), nguoi: I('<path d="M12 11.500a3.500 3.500 0 1 0 0-7 3.500 3.500 0 0 0 0 7zM5 9.500a2.500 2.500 0 1 0 0-5 2.500 2.500 0 0 0 0 5zm14 0a2.500 2.500 0 1 0 0-5 2.500 2.500 0 0 0 0 5zM6 19.500c0-3.600 2.500-6 6-6s6 2.400 6 6zM1.500 16c0-2.700 1.400-4.500 3.500-4.500.8 0 1.500.2 2 .7C5.400 13.300 4.500 14.800 4.300 16zm21 0c0-2.700-1.400-4.500-3.500-4.500-.8 0-1.500.2-2 .7 1.600 1.100 2.500 2.600 2.700 3.800z"/>', 1),
    ds: I('<path d="M9 6h11M9 12h11M9 18h11M4.500 6h.01M4.500 12h.01M4.500 18h.01"/>'), lua: I('<path d="M12.500 2.500c.6 4 5.800 6 5.800 11.600A6.200 6.200 0 0 1 12 20.500a6.200 6.200 0 0 1-6.300-6.400c0-2.300 1-3.800 2.300-5 .2 1.700 1 2.700 2.100 3.200C10 9.400 10.700 5 12.500 2.500z"/>', 1),
    mat: I('<path d="M4 4l16 16M9.800 5.900A9 9 0 0 1 12 5.600c4 0 7 2.300 9 6.400a14 14 0 0 1-2.500 3.600M6.200 7.700A14 14 0 0 0 3 12c2 4.100 5 6.400 9 6.400 1.500 0 2.900-.3 4.100-.9"/>'), song: I('<path d="M4 4l16 16M5 12.500a10 10 0 0 1 4.200-2.600M12.500 9.500c2.500.1 4.800 1.200 6.500 3M8.500 16a5 5 0 0 1 5.500-.9M12 19.500h.01"/>'),
    xong: I('<path d="M5 12.500l4.500 4.500L19 7.500"/>'), lui: I('<path d="M4.500 12a7.500 7.500 0 1 0 2.300-5.400M4.500 4v4h4"/>'), tiep: I('<path d="M5 12h14M13 6l6 6-6 6"/>'), sao: I('<path d="M13 2.500L5 13.500h6L10.500 21.500 19 10.500h-6z"/>', 1), goi: I('<circle cx="12" cy="12" r="8.500"/><circle cx="12" cy="12" r="3.500"/><path d="M12 1.500v4M12 18.500v4M1.500 12h4M18.500 12h4"/>'), chuong: I('<path d="M6 16.500V11a6 6 0 0 1 12 0v5.500l1.500 2h-15zM10 21h4"/>'), cuoi: I('<circle cx="12" cy="12" r="8.500"/><path d="M8.500 14c.9 1.500 2 2.200 3.500 2.200s2.600-.7 3.500-2.200M9 9.500h.01M15 9.500h.01"/>'), tu: I('<path d="M4 6l7 6-7 6zM13 6l7 6-7 6z"/>'), kinh: I('<circle cx="10.500" cy="10.500" r="6.500"/><path d="M15.500 15.500L21 21M8.500 9a2 2 0 1 1 2.800 1.800c-.6.300-.8.600-.8 1.200M10.500 13.800h.01"/>')
  };
  const IC = C.IC;
  C.vn = L360.BG.vn;
  C.dongHo = (ms) => { const s = Math.max(0, Math.floor(ms / 1000)); return `${Math.floor(s / 60)}:${u.pad(s % 60)}`; };
  // Đầu nhân vật: ảnh vuông đã nhớ
  C.dau = (b, cls = "") => `<img class="dau ${cls}" src="${A.thAnh(b.av, { khung: "dau" })}" alt="" draggable="false">`;
  // Bề rộng một dòng chữ Nunito, để chọn tên dài hay ngắn mà không phải cắt
  const bv = document.createElement("canvas").getContext("2d"), nhoR = new Map();
  C.rong = (t, co, dam = 700) => { const k = `${dam}|${t}`; if (!nhoR.has(k)) ((bv.font = `${dam} 100px Nunito, sans-serif`), nhoR.set(k, bv.measureText(t).width / 100)); return nhoR.get(k) * co; };
  if (document.fonts) document.fonts.ready.then(() => nhoR.clear());
  // Tên vừa bề rộng cho phép: họ tên đủ → tên gọn hai chữ → tên gọi
  C.tenVua = (b, w, co, dau = "ten") => [b.du, b.ten, b.goi].slice(dau === "du" ? 0 : 1).find((t) => C.rong(t, co) <= w) || b.goi;

  /* ================= THANH TRÊN ================= */
  // o: { cho, chay, nghi, het, gv, ... } trạng thái để biết hiện nút nào
  C.thanh = (el, K) => ({
    ve(V, o) {
      const nut = (a, ic, t = "", cls = "", ten = t) => `<button type="button" class="t-n ${cls} ${t ? "" : "vuong"}" data-a="${a}" title="${ten}" aria-label="${ten}">${ic}${t ? `<span>${t}</span>` : ""}</button>`;
      const l = [];
      if (o.chude) l.push(nut("chude", IC.mau, "Chủ đề", o.mo === "chude" ? "on" : ""));
      if (o.phao) l.push(nut("phao", IC.phao, "", "", "Tung pháo giấy"));
      l.push(nut("tieng", o.tieng ? IC.loa : IC.tat, "", `${o.tieng ? "" : "tat"} ${o.mo === "tieng" ? "on" : ""}`, "Âm thanh"), nut("fs", IC.to, "", "", "Toàn màn hình"));
      const r = [];
      (o.phuTro || []).forEach(([a, x]) => r.push(nut(a, "", x)));
      if (o.truoc) r.push(`<button type="button" class="t-n cam" data-a="${o.truoc.a}" ${o.truoc.off ? "disabled" : ""}>${o.truoc.ten}</button>`);
      if (o.tam) r.push(nut("pause", "", V.tt === "nghi" ? "Tiếp tục" : "Tạm dừng"));
      if (o.ket) r.push(nut("end", "", "Kết thúc", "do"));
      if (o.roi) r.push(nut(o.roi[0], "", o.roi[1], o.roi[2] || ""));
      el.classList.toggle("day", r.length > 3); // nhiều nút (sân chơi): bỏ tên phiên, mã dồn sang trái
      K.thay(el, `<div class="t-l"><img src="assets/img/logo-arena-toi.svg" alt="360° Arena" width="128" height="33"><span>${esc(V.ten)}</span></div>
        <div class="t-g">${o.ma ? `<span class="t-ma"><b>${K.ma}</b><button type="button" class="t-n vuong" data-a="cm" title="Sao chép mã" aria-label="Sao chép mã">${IC.chep}</button></span>` : ""}</div>
        <div class="t-p">${l.join("")}${r.length ? `<i></i>${r.join("")}` : ""}</div>`);
    }
  });

  /* ================= BẢNG CHỦ ĐỀ ================= xổ xuống ở lề phải, đổi ngay tại chỗ */
  C.bangChuDe = (V) => `<div class="mn" role="menu" aria-label="Chủ đề">${Canh.ds(V.khu === "tinh" ? "tinh" : "nhip").map((t) => `<button type="button" role="menuitemradio" aria-checked="${V.cd === t.id}" data-a="doiCd" data-i="${t.id}"><img src="${Canh.anh(t.id, "the")}" alt="">${t.ten}<i></i></button>`).join("")}</div>`;

  /* ================= BẢNG ÂM THANH ================= mỗi dòng một công tắc, nhìn là biết đang bật hay tắt. o: { nhac, hieu, em: true|false|null, to: 0…1 } */
  C.bangTieng = (o) => {
    const d = (a, ic, t, on, nho = "") => `<button type="button" role="switch" aria-checked="${!!on}" data-a="${a}">${ic}<span>${t}${nho ? `<small>${nho}</small>` : ""}</span><i></i></button>`;
    return `<div class="mn mn-t" role="group" aria-label="Âm thanh">${d("tiengN", IC.nhac, "Nhạc", o.nhac)}${d("tiengH", IC.trong, "Tiếng động", o.hieu)}${o.em == null ? "" : d("tiengEm", IC.may, "Nhạc trên máy các em", o.em, o.em ? "Cùng nhịp với màn chiếu" : "Đang tắt cho cả lớp")}<label>${IC.loa}<input type="range" min="0" max="100" step="5" value="${Math.round(o.to * 100)}" data-v="loa" aria-label="Độ to"></label></div>`;
  };

  /* ================= BẢNG TRỢ GIÚP CẢ LỚP ================= mở ở lề phải, khi đang làm */
  C.bangTro = (V, l) => `<aside class="tg"><button type="button" class="tg-x" data-a="tro" aria-label="Đóng">${IC.dong}</button><h2>Hỗ trợ cả lớp</h2>${l.map(([a, ic, t, d, on, them = ""]) => `<button type="button" class="tg-n ${on ? "on" : ""}" data-a="${a}" ${them}>${ic}<span><b>${t}</b>${d}</span></button>`).join("")}</aside>`;

  /* ================= KÉO ĐỂ XEM ================= giữ chuột kéo lên, kéo xuống như trên điện thoại; bảng cảm ứng và bàn rê thì trình duyệt tự lo.
     Đã kéo thì cú thả tay không tính là bấm vào một hàng. Trả về hàm gỡ */
  C.keo = (el, khiKeo) => {
    let y0 = null, s0 = 0, keo = false, v = 0, y1 = 0, t1 = 0, r = 0, tl = 1;
    const xuong = (e) => {
      if (e.pointerType !== "mouse" || e.button || el.scrollHeight <= el.clientHeight + 1 || e.target.closest("button,a,select,input")) return;
      cancelAnimationFrame(r);
      tl = el.getBoundingClientRect().height / el.offsetHeight || 1; // khung đã co theo cửa sổ
      y0 = y1 = e.clientY; s0 = el.scrollTop; keo = false; v = 0; t1 = performance.now();
      window.addEventListener("pointermove", di); window.addEventListener("pointerup", tha); window.addEventListener("pointercancel", tha);
    };
    const di = (e) => {
      if (!keo && Math.abs(e.clientY - y0) < 6) return;
      if (!keo) ((keo = true), el.classList.add("dang-keo"));
      const t = performance.now(), dt = Math.max(1, t - t1);
      v = 0.7 * v + 0.3 * ((y1 - e.clientY) / tl / dt); y1 = e.clientY; t1 = t;
      el.scrollTop = s0 + (y0 - e.clientY) / tl;
      khiKeo && khiKeo();
    };
    const tha = () => {
      window.removeEventListener("pointermove", di); window.removeEventListener("pointerup", tha); window.removeEventListener("pointercancel", tha);
      if (!keo) return;
      el.classList.remove("dang-keo");
      const chan = (e) => (e.stopPropagation(), e.preventDefault());
      window.addEventListener("click", chan, { capture: true, once: true });
      setTimeout(() => window.removeEventListener("click", chan, true), 60);
      if (performance.now() - t1 > 90) v = 0;
      let t = performance.now();
      const troi = (n) => { const dt = Math.min(40, n - t); t = n; el.scrollTop += v * dt; v *= Math.pow(0.996, dt); khiKeo && khiKeo(); if (Math.abs(v) > 0.03) r = requestAnimationFrame(troi); };
      if (Math.abs(v) > 0.05) r = requestAnimationFrame(troi);
    };
    el.addEventListener("pointerdown", xuong);
    return () => { cancelAnimationFrame(r); tha(); el.removeEventListener("pointerdown", xuong); };
  };

  /* ================= HỘP HỎI ================= */
  C.hoi = ({ ten, chu, co = "Có", khong = "Không", nguy = true }) => new Promise((ok) => {
    const e = u.html(`<div class="hh" data-de-duoc role="alertdialog" aria-label="${esc(ten)}"><div class="hh-k"><header><b>${esc(ten)}</b><button type="button" data-k="0" aria-label="Đóng">${IC.dong}</button></header><div class="hh-t"><p>${u.rich(chu)}</p><div><button type="button" class="hh-n ${nguy ? "do" : "cam"}" data-k="1">${co}</button><button type="button" class="hh-n" data-k="0">${khong}</button></div></div></div></div>`);
    const xong = (v) => { document.removeEventListener("keydown", phim, true); e.remove(); ok(v); };
    const phim = (ev) => { if (ev.key === "Escape") (ev.stopPropagation(), xong(false)); };
    e.onclick = (ev) => { const b = ev.target.closest("[data-k]"); if (b) xong(b.dataset.k === "1"); else if (ev.target === e) xong(false); ev.stopPropagation(); };
    document.addEventListener("keydown", phim, true);
    document.body.appendChild(e);
    u.$("[data-k='1']", e).focus();
  });
})();
