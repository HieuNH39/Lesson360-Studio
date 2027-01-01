/* 360° Arena – máy học sinh: phần VẼ của mọi dạng câu. Phần tính (giá trị gửi đi, đủ hay chưa, đúng sai từng phần) nằm ở js/hs/loai.js.
   HS.Cau.dung(goc, q, o) → { v(), tam(), du(), khoa(on), cham({k, es, r, lo}), bo(ds), lai(j), so(n), vua(), huy() }
     goc: phần tử có sẵn .de (phiến đề) và .tl (phần trả lời)
     o: { ord: thứ tự phương án, v: giá trị đang có, xem: chỉ xem, so: nhãn trên phiến đề, phu: lời dặn, gui(): bấm Enter, doi(v, ngay): gọi khi đổi; ngay = true là dạng chạm một lần gửi luôn }
     cham: k đáp án, es lời giải từng ý, r tỉ lệ đúng, lo = true mới được lộ đáp án
   Tư liệu dài thì kéo được ngay trong ô: con lăn, bàn rê, chạm, giữ chuột kéo, thanh kéo, phím lên xuống, PageUp, PageDown (mọi khu, cả lúc chờ). */
(function () {
  const L360 = window.L360, u = L360.u, A = L360.Arena, HS = L360.HS, Loai = HS.Loai;
  const Cau = (HS.Cau = {});
  /* Ngắt dòng cho dễ đọc: gạch nối dài dính vào từ trước (không dòng nào bắt đầu bằng "–"), không tách tên riêng, năm trong ngoặc, số và đơn vị */
  const NB = "\u00a0", noi = (t) => t.replace(/ ([–—]) /g, `${NB}$1 `)
    .replace(/\p{Lu}[\p{L}]*(?: \p{Lu}[\p{L}]*){1,3}(?! ?\p{Lu})/gu, (m) => m.replace(/ /g, NB))
    .replace(/ (\([^()]{1,12}\))/g, `${NB}$1`)
    .replace(/(^|[^\p{L}])(năm|thế kỉ|thế kỷ|kỉ|ngày|tháng|mồng|mùng|điều|bài|lớp|câu|hình|bảng) (\d|[IVX]+(?!\p{L}))/giu, `$1$2${NB}$3`)
    .replace(/(\d) (vạn|nghìn|triệu|tỉ|tỷ|km²|km|cm|mm|kg|m|g|%|°C)(?!\p{L})/gu, `$1${NB}$2`);
  // Phân số hiện cỡ lớn, không thu nhỏ như trong dòng chữ
  const viet = (h) => { let toan = 0; return A.clean(h).split(/(<[^>]+>)/).map((x) => (x[0] === "<" ? ((toan += /^<math/.test(x) ? 1 : /^<\/math/.test(x) ? -1 : 0), x) : toan ? x : noi(x))).join("").replace(/<math>/g, '<math displaystyle="true">'); };
  const anhOk = (x) => (/^(https:\/\/|data:image\/(png|jpe?g|gif|webp|bmp);base64,)/i.test(String(x || "")) ? String(x) : "");
  // Lời dặn theo dạng câu; câu một đáp án thì khỏi dặn
  const DAN = {
    multi: "Chọn mọi phương án đúng", tf: "Chọn Đúng hoặc Sai cho từng ý", dien: "Gõ câu trả lời", ghep: "Kéo sợi nối hai vế, hoặc chạm từng vế", sapxep: "Kéo thẻ để xếp lại thứ tự", phanloai: "Kéo thẻ vào nhóm, hoặc chạm thẻ rồi chạm nhóm",
    chotrong: "Kéo từ vào chỗ trống, hoặc chạm để điền lần lượt", essay: "Viết câu trả lời của em", khaosat: "Hỏi ý kiến, câu này chưa tính đúng sai", maytu: "Gõ tối đa ba từ hoặc cụm từ ngắn"
  };
  Cau.DAN = DAN;
  Cau.viet = viet;
  Cau.ngay = Loai.ngay;
  Cau.du = Loai.du;
  const dau = (k) => HS.ic(k === "ok" ? "dung" : "sai");
  const mau = (p) => `m${(p % 6) + 1}`; // màu ô theo chỗ đứng trên màn (hs.css: .m1 … .m6), không theo phương án
  const thoiKeo = (e) => { e.dataset.keo = 1; setTimeout(() => delete e.dataset.keo, 60); }; // cú chạm đi kèm một lần kéo không tính là chạm

  // Theo dõi một lần kéo bắt đầu ở ev; di(e) mỗi lần đi, het(e, daDi) khi nhấc tay
  function theo(e, ev, di, het) {
    const xong = (v) => {
      e.removeEventListener("pointermove", di);
      e.removeEventListener("pointerup", xong);
      e.removeEventListener("pointercancel", xong);
      het(v);
    };
    try { e.setPointerCapture(ev.pointerId); } catch (x) {}
    e.addEventListener("pointermove", di);
    e.addEventListener("pointerup", xong);
    e.addEventListener("pointercancel", xong);
  }
  /* ---------- Kéo thẻ: bản sao đi theo ngón tay, sáng đích đang trỏ ---------- */
  function keo(b, { dich, tha, coThe = () => true }) {
    b.addEventListener("pointerdown", (ev) => {
      if (ev.button || !coThe()) return;
      const x0 = ev.clientX, y0 = ev.clientY, r = b.getBoundingClientRect();
      let sao = null, toi = null;
      theo(b, ev, (e) => {
        if (!sao && Math.hypot(e.clientX - x0, e.clientY - y0) < 7) return;
        if (!sao) {
          sao = b.cloneNode(true);
          sao.classList.add("dang-keo");
          Object.assign(sao.style, { left: r.left + "px", top: r.top + "px", width: r.width + "px", height: r.height + "px", font: getComputedStyle(b).font });
          HS.goc.append(sao);
          b.classList.add("di");
          HS.am("bam");
        }
        sao.style.transform = `translate(${e.clientX - x0}px,${e.clientY - y0}px) rotate(2deg) scale(1.05)`;
        const d = document.elementFromPoint(e.clientX, e.clientY), t = d && d.closest(dich);
        if (t !== toi) (toi && toi.classList.remove("vao-dich"), (toi = t) && toi.classList.add("vao-dich"));
      }, (e) => {
        if (!sao) return;
        sao.remove();
        b.classList.remove("di");
        toi && toi.classList.remove("vao-dich");
        thoiKeo(b);
        if (e.type === "pointerup" && toi) tha(toi);
      });
    });
  }

  /* ---------- Phần vẽ của từng dạng ----------
     C = { q, M, tl, de, o, khoaRoi, doi() }. M là bộ tính của dạng (js/hs/loai.js): vẽ theo M.nhin(), báo việc em làm bằng M.<thao tác>.
     Mỗi hàm trả về { ve(), cham(x, k), tro(), moc(), huy() }, thiếu hàm nào cũng được. Muốn thay hình thì chỉ thay các hàm trong bảng VE này. */
  const VE = (Cau.VE = {});
  // Dùng kết quả của một thao tác: có đổi thì vẽ lại, kêu một tiếng nhẹ, báo ra ngoài
  const lam = (C, r, tieng = "chon") => { if (!r) return false; HS.am(r === true ? tieng : "bam"); C.ve(); if (r === true) C.doi(); return true; };

  // Trắc nghiệm một đáp án, nhiều đáp án, khảo sát
  VE.mcq = (C) => {
    const { q, M } = C, ds = M.nhin().o;
    C.tl.innerHTML = `<div class="pas ${M.nhieu ? "nhieu" : ""}" role="group" aria-label="Các phương án">${ds.map((x) => `<button type="button" class="pa ar-opt ${mau(x.p)}" data-o="${x.j}" data-im="1" style="--tre:${x.p}"><span class="pa-t">${viet(q.opts[x.j])}</span><i class="pa-k" aria-hidden="true"><b>${x.p + 1}</b>${HS.ic("dung")}</i></button>`).join("")}</div>`;
    const bs = u.$$(".pa", C.tl);
    bs.forEach((b) => {
      b.addEventListener("pointerdown", () => !b.disabled && !C.khoaRoi && b.classList.add("nhan"), { passive: true });
      ["pointerup", "pointercancel", "pointerleave"].forEach((x) => b.addEventListener(x, () => b.classList.remove("nhan"), { passive: true }));
      b.onclick = () => C.khoaRoi || b.disabled || lam(C, M.chon(Number(b.dataset.o)));
    });
    return {
      ve: () => M.nhin().o.forEach((x, p) => {
        const b = bs[p];
        b.classList.toggle("chon", x.chon);
        b.classList.toggle("on", x.chon);
        b.setAttribute("aria-pressed", x.chon);
        b.classList.toggle("bo", x.bo);
        b.classList.toggle("no", x.lai);
        b.disabled = x.bo || C.khoaRoi;
      }),
      cham: (x) => M.kq(x).o.forEach((y, p) => {
        const b = bs[p];
        b.classList.remove("chon");
        b.classList.add(y.kq || "mo");
        // Khi chưa đúng thì ghi rõ bằng chữ ô nào là gì, không chỉ dựa vào màu
        const t = x.k == null || x.r === 1 ? "" : y.kq === "no" ? "Em chọn" : y.kq === "ok" ? (y.em ? "Em chọn đúng" : "Đáp án đúng") : "";
        if (t) b.insertAdjacentHTML("afterbegin", `<small>${t}</small>`);
      }),
      moc: () => u.$(".pa.ok", C.tl) || u.$(".pa.on", C.tl) || C.tl
    };
  };
  VE.multi = VE.khaosat = VE.mcq;

  // Đúng / Sai từng ý
  VE.tf = (C) => {
    const { q, M } = C;
    C.tl.innerHTML = `<div class="ds">${M.nhin().y.map((y) => `<div class="ds-h ar-tf-r ${mau(y.i)}" style="--tre:${y.i}"><p><i class="y">${y.chu})</i> ${viet(q.opts[y.i])}</p><div class="ds-n" role="group" aria-label="Ý ${y.chu}"><button type="button" class="tf-1" data-tf="${y.i}" data-x="1" data-im="1">Đúng</button><button type="button" class="tf-0" data-tf="${y.i}" data-x="0" data-im="1">Sai</button></div></div>`).join("")}</div>`;
    const bs = u.$$("[data-tf]", C.tl), hs = u.$$(".ds-h", C.tl);
    bs.forEach((b) => (b.onclick = () => C.khoaRoi || lam(C, M.chon(Number(b.dataset.tf), b.dataset.x))));
    return {
      ve: () => { const y = M.nhin().y; bs.forEach((b) => { const c = y[b.dataset.tf].em === b.dataset.x; b.classList.toggle("on", c); b.setAttribute("aria-pressed", c); }); hs.forEach((h, i) => h.classList.toggle("xong", !!y[i].em)); },
      cham: (x) => {
        if (x.k == null) return;
        M.kq(x).y.forEach((y) => {
          const h = hs[y.i];
          h.classList.add(y.kq);
          u.$$("button", h).forEach((b) => { const c = b.dataset.x === y.dung ? "ok" : b.dataset.x === y.em ? "no" : "mo"; b.classList.remove("on"); b.classList.add(c); if (c !== "mo") b.insertAdjacentHTML("afterbegin", dau(c)); });
          if (A.plain(y.es)) h.insertAdjacentHTML("beforeend", `<div class="ds-g">${viet(y.es)}</div>`);
        });
        C.vua && C.vua(); // lời giải từng ý làm các hàng cao thêm thì đo lại cỡ chữ
      }
    };
  };

  // Điền khuyết
  VE.dien = (C) => {
    const { M } = C;
    C.tl.innerHTML = `<div class="dien"><label class="o-go"><input class="ar-in" type="text" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" maxlength="200" enterkeyhint="send" placeholder="${C.o.xem ? "" : "Gõ câu trả lời của em"}" value="${u.esc(M.nhin().chu)}" aria-label="Câu trả lời"><i></i></label></div>`;
    const inp = u.$("input", C.tl);
    inp.oninput = () => M.go(inp.value) && C.doi();
    inp.onkeydown = (e) => { if (e.key === "Enter" && !e.isComposing) (e.preventDefault(), C.o.gui && C.o.gui()); };
    return {
      tro: () => inp.focus({ preventScroll: true }),
      cham: (x) => {
        const y = M.kq(x);
        inp.blur();
        if (y.kq) (inp.parentNode.classList.add(y.kq), (u.$("i", C.tl).innerHTML = dau(y.kq)));
        if (y.dapAn) u.$(".dien", C.tl).insertAdjacentHTML("beforeend", `<p class="dap-an"><span>Đáp án</span><b>${u.esc(y.dapAn)}</b></p>`);
      }
    };
  };

  // Tự luận
  VE.essay = (C) => {
    const { M } = C;
    if (C.o.xem) return void (C.tl.innerHTML = `<p class="bai-v">${M.nhin().chu ? u.esc(M.nhin().chu) : "Em chưa viết gì."}</p>`) || {}; // xem lại: chỉ là chữ
    C.tl.innerHTML = `<div class="viet"><textarea class="ar-essay" maxlength="5000" placeholder="${C.o.xem ? "" : "Viết câu trả lời của em…"}" aria-label="Bài viết">${u.esc(M.nhin().chu)}</textarea><p class="viet-n"></p></div>`;
    const t = u.$("textarea", C.tl);
    t.oninput = () => M.go(t.value) && (C.ve(), C.doi());
    return { ve: () => (u.$(".viet-n", C.tl).textContent = `${M.nhin().tu} từ`), tro: () => t.focus({ preventScroll: true }), cham: () => t.blur() };
  };

  // Đám mây từ
  VE.maytu = (C) => {
    const { M } = C, a = M.nhin().tu;
    if (C.o.xem) return void (C.tl.innerHTML = `<div class="tu-v">${a.filter(Boolean).map((x) => `<b>${u.esc(x)}</b>`).join("") || "Em chưa gửi từ nào."}</div>`) || {};
    C.tl.innerHTML = `<div class="tu3">${a.map((x, i) => (C.o.xem && !x ? "" : `<label class="o-go"><b>${i + 1}</b><input class="ar-tu1" data-tu="${i}" type="text" autocomplete="off" spellcheck="false" maxlength="30" enterkeyhint="${i < 2 ? "next" : "send"}" placeholder="${C.o.xem ? "" : i ? "Thêm một ý nữa" : "Ý đầu tiên em nghĩ tới"}" value="${u.esc(x)}" aria-label="Ý thứ ${i + 1}"></label>`)).join("")}</div>`;
    const l = u.$$("input", C.tl);
    l.forEach((e, i) => {
      e.oninput = () => M.go(Number(e.dataset.tu), e.value) && C.doi();
      e.onkeydown = (ev) => { if (ev.key !== "Enter" || ev.isComposing) return; ev.preventDefault(); l[i + 1] && !l[i + 1].value && e.value.trim() ? l[i + 1].focus() : C.o.gui && C.o.gui(); };
    });
    return { tro: () => l[0] && l[0].focus({ preventScroll: true }), cham: () => l.forEach((x) => x.blur()) };
  };

  // Sắp xếp: kéo thẻ lên xuống; hoặc chạm một thẻ rồi chạm chỗ muốn đặt. Đổi chỗ bằng thuộc tính order nên thẻ đang kéo không bị gỡ khỏi trang
  VE.sapxep = (C) => {
    const { q, M } = C, l0 = M.nhin().l, ngang = () => !HS.doc() && q.opts.length <= 5 && !C.o.xem; // màn ngang: các thẻ đứng một hàng như phiến đáp án
    C.tl.innerHTML = `<div class="sx" style="--cot:${l0.length}"><ol class="sx-s" aria-hidden="true">${l0.map((_, i) => `<li>${i + 1}</li>`).join("")}</ol><div class="sx-l">${q.opts.map((t, j) => `<button type="button" class="sx-t ${mau(l0.indexOf(j))}" data-it="${j}" data-im="1" style="--tre:${l0.indexOf(j)}"><span class="sx-c">${viet(t)}</span><i class="sx-k">${HS.ic("keo")}</i></button>`).join("")}</div></div>`;
    const hop = u.$(".sx-l", C.tl), sos = u.$$(".sx-s li", C.tl), the = u.$$(".sx-t", hop);
    let bay = l0.join(); // thứ tự đang bày trên màn
    const dat = (l) => { bay = l.join(); l.forEach((j, p) => (the[j].style.order = p)); the.forEach((e, j) => e.setAttribute("aria-label", `Vị trí ${l.indexOf(j) + 1}: ${A.plain(q.opts[j])}`)); };
    // Cột số thứ tự cao theo đúng từng thẻ
    const canSo = () => { const ng = ngang(); hop.parentNode.classList.toggle("ngang", ng); bay.split(",").forEach((j, p) => sos[p] && (sos[p].style.height = ng ? "" : the[j].offsetHeight + "px")); };
    const xep = (l, ms = 200, tru) => { if (l.join() !== bay) HS.truot(the.filter((e) => e !== tru), () => dat(l), ms); canSo(); };
    dat(l0);
    canSo();
    const ro = window.ResizeObserver ? new ResizeObserver(canSo) : null;
    ro && ro.observe(hop);
    the.forEach((e, j) => {
      e.onclick = () => C.khoaRoi || e.dataset.keo || lam(C, M.cham(j));
      e.onkeydown = (v) => { if (!C.khoaRoi && /^Arrow/.test(v.key)) (v.preventDefault(), v.stopPropagation(), lam(C, M.dua(j, M.viTri(j) + (/Up|Left/.test(v.key) ? -1 : 1)))); };
      e.addEventListener("pointerdown", (ev) => {
        // Danh sách dài phải cuộn thì chỉ kéo bằng tay nắm bên phải, còn lại để cuộn
        const m0 = HS.manEl(), ng = ngang(), tro = ng ? "clientX" : "clientY", dich = ng ? "translateX" : "translateY", cho = ng ? "offsetLeft" : "offsetTop";
        if (ev.button || C.khoaRoi || (!ng && ev.pointerType !== "mouse" && m0 && m0.scrollHeight > m0.clientHeight + 4 && !ev.target.closest(".sx-k"))) return;
        let y0 = ev[tro], dang = false, doi = false;
        theo(e, ev, (m) => {
          if (!dang && Math.abs(m[tro] - y0) < 6) return;
          if (!dang) ((dang = true), M.buong(), e.classList.add("keo"), HS.am("bam"));
          e.style.transform = `${dich}(${m[tro] - y0}px)`;
          const l = M.nhin().l, giua = (z) => (ng ? z.left + z.width / 2 : z.top + z.height / 2), g = giua(e.getBoundingClientRect()), p = l.indexOf(j), cua = (x) => giua(the[x].getBoundingClientRect());
          const o = l[p - 1] != null && g < cua(l[p - 1]) ? p - 1 : l[p + 1] != null && g > cua(l[p + 1]) ? p + 1 : p;
          if (o === p || M.dua(j, o) !== true) return;
          const a = e[cho];
          doi = true;
          xep(M.nhin().l, 170, e);
          y0 += e[cho] - a;
          e.style.transform = `${dich}(${m[tro] - y0}px)`;
        }, () => {
          if (!dang) return;
          thoiKeo(e);
          const t = e.style.transform;
          e.style.transform = "";
          HS.dong(e, [{ transform: t }, { transform: "none" }], 180);
          e.classList.remove("keo");
          HS.am("chon");
          if (doi) C.doi();
        });
      });
    });
    return {
      vua: canSo,
      ve: () => { const x = M.nhin(); xep(x.l); the.forEach((e, j) => e.classList.toggle("cam", x.cam === j)); },
      huy: () => ro && ro.disconnect(),
      cham: (x) => {
        M.buong();
        the.forEach((e) => e.classList.remove("cam"));
        const y = M.kq(x);
        if (!y.dung) return;
        y.the.forEach((t) => { the[t.j].classList.add(t.kq); u.$(".sx-k", the[t.j]).innerHTML = dau(t.kq); });
        // Đưa về đúng thứ tự, ghi lại chỗ em đã xếp ở thẻ sai
        const sua = () => { if (!hop.isConnected) return; xep(y.dung, 420); y.the.forEach((t) => { if (t.kq === "no" && t.em) (the[t.j].classList.replace("no", "sua"), (u.$(".sx-k", the[t.j]).innerHTML = `<small>em xếp ${t.em}</small>`)); }); };
        if (y.the.some((t) => t.kq === "no")) C.o.xem ? sua() : setTimeout(sua, 900);
      }
    };
  };

  // Ghép cặp: kéo sợi bột từ vế trái sang vế phải
  VE.ghep = (C) => {
    const { q, M } = C, mauO = (i) => `var(--d${(i % 6) + 1})`;
    let tam = null, dangKeo = -1, l = M.nhin().l; // l: các sợi đang vẽ; dangKeo: vế trái đang kéo sợi mới
    C.tl.innerHTML = `<div class="gh"><svg class="gh-d" aria-hidden="true"></svg><div class="gh-c trai">${q.opts.map((t, i) => `<button type="button" class="gh-t" data-gl="${i}" data-im="1" style="--o:${mauO(i)};--tre:${i}"><span>${viet(t)}</span><i></i></button>`).join("")}</div><div class="gh-c phai">${q.rs.map((t, j) => `<button type="button" class="gh-p" data-gr2="${j}" data-im="1" style="--tre:${j + 0.5}"><i></i><span>${viet(t)}</span></button>`).join("")}</div></div>`;
    const hop = u.$(".gh", C.tl), sv = u.$(".gh-d", C.tl), T = u.$$(".gh-t", C.tl), P = u.$$(".gh-p", C.tl), kq = [];
    const day = (x0, y0, x1, y1, c, mau) => { const g = Math.max(18, Math.abs(x1 - x0) * 0.5), d = `M${x0} ${y0}C${x0 + g} ${y0} ${x1 - g} ${y1} ${x1} ${y1}`; return `<g class="${c}" style="--o:${mau}"><path d="${d}"/><path class="x" d="${d}"/></g>`; };
    const veDay = () => {
      const r = hop.getBoundingClientRect(), diem = (e) => { const z = u.$("i", e).getBoundingClientRect(); return [z.left + z.width / 2 - r.left, z.top + z.height / 2 - r.top]; };
      sv.setAttribute("viewBox", `0 0 ${r.width} ${r.height}`);
      sv.innerHTML = l.map((j, i) => (j === "?" || !P[j] || i === dangKeo ? "" : day(...diem(T[i]), ...diem(P[j]), kq[i] || "", mauO(i)))).join("") + (tam ? day(...tam) : "");
    };
    const ve = () => {
      const x = M.nhin();
      if (!kq.length) l = x.l;
      veDay();
      T.forEach((e, i) => { e.classList.toggle("cam", !kq.length && x.camT === i); e.classList.toggle("co", l[i] !== "?"); });
      P.forEach((e, j) => { const i = l.indexOf(String(j)); e.classList.toggle("cam", !kq.length && x.camP === j); e.classList.toggle("co", i >= 0); e.style.setProperty("--o", i >= 0 ? mauO(i) : "rgb(255 255 255/.45)"); });
    };
    T.forEach((e, i) => {
      e.onclick = () => C.khoaRoi || e.dataset.keo || lam(C, M.chamT(i));
      e.addEventListener("pointerdown", (ev) => {
        if (ev.button || C.khoaRoi) return;
        const x0 = ev.clientX, y0 = ev.clientY;
        let dang = false, toi = null;
        theo(e, ev, (m) => {
          if (!dang && (Math.abs(m.clientX - x0) < 8 || Math.abs(m.clientX - x0) < Math.abs(m.clientY - y0))) return; // vuốt dọc là để cuộn trang
          dang = true;
          dangKeo = i;
          M.buong();
          const r = hop.getBoundingClientRect(), z = u.$("i", e).getBoundingClientRect(), d = document.elementFromPoint(m.clientX, m.clientY), t = d && d.closest(".gh-p");
          tam = [z.left + z.width / 2 - r.left, z.top + z.height / 2 - r.top, m.clientX - r.left, m.clientY - r.top, "tam", mauO(i)];
          if (t !== toi) (toi && toi.classList.remove("vao-dich"), (toi = t) && toi.classList.add("vao-dich"));
          ve();
        }, (v) => {
          if (!dang) return;
          thoiKeo(e);
          tam = null;
          dangKeo = -1;
          toi && toi.classList.remove("vao-dich");
          // Thả vào vế phải là nối; thả ra ngoài là gỡ sợi cũ; bị ngắt giữa chừng thì giữ nguyên
          lam(C, v.type !== "pointerup" || C.khoaRoi ? false : toi ? M.noi(i, Number(toi.dataset.gr2)) : M.thao(i)) || ve();
        });
      });
    });
    P.forEach((e, j) => (e.onclick = () => C.khoaRoi || lam(C, M.chamP(j))));
    const ro = window.ResizeObserver ? new ResizeObserver(veDay) : null;
    ro && ro.observe(hop);
    [0, 200, 420].forEach((t) => setTimeout(() => hop.isConnected && veDay(), t));
    return {
      ve,
      huy: () => ro && ro.disconnect(),
      cham: (x) => {
        M.buong();
        const y = M.kq(x), ph = P[0].parentNode;
        if (!y.dung) return ve();
        y.cap.forEach((c) => { kq[c.i] = c.kq; T[c.i].classList.add(c.kq); if (c.em !== "?") P[c.em].classList.add(c.kq); });
        ve();
        // Vế phải trượt về đứng ngang vế trái đúng của nó: nhìn một lần là thấy cặp nào nối sai
        const sua = () => {
          if (!hop.isConnected) return;
          HS.truot(P, () => y.dung.concat(P.map((_, j) => String(j)).filter((j) => !y.dung.includes(j))).forEach((j) => P[j] && ph.append(P[j])), 420);
          P.forEach((p) => p.classList.remove("no"));
          l = y.dung.slice();
          T.forEach((e, i) => { P[l[i]] && P[l[i]].classList.add("ok"); if (kq[i] === "no") ((kq[i] = "sua"), e.classList.replace("no", "sua")); });
          let m = 0;
          const f = () => { ve(); if (m++ < 30 && hop.isConnected && !HS.yen()) requestAnimationFrame(f); };
          f();
        };
        C.o.xem ? setTimeout(sua, 0) : setTimeout(sua, 900);
      }
    };
  };

  // Phân loại thẻ vào nhóm
  VE.phanloai = (C) => {
    const { q, M } = C;
    C.tl.innerHTML = `<div class="pl n${q.rs.length}"><div class="pl-k" data-nh="?"></div><div class="pl-g">${q.rs.map((g, j) => `<div class="pl-n" data-nh="${j}" role="button" tabindex="0" aria-label="Nhóm ${u.esc(A.plain(g))}" style="--o:var(--d${(j % 6) + 1});--tre:${j}"><h4>${viet(g)}</h4><div></div></div>`).join("")}</div></div>`;
    const kho = u.$(".pl-k", C.tl), nh = u.$$(".pl-n", C.tl), the = q.opts.map((t, i) => u.html(`<button type="button" class="the-k" data-pl="${i}" data-im="1" style="--tre:${i}"><span>${viet(t)}</span></button>`));
    const cho = (x) => (x === "?" || !nh[x] ? kho : nh[x].lastElementChild), dat = (l) => the.forEach((b, i) => cho(l[i]) !== b.parentNode && cho(l[i]).append(b));
    dat(M.nhin().l);
    const ve = (l0) => { const x = M.nhin(), l = l0 || x.l; if (the.some((b, i) => cho(l[i]) !== b.parentNode)) HS.truot(the, () => dat(l), 220); kho.classList.toggle("het", !l.includes("?")); the.forEach((b, i) => b.classList.toggle("cam", x.cam === i)); C.tl.classList.toggle("dang-cam", x.cam != null); };
    the.forEach((b, i) => {
      b.onclick = (e) => { e.stopPropagation(); C.khoaRoi || b.dataset.keo || lam(C, M.chamThe(i)); };
      keo(b, { dich: "[data-nh]", coThe: () => !C.khoaRoi, tha: (t) => lam(C, M.tha(i, t.dataset.nh)) });
    });
    nh.forEach((x, j) => { x.onclick = () => C.khoaRoi || lam(C, M.chamNhom(j)); x.onkeydown = (e) => e.target === x && /^(Enter| )$/.test(e.key) && (e.preventDefault(), e.stopPropagation(), x.click()); });
    kho.onclick = () => C.khoaRoi || lam(C, M.chamKho());
    return {
      ve: () => ve(),
      cham: (x) => {
        M.buong();
        ve();
        const y = M.kq(x);
        if (!y.dung) return;
        y.the.forEach((t) => the[t.i].classList.add(t.kq));
        const sua = () => { if (!kho.isConnected) return; ve(y.dung); y.the.forEach((t) => { if (t.kq === "no" && M.v) (the[t.i].classList.replace("no", "sua"), the[t.i].insertAdjacentHTML("beforeend", `<small>${t.em === "?" ? "em chưa xếp" : `em xếp vào ${viet(q.rs[t.em])}`}</small>`)); }); };
        if (y.the.some((t) => t.kq === "no")) C.o.xem ? sua() : setTimeout(sua, 900);
      }
    };
  };

  // Kéo từ vào chỗ trống ngay trong câu
  VE.chotrong = (C) => {
    const { q, M } = C;
    C.tl.innerHTML = `<div class="tu-k">${q.opts.map((t, j) => `<button type="button" class="the-k" data-ct="${j}" data-im="1" style="--tre:${j}"><span>${viet(t)}</span></button>`).join("")}</div>`;
    const the = u.$$("[data-ct]", C.tl), lo = u.$$(".lo", C.de);
    let cu = M.nhin().l.join();
    lo.forEach((e, k) => { e.setAttribute("role", "button"); e.onclick = () => C.khoaRoi || lam(C, M.chamO(k)); e.onkeydown = (v) => /^(Enter| )$/.test(v.key) && (v.preventDefault(), v.stopPropagation(), e.click()); });
    the.forEach((b, j) => {
      b.onclick = () => C.khoaRoi || b.dataset.keo || lam(C, M.chamThe(j));
      keo(b, { dich: ".lo", coThe: () => !C.khoaRoi && !b.disabled, tha: (t) => lam(C, M.dien(j, Number(t.dataset.lo))) });
    });
    return {
      ve: () => {
        const x = M.nhin(), truoc = cu.split(",");
        lo.forEach((e, k) => { const j = x.l[k]; e.className = `lo ${j !== "?" ? "co" : ""} ${!C.khoaRoi && k === x.ke ? "cam" : ""}`; e.innerHTML = j === "?" ? `<i>${k + 1}</i>` : `<b>${viet(q.opts[j])}</b>`; e.tabIndex = C.khoaRoi ? -1 : 0; if (j !== "?" && truoc[k] !== j) HS.dong(e, [{ transform: "scale(.86)" }, { transform: "scale(1.06)" }, { transform: "none" }], 220); });
        the.forEach((b, j) => { b.classList.toggle("dung-roi", x.het[j]); b.disabled = x.het[j] || C.khoaRoi; });
        if (x.l.join() !== cu) ((cu = x.l.join()), C.vua && C.vua()); // chữ trong câu dài ra thì đo lại khung
      },
      cham: (x) => {
        C.ve();
        const y = M.kq(x);
        if (!y.dung) return;
        y.o.forEach((o) => { lo[o.i].classList.add(o.kq); if (o.kq === "no") lo[o.i].innerHTML = `${o.em !== "?" ? `<s>${viet(q.opts[o.em])}</s>` : ""}<b>${viet(q.opts[o.dung])}</b>`; });
        C.vua && C.vua();
      }
    };
  };

  /* ---------- Khung câu hỏi ---------- viên số câu gắn ở mép trên; ảnh nằm cạnh chữ (điện thoại: nằm trên chữ).
     Câu có tư liệu, hay đề dài như một đoạn văn: khung trải hết bề ngang, câu dẫn đứng riêng một dòng luôn nhìn thấy, tư liệu nằm trong ô .de-k, dài thì kéo lên xuống ngay trong ô */
  const deBai = (q, o) => {
    const mat = A.plain(q.mat) ? viet(q.mat) : "", anh = anhOk(q.img), md = A.media(q), dan = o.phu != null ? o.phu : DAN[q.type] || "";
    const cauHoi = viet(q.q).replace(/\[\[(\d+)\]\]/g, (_, n) => `<span class="lo" data-lo="${n - 1}"><i>${n}</i></span>`), rong = o.xem !== "gon" && (mat || A.plain(q.q).length > A.DAI_DE);
    const so = o.so ? `<p class="de-so" data-nhom="de"><span>${o.so}</span><span class="de-gio" hidden>${HS.ic("gio")}<b></b></span></p>` : "", doc = o.xem ? "" : `<button type="button" class="d-n de-doc" data-doc hidden aria-label="Đọc câu hỏi">${HS.ic("loa")}</button>`;
    const hinh = `${anh ? `<button type="button" class="de-a" data-phong aria-label="Phóng to ảnh"><img src="${u.esc(anh)}" alt="Ảnh trong câu hỏi" draggable="false"><span>${HS.ic("phong")}</span></button>` : ""}${md ? `<div class="de-v">${md}</div>` : ""}`, hoi = cauHoi ? `<div class="de-q ar-q">${cauHoi}</div>` : "", loi = dan ? `<p class="de-l">${dan}</p>` : "";
    if (rong) {
      const dau = (mat && hoi) || loi ? `<div class="de-h">${mat ? hoi : ""}${loi}</div>` : "", o1 = `<div class="de-k"><div class="de-m ${mat ? "" : "de-q ar-q"}">${A.doanVan(mat || cauHoi)}</div><button type="button" class="de-x" data-keo data-im="1" tabindex="-1" aria-hidden="true">Kéo xuống đọc tiếp${HS.ic("xuong")}</button></div>`;
      return `${so}<div class="de-n">${hinh}<div class="de-c ${hinh ? "co-anh" : ""}">${!mat || A.danTren(q) ? dau + o1 : o1 + dau}</div></div>${doc}`;
    }
    return `${so}<div class="de-n ${hinh ? "co-anh" : ""} ${mat ? "co-mat" : ""}">${hinh}${mat ? `<div class="de-m">${mat}</div>` : ""}${hoi}</div>${loi}${doc}`;
  };

  /* ---------- Đọc câu hỏi thành tiếng ---------- */
  const giong = (l) => (window.speechSynthesis ? speechSynthesis.getVoices() : []).find((x) => x.lang.replace("_", "-").toLowerCase().startsWith(l));
  if (window.speechSynthesis) speechSynthesis.getVoices();
  let docNay = null; // { b, doc } của câu đang mở
  function docTo(b, q, ord) {
    if (!window.speechSynthesis) return;
    const txt = [A.plain(q.mat), A.plain(q.q), ...(ord || q.opts.map((_, i) => i)).map((j, i) => `${A.choice(q.type) ? i + 1 + ": " : ""}${A.plain(q.opts[j])}`)].filter(Boolean).join(". ");
    // Câu tiếng Anh thì đọc bằng giọng Anh
    const en = !/[ăâđêôơưàáảãạằắẳẵặầấẩẫậèéẻẽẹềếểễệìíỉĩịòóỏõọồốổỗộờớởỡợùúủũụừứửữựỳýỷỹỵ]/i.test(txt) && /\b(the|is|are|was|were|what|which|who|to|of|and|he|she|they|have|has)\b/i.test(txt), v = () => giong(en ? "en" : "vi");
    const doc = () => {
      if (speechSynthesis.speaking) return speechSynthesis.cancel(), b.classList.remove("on");
      const s = new SpeechSynthesisUtterance(txt), g = v(), diu = (x) => L360.AN && L360.AN.diu && L360.AN.diu(x);
      if (!g) return;
      s.voice = g; s.lang = g.lang; s.rate = 0.95;
      s.onend = s.onerror = () => (b.classList.remove("on"), diu(false));
      b.classList.add("on");
      diu(true);
      speechSynthesis.speak(s);
    };
    const hien = () => (b.hidden = !(HS.caiDat.lay("doc") && v()));
    hien();
    speechSynthesis.addEventListener && speechSynthesis.addEventListener("voiceschanged", hien, { once: true });
    b.onclick = doc;
    docNay = { b, hien, doc };
    if (!b.hidden) setTimeout(() => b.isConnected && !b.hidden && doc(), 450);
  }
  // Bật tắt "Tự đọc to câu hỏi" khi đang mở một câu
  Cau.docLai = (on) => { if (!docNay || !docNay.b.isConnected) return; docNay.hien(); on ? docNay.b.hidden || docNay.doc() : speechSynthesis.cancel(); };

  /* ---------- Cỡ chữ và chỗ ngồi ----------
     Cỡ chữ đi theo độ dài nên các câu dài gần nhau luôn cùng cỡ; chỉ thu thêm khi thật sự tràn khung.
     Ngang: phiến cao --ph (chừng 41% màn), bốn phiến một hàng; chữ dài thu cỡ, quá dài thì xếp 2×2 (lớp "hai"); đề dài thì phiến nhường bớt chiều cao.
     Câu đúng sai và câu có tư liệu: phần trả lời nằm sát đáy vừa đủ chữ, khung câu hỏi lấy hết phần còn lại. Nhỏ hết mức mà tư liệu vẫn chưa vừa thì giữ cỡ chữ dễ đọc, tư liệu kéo lên xuống trong ô của nó.
     Dọc: khung câu hỏi ở trên, bốn hàng phiến ở dưới; chật thì bớt ảnh, tư liệu trước. */
  const CQ = [46, 38, 32, 28, 25, 22, 20, 18], DQ = [32, 28, 24, 22, 20, 19, 18, 17], DAI = [26, 54, 100, 165, 250, 360, 500];
  const CP = [58, 42, 33, 28, 25, 22, 20, 18], DP = [32, 27, 24, 22, 20, 19, 18, 17], DAIT = [6, 15, 34, 60, 95, 140, 200];
  const CM = [29, 27, 25, 23, 21, 20, 19, 18], DAIM = [150, 320, 620, 1000]; // cỡ chữ tư liệu
  const muc = (n, a) => (a.findIndex((x) => n <= x) + 1 || a.length + 1) - 1;
  const le = (e) => { const c = getComputedStyle(e); return parseFloat(c.paddingTop) + parseFloat(c.paddingBottom); };
  // tu: mức nhỏ nhất đã dùng [đề, trả lời, tư liệu], để chữ không bật to lên lúc xem phản hồi
  function vuaKhung(goc, de, tl, q, tu) {
    const doc = HS.doc(), to = document.documentElement.classList.contains("chu-to") ? 1.15 : 1, hop = u.$(".pas", tl), pas = u.$$(".pa:not([hidden])", tl), dai1 = (h) => A.plain(h).length + (/<mfrac|<msqrt|<img/.test(h) ? 8 : 0);
    const km = u.$(".de-k>.de-m", de), n = km ? (A.plain(q.mat) ? Math.max(dai1(q.q), q.type === "tf" ? 166 : 60) : 166) : dai1(q.q) + (q.img ? 24 : 0), t = hop ? Math.max(0, ...q.opts.map(dai1)) : q.type === "tf" ? Math.max(...q.opts.map(dai1)) * 0.75 : 50, h = 7;
    const dat = (k, v) => goc.style.setProperty(k, v + "px"), chu = (k, v) => dat(k, Math.max(16, Math.round(v * to))), hde = de.parentNode, nd = u.$(".de-n", de), W = tl.clientWidth || goc.clientWidth;
    let i = Math.min(h, Math.max(tu[0], muc(n, DAI))), j = Math.min(h, Math.max(tu[1], muc(t, DAIT))), m = km ? Math.max(tu[2] || 0, muc(A.plain(q.mat || q.q).length + (q.img ? 160 : 0), DAIM)) : 0;
    goc.classList.add("dang-do"); // chuyển động lúc vào màn không được tính là tràn khung
    goc.classList.remove("chat", "day", "gon-y", "doi");
    ["--tl", "--tlm", "--hd", "--cm", "--kt"].forEach((k) => goc.style.removeProperty(k));
    nd.classList.remove("cuon");
    if (!km) u.$(".de-q", nd) && (u.$(".de-q", nd).style.width = "");
    if (hop) hop.classList.remove("be");
    // Ngang, câu có tư liệu: chiều cao khung câu hỏi khi chưa phải kéo; i0, m0: cỡ chữ để đọc khi đành phải kéo
    const canDe = () => de.offsetHeight + (km ? km.scrollHeight - km.clientHeight : 0) + le(hde), mNho = W >= 1100 ? 5 : 7, m0 = Math.max(tu[2] || 0, W >= 1100 && innerHeight >= 700 ? 4 : 5), i0 = Math.max(i, 4);
    const gon = () => !goc.classList.contains("gon-y") && (goc.classList.add("gon-y"), true);
    // Viên số câu gắn giữa mép trên: câu dẫn ngắn đứng bên trái nó thì khỏi chừa chỗ
    const chuaSo = () => {
      const v = u.$(".de-so", de), d = u.$(".de-h", de);
      if (!km || !v) return;
      const r = v.getBoundingClientRect(), rg = document.createRange(), dung = (e) => { rg.selectNodeContents(e); return [...rg.getClientRects()].some((x) => x.width > 1 && x.right > r.left - 16 && x.left < r.right + 16); };
      de.classList.toggle("chua", !d || d !== d.parentNode.firstElementChild || [...d.children].some(dung));
    };
    if (doc) {
      const B = W >= 660 ? 1.3 : 1; // máy tính bảng dựng dọc: rộng gần gấp đôi điện thoại nên chữ cũng to theo
      if (hop) (hop.style.removeProperty("--cot"), hop.style.setProperty("--n", pas.length));
      const cu = u.$(".h-cuon", goc) || goc, tran = () => cu.scrollHeight > cu.clientHeight + 2 || pas.some((b) => b.scrollWidth > b.clientWidth + 1 || b.scrollHeight > b.clientHeight + 1);
      chu("--cq", DQ[i] * B); chu("--ct", DP[j] * B);
      if (tran()) goc.classList.add("chat");
      while (tran() && (i < h || j < h)) { i < h && (i <= j + 2 || j >= h) ? i++ : j++; chu("--cq", DQ[i] * B); chu("--ct", DP[j] * B); }
      // Còn hụt một chút thì ô tư liệu thấp bớt, để thấy đủ các phương án khỏi phải kéo cả trang
      if (km && hop) for (let v = 32; v >= 22 && tran(); v -= 2) goc.style.setProperty("--kt", v + "vh");
    } else if (km && innerHeight < 480 && !goc.classList.contains("man-thi")) {
      // Điện thoại ngang: thấp quá, không xếp trên dưới được. Tư liệu nửa trái, phần trả lời nửa phải, mỗi bên kéo riêng
      goc.classList.add("doi", "gon-y");
      chuaSo();
      chu("--cq", CQ[(i = Math.max(i, 5))]); chu("--cm", CM[(m = Math.max(m, 6))]); chu("--ct", CP[(j = Math.max(j, hop ? 3 : 6))]);
      if (hop) {
        const cot = pas.length === 3 || t > 90 ? 1 : 2, hang = Math.ceil(pas.length / cot), lp = le(pas[0]), can = () => (Math.max(...pas.map((b) => b.firstElementChild.offsetHeight)) + lp) * hang + 12 * (hang - 1), co = tl.clientHeight - le(tl);
        hop.style.setProperty("--cot", cot); dat("--ph", co);
        while ((can() > co || pas.some((b) => b.scrollWidth > b.clientWidth + 1)) && j < h) chu("--ct", CP[++j]);
        dat("--ph", Math.max(co, can()));
      } else if (tl.scrollHeight > tl.clientHeight + 2) chu("--ct", CP[(j = h)]);
      tl.classList.toggle("keo", tl.scrollHeight > tl.clientHeight + 2);
    } else if (hop) {
      // chữ phải nằm gọn trong lòng phiến, chừa lề trên cho nhãn "Em chọn"
      const lp = pas[0] ? le(pas[0]) : 0, N = pas.length, tran = () => pas.some((b) => b.firstElementChild.offsetHeight > b.clientHeight - lp + 1 || b.scrollWidth > b.clientWidth + 1), san = innerHeight < 520 ? 96 : km && innerHeight < 700 ? 124 : 150, cao = Math.min(400, Math.max(san + 20, Math.round(innerHeight * 0.41)));
      let ph = cao, cot = N <= 4 ? N : W >= 1240 || N === 5 && W >= 1000 ? N : 3;
      const thu = () => { hop.style.setProperty("--cot", cot); dat("--ph", ph); chu("--ct", CP[j]); while (tran() && j < h) chu("--ct", CP[++j]); return !tran() && CP[j] >= 20; };
      const j0 = j;
      // Bốn phiến một hàng mà chữ phải nhỏ dưới 20 px thì xếp hai hàng, cho phiến cao thêm
      if (!thu() && cot > 2) { cot = N > 4 ? 3 : 2; ph = Math.round(Math.min(goc.clientHeight * 0.56, cao * 1.35)); j = Math.max(j0, 2); thu(); }
      chu("--cq", CQ[i]);
      if (km) {
        // Phiến thấp dần tới mức vừa chữ, rồi tới chữ tư liệu, chữ câu hỏi, chữ trong phiến
        const H = hde.offsetHeight + tl.offsetHeight - le(tl), hang = Math.ceil(N / cot), coHinh = !!u.$("img", hop), thap = () => (coHinh ? Math.min(ph, 240) : Math.max(san, (Math.max(...pas.map((b) => b.firstElementChild.offsetHeight)) + lp) * hang + 12 * (hang - 1)));
        const vua = () => { const du = H - canDe(), t = thap(); return du >= t && (dat("--ph", (ph = Math.floor(Math.min(ph, du)))), true); };
        chu("--cm", CM[m]);
        chuaSo();
        // Màn lớn còn rộng thì chữ tư liệu to thêm
        while (m > (tu[2] || 0) && (chu("--cm", CM[m - 1]), H - canDe() >= cao)) m--;
        chu("--cm", CM[m]);
        while (!vua()) {
          if (m >= 2 && gon()) continue;
          if (m < mNho) chu("--cm", CM[++m]);
          else if (i < 5) chu("--cq", CQ[++i]);
          else if (j < 6 && thap() > san) chu("--ct", CP[++j]);
          else { chu("--cm", CM[(m = m0)]); chu("--cq", CQ[(i = i0)]); dat("--ph", (ph = Math.ceil(thap()))); break; }
        }
      } else {
        const vua = () => de.offsetHeight <= hde.clientHeight - 40;
        while (!vua()) {
          const ph2 = ph - 20;
          if (ph2 >= san) { dat("--ph", ph2); if (!tran() || (san < 150 && j < h && (chu("--ct", CP[++j]), !tran()))) { ph = ph2; continue; } dat("--ph", ph); }
          if (i < h) { chu("--cq", CQ[++i]); continue; }
          nd.classList.add("cuon");
          break;
        }
      }
    } else if (km || q.type === "tf") {
      const y = u.$(".ds", tl), lg = u.$(".tl>.lg", goc), than = tl.firstElementChild, fb = goc.classList.contains("fb");
      j = Math.max(2, j);
      goc.classList.add("day");
      dat("--hd", 0); dat("--tl", 0);
      chu("--cq", CQ[i]); chu("--ct", CP[j]); if (km) chu("--cm", CM[m]);
      const H = hde.offsetHeight + tl.offsetHeight, lt = le(tl);
      goc.style.setProperty("--tl", "auto");
      const canTl = () => (than ? than.offsetHeight : 0) + lt, du = () => H - canDe() - canTl(), jr = j, ir = i;
      const ha = { m: (x) => km && m < Math.min(x, mNho) && (chu("--cm", CM[++m]), true), j: (x) => j < x && (chu("--ct", CP[++j]), true), i: (x) => i < x && (chu("--cq", CQ[++i]), true), gon };
      chuaSo();
      for (const [k, x] of [["m", 2], ["j", 4], ["gon"], ["m", 3], ["j", 5], ["i", 4], ["m", 5], ["j", 6], ["i", 6], ["m", 7], ["j", 7]]) while (du() < 0 && ha[k](x));
      // Khung câu hỏi được giữ ít nhất chừng này; phần trả lời cao tới đâu cũng chừa lại, quá nữa thì kéo trong phần trả lời
      const giu = () => Math.min(canDe(), Math.max(H * (fb ? 0.3 : 0.4), 190));
      if (du() < 0) {
        // Nhỏ hết mức vẫn chưa vừa: trả tư liệu về cỡ chữ dễ đọc, kéo lên xuống trong ô
        if (km) { chu("--cm", CM[(m = m0)]); chu("--cq", CQ[(i = Math.max(ir, 4))]); chu("--ct", CP[(j = Math.max(jr, 6))]); if (canTl() > H * 0.44) chu("--ct", CP[(j = h)]); }
      } else if (y && !lg) {
        // Còn rộng: các ô đúng sai cao đều lên, cùng tầm với phiến đáp án; màn lớn thì chữ trong ô và chữ tư liệu cũng to thêm
        const hang = Math.ceil(y.children.length / getComputedStyle(y).gridTemplateColumns.split(" ").length), ho = 12 * (hang - 1), mong = Math.floor((innerHeight * 0.41 - ho) / hang), cao = () => Math.max(...[...y.children].map((e) => e.offsetHeight));
        while (j > Math.max(3, tu[1]) && (chu("--ct", CP[j - 1]), cao() <= mong * 0.84 && H - canDe() - lt >= mong * hang + ho)) j--;
        chu("--ct", CP[j]);
        if (km) { while (m > (tu[2] || 0) && (chu("--cm", CM[m - 1]), H - canDe() - lt >= mong * hang + ho)) m--; chu("--cm", CM[m]); }
        let hd = Math.min(mong, Math.floor((H - canDe() - lt - ho) / hang));
        for (dat("--hd", hd); du() < 0 && hd > 0; dat("--hd", hd)) hd -= 8;
      }
      dat("--tlm", Math.floor(H - giu()));
      // Lời giải đứng cạnh: cho cao thêm vừa lời giải
      if (lg) dat("--tl", Math.min(Math.floor(H - giu()), Math.max(canTl(), lg.scrollHeight + lt)));
      tl.classList.toggle("keo", !lg && tl.scrollHeight > tl.clientHeight + 2);
    } else {
      chu("--cq", CQ[i]); chu("--ct", CP[Math.max(2, j)]);
      j = Math.max(2, j);
      const tran = () => tl.scrollHeight > tl.clientHeight + 3;
      while (tran() && j < h) chu("--ct", CP[++j]);
      while (tran() && i < h) chu("--cq", CQ[++i]);
    }
    // Đề xuống dòng thì khung ôm sát dòng dài nhất, không để thừa hai bên
    if (!doc && !km && !q.img && !u.$(".lo,math,img", nd) && u.$(".de-q", nd)) {
      const e = u.$(".de-q", nd), rg = document.createRange();
      rg.selectNodeContents(e);
      const l = [...rg.getClientRects()].filter((x) => x.width > 1);
      if (l.length && e.offsetHeight > l[0].height * 1.6) e.style.width = `${Math.ceil(Math.max(...l.map((x) => x.right)) - Math.min(...l.map((x) => x.left))) + 6}px`;
    }
    // Từ dài hơn cả phiến ở cỡ nhỏ nhất: đành cho ngắt giữa từ
    if (hop) hop.classList.toggle("be", pas.some((b) => b.scrollWidth > b.clientWidth + 1));
    goc.classList.remove("dang-do");
    return [i, j, m];
  }

  Cau.dung = (goc, q, o = {}) => {
    const de = u.$(".de", goc), tl = u.$(".tl", goc);
    goc.dataset.loai = q.type;
    if (!o.xem) goc.classList.toggle("tu-do", !/^(mcq|multi|khaosat)$/.test(q.type)); // dạng không có phiến: vùng trả lời lấy hết chỗ còn lại
    de.innerHTML = deBai(q, o);
    const km = u.$(".de-k>.de-m", de), keoTl = km && A.oKeo(km, { lop: "keo-tay", yen: HS.yen });
    [[de, "rong"], [goc, "co-rong"]].forEach(([e, c]) => e.classList.toggle(c, !!km));
    const M = Loai.tao(q, { v: o.v, ord: o.ord }), C = { q, M, de, tl, o, khoaRoi: !!o.xem, doi: () => o.doi && o.doi(M.v, M.ngay), ve: () => X.ve && X.ve() };
    const X = (VE[q.type] || VE.mcq)(C);
    const khoa = (on) => { C.khoaRoi = on; tl.classList.toggle("khoa", on); u.$$("button,input,textarea", tl).forEach((e) => (e.disabled = on)); C.ve(); };
    khoa(!!o.xem);
    let hen = 0;
    let co = [0, 0, 0], giuCo = false;
    const gon = o.xem === "gon", vua = (moi) => { if (!goc.isConnected || gon) return; X.vua && X.vua(); co = vuaKhung(goc, de, tl, q, giuCo && !moi ? co : [0, 0, 0]); keoTl && keoTl.xem(); };
    C.vua = (moi) => (cancelAnimationFrame(hen), (hen = requestAnimationFrame(() => vua(moi))));
    vua();
    const ro = () => C.vua(true);
    if (!gon) {
      window.addEventListener("resize", ro);
      document.fonts && document.fonts.ready.then(ro);
      u.$$("img", goc).forEach((im) => im.complete || im.addEventListener("load", ro, { once: true }));
    }
    // Phím lên xuống: kéo tư liệu; không có tư liệu dài thì kéo phần trả lời. Màn câu hỏi đã dùng phím ấy để sang câu thì thôi (defaultPrevented)
    const phim = (ev) => {
      const k = /^(Arrow|Page)(Up|Down)$/.exec(ev.key);
      if (!k || ev.defaultPrevented || ev.ctrlKey || ev.metaKey || ev.altKey || !goc.isConnected || /^(INPUT|TEXTAREA|SELECT)$/.test(ev.target.tagName) || u.$(".hop-n,.anh-n,.menu-n,.che-gs,.che-nghi")) return;
      const e = [km, tl, u.$(".h-cuon", goc)].find((x) => x && x.scrollHeight > x.clientHeight + 4 && /auto|scroll/.test(getComputedStyle(x).overflowY)), d = k[2] === "Up" ? -1 : 1;
      if (!e) return;
      ev.preventDefault();
      e.scrollBy({ top: d * (k[1] === "Page" ? e.clientHeight * 0.85 : ev.repeat ? 46 : 84), behavior: ev.repeat || HS.yen() ? "auto" : "smooth" });
    };
    if (!o.xem) document.addEventListener("keydown", phim);
    const b2 = u.$("[data-doc]", de), b3 = u.$("[data-phong]", de);
    if (b2 && !HS.nghiem) docTo(b2, q, o.ord);
    if (b3) b3.onclick = () => HS.xemAnh(anhOk(q.img));
    return {
      M, v: () => M.v, tam: () => M.tam(), du: () => M.du(), khoa, vua,
      so: (n) => !C.khoaRoi && lam(C, M.so && M.so(n)), tro: () => X.tro && X.tro(), moc: () => (X.moc ? X.moc() : tl),
      bo: (l) => M.bo && (M.bo(l), C.ve()), lai: (j) => M.lai && (M.lai(j), C.ve()),
      // x: { k đáp án, es, r tỉ lệ đúng, lo được lộ đáp án chưa }
      cham: (x) => ((giuCo = true), khoa(true), X.cham && X.cham({ k: x.lo ? x.k : null, es: x.es, r: x.r })),
      huy: () => (window.removeEventListener("resize", ro), document.removeEventListener("keydown", phim), X.huy && X.huy())
    };
  };
  document.documentElement.classList.toggle("chu-to", HS.nho("l360:ar-chu") === "1");

  // Khối lời giải dùng chung cho phản hồi và xem lại
  Cau.loiGiai = (e, ten = "Lời giải") => (A.plain(e) || /<img /.test(e || "") ? `<div class="lg"><h4>${ten}</h4><div>${viet(e)}</div></div>` : "");
})();
