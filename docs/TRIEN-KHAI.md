# Triển khai Lesson 360° Studio cho một trường (khoảng 30 phút)

Web là trang tĩnh: **GitHub Pages** (hoặc Netlify) phục vụ trang, **Firebase** giữ dữ liệu thời gian thực và tài khoản. Chưa cấu hình Firebase thì web vẫn chạy ở chế độ **Diễn tập** (một máy, nhiều tab) để tập dượt.

## 1. Đưa web lên GitHub Pages

1. Tạo kho (repository) công khai, ví dụ `Lesson360-Studio`, rồi tải toàn bộ thư mục này lên.
2. Vào **Settings → Pages**, chọn nhánh `main`, thư mục `/ (root)`, bấm **Save**.
3. Sau 1–2 phút, web có địa chỉ dạng `https://<tài-khoản>.github.io/Lesson360-Studio/`.

## 2. Sửa thông tin trường – một tệp `js/config.js`

| Khoá | Ý nghĩa |
| --- | --- |
| `school`, `unit`, `author` | Tên trường, tổ chuyên môn, tác giả hiện ở chân trang và giáo án |
| `toTruong`, `diaDanh`, `toMa` | Tổ trưởng kí giáo án Edoc, địa danh, mã tổ trong tên tệp Edoc |
| `emailDomain` | Tên miền email công ty – giáo viên chỉ đăng kí được bằng email này |
| `firebase` | 5 giá trị của dự án Firebase riêng của trường (bước 3) |

## 3. Tạo Firebase

1. Mở <https://console.firebase.google.com>, **Create a project** (tắt Google Analytics).
2. **Build → Authentication → Get started**: bật **Email/Password**, **Google** (nút “Đăng nhập bằng Google” của giáo viên) và **Anonymous** (học sinh vào lớp ẩn danh, không cần tài khoản).
3. **Build → Realtime Database → Create Database**, vị trí **Singapore (asia-southeast1)**, chọn *locked mode*.
4. Thẻ **Rules**: xoá hết, dán nội dung tệp `firebase/database.rules.json`, bấm **Publish**. Nếu dùng tên miền email khác `fpt.edu.vn`, thay tên miền trong tệp luật trước khi dán.
5. **Project settings → Your apps → Web (</>)**, đăng kí app, sao chép `apiKey`, `authDomain`, `databaseURL`, `projectId`, `appId` vào mục `firebase` của `js/config.js`.
6. **Authentication → Settings → Authorized domains**: thêm `<tài-khoản>.github.io`.
7. Tải lại `js/config.js` lên GitHub.

`apiKey` của Firebase là khoá công khai, được phép nằm trên web; quyền đọc/ghi do luật bảo mật quyết định.

## 4. Tài khoản và phân quyền

