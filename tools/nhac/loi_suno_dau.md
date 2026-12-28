# Mười bốn bài nhạc Arena tạo bằng Suno

Mỗi bài có bốn ô để dán: Title, Styles, Exclude styles, Lyrics. Bản cho máy đọc: `/home/claude/bu/suno.json` (cùng nội dung).

## Trước khi tạo
- **Xem giới hạn tải.** Năm 2026 Suno đổi chính sách: số lượt tải mỗi tháng và quyền dùng bài phụ thuộc gói tài khoản. Mở <https://help.suno.com/en/articles/13876865> khi đã đăng nhập để biết gói của thầy tải được bao nhiêu bài và có quyền dùng ngoài mục đích cá nhân hay không. Tôi chưa đọc được nội dung trang này, chỉ thấy tên bài trợ giúp.
- Vì lượt tải có hạn: tạo và nghe thoải mái trên trang, chỉ bấm tải bản đã chọn.

## Cách tạo
1. Vào Create, chọn chế độ Custom, mô hình mới nhất có trong tài khoản.
2. Dán Styles, Exclude styles (mục Advanced/More options), Title.
3. Để nút Instrumental **tắt**, dán ô Lyrics. Các thẻ trong ngoặc vuông chỉ dẫn từng đoạn, không phải lời hát.
4. Nếu bản ra có tiếng hát hoặc ngân nga: bật Instrumental (ô Lyrics sẽ ẩn), chỉ dùng Styles rồi tạo lại.
5. Weirdness khoảng 35%, Style influence khoảng 75%.

## Chọn bản nào
- Dài từ 2:20 đến 3:20. Ngắn hơn thì dùng Extend từ điệp khúc cuối. Dài hơn vẫn dùng được: `xu_ly.py` tự cắt theo ô nhịp.
- Nhịp đều từ đầu đến cuối, kết gọn, không nhỏ dần rồi tắt.
- Nghe một lần là nhớ được điệp khúc; đoạn cầu nối khác hẳn; điệp khúc cuối dày hơn.
- Bỏ bản có tiếng người, có đoạn chói, hoặc nghe giống một bài đã biết. Không gõ tên ca sĩ, nhạc sĩ, tên bài hát vào bất kì ô nào.

## Tải về và xử lí
- Tải WAV nếu gói cho phép, nếu không thì MP3. Đặt tên tệp theo mã bài: `phoden.wav`, `gatroi.mp3`…
- Chạy trong worktree nhac: `python3 tools/nhac/xu_ly.py <tệp vừa tải> <mã bài>`. Kịch bản cắt lặng, tìm điểm nối vòng, chuẩn âm lượng, đo nhịp và giọng, xuất vào `assets/nhac/`, ghi `nhac.json`, vẽ ảnh phổ vào `/home/claude/bu/xem/nhac/`.
- Làm trước năm bài: phoden, sanhe, hoanglien, sanh, trongtran.

