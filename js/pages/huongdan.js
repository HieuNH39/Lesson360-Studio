/* Trang "Hướng dẫn sử dụng": đọc trực tuyến bản hướng dẫn (ảnh từng trang, mục lục theo chương, tìm theo nội dung chữ),
   tải bản PDF, và mục "Cập nhật sau bản PDF" cho các chức năng mới. Không cần đăng nhập. */
(function () {
  const L360 = window.L360;
  const u = L360.u;
  const ic = (n) => L360.icon(n);
  const app = u.$("#app");
  const dt = /che-do=dien-tap/.test(location.search) ? "che-do=dien-tap" : "";
  const q = (s) => (dt ? (s.includes("?") ? s + "&" + dt : s + "?" + dt) : s);
  const BASE = "assets/huongdan/";

  // Chức năng thêm sau bản hướng dẫn hiện hành: [biểu tượng, tên, trang, lời ngắn]. Mở đầu bằng những gì có sau bản 30/12/2026.
  const MOI = [
    ["doc", "Học sinh làm bài: tư liệu, màu, phím mũi tên", "arena.html", "Tư liệu trải hết khung ngang, dài thì kéo lên xuống ngay trong khung. Mỗi ô đáp án một màu, màn chiếu cùng bộ màu. Hiện đúng sai xong, bấm một phím mũi tên là sang câu tiếp ngay; không bấm thì máy tự sang."],
    ["edit", "Ảnh → Word: sửa trong khung xem trước", "anhword.html", "Bấm thẳng vào chữ để sửa, xuống dòng, in đậm, chép, dán, hoàn tác. Dòng tương ứng trên bản gốc hiện ngay phía trên để đối chiếu, phím Tab đi qua từng chữ tô vàng. Bảng đáp án gõ thẳng vào ô. Máy tự lưu, tệp Word tải về là bản đã sửa."],
    ["trophy", "Sân chơi: Đua thuyền rồng", "arena.html", "Hai tới sáu đội. Cả lớp trả lời, câu đúng cho thuyền thêm sức; sau mỗi câu cả đội chạm máy năm giây để chèo. Chặng cuối tính gấp đôi. Mở: Bắt đầu → Sân chơi → Đua thuyền rồng."],
    ["image", "Sân chơi: Lật tranh", "arena.html", "Khởi động cả lớp. Lớp trả lời đúng thì gạch lật ra, lộ dần bức tranh; em nào đoán ra thì gửi trên máy, càng sớm càng nhiều điểm. Chọn một trong sáu bức có sẵn hoặc dùng ảnh của thầy cô và gõ đáp án."],
    ["play", "Nhạc trên máy học sinh", "arena.html", "Nhạc chạy từ phòng chờ tới hết trận, cùng nhịp với màn chiếu. Bấm nút loa trên màn chiếu để bật, tắt nhạc, tiếng động, nhạc trên máy các em và chỉnh to nhỏ. Mỗi em tắt được ở nút menu trên máy mình."],
    ["list", "Bảng xếp hạng đứng yên", "arena.html", "Bảng không tự lật trang. Lăn chuột, kéo bằng tay hoặc bấm mũi tên lên xuống để xem hết lớp; đang xem thì thứ tự giữ nguyên."],
    ["star", "Tinh thông: năm bậc", "arena.html", "Lớp chia thành Trạng nguyên, Tiến sĩ, Cử nhân, Tú tài, Sĩ tử theo số câu đã vững. Bấm tên bậc để tới ngay nhóm ấy, kéo để xem từng em."],
    ["layers", "Trò chơi trong lúc chờ", "arena.html", "Ô ăn quan, Lật hình, Chim Lạc vượt tre, Nhảy sạp, Hứng xu, Rồng săn ngọc. Có ở phòng chờ và sau khi nộp bài, trận bắt đầu thì tự đóng. Tắt ở Cài đặt khác khi mở phòng."]
  ];

  app.innerHTML =
    L360.shell.topbar(`${L360.shell.modeBadge()}<span id="hdAcc"><a class="btn sm ghost" href="${q("taikhoan.html")}">${ic("user")} Đăng nhập</a></span>`, { sub: "Hướng dẫn sử dụng" }) +
    `<main class="wrap hdsd">
      <div class="hdsd-head">
        <div><h1 style="margin-bottom:4px">Hướng dẫn sử dụng Lesson 360° Studio</h1>
          <p class="muted" style="margin:0" id="hdInfo">Đang tải…</p></div>
        <div class="row" style="gap:8px"><a class="btn" id="hdOpen" target="_blank" rel="noopener">${ic("eye")} Mở PDF</a><a class="btn primary" id="hdPdf" download="HuongDan_Lesson360Studio.pdf">${ic("download")} Tải PDF</a></div>
      </div>
      ${MOI.length ? `<details class="card hdsd-new" open>
        <summary><b>${ic("star")} Cập nhật sau bản PDF</b><span class="muted small"> – các chức năng mới, bấm tên để mở</span></summary>
        <div class="hdsd-new-grid">${MOI.map(([i, t, href, d]) => `<a class="hdsd-new-it" href="${q(href)}"><span class="sb-ic">${ic(i)}</span><span><b>${u.esc(t)}</b><small>${u.esc(d)}</small></span></a>`).join("")}</div>
      </details>` : ""}
      <div class="hdsd-body">
        <aside class="hdsd-toc card" aria-label="Mục lục hướng dẫn">
          <input id="hdQ" type="search" placeholder="Tìm: báo giảng, trộn đề…" aria-label="Tìm trong hướng dẫn" autocomplete="off">
          <nav id="hdToc"></nav>
        </aside>
        <section class="hdsd-pages" id="hdPages" aria-live="polite"></section>
      </div>
    </main>` +
    L360.shell.footer();

  L360.Auth.current()
    .then((t) => {
      if (!t) return;
      u.$("#hdAcc").innerHTML = L360.shell.userMenu(t);
      L360.shell.bindUserMenu(t);
    })
    .catch(() => {});

  const norm = (s) => String(s || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/g, "d").replace(/Đ/g, "D").toLowerCase();
  fetch(BASE + "index.json", { cache: "no-cache" })
    .then((r) => r.json())
    .then((D) => {
      const ban = "?b=" + String(D.ban).replace(/\D/g, ""); // ảnh trang giữ nguyên tên qua các bản, thêm mã để không lấy nhầm ảnh cũ trong bộ nhớ đệm
      const pdf = D.pdf + ban;
      u.$("#hdPdf").href = pdf;
      u.$("#hdOpen").href = pdf;
      u.$("#hdInfo").textContent = `Bản ${D.ban} · ${D.trang.length} trang · đọc ngay trên web hoặc tải bản PDF để in, gửi cho đồng nghiệp.`;
      const chOf = (n) => D.chuong.filter((c) => c.p <= n).slice(-1)[0];
      const box = u.$("#hdPages");
      box.innerHTML = D.trang
        .map((p) => `<figure class="hdsd-page" id="trang-${p.n}" data-n="${p.n}"><img src="${BASE}trang-${String(p.n).padStart(2, "0")}.webp${ban}" width="${p.w}" height="${p.h}" loading="${p.n <= 2 ? "eager" : "lazy"}" decoding="async" alt="Trang ${p.n} – ${u.esc((chOf(p.n) || {}).t || "")}"><figcaption>Trang ${p.n} / ${D.trang.length}${chOf(p.n) ? " · " + u.esc(chOf(p.n).t) : ""}</figcaption></figure>`)
        .join("");
      const toc = u.$("#hdToc");
      const drawToc = (hits) => {
        toc.innerHTML = hits
          ? hits.length
            ? hits.map((p) => `<a href="#trang-${p.n}" data-p="${p.n}"><span>${u.esc((chOf(p.n) || { t: "Bìa" }).t)}</span><small>tr. ${p.n}</small></a>`).join("")
            : `<p class="small muted" style="padding:6px 4px">Không thấy trang nào có từ này. Thử từ khác, hoặc bấm nút ? ở góc trên.</p>`
          : D.chuong.map((c) => `<a href="#trang-${c.p}" data-p="${c.p}"><span>${u.esc(c.t)}</span><small>tr. ${c.p}</small></a>`).join("");
      };
      drawToc(null);
      const qi = u.$("#hdQ");
      qi.oninput = () => {
        const w = norm(qi.value).split(/\s+/).filter((x) => x.length > 1);
        if (!w.length) {
          drawToc(null);
          u.$$(".hdsd-page", box).forEach((f) => { f.hidden = false; f.style.order = ""; });
          return;
        }
        // Ưu tiên trang có đúng cụm từ; không có thì lấy trang chứa đủ các từ
        const ph = norm(qi.value).trim().replace(/\s+/g, " ");
        const chu = (p) => norm(((chOf(p.n) || {}).t || "") + " " + p.t); // tên chương + chữ trong trang
        let hits = D.trang.filter((p) => chu(p).includes(ph));
        if (!hits.length) hits = D.trang.filter((p) => { const h = chu(p); return w.every((x) => h.includes(x)); });
        // Chương có tên trùng từ tìm lên trước, rồi đến trang nhắc nhiều lần; bìa và mục lục xuống cuối
        const diem = (p) => (p.n < 3 ? -1000 : 0) + (norm((chOf(p.n) || {}).t).includes(ph) ? 100 : 0) + norm(p.t).split(ph).length;
        hits = hits.map((p) => [diem(p), p]).sort((a, b) => b[0] - a[0] || a[1].n - b[1].n).map((x) => x[1]);
        const thu = new Map(hits.map((p, i) => [p.n, i]));
        u.$$(".hdsd-page", box).forEach((f) => {
          const n = Number(f.dataset.n);
          f.hidden = !thu.has(n);
          f.style.order = thu.has(n) ? thu.get(n) : "";
        });
        drawToc(hits);
      };
      // Mục lục: tô sáng chương đang đọc
      if (window.IntersectionObserver) {
        const io = new IntersectionObserver((es) => {
          es.filter((e) => e.isIntersecting).forEach((e) => {
            const n = Number(e.target.dataset.n);
            const c = chOf(n);
            u.$$("#hdToc a", toc).forEach((a) => a.classList.toggle("on", Number(a.dataset.p) === (qi.value.trim() ? n : c ? c.p : 0)));
          });
        }, { rootMargin: "-40% 0px -55% 0px" });
        u.$$(".hdsd-page", box).forEach((f) => io.observe(f));
      }
      if (location.hash && /^#trang-\d+$/.test(location.hash)) {
        const el = document.querySelector(location.hash);
        if (el) setTimeout(() => el.scrollIntoView(), 50);
      }
    })
    .catch(() => {
      u.$("#hdInfo").textContent = "Không tải được danh sách trang. Bấm “Tải PDF” để xem bản hướng dẫn.";
      u.$("#hdPdf").href = BASE + "HuongDan_Lesson360Studio.pdf";
      u.$("#hdOpen").href = BASE + "HuongDan_Lesson360Studio.pdf";
    });
})();