1. Người quản trị đăng kí tài khoản đầu tiên ở trang **Tài khoản** (`taikhoan.html`): khi cơ sở dữ liệu chưa có quản trị viên, tài khoản đầu tiên tự nhận quyền **Quản trị**.
2. Quản trị phân quyền **Tổ trưởng** cho từng tổ trưởng.
3. Giáo viên đăng kí bằng email công ty (phải xác minh email) → yêu cầu chờ duyệt → tổ trưởng hoặc quản trị duyệt và chọn môn phụ trách. Tên tài khoản là phần trước `@` của email (ví dụ HieuNH39).
4. Quản trị tải **Danh sách lớp** (Excel, theo năm học, Khối → Lớp) ở trang `lophoc.html` để giáo viên chọn lớp khi mở tiết.
5. Quản trị nạp **Phụ lục 1** và **Syllabus CSDL** của trường cho từng môn (trang Phụ lục 1, trang Báo giảng).
   - Trang Báo giảng còn nhận **bảng phân chia số tiết** (tệp phân công chuyên môn có trang “Kế hoạch giáo dục năm học”, bảng phân bổ Lịch sử – Địa lí theo chặng tuần, bảng KHTN theo tuần). Bảng này cho biết mỗi tuần mỗi môn mấy tiết chính khoá, mấy tiết TH; dùng để tách TH của Toán, Ngữ văn, môn tự chọn lớp 12 và tính bù tuần chưa có trong sổ. Bản năm 2026–2027 có sẵn ở `data/baogiang/2026-2027/sotiet.json`; bản quản trị lưu ở `baogiang/syllabus/<năm học>/SOTIET` (dùng luật Firebase đang có). Năm sau: chọn năm học rồi tải tệp mới, hoặc tải bảng Excel về sửa rồi nạp lại.
   - Môn kiểm tra tại lớp (báo tiết kiểm tra như tiết thường) khai báo ở hằng `KT_LOP` trong `js/core/baogiang.js`; các môn còn lại kiểm tra tập trung, không báo.
   - Làm lại các tuần đã báo sai: chọn một lượt nhiều tệp ở ô 1 rồi bấm “Làm cả … tuần một lượt”; tuần nào còn việc phải xem thì dừng ở tuần đó.
   - Kiểm thử: `node tests/baogiang/chinh_khoa_th.js` và `python3 tests/baogiang/thu_nam_hoc.py 170` (đáp án tính bằng cách khác), `python3 tests/baogiang/lam_lai.py` (trang thật với Firebase giả lập).

## 5. Kiểm tra nhanh

- `giaovien.html` → chọn lớp, chọn bài mẫu → **Mở phòng** → **Mở màn chiếu**.
- Dùng laptop hoặc iPad khác quét QR, vào lớp, bấm vào tên mình, thử một hoạt động.
- Thanh trên của bảng điều khiển hiện **Trực tuyến**.

## Luật bảo mật đã kiểm thử (Firebase Emulator)

- Tài khoản và phân quyền: 42/42 kiểm tra đạt, gồm các trường hợp giả mạo quyền quản trị, tổ trưởng; email ngoài tên miền công ty bị chặn.
- Danh sách lớp: 16/16 kiểm tra đạt; phòng học chỉ chứa mã và tên gọi ngắn, họ tên đầy đủ chỉ giáo viên đã duyệt đọc được, học sinh không đổi được tên có sẵn.
- Kho biểu mẫu, Lịch & ghi chú, Ghi chép họp: 29/29 kiểm tra đạt; chỉ quản trị viên thêm, sửa, xoá biểu mẫu; giáo viên đã duyệt mới xem, tải được; liên kết phải là https; lịch và ghi chép là dữ liệu riêng của từng giáo viên – giáo viên khác, tổ trưởng, quản trị đều không đọc được.
- Học sinh không đọc được gói bài học có đáp án, không đọc được bài của bạn, không nộp thay bạn, không nộp khi đã khoá, không đổi được tiến trình tiết học.
- Phân hệ Ngân hàng & đề (nhánh `l360/nh`, sinh bằng `python3 tools/rules_nh.py`): 48/48 kiểm tra đạt (`tests/rules/rules_nh_test.py`) – giáo viên chỉ đóng góp vào kho tổ mình được gán, không tự đặt trạng thái “đã duyệt”, không ghi kho trường; tổ trưởng duyệt câu của các môn thuộc tổ mình (cần cấu hình môn → tổ), không đổi tác giả; quản trị dữ liệu ghi mọi kho; vai trò “Chỉ xem” không ghi kho dùng chung; lớp 1–5 và mã môn – lớp lệch đều bị chặn; nhật ký và lịch sử duyệt chỉ thêm mới, không sửa, không mạo danh; chỉ Admin cấp vai trò. Chạy lại: `cd tests/rules && firebase emulators:exec --only database --project demo-l360 "python3 rules_nh_test.py"`.

## Sức chứa của 360° Arena trên gói miễn phí

