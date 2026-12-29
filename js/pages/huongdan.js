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

  // Chức năng thêm sau bản PDF 30/11/2026 – hướng dẫn ngắn, bấm để mở đúng trang.
  const MOI = [
    ["spark", "Soạn bài: một trang, một lời nhắc", "giaoan.html", "Thay cho chương 3 và chương 6 của bản PDF. Chọn bài → Soạn nhanh hoặc Soạn kĩ → Sao chép lời nhắc → dán vào trợ lý AI → dán câu trả lời về. Nhận cùng lúc giáo án Word, PowerPoint và tiết học; xem, sửa, tải hoặc mở lớp ngay trên trang này."],
    ["trophy", "360° Arena: học và ôn tập cả lớp", "arena.html", "Tải câu hỏi từ Word, PDF, Excel hoặc soạn từng câu. Bấm Bắt đầu rồi chọn Học theo nhịp độ (học sinh tự làm, câu sai được làm lại ở cuối bài; hoặc thầy cô dẫn), Tinh thông (từng chặng, đúng hết mới qua), Sân chơi, Phòng Thi hoặc Thẻ giấy QR. Học sinh vào bằng mã 6 chữ số hoặc mã QR, không cần tài khoản. Hết trận có Tổng kết, chữa bài, báo cáo và giao về nhà. Sân chơi cần máy chủ có bộ luật mới."],
    ["list", "Ngân hàng câu hỏi (lớp 6–12)", "nganhang.html", "Chọn cấp → lớp → môn, lọc theo học kì, chủ đề – bài, mức độ, dạng câu. Bấm vào câu để xem đáp án, lời giải; tích chọn nhiều câu rồi đưa vào đề, phiếu hoặc Bộ sưu tập. “AI soạn câu” tạo lời nhắc để dán vào AI, kết quả vào kho ở trạng thái “AI đề xuất” chờ duyệt."],
    ["olist", "Tạo đề theo ma trận", "taode.html", "6 bước: thông tin đề → ma trận (mẫu CV 7991 hoặc tự thiết kế) → bản đặc tả → chọn câu (tự động/tay/đổi câu) → kiểm tra chất lượng → tạo nhiều mã đề, tải Word/PDF (đề HS, đề GV, đáp án – HDC, ma trận, đặc tả) và lưu Kho đề."],
    ["book", "Kho đề", "khode.html", "Xem các đề đã lưu của cá nhân, tổ, trường; xem trước từng mã, tải theo quyền, dùng làm mẫu. Tải đề có sẵn (Word/PDF) lên phải ghi nguồn và giấy phép."],
    ["edit", "Phiếu bài tập", "phieu.html", "Tạo phiếu từ ngân hàng câu hỏi, bằng AI hoặc từ tài liệu Word/PDF; thêm, sắp xếp các phần; phân hoá Cơ bản – Khá – Nâng cao; xem bản Word trước khi tải Word/PDF."],
    ["sgk", "Học liệu", "hoclieu.html", "Tìm, xem trước ảnh, PDF, Word, video; đưa học liệu vào phiếu hoặc soạn câu hỏi từ học liệu. Tải học liệu lên phải ghi nguồn, giấy phép, phạm vi dùng."],
    ["gear", "Quản trị dữ liệu", "quantridl.html", "Dành cho quản trị, tổ trưởng: nhập câu hỏi hàng loạt (Excel theo mẫu, Word, PDF), kiểm duyệt, phân quyền và gán tổ, nhật ký, sao lưu – phục hồi."],
    ["image", "Ảnh/PDF → Word", "anhword.html", "Kéo ảnh chụp đề hoặc tệp PDF vào, bấm Chuyển sang Word. Ứng dụng đọc chữ tiếng Việt ngay trên máy, dựng lại câu – phương án – bảng, nhận đáp án tô đỏ. Chữ chưa chắc được tô vàng để rà lại."],
    ["table", "Check điểm", "checkdiem.html", "Điền điểm: chọn file điểm gốc và template từng lớp (FSP, CSDL), chọn cách ghép học sinh, bấm Điền điểm, tải từng tệp hoặc .zip. Kiểm tra trùng khớp: so file gốc với file cần kiểm, xem các ô lệch."],
    ["play", "Dạy học: chọn tiết mới", "giaovien.html", "Chọn theo thứ tự Môn → khối → Bài → Tiết; ô Lớp chỉ hiện lớp của khối đã chọn và tự điền sĩ số theo danh sách lớp."],
    ["layers", "Phụ lục 1: nạp từ PDF, xem theo lớp", "ppct.html", "Cột trái chọn Lớp rồi đến môn. Có thể nạp Phụ lục 1 từ Word hoặc PDF; danh sách “Cần kiểm tra” chỉ ra dòng lỗi, bấm “Xem dòng” để đến đúng chỗ."]
  ];

  app.innerHTML =
    L360.shell.topbar(`${L360.shell.modeBadge()}<span id="hdAcc"><a class="btn sm ghost" href="${q("taikhoan.html")}">${ic("user")} Đăng nhập</a></span>`, { sub: "Hướng dẫn sử dụng" }) +
    `<main class="wrap hdsd">
      <div class="hdsd-head">
        <div><h1 style="margin-bottom:4px">Hướng dẫn sử dụng Lesson 360° Studio</h1>
          <p class="muted" style="margin:0" id="hdInfo">Đang tải…</p></div>
        <div class="row" style="gap:8px"><a class="btn" id="hdOpen" target="_blank" rel="noopener">${ic("eye")} Mở PDF</a><a class="btn primary" id="hdPdf" download="HuongDan_Lesson360Studio.pdf">${ic("download")} Tải PDF</a></div>
      </div>
      <details class="card hdsd-new" open>
        <summary><b>${ic("star")} Cập nhật sau bản PDF</b><span class="muted small"> – các chức năng mới, bấm tên để mở</span></summary>
        <div class="hdsd-new-grid">${MOI.map(([i, t, href, d]) => `<a class="hdsd-new-it" href="${q(href)}"><span class="sb-ic">${ic(i)}</span><span><b>${u.esc(t)}</b><small>${u.esc(d)}</small></span></a>`).join("")}</div>
      </details>
      <div class="hdsd-body">
        <aside class="hdsd-toc card" aria-label="Mục lục hướng dẫn">
          <input id="hdQ" type="search" placeholder="Tìm trong hướng dẫn… (VD: báo giảng, trộn đề)" autocomplete="off">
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
      const pdf = D.pdf;
      u.$("#hdPdf").href = pdf;
      u.$("#hdOpen").href = pdf;
      u.$("#hdInfo").textContent = `Bản ${D.ban} · ${D.trang.length} trang · đọc ngay trên web hoặc tải bản PDF để in, gửi cho đồng nghiệp.`;
      const chOf = (n) => D.chuong.filter((c) => c.p <= n).slice(-1)[0];
      const box = u.$("#hdPages");
      box.innerHTML = D.trang
        .map((p) => `<figure class="hdsd-page" id="trang-${p.n}" data-n="${p.n}"><img src="${BASE}trang-${String(p.n).padStart(2, "0")}.webp" width="${p.w}" height="${p.h}" loading="${p.n <= 2 ? "eager" : "lazy"}" decoding="async" alt="Trang ${p.n} – ${u.esc((chOf(p.n) || {}).t || "")}"><figcaption>Trang ${p.n} / ${D.trang.length}${chOf(p.n) ? " · " + u.esc(chOf(p.n).t) : ""}</figcaption></figure>`)
        .join("");
      const toc = u.$("#hdToc");
      const drawToc = (hits) => {
        toc.innerHTML = hits
          ? hits.length
            ? hits.map((p) => `<a href="#trang-${p.n}" data-p="${p.n}"><span>Trang ${p.n}</span><small>${u.esc((chOf(p.n) || {}).t || "")}</small></a>`).join("")
            : `<p class="small muted" style="padding:6px 4px">Không thấy trang nào có từ này. Thử từ khác hoặc mở mục “Cập nhật sau bản PDF”.</p>`
          : D.chuong.map((c) => `<a href="#trang-${c.p}" data-p="${c.p}"><span>${u.esc(c.t)}</span><small>tr. ${c.p}</small></a>`).join("");
      };
      drawToc(null);
      const qi = u.$("#hdQ");
      qi.oninput = () => {
        const w = norm(qi.value).split(/\s+/).filter((x) => x.length > 1);
        if (!w.length) {
          drawToc(null);
          u.$$(".hdsd-page", box).forEach((f) => (f.hidden = false));
          return;
        }
        // Ưu tiên trang có đúng cụm từ; không có thì lấy trang chứa đủ các từ
        const ph = norm(qi.value).trim().replace(/\s+/g, " ");
        let hits = D.trang.filter((p) => norm(p.t).includes(ph));
        if (!hits.length) hits = D.trang.filter((p) => { const h = norm(p.t); return w.every((x) => h.includes(x)); });
        const set = new Set(hits.map((p) => p.n));
        u.$$(".hdsd-page", box).forEach((f) => (f.hidden = !set.has(Number(f.dataset.n))));
        drawToc(hits);
      };
      // Mục lục: tô sáng chương đang đọc
      if (window.IntersectionObserver) {
        const io = new IntersectionObserver((es) => {
          es.filter((e) => e.isIntersecting).forEach((e) => {
            const n = Number(e.target.dataset.n);
            const c = chOf(n);
            u.$$("#hdToc a", toc).forEach((a) => a.classList.toggle("on", qi.value.trim() ? Number(a.dataset.p) === n : c && Number(a.dataset.p) === c.p));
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
