# Lesson 360° Studio – Xưởng AI kiến tạo bài học số từ giáo án

Ứng dụng web đi cùng giáo viên cả vòng làm việc của một tiết dạy: chọn bài theo Phụ lục 1, soạn giáo án cùng trợ lý AI, tải Word và PowerPoint, dạy trên lớp với màn chiếu và máy học sinh, giao luyện tập bằng 360° Arena, ra đề, điền báo giảng và xem lại dữ liệu. Dùng cho các môn từ lớp 6 đến lớp 12, giáo viên không cần biết lập trình.

Sản phẩm dự thi **AI Educamp 2027 – Trường học số** của Trường TH, THCS & THPT FPT Bắc Giang.
Tác giả: Nguyễn Hữu Hiệu, giáo viên Lịch sử, Tổ Khoa học xã hội.

| | |
|---|---|
| Ứng dụng | https://hieunh39.github.io/Lesson360-Studio/ |
| Dùng thử, không cần tài khoản | https://hieunh39.github.io/Lesson360-Studio/index.html?che-do=dien-tap&dev=1 |
| Hướng dẫn sử dụng (36 trang) | https://hieunh39.github.io/Lesson360-Studio/huongdan.html |

Ở bản dùng thử, dữ liệu chỉ nằm trên máy đang mở và không gửi lên máy chủ. Trang chủ có sẵn ba bước thử một tiết học trên cùng một máy: bấm **Dạy thử bài mẫu** rồi **Mở phòng**, bấm **Mở màn chiếu**, và vào lớp bằng mã phòng ở một tab khác. 360° Arena có sẵn một bộ mẫu 10 câu để chơi thử theo cách đó.

## Có những gì

| Nhóm | Công cụ | Làm được gì |
|---|---|---|
| Bài học | Soạn bài, Thư viện, Dạy học | Lời nhắc chuẩn cho ChatGPT, Gemini, Claude theo đúng bài trong Phụ lục 1; giáo án Word theo Công văn 5512 của Bộ GD&ĐT, PowerPoint, tiết học tương tác với 28 dạng hoạt động; thư viện tiết học dùng chung |
| | 360° Arena | Ôn tập, thi thử, giao bài bằng trò chơi với 12 dạng câu; học theo nhịp độ, tinh thông từng chặng, sân chơi theo đội, phòng thi, thẻ giấy QR cho lớp không có máy |
| Ngân hàng & đề | Ngân hàng câu hỏi, Tạo đề, Kho đề, Phiếu bài tập, Học liệu, Quản trị dữ liệu | Ma trận, bản đặc tả, đề và đáp án từ ngân hàng; ghi rõ nguồn và trạng thái thẩm định của từng câu |
| Kiểm tra & hồ sơ | Trộn đề, Word → PDF, Ảnh → Word, Check điểm, Phụ lục 1, Báo giảng | Trộn nhiều mã đề, nhận chữ từ ảnh đề, điền và đối chiếu điểm, điền cột “Tiết theo PPCT” của báo giảng tuần |
| Công việc | Lịch & ghi chú, Ghi chép họp, Kho biểu mẫu | Nhắc hạn, biên bản họp đúng thể thức, biểu mẫu dùng chung của trường |
| Theo dõi | Dữ liệu, Tiến độ | Minh chứng từng tiết dạy, số liệu sử dụng, tiến độ của tổ |

Tổ trưởng và quản trị viên có thêm trang duyệt tài khoản, danh sách lớp và phân quyền.

## Chạy và triển khai

Ứng dụng là trang tĩnh: GitHub Pages phục vụ trang, Firebase (gói miễn phí) giữ tài khoản và dữ liệu thời gian thực. Các bước cho một trường mới, cách đưa bản cập nhật và luật bảo mật nằm ở [docs/TRIEN-KHAI.md](docs/TRIEN-KHAI.md).

Chạy trên máy: `python3 -m http.server` trong thư mục này rồi mở `http://localhost:8000/?che-do=dien-tap&dev=1`.

## Thư mục

| Đường dẫn | Nội dung |
|---|---|
| `*.html`, `js/pages/` | Mỗi trang một tệp HTML và một tệp mã |
| `js/core/` | Bộ máy chung: dữ liệu, gói bài học, soạn bài, PowerPoint, Word, ngân hàng, báo giảng, Arena |
| `js/activities/` | 28 dạng hoạt động của tiết học |
| `js/canh/`, `js/tohe/`, `js/san/` | Cảnh, nhân vật Tò He, trò sân chơi của 360° Arena |
| `packs/` | Bài học mẫu của các môn và bản JSON |
| `skill/lesson-architect/` | Claude Skill chuyển giáo án thành gói bài học |
| `data/`, `data-src/` | Phụ lục 1, Syllabus, ngân hàng câu hỏi dùng chung và tệp nguồn để sinh ra chúng |
| `firebase/database.rules.json` | Luật bảo mật |
| `tools/` | Lệnh sinh trang, dữ liệu, nhạc, cảnh, bản hướng dẫn sử dụng |
| `tests/` | Kiểm thử, phần lớn chạy với Firebase giả lập |

## Dữ liệu của học sinh

Học sinh vào lớp bằng mã phòng, không cần tài khoản. Phòng học chỉ chứa mã và tên gọi ngắn; danh sách họ tên chỉ giáo viên đã được duyệt đọc được. Trong tiết học, máy học sinh không đọc được gói bài có đáp án; đáp án chỉ xuống máy khi giáo viên công bố. Mã nguồn không chứa khoá AI nào; `apiKey` trong `js/config.js` là mã định danh công khai của Firebase, quyền đọc và ghi do luật bảo mật quyết định.

## Minh bạch về AI

- Mã nguồn được viết theo cách vibe coding với trợ lý AI Claude của Anthropic: tác giả nêu yêu cầu, chọn phương án, kiểm thử, chỉnh sửa.
- Trong ứng dụng, giáo viên tự dán lời nhắc sang trợ lý AI mình dùng rồi dán kết quả về, tự soát trước khi dạy.
- 1.288 câu hỏi của kho chung do AI soạn, mang nhãn “AI đề xuất” cho tới khi tổ chuyên môn thẩm định. Đề có câu chưa thẩm định được ghi là bản nháp.

## Nguồn và giấy phép

- Ảnh minh hoạ: Wikimedia Commons và [Heritage Lens – Kinh Bắc Ký Sự](https://hieunh39.github.io/Kinh-Bac-ky-su/), ghi nguồn cạnh ảnh.
- Hình của 360° Arena (nhân vật, cảnh, huy hiệu, ảnh bìa) do dự án tự vẽ bằng mã.
- Nhạc và tiếng động soạn riêng cho ứng dụng, nguồn mẫu nhạc cụ ghi ở `assets/nhac/NGUON.txt`.
- Phông chữ: SIL OFL 1.1 và GUST Font License, ghi ở `assets/fonts/LICENSE-fonts.txt`.
- Thư viện: Firebase JS SDK, docx-preview, PDF.js, Tesseract.js, SheetJS Community Edition, qpdf (Apache-2.0); docx, jsPDF, PptxGenJS, JSZip, qrcode-generator, js-aruco2 (MIT).