Đo bằng Firebase Emulator ngày 25/12/2026: một trận 40 học sinh, 20 câu không ảnh, 12 phút, giáo viên mở cả trang điều khiển và màn chiếu.

| Giới hạn miễn phí | Một trận dùng | Sức chứa |
| --- | --- | --- |
| Firebase: tải xuống 10 GB/tháng | 6,4 MB khi máy học sinh hỏi định kì; 2,8 MB khi giữ kết nối thường trực | khoảng 1.500–3.500 trận/tháng |
| Firebase: lưu 1 GB | 66 KB | khoảng 15.000 trận, sau đó cần dọn phiên cũ |
| Firebase: 100 kết nối thường trực cùng lúc | 1–2 kết nối của giáo viên | 50 suất dành cho học sinh, phần còn lại cho giáo viên; hết suất thì trang tự chuyển sang hỏi định kì |
| Firebase: 100 tài khoản mới mỗi giờ từ một địa chỉ mạng | mỗi máy mới tạo một tài khoản ẩn danh ở lần vào đầu tiên | vượt mức thì học sinh vào bằng Google hoặc máy tự thử lại |
| GitHub Pages: 100 GB/tháng (giới hạn mềm) | khoảng 0,5 MB cho lần mở đầu tiên của một máy, chưa tính ảnh cảnh | không phải điểm nghẽn |

- Câu hỏi có ảnh là phần tốn nhất, vì mỗi máy đều tải ảnh về. Ảnh mới thêm được nén còn khoảng 65 KB; một trận có 5 ảnh tốn thêm khoảng 17 MB.
- Vượt 10 GB trong tháng thì Firebase dừng cơ sở dữ liệu tới kì sau. Theo dõi ở Firebase Console → Realtime Database → Usage.
- Luật bảo mật có nhánh `net` để đếm suất kết nối của học sinh. Chưa xuất bản luật mới thì trận học sinh tự nhịp chạy bằng cách hỏi định kì, không lỗi.
- Đo lại: `python3 tests/arena/do_tai.py pace=hs n=40 q=20 nhip=36` (cần Firebase Emulator và trang chạy ở cổng 8392 với cấu hình giả lập).

## Phân hệ Ngân hàng & đề (lớp 6–12)

- Kho chung hệ thống là tệp tĩnh trong mã nguồn: soạn ở `data-src/nh/q/*.txt` (mỗi tệp chứa một hoặc nhiều phần `@shard <môn> <lớp>`), danh mục ở `data-src/nh/taxonomy.json`; chạy `python3 tools/build_nh.py` để kiểm tra (đáp án, trùng lặp, lớp 6–12) và sinh `data/nh/`. Kho trường, tổ, cá nhân lưu trên Firebase.
- Bản cập nhật nào có đổi tệp `firebase/database.rules.json` thì **quản trị viên cần xuất bản lại luật bảo mật** trong Firebase Console → Realtime Database → Rules; nếu chưa xuất bản, các thao tác ghi mà luật cũ chưa cho phép sẽ bị từ chối.
- Soát chất lượng ngân hàng: `python3 tools/build_nh.py --soat` (vị trí đáp án, phương án dài hơn hẳn, câu thiếu lời giải). Xem môn – lớp nào chưa đủ câu cho ma trận mặc định: `node tools/du_cau.js` hoặc `node tools/du_cau.js lich-su-10 toan`. Trang Tạo đề cũng báo ngay ở bước chọn môn.
- Lần đầu dùng: Quản trị dữ liệu → Phân quyền → “Khởi tạo cấu hình môn → tổ”, rồi “Gán tổ theo môn dạy” cho giáo viên (tổ trưởng chỉ duyệt được câu của tổ mình khi đã được gán tổ).
- AI: không lưu khoá AI nào trong mã nguồn hay trình duyệt; giáo viên sao chép lời nhắc sang ChatGPT/Gemini/Claude và dán kết quả về, mọi nội dung AI mang trạng thái “AI đề xuất”.
- Học liệu tải lên: tệp ≤ 10 MB chia khúc ~512 KB trong `nh/hlf/…` (cùng cơ chế với Kho biểu mẫu); tệp lớn hơn dùng liên kết.

