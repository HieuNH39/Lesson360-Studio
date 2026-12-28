/* 360° Arena – máy học sinh: phần VẼ của mọi dạng câu. Phần tính (giá trị gửi đi, đủ hay chưa, đúng sai từng phần) nằm ở js/hs/loai.js.
   HS.Cau.dung(goc, q, o) → { v(), tam(), du(), khoa(on), cham({k, es, r, lo}), bo(ds), lai(j), so(n), vua(), huy() }
     goc: phần tử có sẵn .de (phiến đề) và .tl (phần trả lời)
     o: { ord: thứ tự phương án, v: giá trị đang có, xem: chỉ xem, so: nhãn trên phiến đề, phu: lời dặn, gui(): bấm Enter, doi(v, ngay): gọi khi đổi; ngay = true là dạng chạm một lần gửi luôn }
     cham: k đáp án, es lời giải từng ý, r tỉ lệ đúng, lo = true mới được lộ đáp án */
(function () {
  const L360 = window.L360, u = L360.u, A = L360.Arena, HS = L360.HS, Loai = HS.Loai;
  const Cau = (HS.Cau = {});
  const CHU = "ABCDEFGH";
  const viet = (h) => A.clean(h).replace(/<math>/g, '<math displaystyle="true">'); // phân số hiện cỡ lớn, không thu nhỏ như trong dòng chữ
  const anhOk = (x) => (/^(https:\/\/|data:image\/(png|jpe?g|gif|webp|bmp);base64,)/i.test(String(x || "")) ? String(x) : "");
  // Lời dặn theo dạng câu; câu một đáp án thì khỏi dặn
  const DAN = {
    multi: "Chọn mọi phương án đúng", tf: "Chọn Đúng hoặc Sai cho từng ý", dien: "Gõ câu trả lời", ghep: "Kéo sợi nối hai vế, hoặc chạm từng vế", sapxep: "Kéo thẻ để xếp lại thứ tự", phanloai: "Kéo thẻ vào nhóm, hoặc chạm thẻ rồi chạm nhóm",
    chotrong: "Kéo từ vào chỗ trống, hoặc chạm để điền lần lượt", essay: "Viết câu trả lời của em", khaosat: "Hỏi ý kiến, câu này chưa tính đúng sai", maytu: "Gõ tối đa ba từ hoặc cụm từ ngắn"
  };
  Cau.DAN = DAN;
  Cau.ngay = Loai.ngay;
  Cau.du = Loai.du;
  const dau = (k) => HS.ic(k === "ok" ? "dung" : "sai");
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
    C.tl.innerHTML = `<div class="pas n${ds.length} ${M.nhieu ? "nhieu" : ""}" role="group" aria-label="Các phương án">${ds.map((x) => `<button type="button" class="pa ar-opt" data-o="${x.j}" data-im="1" style="--o:var(--o${(x.p % 4) + 1});--tre:${x.p}"><span class="pa-m"><b class="pa-c">${x.chu}</b><span class="pa-t">${viet(q.opts[x.j])}</span><i class="pa-k">${M.nhieu ? HS.ic("dung") : ""}</i></span></button>`).join("")}</div>`;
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
        if (x.lai) u.$(".pa-k", b).innerHTML = dau("no");
      }),
      cham: (x) => M.kq(x).o.forEach((y, p) => {
        const b = bs[p];
        b.classList.remove("chon");
        b.classList.add(y.kq || "mo");
        if (y.sot) b.classList.add("sot");
        u.$(".pa-k", b).innerHTML = /ok|no/.test(y.kq) ? dau(y.kq) : y.kq ? HS.ic("dung") : "";
      }),
      moc: () => u.$(".pa.ok", C.tl) || u.$(".pa.on", C.tl) || C.tl
    };
  };
  VE.multi = VE.khaosat = VE.mcq;

  // Đúng / Sai từng ý
  VE.tf = (C) => {
    const { q, M } = C;
    C.tl.innerHTML = `<div class="ds">${M.nhin().y.map((y) => `<div class="ds-h ar-tf-r" style="--tre:${y.i}"><p><i class="y">${y.chu})</i> ${viet(q.opts[y.i])}</p><div class="ds-n" role="group" aria-label="Ý ${y.chu}"><button type="button" class="tf-1" data-tf="${y.i}" data-x="1" data-im="1">Đúng</button><button type="button" class="tf-0" data-tf="${y.i}" data-x="0" data-im="1">Sai</button></div></div>`).join("")}</div>`;
    const bs = u.$$("[data-tf]", C.tl), hs = u.$$(".ds-h", C.tl);
    bs.forEach((b) => (b.onclick = () => C.khoaRoi || lam(C, M.chon(Number(b.dataset.tf), b.dataset.x))));
    return {
      ve: () => { const y = M.nhin().y; bs.forEach((b) => { const c = y[b.dataset.tf].em === b.dataset.x; b.classList.toggle("on", c); b.setAttribute("aria-pressed", c); }); hs.forEach((h, i) => h.classList.toggle("xong", !!y[i].em)); },
      cham: (x) => x.k != null && M.kq(x).y.forEach((y) => {
        const h = hs[y.i];
        h.classList.add(y.kq);
        u.$$("button", h).forEach((b) => (b.classList.remove("on"), b.classList.add(b.dataset.x === y.dung ? "ok" : b.dataset.x === y.em ? "no" : "mo")));
        if (A.plain(y.es)) h.insertAdjacentHTML("beforeend", `<div class="ds-g">${viet(y.es)}</div>`);
      })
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
    C.tl.innerHTML = `<div class="viet"><textarea class="ar-essay" maxlength="5000" placeholder="${C.o.xem ? "" : "Viết câu trả lời của em…"}" aria-label="Bài viết">${u.esc(M.nhin().chu)}</textarea><p class="viet-n"></p></div>`;
    const t = u.$("textarea", C.tl);
    t.oninput = () => M.go(t.value) && (C.ve(), C.doi());
    return { ve: () => (u.$(".viet-n", C.tl).textContent = `${M.nhin().tu} từ`), tro: () => t.focus({ preventScroll: true }), cham: () => t.blur() };
  };

  // Đám mây từ
  VE.maytu = (C) => {
    const { M } = C, a = M.nhin().tu;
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
    const { q, M } = C, l0 = M.nhin().l;
    C.tl.innerHTML = `<div class="sx"><ol class="sx-s" aria-hidden="true">${l0.map((_, i) => `<li>${i + 1}</li>`).join("")}</ol><div class="sx-l">${q.opts.map((t, j) => `<button type="button" class="sx-t" data-it="${j}" data-im="1" style="--tre:${l0.indexOf(j)}"><span class="sx-c">${viet(t)}</span><i class="sx-k">${HS.ic("keo")}</i></button>`).join("")}</div></div>`;
    const hop = u.$(".sx-l", C.tl), sos = u.$$(".sx-s li", C.tl), the = u.$$(".sx-t", hop);
    let bay = l0.join(); // thứ tự đang bày trên màn
    const dat = (l) => { bay = l.join(); l.forEach((j, p) => (the[j].style.order = p)); the.forEach((e, j) => e.setAttribute("aria-label", `Vị trí ${l.indexOf(j) + 1}: ${A.plain(q.opts[j])}`)); };
    // Cột số thứ tự cao theo đúng từng thẻ
    const canSo = () => bay.split(",").forEach((j, p) => sos[p] && (sos[p].style.height = the[j].offsetHeight + "px"));
    const xep = (l, ms = 200, tru) => { if (l.join() !== bay) HS.truot(the.filter((e) => e !== tru), () => dat(l), ms); canSo(); };
    dat(l0);
    canSo();
    const ro = window.ResizeObserver ? new ResizeObserver(canSo) : null;
    ro && ro.observe(hop);
    the.forEach((e, j) => {
      e.onclick = () => C.khoaRoi || e.dataset.keo || lam(C, M.cham(j));
      e.onkeydown = (v) => { if (!C.khoaRoi && /^Arrow(Up|Down)$/.test(v.key)) (v.preventDefault(), v.stopPropagation(), lam(C, M.dua(j, M.viTri(j) + (v.key === "ArrowUp" ? -1 : 1)))); };
      e.addEventListener("pointerdown", (ev) => {
        // Danh sách dài phải cuộn thì chỉ kéo bằng tay nắm bên phải, còn lại để cuộn
        const m0 = HS.manEl();
        if (ev.button || C.khoaRoi || (ev.pointerType !== "mouse" && m0 && m0.scrollHeight > m0.clientHeight + 4 && !ev.target.closest(".sx-k"))) return;
        let y0 = ev.clientY, dang = false, doi = false;
        theo(e, ev, (m) => {
          if (!dang && Math.abs(m.clientY - y0) < 6) return;
          if (!dang) ((dang = true), M.buong(), e.classList.add("keo"), HS.am("bam"));
          e.style.transform = `translateY(${m.clientY - y0}px)`;
          const l = M.nhin().l, r = e.getBoundingClientRect(), g = r.top + r.height / 2, p = l.indexOf(j), giua = (x) => { const z = the[x].getBoundingClientRect(); return z.top + z.height / 2; };
          const o = l[p - 1] != null && g < giua(l[p - 1]) ? p - 1 : l[p + 1] != null && g > giua(l[p + 1]) ? p + 1 : p;
          if (o === p || M.dua(j, o) !== true) return;
          const a = e.offsetTop;
          doi = true;
          xep(M.nhin().l, 170, e);
          y0 += e.offsetTop - a;
          e.style.transform = `translateY(${m.clientY - y0}px)`;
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
    const { q, M } = C, mauO = (i) => `var(--o${(i % 4) + 1})`;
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
      P.forEach((e, j) => { const i = l.indexOf(String(j)); e.classList.toggle("cam", !kq.length && x.camP === j); e.classList.toggle("co", i >= 0); e.style.setProperty("--o", i >= 0 ? mauO(i) : "var(--giay-canh)"); });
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
    C.tl.innerHTML = `<div class="pl n${q.rs.length}"><div class="pl-k" data-nh="?"></div><div class="pl-g">${q.rs.map((g, j) => `<div class="pl-n" data-nh="${j}" role="button" tabindex="0" aria-label="Nhóm ${u.esc(A.plain(g))}" style="--o:var(--o${(j % 4) + 1});--tre:${j}"><h4>${viet(g)}</h4><div></div></div>`).join("")}</div></div>`;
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

  /* ---------- Phiến đề ---------- */
  const deBai = (q, o) => {
    const mat = A.plain(q.mat) ? viet(q.mat) : "", anh = anhOk(q.img), md = A.media(q), dan = o.phu != null ? o.phu : DAN[q.type] || "";
    const cauHoi = viet(q.q).replace(/\[\[(\d+)\]\]/g, (_, n) => `<span class="lo" data-lo="${n - 1}"><i>${n}</i></span>`);
    const dau2 = `${o.so ? `<span class="de-so">${o.so}</span>` : ""}${dan ? `<span class="de-l">${dan}</span>` : ""}`;
    return `<div class="de-t">${dau2}</div><div class="de-n ${anh || md ? "co-anh" : ""} ${mat ? "co-mat" : ""}">${o.xem === "gon" ? "" : `<span class="de-c"><button type="button" class="tron nho" data-doc hidden aria-label="Đọc câu hỏi" title="Đọc câu hỏi">${HS.ic("doc")}</button><button type="button" class="tron nho" data-to aria-label="Bật tắt chữ to" title="Chữ to">${HS.ic("chu")}</button></span>`}${mat ? `<div class="de-m">${mat}</div>` : ""}${anh ? `<button type="button" class="de-a" data-phong aria-label="Phóng to ảnh"><img src="${u.esc(anh)}" alt="Ảnh trong câu hỏi" draggable="false"><span>${HS.ic("phong")}</span></button>` : ""}${md ? `<div class="de-v">${md}</div>` : ""}${cauHoi ? `<div class="de-q ar-q">${cauHoi}</div>` : ""}</div>`;
  };

  /* ---------- Đọc câu hỏi thành tiếng ---------- */
  const giong = (l) => (window.speechSynthesis ? speechSynthesis.getVoices() : []).find((x) => x.lang.replace("_", "-").toLowerCase().startsWith(l));
  if (window.speechSynthesis) speechSynthesis.getVoices();
  function docTo(b, q, ord) {
    if (!window.speechSynthesis) return;
    const txt = [A.plain(q.mat), A.plain(q.q), ...(ord || q.opts.map((_, i) => i)).map((j, i) => `${A.choice(q.type) ? CHU[i] + ": " : ""}${A.plain(q.opts[j])}`)].filter(Boolean).join(". ");
    // Câu tiếng Anh thì đọc bằng giọng Anh
    const en = !/[ăâđêôơưàáảãạằắẳẵặầấẩẫậèéẻẽẹềếểễệìíỉĩịòóỏõọồốổỗộờớởỡợùúủũụừứửữựỳýỷỹỵ]/i.test(txt) && /\b(the|is|are|was|were|what|which|who|to|of|and|he|she|they|have|has)\b/i.test(txt), v = () => giong(en ? "en" : "vi");
    const hien = () => (b.hidden = !v());
    hien();
    if (b.hidden && speechSynthesis.addEventListener) speechSynthesis.addEventListener("voiceschanged", hien, { once: true });
    b.onclick = () => {
      if (speechSynthesis.speaking) return speechSynthesis.cancel(), b.classList.remove("on");
      const s = new SpeechSynthesisUtterance(txt), g = v(), diu = (x) => L360.AN && L360.AN.diu && L360.AN.diu(x);
      s.voice = g; s.lang = g.lang; s.rate = 0.95;
      s.onend = s.onerror = () => (b.classList.remove("on"), diu(false));
      b.classList.add("on");
      diu(true);
      speechSynthesis.speak(s);
    };
  }

  /* ---------- Cỡ chữ ----------
     Cỡ đề đi theo độ dài câu (câu ngắn phóng to, câu dài thu lại) nên các câu dài gần nhau luôn cùng cỡ; chỉ thu thêm khi thật sự tràn khung.
     Màn ngang: đề và phần trả lời là hai cột nên chỉnh riêng từng bên. Màn dọc: một cột nên chỉnh chung. */
  const NQ = [58, 50, 43, 37, 32, 28, 25, 22], DQ = [40, 35, 30, 26, 23, 21, 19, 18], NT = [30, 28, 26, 25, 23, 21, 19, 18], DT = [22, 21, 20, 19, 18, 17, 17, 16], DAI = [28, 56, 100, 150, 220, 320, 450], DAIT = [24, 44, 72, 110, 160, 230, 320];
  const muc = (n, a) => (a.findIndex((x) => n <= x) + 1 || a.length + 1) - 1;
  // tu: mức nhỏ nhất đã dùng [đề, trả lời], để chữ không bật to lên lúc xem phản hồi
  function vuaKhung(goc, de, tl, q, tu) {
    const doc = HS.doc(), n = A.plain(q.q).length + (A.plain(q.mat) ? 60 : 0), t = A.choice(q.type) ? Math.max(0, ...q.opts.map((x) => A.plain(x).length)) : q.type === "tf" ? Math.max(...q.opts.map((x) => A.plain(x).length)) * 0.8 : 50, to = document.documentElement.classList.contains("chu-to") ? 1.16 : 1;
    const nd = u.$(".de-n", de), cuon = HS.manEl() || goc, dat = (k, v) => goc.style.setProperty(k, Math.max(16, v * to) + "px"), h = 7;
    let i = Math.min(h, Math.max(tu[0], muc(n, DAI))), j = Math.min(h, Math.max(tu[1], muc(t, DAIT)));
    goc.classList.remove("chat");
    goc.classList.add("dang-do"); // chuyển động lúc vào màn không được tính là tràn khung
    if (doc && goc.dataset.giu) (dat("--cq", DQ[i]), dat("--ct", DT[j])); // vừa trả lời đúng, sắp sang câu: giữ nguyên cỡ chữ
    else if (doc) {
      dat("--cq", DQ[i]); dat("--ct", DT[j]);
      // chật thì bớt chiều cao ảnh, tư liệu trước; rồi thu đề, sau cùng mới tới phương án
      if (cuon.scrollHeight > cuon.clientHeight + 2) goc.classList.add("chat");
      for (;;) { dat("--cq", DQ[i]); dat("--ct", DT[j]); if (cuon.scrollHeight <= cuon.clientHeight + 2 || (i >= h && j >= h)) break; i < h && i <= j + 2 ? i++ : j < h ? j++ : i++; }
    } else {
      for (; ; j++) { dat("--ct", NT[j]); if (tl.scrollHeight <= tl.clientHeight + 3 || j >= h) break; }
      for (; ; i++) { dat("--cq", NQ[i]); if (!nd || nd.scrollHeight <= nd.clientHeight + 2 || i >= h) break; }
    }
    if (nd) nd.classList.toggle("cuon", !doc && nd.scrollHeight > nd.clientHeight + 2);
    goc.classList.remove("dang-do");
    const nv = u.$(".nv", goc);
    if (nv) { // chỗ còn lại quá thấp thì cất nhân vật
      goc.classList.remove("khuat");
      goc.style.setProperty("--nvh", Math.round(doc ? 220 : Math.min(340, nv.clientWidth * 0.56)) + "px");
      const k = nv.clientHeight < (doc ? 92 : 112);
      goc.classList.toggle("khuat", k);
      goc.style.setProperty("--nvw", (k ? 0 : (u.$(".nv-h", nv) || nv).offsetWidth) + "px");
    }
    return [i, j];
  }

  Cau.dung = (goc, q, o = {}) => {
    const de = u.$(".de", goc), tl = u.$(".tl", goc);
    goc.dataset.loai = q.type;
    de.innerHTML = deBai(q, o);
    const M = Loai.tao(q, { v: o.v, ord: o.ord }), C = { q, M, de, tl, o, khoaRoi: !!o.xem, doi: () => o.doi && o.doi(M.v, M.ngay), ve: () => X.ve && X.ve() };
    const X = (VE[q.type] || VE.mcq)(C);
    const khoa = (on) => { C.khoaRoi = on; tl.classList.toggle("khoa", on); u.$$("button,input,textarea", tl).forEach((e) => (e.disabled = on)); C.ve(); };
    khoa(!!o.xem);
    let hen = 0;
    let co = [0, 0], giuCo = false;
    const gon = o.xem === "gon", vua = () => { if (goc.isConnected && !gon) co = vuaKhung(goc, de, tl, q, giuCo ? co : [0, 0]); };
    C.vua = () => (cancelAnimationFrame(hen), (hen = requestAnimationFrame(vua)));
    vua();
    const ro = () => C.vua();
    if (!gon) {
      window.addEventListener("resize", ro);
      document.fonts && document.fonts.ready.then(ro);
      u.$$("img", goc).forEach((im) => im.complete || im.addEventListener("load", ro, { once: true }));
    }
    const b1 = u.$("[data-to]", de), b2 = u.$("[data-doc]", de), b3 = u.$("[data-phong]", de);
    if (b1) b1.onclick = () => { const on = document.documentElement.classList.toggle("chu-to"); HS.nho("l360:ar-chu", on ? "1" : "0"); vua(); };
    if (b2 && !HS.nghiem) docTo(b2, q, o.ord);
    if (b3) b3.onclick = () => HS.xemAnh(anhOk(q.img));
    return {
      M, v: () => M.v, tam: () => M.tam(), du: () => M.du(), khoa, vua,
      so: (n) => !C.khoaRoi && lam(C, M.so && M.so(n)), tro: () => X.tro && X.tro(), moc: () => (X.moc ? X.moc() : tl),
      bo: (l) => M.bo && (M.bo(l), C.ve()), lai: (j) => M.lai && (M.lai(j), C.ve()),
      // x: { k đáp án, es, r tỉ lệ đúng, lo được lộ đáp án chưa }
      cham: (x) => ((giuCo = true), khoa(true), X.cham && X.cham({ k: x.lo ? x.k : null, es: x.es, r: x.r })),
      huy: () => (window.removeEventListener("resize", ro), X.huy && X.huy())
    };
  };
  document.documentElement.classList.toggle("chu-to", HS.nho("l360:ar-chu") === "1");

  // Khối lời giải dùng chung cho phản hồi và xem lại
  Cau.loiGiai = (e, ten = "Lời giải") => (A.plain(e) || /<img /.test(e || "") ? `<div class="lg"><h4>${ten}</h4><div>${viet(e)}</div></div>` : "");
})();
