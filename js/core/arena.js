/* 360° Arena – lõi dùng chung: mô hình câu hỏi, chấm điểm, phiên chơi, nhân vật, hiển thị câu.
   Nguyên tắc: máy học sinh chỉ gửi câu trả lời; điểm do máy giáo viên tính từ câu trả lời + đáp án (nhánh key chỉ giáo viên đọc),
   nên không có số điểm nào trên máy học sinh để sửa. */
(function () {
  const L360 = window.L360;
  const u = L360.u;
  const S = () => L360.store;
  const A = {};
  A.TYPES = { mcq: "Trắc nghiệm 1 đáp án", multi: "Trắc nghiệm nhiều đáp án", tf: "Đúng/Sai 4 ý", dien: "Điền khuyết", ghep: "Ghép cặp", sapxep: "Sắp xếp", phanloai: "Phân loại", chotrong: "Kéo từ vào chỗ trống", essay: "Tự luận", khaosat: "Khảo sát", maytu: "Đám mây từ" };
  // Dạng lấy ý kiến: không có đáp án đúng, không tính điểm, không ảnh hưởng tỉ lệ đúng
  A.ks = (t) => t === "khaosat" || t === "maytu";
  A.choice = (t) => t === "mcq" || t === "multi" || t === "khaosat";
  A.LV = { B: "Biết", H: "Hiểu", V: "Vận dụng" };
  A.MODES = {
    toc: { ten: "Tốc Chiến", mo: "Đúng và nhanh được nhiều điểm, có bảng xếp hạng.", icon: "🚀" },
    thi: { ten: "Phòng Thi", mo: "Tối giản, chống gian lận, rà soát trước khi nộp.", icon: "🛡️" }
  };
  /* ---------- Ba khu của Arena và Phòng Thi ----------
     A.khu(m) là chỗ duy nhất quyết định một phiên thuộc khu nào. Phiên cũ không có cfg.khu: Leo đỉnh xem như Tinh thông, các kiểu còn lại như Học theo nhịp độ. */
  A.KHU = {
    nhip: { ten: "Học theo nhịp độ", mo: "Mỗi câu trả lời một lần, biết ngay đúng sai.", luat: ["Mỗi câu em trả lời một lần, biết ngay đúng hay sai.", "Đúng và nhanh thì được nhiều điểm hơn.", "Đúng liên tiếp được cộng thêm điểm chuỗi."] },
    tinh: { ten: "Tinh thông", mo: "Bài chia thành từng chặng, làm đúng hết mới qua chặng.", luat: ["Không tính nhanh chậm, em cứ đọc kĩ.", "Bài chia thành từng chặng. Câu sai quay lại ở cuối chặng.", "Đúng hết các câu của chặng thì em được qua chặng."] },
    san: { ten: "Sân chơi", mo: "Trả lời để đội mình chơi được nước hay.", luat: [] },
    thi: { ten: "Phòng Thi", mo: "Một đồng hồ chung, rà soát rồi mới nộp.", luat: ["Làm bài trong một đồng hồ chung.", "Được đánh dấu câu và quay lại sửa trước khi nộp."] }
  };
  // Luật của đúng phiên này (phiên tạo trước ngày 29/12/2026 giữ luật lúc tạo)
  A.luat = (m) => {
    const k = A.khu(m), l = ((A.KHU[k] || {}).luat || []).slice();
    if (k === "nhip" && A.suaCuoi(m)) (l.pop(), l.push("Câu nào sai sẽ quay lại một lần ở cuối bài."));
    if (k === "tinh" && !A.chang(m)) return ["Không tính nhanh chậm, em cứ đọc kĩ.", "Sai thì xem lời giải rồi làm lại ngay chính câu đó.", "Câu từng sai được hỏi lại ở chốt sau, đúng lúc ấy là vững."];
    return l;
  };
  A.TRO = { trongtran: "Trống Trận", vuan: "Vụ án 0 giờ", dua: "Đua thuyền rồng", thuongcang: "Thương cảng", lattranh: "Lật tranh" };
  // Trò ghi chua: true ở San.DS là chưa chơi được trọn trận: không mời ở trang mở phòng (phiên cũ vẫn mở được)
  A.dsTro = () => ((L360.San && L360.San.DS) || []).filter((x) => !x.chua);
  // Tranh của trò (assets/san/<id>-the.webp). Chưa có tệp thì mượn tranh Sân trống đồng, để không ô nào trơn màu
  const coTranh = {};
  A.napTranhTro = () => Promise.all(A.dsTro().map((x) => x.id in coTranh || new Promise((r) => { const i = new Image(); i.onload = () => r((coTranh[x.id] = true)); i.onerror = () => r((coTranh[x.id] = false)); i.src = x.the; })));
  A.anhTro = (id, loai = "the") => (coTranh[id] ? `assets/san/${id}-the.webp` : L360.Canh.anh("sandau", loai));
  A.khu = (m) => {
    if (!m) return "nhip";
    if (m.mode === "thi") return "thi";
    const c = m.cfg || {};
    return A.KHU[c.khu] ? c.khu : c.kc === "dinh" ? "tinh" : "nhip";
  };
  A.tro = (m) => (A.khu(m) === "san" ? (m.cfg || {}).tro || "trongtran" : "");
  // Chủ đề của phiên: phiên mới ghi ở cfg.cd; phiên cũ (cfg.th) được Canh.get ánh xạ sang chủ đề gần nhất của đúng khu
  A.CD0 = { nhip: "sandau", tinh: "hoanglien", san: "sandau", thi: "sandau" };
  A.cd = (m) => {
    const c = (m && m.cfg) || {}, k = A.khu(m), C = L360.Canh, x = C && (c.cd || c.th) ? C.get(c.cd || c.th) : null;
    return x && (k !== "tinh" || x.khu === "tinh") ? x.id : c.cd || A.CD0[k];
  };
  // Tên cách tổ chức một phiên, dùng ở danh sách phiên, báo cáo. x: meta, hoặc một dòng ở arena/idx
  A.tenKhu = (x) => {
    const m = x.cfg ? x : { mode: x.mode, cfg: { khu: x.khu, kc: x.kc, tro: x.tro } }, k = A.khu(m);
    return k === "san" ? A.TRO[A.tro(m)] || A.KHU.san.ten : A.KHU[k].ten;
  };
  /* ---------- Kiểu chơi: cùng một bộ câu trả lời, khác cách hiện lên màn chiếu và cách thắng ---------- */
  // the: nhãn ngắn trên thẻ chọn; nen: nền sau logo; luat: luật chơi đọc cho học sinh
  A.KC = {
    dua: { ten: "Đường đua", mo: "Trả lời đúng và nhanh để bứt lên. Chơi cá nhân, hoặc theo đội trên thuyền rồng.", icon: "🏁", the: ["Cá nhân, đội", "Tốc độ"], nen: ["#FFF3DC", "#FFD9A8"], luat: ["Mỗi câu đúng đưa nhân vật của em tiến lên.", "Trả lời càng nhanh, em chạy càng xa.", "Đúng liên tiếp được thưởng thêm."] },
    keoco: { ten: "Kéo co", mo: "Hai đội so sức trên một sợi dây. Đội nào trả lời tốt hơn, dây nghiêng về đội đó.", icon: "🪢", the: ["2 đội", "Đối đầu"], nen: ["#FCE7F3", "#E9D5FF"], luat: ["Lớp chia thành hai đội.", "Mỗi câu đúng là một lần kéo. Đội ít bạn hơn vẫn công bằng vì tính trung bình.", "Hết giờ, dây ở bên nào thì bên đó thắng."] },
    dat: { ten: "Chiếm đất", mo: "2 đến 6 đội mở rộng lãnh thổ từng ô trên bản đồ.", icon: "🗺️", the: ["Đội", "Chiến lược"], nen: ["#DCFCE7", "#BFDBFE"], luat: ["Mỗi câu đúng góp sức để đội em chiếm thêm ô.", "Hết đất trống thì giành ô của đội đang dẫn đầu.", "Đội có nhiều ô nhất thắng."] },
    xay: { ten: "Xây thành", mo: "Mỗi đội dựng một toà thành. Câu đúng là gạch, thành cao nhất thắng.", icon: "🏯", the: ["Đội", "Bền bỉ"], nen: ["#FFEDD5", "#FED7AA"], luat: ["Mỗi câu đúng là gạch để đội em xây thành.", "Đủ gạch thì thành cao thêm một tầng.", "Đội nào dựng xong mái thành trước, hoặc cao hơn khi hết giờ, đội đó thắng."] },
    trum: { ten: "Đánh trùm", mo: "Cả lớp chung một phe. Mỗi câu đúng là một đòn vào trùm.", icon: "⚔️", the: ["Hợp tác", "Kịch tính"], nen: ["#3B1244", "#7A1F4B"], luat: ["Cả lớp cùng một phe, không ai bị loại.", "Mỗi câu đúng là một đòn đánh.", "Đúng ba câu liền được đòn chí mạng, sát thương gấp rưỡi."] },
    kho: { ten: "Săn kho báu", mo: "Câu đúng mở được rương, trong rương là đá quý lớn nhỏ bất ngờ.", icon: "💎", the: ["Cá nhân", "Bất ngờ"], nen: ["#E0F2FE", "#FEF3C7"], luat: ["Mỗi câu đúng em mở được một rương.", "Trong rương có từ 1 đến 8 viên đá quý.", "Đúng ba câu liền trở lên, mỗi rương thêm 1 viên. Ai nhiều đá quý nhất thắng."] },
    dinh: { ten: "Leo đỉnh", mo: "Không tính nhanh chậm. Làm lại câu sai đến khi cả lớp đạt mục tiêu.", icon: "⛰️", the: ["Hợp tác", "Nắm vững"], nen: ["#CFFAFE", "#A7F3D0"], luat: ["Không tính nhanh chậm, em cứ đọc kĩ.", "Câu sai được làm lại. Sửa đúng thì leo tiếp.", "Cả lớp đạt mục tiêu là chinh phục đỉnh núi."] },
    tranh: { ten: "Mảnh ghép", mo: "Câu đúng lật dần bức tranh bí ẩn do thầy cô chọn.", icon: "🧩", the: ["Hợp tác", "Khám phá"], nen: ["#F3E8FF", "#FBCFE8"], luat: ["Mỗi câu đúng góp phần lật một mảnh ghép.", "Cả lớp cùng đoán bức tranh nói về điều gì."] }
  };
  A.LGO = (k) => `assets/arena/lg-${k}.webp`;
  A.kc = (m) => (m && m.mode === "toc" ? (A.KC[(m.cfg || {}).kc] ? m.cfg.kc : "dua") : "");
  // Kiểu hợp tác: cả lớp cùng thắng, không xếp hạng cá nhân
  A.coop = (m) => ["trum", "dinh", "tranh"].includes(A.kc(m));
  A.TRUM = { vutru: "Quái Ba Mắt", tet: "Lân Quậy", noel: "Người Tuyết Khổng Lồ", fpt: "Siêu Bọ Bug", kinhbac: "Chằn Tinh", trungthu: "Quái Bánh Nướng", bien: "Bạch Tuộc Mực", rung: "Nấm Khổng Lồ", aicap: "Xác Ướp", neon: "Rô-bốt Nhiễu Sóng" };
  A.KHO = { de: 0.45, vua: 0.6, kho: 0.75 };

  /* ---------- Làm sạch nội dung ---------- */
  // Chỉ giữ b, i, u, br – không thuộc tính, không thẻ lạ.
  A.clean = (h) => {
    const d = new DOMParser().parseFromString(`<body>${String(h || "")}</body>`, "text/html");
    const walk = (n) =>
      [...n.childNodes]
        .map((c) => {
          if (c.nodeType === 3) return u.esc(c.nodeValue.replace(/\u00a0/g, " "));
          if (c.nodeType !== 1) return "";
          const t = c.tagName.toLowerCase();
          if (/^(script|style|iframe|object|svg|template)$/.test(t)) return "";
          if (/^(math|mrow|mi|mn|mo|mtext|mspace|mfrac|msup|msub|msubsup|msqrt|mroot|mover|munder|munderover|mtable|mtr|mtd|sup|sub)$/.test(t)) return `<${t}>${walk(c)}</${t}>`;
          if (t === "img") {
            const s = c.getAttribute("src") || "";
            return /^data:image\/(png|jpe?g|gif|webp);base64,[\w+/=]+$/i.test(s) ? `<img src="${s}">` : "";
          }
          const st = c.style || {};
          let x = walk(c);
          if (t === "br") return "<br>";
          if (t === "b" || t === "strong" || /^(bold|[6-9]00)$/.test(st.fontWeight || "")) x = x && `<b>${x}</b>`;
          if (t === "i" || t === "em" || st.fontStyle === "italic") x = x && `<i>${x}</i>`;
          if (t === "u" || /underline/.test(st.textDecoration || st.textDecorationLine || "")) x = x && `<u>${x}</u>`;
          if (/^(div|p|li|tr)$/.test(t)) x = "<br>" + x;
          return x;
        })
        .join("");
    return walk(d.body).replace(/^(<br>)+|(<br>)+$/g, "").trim();
  };
  A.plain = (h) => {
    const d = new DOMParser().parseFromString(String(h || "").replace(/<br>/g, " ").replace(/\[\[\d+\]\]/g, "____"), "text/html");
    return (d.body.textContent || "").replace(/\s+/g, " ").trim();
  };
  /* Tư liệu và đề dài như một đoạn văn: máy học sinh và màn chiếu cùng trải hết bề ngang, dài thì kéo lên xuống trong ô.
     A.DAI_DE: đề dài hơn chừng này chữ cái thì coi như đoạn văn · A.danTren(q): câu dẫn đứng trên tư liệu hay dưới · A.doanVan(html đã làm sạch): mỗi dòng một đoạn, dòng ghi nguồn đẩy sang phải */
  A.DAI_DE = 300;
  // "… sau đây" thì đứng trên, "… trên" thì đứng dưới; không nói rõ thì câu đúng sai đứng trên, câu khác đứng dưới
  A.danTren = (q) => {
    const t = A.plain(q.q).toLowerCase().normalize("NFC"), m = /(?:tư liệu|đoạn|trích|thông tin|văn bản|ngữ liệu|số liệu|nội dung|bảng|bài)[^.?!]{0,50}?\s(trên|sau|dưới)(?!\p{L})/u.exec(t);
    return m ? m[1] !== "trên" : q.type === "tf" || /:\s*$/.test(t);
  };
  A.doanVan = (h) => h.split(/(?:<br>)+/).filter((x) => x.trim()).map((x, k, l) => `<p${k && k === l.length - 1 && /^\(.{4,260}\)\.?$/.test(A.plain(x)) ? ' class="tl-nguon"' : ""}>${x}</p>`).join("");
  // Giữ chuột kéo lên, kéo xuống như trên điện thoại; màn cảm ứng và bàn rê thì trình duyệt tự lo. lop: lớp gắn vào khung lúc đang kéo. Trả về hàm gỡ
  A.keo = (el, khiKeo, lop = "dang-keo") => {
    let y0 = null, s0 = 0, keo = false, v = 0, y1 = 0, t1 = 0, r = 0, tl = 1;
    const xuong = (e) => {
      if (e.pointerType !== "mouse" || e.button || el.scrollHeight <= el.clientHeight + 1 || e.target.closest("button,a,select,input")) return;
      cancelAnimationFrame(r);
      const k = el.getBoundingClientRect();
      tl = k.height / el.offsetHeight || 1; // khung đã co theo cửa sổ
      if (e.clientX > k.left + (el.clientLeft + el.clientWidth) * tl) return; // đang nắm thanh kéo: để trình duyệt lo
      y0 = y1 = e.clientY; s0 = el.scrollTop; keo = false; v = 0; t1 = performance.now();
      window.addEventListener("pointermove", di); window.addEventListener("pointerup", tha); window.addEventListener("pointercancel", tha);
    };
    const di = (e) => {
      if (!e.buttons) return tha(); // đã thả chuột ở ngoài cửa sổ
      if (!keo && Math.abs(e.clientY - y0) < 6) return;
      if (!keo) ((keo = true), el.classList.add(lop));
      const t = performance.now(), dt = Math.max(1, t - t1);
      v = 0.7 * v + 0.3 * ((y1 - e.clientY) / tl / dt); y1 = e.clientY; t1 = t;
      el.scrollTop = s0 + (y0 - e.clientY) / tl;
      khiKeo && khiKeo();
    };
    const tha = () => {
      window.removeEventListener("pointermove", di); window.removeEventListener("pointerup", tha); window.removeEventListener("pointercancel", tha);
      if (!keo) return;
      el.classList.remove(lop);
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
  /* Ô tư liệu o nằm trong khung cha (khung cha có thể có nút nhắc [data-keo]): khung cha mang lớp "con" khi còn chữ ở dưới, "tren" khi đã kéo qua dòng đầu.
     A.oKeo(o, { lop, yen }) → { xem(): tính lại hai lớp, di(điểm ảnh, ngay): kéo đi một đoạn }; gọi lại nhiều lần cho cùng một ô vẫn chỉ gắn một lần */
  A.oKeo = (o, { lop, yen = () => false } = {}) => {
    if (o._keo) return o._keo;
    const xem = () => { const c = o.parentNode, con = o.scrollHeight - o.clientHeight - o.scrollTop; if (c) (c.classList.toggle("con", con > 8), c.classList.toggle("tren", o.scrollTop > 4)); };
    const di = (top, ngay) => o.scrollBy({ top, behavior: ngay || yen() ? "auto" : "smooth" }), nut = o.parentNode.querySelector("[data-keo]");
    o.addEventListener("scroll", xem, { passive: true });
    if (window.ResizeObserver) new ResizeObserver(xem).observe(o); // ô cao thấp theo phần còn lại của màn
    if (nut) nut.addEventListener("click", (e) => (e.stopPropagation(), di(o.clientHeight * 0.8)));
    A.keo(o, null, lop);
    return (o._keo = { xem, di });
  };
  const safeUrl = (x) => (/^(https:\/\/|data:image\/(png|jpe?g|gif|webp|bmp);base64,)/i.test(String(x || "")) ? String(x) : "");
  A.LO = /\[\[(.+?)\]\]/g; // chỗ trống trong câu: [[từ đúng]] ở bản của giáo viên, [[số]] ở bản học sinh
  A.lo = (h) => [...String(h || "").matchAll(A.LO)].map((m) => A.plain(m[1]));
  A.blank = (type = "mcq") => ({ id: u.uid(8), type, q: "", mat: "", opts: type === "essay" || type === "chotrong" || type === "maytu" ? [] : type === "dien" ? [""] : ["", "", "", ""], rs: type === "ghep" ? ["", "", "", ""] : type === "phanloai" ? ["", ""] : [], key: type === "tf" ? "????" : type === "phanloai" ? "?,?,?,?" : "", exp: "", lv: "", tag: "", pt: 1, time: 0, img: "", media: "" });
  A.norm = (q) => {
    const o = Object.assign(A.blank(q.type), q);
    o.opts = Array.isArray(q.opts) ? q.opts.map((x) => x || "") : q.opts ? Object.values(q.opts) : [];
    o.rs = Array.isArray(q.rs) ? q.rs.map((x) => x || "") : q.rs ? Object.values(q.rs) : [];
    o.exps = Array.isArray(q.exps) ? q.exps.map((x) => x || "") : q.exps ? Object.values(q.exps) : [];
    o.warn = q.warn ? Object.values(q.warn) : [];
    if (o.type === "tf") o.key = (String(o.key || "") + "????????").slice(0, o.opts.length);
    return o;
  };
  // Lỗi khiến câu chưa dùng được
  A.problem = (q) => {
    if (!A.plain(q.q) && !A.plain(q.mat) && !q.img) return "Chưa có nội dung câu hỏi";
    if (q.type === "essay" || q.type === "maytu") return "";
    const has = (o) => A.plain(o) || /<img /.test(o);
    if (q.type === "dien") return q.opts.some((o) => A.plain(o)) ? "" : "Chưa có đáp án";
    if (q.type === "ghep" && q.rs.some((o) => !has(o))) return "Có vế phải còn trống";
    if (q.type === "chotrong") {
      const l = A.lo(q.q);
      return !l.length ? "Chưa đánh dấu chỗ trống nào" : l.some((x) => !x) ? "Có chỗ trống chưa có từ" : new Set(l.concat(q.opts.map(A.plain).filter(Boolean))).size < 2 ? "Cần ít nhất 2 từ để kéo, thầy cô thêm từ gây nhiễu" : "";
    }
    if (q.type === "phanloai") return q.rs.length < 2 || q.rs.some((o) => !has(o)) ? "Có nhóm chưa đặt tên" : q.opts.length < 2 || q.opts.some((o) => !has(o)) ? "Có thẻ còn trống" : String(q.key).split(",").length !== q.opts.length || /\?/.test(q.key) ? "Có thẻ chưa chọn nhóm" : "";
    if (q.opts.length < 2 || q.opts.some((o) => !has(o))) return q.type === "tf" ? "Có ý còn trống" : "Có phương án còn trống";
    if (q.type === "tf") return /\?/.test(q.key) ? "Chưa chọn đủ Đúng/Sai cho các ý" : "";
    if (!A.choice(q.type) || q.type === "khaosat") return "";
    const n = String(q.key || "").split(",").filter((x) => x !== "").length;
    return !n ? "Chưa chọn đáp án đúng" : q.type === "mcq" && n > 1 ? "Dạng 1 đáp án nhưng đang chọn nhiều" : "";
  };

  /* ---------- Chấm điểm ---------- */
  const BO = [0, 0.1, 0.25, 0.5, 1];
  // → tỉ lệ đúng 0…1; null = chưa trả lời / chờ chấm tay
  A.ratio = (type, key, v, tfMode) => {
    if (v == null || type === "essay" || A.ks(type)) return null;
    if (type === "dien") {
      const nd = /^~/.test(key), f = (x) => A.fold(x, nd);
      return f(v) !== "" && String(key).replace(/^~/, "").split("|").some((k) => f(k) === f(v)) ? 1 : 0;
    }
    if (/^(ghep|sapxep|phanloai|chotrong)$/.test(type)) {
      const k = String(key).split(","), a = String(v).split(",");
      return k.filter((x, i) => x === a[i]).length / k.length;
    }
    if (type === "tf") {
      const k = String(key);
      const n = [...k].filter((c, i) => c === String(v)[i]).length;
      return tfMode === "deu" || k.length !== 4 ? n / k.length : BO[n];
    }
    const s = (x) => String(x).split(",").filter((y) => y !== "").map(Number).sort((a, b) => a - b).join(",");
    return s(key) === s(v) && s(key) !== "" ? 1 : 0;
  };
  // So đáp án gõ tay: bỏ hoa/thường, khoảng trắng thừa, dấu chấm cuối; 0,5 = 0.5
  A.fold = (x, nd) => {
    let s = String(x == null ? "" : x).normalize("NFC").toLowerCase().replace(/[\s\u00a0]+/g, " ").trim().replace(/[.;,!?]+$/, "").trim();
    if (/^[-+−]?[\d ]*[.,]?\d+$/.test(s)) s = s.replace(/ /g, "").replace("−", "-").replace(",", ".");
    return nd ? s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/g, "d") : s;
  };
  // Câu của giáo viên → phần học sinh thấy (pub) + đáp án (k). Ghép cặp, sắp xếp được xáo trộn tại đây nên thứ tự đúng không lộ.
  A.toPub = (q) => {
    const c = q.opts.map(A.clean), pub = { type: q.type, q: A.clean(q.q), mat: A.clean(q.mat), opts: c, img: q.img || "", media: q.media || "", pt: Number(q.pt) || 1, time: Number(q.time) || 0 };
    if (q.fix) pub.fix = 1;
    if (q.type === "essay" || q.type === "khaosat") return { pub, k: "" };
    if (q.type === "maytu") return (pub.opts = []), { pub, k: "" };
    if (q.type === "dien") return (pub.opts = []), { pub, k: (q.nodau ? "~" : "") + q.opts.map((x) => A.plain(x).replace(/\|/g, "/").replace(/^~/, "")).filter(Boolean).join("|") };
    if (q.type === "phanloai") {
      const p = u.shuffle(c.map((_, i) => i), Math.random() * 1e9), g = String(q.key).split(",");
      return (pub.opts = p.map((i) => c[i])), (pub.rs = q.rs.map(A.clean)), { pub, k: p.map((i) => g[i]).join(",") };
    }
    if (q.type === "chotrong") {
      const l = A.lo(q.q), kho = u.shuffle([...new Set(l.concat(q.opts.map(A.plain).filter(Boolean)))], Math.random() * 1e9);
      let n = 0;
      pub.q = A.clean(q.q).replace(A.LO, () => `[[${++n}]]`);
      pub.opts = kho.map(u.esc);
      if (new Set(l).size < l.length) pub.dup = 1; // có từ điền ở nhiều chỗ: thẻ từ dùng lại được
      return { pub, k: l.map((x) => kho.indexOf(x)).join(",") };
    }
    if (q.type !== "ghep" && q.type !== "sapxep") return { pub, k: String(q.key) };
    const n = c.length, id = c.map((_, i) => i);
    let p = id, g = 0;
    do p = u.shuffle(id, Math.random() * 1e9 + g++); while (n > 1 && p.every((x, i) => x === i) && g < 30);
    if (q.type === "ghep") pub.rs = p.map((i) => A.clean(q.rs[i]));
    else pub.opts = p.map((i) => c[i]);
    return { pub, k: id.map((j) => p.indexOf(j)).join(",") };
  };
  // Dựng lại câu của giáo viên từ dữ liệu phiên
  A.fromPub = (q, k) => {
    const o = A.norm(Object.assign({}, q, { key: k }));
    const ks = String(k).split(",").map(Number);
    if (q.type === "dien") Object.assign(o, { key: "", nodau: /^~/.test(k) ? 1 : 0, opts: String(k).replace(/^~/, "").split("|").map(u.esc) });
    if (q.type === "sapxep") Object.assign(o, { key: "", opts: ks.map((i) => o.opts[i] || "") });
    if (q.type === "ghep") Object.assign(o, { key: "", rs: ks.map((i) => o.rs[i] || "") });
    if (q.type === "chotrong") Object.assign(o, { key: "", q: String(o.q).replace(A.LO, (_, n) => `[[${o.opts[ks[n - 1]] || ""}]]`), opts: o.opts.filter((_, i) => !ks.includes(i)) });
    delete o.dup;
    delete o.h;
    return o;
  };
  /* ---------- Vật phẩm trong trận ----------
     Cứ đúng 2 câu được 1 món; món nào do mã phiên quyết định nên máy học sinh và máy giáo viên tính ra như nhau.
     cfg.pw === 2: luật này. cfg.pw === true: phiên cũ (3 câu trả lời được 1 món, bộ vật phẩm PW1), giữ để điểm các phiên đã chơi không đổi. */
  A.PW = {
    x2: ["Nhân đôi", "Gấp đôi điểm câu này", "×2"],
    bang: ["50:50", "Bỏ bớt phương án sai", "½"],
    khien: ["Sai được chọn lại", "Chọn sai một lần không sao", "↻"],
    lua: ["Cộng 300 điểm", "Đúng câu này được thêm 300 điểm", "+"]
  };
  A.PW1 = { x2: ["Nhân đôi", "Câu này được gấp đôi điểm", "×2"], bang: ["Đóng băng", "Trọn điểm tốc độ, không lo đồng hồ", "❄"], khien: ["Khiên", "Trả lời sai không mất chuỗi", "🛡"], lua: ["Bứt phá", "Trả lời đúng thêm 300 điểm", "+"] };
  A.pwSet = (m) => ((m.cfg || {}).pw === 2 ? A.PW : A.PW1);
  A.PWN = 2; // số câu đúng để được một món
  A.L2 = 500; // lần chọn thứ hai của câu i nằm ở ô 500 + i
  A.L3 = 800; // lần làm lại ở cuối bài của câu đã dùng quyền Chọn lại
  // Khu nhịp độ: ô o thuộc câu nào, và là lần thứ mấy (0: lần đầu, 1: ô 500 + i, 2: ô 800 + i)
  A.cauO = (o) => ((o = Number(o)), o >= A.L3 ? [o - A.L3, 2] : o >= A.L2 ? [o - A.L2, 1] : [o, 0]);
  const pw1 = (code, uid, tr, done) => Array.from({ length: Math.floor(done / 3) }, (_, n) => ["x2", "bang", "khien", "lua"][u.hash(`${code}|${uid}|${tr}|${n}`) % 4]);
  // Bốn món đầu là bốn loại khác nhau rồi mới lặp lại; bộ câu không có câu dùng được 50:50 thì không phát món đó
  A.pwGrant = (code, uid, tr, n, m, co) => {
    if ((m.cfg || {}).pw !== 2) return pw1(code, uid, tr, n);
    const ks = co ? ["x2", "bang", "khien", "lua"] : ["x2", "khien", "lua"];
    return Array.from({ length: Math.floor(n / A.PWN) }, (_, i) => u.shuffle(ks, `${code}|${uid}|${tr}|${Math.floor(i / ks.length)}`)[i % ks.length]);
  };
  // 50:50: phương án cần bỏ được khoá lại; chìa nằm chung với đáp án nên em chưa trả lời câu nào thì không đọc được gì
  const pad = (x, i) => u.hash(`${x}|${i}`) & 63;
  A.goi5 = (q, k, x, i) => {
    if (q.type !== "mcq" || q.opts.length < 3 || q.opts.length > 6) return null;
    const sai = u.shuffle(q.opts.map((_, j) => j).filter((j) => String(j) !== String(k)), Math.random() * 1e9).slice(0, Math.floor(q.opts.length / 2));
    return sai.reduce((s, j) => s | (1 << j), 0) ^ pad(x, i);
  };
  A.mo5 = (q, x, i) => {
    const b = q.h ^ pad(x, i);
    return q.opts.map((_, j) => j).filter((j) => b & (1 << j));
  };
  A.pwLeft = (grant, used) => {
    const l = grant.slice();
    used.forEach((x) => { const i = l.indexOf(x); i >= 0 && l.splice(i, 1); });
    return l;
  };
  A.coins = (r, rank, m, win) => (r.done ? Math.min(300, (win ? 20 : 0) + Math.round(r.items.reduce((s, x) => s + (x.r || 0) * 10, 0)) + (r.done === m.n ? 10 : 0) + (m.mode === "toc" ? [50, 30, 20][rank] || 0 : 0)) : 0);
  /* ---------- Đội ---------- */
  A.TEAMS = [["Rồng Lửa", "#F43F5E", "🐉"], ["Chim Lạc", "#F59E0B", "🪶"], ["Rùa Vàng", "#22C55E", "🐢"], ["Lân Sao", "#3B82F6", "🦁"], ["Hổ Núi", "#8B5CF6", "🐯"], ["Phượng Hoàng", "#EC4899", "🦚"]];
  A.tIcon = (i) => `<img class="tmi" src="assets/arena/doi-${i}.svg" alt="">`; // phù hiệu đội (tools/canh2d/vatphang.js)
  A.team = (i) => (i != null && A.TEAMS[i] ? `<span class="ar-tm" style="--tm:${A.TEAMS[i][1]}">${A.tIcon(i)} ${A.TEAMS[i][0]}</span>` : "");
  // Bảng điểm đội: cộng điểm mọi thành viên, hoặc lấy trung bình khi các đội lệch người
  A.teams = (rows, m) => {
    const c = m.cfg || {}, n = Number(c.team) || 0;
    if (!n) return [];
    const land = A.kc(m) === "dat" ? A.land(rows, m) : null, xay = A.kc(m) === "xay";
    return Array.from({ length: n }, (_, i) => {
      const r = rows.filter((x) => x.ctl.tm === i), sum = r.reduce((s, x) => s + x.game, 0);
      const p = c.teamBy === "tb" ? (r.length ? Math.round(sum / r.length) : 0) : sum;
      return { i, r, p, n: r.length, ten: A.TEAMS[i][0], mau: A.TEAMS[i][1], icon: A.tIcon(i), s: land ? land.count[i] : xay ? A.tang(r, m).k : p };
    }).sort((a, b) => b.s - a.s || b.p - a.p || a.i - b.i);
  };
  A.unit = (m) => ({ dat: " ô", xay: " tầng", kho: " viên" })[A.kc(m)] || "";
  /* ---------- Xây thành: mỗi đội 10 tầng, số gạch cần cho một tầng tính theo sĩ số đội nên đội đông, đội ít vẫn ngang nhau ---------- */
  A.TANG = 10;
  // Số câu có tính điểm (bỏ câu khảo sát, đám mây từ)
  A.nTinh = (rows, m) => (rows[0] && rows[0].items ? rows[0].items.filter((x) => !A.ks(x.type)).length || 1 : m.n);
  A.tang = (r, m) => {
    const need = Math.max(0.5, (r.length * A.nTinh(r, m) * 0.8) / A.TANG), g = r.reduce((s, x) => s + (x.log || x.items).reduce((a, y) => a + (y.r || 0), 0), 0), x = g / need;
    return { k: Math.min(A.TANG, Math.floor(x + 1e-6)), du: x >= A.TANG ? 1 : x - Math.floor(x + 1e-6), xong: x >= A.TANG - 1e-6 };
  };
  /* ---------- Kéo co: -1 dây về hẳn đội đầu, 1 về hẳn đội sau ---------- */
  A.day = (rows, m) => {
    const t = A.teams(rows, m).sort((a, b) => a.i - b.i), [a, b] = [t[0], t[1]].map((x) => (x ? (x.n ? x.r.reduce((s, r) => s + r.game, 0) / x.n : 0) : 0));
    const did = rows.reduce((s, r) => s + r.done, 0) / (rows.length * m.n || 1);
    return { t, d: a + b ? Math.max(-1, Math.min(1, ((b - a) / (a + b)) * (0.8 + 1.7 * did))) : 0 };
  };
  /* ---------- Săn kho báu: rương của mỗi câu đúng có mấy viên do mã phiên quyết định, máy nào tính cũng ra như nhau ---------- */
  A.NGOC = [[1, "Lam ngọc"], [2, "Lục ngọc"], [3, "Hổ phách"], [5, "Thạch anh tím"], [8, "Hồng ngọc"]];
  A.ruong = (code, uid, it) => {
    if (!it || it.r !== 1) return null;
    const h = u.hash(`ruong|${code}|${uid}|${it.i}`) % 100, k = h < 42 ? 0 : h < 70 ? 1 : h < 86 ? 2 : h < 95 ? 3 : 4;
    return { k, n: A.NGOC[k][0] + (it.st >= 3 ? 1 : 0) };
  };
  A.ngoc = (r, code) => (r.log || r.items).reduce((s, x) => { const g = A.ruong(code, r.uid, x); return s + (g ? g.n : 0); }, 0);
  /* ---------- Chiếm đất: bản đồ lục giác. Mọi máy tính ra cùng một bản đồ vì chỉ dựa vào thứ tự các câu trả lời đúng ---------- */
  A.hex = (R) => {
    const c = [];
    for (let q = -R; q <= R; q++) for (let r = Math.max(-R, -q - R); r <= Math.min(R, -q + R); r++) c.push({ q, r, k: `${q},${r}` });
    return c;
  };
  const lands = new WeakMap();
  A.land = (rows, m) => {
    if (lands.has(rows)) return lands.get(rows);
    const n = Math.max(2, Number((m.cfg || {}).team) || 2), R = n > 3 ? 5 : 4, cells = A.hex(R);
    const by = {}, own = {}, base = [], count = Array(n).fill(0), last = [];
    cells.forEach((c) => (by[c.k] = c));
    const xy = (c) => [c.q + c.r / 2, c.r * 0.866];
    const D2 = (a, b) => { const [x, y] = xy(a), [z, w] = xy(b); return (x - z) ** 2 + (y - w) ** 2; };
    const nb = (c) => [[1, 0], [-1, 0], [0, 1], [0, -1], [1, -1], [-1, 1]].map(([a, b]) => by[`${c.q + a},${c.r + b}`]).filter(Boolean);
    for (let i = 0; i < n; i++) {
      const a = Math.PI + (i * 2 * Math.PI) / n, tx = Math.cos(a) * R * 0.86, ty = Math.sin(a) * R * 0.86;
      const c = cells.filter((x) => own[x.k] == null).sort((p, q) => { const [a1, b1] = xy(p), [a2, b2] = xy(q); return (a1 - tx) ** 2 + (b1 - ty) ** 2 - (a2 - tx) ** 2 - (b2 - ty) ** 2; })[0];
      base[i] = c;
      own[c.k] = i;
      count[i] = 1;
    }
    const sz = Array(n).fill(0);
    rows.forEach((r) => r.ctl.tm != null && r.ctl.tm < n && sz[r.ctl.tm]++);
    const avg = rows.length / n || 1, need = Math.max(0.2, (rows.length * m.n * 0.62) / cells.length), acc = Array(n).fill(0);
    const ev = [];
    rows.forEach((r) => r.ctl.tm != null && r.ctl.tm < n && (r.log || r.items).forEach((x) => x.r > 0 && ev.push([x.t, r.uid, r.ctl.tm, x.r])));
    ev.sort((a, b) => a[0] - b[0] || (a[1] < b[1] ? -1 : 1));
    ev.forEach(([t, id, k, w]) => {
      acc[k] += w * (avg / sz[k]);
      while (acc[k] >= need) {
        acc[k] -= need;
        const f = [], e = [];
        cells.forEach((c) => {
          if (own[c.k] === k || !nb(c).some((x) => own[x.k] === k)) return;
          if (own[c.k] == null) f.push(c);
          else if (base[own[c.k]] !== c) e.push(c);
        });
        const c = (f.length ? f : e).sort((a, b) => (f.length ? 0 : count[own[b.k]] - count[own[a.k]]) || D2(a, base[k]) - D2(b, base[k]) || (a.k < b.k ? -1 : 1))[0];
        if (!c) break;
        if (own[c.k] != null) count[own[c.k]]--;
        own[c.k] = k;
        count[k]++;
        last.push([c.k, k, t]);
      }
    });
    const o = { R, cells, own, base, count, last, need };
    lands.set(rows, o);
    return o;
  };
  /* ---------- Đánh trùm, leo đỉnh, mảnh ghép ---------- */
  const hits = (r) => (r.log || r.items).reduce((s, x) => s + (x.r > 0 ? x.r * (x.r === 1 && x.st >= 3 ? 1.5 : 1) : 0), 0);
  A.boss = (rows, m) => {
    const hp = Math.max(1, rows.length * A.nTinh(rows, m) * (A.KHO[(m.cfg || {}).kho] || 0.6)), dmg = rows.reduce((s, r) => s + hits(r), 0);
    return { hp, dmg, left: Math.max(0, 1 - dmg / hp), dead: rows.length > 0 && dmg >= hp - 1e-6 };
  };
  A.hits = hits;
  A.climb = (rows, m) => {
    const g = (Number((m.cfg || {}).goal) || 80) / 100, me = (r) => (r.tinh ? r.tinh.v : r.items.reduce((s, x) => s + (x.r || 0), 0) / A.nTinh([r], m));
    const c = rows.length ? rows.reduce((s, r) => s + me(r), 0) / rows.length : 0;
    return { goal: g, cls: c, me, top: rows.filter((r) => me(r) >= g - 1e-9).length, ok: rows.length > 0 && c >= g - 1e-9 };
  };
  A.puzzle = (rows, m, code) => {
    const N = Number((m.cfg || {}).manh) || 20, sum = rows.reduce((s, r) => s + r.items.reduce((a, x) => a + (x.r || 0), 0), 0), need = Math.max(1, rows.length * A.nTinh(rows, m) * 0.7) / N;
    const k = Math.min(N, Math.floor(sum / need + 1e-6)), ord = u.shuffle(Array.from({ length: N }, (_, i) => i), `manh${code}`);
    return { N, cols: { 12: 4, 20: 5, 30: 6 }[N] || 5, open: new Set(ord.slice(0, k)), k, left: k < N ? Math.max(1, Math.ceil((k + 1) * need - sum)) : 0 };
  };
  // Tên ngắn trên màn chiếu: hai từ cuối của họ tên
  A.short = (n) => {
    const s = String(n || "").trim();
    return s.length <= 9 ? s : s.split(/\s+/).slice(-2).join(" ").slice(0, 14);
  };
  // Vinh danh ngoài ba bạn đứng đầu: mỗi em nhiều nhất một danh hiệu
  A.awards = (rows, m) => {
    const out = [], used = new Set(A.coop(m) || Number((m.cfg || {}).team) ? [] : rows.slice(0, 3).map((r) => r.uid));
    const add = (icon, ten, f, tx, min) => {
      const l = rows.filter((r) => r.done && !used.has(r.uid)).map((r) => [f(r), r]).filter((x) => x[0] != null && x[0] >= min).sort((a, b) => b[0] - a[0]);
      if (l.length) (used.add(l[0][1].uid), out.push({ icon, ten, r: l[0][1], tx: tx(l[0][0], l[0][1]) }));
    };
    const lan1 = (r) => (A.suaCuoi(m) && r.first ? r.first : r).items; // phần làm lại ở cuối bài không tính vào nhanh, bứt phá
    const half = (r) => {
      const l = lan1(r).filter((x) => x.v != null && x.r != null).sort((a, b) => a.t - b.t), h = Math.floor(l.length / 2), av = (a) => a.reduce((s, x) => s + x.r, 0) / a.length;
      return l.length >= 6 ? av(l.slice(h)) - av(l.slice(0, h)) : null;
    };
    add("🔥", "Chuỗi vàng", (r) => r.best, (v) => `${v} câu đúng liên tiếp`, 3);
    add("🛠️", "Sửa sai giỏi", (r) => r.fix || 0, (v) => `sửa đúng ${v} câu`, 1);
    add("🚀", "Bứt phá", half, () => "nửa sau làm tốt hơn hẳn", 0.3);
    add("⚡", "Tia chớp", (r) => { const l = lan1(r).filter((x) => x.r === 1); return l.length >= 3 ? 1e6 / (l.reduce((s, x) => s + x.ms, 0) / l.length + 1) : null; }, (v, r) => { const l = lan1(r).filter((x) => x.r === 1); return `trung bình ${u.round1(l.reduce((s, x) => s + x.ms, 0) / l.length / 1000)} giây mỗi câu đúng`.replace(".", ","); }, 0);
    add("🎯", "Chắc tay", (r) => (r.done >= m.n * 0.8 ? r.acc : null), (v) => `đúng ${v}%`, 70);
    return out.slice(0, 5);
  };
  // Xếp người chưa có đội vào đội đang ít người nhất
  A.teamFill = (rows, n, all) => {
    const c = Array(n).fill(0), o = {};
    if (!all) rows.forEach((r) => r.ctl.tm != null && r.ctl.tm < n && c[r.ctl.tm]++);
    (all ? u.shuffle(rows, Date.now()) : rows).forEach((r) => {
      if (!all && r.ctl.tm != null && r.ctl.tm < n) return;
      const k = c.indexOf(Math.min(...c));
      c[k]++;
      o[r.uid] = k;
    });
    return o;
  };

  /* ---------- Huy hiệu ---------- */
  // Mỗi huy hiệu: tên, màu, hình, cách đạt; f = điều kiện tính ở máy giáo viên khi thưởng xu; t = điều kiện theo tài khoản (đã được máy chủ xác nhận)
  A.BD = {
    td: { ten: "Điểm tuyệt đối", mau: "#F59E0B", mo: "Đúng mọi câu trong một phiên từ 5 câu", f: (r, k, m) => m.n >= 5 && r.ok === m.n },
    c5: { ten: "Chuỗi 5", mau: "#F97316", mo: "Đúng 5 câu liên tiếp", f: (r) => r.best >= 5 && r.best < 10 },
    c10: { ten: "Chuỗi 10", mau: "#DC2626", mo: "Đúng 10 câu liên tiếp", f: (r) => r.best >= 10 },
    nh: { ten: "Tia chớp", mau: "#0EA5E9", mo: "Đúng 5 câu, mỗi câu dùng chưa tới 1/3 thời gian", f: (r, k, m, d) => r.items.filter((x) => x.r === 1 && x.ms && A.limitOf(u.get(d, `q/${x.i}`) || {}, m.cfg) * 1000 > x.ms * 3).length >= 5 },
    qq: { ten: "Quán quân", mau: "#EAB308", mo: "Hạng nhất trong phiên từ 5 bạn", f: (r, k, m, d, n) => m.kind !== "home" && k === 0 && n >= 5 && r.game > 0 },
    bd: { ten: "Bục danh dự", mau: "#A16207", mo: "Hạng nhì hoặc ba trong phiên từ 8 bạn", f: (r, k, m, d, n) => m.kind !== "home" && (k === 1 || k === 2) && n >= 8 && r.game > 0 },
    vm: { ten: "Vượt chính mình", mau: "#10B981", mo: "Làm lại và đạt điểm cao hơn lượt đầu", f: (r) => r.runs.length > 1 && r.runs.slice(1).some((x) => x.fin && x.d10 > r.runs[0].d10) },
    dd: { ten: "Đồng đội", mau: "#8B5CF6", mo: "Đội của em về nhất", f: (r, k, m, d, n, t) => !!t[0] && t.length > 1 && t[0].s > (t[1] || {}).s && t[0].i === r.ctl.tm },
    ns: { ten: "Nộp sớm", mau: "#14B8A6", mo: "Nộp bài về nhà trước hạn ít nhất 1 ngày", f: (r, k, m) => m.kind === "home" && m.end && r.runs[0].fin && m.end - r.runs[0].fin >= 864e5 },
    p1: { ten: "Khởi hành", mau: "#3B82F6", mo: "Nhận xu từ phiên đầu tiên", t: (x) => x.phien >= 1 },
    p10: { ten: "Bền bỉ", mau: "#6366F1", mo: "Nhận xu từ 10 phiên", t: (x) => x.phien >= 10 },
    p50: { ten: "Kỳ cựu", mau: "#9333EA", mo: "Nhận xu từ 50 phiên", t: (x) => x.phien >= 50 },
    d5: { ten: "Biết chọn đồ", mau: "#EC4899", mo: "Có 5 món trong tủ đồ", t: (x) => x.do >= 5 },
    d20: { ten: "Nhà sưu tầm", mau: "#BE185D", mo: "Có 20 món trong tủ đồ", t: (x) => x.do >= 20 }
  };
  A.badge = (id, size = 64, off) => {
    const b = A.BD[id];
    return b ? `<span class="ar-bd ${off ? "off" : ""}" style="width:${size}px"><img src="assets/arena/hh-${id}.svg" alt="${b.ten}${off ? " (chưa đạt)" : ""}" loading="lazy" width="${size}">${off ? `<i aria-hidden="true"><svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.600" stroke-linejoin="round"><path d="M5 11h14v9H5zM8 11V8a4 4 0 0 1 8 0v3"/></svg></i>` : ""}</span>` : "";
  };
  A.badgesOf = (d, rows) => {
    const t = A.teams(rows, d.meta), o = {};
    rows.forEach((r, k) => (o[r.uid] = Object.keys(A.BD).filter((id) => A.BD[id].f && r.done && !(A.coop(d.meta) && /^(qq|bd)$/.test(id)) && A.BD[id].f(r, k, d.meta, d, rows.length, t))));
    return o;
  };
  // Thẻ QR: câu trả lời do máy giáo viên quét được, cất ở ctl/<thẻ>/a; đưa về chỗ của bài làm để dùng chung cách chấm
  A.hyd = (d) => {
    if (!d || !d.meta || !(d.meta.cfg || {}).paper) return d;
    Object.assign(d, { ans: {}, on: {}, done: {} });
    u.entries(d.p).forEach(([id]) => {
      const a = u.get(d, `ctl/${id}/a`) || {};
      d.ans[id] = { 1: a };
      d.on[id] = { t: 1 };
      const l = Math.max(0, ...u.vals(a).map((x) => (x && x.t) || 0));
      if (l && A.isOver(d.meta)) d.done[id] = { 1: l };
    });
    return d;
  };
  // Gọi đều đặn tối đa mỗi ms một lần, kể cả khi dữ liệu đổi liên tục (debounce sẽ bị hoãn mãi khi lớp đông)
  A.every = (f, ms) => {
    let h = 0, last = 0, gap = ms, truoc = 0;
    return () => {
      if (h) return;
      h = setTimeout(() => {
        h = 0;
        const a = performance.now();
        f();
        // Vẽ càng nặng thì càng thưa, để trang luôn bấm được. Lấy lần nhẹ hơn trong hai lần gần nhất: máy khựng một nhịp vì việc khác thì không bắt cả lớp chờ thêm mấy giây
        const t = performance.now() - a;
        gap = Math.min(1500, Math.max(ms, Math.min(t, truoc || t) * 5));
        truoc = t;
        last = Date.now();
      }, Math.max(30, gap - (Date.now() - last)));
    };
  };
  A.limitOf = (q, cfg) => (cfg || {}).tg === "khong" ? 0 : Number(q.time) || Number((cfg || {}).time) || 0;
  // Điểm trò chơi: 60% vì đúng + 40% vì nhanh; chuỗi đúng thưởng thêm.
  A.gamePts = (r, ms, limit, pt, streak) => {
    if (!r) return 0;
    // Quá giờ vẫn được trả lời, nhưng chỉ còn 300 điểm gốc
    const speed = limit ? Math.max(0, 1 - ms / (limit * 1000)) : 0.5;
    return Math.round(r * (limit && ms > limit * 1000 ? 300 : 600 + 400 * speed) * (pt || 1)) + (r === 1 ? Math.min(Math.max(streak - 1, 0), 5) * 50 : 0);
  };
  const openMs = (a, b, pz) => {
    let d = b - a;
    u.vals(pz).forEach((x) => (d -= Math.max(0, Math.min(b, x.b || b) - Math.max(a, x.a))));
    return Math.max(0, d);
  };
  // Tiếp sức cả lớp (state/bo/<mã> = { k: hệ số, t: lúc bật, d: số giây }): câu trả lời trong khoảng đó được nhân điểm
  A.boost = (D, t) => u.vals(u.get(D, "state/bo")).reduce((k, b) => (b && t >= b.t - 400 && t <= b.t + b.d * 1000 + 1500 ? Math.max(k, Number(b.k) || 1) : k), 1);
  A.boostNow = (st, now) => u.vals((st || {}).bo).filter((b) => b && now < b.t + b.d * 1000).sort((a, b) => b.k - a.k)[0] || null;
  /* ---------- Làm lại câu sai ở cuối bài (cfg.sua) ----------
     Học theo nhịp độ, em tự làm: hết lượt đầu thì câu nào chưa đúng quay lại một lần ở cuối bài; sửa đúng được nửa số điểm của câu.
     Câu trả lời lần này nằm ngay trong lượt đó, ở ô 500 + i; câu đã dùng quyền Chọn lại thì ô ấy có rồi, nên nằm ở ô 800 + i. */
  A.suaCuoi = (m) => !!(m && m.mode === "toc" && m.pace !== "gv" && Number(m.show) >= 1 && !m.edit && (m.cfg || {}).sua && A.khu(m) === "nhip");
  A.oSua = (i, daChonLai) => (!daChonLai ? A.L2 + i : i < 200 ? A.L3 + i : null);
  // Phiên có cho sửa câu sai (dưới hình thức nào cũng được): báo cáo tách điểm lần đầu và sau khi sửa
  A.coSua = (m) => A.suaCuoi(m) || !!A.va(m);
  // Tính kết quả một lượt làm. D = dữ liệu phiên: máy giáo viên có đủ cả phòng, máy học sinh chỉ có phần của em. dau: chỉ tính lần trả lời đầu, bỏ phần làm lại ở cuối bài
  A.run = (D, uid, tr, dau) => {
    const m = D.meta, cfg = m.cfg || {};
    const an = u.get(D, `ans/${uid}/${tr}`) || {};
    const st = u.get(D, `st/${uid}/${tr}`) || {};
    const gr = u.get(D, `gr/${uid}/${tr}`) || {};
    const out = { uid, tr, items: [], ok: 0, wrong: 0, done: 0, wait: 0, ks: 0, game: 0, streak: 0, best: 0, sum: 0, max: 0, ms: 0, fin: u.get(D, `done/${uid}/${tr}`) || 0, last: 0, fix: 0 };
    const seq = [];
    let co = false;
    const cham = (it, q, k, a, o = it.i) => {
      const t0 = m.pace === "gv" ? u.get(D, `state/at/${it.i}`) || a.t : st[o] || a.t;
      it.v = a.v;
      it.t = a.t;
      it.ms = openMs(t0, a.t, u.get(D, "state/pz"));
      it.r = q.type === "essay" ? (gr[it.i] != null ? Number(gr[it.i]) : a.v.trim() ? null : 0) : A.ratio(q.type, k.k, a.v, cfg.tf);
      it.lim = A.limitOf(q, cfg) * (Number(u.get(D, `ctl/${uid}/x`)) || 1);
      const extra = Number(u.get(D, `state/more/${it.i}`)) || 0;
      if (cfg.lockQ && it.lim && !A.ks(q.type) && m.mode === "toc" && it.ms > (it.lim + extra) * 1000 + 4000) it.r = 0;
    };
    for (let i = 0; i < m.n; i++) {
      const q = u.get(D, `q/${i}`) || {}, k = u.get(D, `key/${i}`) || {};
      const a = an[i];
      if (q.h != null) co = true;
      const it = { i, type: q.type, v: null, t: 0, ms: 0, r: null, pts: 0, pt: A.ks(q.type) ? 0 : Number(q.pt) || 1 };
      if (a) (cham(it, q, k, a), seq.push([it, q, k]));
      out.items.push(it);
    }
    const pw = cfg.pw && m.mode === "toc" ? u.get(D, `pw/${uid}/${tr}`) || {} : {}, used = [];
    let dung = 0;
    seq.sort((x, y) => x[0].t - y[0].t).forEach(([it, q, k], idx) => {
      let p = pw[it.i];
      if (p && !A.pwLeft(A.pwGrant(D.code || "", uid, tr, cfg.pw === 2 ? dung : idx, m, co), used).includes(p)) p = "";
      if (p) (used.push(p), (it.pw = p));
      const lai = cfg.pw === 2 && p === "khien" && it.r != null && it.r < 1 ? an[A.L2 + it.i] : null;
      if (lai) ((it.v0 = it.v), cham(it, q, k, lai));
      if (it.r === 1 && it.type !== "essay") dung++;
      out.streak = it.r === 1 ? out.streak + 1 : it.type === "essay" || A.ks(it.type) || (p === "khien" && cfg.pw !== 2) ? out.streak : 0;
      out.best = Math.max(out.best, out.streak);
      it.st = out.streak;
      it.pts = A.gamePts(it.r, p === "bang" && cfg.pw !== 2 ? 0 : it.ms, it.lim, it.pt, out.streak);
      if (p === "x2") it.pts *= 2;
      const bo = A.boost(D, it.t);
      if (bo > 1) ((it.bo = bo), (it.pts = Math.round(it.pts * bo)));
      if (p === "lua" && it.r === 1) it.pts += 300;
      out.game += it.pts;
      out.done++;
      out.ms += it.ms;
      out.last = Math.max(out.last, it.t);
      if (it.r == null) A.ks(it.type) ? out.ks++ : out.wait++;
      else if (it.r === 1) out.ok++;
      else out.wrong++;
    });
    out.dung = dung;
    out.used = used;
    // Làm lại câu sai ở cuối bài: kết quả tốt hơn thì lấy; điểm là nửa điểm của lần làm lại, không thấp hơn điểm đã có
    if (!dau && A.suaCuoi(m)) seq.forEach(([it, q, k]) => {
      if (it.r == null || it.r === 1 || it.type === "essay") return;
      const o = an[A.L3 + it.i] ? A.L3 + it.i : A.oSua(it.i, it.pw === "khien"), a = o == null ? null : an[o];
      if (!a) return;
      const x = { i: it.i, type: it.type };
      cham(x, q, k, a, o);
      const diem = Math.round(A.gamePts(x.r, x.ms, x.lim, it.pt, 0) / 2);
      it.sua = 1;
      it.pts0 = it.pts;
      it.t1 = it.t;
      it.t = a.t;
      it.ms += x.ms;
      out.ms += x.ms;
      out.last = Math.max(out.last, a.t);
      if (x.r > it.r) {
        if (x.r === 1) (out.wrong--, out.ok++, out.fix++);
        if (it.v0 == null) it.v0 = it.v;
        it.v = a.v;
        it.r = x.r;
      }
      if (diem > it.pts) ((out.game += diem - it.pts), (it.pts = diem));
    });
    out.items.forEach((it) => ((out.max += it.pt), (out.sum += (it.r || 0) * it.pt)));
    out.d10 = out.max ? Math.round((out.sum / out.max) * 100) / 10 : 0;
    const graded = out.done - out.wait - out.ks;
    out.acc = graded ? Math.round((out.items.reduce((s, x) => s + (x.r || 0), 0) / graded) * 100) : 0;
    return out;
  };
  /* ---------- Vòng làm lại câu sai (cfg.va: 1 = một vòng, 99 = đến khi đúng hết) ----------
     Mỗi vòng là một lượt mới chỉ gồm câu còn sai. Câu đã đúng giữ nguyên; câu sửa đúng được nửa số điểm. */
  A.va = (m) => (m && m.mode === "toc" && m.pace !== "gv" ? (A.khu(m) === "tinh" ? 99 : Number((m.cfg || {}).va) || 0) : 0);
  A.merge = (a, b, m, D) => {
    const o = Object.assign({}, b, { items: [], ok: 0, wrong: 0, done: 0, wait: 0, sum: 0, game: a.game, ms: a.ms, best: Math.max(a.best, b.best), fix: a.fix || 0, log: (a.log || a.items).slice() });
    a.items.forEach((x, i) => {
      const y = b.items[i], keep = x.r === 1 || y.v == null || x.type === "essay" || A.ks(x.type);
      const it = keep ? x : Object.assign({}, y, { pts: Math.round(y.pts / 2) });
      if (!keep) {
        o.game += it.pts;
        o.ms += it.ms;
        if (it.r === 1) o.fix++;
        o.log.push(it);
      }
      o.items.push(it);
      if (it.v != null) (o.done++, it.r == null ? o.wait++ : it.r === 1 ? o.ok++ : o.wrong++);
      o.sum += (it.r || 0) * (Number(u.get(D, `q/${i}/pt`)) || 1);
    });
    o.last = Math.max(a.last, b.last);
    o.d10 = o.max ? Math.round((o.sum / o.max) * 100) / 10 : 0;
    const g = o.done - o.wait;
    o.acc = g ? Math.round((o.items.reduce((s, x) => s + (x.r || 0), 0) / g) * 100) : 0;
    return o;
  };
  /* ---------- Tinh thông ----------
     THEO CHẶNG (cfg.chang, mọi phiên tạo từ 29/12/2026): đề chia thành các chặng đều nhau (A.doan). Trong một chặng, câu sai xuống cuối hàng rồi quay lại, phương án đảo chỗ,
     tới khi đúng; mọi câu của chặng đều đúng thì qua chặng. Đúng một lần là vững. Độ cao = số câu đã đúng / tổng. Qua hết các chặng là lên đỉnh.
     Phần dưới đây là luật của phiên tạo trước ngày đó (không có cfg.chang), giữ nguyên để phiên và báo cáo cũ tính ra đúng như lúc chơi:
     Sai: máy hiện đáp án, lời giải ngắn, rồi CHÍNH CÂU ĐÓ quay lại ngay, đảo phương án ("Lần 2", "Lần 3"…) tới khi đúng.
     Đúng ngay lần đầu là vững. Đúng từ lần 2: đi tiếp, câu ấy được hỏi lại một lần ở chốt kế tiếp ("Kiểm lại"); đúng lúc đó mới vững, sai thì lặp như trên và kiểm lại ở chốt sau nữa.
     Chốt nằm cuối mỗi đoạn (A.doan). Qua chốt khi mọi câu của đoạn đã đúng ít nhất một lần và các câu đến hạn kiểm lại đã đúng.
     Độ cao = (số câu đã đúng ít nhất một lần + số câu vững) / (2 × tổng). Lên đỉnh khi mọi câu vững.
     Mọi lần trả lời nằm chung ở ans/<em>/<lượt>/<ô>, ô = i + n·k: lần thứ k (0, 1, 2…) của câu i.
     Ô chỉ có ba chữ số (0…999); em nào làm quá số ô thì nộp lượt đó rồi mở lượt kế tiếp, A.tinh gộp hết các lượt.
     Phiên Leo đỉnh cũ (mỗi vòng sửa là một lượt, đúng một lần là xong) vẫn tính được bằng đúng hàm này. */
  A.chang = (m) => !!(m && (m.cfg || {}).khu === "tinh" && (m.cfg || {}).chang);
  A.TRAI = [0, 0.25, 0.5, 0.75, 1];
  A.O_MAX = 999;
  A.o = (i, k, n) => i + n * k;
  A.tuO = (o, n) => [Number(o) % n, Math.floor(Number(o) / n)];
  // Mọi lần trả lời của một em, xếp theo giờ: { i, k, o, tr, v, t, r }. r: 0…1, null = không chấm (tự luận, khảo sát) hoặc máy chưa có đáp án
  A.cacLan = (D, uid) => {
    const m = D.meta, cf = m.cfg || {}, moi = cf.khu === "tinh", l = [];
    u.entries(u.get(D, `ans/${uid}`)).forEach(([tr, an]) => u.entries(an).forEach(([o0, a]) => {
      if (!a || a.v == null) return;
      const o = Number(o0), [i, k] = moi ? A.tuO(o, m.n) : A.cauO(o), q = (D.q || {})[i], ky = (D.key || {})[i];
      if (i >= m.n) return;
      const g = u.get(D, `gr/${uid}/${tr}/${i}`);
      const r = !q || A.ks(q.type) ? null : q.type === "essay" ? (g != null ? Number(g) : null) : ky ? A.ratio(q.type, ky.k, a.v, cf.tf) : null;
      l.push({ i, k, o, tr: Number(tr), v: String(a.v), t: Number(a.t) || 0, r });
    }));
    return l.sort((a, b) => a.t - b.t || a.tr - b.tr || a.o - b.o);
  };
  // Câu có tính vững hay không: tự luận, khảo sát, đám mây từ thì chỉ cần làm qua
  A.tinhDuoc = (q) => !q || !(q.type === "essay" || A.ks(q.type));
  // Trạng thái của một câu sau một lần trả lời. 0 chưa làm · 1 đang sai, làm lại ngay · 2 đã sửa đúng, chờ kiểm lại · 3 vững
  const buoc = (tt, r, cu) => (tt === 3 || r == null ? tt : r !== 1 ? 1 : tt === 1 && !cu ? 2 : 3);
  // Nhãn trên khung câu hỏi: "Lần 2", "Kiểm lại" hoặc trống. c: một phần tử của A.tinh(...).cau
  A.nhanTinh = (c) => (!c ? "" : c.tt === 1 ? `Lần ${c.lien + 1}` : c.tt === 2 ? "Kiểm lại" : "");
  // Độ cao để vẽ: p là độ cao thật; sai liền mấy lần thì tụt nhẹ (tối đa ba nấc) nhưng không bao giờ dưới trại gần nhất
  A.doCao = (p, tong, lien = 0, trai = A.TRAI) => (p >= 1 ? 1 : Math.max(trai.filter((x) => x <= p + 1e-9).pop(), p - Math.min(3, lien) * Math.max(0.35 / (tong || 1), 0.012)));
  /* → { tong, dung: số câu đã đúng ít nhất một lần, vung: số câu vững, v: vung/tong, p: độ cao 0…1, vt: độ cao để vẽ, trai: 0…4, lien: sai liên tiếp, ket: câu đang kẹt (sai liền từ hai lần) hoặc null,
         cau: { i: { lan, sai, lien, tt, dung, vung } }, con: [câu từng sai chưa vững], chua: số câu chưa làm lần nào, sua: số câu sai đã sửa đúng, lai: tổng số lần phải làm lại, dinh, luc, kq: mọi lần trả lời } */
  A.tinh = (D, uid) => {
    const n = D.meta.n, chang = A.chang(D.meta), cu = chang || (D.meta.cfg || {}).khu !== "tinh", kq = A.cacLan(D, uid), cau = {}, out = { tong: 0, dung: 0, vung: 0, lien: 0, sua: 0, lai: 0, luc: 0, kq, cau, con: [], ket: null };
    for (let i = 0; i < n; i++) if (A.tinhDuoc((D.q || {})[i])) out.tong++;
    kq.forEach((x) => {
      const c = cau[x.i] || (cau[x.i] = { lan: 0, sai: 0, lien: 0, tt: 0, dung: false, vung: false }), q = (D.q || {})[x.i];
      c.lan++;
      if (!A.tinhDuoc(q)) return void ((c.tt = 3), (c.dung = c.vung = true));
      if (c.tt === 3 || x.r == null) return;
      c.tt = buoc(c.tt, x.r, cu);
      if (c.tt === 1) return void (c.sai++, c.lien++, out.lien++, out.lai++, (c.t = x.t));
      if (!c.dung) ((c.dung = true), out.dung++);
      c.lien = out.lien = 0;
      if (c.tt === 3) { c.vung = true; out.vung++; if (out.vung >= out.tong) out.luc = x.t; }
    });
    const so = Object.keys(cau).map(Number);
    out.con = so.filter((i) => cau[i].sai && !cau[i].vung).sort((a, b) => cau[a].t - cau[b].t);
    out.sua = so.filter((i) => cau[i].sai && cau[i].dung && cau[i].tt > 1).length;
    out.ket = out.con.filter((i) => (cu ? cau[i].sai : cau[i].lien) >= 2).pop();
    if (out.ket == null) out.ket = null;
    out.chua = n - so.length;
    out.v = out.tong ? out.vung / out.tong : 0;
    out.p = out.tong ? (out.dung + out.vung) / (2 * out.tong) : 0;
    out.dinh = out.tong > 0 && out.vung >= out.tong;
    if (chang) { // số chặng đã qua: các chặng làm lần lượt nên chỉ cần đếm số câu đã đúng
      const xong = so.filter((i) => cau[i].tt === 3).length, qua = A.mocChang(n).filter((x) => x <= xong);
      out.trai = qua.length - 1;
      out.vt = A.doCao(out.p, out.tong, out.lien, qua.map((x) => Math.min(out.p, x / n)));
      return out;
    }
    out.vt = A.doCao(out.p, out.tong, out.lien);
    out.trai = A.TRAI.filter((x) => x <= out.p + 1e-9).length - 1;
    return out;
  };
  /* ---------- Năm bậc khoa bảng của khu Tinh thông ---------- chia theo phần câu đã vững, đi từ sĩ tử vác lều chõng tới trạng nguyên. Xếp từ bậc cao xuống bậc thấp */
  A.BAC = [
    { ten: "Trạng nguyên", tu: 1, nho: "Lên tới đỉnh", mau: "#FFD15C", ve: '<path d="M10.200 13.800C10.400 8.200 12.600 4 16 4s5.600 4.200 5.800 9.800A11 11 0 0 0 16 12.200a11 11 0 0 0-5.800 1.600z"/><path d="M7.200 25.500c0-6.600 3.700-11.200 8.800-11.200s8.800 4.600 8.800 11.200a1.500 1.500 0 0 1-1.500 1.500H8.700a1.500 1.500 0 0 1-1.500-1.500z"/><path d="M6.600 19.600C4.700 17 1.900 16.200.8 17.500c-1.200 1.500.9 4 4.900 5zM25.400 19.600c1.900-2.600 4.700-3.400 5.800-2.100 1.200 1.500-.9 4-4.900 5z"/><circle fill="#14121C" cx="16" cy="20.600" r="2.300"/>' },
    { ten: "Tiến sĩ", tu: 0.75, nho: "Vững từ 75%", mau: "#7BE3BE", ve: '<path d="M16 2.500l4.200 3.200H11.800z"/><path d="M4 10.300c2.700-.4 5-1.900 6.300-3.800h11.400c1.300 1.900 3.600 3.400 6.300 3.800l-.6 1.700H4.600z"/><path fill-rule="evenodd" d="M7.500 13.200h17v7.600h-17zM16 14.300a2.700 2.700 0 1 0 0 5.400 2.700 2.700 0 0 0 0-5.400z"/><path d="M7.500 22h3.400v7H7.500zM21.100 22h3.400v7h-3.400zM13.300 22h1.900v7h-1.900zM16.800 22h1.900v7h-1.900z"/>' },
    { ten: "Cử nhân", tu: 0.5, nho: "Vững từ 50%", mau: "#8FCBFF", ve: '<rect x="8" y="8" width="16" height="16"/><rect x="5" y="4.500" width="22" height="5" rx="2.500"/><rect x="5" y="22.500" width="22" height="5" rx="2.500"/><path fill="none" stroke="#14121C" stroke-width="1.800" stroke-linecap="round" d="M12 13.200h8M12 16h8M12 18.800h5"/>' },
    { ten: "Tú tài", tu: 0.25, nho: "Vững từ 25%", mau: "#D9BEFF", ve: '<path d="M26.600 5.400c1 1 1 2.500 0 3.500L15.800 19.700l-3.500-3.500L23.100 5.400c1-1 2.500-1 3.500 0z"/><path d="M11.200 17.300l3.500 3.500c-.5 3-3.600 6.300-10.200 6.700.4-6.600 3.700-9.700 6.700-10.200z"/>' },
    { ten: "Sĩ tử", tu: 0, nho: "Mới lên đường", mau: "#EBD9BE", ve: '<path d="M16 5.500L29 25a1.300 1.300 0 0 1-1.100 2H20.500L16 17.500 11.500 27H4.100A1.300 1.300 0 0 1 3 25z"/><path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" d="M16 5.800V2.800"/>' }
  ];
  A.bac = (t) => (!t || !t.tong ? A.BAC.length - 1 : A.BAC.findIndex((b) => t.vung / t.tong >= b.tu - 1e-9));
  A.bacIc = (i, cls = "") => `<svg class="bac ${cls}" viewBox="0 0 32 32" fill="currentColor" style="color:${A.BAC[i].mau}" aria-hidden="true">${A.BAC[i].ve}</svg>`;
  // Chia đề thành các đoạn đều nhau: 4 đến 6 đoạn, đề dưới 8 câu thì 2 hoặc 3
  A.soDoan = (n) => (n < 2 ? 1 : n < 6 ? 2 : n < 8 ? 3 : n < 16 ? 4 : n < 25 ? 5 : 6);
  A.doan = (ord) => { const n = ord.length, s = A.soDoan(n); return Array.from({ length: s }, (_, j) => ord.slice(Math.round((j * n) / s), Math.round(((j + 1) * n) / s))); };
  A.mocChang = (n) => { const s = A.soDoan(n); return Array.from({ length: s + 1 }, (_, j) => Math.round((j * n) / s)); }; // [0, số câu tới hết chặng 1, …, n]
  // Lịch của Tinh thông theo chặng, cùng khuôn với A.lichTinh. sai: số câu của chặng đang chờ làm lại
  const lichChang = (ord, kq, D) => {
    const doan = A.doan(ord), hang = doan.map((d) => d.slice()), cho = {};
    doan.forEach((d, j) => d.forEach((i) => (cho[i] = j)));
    kq.forEach((x) => {
      const h = hang[cho[x.i]], p = h ? h.indexOf(x.i) : -1;
      if (p < 0) return;
      const tinh = A.tinhDuoc(u.get(D, `q/${x.i}`));
      if (tinh && x.r == null) return;
      h.splice(p, 1);
      if (tinh && x.r !== 1) h.push(x.i);
    });
    let s = 0;
    while (s < doan.length && !hang[s].length) s++;
    const d = doan[s] || [], da = new Set(kq.map((x) => x.i));
    return { hang: hang.slice(s).flat(), doan: s, tong: doan.length, xong: d.length - (hang[s] || []).length, cua: d.length, kiem: [], sai: (hang[s] || []).filter((i) => da.has(i)).length, cau: d };
  };
  /* Lịch làm bài của một em. ord: thứ tự lượt đầu; kq: các lần trả lời theo giờ (A.tinh(...).kq). Máy nào tính cũng ra như nhau nên tải lại trang vẫn đúng chỗ.
     → { hang: [câu còn phải làm, phần tử đầu là câu tiếp theo], doan: đang ở đoạn mấy (0…tong; bằng tong là chặng cuối, chỉ còn câu kiểm lại), tong: số đoạn, xong: số câu của đoạn đã đúng, cua: số câu của đoạn, kiem: [câu đang chờ kiểm lại] } */
  A.lichTinh = (ord, kq, D) => {
    if (D && A.chang(D.meta)) return lichChang(ord, kq, D);
    const doan = A.doan(ord), S1 = doan.length, tt = {}, han = {}, thu = {}, co = new Set(ord);
    let s = 0, dem = 0;
    const con = () => ord.some((i) => (tt[i] || 0) < 3), het = () => (s >= S1 || doan[s].every((i) => (tt[i] || 0) > 1)) && !ord.some((i) => tt[i] === 1 || (tt[i] === 2 && han[i] <= s));
    const qua = () => { while (con() && het()) s++; };
    kq.forEach((x) => {
      if (!co.has(x.i)) return;
      const cu = tt[x.i] || 0, moi = A.tinhDuoc(u.get(D || {}, `q/${x.i}`)) ? buoc(cu, x.r) : 3;
      tt[x.i] = moi;
      if (moi === 2) ((han[x.i] = s + 1), (thu[x.i] = dem++)); // sửa đúng rồi: hẹn kiểm lại ở chốt sau
      qua();
    });
    const kiem = ord.filter((i) => tt[i] === 2).sort((a, b) => han[a] - han[b] || thu[a] - thu[b]), hang = ord.filter((i) => tt[i] === 1);
    const cuoi = Math.max(S1, ...kiem.map((i) => han[i]));
    for (let k = s; k <= cuoi; k++) hang.push(...(doan[k] || []).filter((i) => !tt[i]), ...kiem.filter((i) => (k === s ? han[i] <= s : han[i] === k)));
    const d = doan[s] || [];
    return { hang, doan: Math.min(s, S1), tong: S1, xong: d.filter((i) => (tt[i] || 0) > 1).length, cua: d.length, kiem };
  };
  A.hangTinh = (ord, kq, D) => A.lichTinh(ord, kq, D).hang;
  // Đưa kết quả Tinh thông về cùng khuôn với một lượt làm thường, để bảng, báo cáo, tải Excel dùng chung
  const dongTinh = (D, uid) => {
    const m = D.meta, first = A.run(D, uid, 1), T = A.tinh(D, uid), tr = u.get(D, `p/${uid}/try`) || 1;
    const o = Object.assign({}, first, { tr, items: [], ok: 0, wrong: 0, done: 0, wait: 0, ks: 0, sum: 0, game: 0, ms: 0, fix: T.sua, tinh: T, fin: T.dinh ? u.get(D, `done/${uid}/${tr}`) || T.luc : u.get(D, `done/${uid}/${tr}`) || 0, last: 0 });
    first.items.forEach((x) => {
      const l = T.kq.filter((y) => y.i === x.i), c = l.find((y) => y.r === 1) || l[l.length - 1];
      const it = !l.length ? x : c === l[0] ? Object.assign({}, x) : Object.assign({}, x, { v0: x.v, v: c.v, t: c.t, r: c.r, pts: c.r === 1 ? Math.round(A.toiDa(u.get(D, `q/${x.i}`) || {}, m) / 2) : 0 });
      it.lan = l.length;
      // Thời gian của câu: cộng mọi lần làm
      if (l.length > 1) it.ms = l.reduce((s, y) => s + Math.min(600000, Math.max(0, y.t - (u.get(D, `st/${uid}/${y.tr}/${y.o}`) || y.t))), 0);
      o.items.push(it);
      if (it.v == null) return;
      o.done++;
      o.ms += it.ms;
      o.game += it.pts;
      o.last = Math.max(o.last, it.t);
      if (it.r == null) A.ks(it.type) ? o.ks++ : o.wait++;
      else (it.r === 1 ? o.ok++ : o.wrong++, (o.sum += it.r * it.pt));
    });
    o.d10 = o.max ? Math.round((o.sum / o.max) * 100) / 10 : 0;
    const g = o.done - o.wait - o.ks;
    o.acc = g ? Math.round((o.items.reduce((s, x) => s + (x.r || 0), 0) / g) * 100) : 0;
    o.first = first;
    return o;
  };

  /* ---------- Thanh điểm tối đa ----------
     Cả thanh là số điểm cao nhất có thể đạt. Mỗi câu là một đoạn rộng theo điểm tối đa của câu; trong đoạn, phần xanh dài theo điểm em đạt, câu sai là đoạn đỏ. */
  A.toiDa = (q, m) => (A.ks(q.type) ? 0 : Math.round((A.limitOf(q, (m || {}).cfg) ? 1000 : 800) * (Number(q.pt) || 1)));
  /* r: một dòng của A.board → { max, dat: điểm đạt (không kể thưởng chuỗi), p: dat/max, doan: [{ i, w, p, k }], con }
     w: bề rộng đoạn (tổng các w cộng con = 1), p: phần đạt trong đoạn (0…1), k: "d" đúng, "m" đúng một phần, "s" sai, "c" chờ chấm. Đoạn xếp theo thứ tự em trả lời. */
  A.thanh = (r, D) => {
    const m = D.meta, mx = r.items.map((x) => A.toiDa((D.q || {})[x.i] || {}, m)), max = mx.reduce((a, b) => a + b, 0) || 1;
    const doan = r.items.filter((x) => x.v != null && mx[x.i]).sort((a, b) => (a.t1 || a.t) - (b.t1 || b.t) || a.i - b.i).map((x) => ({ i: x.i, w: mx[x.i] / max, p: x.r ? Math.max(0.08, Math.min(1, (x.pts || 0) / mx[x.i])) : 0, k: x.r == null ? "c" : x.r === 1 ? "d" : x.r > 0 ? "m" : "s" }));
    const dat = doan.reduce((s, x) => s + x.p * x.w, 0);
    return { max, dat: Math.round(dat * max), p: dat, doan, con: Math.max(0, 1 - doan.reduce((s, x) => s + x.w, 0)) };
  };
  // Cả lớp: phần câu đúng, phần câu sai trên tổng số câu phải làm; p: tỉ lệ đúng trên các câu đã trả lời (null khi chưa ai trả lời)
  A.caLop = (rows, m) => {
    let d = 0, s = 0, n = 0;
    rows.forEach((r) => r.items.forEach((x) => (A.ks(x.type) ? 0 : (n++, x.v != null && x.r != null && ((d += x.r), (s += 1 - x.r))))));
    return { dung: n ? d / n : 0, sai: n ? s / n : 0, p: d + s ? Math.round((d / (d + s)) * 100) : null, xong: rows.filter((r) => r.fin).length };
  };
  // Phần trăm bài đã nắm, tính trên TẤT CẢ câu của phiên (câu chưa làm tính là chưa nắm)
  A.phanTram = (r) => Math.round((r.d10 || 0) * 10);
  /* Tình trạng của một em: xong, roi (đang rời màn hình), mat (mất kết nối), lam (đang làm). lau: số mili giây ở tình trạng đó */
  A.tinhTrang = (r, m) => {
    const now = S().now(), v = r.viol[r.viol.length - 1];
    if (r.fin) return { k: "xong", lau: now - r.fin };
    if (v && !v.back && now - v.t < 3 * 36e5) return { k: "roi", lau: now - v.t };
    return { k: r.on || (m.cfg || {}).paper || L360.isLocal ? "lam" : "mat", lau: 0 };
  };
  // Hai em trùng tên: em vào sau được thêm số, "Nguyễn An (2)". Máy nào tính cũng ra như nhau
  A.soTen = (D) => {
    const c = {}, o = {}, m = D.meta;
    if (m.ls || (m.cfg || {}).paper) return o;
    u.entries(D.p).sort((a, b) => (a[1].at || 0) - (b[1].at || 0) || (a[0] < b[0] ? -1 : 1)).forEach(([id, p]) => {
      const k = String((p || {}).name || "").normalize("NFC").toLowerCase().replace(/\s+/g, " ").trim();
      if ((c[k] = (c[k] || 0) + 1) > 1) o[id] = c[k];
    });
    return o;
  };

  // Mỗi học sinh một dòng: lượt tốt nhất (bài về nhà nhiều lượt) hoặc lượt đang làm.
  A.board = (D) => {
    const m = D.meta, khu = A.khu(m), va = A.va(m), so = A.soTen(D), moi = khu === "tinh" && (m.cfg || {}).khu === "tinh", gio = S().now();
    const rows = u.entries(D.p).map(([uid, p]) => {
      const runs = [];
      if (moi) runs.push(dongTinh(D, uid));
      else for (let t = 1; t <= (p.try || 1); t++) runs.push(va && t > 1 ? A.merge(runs[t - 2], A.run(D, uid, t), m, D) : A.run(D, uid, t));
      const cur = runs[runs.length - 1], bk = u.get(D, `back/${uid}`) || {}, on = u.get(D, `on/${uid}`) || {};
      const vi = u.entries(u.get(D, `viol/${uid}`)).map(([id, x]) => Object.assign({ id, back: bk[id] }, x)).sort((x, y) => x.t - y.t);
      // Phiên cũ có lượt chơi giữa các câu: máy em gửi điểm chơi, có trần theo số câu đã làm
      const gc = ((x, y) => (x && (!y || x.p >= y.p) ? { s: Number(x.s) || 0, p: Number(x.p) || 0 } : y))(on.g, ((v) => (v ? { s: Number(v.split(",")[0]) || 0, p: Number(v.split(",")[1]) || 0 } : null))(String(u.get(D, `ctl/${uid}/d`) || "")));
      const bg = va ? cur : m.mode === "toc" ? runs.slice().sort((x, y) => y.game - x.game)[0] : runs.slice().sort((x, y) => y.d10 - x.d10 || y.done - x.done)[0];
      const gp = gc && !moi ? Math.min(gc.p, 600 * Math.ceil((bg.done + 1) / 2)) : 0, duoi = so[uid] ? ` (${so[uid]})` : "", hien = A.show(m, uid, p);
      return Object.assign({ again: va ? 0 : (p.try || 1) - 1 }, bg, gc && !moi ? { gs: gc.s, gp, game: bg.game + gp } : {}, va && !moi ? { first: runs[0] } : A.suaCuoi(m) ? { first: A.run(D, uid, bg.tr, true) } : {}, khu === "tinh" && !moi ? { tinh: A.tinh(D, uid) } : {}, { p, runs, cur, viol: vi, on: on.h && gio - on.t > 100000 ? 0 : on.t || 0, ctl: u.get(D, `ctl/${uid}`) || {}, name: p.name + duoi, show: (m.cfg || {}).anon ? hien : hien + duoi, so: so[uid] || 0 });
    });
    const by = khu === "tinh" ? (x, y) => y.tinh.p - x.tinh.p || (x.tinh.luc || 9e15) - (y.tinh.luc || 9e15) || y.done - x.done : m.mode === "toc" ? (x, y) => y.game - x.game || x.last - y.last : (x, y) => y.d10 - x.d10 || x.ms - y.ms;
    return rows.sort((x, y) => by(x, y) || x.name.localeCompare(y.name, "vi"));
  };
  A.byQuestion = (D, rows) => {
    const out = [];
    for (let i = 0; i < D.meta.n; i++) {
      const q = A.norm(u.get(D, `q/${i}`) || {});
      const c = { i, q, key: u.get(D, `key/${i}/k`) || "", n: 0, tl: 0, ks: A.ks(q.type), ok: 0, sum: 0, sum2: 0, ms: 0, cnt: q.opts.map(() => 0) }; // tl: số em đã trả lời; n: số bài có chấm đúng sai
      rows.forEach((r) => {
        // Có vòng làm lại: thống kê theo lần trả lời đầu tiên để thấy đúng chỗ học sinh vướng; sum2 là sau khi sửa
        const it = (r.first || r).items[i];
        if (!it || it.v == null) return;
        c.tl++;
        if (c.ks) {
          if (q.type === "khaosat") it.v !== "" && c.cnt[it.v]++;
          else [...new Set(String(it.v).split("|").map((x) => x.normalize("NFC").replace(/\s+/g, " ").trim()).filter(Boolean))].forEach((x) => { const k = x.toLowerCase(), g = (c.goc = c.goc || {}); if (A.badName(x)) return; if (!g[k]) g[k] = { w: x, n: 0 }; else if (g[k].w === k && x !== k) g[k].w = x; g[k].n++; }); // cùng một từ dù viết hoa hay thường; giữ cách viết có chữ hoa
          return;
        }
        c.sum2 += r.items[i].r || 0;
        c.n++;
        c.ms += it.ms;
        c.sum += it.r || 0;
        if (it.r === 1) c.ok++;
        if (q.type === "tf") [...it.v].forEach((x, j) => x === "1" && c.cnt[j]++);
        else if (q.type === "dien") it.v.trim() && ((c.tx = c.tx || {})[it.v.trim()] = (c.tx[it.v.trim()] || 0) + 1);
        else if (A.choice(q.type)) it.v.split(",").forEach((x) => x !== "" && c.cnt[x]++);
      });
      out.push(c);
    }
    return out;
  };
  // Phương án nhiễu bị chọn nhiều nhất
  A.distractor = (c) => {
    if (!/^(mcq|multi)$/.test(c.q.type)) return -1;
    const k = c.key.split(",").map(Number);
    let b = -1;
    c.cnt.forEach((n, i) => !k.includes(i) && n && (b < 0 || n > c.cnt[b]) && (b = i));
    return b;
  };

  /* ---------- Tên ẩn danh, lọc tên ---------- */
  const T1 = ["Sao Chổi", "Vệ Tinh", "Tinh Vân", "Thiên Hà", "Hoả Tiễn", "Tàu Con Thoi", "Nhật Thực", "Cực Quang", "Hành Tinh", "Phi Thuyền", "Mặt Trăng", "Ngân Hà"];
  const T2 = ["Xanh", "Tím", "Vàng", "Bạc", "Đỏ", "Lam", "Hồng", "Trắng"];
  A.alias = (uid) => {
    const h = u.hash(String(uid));
    const n = typeof h === "number" ? Math.abs(h) : parseInt(String(h).slice(0, 7), 36) || 0;
    return `${T1[n % T1.length]} ${T2[Math.floor(n / 13) % T2.length]} ${(Math.floor(n / 101) % 90) + 10}`;
  };
  // Làm lại lần thứ n: n sao cạnh tên
  A.star = (n) => (n > 0 ? `<span class="ar-star" title="Làm lại ${n} lần">★${n > 1 ? n : ""}</span>` : "");
  A.EM0 = { tim: "❤️", cuoi: "😂", vo: "👏", lua: "🔥", wow: "😮", sao: "🌟", hoa: "🌸", co: "🎉" };
  A.EM = Object.fromEntries(Object.keys(A.EM0).map((k) => [k, `<img src="assets/arena/em-${k}.svg" alt="${{ tim: "Yêu thích", cuoi: "Cười", vo: "Vỗ tay", lua: "Bùng cháy", wow: "Ngạc nhiên", sao: "Ngôi sao", hoa: "Hoa đào", co: "Cổ vũ" }[k]}">`]));
  A.show = (m, uid, p) => ((m.cfg || {}).anon ? A.alias(uid) : (p || {}).name || "");
  const BAD = /(^|[^a-z])(dit me|ditme|du ?ma|dkm|dcm|vcl|vkl|clm|buoi|fuck\w*|shit|bitch|dick|sex|oc cho|khon nan|suc vat)([^a-z]|$)/;
  const BADVN = /(địt|đụ má|đéo|lồn|buồi|cặc|con đĩ|óc chó|khốn nạn|súc vật|chó chết|mẹ mày|bố mày)/i;
  // Tên có dấu (VD "Bưởi") chỉ so với danh sách có dấu để không bắt nhầm.
  A.badName = (n) => {
    const s = String(n || "").normalize("NFC");
    return BADVN.test(s) || (!/[À-ỹĐđ]/.test(s) && BAD.test(s.toLowerCase().replace(/[._*]/g, "")));
  };

  /* ---------- Nhân vật gốc (SVG tự vẽ) ---------- */
  const E2 = (x1, x2, y, r = 3.4, c = "#0B1020") => `<circle cx="${x1}" cy="${y}" r="${r}" fill="${c}"/><circle cx="${x2}" cy="${y}" r="${r}" fill="${c}"/><circle cx="${x1 + 1}" cy="${y - 1.2}" r="1.1" fill="#fff"/><circle cx="${x2 + 1}" cy="${y - 1.2}" r="1.1" fill="#fff"/>`;
  const SM = (y, w = 7) => `<path d="M${32 - w} ${y}q${w} ${w * 0.8} ${w * 2} 0" fill="none" stroke="#0B1020" stroke-width="2.4" stroke-linecap="round"/>`;
  const AV = {
    phihanh: ["Phi hành gia", "#3B82F6", `<rect x="14" y="44" width="36" height="18" rx="9" fill="#E8EEF9"/><circle cx="32" cy="30" r="20" fill="#F8FAFF"/><rect x="17" y="20" width="30" height="21" rx="10" fill="#16264A"/><path d="M21 26q4-4 10-4" stroke="#7DD3FC" stroke-width="2.4" fill="none" stroke-linecap="round"/><circle cx="26" cy="32" r="2.6" fill="#22D3EE"/><circle cx="38" cy="32" r="2.6" fill="#22D3EE"/><rect x="28" y="50" width="8" height="6" rx="2" fill="#F43F5E"/>`],
    robot: ["Robot Bíp", "#22D3EE", `<path d="M32 12V6" stroke="#CFE8FF" stroke-width="3"/><circle cx="32" cy="6" r="3.6" fill="#FACC15"/><rect x="13" y="13" width="38" height="30" rx="10" fill="#CFE8FF"/><rect x="18" y="19" width="28" height="17" rx="7" fill="#0B1B36"/><rect x="23" y="24" width="5" height="7" rx="2.4" fill="#22D3EE"/><rect x="36" y="24" width="5" height="7" rx="2.4" fill="#22D3EE"/><rect x="19" y="46" width="26" height="14" rx="6" fill="#9CC9F5"/><circle cx="32" cy="53" r="3" fill="#F43F5E"/>`],
    tinhlinh: ["Trợ lí Lumi", "#8B5CF6", `<circle cx="32" cy="34" r="19" fill="#C4B5FD"/><circle cx="32" cy="34" r="19" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="2"/><ellipse cx="32" cy="36" rx="29" ry="7" fill="none" stroke="#22D3EE" stroke-width="2.6" transform="rotate(-18 32 36)"/>${E2(26, 38, 31)}${SM(39, 5)}`],
    meo: ["Mèo Sao", "#F59E0B", `<path d="M14 26 16 8l12 9zM50 26 48 8 36 17z" fill="#FDBA74"/><ellipse cx="32" cy="33" rx="21" ry="19" fill="#FDBA74"/><ellipse cx="32" cy="41" rx="10" ry="7" fill="#FFF3E0"/>${E2(24, 40, 31)}<path d="M29.5 38h5L32 41z" fill="#E11D48"/><path d="M8 36h9M8 42l9-2M56 36h-9M56 42l-9-2" stroke="#fff" stroke-width="1.8"/>`],
    aliens: ["Bạn Xanh", "#22C55E", `<path d="M22 16 16 5M42 16 48 5" stroke="#86EFAC" stroke-width="3" stroke-linecap="round"/><circle cx="16" cy="5" r="3.4" fill="#FACC15"/><circle cx="48" cy="5" r="3.4" fill="#FACC15"/><path d="M32 12c14 0 21 9 21 19S43 57 32 57 11 41 11 31s7-19 21-19z" fill="#86EFAC"/><ellipse cx="24" cy="32" rx="5.4" ry="7.4" fill="#0B1020"/><ellipse cx="40" cy="32" rx="5.4" ry="7.4" fill="#0B1020"/><circle cx="26" cy="29" r="1.8" fill="#fff"/><circle cx="42" cy="29" r="1.8" fill="#fff"/>${SM(45, 5)}`],
    hanhtinh: ["Thổ Tinh Nhí", "#EC4899", `<circle cx="32" cy="32" r="18" fill="#F9A8D4"/><path d="M15 27q17 8 34 0" stroke="#EC4899" stroke-opacity=".5" stroke-width="3" fill="none"/><ellipse cx="32" cy="34" rx="29" ry="8" fill="none" stroke="#FDE68A" stroke-width="4" transform="rotate(-14 32 34)"/>${E2(26, 38, 28)}${SM(36, 5)}`],
    tenlua: ["Tên Lửa Tí", "#F43F5E", `<path d="M32 4c10 8 13 19 13 30v10H19V34C19 23 22 12 32 4z" fill="#F1F5F9"/><path d="M32 4c5 4 8.500 9 10.500 14h-21C23.500 13 27 8 32 4z" fill="#F43F5E"/><path d="M19 34 9 46v7l10-6zM45 34l10 12v7l-10-6z" fill="#F43F5E"/><path d="M25 46h14l-7 16z" fill="#FACC15"/>${E2(27, 37, 30, 3)}${SM(36, 4)}`],
    cu: ["Cú Đêm", "#6366F1", `<path d="M13 14l10 5h18l10-5-3 14v14c0 10-7 17-16 17s-16-7-16-17V28z" fill="#A5B4FC"/><circle cx="23.500" cy="30" r="9" fill="#fff"/><circle cx="40.500" cy="30" r="9" fill="#fff"/><circle cx="24.500" cy="30" r="4.500" fill="#0B1020"/><circle cx="39.500" cy="30" r="4.500" fill="#0B1020"/><path d="M29 37h6l-3 6z" fill="#F59E0B"/><path d="M24 49q8 5 16 0" stroke="#6366F1" stroke-width="2.4" fill="none"/>`]
  };
  A.AV = Object.keys(AV);
  A.avName = (k) => (AV[k] || AV.robot)[0];
  /* Ảnh Tò He dùng lại được: mỗi nhân vật, mỗi tư thế chỉ dựng một lần rồi để trình duyệt tự nhớ.
     o: { khung: "than" | "dau" | "ban", tt, mau2 } như L360.TH.svg */
  const thKho = new Map();
  A.thAnh = (ma, o = {}) => {
    const T = L360.TH, k = `${T.doc(ma).ma}|${o.khung || "than"}|${o.tt || "thuong"}|${o.mau2 || ""}`;
    let x = thKho.get(k);
    if (!x) thKho.set(k, (x = URL.createObjectURL(new Blob([T.svg(ma, o)], { type: "image/svg+xml" }))));
    return x;
  };
  A.th = (ma, co, o = {}, cls = "") => `<img class="thn ${cls}" src="${A.thAnh(ma, o)}" style="width:${co}px" alt="" draggable="false">`;
  A.CHAN = () => (L360.TH && L360.TH.CHAN) || 0.94; // gót chân nằm ở tỉ lệ này tính từ đỉnh khung “than”
  A.av = (k, size = 48, act) => {
    if (L360.TH) {
      const lon = act === "lon" || act === "to" || act === "gan" || (act !== "dau" && size > 64), tt = act === "vui" || act === "lon" ? "vui" : act === "buon" ? "buon" : "thuong";
      return `<span class="ar-av th ${lon ? "" : "dau"}" style="width:${size}px;height:${size}px"><img src="${A.thAnh(k, { khung: lon ? (act === "gan" ? "ban" : "than") : "dau", tt })}" alt="" draggable="false"></span>`;
    }
    if (L360.NV) return L360.NV.html(k, size, act);
    if (/^@/.test(k || "")) k = A.AV[u.hash(k) % A.AV.length];
    const a = AV[k] || AV.robot;
    return `<span class="ar-av" style="--av:${a[1]};width:${size}px;height:${size}px"><svg viewBox="0 0 64 64" aria-hidden="true">${a[2]}</svg></span>`;
  };

  /* ---------- Hiển thị câu ---------- */
  A.media = (q) => {
    const url = String(q.media || "");
    if (!/^https:\/\//i.test(url)) return "";
    const yt = /(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|embed\/|shorts\/))([\w-]{11})/.exec(url);
    if (yt) return `<div class="ar-video"><iframe src="https://www.youtube-nocookie.com/embed/${yt[1]}" allow="encrypted-media;picture-in-picture" allowfullscreen loading="lazy" title="Video"></iframe></div>`;
    if (/\.(mp3|m4a|ogg|wav)(\?|$)/i.test(url)) return `<audio controls preload="none" src="${u.esc(url)}"></audio>`;
    if (/\.(mp4|webm)(\?|$)/i.test(url)) return `<video controls playsinline preload="metadata" src="${u.esc(url)}"></video>`;
    return "";
  };
  A.head = (q, { open = true } = {}) =>
    `${A.plain(q.mat) ? `<details class="ar-mat" ${open ? "open" : ""}><summary>Tư liệu</summary><div>${A.clean(q.mat)}</div></details>` : ""}${safeUrl(q.img) ? `<img class="ar-img" src="${u.esc(safeUrl(q.img))}" alt="Hình trong câu hỏi">` : ""}${A.media(q)}<div class="ar-q">${A.dien(A.clean(q.q))}</div>`;
  // Chỗ trống trong câu; ds: chữ đã điền, k: đáp án để tô xanh đỏ
  A.dien = (h, ds, kq) => h.replace(/\[\[(\d+)\]\]/g, (_, n) => `<span class="lo ${ds && ds[n - 1] ? "co" : ""} ${kq ? kq[n - 1] : ""}" data-lo="${n - 1}">${(ds && ds[n - 1]) || `<i>${n}</i>`}</span>`);
  // Phần trả lời. o: { v (giá trị đang chọn), order, key (khi công bố), off (khoá), cnt, total }
  A.answers = (q, o = {}) => {
    const shown = o.key != null && !A.ks(q.type);
    if (q.type === "maytu") { const a = String(o.v || "").split("|"); return o.off && !o.v ? "" : `${o.off ? "" : `<p class="ar-hint">Gõ tối đa ba từ hoặc cụm từ ngắn, không có đáp án đúng sai</p>`}<div class="ar-tu">${[0, 1, 2].map((i) => (o.off && !a[i] ? "" : `<input class="ar-tu1" data-tu="${i}" type="text" autocomplete="off" spellcheck="false" maxlength="30" placeholder="${o.off ? "" : `Ý thứ ${i + 1}${i ? " (không bắt buộc)" : ""}`}" value="${u.esc(a[i] || "")}" ${o.off ? "disabled" : ""} aria-label="Ý thứ ${i + 1}">`)).join("")}</div>`; }
    if (q.type === "essay") return `<textarea class="ar-essay" ${o.off ? "disabled" : ""} maxlength="5000" placeholder="Viết câu trả lời của em…">${u.esc(o.v || "")}</textarea>`;
    if (q.type === "tf")
      return `<div class="ar-tf">${q.opts
        .map((t, i) => {
          const v = String(o.v || "")[i], k = shown ? String(o.key)[i] : null;
          const b = (x, lb, ic) => `<button type="button" data-tf="${i}" data-x="${x}" class="tf-${x} ${v === x ? "on" : ""} ${shown ? (k === x ? "ok" : v === x ? "no" : "dim") : ""}" ${o.off ? "disabled" : ""} aria-pressed="${v === x}"><i>${ic}</i>${lb}</button>`;
          return `<div class="ar-tf-r"><p><b>${"abcdefgh"[i]})</b> ${A.clean(t)}</p><div class="ar-tf-b">${b("1", "Đúng", "✓")}${b("0", "Sai", "✕")}</div>${shown && (o.exps || [])[i] ? `<div class="ar-ex">${A.clean(o.exps[i])}</div>` : ""}</div>`;
        })
        .join("")}</div>`;
    if (q.type === "dien") return `<div class="ar-dien">${shown && o.v == null ? "" : `<input class="ar-in ${shown ? (A.ratio("dien", o.key, o.v || "") ? "ok" : "no") : ""}" type="text" autocomplete="off" autocapitalize="off" spellcheck="false" maxlength="200" placeholder="${o.off ? "" : "Gõ câu trả lời của em"}" value="${u.esc(o.v || "")}" ${o.off ? "disabled" : ""} aria-label="Câu trả lời">`}${shown ? `<p class="ar-da">Đáp án: <b>${u.esc(A.vText(q, o.key))}</b></p>` : ""}</div>`;
    if (q.type === "sapxep") {
      const n = q.opts.length, a = o.v ? String(o.v).split(",").map(Number) : shown ? [] : q.opts.map((_, i) => i), k = shown ? String(o.key).split(",").map(Number) : null;
      const li = (i, p, c, b) => `<li class="${c}" data-it="${i}"><b>${p + 1}</b><span class="tx">${A.clean(q.opts[i])}</span>${b}</li>`;
      return `${o.off ? "" : `<p class="ar-hint">Kéo hoặc bấm mũi tên để xếp đúng thứ tự</p>`}<ol class="ar-sx">${a.map((i, p) => li(i, p, k && o.v ? (k[p] === i ? "ok" : "no") : "", o.off ? "" : `<button type="button" data-mv="${p},-1" ${p ? "" : "disabled"} aria-label="Đưa lên">▲</button><button type="button" data-mv="${p},1" ${p + 1 < n ? "" : "disabled"} aria-label="Đưa xuống">▼</button>`)).join("")}</ol>${k && String(o.v) !== String(o.key) ? `<p class="ar-da">Thứ tự đúng:</p><ol class="ar-sx">${k.map((i, p) => li(i, p, "ok", "")).join("")}</ol>` : ""}`;
    }
    if (q.type === "ghep") {
      const a = o.v ? String(o.v).split(",") : q.opts.map(() => "?"), k = shown ? String(o.key).split(",") : null;
      const nx = a.indexOf("?");
      return `${o.off ? "" : `<p class="ar-hint">Chạm một ô bên trái, rồi chạm vế phải tương ứng</p>`}<div class="ar-gh">${q.opts.map((t, i) => `<button type="button" class="gl ${!o.off && (o.cur != null ? o.cur : nx) === i ? "cur" : ""} ${k ? (o.v == null || a[i] === k[i] ? "ok" : "no") : ""}" data-gl="${i}" ${o.off ? "disabled" : ""}><span class="tx">${A.clean(t)}</span><span class="gs">${k ? A.clean(q.rs[k[i]]) : a[i] !== "?" ? A.clean(q.rs[a[i]]) : "…"}</span></button>`).join("")}</div>${k ? "" : `<div class="ar-gr">${q.rs.map((t, j) => `<button type="button" data-gr2="${j}" class="${a.includes(String(j)) ? "used" : ""}" ${o.off ? "disabled" : ""}>${A.clean(t)}</button>`).join("")}</div>`}`;
    }
    if (q.type === "phanloai") {
      const k = shown ? String(o.key).split(",") : null, a = o.v ? String(o.v).split(",") : k || q.opts.map(() => "?"), id = q.opts.map((_, i) => i);
      const the = (i) => `<button type="button" class="pl-c ${o.cur === i ? "cur" : ""} ${k ? (a[i] === k[i] ? "ok" : "no") : ""}" data-pl="${i}" ${o.off ? "disabled" : ""}><span>${A.clean(q.opts[i])}</span>${k && a[i] !== k[i] ? `<small>đúng: ${A.clean(q.rs[k[i]])}</small>` : ""}</button>`;
      const cho = id.filter((i) => a[i] == null || a[i] === "?");
      return `${o.off ? "" : `<p class="ar-hint">Kéo thẻ vào nhóm đúng, hoặc chạm thẻ rồi chạm nhóm</p>`}<div class="pl"><div class="pl-k ${cho.length ? "" : "het"}" data-nh="?">${cho.map(the).join("")}</div><div class="pl-g n${q.rs.length}">${q.rs.map((g, j) => `<section class="c${j}" data-nh="${j}"><h4>${A.clean(g)}</h4><div>${id.filter((i) => a[i] === String(j)).map(the).join("")}</div></section>`).join("")}</div></div>`;
    }
    if (q.type === "chotrong") {
      const k = shown ? String(o.key).split(",") : null, n = (String(q.q).match(/\[\[\d+\]\]/g) || []).length, a = o.v ? String(o.v).split(",") : Array(n).fill("?"), chu = (l) => l.map((j) => (j === "?" || j == null ? "" : A.clean(q.opts[j])));
      if (k) return `<div class="ct-d">${A.dien(A.clean(q.q), chu(o.v ? a : k), k.map((x, i) => (!o.v || a[i] === x ? "ok" : "no")))}</div>${o.v && String(o.v) !== String(o.key) ? `<p class="ar-da">Đáp án: <b>${chu(k).map((x, i) => `(${i + 1}) ${x}`).join("  ")}</b></p>` : ""}`;
      return `${o.off ? "" : `<p class="ar-hint">Kéo từ vào chỗ trống, hoặc chạm từ để điền lần lượt</p>`}<div class="ct-w">${q.opts.map((t, j) => `<button type="button" data-ct="${j}" class="${!q.dup && a.includes(String(j)) ? "used" : ""}" ${o.off ? "disabled" : ""}>${A.clean(t)}</button>`).join("")}</div>${o.off && o.v ? `<div class="ct-d">${A.dien(A.clean(q.q), chu(a))}</div>` : ""}`;
    }
    const sel = String(o.v == null ? "" : o.v).split(",").filter((x) => x !== "").map(Number);
    const ks = shown ? String(o.key).split(",").filter((x) => x !== "").map(Number) : [];
    const ord = o.order || q.opts.map((_, i) => i);
    return `${q.type === "multi" ? `<p class="ar-hint">Chọn tất cả phương án đúng</p>` : q.type === "khaosat" && !o.off ? `<p class="ar-hint">Hỏi ý kiến, không có đáp án đúng sai</p>` : ""}<div class="ar-opts n${q.opts.length}">${ord
      .map((i, pos) => {
        const on = sel.includes(i);
        const pc = o.cnt ? u.pct(o.cnt[i] || 0, o.total || 0) : null;
        return `<button type="button" class="ar-opt c${pos} ${(o.bo || []).includes(i) ? "bo" : ""} ${o.sai === i ? "sai" : ""} ${on ? "on" : ""} ${shown ? (ks.includes(i) ? "ok" : on ? "no" : "dim") : ""}" data-o="${i}" ${o.off || (o.bo || []).includes(i) || o.sai === i ? "disabled" : ""} aria-pressed="${on}"><span class="sh"><b>${u.letter(pos)}</b></span><span class="tx">${A.clean(q.opts[i])}</span>${pc != null ? `<span class="pc" style="--p:${pc}%">${o.cnt[i] || 0}</span>` : ""}</button>`;
      })
      .join("")}</div>`;
  };
  // Đám mây từ: từ nhiều em cùng gõ thì chữ to hơn
  A.may = (tx, max = 40) => {
    const l = u.vals(tx || {}).map((x) => [x.w, x.n]).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], "vi")).slice(0, max), t = (l[0] || [0, 1])[1], xep = [];
    l.forEach((x, i) => (i % 2 ? xep.push(x) : xep.unshift(x))); // từ to đứng giữa
    return l.length ? `<div class="ar-may">${xep.map(([w, n], i) => `<span class="m${[...w].reduce((s, x) => s + x.charCodeAt(0), 0) % 6}" style="--s:${(0.9 + (t > 1 ? (n - 1) / (t - 1) : 0.45) * 1.9).toFixed(2)};--i:${i}">${u.esc(w)}${n > 1 ? `<sup>${n}</sup>` : ""}</span>`).join("")}</div>` : `<p class="ar-may-0">Chưa có từ nào</p>`;
  };
  A.vText = (q, v) => {
    if (v == null) return "–";
    if (q.type === "tf") return [...v].map((x) => (x === "1" ? "Đ" : x === "0" ? "S" : "–")).join(" ");
    if (q.type === "essay") return v;
    if (v === "") return A.ks(q.type) ? "" : "(hết giờ)";
    if (q.type === "maytu") return v.split("|").filter(Boolean).join(", ");
    const pl = (x) => A.plain(x) || "[ảnh]";
    if (q.type === "dien") return String(v).replace(/^~/, "").split("|").join(" / ");
    if (q.type === "sapxep") return v.split(",").map((i, p) => `${p + 1}. ${pl(q.opts[i])}`).join("; ");
    if (q.type === "ghep") return v.split(",").map((j, i) => `${pl(q.opts[i])} – ${j === "?" ? "…" : pl(q.rs[j])}`).join("; ");
    if (q.type === "phanloai") return q.rs.map((g, j) => `${pl(g)}: ${v.split(",").map((x, i) => (x === String(j) ? pl(q.opts[i]) : "")).filter(Boolean).join(", ") || "–"}`).join("; ");
    if (q.type === "chotrong") return v.split(",").map((j, i) => `(${i + 1}) ${j === "?" ? "…" : pl(q.opts[j])}`).join("; ");
    return v === "" ? "(hết giờ)" : v.split(",").map((x) => u.letter(Number(x))).join(", ");
  };

  /* ---------- Phiên ---------- */
  A.p = (code, sub) => `arena/s/${code}${sub ? "/" + sub : ""}`;
  A.link = (code) => new URL(`arenachoi.html?ma=${code}`, location.href.split("#")[0].split("?")[0]).href + (L360.isLocal && /che-do=dien-tap/.test(location.search) ? "&che-do=dien-tap&dev=1" : "");
  // Địa chỉ học sinh gõ tay để tới trang nhập mã: tên miền ngắn nếu đã có, không thì đường tắt /v của trang
  A.diaChi = () => ((L360.cfg || window.L360_CONFIG || {}).diaChi || new URL("v", location.href.split("#")[0].split("?")[0]).href).replace(/^https?:\/\//, "").replace(/\/$/, "");
  A.linkVao = () => { const d = (L360.cfg || window.L360_CONFIG || {}).diaChi; return d ? `https://${d}` : new URL("arenachoi.html", location.href.split("#")[0].split("?")[0]).href; };
  A.qs = (ma, extra = "") => `?ma=${ma}${extra}${/che-do=dien-tap/.test(location.search) ? "&che-do=dien-tap&dev=1" : ""}`;
  A.newCode = async () => {
    for (let k = 0; k < 8; k++) {
      const c = String(100000 + Math.floor(Math.random() * 900000));
      if (!(await S().get(A.p(c, "meta")))) return c;
    }
    throw new Error("Chưa tạo được mã phòng, thầy cô thử lại.");
  };
  A.create = async (uid, set, qs, o) => {
    const code = await A.newCode();
    const list = qs.map(A.norm);
    const meta = Object.assign({ uid, title: set.title || "Bộ câu hỏi", n: list.length, at: S().TS }, o);
    const pub = {}, key = {}, kh = (o.cfg || {}).pw === 2 ? u.uid(12) : "";
    list.forEach((q, i) => {
      const x = A.toPub(q);
      pub[i] = x.pub;
      key[i] = { k: x.k, e: A.clean(q.exp), g: A.clean(q.guide || ""), lv: q.lv || "", tag: q.tag || "" };
      if (q.exps.length) key[i].es = q.exps.map(A.clean);
      if (kh) {
        key[i].x = kh;
        const h = A.goi5(x.pub, x.k, kh, i);
        if (h != null) pub[i].h = h;
      }
    });
    await S().set(A.p(code, "meta"), meta);
    await S().update(A.p(code), { q: pub, key });
    await S().set(`arena/idx/${uid}/${code}`, { title: meta.title, mode: meta.mode, kind: meta.kind, n: meta.n, cls: meta.cls || "", at: S().TS, start: meta.start || null, end: meta.end || null, setId: set.id || meta.set || "", th: (o.cfg || {}).th || null, kc: (o.cfg || {}).kc || null, gm: (o.cfg || {}).gm == null ? null : o.cfg.gm, khu: (o.cfg || {}).khu || null, tro: (o.cfg || {}).tro || null, cd: (o.cfg || {}).cd || null, pace: meta.pace || null });
    return code;
  };
  A.isOver = (m) => !m || m.status === "end" || (m.end && !m.late && S().now() > m.end);
  /* Bảng xếp hạng gửi xuống máy học sinh, gói thành một chuỗi cho nhẹ: mỗi dòng một em, các ô cách nhau bằng “|”.
     Mã em chỉ lấy 10 kí tự đầu, đủ để mỗi máy nhận ra mình. */
  const LBK = ["u", "n", "a", "s", "c", "h", "g", "t"];
  A.lbGoi = (l) => l.map((x) => LBK.map((k) => (x[k] == null ? "" : k === "u" ? String(x[k]).slice(0, 10) : String(x[k]).replace(/[|\n]/g, " "))).join("|").replace(/\|+$/, "")).join("\n");
  A.lbMo = (v, uid) => typeof v !== "string" ? (v ? u.vals(v).filter((x) => x && x.u) : null) : v.split("\n").map((d) => {
    const c = d.split("|"), o = {};
    LBK.forEach((k, i) => (o[k] = c[i] == null || c[i] === "" ? null : i < 3 ? c[i] : Number(c[i])));
    if (uid && o.u === uid.slice(0, 10)) o.u = uid;
    return o;
  }).filter((x) => x.u);
  // Ảnh trong câu hỏi được tải về từng máy học sinh nên nén gọn: khoảng 65 KB, ưu tiên WebP (Safari cũ không ghi được WebP thì dùng JPEG)
  A.shrink = (file, max = 1000, nang = 65000) =>
    new Promise((res, rej) => {
      const im = new Image();
      im.onload = () => {
        const k = Math.min(1, max / Math.max(im.width, im.height));
        const c = document.createElement("canvas");
        c.width = Math.round(im.width * k);
        c.height = Math.round(im.height * k);
        const x = c.getContext("2d");
        x.fillStyle = "#fff";
        x.fillRect(0, 0, c.width, c.height);
        x.drawImage(im, 0, 0, c.width, c.height);
        URL.revokeObjectURL(im.src);
        const ma = (q) => { const w = c.toDataURL("image/webp", q); return w.startsWith("data:image/webp") ? w : c.toDataURL("image/jpeg", q); };
        let r = "";
        for (const q of [0.8, 0.7, 0.58, 0.46]) if ((r = ma(q)).length * 0.75 <= nang) break;
        res(r);
      };
      im.onerror = () => rej(new Error("Không đọc được ảnh này."));
      im.src = typeof file === "string" ? file : URL.createObjectURL(file);
    });
  L360.Arena = A;
})();