## Thư viện chạy trên trình duyệt (không cần máy chủ)

- Chuyển Word sang PDF (`pdf.html`, nút "Giáo án PDF"): docx-preview (Apache-2.0) dựng trang, jsPDF (MIT) vẽ PDF dạng chữ, qpdf-wasm (Apache-2.0) đặt mật khẩu AES-256. Phông nhúng vào PDF: trình duyệt có Local Font Access (Chrome, Edge trên máy tính, giáo viên bấm Cho phép) thì lấy đúng phông cài trên máy; không thì dùng phông đi kèm cùng dáng, cùng độ rộng chữ ở `assets/fonts/` (L360 Serif thay Times New Roman, dựng từ TeX Gyre Termes theo GUST Font License; Liberation, Carlito, Gelasio, Roboto, Be Vietnam Pro theo SIL OFL 1.1; DejaVu Sans cho kí hiệu), xem `assets/fonts/LICENSE-fonts.txt`. Chữ gõ bằng .VnTime (TCVN3), VNI-Times được đổi sang Unicode.
- Âm thanh đúng/sai trong PowerPoint: `assets/sound/dung.wav`, `sai.wav` (tự tổng hợp, không bản quyền).
- Kiểm tra PowerPoint: mọi bài mẫu xuất ra đều qua kiểm tra lược đồ OOXML (chuyển cảnh, hiệu ứng, nút bấm, âm thanh).

## Kho biểu mẫu – nơi lưu tệp

Gói Firebase Spark không còn Cloud Storage miễn phí, nên tệp biểu mẫu được lưu thẳng trong Realtime Database: chia thành các khúc khoảng 500 KB (`forms/blob/<mã>/<số khúc>`), danh sách ở `forms/items`, nhóm ở `forms/groups`, lượt tải ở `forms/dl`. Mỗi tệp tối đa 10 MB; tệp lớn hơn dùng nút “Dán liên kết” (Google Drive, OneDrive). Với 1 GB của gói miễn phí, kho chứa được vài trăm biểu mẫu Word/Excel thông thường (50 KB – 2 MB mỗi tệp).

## Chi phí

Không phải trả phí với quy mô một trường khi dùng gói Firebase Spark miễn phí (100 kết nối đồng thời, 1 GB dữ liệu; mỗi tiết học khoảng 50–200 KB). Giáo viên dùng trợ lý AI quen thuộc (ChatGPT, Gemini hoặc Claude) để soạn giáo án qua lời nhắc chuẩn của Studio.

## 360° Arena và mở toàn bộ môn học (23/12/2026)
- Trang: `arena.html` (giáo viên), `arenachoi.html` (học sinh, `?ma=6 số`), `arenachieu.html` (màn chiếu). Lõi: `js/core/arena.js`; nhập tệp: `js/core/arenaimport.js`; giao diện: `assets/css/arena.css`.
- Dữ liệu nằm riêng ở nhánh `l360/arena`. **Phải xuất bản lại `firebase/database.rules.json`** thì Arena mới ghi được; các nhánh cũ không đổi.
- Kiểm thử luật: `tests/rules/rules_arena_test.py`.
- Kết nối: `arenachoi.html` mặc định đọc, ghi bằng REST (`js/core/store.js`, `LT`), không giữ kết nối thường trực. Chỉ phiên GV dẫn nhịp mới gọi `S.live()`. Giáo viên báo thay đổi cho học sinh qua `ctl/<uid>/v`.
- Đội: `ctl/<uid>/tm`; huy hiệu: `ctl/<uid>/bd`; hạng: `ctl/<uid>/r`; câu trả lời thẻ QR: `ctl/qrNN/a/<câu>`. Không cần thêm luật mới.
- Thẻ QR: `js/core/arenaquet.js`, thư viện nhận dạng `js/vendor/aruco.l360.min.js` (js-aruco2, MIT; bộ mã ARUCO_MIP_25h7, BSD).
- Môn học: khai báo ở `js/core/curriculum.js`; đường dẫn sách ở `data-src/sgk_khac.txt` → `python3 tools/build_sgk_khac.py`. Danh sách bài của môn mới lấy từ Phụ lục 1 của tổ.

