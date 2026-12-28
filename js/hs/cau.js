/* 360° Arena – máy học sinh: hiện và nhận trả lời MỌI dạng câu.
   HS.Cau.dung(goc, q, o) → { v(), du(), khoa(on), cham({k, es, r, lo}), bo(ds), lai(j), vua(), huy() }
     goc: phần tử có sẵn .de (phiến đề) và .tl (phần trả lời)
     o: { ord: thứ tự phương án, v: giá trị đang có, xem: chỉ xem, so: nhãn trên phiến đề, phu: lời dặn, gui(): bấm Enter, doi(v, ngay): gọi khi đổi; ngay = true là dạng chạm một lần gửi luôn }
     cham: k đáp án, es lời giải từng ý, r tỉ lệ đúng, lo = true mới được lộ đáp án
   Giá trị gửi đi giữ đúng khuôn của lõi (A.ratio): một đáp án "2" · nhiều "0,2" · đúng/sai "10?1" · điền "chữ" · ghép, phân loại, chỗ trống "1,?,0" · sắp xếp "2,0,1" · mây từ "a|b". */
(function () {
  const L360 = window.L360, u = L360.u, A = L360.Arena, HS = L360.HS;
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
  Cau.ngay = (q) => q.type === "mcq" || q.type === "khaosat"; // chạm là gửi
  Cau.dau = (q) => (q.type === "sapxep" ? q.opts.map((_, k) => k).join(",") : null); // thứ tự đang hiện cũng là một câu trả lời
  const soO = (q) => (q.type === "chotrong" ? (String(q.q).match(/\[\[\d+\]\]/g) || []).length : q.opts.length);
  Cau.du = (q, v) => {
    const s = String(v == null ? "" : v);
    if (q.type === "tf") return s.length === q.opts.length && !/\?/.test(s) && !!s;
    if (/^(ghep|phanloai|chotrong)$/.test(q.type)) return !!s && !/\?/.test(s);
    return !!s.trim();
  };
  const tach = (q, v) => (v ? String(v).split(",") : Array(soO(q)).fill("?"));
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

  /* ---------- Từng dạng ----------
     Mỗi dạng nhận một "tay cầm" C: { q, tl, de, o, v, dat(v, ngay), khoaRoi } và trả về { cham(k, x), … } */
  const D = {};
  // Trắc nghiệm một đáp án, nhiều đáp án, khảo sát
  D.mcq = (C) => {
    const { q, o } = C, nhieu = q.type === "multi", ord = o.ord || q.opts.map((_, i) => i), co = (j) => String(C.v == null ? "" : C.v).split(",").includes(String(j));
    C.tl.innerHTML = `<div class="pas n${q.opts.length} ${nhieu ? "nhieu" : ""}" role="group" aria-label="Các phương án">${ord.map((j, p) => `<button type="button" class="pa ar-opt" data-o="${j}" data-im="1" style="--o:var(--o${(p % 4) + 1});--tre:${p}" aria-pressed="${co(j)}"><span class="pa-m"><b class="pa-c">${CHU[p] || p + 1}</b><span class="pa-t">${viet(q.opts[j])}</span><i class="pa-k">${nhieu ? HS.ic("dung") : ""}</i></span></button>`).join("")}</div>`;
    const bs = u.$$(".pa", C.tl), ve = () => bs.forEach((b) => { const c = co(b.dataset.o); b.classList.toggle("chon", c); b.classList.toggle("on", c); b.setAttribute("aria-pressed", c); });
    ve();
    bs.forEach((b) => {
      b.addEventListener("pointerdown", () => !b.disabled && !C.khoaRoi && b.classList.add("nhan"), { passive: true });
      ["pointerup", "pointercancel", "pointerleave"].forEach((x) => b.addEventListener(x, () => b.classList.remove("nhan"), { passive: true }));
      b.onclick = () => {
        if (C.khoaRoi || b.disabled) return;
        HS.am("chon");
        if (nhieu) {
          const s = new Set(String(C.v || "").split(",").filter((x) => x !== ""));
          s.has(b.dataset.o) ? s.delete(b.dataset.o) : s.add(b.dataset.o);
          C.dat([...s].map(Number).sort((x, y) => x - y).join(","));
          ve();
        } else {
          C.v = b.dataset.o;
          ve();
          C.dat(C.v, true);
        }
      };
    });
    return {
      so: (n) => bs[n] && !bs[n].disabled && bs[n].click(),
      bo: (l) => bs.forEach((b) => l.includes(Number(b.dataset.o)) && (b.classList.add("bo"), (b.disabled = true))),
      lai: (j) => bs.forEach((b) => String(j) === b.dataset.o && (b.classList.add("no", "bo"), b.classList.remove("chon", "on"), (u.$(".pa-k", b).innerHTML = dau("no")), (b.disabled = true))),
      cham: (k, x) => {
        const ks = k == null ? [] : String(k).split(",");
        bs.forEach((b) => {
          const c = co(b.dataset.o), d = ks.includes(b.dataset.o), kq = k == null ? (c && x.r != null ? (x.r === 1 ? "ok" : "no") : "") : d ? "ok" : c ? "no" : "";
          b.classList.remove("chon");
          kq ? b.classList.add(kq) : b.classList.add("mo");
          if (k != null && nhieu && d && !c) b.classList.add("sot"); // đáp án đúng mà em bỏ sót
          u.$(".pa-k", b).innerHTML = kq ? dau(kq) : "";
        });
      },
      moc: () => u.$(".pa.ok", C.tl) || u.$(".pa.on", C.tl) || C.tl
    };
  };
  D.multi = D.khaosat = D.mcq;

  // Đúng / Sai từng ý
  D.tf = (C) => {
    const { q } = C;
    C.tl.innerHTML = `<div class="ds">${q.opts.map((t, i) => `<div class="ds-h ar-tf-r" style="--tre:${i}"><p><b>${"abcdefgh"[i]})</b> ${viet(t)}</p><div class="ds-n" role="group" aria-label="Ý ${"abcdefgh"[i]}"><button type="button" class="tf-1" data-tf="${i}" data-x="1" data-im="1">Đúng</button><button type="button" class="tf-0" data-tf="${i}" data-x="0" data-im="1">Sai</button></div></div>`).join("")}</div>`;
    const bs = u.$$("[data-tf]", C.tl), hs = u.$$(".ds-h", C.tl), em = (i) => String(C.v || "")[i];
    const ve = () => { bs.forEach((b) => { const c = em(b.dataset.tf) === b.dataset.x; b.classList.toggle("on", c); b.setAttribute("aria-pressed", c); }); hs.forEach((h, i) => h.classList.toggle("xong", /[01]/.test(em(i) || ""))); };
    ve();
    bs.forEach((b) => (b.onclick = () => {
      if (C.khoaRoi) return;
      const a = (String(C.v || "") + "????????").slice(0, q.opts.length).split("");
      a[b.dataset.tf] = b.dataset.x;
      HS.am("chon");
      C.dat(a.join(""));
      ve();
    }));
    return {
      so: (n) => hs[n] && u.$(u.$(".tf-1", hs[n]).classList.contains("on") ? ".tf-0" : ".tf-1", hs[n]).click(), // bấm số của ý: lần đầu là Đúng, bấm lại là Sai
      cham: (k, x) => k != null && hs.forEach((h, i) => {
        const d = String(k)[i];
        h.classList.add(em(i) === d ? "ok" : "no");
        u.$$("button", h).forEach((b) => (b.classList.remove("on"), b.classList.add(b.dataset.x === d ? "ok" : b.dataset.x === em(i) ? "no" : "mo")));
        if (A.plain((x.es || [])[i])) h.insertAdjacentHTML("beforeend", `<div class="ds-g">${viet(x.es[i])}</div>`);
      })
    };
  };

  // Điền khuyết
  D.dien = (C) => {
    C.tl.innerHTML = `<div class="dien"><label class="o-go"><input class="ar-in" type="text" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" maxlength="200" enterkeyhint="send" placeholder="${C.o.xem ? "" : "Gõ câu trả lời của em"}" value="${u.esc(C.v || "")}" aria-label="Câu trả lời"><i></i></label></div>`;
    const inp = u.$("input", C.tl);
    inp.oninput = () => C.dat(inp.value);
    inp.onkeydown = (e) => { if (e.key === "Enter" && !e.isComposing) (e.preventDefault(), C.o.gui && C.o.gui()); };
    return {
      tro: () => inp.focus({ preventScroll: true }),
      cham: (k, x) => {
        inp.blur();
        if (x.r != null) (inp.parentNode.classList.add(x.r === 1 ? "ok" : "no"), (u.$("i", C.tl).innerHTML = dau(x.r === 1 ? "ok" : "no")));
        if (k != null && x.r !== 1) u.$(".dien", C.tl).insertAdjacentHTML("beforeend", `<p class="dap-an"><span>Đáp án</span><b>${u.esc(A.vText(C.q, k))}</b></p>`);
      }
    };
  };

  // Tự luận
  D.essay = (C) => {
    C.tl.innerHTML = `<div class="viet"><textarea class="ar-essay" maxlength="5000" placeholder="${C.o.xem ? "" : "Viết câu trả lời của em…"}" aria-label="Bài viết">${u.esc(C.v || "")}</textarea><p class="viet-n"></p></div>`;
    const t = u.$("textarea", C.tl), n = () => (u.$(".viet-n", C.tl).textContent = `${u.words(t.value)} từ`);
    t.oninput = () => (C.dat(t.value), n());
    n();
    return { tro: () => t.focus({ preventScroll: true }), cham: () => t.blur() };
  };

  // Đám mây từ
  D.maytu = (C) => {
    const a = String(C.v || "").split("|");
    C.tl.innerHTML = `<div class="tu3">${[0, 1, 2].map((i) => (C.o.xem && !a[i] ? "" : `<label class="o-go"><b>${i + 1}</b><input class="ar-tu1" data-tu="${i}" type="text" autocomplete="off" spellcheck="false" maxlength="30" enterkeyhint="${i < 2 ? "next" : "send"}" placeholder="${C.o.xem ? "" : i ? "Thêm một ý nữa" : "Ý đầu tiên em nghĩ tới"}" value="${u.esc(a[i] || "")}" aria-label="Ý thứ ${i + 1}"></label>`)).join("")}</div>`;
    const l = u.$$("input", C.tl);
    l.forEach((e, i) => {
      e.oninput = () => C.dat(l.map((x) => x.value.replace(/\|/g, " ").trim()).filter(Boolean).join("|"));
      e.onkeydown = (ev) => { if (ev.key !== "Enter" || ev.isComposing) return; ev.preventDefault(); l[i + 1] && !l[i + 1].value && e.value.trim() ? l[i + 1].focus() : C.o.gui && C.o.gui(); };
    });
    return { tro: () => l[0] && l[0].focus({ preventScroll: true }), cham: () => l.forEach((x) => x.blur()) };
  };

  // Sắp xếp: kéo thẻ lên xuống; hoặc chạm một thẻ rồi chạm chỗ muốn đặt. Đổi chỗ bằng thuộc tính order nên thẻ đang kéo không bị gỡ khỏi trang
  D.sapxep = (C) => {
    const { q } = C;
    if (!C.v && !C.o.xem) C.v = Cau.dau(q);
    const n = q.opts.length;
    let l = C.v ? String(C.v).split(",").map(Number) : q.opts.map((_, i) => i), chon = null;
    C.tl.innerHTML = `<div class="sx"><ol class="sx-s" aria-hidden="true">${l.map((_, i) => `<li>${i + 1}</li>`).join("")}</ol><div class="sx-l">${q.opts.map((t, j) => `<button type="button" class="sx-t" data-it="${j}" data-im="1" style="--tre:${l.indexOf(j)}"><span class="sx-c">${viet(t)}</span><i class="sx-k">${HS.ic("keo")}</i></button>`).join("")}</div></div>`;
    const hop = u.$(".sx-l", C.tl), sos = u.$$(".sx-s li", C.tl), the = u.$$(".sx-t", hop);
    const dat0 = () => { l.forEach((j, p) => (the[j].style.order = p)); the.forEach((e, j) => e.setAttribute("aria-label", `Vị trí ${l.indexOf(j) + 1}: ${A.plain(q.opts[j])}`)); };
    // Cột số thứ tự cao theo đúng từng thẻ
    const canSo = () => l.forEach((j, p) => (sos[p].style.height = the[j].offsetHeight + "px"));
    const xep = (m, ms = 200, bo) => { HS.truot(the.filter((e) => e !== bo), () => { l = m; dat0(); }, ms); canSo(); };
    const dua = (j, p) => { const m = l.filter((x) => x !== j); m.splice(Math.max(0, Math.min(n - 1, p)), 0, j); return m; };
    const ghi = (m) => { if (m.join() !== l.join()) (xep(m), HS.am("bam")); C.dat(l.join(",")); };
    dat0();
    canSo();
    const ro = window.ResizeObserver ? new ResizeObserver(canSo) : null;
    ro && ro.observe(hop);
    the.forEach((e, j) => {
      e.onclick = () => {
        if (C.khoaRoi || e.dataset.keo) return;
        if (chon == null) return (chon = j), e.classList.add("cam"), HS.am("bam");
        const c = chon;
        the[c].classList.remove("cam");
        chon = null;
        if (c !== j) ghi(dua(c, l.indexOf(j)));
      };
      e.onkeydown = (v) => { if (!C.khoaRoi && /^Arrow(Up|Down)$/.test(v.key)) (v.preventDefault(), v.stopPropagation(), ghi(dua(j, l.indexOf(j) + (v.key === "ArrowUp" ? -1 : 1)))); };
      e.addEventListener("pointerdown", (ev) => {
        // Danh sách dài phải cuộn thì chỉ kéo bằng tay nắm bên phải, còn lại để cuộn
        const m0 = HS.manEl();
        if (ev.button || C.khoaRoi || (ev.pointerType !== "mouse" && m0 && m0.scrollHeight > m0.clientHeight + 4 && !ev.target.closest(".sx-k"))) return;
        let y0 = ev.clientY, dang = false;
        theo(e, ev, (m) => {
          if (!dang && Math.abs(m.clientY - y0) < 6) return;
          if (!dang) ((dang = true), e.classList.add("keo"), HS.am("bam"));
          e.style.transform = `translateY(${m.clientY - y0}px)`;
          const r = e.getBoundingClientRect(), g = r.top + r.height / 2, p = l.indexOf(j), giua = (x) => { const z = the[x].getBoundingClientRect(); return z.top + z.height / 2; };
          const o = l[p - 1] != null && g < giua(l[p - 1]) ? p - 1 : l[p + 1] != null && g > giua(l[p + 1]) ? p + 1 : p;
          if (o === p) return;
          const a = e.offsetTop;
          xep(dua(j, o), 170, e);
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
          C.dat(l.join(","));
        });
      });
    });
    return {
      huy: () => ro && ro.disconnect(),
      cham: (k) => {
        chon != null && the[chon].classList.remove("cam");
        if (k == null) return;
        const d = String(k).split(",").map(Number), cu = C.v ? l.slice() : null;
        l.forEach((j, p) => { const ok = d[p] === j && cu; the[j].classList.add(ok ? "ok" : "no"); u.$(".sx-k", the[j]).innerHTML = dau(ok ? "ok" : "no"); });
        // Đưa về đúng thứ tự, ghi lại chỗ em đã xếp ở thẻ sai
        const sua = () => { if (!hop.isConnected) return; xep(d.slice(), 420); d.forEach((j, p) => { if (cu && cu[p] !== j) (the[j].classList.replace("no", "sua"), (u.$(".sx-k", the[j]).innerHTML = `<small>em xếp ${cu.indexOf(j) + 1}</small>`)); }); };
        d.join() === l.join() && cu ? 0 : C.o.xem ? sua() : setTimeout(sua, 900);
      }
    };
  };

  // Ghép cặp: kéo sợi bột từ vế trái sang vế phải
  D.ghep = (C) => {
    const { q } = C, mauO = (i) => `var(--o${(i % 4) + 1})`;
    let l = tach(q, C.v), cam = null, camP = null, tam = null;
    C.tl.innerHTML = `<div class="gh"><svg class="gh-d" aria-hidden="true"></svg><div class="gh-c trai">${q.opts.map((t, i) => `<button type="button" class="gh-t" data-gl="${i}" data-im="1" style="--o:${mauO(i)};--tre:${i}"><span>${viet(t)}</span><i></i></button>`).join("")}</div><div class="gh-c phai">${q.rs.map((t, j) => `<button type="button" class="gh-p" data-gr2="${j}" data-im="1" style="--tre:${j + 0.5}"><i></i><span>${viet(t)}</span></button>`).join("")}</div></div>`;
    const hop = u.$(".gh", C.tl), sv = u.$(".gh-d", C.tl), T = u.$$(".gh-t", C.tl), P = u.$$(".gh-p", C.tl), kq = [];
    const day = (x0, y0, x1, y1, c, mau) => { const g = Math.max(18, Math.abs(x1 - x0) * 0.5), d = `M${x0} ${y0}C${x0 + g} ${y0} ${x1 - g} ${y1} ${x1} ${y1}`; return `<g class="${c}" style="--o:${mau}"><path d="${d}"/><path class="x" d="${d}"/></g>`; };
    const ve = () => {
      const r = hop.getBoundingClientRect(), diem = (e) => { const z = u.$("i", e).getBoundingClientRect(); return [z.left + z.width / 2 - r.left, z.top + z.height / 2 - r.top]; };
      sv.setAttribute("viewBox", `0 0 ${r.width} ${r.height}`);
      sv.innerHTML = l.map((j, i) => (j === "?" || !P[j] ? "" : day(...diem(T[i]), ...diem(P[j]), kq[i] || "", mauO(i)))).join("") + (tam ? day(...tam) : "");
      T.forEach((e, i) => { e.classList.toggle("cam", cam === i); e.classList.toggle("co", l[i] !== "?"); });
      P.forEach((e, j) => { const i = l.indexOf(String(j)); e.classList.toggle("cam", camP === j); e.classList.toggle("co", i >= 0); e.style.setProperty("--o", i >= 0 ? mauO(i) : "var(--giay-canh)"); });
    };
    const gia = () => (l.every((x) => x === "?") ? "" : l.join(","));
    const noi = (i, j) => {
      l = l.map((x) => (x === String(j) ? "?" : x));
      l[i] = String(j);
      cam = camP = null;
      HS.am("chon");
      C.dat(gia());
      ve();
    };
    T.forEach((e, i) => {
      e.onclick = () => { if (C.khoaRoi || e.dataset.keo) return; if (camP != null) return noi(i, camP); cam = cam === i ? null : i; HS.am("bam"); ve(); };
      e.addEventListener("pointerdown", (ev) => {
        if (ev.button || C.khoaRoi) return;
        const x0 = ev.clientX;
        let dang = false, toi = null;
        theo(e, ev, (m) => {
          if (!dang && Math.abs(m.clientX - x0) < 8) return;
          dang = true;
          const r = hop.getBoundingClientRect(), z = u.$("i", e).getBoundingClientRect(), d = document.elementFromPoint(m.clientX, m.clientY), t = d && d.closest(".gh-p");
          l[i] = "?";
          tam = [z.left + z.width / 2 - r.left, z.top + z.height / 2 - r.top, m.clientX - r.left, m.clientY - r.top, "tam", mauO(i)];
          if (t !== toi) (toi && toi.classList.remove("vao-dich"), (toi = t) && toi.classList.add("vao-dich"));
          ve();
        }, (v) => {
          if (!dang) return;
          thoiKeo(e);
          tam = null;
          toi && toi.classList.remove("vao-dich");
          toi && v.type === "pointerup" ? noi(i, Number(toi.dataset.gr2)) : (C.dat(gia()), ve());
        });
      });
    });
    P.forEach((e, j) => (e.onclick = () => {
      if (C.khoaRoi) return;
      const i = l.indexOf(String(j));
      if (cam != null) return noi(cam, j);
      camP === j ? (camP = null) : i >= 0 && camP == null ? (cam = i) : (camP = j);
      HS.am("bam");
      ve();
    }));
    const ro = window.ResizeObserver ? new ResizeObserver(ve) : null;
    ro && ro.observe(hop);
    [0, 200, 420].forEach((t) => setTimeout(() => hop.isConnected && ve(), t));
    return {
      huy: () => ro && ro.disconnect(),
      cham: (k) => {
        cam = camP = null;
        if (k == null) return ve();
        const d = String(k).split(","), em = C.v ? l.slice() : null, ph = P[0].parentNode;
        T.forEach((e, i) => { kq[i] = em && em[i] === d[i] ? "ok" : "no"; e.classList.add(kq[i]); em && em[i] !== "?" && P[em[i]].classList.add(kq[i]); });
        ve();
        // Vế phải trượt về đứng ngang vế trái đúng của nó: nhìn một lần là thấy cặp nào nối sai
        const sua = () => {
          if (!hop.isConnected) return;
          HS.truot(P, () => d.concat(P.map((_, j) => String(j)).filter((j) => !d.includes(j))).forEach((j) => P[j] && ph.append(P[j])), 420);
          P.forEach((p) => p.classList.remove("no"));
          T.forEach((e, i) => { P[d[i]] && P[d[i]].classList.add("ok"); l[i] = d[i]; if (kq[i] === "no") ((kq[i] = "sua"), e.classList.replace("no", "sua")); });
          let m = 0;
          const f = () => { ve(); if (m++ < 30 && hop.isConnected && !HS.yen()) requestAnimationFrame(f); };
          f();
        };
        C.o.xem ? setTimeout(sua, 0) : setTimeout(sua, 900);
      }
    };
  };

  // Phân loại thẻ vào nhóm
  D.phanloai = (C) => {
    const { q } = C;
    let l = tach(q, C.v), cam = null;
    C.tl.innerHTML = `<div class="pl n${q.rs.length}"><div class="pl-k" data-nh="?"></div><div class="pl-g">${q.rs.map((g, j) => `<div class="pl-n" data-nh="${j}" role="button" tabindex="0" aria-label="Nhóm ${u.esc(A.plain(g))}" style="--o:var(--o${(j % 4) + 1});--tre:${j}"><h4>${viet(g)}</h4><div></div></div>`).join("")}</div></div>`;
    const kho = u.$(".pl-k", C.tl), nh = u.$$(".pl-n", C.tl), the = q.opts.map((t, i) => u.html(`<button type="button" class="the-k" data-pl="${i}" data-im="1" style="--tre:${i}"><span>${viet(t)}</span></button>`));
    const cho = (x) => (x === "?" || !nh[x] ? kho : nh[x].lastElementChild);
    const ve = (m) => { HS.truot(the, () => the.forEach((b, i) => cho(l[i]) !== b.parentNode && cho(l[i]).append(b)), m ? 220 : 0); kho.classList.toggle("het", l.every((x) => x !== "?")); the.forEach((b, i) => b.classList.toggle("cam", cam === i)); C.tl.classList.toggle("dang-cam", cam != null); };
    the.forEach((b, i) => cho(l[i]).append(b));
    ve();
    const tha = (i, d) => { l[i] = String(d); cam = null; HS.am(d === "?" ? "bam" : "chon"); C.dat(l.every((x) => x === "?") ? "" : l.join(",")); ve(1); };
    the.forEach((b, i) => {
      b.onclick = (e) => { e.stopPropagation(); if (C.khoaRoi || b.dataset.keo) return; if (cam != null && cam !== i && l[i] !== "?") return tha(cam, l[i]); cam = cam === i ? null : i; HS.am("bam"); ve(); };
      keo(b, { dich: "[data-nh]", coThe: () => !C.khoaRoi, tha: (t) => tha(i, t.dataset.nh) });
    });
    nh.forEach((x, j) => { x.onclick = () => !C.khoaRoi && cam != null && tha(cam, j); x.onkeydown = (e) => e.target === x && /^(Enter| )$/.test(e.key) && (e.preventDefault(), x.click()); });
    kho.onclick = () => !C.khoaRoi && cam != null && l[cam] !== "?" && tha(cam, "?");
    return {
      cham: (k) => {
        cam = null;
        ve();
        if (k == null) return;
        const d = String(k).split(","), em = C.v ? l.slice() : null;
        the.forEach((b, i) => b.classList.add(em && em[i] === d[i] ? "ok" : "no"));
        const sua = () => { if (!kho.isConnected) return; l = d.slice(); ve(1); the.forEach((b, i) => { if (em && em[i] !== d[i]) (b.classList.replace("no", "sua"), b.insertAdjacentHTML("beforeend", `<small>${em[i] === "?" ? "em chưa xếp" : `em xếp vào ${viet(q.rs[em[i]])}`}</small>`)); }); };
        em && em.join() === d.join() ? 0 : C.o.xem ? sua() : setTimeout(sua, 900);
      }
    };
  };

  // Kéo từ vào chỗ trống ngay trong câu
  D.chotrong = (C) => {
    const { q } = C;
    let l = tach(q, C.v), cam = null; // cam: chỗ trống đang chọn
    C.tl.innerHTML = `<div class="tu-k">${q.opts.map((t, j) => `<button type="button" class="the-k" data-ct="${j}" data-im="1" style="--tre:${j}"><span>${viet(t)}</span></button>`).join("")}</div>`;
    const the = u.$$("[data-ct]", C.tl), lo = u.$$(".lo", C.de);
    const ve = () => {
      const ke = cam != null ? cam : l.indexOf("?");
      lo.forEach((e, k) => { const j = l[k]; e.className = `lo ${j !== "?" ? "co" : ""} ${!C.khoaRoi && k === ke ? "cam" : ""}`; e.innerHTML = j === "?" ? `<i>${k + 1}</i>` : `<b>${viet(q.opts[j])}</b>`; e.setAttribute("role", "button"); e.tabIndex = C.khoaRoi ? -1 : 0; });
      the.forEach((b) => { const d = !q.dup && l.includes(b.dataset.ct); b.classList.toggle("dung-roi", d); b.disabled = d || C.khoaRoi; });
    };
    const dat = (m) => { l = m; cam = null; C.dat(l.every((x) => x === "?") ? "" : l.join(",")); ve(); C.vua && C.vua(); };
    const dien = (j, k) => { const m = l.slice(); if (!q.dup) m.forEach((x, i) => x === String(j) && (m[i] = "?")); m[k] = String(j); HS.am("chon"); dat(m); HS.dong(lo[k], [{ transform: "scale(.86)" }, { transform: "scale(1.06)" }, { transform: "none" }], 220); };
    lo.forEach((e, k) => { e.onclick = () => { if (C.khoaRoi) return; if (l[k] !== "?") { const m = l.slice(); m[k] = "?"; HS.am("bam"); dat(m); } cam = k; ve(); }; e.onkeydown = (v) => /^(Enter| )$/.test(v.key) && (v.preventDefault(), v.stopPropagation(), e.click()); });
    the.forEach((b) => {
      b.onclick = () => { if (C.khoaRoi || b.dataset.keo) return; const k = cam != null ? cam : l.indexOf("?"); if (k >= 0) dien(b.dataset.ct, k); };
      keo(b, { dich: ".lo", coThe: () => !C.khoaRoi && !b.disabled, tha: (t) => dien(b.dataset.ct, Number(t.dataset.lo)) });
    });
    ve();
    return {
      cham: (k) => {
        ve();
        if (k == null) return;
        const d = String(k).split(",");
        lo.forEach((e, i) => { const ok = l[i] === d[i]; e.classList.add(ok ? "ok" : "no"); if (!ok) e.innerHTML = `${l[i] !== "?" ? `<s>${viet(q.opts[l[i]])}</s>` : ""}<b>${viet(q.opts[d[i]])}</b>`; });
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
    const C = { q, de, tl, o, v: o.v == null || o.v === "" ? null : String(o.v), khoaRoi: !!o.xem, dat: (v, ngay) => ((C.v = v), o.doi && o.doi(v, !!ngay)) };
    const X = (D[q.type] || D.mcq)(C);
    const khoa = (on) => { C.khoaRoi = on; tl.classList.toggle("khoa", on); u.$$("button,input,textarea", tl).forEach((e) => (e.disabled = on || e.classList.contains("bo") || e.classList.contains("dung-roi"))); };
    if (o.xem) khoa(true);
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
      v: () => C.v, du: () => Cau.du(q, C.v), khoa, vua,
      so: (n) => !C.khoaRoi && X.so && X.so(n), tro: () => X.tro && X.tro(), moc: () => (X.moc ? X.moc() : tl),
      bo: (l) => X.bo && X.bo(l), lai: (j) => X.lai && X.lai(j),
      cham: (x) => ((giuCo = true), khoa(true), X.cham && X.cham(x.lo ? x.k : null, x)),
      huy: () => (window.removeEventListener("resize", ro), X.huy && X.huy())
    };
  };
  document.documentElement.classList.toggle("chu-to", HS.nho("l360:ar-chu") === "1");

  // Khối lời giải dùng chung cho phản hồi và xem lại
  Cau.loiGiai = (e, ten = "Lời giải") => (A.plain(e) || /<img /.test(e || "") ? `<div class="lg"><h4>${ten}</h4><div>${viet(e)}</div></div>` : "");
})();
