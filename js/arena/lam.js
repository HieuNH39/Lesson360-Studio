/* 360° Arena – màn chiếu: ĐANG LÀM (em tự làm) và BẢNG XẾP HẠNG giữa hai câu khi thầy cô dẫn.
   Trên: thanh cả lớp, khối xanh từ trái, khối đỏ từ phải, khuyên trắng ghi phần trăm. Giữa: ba thẻ Bảng xếp hạng · Câu hỏi · Theo dõi. Dưới: khung nội dung.
   Bảng xếp hạng một cột, cuộn trong khung và tự cuộn chậm khi không ai chạm chuột; nút "Xem cả lớp" trải ra hai, ba cột thấy hết mọi bạn. */
(function () {
  const L360 = window.L360, u = L360.u, A = L360.Arena, C = L360.Chieu, S = L360.store, { IC, vn, dongHo } = C, esc = u.esc, Nhin = L360.Nhin, BG = L360.BG;
  const yen = () => !!(window.matchMedia && matchMedia("(prefers-reduced-motion:reduce)").matches);

  /* ================= THANH CẢ LỚP ================= dùng cả ở Tổng kết */
  C.caLop = (el, chu = "Cả lớp đúng") => {
    el.innerHTML = `<div class="cl"><i class="d"></i><i class="s"></i><p data-nhom="lop"><b></b><span>${chu}</span></p></div>`;
    const g = el.firstElementChild, [d, s, p] = g.children, b = p.firstElementChild;
    let cu = null;
    return {
      ve(V, { p: so, dung = V.caLop.dung, sai = V.caLop.sai } = {}) {
        const pc = so === undefined ? V.caLop.p : so;
        // lớp đông trả lời dồn dập, mỗi lần thanh chỉ nhích vài điểm ảnh: về thẳng chỗ mới; đổi nhiều thì mới lướt
        g.classList.toggle("luot", !cu || Math.abs(cu[0] - dung) + Math.abs(cu[1] - sai) > 0.012);
        cu = [dung, sai];
        // khối ngắn nhất 8 điểm để luôn thấy hai đầu xanh, đỏ; hai khối chừa một khe cho khuyên
        d.style.width = `max(8px,${(dung * 100).toFixed(2)}%)`;
        s.style.width = `max(8px,${(sai * 100).toFixed(2)}%)`;
        p.style.left = `clamp(66px,${(((dung + 1 - sai) / 2) * 100).toFixed(2)}%,calc(100% - 66px))`;
        const t = pc == null ? "0%" : `${pc}%`;
        if (b.textContent !== t) b.textContent = t;
      }
    };
  };

  /* ================= BẢNG XẾP HẠNG ================= */
  // Số chạy từ giá trị cũ tới giá trị mới
  const chaySo = BG.so;
  const BUOC = 62; // một hàng cao 56, cách nhau 6
  C.bangXep = (el, K, o = {}) => {
    el.innerHTML = `<div class="xh-d"><span>Thứ hạng</span><span>Tên</span><span>Điểm số</span></div><div class="xh-c" tabindex="-1"><div class="xh-l"></div></div>`;
    const cuon = u.$(".xh-c", el), ds = u.$(".xh-l", el), hang = new Map();
    let tt = [], thay = () => true, hen = 0, luc = 0, V = null, truoc = null, L = {}, yenTu = Date.now(), chamT = 0, nghi = 0, trang = 7;
    // Lưới: một cột (cuộn), hoặc cả lớp trên một màn
    const luoi = (n, ca) => {
      if (!ca) return { C: 1, R: Math.max(1, n), b: BUOC, h: BUOC - 6 };
      const C1 = n <= 30 ? 2 : n <= 48 ? 3 : 4, R = Math.max(8, Math.ceil(n / C1)), b = Math.min(62, cuon.clientHeight / R);
      return { C: C1, R, b, h: Math.floor(b - 6) };
    };
    const rong = () => (L.w - (L.C - 1) * 14) / L.C; // L.w đo một lần khi xếp lưới, vẽ từng hàng không hỏi lại trình duyệt
    const cho = (i) => `translate(${Math.round(Math.floor(i / L.R) * (rong() + 14))}px,${Math.round((i % L.R) * L.b)}px)`;
    const tao = (b) => {
      const e = u.html(`<div class="xh" data-hs="${b.uid}"><b class="xh-h"></b><img class="dau" alt="" draggable="false"><span class="xh-t"></span><span class="xh-s"><b>0</b></span><span class="xh-b"><span></span><em></em></span></div>`), $ = (s) => u.$(s, e);
      const x = { e, h: $(".xh-h"), im: $(".dau"), t: $(".xh-t"), s: $(".xh-s b"), sw: $(".xh-s"), b: $(".xh-b span"), bw: $(".xh-b"), l: $(".xh-b em"), sig: "", moi: true };
      ds.appendChild(e);
      hang.set(b.uid, x);
      return x;
    };
    const dong = (x, b, vua) => {
      const dn = b.thanh.doan, sig = dn.map((q) => q.i + q.k + Math.round(q.p * 10)).join("|"), w = 100 / Math.max(1, b.n), dai = dn.length * w;
      if (sig !== x.sig) {
        const cu = x.sig ? x.sig.split("|") : [], nay = sig ? sig.split("|") : [], noi = vua && x.trong && nay.length > cu.length && cu.every((v, i) => v === nay[i]);
        const mot = (q, m) => `<i class="${q.k}${m ? " vao" : ""}" style="width:${w.toFixed(4)}%${q.k === "m" ? `;--p:${Math.round(q.p * 100)}%` : ""}"></i>`;
        if (noi) {
          x.b.insertAdjacentHTML("beforeend", dn.slice(cu.length).map((q) => mot(q, 1)).join(""));
          // chữ sau đầu thanh lùi theo cho kịp ô mới; trượt bằng transform nên trình duyệt không phải xếp lại bố cục
          if (!yen() && x.l.animate) x.l.animate([{ transform: `translate(${-Math.round((L.bw * w * (nay.length - cu.length)) / 100)}px,-50%)` }, { transform: "translate(0,-50%)" }], { duration: 500, easing: "cubic-bezier(.2,.8,.2,1)" });
        }
        else x.b.innerHTML = dn.map((q) => mot(q)).join("");
        x.sig = sig;
        x.l.style.setProperty("--vt", (dai / 100).toFixed(4));
      }
      if (vua && x.trong) {
        if (vua.them > 0 && !yen()) { const f = u.html(`<em data-de-duoc>+${vn(vua.them)}</em>`); x.sw.appendChild(f); setTimeout(() => f.remove(), 1250); }
        // đầu thanh loé sáng, chỉ ở hàng đang nhìn thấy; là một đốm nhỏ trong hàng chứ không dùng lớp ánh sáng phủ cả màn
        if (!yen()) { const f = u.html(`<i class="lo ${vua.dung === false ? "s" : ""}" style="--vt:${(dai / 100).toFixed(4)}"></i>`); x.bw.appendChild(f); setTimeout(() => f.remove(), 620); }
        o.khiDap && o.khiDap(b, vua);
      }
      const rt = L.C === 1 ? 250 : L.C === 2 ? 168 : L.C === 3 ? 124 : 96, t = C.tenVua(b, rt, L.C === 1 ? 20 : L.C === 2 ? 19 : 17, L.C === 1 ? "du" : "ten");
      if (x.tv !== t) x.t.textContent = x.tv = t;
      if (x.av !== b.av) x.im.src = A.thAnh((x.av = b.av), { khung: "dau" });
      tinhTrang(x, b);
    };
    // Ngay sau đầu thanh: ngọn lửa và số câu đúng liền; bạn rời màn hình thì chỗ ấy đếm giờ rời; làm xong thì dấu tích.
    // Thanh chừa sẵn một khoảng cuối cho chữ này nên không bao giờ đè lên ô xanh, ô đỏ
    const tinhTrang = (x, b) => {
      const k = b.tt, g = k === "roi" ? `rời ${dongHo(b.lau + S.now() - V.luc)}` : k === "mat" ? "mất mạng" : k === "xong" ? IC.xong : V.tt === "het" ? "" : `${IC.lua}${b.chuoi}`;
      if (x.kt !== k) x.e.dataset.tt = x.kt = k;
      if (x.gv !== g) x.l.innerHTML = x.gv = g;
    };
    // Điểm chỉ đổi cùng lúc với đổi chỗ, nên nhìn vào lúc nào bảng cũng đúng thứ tự; dấu "+463" thì hiện ngay khi bạn ấy trả lời
    const diem = () => V.ban.forEach((b, i) => {
      const x = hang.get(b.uid), top = b.diem > 0 && i < 3 ? String(i + 1) : "";
      if (x.top !== top) x.e.dataset.top = x.top = top;
      chaySo(x.s, b.diem, x.trong ? 700 : 0);
    });
    const xep = () => {
      hen = 0;
      luc = Date.now();
      const cu = Object.fromEntries(tt.map((id, i) => [id, i])), dau = !tt.length;
      hang0 = L.C === 1 ? cuon.scrollTop / BUOC : 0;
      tt = V.ban.map((b) => b.uid);
      V.ban.forEach((b, i) => {
        const x = hang.get(b.uid), len = !dau && cu[b.uid] > i;
        x.trong = thay(cu[b.uid]) || thay(i);
        // Hàng ở ngoài khung nhìn thì về thẳng chỗ mới, không trượt: lớp 50 bạn mà trượt cả 50 hàng là máy yếu khựng ngay
        const im = !x.moi && !x.trong;
        if (x.moi) ((x.e.style.transition = "none"), thay(i) && (x.e.classList.add("hien"), x.e.style.setProperty("--tre", Math.min(i, 12) * 35 + "ms")));
        else if (x.im !== im) x.e.style.transition = im ? "none" : "";
        x.im = im;
        x.vt = i;
        // hàng đang nhìn thấy giữ lớp vẽ riêng suốt trận, khỏi tách rồi nhập lại ở mỗi lần đổi chỗ; hàng khuất thì thôi vẽ
        if (!x.trong || gan(i)) anHien(x);
        else (clearTimeout(soiH), (soiH = setTimeout(soi, 600))); // còn đang trượt ra khỏi khung
        x.e.style.transform = cho(i);
        if (x.moi) ((x.moi = false), requestAnimationFrame(() => requestAnimationFrame(() => (x.e.style.transition = ""))));
        x.e.style.zIndex = len ? 5 : 1;
        if (x.hg !== i + 1) x.h.textContent = x.hg = i + 1;
        if (len && !im) {
          x.e.classList.add("len");
          clearTimeout(x.hl);
          x.hl = setTimeout(() => x.e.classList.remove("len"), 900);
          if (i === 0 && o.khiDan) o.khiDan(b);
        }
      });
      diem();
    };
    const dat = (n) => {
      const l = luoi(n, o.ca && o.ca());
      if (l.C === L.C && l.R === L.R && l.h === L.h && L.w === ds.clientWidth && L.H === K.H()) return false;
      L = Object.assign(l, { w: ds.clientWidth, H: K.H() });
      el.dataset.cot = L.C;
      el.style.setProperty("--h", L.h + "px");
      el.style.setProperty("--w", Math.floor(rong()) + "px");
      ds.style.height = L.C === 1 ? n * L.b - 6 + "px" : "100%";
      const b0 = u.$(".xh-b span", ds);
      L.bw = b0 ? b0.clientWidth : 372; // bề rộng phần thanh, đo một lần khi đổi lưới
      // khung cuộn luôn chứa trọn số hàng, không có hàng nào bị cắt đôi
      const R = Math.max(3, Math.floor((K.H() - 470 - (o.rieng ? -84 : 0) + 6) / BUOC));
      trang = Math.min(R, n);
      cuon.style.maxHeight = L.C === 1 ? R * BUOC - 6 + "px" : "";
      return true;
    };
    // Hàng khuất hẳn khỏi khung thì ẩn: vẫn cập nhật số nhưng trình duyệt không phải vẽ
    let hang0 = 0; // hàng đầu tiên đang nhìn thấy
    const gan = (i) => L.C > 1 || (i >= hang0 - 2 && i <= hang0 + trang + 1);
    const anHien = (x) => { const g = gan(x.vt); if (x.gan !== g) x.e.classList.toggle("gan", (x.gan = g)); };
    let soiT = 0, soiH = 0;
    const soi = () => { soiT = 0; hang0 = cuon.scrollTop / BUOC; hang.forEach(anHien); };
    cuon.addEventListener("scroll", () => { if (!soiT) soiT = requestAnimationFrame(soi); }, { passive: true });
    const cham = () => (yenTu = Date.now());
    ["wheel", "pointerdown", "pointermove", "keydown"].forEach((k) => cuon.addEventListener(k, cham, { passive: true }));
    return {
      ve(v) {
        const vua = Object.fromEntries(Nhin.doi(truoc, v).filter((x) => x.k === "dap").map((x) => [x.b.uid, x]));
        V = truoc = v;
        const doi = dat(v.ban.length), con = new Set(v.ban.map((b) => b.uid)), dau = L.C === 1 ? Math.floor(cuon.scrollTop / BUOC) : 0, o1 = Object.fromEntries(tt.map((id, i) => [id, i]));
        // hàng nào đang nhìn thấy (chừa thêm một hàng trên, một hàng dưới)
        thay = (i) => L.C > 1 || (i >= dau - 1 && i <= dau + trang);
        hang.forEach((x, id) => (x.trong = thay(o1[id])));
        hang.forEach((x, id) => con.has(id) || (x.e.remove(), hang.delete(id)));
        v.ban.forEach((b) => dong(hang.get(b.uid) || tao(b), b, vua[b.uid]));
        if (doi || v.ban.length !== tt.length) (clearTimeout(hen), xep());
        else if (hen) return; // sắp đổi chỗ, điểm đợi đổi cùng
        else if (v.ban.map((b) => b.uid).join() === tt.join()) diem();
        else hen = setTimeout(xep, Math.max(520, 2600 - (Date.now() - luc))); // thấy điểm cộng rồi mới đổi chỗ; dồn các lần vượt nhau vào một nhịp để bảng còn đứng yên mà đọc
      },
      nhip() {
        if (!V) return;
        if (++chamT % 5 === 0) V.ban.forEach((b) => hang.get(b.uid) && tinhTrang(hang.get(b.uid), b));
        // Tự lật trang: yên tay 6 giây thì sang các hàng kế tiếp, tới cuối thì về đầu (trang đầu ở lại lâu hơn)
        if (L.C !== 1 || V.ban.length <= trang || Date.now() - yenTu < 6000 || Date.now() < nghi) return;
        const het = (V.ban.length - trang) * BUOC;
        const dau = cuon.scrollTop >= het - 4;
        cuon.scrollTo({ top: dau ? 0 : Math.min(het, Math.round(cuon.scrollTop / BUOC) * BUOC + trang * BUOC), behavior: yen() ? "auto" : "smooth" });
        nghi = Date.now() + (dau ? 9000 : 6000);
      },
      lai: () => { L = {}; V && this_ve(V); },
      huy() { clearTimeout(hen); clearTimeout(soiH); cancelAnimationFrame(soiT); }
    };
    function this_ve(v) { dat(v.ban.length); v.ban.forEach((b) => dong(hang.get(b.uid), b)); xep(); }
  };

  /* ================= THẺ CÂU HỎI ================= */
  const LOAI = { mcq: "Một đáp án đúng", multi: "Nhiều đáp án đúng", tf: "Đúng, sai từng ý", dien: "Điền câu trả lời", essay: "Tự luận", ghep: "Ghép đôi", sapxep: "Sắp xếp", phanloai: "Phân loại", chotrong: "Điền chỗ trống", khaosat: "Hỏi ý kiến", maytu: "Đám mây từ" };
  C.bangCau = (el, K) => {
    let kho = false, V = null, mo = false;
    el.innerHTML = `<div class="ca-s"></div><div class="ca-l"></div>`;
    const so = u.$(".ca-s", el), ds = u.$(".ca-l", el);
    const ve = () => {
      const l = kho ? V.kho.concat(V.cau.filter((c) => !V.kho.includes(c))) : V.cau, dap = mo || V.tt === "het";
      K.thay(so, l.map((c) => `<button type="button" class="${c.muc}" data-nhay="${c.i}" title="Câu ${c.i + 1}${c.p == null ? "" : `, đúng ${c.p}%`}">${c.i + 1}</button>`).join(""));
      K.thay(ds, l.map((c) => {
        const q = c.c.q, key = String(c.c.key).split(","), lc = A.choice(q.type) || q.type === "khaosat" || q.type === "tf";
        return `<article class="ca ${c.muc}" data-k="${c.i}"><header><span class="ca-t">${LOAI[q.type] || "Câu hỏi"}</span><p><small>Thời gian trung bình</small><b>${c.n ? `${c.giay} giây` : "Chưa có"}</b></p><p class="ca-p"><i><u class="d" style="width:${(c.dung * 100).toFixed(1)}%"></u><u class="s" style="width:${(c.sai * 100).toFixed(1)}%"></u></i><b>${c.ks ? `${c.tl} bạn trả lời` : `${Math.round(c.c.sum)} đúng, ${c.n - Math.round(c.c.sum)} sai`}</b></p></header>
          <h3>${c.i + 1}. ${A.dien(A.clean(q.q)) || esc(c.de)}</h3>${q.img ? `<img src="${esc(q.img)}" alt="" loading="lazy">` : ""}${lc ? `<ul>${q.opts.map((o, i) => { const d = !c.ks && (q.type === "tf" ? c.c.key[i] === "1" : key.includes(String(i))); return `<li class="${dap && d ? "d" : ""}"><i></i><span>${A.clean(o)}</span>${dap ? `<b>${c.c.cnt[i]}</b>` : ""}</li>`; }).join("")}</ul>` : dap && q.type !== "essay" && !c.ks ? `<ul><li class="d"><i></i><span>${esc(A.vText(q, c.c.key))}</span></li></ul>` : ""}</article>`;
      }).join(""));
    };
    el.onclick = (ev) => { const b = ev.target.closest("[data-nhay]"); if (b) { const a = u.$(`.ca[data-k="${b.dataset.nhay}"]`, ds); if (a) ds.scrollTo({ top: a.offsetTop - ds.offsetTop, behavior: "smooth" }); } };
    return { ve(v) { V = v; ve(); }, kho: (x) => ((kho = x), V && ve()), mo: (x) => ((mo = x), V && ve()), huy() {} };
  };

  /* ================= THẺ THEO DÕI ================= */
  C.bangTheo = (el, K) => {
    let V = null;
    const ve = () => {
      const them = S.now() - V.luc, l = V.ban.filter((b) => b.roi.lan || b.tt === "mat").sort((a, b) => (b.tt === "roi") - (a.tt === "roi") || (b.tt === "mat") - (a.tt === "mat") || b.roi.tong - a.roi.tong);
      K.thay(el, l.length ? `<div class="th-l">${l.map((b) => `<div class="th-r" data-k="${b.uid}" data-hs="${b.uid}" data-tt="${b.tt}">${C.dau(b)}<b>${esc(C.tenVua(b, 260, 20, "du"))}</b><span>${b.tt === "roi" ? `đang rời ${dongHo(b.lau + them)}` : b.tt === "mat" ? "mất kết nối" : "đã quay lại"}</span><span>${b.roi.lan ? `${b.roi.lan} lần` : ""}</span><span>${b.roi.lan ? BG.giay(b.roi.tong + (b.tt === "roi" ? them : 0)) : ""}</span></div>`).join("")}</div>` : `<div class="th-0">${IC.kinh}<b>Cả lớp đang tập trung</b><p>Bạn nào chuyển sang trang khác, thu nhỏ hoặc mất mạng sẽ hiện ở đây.</p></div>`);
    };
    let n = 0;
    return { ve(v) { V = v; ve(); }, nhip() { V && ++n % 5 === 0 && ve(); }, huy() {} };
  };

  /* ================= MÀN ================= */
  const TEN = { xep: "Bảng xếp hạng", cau: "Câu hỏi", theo: "Theo dõi" };
  // rieng: chỉ bảng xếp hạng (giữa hai câu khi thầy cô dẫn)
  C.lam = (e, K, rieng) => {
    e.innerHTML = `<div class="lm"><div class="lm-l"></div>${rieng ? "" : `<nav class="lm-t" role="tablist">${Object.keys(TEN).map((k) => `<button type="button" role="tab" data-a="the" data-i="${k}">${TEN[k]}</button>`).join("")}</nav>`}<section class="lm-k"><header class="lm-h"></header><div class="lm-b"></div></section></div>`;
    const g = e.firstElementChild, lop = C.caLop(u.$(".lm-l", e)), h = u.$(".lm-h", e), b = u.$(".lm-b", e);
    let bang = null, cu = "", keuT = 0, V = null, kho = false, mo = false;
    const ca = () => K.nho("ca") === "1";
    const TAO = {
      xep: () => C.bangXep(b, K, { rieng, ca: () => g.classList.contains("rong"), khiDan: () => K.keu("len"), khiDap: (x, v) => { if (Date.now() - keuT > 2600 && v.dung) ((keuT = Date.now()), K.keu("cong")); } }),
      cau: () => { const x = C.bangCau(b, K); x.kho(kho); x.mo(mo); return x; },
      theo: () => C.bangTheo(b, K)
    };
    g.addEventListener("click", (ev) => {
      const q = ev.target.closest("[data-l]");
      if (!q) return;
      if (q.dataset.l === "ca") (K.nho("ca", ca() ? "" : "1"), ve(V));
      if (q.dataset.l === "kho") ((kho = !kho), bang.kho(kho), ve(V));
      if (q.dataset.l === "mo") ((mo = !mo), bang.mo(mo), ve(V));
    });
    const ve = (v) => {
      V = v;
      const k = rieng ? "xep" : K.the(), rong = k === "xep" && ca() && v.ban.length > 6, doiKhung = g.classList.contains("rong") !== rong;
      g.classList.toggle("rong", rong);
      if (k !== cu) {
        bang && bang.huy();
        b.className = "lm-b b-" + k;
        b.innerHTML = "";
        b.scrollTop = 0;
        bang = TAO[(cu = k)]();
      }
      if (!rieng) u.$$("[role=tab]", g).forEach((x) => x.setAttribute("aria-selected", x.dataset.i === k));
      const roi = v.ban.filter((x) => x.roi.lan || x.tt === "mat").length, o = (l, t, on) => `<button type="button" class="lm-o" data-l="${l}" role="checkbox" aria-checked="${on}">${t}<i></i></button>`;
      K.thay(h, `<p>${k === "cau" ? `${IC.ds}<b>${v.n}</b> câu hỏi${v.vuong.length ? `<span>Cả lớp đang vướng câu ${v.vuong.map((i) => i + 1).join(", ")}</span>` : ""}` : k === "theo" ? `${IC.mat}<b>${roi}</b> bạn từng rời màn hình` : `${IC.nguoi}<b>${v.ban.length}</b> bạn tham gia${v.gv ? `<span>Câu ${v.i + 1}/${v.n}</span>` : v.caLop.xong ? `<span>${v.caLop.xong} bạn đã xong</span>` : ""}${rong && v.caLop.p != null ? `<span>Cả lớp đúng ${v.caLop.p}%</span>` : ""}`}</p>
        <div>${k === "cau" ? o("mo", "Hiện đáp án", mo) + o("kho", "Sắp theo độ khó", kho) : k === "xep" && v.ban.length > 6 ? `<button type="button" class="t-n" data-l="ca">${rong ? "Thu gọn" : "Xem cả lớp"}</button>` : ""}</div>`);
      lop.ve(v);
      if (doiKhung && bang.lai && v.ban.length) bang.ve(v), bang.lai();
      else bang.ve(v);
    };
    return { ve, nhip() { bang && bang.nhip && bang.nhip(); }, huy() { bang && bang.huy(); } };
  };
})();