## Báo cho giáo viên khi có bản cập nhật (28/12/2026)
Trước mỗi lần đưa bản mới lên:
1. Có thay đổi giáo viên cần biết thì thêm một mục vào **đầu** `data/capnhat.json`: `id` là ngày (`2026-12-28`; lần thứ hai trong ngày ghi `2026-12-28b`), `ten` là tên ngắn, `muc` là các gạch đầu dòng, `trang` (không bắt buộc) là trang để mở thử. Bản chỉ sửa lỗi nhỏ thì không cần thêm.
2. Chạy `python3 tools/build_pages.py`. Lệnh này ghi mã bản vào từng trang và vào `phienban.json`.
3. Đưa toàn bộ thư mục lên, gồm cả `phienban.json`.

Trang giáo viên đang mở hỏi lại `phienban.json` khoảng 10 phút một lần và mỗi khi quay lại tab. Máy học sinh và màn chiếu không hỏi, luôn dùng bản mới ở lần mở kế tiếp.

## Lưu bài, chính sách bảo mật, danh sách tệp (29/12/2026)

Riêng phần này chạy được với cả luật Firebase cũ lẫn luật mới.

- **Lưu bài.** Bài soạn ghi vào máy trước (IndexedDB `l360-bai`, tách theo tài khoản, mã ở `js/core/khobai.js`), rồi gửi lên `drafts/{uid}/{mã bài}` (`js/core/library.js`). Kèm theo là mục lục phiên bản `mine/{uid}/bai` và dấu “đang mở ở đâu” `mine/{uid}/mo`. Máy chủ chưa cho ghi hai nhánh này thì ứng dụng chỉ ghi bài như trước, giáo viên **không** thấy lỗi. Kho cũ trong localStorage tự chuyển sang, giữ một bản gốc.
- **Chính sách nội dung (CSP).** `tools/build_pages.py` ghi vào từng trang; trình duyệt chỉ chạy mã trong tệp của ứng dụng, của Google đăng nhập và Firebase. Khi viết mã: gắn sự kiện bằng `addEventListener` hoặc `phần tử.onclick = …`; thuộc tính `onclick="…"` có chèn biến thì lệnh sinh trang dừng và chỉ rõ chỗ. Nhúng khung, ảnh, video từ địa chỉ `https` nào cũng được. Nạp mã từ một địa chỉ mới thì phải thêm vào hàm `csp()`.
- **Trang nào nạp tệp nào** nằm trong `tools/trang/`: mỗi trang một tệp `.json`, mỗi bộ dùng chung một tệp `.txt` (mỗi dòng một tệp). Thêm tệp mã mới thì khai ở đây rồi chạy `python3 tools/build_pages.py`; lệnh báo khi có tệp chưa trang nào nạp hoặc khai tệp không tồn tại.

## 360° Arena làm lại (29/12/2026)

**Quản trị viên cần xuất bản lại `firebase/database.rules.json`.** Đăng luật trước hay sau khi trang lên đều được: Học theo nhịp độ, Tinh thông, Phòng Thi và Lớp học đã thử với cả hai bộ luật. Riêng **Sân chơi** ghi vào nhánh mới `arena/s/<mã>/san`, chỉ chạy khi có luật mới; máy chủ còn luật cũ thì màn chiếu báo rõ.

