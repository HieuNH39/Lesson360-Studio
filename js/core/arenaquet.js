/* 360° Arena – Thẻ QR: học sinh không cần máy. In bộ thẻ, giơ thẻ, quét bằng camera điện thoại của thầy cô.
   Mỗi thẻ là một mã ô vuông riêng (60 số); cạnh nào hướng lên trên là câu trả lời A, B, C, D. Ảnh camera xử lí ngay trên máy, không gửi đi đâu. */
(function () {
  const L360 = window.L360;
  const u = L360.u;
  const S = L360.store;
  const A = L360.Arena;
  const Quet = {};
  const esc = u.esc;
  const id = (n) => "qr" + u.pad(n);
  let det = null;
  const lib = async () => {
    if (!window.L360AR) await u.loadScript("js/vendor/aruco.l360.min.js");
    return (det = det || new window.L360AR.Detector({ dictionaryName: "ARUCO_MIP_25h7", maxHammingDistance: 3 }));
  };
  // Tìm thẻ trong một ảnh → [{n: số thẻ, v: 0–3 hoặc -1 nếu thẻ để chéo, c: 4 góc}]
  // r: bán kính vùng so sáng tối (ảnh phóng to cần vùng rộng hơn)
  Quet.R = [8, 15];
  const detect = (img, r) => {
    const { CV } = window.L360AR;
    CV.grayscale(img, det.grey);
    CV.adaptiveThreshold(det.grey, det.thres, r, 7);
    let c = det.findCandidates(CV.findContours(det.thres, det.binary), 40, 0.05, 10);
    c = det.notTooNear(det.clockwiseCorners(c), 10);
    return det.findMarkers(det.grey, c, 49);
  };
  Quet.find = (img, r = Quet.R[0]) =>
    detect(img, r).filter((m) => m.id < 60).map((m) => {
      const c = m.corners, dx = c[0].x + c[1].x - c[2].x - c[3].x, dy = c[0].y + c[1].y - c[2].y - c[3].y;
      // Góc của cạnh A so với phương thẳng đứng, theo chiều kim đồng hồ
      const g = ((Math.atan2(dx, -dy) * 180) / Math.PI + 360) % 360, k = Math.round(g / 90) % 4;
      const lech = Math.abs(((g + 45) % 90) - 45);
      return { n: m.id + 1, v: lech > 36 ? -1 : [0, 3, 2, 1][k], c };
    });
  Quet.lib = lib;
  // Lượt chẵn soi cả khung; lượt lẻ phóng to 2 lần từng phần khung để thấy thẻ ở xa
  const TILE = [[0, 0], [0.5, 0], [0, 0.5], [0.5, 0.5], [0.25, 0.25]];
  let work, wx;
  Quet.pass = (src, w, h, W, H, turn) => {
    if (!work) ((work = document.createElement("canvas")), (wx = work.getContext("2d", { willReadFrequently: true })));
    if (work.width !== W || work.height !== H) ((work.width = W), (work.height = H));
    const t = turn % 2 ? TILE[((turn - 1) / 2) % TILE.length] : null;
    if (t) wx.drawImage(src, t[0] * w, t[1] * h, w / 2, h / 2, 0, 0, W, H);
    else wx.drawImage(src, 0, 0, W, H);
    const r = Quet.find(wx.getImageData(0, 0, W, H), Quet.R[t ? 1 : 0]);
    if (t) r.forEach((m) => (m.c = m.c.map((p) => ({ x: p.x / 2 + t[0] * W, y: p.y / 2 + t[1] * H }))));
    return r;
  };

  /* ---------- In thẻ ---------- */
  const card = (n, ten) => {
    const code = det.dictionary.codeList[n - 1], cell = [];
    for (let y = 0; y < 5; y++) for (let x = 0; x < 5; x++) if (code[y * 5 + x] === "1") cell.push(`<rect x="${x + 1}" y="${y + 1}" width="1.01" height="1.01"/>`);
    // Bốn chữ nằm quanh ô vuông; chữ nào ở trên cùng thì đọc xuôi
    const ch = ["A", "B", "C", "D"].map((t, i) => `<g transform="rotate(${i * 90} 50 50)"><text x="50" y="10.500" text-anchor="middle" font-size="9" font-weight="800">${t}</text><text x="17" y="9" font-size="3.400" fill="#64748B">Số ${n}</text></g>`).join("");
    return `<article class="qt-c"><svg viewBox="0 0 100 100" role="img" aria-label="Thẻ số ${n}">${ch}<g transform="translate(15 15) scale(10)"><rect width="7" height="7" fill="#000"/><g fill="#fff">${cell.join("")}</g></g></svg><p><b>${n}</b>${ten ? ` · ${esc(ten)}` : ""}</p><small>Xoay để chữ em chọn nằm trên cùng, giơ thẳng về phía thầy cô, tay không che ô đen.</small></article>`;
  };
  Quet.cards = async (root, lop) => {
    root.innerHTML = `<p class="muted">Đang chuẩn bị thẻ…</p>`;
    await lib();
    const nam = await L360.Ppct.activeYear().catch(() => L360.Ppct.yearNow());
    const lops = await L360.Lop.list(nam).catch(() => []);
    let o = { lop: lops.some((l) => l.id === lop) ? lop : "", n: 40, co: 1 };
    const draw = () => {
      const l = lops.find((x) => x.id === o.lop), ds = l ? l.hs.slice(0, 60) : Array(o.n).fill("");
      root.innerHTML = `<div class="ct-h no-print"><a class="btn ghost" href="#/">‹ Danh sách</a><div class="grow"><h1>In thẻ QR</h1><p class="small muted">In một lần, dùng cho mọi phiên. Số thẻ là số thứ tự của học sinh trong lớp.</p></div><button class="btn primary lg" id="pr">In ${ds.length} thẻ</button></div>
        <section class="card no-print"><div class="grid g3"><label class="field">Lớp<select id="l"><option value="">Thẻ chỉ ghi số, dùng chung các lớp</option>${lops.map((x) => `<option value="${x.id}" ${o.lop === x.id ? "selected" : ""}>${esc(x.ten)} (${x.hs.length} học sinh)</option>`).join("")}</select></label>${l ? "" : `<label class="field">Số thẻ<input id="n" type="number" min="1" max="60" value="${o.n}"></label>`}<label class="field">Cỡ thẻ<select id="c"><option value="1" ${o.co === 1 ? "selected" : ""}>Lớn: 1 thẻ mỗi trang A4 (lớp học rộng)</option><option value="2" ${o.co === 2 ? "selected" : ""}>Vừa: 2 thẻ mỗi trang A4</option></select></label></div><p class="small muted">In đen trắng, giấy thường. Không ép nhựa bóng vì đèn lớp phản chiếu làm khó quét.</p></section>
        <div class="qt-ls co${o.co}">${ds.map((t, i) => card(i + 1, t)).join("")}</div>`;
      u.$("#l").onchange = (e) => ((o.lop = e.target.value), draw());
      u.$("#c").onchange = (e) => ((o.co = Number(e.target.value)), draw());
      if (u.$("#n")) u.$("#n").onchange = (e) => ((o.n = Math.min(60, Math.max(1, Number(e.target.value) || 1))), draw());
      u.$("#pr").onclick = () => window.print();
    };
    draw();
  };

  // Ô trong trang điều khiển: mở máy quét
  Quet.box = (ma) => {
    const link = new URL(`arena.html#/quet/${ma}`, location.href.split("#")[0]).href;
    return `<section class="card ct-code"><div><p class="ar-cap">Quét thẻ</p><p>Dùng điện thoại quét mã bên cạnh, đăng nhập tài khoản giáo viên rồi hướng camera về lớp.</p><div class="row"><a class="btn sm" href="#/quet/${ma}">Quét bằng máy này</a></div></div><div class="ct-qr">${u.qr(link, 4)}</div></section>`;
  };

  /* ---------- Quét ---------- */
  Quet.scan = async (ma, root, { listen, upd }) => {
    root.innerHTML = `<p class="muted">Đang mở camera…</p>`;
    let D = null, st = null, alive = true, note = "", lastSig = "";
    const seen = {}, sent = {};
    const el = document.createElement("div");
    el.className = "qt arena-dark";
    el.innerHTML = `<video playsinline muted autoplay></video><canvas></canvas><header><button class="qe-bt" id="qx">‹ Đóng</button><b id="qh"></b><span id="qn" class="ar-num"></span></header><footer><div id="qm"></div><div id="qb"></div></footer>`;
    document.body.append(el);
    const v = u.$("video", el), cv = u.$("canvas", el), q = (s) => u.$(s, el);
    const stop = () => {
      alive = false;
      st && st.getTracks().forEach((t) => t.stop());
      el.remove();
      window.removeEventListener("hashchange", stop);
    };
    window.addEventListener("hashchange", stop);
    q("#qx").onclick = () => (location.hash = `#/phien/${ma}`);
    const cur = () => {
      const s = D.state || {}, i = s.i || 0;
      return { i, op: (s.open || {})[i], qq: A.norm((D.q || {})[i] || {}) };
    };
    const paint = () => {
      if (!D || !D.meta) return;
      const m = D.meta, { i, op } = cur(), ids = Object.keys(D.p || {}).sort(), has = (x) => !!u.get(D, `ctl/${x}/a/${i}`);
      const n = ids.filter(has).length, end = A.isOver(m);
      const sig = JSON.stringify([m.status, i, op, ids.map(has), note]);
      if (sig === lastSig) return;
      lastSig = sig;
      q("#qh").textContent = end ? "Phiên đã kết thúc" : m.status === "wait" ? "Chưa bắt đầu" : `Câu ${i + 1}/${m.n}`;
      q("#qn").textContent = m.status === "run" ? `${n}/${ids.length}` : "";
      const left = ids.filter((x) => !has(x));
      q("#qm").innerHTML = note ? `<p class="qt-e">${note}</p>` : m.status !== "run" ? "" : op === 2 ? `<p>Đáp án câu này đã công bố.</p>` : left.length ? `<p>Còn ${left.length} thẻ:</p><div class="qt-l">${left.map((x) => `<span>${Number(x.slice(2))}. ${esc(D.p[x].name)}</span>`).join("")}</div>` : `<p class="qt-ok">✓ Đã quét đủ cả lớp</p>`;
      q("#qb").innerHTML = end ? `<a class="ac-btn" href="#/baocao/${ma}">Xem báo cáo</a>` : m.status === "wait" ? `<button class="ac-btn" data-k="start">Bắt đầu</button>` : op === 2 ? (i + 1 < m.n ? `<button class="ac-btn" data-k="nx">Câu tiếp theo ›</button>` : `<button class="ac-btn" data-k="fin">Kết thúc phiên</button>`) : `<button class="ac-btn" data-k="rv">Công bố đáp án</button>`;
      u.$$("[data-k]", el).forEach((b) => (b.onclick = () => {
        b.disabled = true;
        const k = b.dataset.k, nx = k === "start" ? 0 : i + 1;
        if (k === "rv") upd(ma, { [`state/open/${i}`]: 2 });
        else if (k === "fin") upd(ma, { "meta/status": "end" });
        else upd(ma, Object.assign(k === "start" ? { "meta/status": "run", "state/t0": S.TS } : {}, { "state/i": nx, [`state/open/${nx}`]: 1, [`state/at/${nx}`]: S.TS }));
      }));
    };
    listen(A.p(ma), (x) => {
      D = x;
      if (!D || !D.meta || !(D.meta.cfg || {}).paper) return ((note = "Không tìm thấy phiên dùng thẻ này."), (q("#qm").innerHTML = `<p class="qt-e">${note}</p>`));
      A.hyd(D);
      paint();
    });
    const marks = {};
    let turn = 0, out = {}, outT = 0;
    const flush = () => {
      outT = 0;
      const o = out;
      out = {};
      S.update(A.p(ma), o).catch((e) => {
        console.warn(e);
        Object.keys(o).forEach((k) => delete sent[k]);
        note = "Chưa lưu được, kiểm tra mạng.";
        paint();
        setTimeout(() => ((note = ""), paint()), 3000);
      });
    };
    Quet.frame = () => {
      const w = v.videoWidth, h = v.videoHeight;
      if (!w || !D || !D.meta) return;
      const k = Math.min(1, 1920 / Math.max(w, h)), W = Math.round(w * k), H = Math.round(h * k);
      const fs = Quet.pass(v, w, h, W, H, turn++), { i, op, qq } = cur();
      if (cv.width !== W || cv.height !== H) ((cv.width = W), (cv.height = H));
      const c = cv.getContext("2d");
      c.clearRect(0, 0, cv.width, cv.height);
      const live = D.meta.status === "run" && op === 1;
      fs.forEach((f) => {
        const x = id(f.n), p = (D.p || {})[x], ok = p && f.v >= 0 && f.v < qq.opts.length;
        // Cần đọc giống nhau 2 lần liên tiếp mới ghi
        const s = (seen[x] = seen[x] && seen[x].v === f.v && seen[x].i === i ? { v: f.v, i, n: seen[x].n + 1 } : { v: f.v, i, n: 1 });
        const key = `ctl/${x}/a/${i}`;
        if (ok && live && s.n >= 2 && sent[key] !== f.v && (u.get(D, key + "/v") !== String(f.v) || sent[key] != null)) {
          sent[key] = f.v;
          out[key] = { v: String(f.v), t: S.TS };
          if (!outT) outT = setTimeout(flush, 250);
        }
        marks[f.n] = { f, p, ok, t: Date.now() };
      });
      // Giữ khung đánh dấu 1,2 giây vì mỗi lượt chỉ soi một phần hình
      u.vals(marks).forEach(({ f, p, ok, t: t0 }) => {
        if (Date.now() - t0 > 1200) return;
        const col = !p ? "#94A3B8" : !ok ? "#F59E0B" : "#22C55E", mx = (f.c[0].x + f.c[2].x) / 2, my = (f.c[0].y + f.c[2].y) / 2, r = Math.hypot(f.c[0].x - f.c[2].x, f.c[0].y - f.c[2].y) / 2;
        c.lineWidth = Math.max(3, r / 7);
        c.strokeStyle = col;
        c.beginPath();
        f.c.forEach((a, j) => (j ? c.lineTo(a.x, a.y) : c.moveTo(a.x, a.y)));
        c.closePath();
        c.stroke();
        const t = !p ? `${f.n}?` : `${f.n} ${f.v < 0 ? "✕" : u.letter(f.v)}`;
        c.font = `700 ${Math.max(18, r * 0.9)}px sans-serif`;
        c.textAlign = "center";
        const tw = c.measureText(t).width;
        c.fillStyle = col;
        c.fillRect(mx - tw / 2 - 6, my - r * 0.55, tw + 12, r * 1.1);
        c.fillStyle = "#06101F";
        c.textBaseline = "middle";
        c.fillText(t, mx, my);
      });
      return fs;
    };
    try {
      await lib();
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) throw Object.assign(new Error(), { name: "NoCam" });
      st = await navigator.mediaDevices.getUserMedia({ audio: false, video: { facingMode: { ideal: "environment" }, width: { ideal: 1920 }, height: { ideal: 1080 } } });
      if (!alive) return st.getTracks().forEach((t) => t.stop());
      v.srcObject = st;
      await v.play().catch(() => {});
      const loop = () => {
        if (!alive) return;
        const a = performance.now();
        try {
          if (!document.hidden) Quet.frame();
        } catch (e) {
          console.warn(e);
        }
        setTimeout(loop, Math.max(40, Math.min(250, (performance.now() - a) * 0.5)));
      };
      loop();
    } catch (e) {
      console.warn(e);
      note = /NotAllowed|Security/.test(e.name) ? "Trình duyệt chưa cho phép dùng camera. Mở quyền camera cho trang này rồi tải lại." : "Máy này không mở được camera. Thầy cô dùng điện thoại nhé.";
      lastSig = "";
      D ? paint() : (q("#qm").innerHTML = `<p class="qt-e">${note}</p>`);
    }
  };
  L360.Quet = Quet;
})();