- **Khu và chủ đề.** `A.khu(meta)` trong `js/core/arena.js` là chỗ duy nhất quyết định phiên thuộc Học theo nhịp độ, Tinh thông, Sân chơi hay Phòng Thi. Phiên cũ tự quy về khu gần nhất.
- **Cảnh** ở `js/canh/`, **nhạc** ở `assets/nhac/` (danh mục `nhac.json`, mã dựng `tools/nhac/`, nguồn mẫu `NGUON.txt`), **nhân vật Tò He** ở `js/tohe/`, **trò Sân chơi** ở `js/san/` (khai ở `js/san/chung.js`, trò chưa xong đặt `chua: true`).
- **Gửi câu trả lời khi mạng "đứng ngầm".** Kết nối nằm yên trong lúc học sinh đọc đề bị thiết bị mạng cắt mà trình duyệt không biết, lần gửi kế tiếp treo 13–30 giây dù mạng vẫn tốt. `js/core/store.js`: mỗi lần gửi, đọc trên máy học sinh mở thêm đường mới sau 0,6–2,2 giây nếu đường cũ chưa trả lời (`goi`, tối đa bốn đường); ghi chồng cùng nội dung lên ô chỉ ghi một lần thì đọc lại để xác nhận (`khop`); kết nối thời gian thực có nhịp kiểm tra 9 giây (`thuTim`). Chữ "mất mạng" chỉ hiện khi `store.thu()` hỏi máy chủ không được.
- **Làm lại câu sai.** Học theo nhịp độ có `cfg.sua`: cuối bài mỗi câu sai làm lại một lần, ghi ở ô `500 + i`, đúng được nửa điểm. Tinh thông có `cfg.chang`: chia 1–6 chặng (`A.mocChang`), câu sai xuống cuối chặng, đúng hết mới qua chặng. Phiên mở trước 29/12/2026 không có hai cờ này nên giữ luật cũ. Không cần luật Firebase mới.
- **Kiểm thử** với Firebase giả lập: `tests/arena/tran.py` (trận 28 em, ba cách học), `tests/arena/lam_lai.py` (làm lại câu sai, chặng), `tests/san/tran.py`, `tests/san/vuan.py`, `tests/arena/quanli.py`, bốn tệp trong `tests/rules/`. Thêm `CSP=1` để giữ chính sách bảo mật như trang thật.

## Bản hướng dẫn sử dụng (30/12/2026)

Trang `huongdan.html` đọc `assets/huongdan/`: tệp PDF, ảnh từng trang và `index.json` (mục lục, chữ để tìm). Ba thứ này sinh từ `tools/huongdan/`:

1. Sửa chữ ở `noidung.py`, nhớ đổi ngày ở `BAN`. Giao diện đổi thì chụp lại ảnh, để vào `goc/` cùng tên cũ. Ảnh chỉ dùng tên học sinh, giáo viên tự đặt.
2. `python3 tools/huongdan/dung.py` dựng thử, báo trang nào tràn và ảnh nào thiếu.
3. `python3 tools/huongdan/dung.py dua` xuất PDF và thay `assets/huongdan/`, rồi chạy `python3 tools/build_pages.py` như mọi lần.

Chức năng ra sau bản PDF thì ghi tạm vào hằng `MOI` trong `js/pages/huongdan.js` để trang hiện mục “Cập nhật sau bản PDF”; khi làm bản mới thì để trống lại.

## Kiểm thử phần đề, phiếu, giáo án

- `python3 tests/nganhang/de_trong.py` (Firebase giả lập): đề, ma trận, phiếu còn phần trống vẫn mở được.
- `node tests/soanbai/doc_cau_tra_loi.js`, `node tests/soanbai/cong_thuc.js`: đọc câu trả lời của trợ lý AI, công thức.
- `python3 tests/tiendo/so_lieu.py` (Firebase giả lập): số liệu ở trang Tiến độ.
