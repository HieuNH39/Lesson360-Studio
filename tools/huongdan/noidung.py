from khung import *
BAN = '30/12/2026'
S = Sach()
E = P = lambda n: f'{X1}{n}.webp'

# ===== Bìa =====
S.tho(f'''<div class="bia-t"><img class="fpt" src="{V5}fpt.png" alt="FPT Schools"><span>Bản {BAN}</span></div>
<div class="bia-l"><img src="{RP}assets/img/logo-l360.svg" alt=""><div><b>Lesson 360° Studio</b><span>Xưởng AI kiến tạo bài học số từ giáo án</span></div></div>
<h1>Hướng dẫn<br>sử dụng</h1>
<p class="bia-d">Soạn bài, dạy học tương tác, 360° Arena, ngân hàng đề, trộn đề, báo giảng, lịch và ghi chép. Làm từng bước, ảnh chụp giao diện đang dùng.</p>
<div class="bia-a">{may("index", (0, 0, 1366, 820), 596, kieu="lap")}{may(E("hs_chon"), None, 250)}</div>
<div class="bia-c"><div><b>Trường TH, THCS &amp; THPT FPT Bắc Giang</b><span>Năm học 2026–2027 · Tác giả: Nguyễn Hữu Hiệu</span></div><img src="{RP}assets/img/logo-hsh-trang.png" alt="Học Sử Hữu Hiệu"></div>''', 'bia', 'Bìa')

S.tho('@@MUCLUC@@', 'ml', 'Mục lục')

# ===== Tra cứu nhanh =====
MUON = [
    ('Soạn giáo án Word và PowerPoint cho một bài', 'Soạn bài', 'Soạn bài'), ('Sửa một hoạt động, thêm trò chơi vào bài', 'Soạn bài › Xem và sửa', 'Soạn bài', 3),
    ('Dùng lại tiết đồng nghiệp đã soạn, mở SGK đúng trang', 'Thư viện', 'Thư viện'), ('Dạy một tiết có học sinh làm bài trên máy', 'Dạy học', 'Dạy học trên lớp'),
    ('Ôn tập bằng trò chơi, thi thử, giao bài về nhà', '360° Arena', '360° Arena'), ('Tìm, chọn, soạn câu hỏi theo bài và mức độ', 'Ngân hàng câu hỏi', 'Ngân hàng câu hỏi'),
    ('Ra đề theo ma trận, có bản đặc tả và đáp án', 'Tạo đề', 'Tạo đề và Kho đề'), ('Làm phiếu bài tập, phiếu ôn tập ba mức', 'Phiếu bài tập', 'Phiếu bài tập, Học liệu'),
    ('Trộn đề Word có sẵn thành nhiều mã, lấy đáp án TN Maker', 'Trộn đề', 'Trộn đề'), ('Chuyển Word sang PDF, đặt mật khẩu tệp', 'Word → PDF', 'Word → PDF, Ảnh → Word'),
    ('Lấy chữ từ ảnh chụp đề hoặc PDF quét ra Word', 'Ảnh → Word', 'Word → PDF, Ảnh → Word'), ('Điền điểm vào mẫu FSP, CSDL; soát điểm đã nhập', 'Check điểm', 'Check điểm'),
    ('Xem kế hoạch dạy học của môn', 'Phụ lục 1', 'Phụ lục 1'), ('Điền tiết PPCT vào báo giảng tuần', 'Báo giảng', 'Báo giảng CSDL'),
    ('Ghi hạn nộp, lịch họp và được nhắc trước', 'Lịch &amp; ghi chú', 'Lịch và ghi chú'), ('Ghi biên bản họp, tải Word đúng thể thức', 'Ghi chép họp', 'Ghi chép họp, Kho biểu mẫu'),
    ('Lấy mẫu báo cáo, biên bản, kế hoạch của trường', 'Kho biểu mẫu', 'Ghi chép họp, Kho biểu mẫu', 1), ('Xem kết quả tiết dạy, làm khảo sát', 'Dữ liệu, Tiến độ', 'Dữ liệu và Tiến độ'),
    ('Duyệt tài khoản, tải danh sách lớp, nhập dữ liệu', 'Tài khoản, Danh sách lớp, Quản trị dữ liệu', 'Tổ trưởng và quản trị viên')]
S.tho('@@TRACUU@@', '', 'Tra cứu nhanh')

# ===== 1. Tài khoản và giao diện =====
S.chuong(1, 'Tài khoản và giao diện', 'troi', '', 'Giáo viên đăng nhập bằng email công ty @fpt.edu.vn. Học sinh không cần tài khoản, chỉ cần mã phòng.', 'hieunh39.github.io/Lesson360-Studio')
S.trang(h2('Đăng nhập lần đầu'),
    hai(hinh('dn', (330, 20, 520, 640), 318, chu='Trang đăng nhập giáo viên.'),
        buoc('Mở địa chỉ ở trên, bấm ' + nut('Đăng nhập') + ' ở góc phải.',
             'Bấm ' + nut('Đăng nhập bằng Google') + ' rồi chọn email @fpt.edu.vn. Muốn dùng mật khẩu riêng thì sang thẻ ' + nut('Tạo tài khoản') + '; hệ thống gửi thư xác minh, bấm liên kết trong thư là xong.',
             'Nhập họ tên đầy đủ, chọn môn dạy, bấm ' + nut('Gửi đăng kí') + '.',
             'Chờ tổ trưởng hoặc quản trị viên duyệt. Được duyệt, trang tự mở vào ứng dụng, không phải tải lại.') +
        ghi('Lưu ý', 'Mỗi người một tài khoản. Bài soạn, lịch, ghi chép và sổ báo giảng đều gắn với tài khoản, dùng chung sẽ lẫn của nhau.', 'canh'), '318px 1fr', 26),
    h2('Hồ sơ của thầy cô'),
    '<p>Bấm tên mình ở góc phải để mở trang Tài khoản: sửa họ tên, môn dạy, ảnh đại diện. Bấm ' + nut('Liên kết Google') + ' một lần thì các lần sau đăng nhập chỉ một chạm.</p>',
    h2('Máy và trình duyệt'),
    bang(['Ai dùng', 'Nên dùng', 'Ghi chú'],
         ['Giáo viên', 'Laptop, Chrome hoặc Edge', 'Đủ mọi tính năng, kể cả “Đọc để ghi” và lấy đúng phông chữ của máy khi chuyển PDF. Safari, iPad, điện thoại vẫn dùng được.'],
         ['Màn chiếu', 'Cùng laptop của giáo viên', 'Mở ở cửa sổ thứ hai, kéo sang máy chiếu rồi bấm toàn màn hình.'],
         ['Học sinh', 'Laptop, iPad hoặc điện thoại', 'Quét mã QR hoặc gõ mã phòng. Không cài gì.'], cot=(16, 29, 55)))
S.trang(h2('Làm quen với giao diện'),
    hinh('index', (0, 0, 1366, 640), 682, [(1, 12, 215), (2, 425, 47), (3, 1063, 72), (4, 1130, 72), (5, 1235, 72), (6, 946, 287)], 'Trang chủ. Menu và thanh trên cùng đứng yên khi cuộn trang.'),
    buoc('Menu chia nhóm, mỗi nhóm một màu: Bài học, Ngân hàng &amp; đề, Kiểm tra &amp; hồ sơ, Công việc, Theo dõi, Cài đặt.', 'Tên trang đang mở.', 'Chuông báo việc quá hạn và việc hôm nay, gõ thêm việc nhanh tại chỗ.',
         'Tài khoản. Tổ trưởng thấy số đăng kí đang chờ cạnh tên.', 'Nút ? mở trợ lý hướng dẫn ở mọi trang.', 'Học sinh nhập mã phòng ngay tại trang chủ.', cot=2),
    hai(hinh('tg2', (0, 0, 640, 440), 392, chu='Trợ lý hướng dẫn: gõ vài chữ như “báo giảng”, “trộn đề” để đọc ngay phần cần.'),
        hinh('mb1', (0, 0, 390, 490), 246, chu='Trên điện thoại, bấm ☰ để mở menu.', s=3), '392px 1fr', 30),
    ghi('Mẹo', 'Khi có bản mới, ứng dụng hiện thông báo ở góc phải dưới. Lưu việc đang làm rồi bấm “Cập nhật ngay”. Mục “Có gì mới” ở cuối menu ghi lại từng lần cập nhật.'))

# ===== 2. Soạn bài =====
S.chuong(2, 'Soạn bài', 'tim', 'Bài học', 'Một lần dán câu trả lời của trợ lý AI cho ra ba thứ khớp nhau: giáo án Word theo Phụ lục IV Công văn 5512, PowerPoint dùng không cần mạng và tiết học trên máy học sinh.', 'Menu › Soạn bài')
S.trang(hinh('gb1', (0, 0, 1102, 1075), 540, 'tu'),
    buoc('Chọn Môn, Lớp, Bài. Danh sách lấy theo Phụ lục 1 của tổ; bài chưa có thì chọn “Gõ tên bài khác”.', 'Bỏ tích những tiết chưa soạn. Cột phải hiện tiết PPCT, tuần, trang SGK.',
         '<b>Soạn nhanh</b>: dán một lần. <b>Soạn kĩ</b>: dán hai lần, giáo án sâu hơn, bài giảng đã soát.', 'Bấm ' + nut('Sao chép lời nhắc') + ', mở ChatGPT, Gemini hoặc Claude rồi dán. Nên đính kèm trang SGK của bài.',
         'Sao chép cả câu trả lời, dán vào ô này. Ứng dụng tự đọc và dựng bài.', cot=2),
    ghi('Mẹo', 'Trợ lý AI trả lời dở dang thì bấm “Sao chép câu viết tiếp”, gửi đi rồi dán phần mới xuống dưới phần cũ.'))
S.trang(h2('Xem lại, tải về, mở lớp'),
    hai(hinh('gb4', (404, 92, 698, 1108), 398, 'tu', doi={3: (430, 318), 4: (614, 596), 5: (908, 1026)}),
        buoc('Tải giáo án Word, PowerPoint hoặc giáo án PDF.', 'Với từng tiết: ' + nut('Xem và sửa') + ' để chỉnh nội dung, ' + nut('Mở lớp') + ' để dạy ngay.',
             'Những chỗ nên soát trước khi dạy, ví dụ số liệu cần đối chiếu SGK. Danh sách này chỉ thầy cô thấy.', 'Thẻ <b>Giáo án</b> xem bản Word. Thẻ <b>Bài giảng</b> hiện đúng như trên màn chiếu.',
             'Lật từng trang chiếu. Trang câu hỏi có đáp án ngay bên dưới để soát.', 'Bấm tên hoạt động để nhảy tới, bấm ' + nut('Sửa') + ' để chỉnh hoạt động đó.') +
        ghi('Đã có giáo án Word?', 'Mở “Tuỳ chọn thêm”, chọn tệp .docx ở ô “Có sẵn giáo án Word?”, rồi làm như soạn mới. Nội dung của thầy cô được giữ, ứng dụng xếp lại theo mẫu và bổ sung phần thiếu.') +
        ghi('Không dùng AI?', 'Bấm “Tự dựng khung, không dùng AI” để lấy khung giáo án đúng mẫu rồi tự viết.'), '398px 1fr', 24),
    h2('Soạn nhanh hay Soạn kĩ?'),
    bang(['', 'Soạn nhanh', 'Soạn kĩ'], ['Số lần dán', 'Một lần, có đủ giáo án và bài giảng', 'Lần một ra giáo án, lần hai ra bài giảng của từng tiết'], ['Hợp với', 'Bài dạy hằng ngày, cần gấp', 'Tiết dự giờ, thao giảng'], cot=(14, 35, 51)),
    h2('Bài được lưu ở đâu'),
    ds('Trên máy, rồi tự gửi lên máy chủ. Soạn ở nhà, đến trường đăng nhập là thấy.', 'Mất mạng vẫn soạn được, có mạng lại bài tự gửi.', 'Mở một bài ở hai nơi thì ứng dụng cho chọn giữ bản nào.', 'Tìm lại ở “Bài đã soạn” hoặc “Bài của tôi”.', cot=2))
S.trang(h2('Giáo án Word'),
    hai(ba(hinh(P('g-1'), None, 200), hinh(P('g-2'), None, 200), cot=2, gap=12),
        ds('Đủ mục tiêu, thiết bị, bốn bước tổ chức từng nhiệm vụ, đề bài, đáp án, lời giảng.', 'Có năng lực số theo Thông tư 02/2025, năng lực AI theo Quyết định 2422, suy ra từ hoạt động thật trong bài.', 'Hướng dẫn về nhà, phiếu học tập, bảng kí xác nhận của tổ chuyên môn.', 'Khổ A4, Times New Roman, sửa tiếp trong Word bình thường.'), '412px 1fr', 22),
    ghi('Tên tệp', 'Tự đặt theo quy định Edoc: cấp học, khối, tổ và môn, KHBD, tuần và tiết, tên bài, tên giáo viên, số bản. Ví dụ <span class="ma" style="white-space:normal">THPT_K10_XaHoi-Lichsu_KHBD_T8-Tiet8_…_NguyenHuuHieu_v1</span>'),
    h2('PowerPoint'),
    ba(*[hinh(P(x), None, 218) for x in ('s-01', 's-11', 's-12', 's-13', 's-15', 'c-thales')], cot=3),
    ds('Mỗi bài một bộ màu, hoạ tiết, tranh mở mục hợp với môn và chủ đề.', 'Bấm tới đâu hiện tới đó. Câu trắc nghiệm: học sinh chọn phương án nào thì bấm thẳng vào phương án đó, đúng sai có tiếng.', 'Nút “► N phút” ở cuối trang là đồng hồ, hết giờ có báo.',
       'Lời giảng nằm ở phần Ghi chú.', 'Công thức, đồ thị, sơ đồ là đối tượng của PowerPoint, bấm vào sửa được.', 'Phông mặc định Cambria và Calibri; đổi sang Times New Roman trước khi tải nếu cần.', cot=2))
S.trang(h2('Xem và sửa bài'),
    hinh('xs1', (0, 0, 1102, 640), 600, 'tu', doi={4: (938, 487), 5: (1070, 566)}),
    buoc('Khung xem trước đúng như màn chiếu. Bấm vào chữ hoặc ảnh để sửa ngay chỗ đó; ' + nut('Xem cả bài') + ' để lật toàn màn hình.', 'Từng hoạt động của tiết: đổi tên, số phút, lên xuống, nhân đôi, xoá.',
         'Lưu nháp. Ứng dụng cũng tự lưu khi thầy cô sửa.', 'Lưu rồi sang trang Dạy học với tiết này để chạy thử.', 'Chia sẻ tiết học cho cả trường.', cot=2),
    h2('28 dạng hoạt động'),
    '<p>Bấm “+ Thêm hoạt động” ở cuối bài để chèn. Lời nhắc soạn bài cũng tự chọn dạng hợp với môn.</p>',
    bang(['Khi cần', 'Chọn'],
         ['Trình bày, hỏi đáp', 'Bài giảng trực quan · Trắc nghiệm · Hai vòng, học từ bạn · Viết ngắn / Phiếu thoát · Video có câu hỏi · Tình huống rẽ nhánh · Tìm bước sai'],
         ['Trò chơi', 'Trò chơi ô chữ · Vòng quay may mắn · Thẻ ghi nhớ lật · Lựa chọn của nhóm (đấu giá) · Trò chơi / công cụ web. Trắc nghiệm có thêm ba kiểu chơi: Mảnh ghép bí ẩn, Hộp quà bí mật, Rung chuông vàng'],
         ['Sắp xếp, thao tác', 'Chọn thẻ + giả thuyết · Ghép nối · Sắp xếp trình tự · Kéo điểm trên hình · Gắn tên lên hình · Cân bằng phương trình · Gõ nhịp · Ma trận 2 × 2'],
         ['Nhóm, khám phá', 'Nhiệm vụ nhóm (hồ sơ) · Triển lãm, nhận xét chéo · Khám phá di sản · Cả lớp cùng đo'],
         ['Tự đánh giá', 'Bày tỏ quan điểm (bốn góc) · Bảng KWL · Kế hoạch, cam kết · Bảng kiểm'], cot=(20, 80)),
    ghi('Công thức', 'Gõ giữa hai dấu $, ví dụ <span class="ma">$\\frac{a}{b}$</span>, <span class="ma">$\\sqrt{2}$</span>; phương trình hoá học <span class="ma">$\\ce{2H2 + O2 -> 2H2O}$</span>. Màn chiếu, Word và PowerPoint đều hiện đúng dạng.'))

# ===== 3. Thư viện =====
S.chuong(3, 'Thư viện', 'tim', 'Bài học', 'Mọi tiết học đồng nghiệp đã chia sẻ, xếp đúng bài trong SGK và ghi tên người soạn.', 'Menu › Thư viện')
S.trang(hinh('tv3', (0, 0, 1102, 690), 682, [(1, 505, 98), (2, 24, 472), (3, 650, 620), (4, 1010, 207), (5, 1050, 68)]),
    buoc('Chọn THCS hoặc THPT, chọn môn rồi chọn lớp.', 'Bấm tên bài. Nhãn bên phải cho biết bài đã có mấy tiết.', 'Tiết đã có: ' + nut('Xem trước') + ', ' + nut('Dạy') + ' ngay, hoặc ' + nut('Nhân bản &amp; sửa') + ' thành bài của mình.', 'Chưa ưng hoặc chưa có thì ' + nut('Soạn tiết mới') + ', ứng dụng điền sẵn môn, lớp, bài.', 'Mở sách giáo khoa trực tuyến; nút “SGK trang …” mở đúng trang của bài.', cot=2),
    h2('Chia sẻ tiết của mình'),
    '<p>Ở trang Xem và sửa bài, bấm ' + nut('Đăng thư viện') + '. Mọi giáo viên trong trường thấy và dùng được, có ghi tên người soạn. Sửa bài rồi đăng lại thì bản trong thư viện được thay; muốn rút về thì bấm “Gỡ”.</p>',
    ds('Người khác bấm “Nhân bản &amp; sửa” là làm trên bản sao, bài gốc của thầy cô không đổi.', 'Bài đang soạn dở chỉ mình thầy cô thấy, cho tới khi đăng.', cot=2),
    ghi('Lưu ý', 'Đường dẫn SGK mở lệch trang thì tổ trưởng hoặc quản trị viên bấm “Sai trang?” để chỉnh một lần cho cả cuốn.', 'canh'))

# ===== 4. Dạy học trên lớp =====
S.chuong(4, 'Dạy học trên lớp', 'tim', 'Bài học', 'Giáo viên điều khiển trên laptop, màn chiếu cho cả lớp xem, mỗi học sinh làm trên máy của mình. Ai cũng phải trả lời, thầy cô thấy ngay ai hiểu, ai chưa.', 'Menu › Dạy học')
S.trang(h2('Mở phòng'), hinh('dh1', (0, 0, 1102, 925), 560, [(1, 22, 505), (2, 226, 600), (3, 497, 340), (4, 766, 176), (5, 766, 452), (6, 766, 813)]),
    buoc('Chọn môn và khối.', 'Chọn bài theo Phụ lục 1.', 'Chọn tiết: bài của tôi, bài mẫu hoặc bài lấy từ thư viện.', 'Chọn lớp. Sĩ số và tên học sinh lấy theo danh sách lớp.', 'Chọn số nhóm. Mã phòng để trống thì máy tự đặt.', 'Bấm ' + nut('Mở phòng') + ', rồi ' + nut('Mở màn chiếu') + ' và kéo cửa sổ đó sang máy chiếu.', cot=2),
    ghi('Trước giờ dạy 10 phút', 'Mở phòng, bật màn chiếu để hiện mã QR. Học sinh vào dần, tên hiện trên phòng chờ. Bấm “Bắt đầu tiết học” thì em chưa vào được ghi Vắng, vào sau ghi Muộn.'))
S.trang(h2('Trong giờ học'),
    hinh(E('gv_live'), (0, 0, 1920, 1080), 624, [(1, 118, 230), (2, 446, 303), (3, 443, 405), (4, 443, 520), (5, 443, 704), (6, 1453, 128), (7, 1453, 666), (8, 1608, 84)], 'Bảng điều khiển của giáo viên. Tên học sinh trong ảnh là tên giả lập.'),
    buoc('Các bước của tiết, bấm để nhảy tới.', '<b>Nút lớn</b> luôn là việc tiếp theo: Hiện tiếp, Khoá, Công bố… Dùng phím → hoặc bút trình chiếu cũng được.', 'Nút phụ: thêm 10 giây, gọi tên ngẫu nhiên, hiện kết quả, xếp hạng, màn đen, âm thanh.', 'Lời giảng của trang đang chiếu, chỉnh được cỡ chữ.',
         'Bài làm của lớp hiện dần theo thời gian thực.', 'Đang chiếu và trang kế tiếp.', 'Sơ đồ lớp: ô đầy màu là đã gửi. Biểu tượng khoá là em rời màn hình. Bấm vào một em để xem hoặc nhả mã.', 'Minh chứng và kết thúc tiết.', cot=2),
    hai(hinh(E('mc_live'), None, 330, chu='Màn chiếu lúc cả lớp đang làm, thầy cô đã bấm hiện Kết quả.'), hinh(E('mc_kq'), None, 330, chu='Công bố đáp án: số bạn đúng, vì sao đúng, gợi ý hỏi lại phương án sai nhiều.')),
    ds('Khi nghe giảng, học sinh bấm Em hiểu, Chưa rõ, Cần ví dụ; chỉ thầy cô thấy.', 'Đáp án và lời giảng chưa mở thì máy học sinh không nhận được.', 'Màn chiếu không có tiếng: rê chuột trên màn chiếu, bấm “Bật âm thanh”.', 'Lúc giảng, thầy cô bấm “Hiện tiếp” để ý hiện dần trên màn chiếu.', cot=2))
S.trang(h2('Kết thúc tiết'),
    hai(hinh(E('gv_nhanxet'), (560, 88, 800, 910), 330, chu='Nhận xét soạn sẵn từ số liệu của tiết, sửa trực tiếp trong ô.'),
        '<p>Bấm ' + nut('Minh chứng &amp; kết thúc') + ' rồi chọn:</p>' +
        bang(['Muốn', 'Chọn'], ['Nhận xét học sinh', '“Nhận xét học sinh sau tiết”. Máy chọn khoảng 30% sĩ số, ưu tiên em chưa được nhận xét gần đây; mỗi em một câu dưới 100 kí tự. Sửa rồi tải Excel hai cột.'],
             ['Minh chứng', 'Tệp cá nhân, tệp nhóm (mở bằng Excel) hoặc báo cáo tổng kết để in, lưu PDF.'], ['Gửi link cho lớp', '“Sao chép đường dẫn cho học sinh”.'], ['Kết thúc', '“Kết thúc tiết &amp; lưu vào bảng dữ liệu”. Số liệu chuyển sang trang Dữ liệu.'], cot=(30, 70)) +
        ghi('Dọn phòng cũ', 'Mỗi phòng giữ tên gọi và bài làm của học sinh. Cuối trang Dạy học có “Phòng gần đây” để mở lại, và ô tự dọn sau 7, 30, 90 ngày. Bản tổng kết tiết học vẫn giữ.'), '330px 1fr', 24),
    h2('Những điều nên biết khi dạy'),
    bang(['Tình huống', 'Ứng dụng làm gì'],
         ['Theo dõi thời gian', 'Dải tiến trình trên màn chiếu: mỗi hoạt động một đoạn màu, có “Đã học”, “Còn” và nhãn Đúng tiến độ, Chậm hoặc Nhanh.'],
         ['Học sinh làm việc riêng', 'Chế độ tự học mở toàn màn hình, chặn sao chép và dán. Em rời bài thì có biểu tượng khoá trên sơ đồ lớp. SGK và trò chơi web không bị tính là rời bài.'],
         ['Ghi vở', 'Phần “Ghi vào vở” tự vào Vở ghi trên máy học sinh để em xem lại.'],
         ['Mạng chập chờn', 'Bài học sinh vừa gửi được giữ trên máy và tự gửi lại khi có mạng.'],
         ['Đi quanh lớp', 'Đăng nhập trên điện thoại, mở đúng địa chỉ trang điều khiển đang mở trên laptop là điều khiển được tiết học.'],
         ['Nhiều lớp học cùng lúc', 'Máy học sinh mặc định ở chế độ tiết kiệm kết nối. Chỉ bật “Kết nối tức thời” khi trình diễn, vì cả trường dùng được khoảng 90 máy như vậy cùng lúc.'], cot=(26, 74)))

# ===== 5. Học sinh =====
S.chuong(5, 'Học sinh vào tiết học', 'tim', 'Bài học', 'Trang này in ra hoặc chiếu cho lớp xem trong lần đầu.', 'mã QR trên màn chiếu, hoặc trang chủ › Học sinh vào lớp')
S.trang(ba(hinh(E('hs_vao'), None, 218, chu='1. Vào phòng, chọn tên hoặc số thứ tự.'), hinh(E('hs_chon'), None, 218, chu='2. Đọc câu hỏi, chọn, bấm nút gửi.'), hinh(E('hs_kq'), None, 218, chu='3. Thầy cô công bố, em xem vì sao.')),
    buoc('Quét mã QR trên màn chiếu. Không quét được thì mở <b>hieunh39.github.io/Lesson360-Studio</b>, nhập mã phòng vào ô “Học sinh vào lớp”.', 'Bấm vào tên của mình, chọn nhóm nếu có, bấm ' + nut('Vào lớp') + '.', 'Làm theo màn hình. Hoạt động nào mở thì máy em hiện hoạt động đó.',
         'Chọn xong nhớ bấm nút gửi ở cuối trang. Nút mang tên theo bài, ví dụ “Đặt viên đá”, “Thắp đèn”.', 'Bấm <b>SGK</b> để mở đúng trang sách, <b>Vở ghi</b> để xem lại phần đã chép.', 'Cuối giờ xem điểm, góp ý hai chạm cho thầy cô.', cot=2),
    h2('Khi gặp trục trặc'),
    bang(['Em thấy', 'Em làm'],
         ['“Không tìm thấy phòng”', 'Gõ lại đúng mã trên màn chiếu, chữ và số không có khoảng trắng.'],
         ['Tên của em bị mờ', 'Có bạn đã bấm nhầm. Báo thầy cô nhả mã rồi chọn lại.'],
         ['Trang báo rời bài', 'Bấm vào màn hình để quay lại toàn màn hình. Thầy cô thấy số lần em rời bài.'],
         ['Tải lại trang, tắt máy', 'Mở lại đường dẫn cũ. Máy nhớ em là ai, bài đã gửi vẫn còn.'],
         ['Kéo thả khó trên điện thoại', 'Chạm vào từ hoặc thẻ, rồi chạm vào chỗ cần đặt.'], cot=(32, 68)),
    ghi('Quyền riêng tư', 'Học sinh không tạo tài khoản, không nhập email hay số điện thoại. Màn chiếu và máy các bạn chỉ thấy mã và tên gọi, không thấy họ tên đầy đủ.'))

# ===== 6. Arena =====
S.chuong(6, '360° Arena', 'arena', 'Bài học', 'Ôn tập, thi thử, giao bài bằng trò chơi. Mỗi em một nhân vật Tò He, đúng sai hiện ngay, câu sai được làm lại.', 'Menu › 360° Arena')
S.trang(hinh('ar1', (0, 0, 1280, 700), 682, [(1, 276, 119), (2, 606, 119), (3, 935, 119), (4, 1081, 430), (5, 968, 430), (6, 14, 165)]),
    buoc('Tải tệp Word, PDF hoặc Excel: máy tự tách câu và nhận đáp án.', 'Soạn từng câu, nhìn đúng như trên máy học sinh.', 'Lấy bộ đồng nghiệp đã chia sẻ.', nut('Bắt đầu') + ': chơi trên lớp.', nut('Giao bài') + ': giao về nhà, có hạn nộp.', 'Phiên và báo cáo, Thẻ QR, Cách vào phòng.', cot=2),
    h2('Mười hai dạng câu'),
    hai(hinh('ar_dang', (20, 160, 1200, 560), 386), ds('Chấm tự động: trắc nghiệm, nhiều đáp án, Đúng / Sai, Đúng / Sai 4 ý, điền khuyết, kéo từ vào chỗ trống, ghép cặp, phân loại, sắp xếp.', 'Giáo viên chấm: tự luận.', 'Không tính điểm: khảo sát, đám mây từ.', 'Mỗi câu thêm được ảnh, công thức, lời giải thích, thời gian và điểm riêng.'), '386px 1fr', 22),
    ghi('Tệp Word để tải lên', 'Đáp án đúng nhận theo một trong các cách: tô đỏ, gạch chân, dòng “Đáp án: C” dưới câu, hoặc bảng đáp án cuối đề. Bấm ' + nut('Word mẫu') + ' trong hộp Nhập câu hỏi để lấy mẫu. Câu nào máy chưa chắc sẽ được đánh dấu để thầy cô soát trước khi lưu.'))
S.trang(h2('Chọn cách học rồi mở phòng'),
    hai(hinh('ar_cua', (0, 0, 1280, 860), 400), bang(['Cách học', 'Dùng khi'], ['Học theo nhịp độ', 'Luyện nhanh. Biết ngay đúng sai; câu sai quay lại một lần ở cuối bài.'], ['Tinh thông', 'Cần cả lớp nắm chắc. Bài chia chặng, đúng hết mới qua chặng.'], ['Sân chơi', 'Chơi theo đội: Trống Trận, Vụ án 0 giờ.'], ['Phòng Thi', 'Thi thử. Một đồng hồ chung, rà soát rồi mới nộp.'], ['Thẻ giấy QR', 'Lớp không có máy.'], ['Giao về nhà', 'Bài tập có hạn nộp.'], cot=(36, 64)), '400px 1fr', 18),
    hai(hinh('ar_mp', (200, 0, 880, 860), 330, chu='Thẻ cài đặt: chủ đề, cách làm, lớp, số câu, thời gian.'),
        buoc('Chọn chủ đề của sân đấu.', '<b>Em tự làm</b>: mỗi em đi theo tốc độ riêng. <b>Thầy cô dẫn từng câu</b>: cả lớp cùng một câu, công bố rồi giảng.', 'Chọn lớp để học sinh bấm tên, hoặc để vào tự do.', 'Chỉnh số câu, thời gian. Lựa chọn ít dùng nằm ở “Cài đặt khác”.', 'Bấm ' + nut('Mở phòng') + '. Màn chiếu hiện mã 6 chữ số và mã QR.') +
        ghi('Mẹo', 'Cài đặt hay dùng thì đặt tên và lưu thành mẫu ở cuối thẻ, lần sau chọn là xong.'), '330px 1fr', 24),
    ba(hinh(E('ar_cho'), None, 218, chu='Phòng chờ.'), hinh(E('ar_nhip'), None, 218, chu='Học theo nhịp độ.'), hinh(E('ar_tinh'), None, 218, chu='Tinh thông, cả lớp cùng leo núi.')))
S.trang(h2('Điều khiển trận'),
    hai(hinh(E('sc_trong_danh'), None, 318, chu='Trống Trận: trả lời đúng để đội được gõ trống, gõ đúng nhịp thì đẩy lùi đội bạn.'), hinh(E('sc_vuan_dieutra'), None, 318, chu='Vụ án 0 giờ: mỗi câu đúng mở một manh mối, họp tổ rồi phá án.')),
    bang(['Nút trên màn chiếu', 'Tác dụng'],
         ['Bắt đầu, Tự bắt đầu sau', 'Vào trận ngay hoặc hẹn số phút chờ.'], ['Xem cả lớp', 'Mọi học sinh trên một màn. Bấm vào một em để xem bài làm của em đó.'],
         ['Nút tròn góc phải dưới', 'Gọi ngẫu nhiên, nhắc bạn chậm, thả biểu cảm; Học theo nhịp độ có thêm nhân điểm.'], ['Tạm dừng, Dừng để giảng', 'Đồng hồ và máy cả lớp cùng dừng để thầy cô giảng.'], cot=(33, 67)),
    h2('Phím tắt'),
    bang(['Phím', 'Việc', 'Phím', 'Việc'], ['Cách, →', 'Bước tiếp', 'M', 'Bật, tắt tiếng'], ['P', 'Tạm dừng', 'F', 'Toàn màn hình'], ['G', 'Gọi ngẫu nhiên', 'N', 'Nhắc bạn (em tự làm)'], ['1, 2, 3 và C', 'Đổi thẻ, xem cả lớp (Học theo nhịp độ)', 'T, A', 'Thêm 15 giây, tự chạy (thầy cô dẫn)'], cot=(17, 36, 11, 36)),
    h2('Học sinh vào phòng'),
    hai(hinh('ar_vao', (260, 20, 1010, 600), 320, chu='Mục Cách vào phòng: ba cách, không cần gửi link.'),
        buoc('Gõ <b>hieunh39.github.io/Lesson360-Studio/v</b> rồi nhập mã 6 chữ số.', 'Quét mã QR dán ở lớp. In một lần, dùng cho mọi phiên.', 'Bấm biểu tượng 360° Arena đã thêm vào máy.') +
        '<p>Em nhập tên hoặc chọn tên trong danh sách, chọn nhân vật rồi chờ vào trận. Nút cài đặt ở góc trên có chữ to, đọc câu hỏi, nhạc và tiếng động.</p>', '320px 1fr', 22))
S.trang(h2('Sau trận: tổng kết và báo cáo'),
    hai(hinh('ar_bc2', (240, 0, 1040, 1010), 372, chu='Báo cáo của phiên (số liệu mẫu).'),
        ds('<b>Tổng kết</b> trên màn chiếu có ba thẻ: từng bạn từng câu, câu cần dạy lại (đúng dưới 60%), mọi câu. Bấm ' + nut('Chữa bài') + ' hoặc số câu để chiếu lại; phím H ẩn hiện đáp án.', '<b>Phiên và báo cáo</b>: xem theo học sinh, theo câu, số lần rời màn hình. Tải Excel, in hoặc lưu PDF.', '<b>Giao lại câu sai</b>: máy lấy đúng những câu lớp còn yếu thành bài luyện.', 'Học sinh xem lại từng câu có lời giải, luyện lại câu sai, ôn bằng thẻ ghi nhớ.'), '372px 1fr', 22),
    h2('Giao về nhà'),
    hai(buoc('Ở Thư viện bấm ' + nut('Giao bài') + '.', 'Chọn <b>Luyện tới khi vững</b>, <b>Làm một lượt</b> hoặc <b>Bài kiểm tra</b>.', 'Đặt hạn nộp, có thể hẹn giờ mở.', 'Bấm ' + nut('Giao bài') + ' ở góc phải, gửi link, mã hoặc mã QR cho lớp.', 'Theo dõi từng em, gia hạn hoặc đóng bài ở trang của phiên.'), hinh('ar_giao', (190, 0, 900, 690), 350), '1fr 350px', 22),
    h2('Lớp không có máy: thẻ giấy QR'),
    hai(ds('Mục <b>Thẻ QR</b>: in mỗi em một thẻ, một lần dùng mãi. In đen trắng, giấy thường, không ép bóng.', 'Khi mở phòng chọn Thẻ giấy QR. Chiếu câu hỏi, học sinh xoay thẻ để chữ đáp án nằm trên cùng rồi giơ lên.', 'Thầy cô lia điện thoại, máy đọc cả lớp một lượt. Dùng cho câu một đáp án đúng, tối đa bốn phương án.'), hinh('ar_the', (270, 230, 980, 400), 330), '1fr 330px', 22))

# ===== 7. Ngân hàng câu hỏi =====
S.chuong(7, 'Ngân hàng câu hỏi', 'dao', 'Ngân hàng &amp; đề', 'Câu hỏi lớp 6–12 theo môn, chủ đề, mức độ. Chọn câu ở đây rồi đưa vào đề, phiếu hoặc Arena.', 'Menu › Ngân hàng câu hỏi')
S.trang(hinh('nh', (0, 0, 1102, 640), 600, 'tu', doi={4: (222, 137), 5: (470, 106)}),
    buoc('Lọc theo cấp, lớp, môn, học kì, chủ đề, mức độ, dạng câu, trạng thái, nguồn.', 'Tìm theo từ khoá, không cần gõ dấu.', 'Tích chọn câu. Bấm vào câu để xem đáp án, lời giải, yêu cầu cần đạt, nguồn.', '<b>AI soạn câu</b>: sao chép lời nhắc, dán vào trợ lý AI, dán kết quả về.', 'Tự nhập câu mới, có công thức, bảng, ảnh, biểu đồ.', 'Chọn xong, thanh dưới cùng cho đưa vào đề, tạo phiếu, lưu bộ sưu tập, xuất Word, PDF hoặc Excel.', cot=2),
    h2('Trạng thái của câu'),
    bang(['Nhãn', 'Nghĩa là'], ['AI đề xuất', 'Câu do AI soạn, chưa ai thẩm định. Kho chung ban đầu gồm toàn câu loại này.'], ['Chờ duyệt', 'Giáo viên đã gửi vào kho tổ hoặc kho trường.'], ['Cần chỉnh sửa', 'Người duyệt yêu cầu sửa lại rồi gửi lại.'], ['Đã kiểm duyệt', 'Dùng được trong đề, phiếu chính thức.'], cot=(20, 80)),
    ghi('Lưu ý', 'Câu “AI đề xuất” phải được tổ chuyên môn đọc lại trước khi dùng trong kiểm tra chính thức. Đề có câu chưa duyệt sẽ được ghi là bản nháp.', 'canh'))

# ===== 8. Tạo đề, Kho đề =====
S.chuong(8, 'Tạo đề và Kho đề', 'dao', 'Ngân hàng &amp; đề', 'Sáu bước từ ma trận đến bộ đề nhiều mã, có bản đặc tả, đáp án và hướng dẫn chấm.', 'Menu › Tạo đề')
S.trang(hinh('de2', (0, 0, 1102, 1000), 520, 'tu', doi={1: (1010, 142)}, chu='Bước 2: ma trận. Số nhỏ dưới mỗi ô là số câu ngân hàng đang có; ô thiếu câu được tô màu.'),
    buoc('<b>Thông tin đề</b>: lớp, môn, loại đề, thời gian. Chọn mẫu Công văn 7991, mẫu tự luận, đề 15 phút, mẫu theo cấu trúc thi tốt nghiệp (chỉ để ôn lớp 12) hoặc tự thiết kế. Trang báo ngay ngân hàng đủ hay thiếu câu.', '<b>Ma trận</b>: (1) cách chia mức độ, (2) các phần của đề, (3) chủ đề trong phạm vi, (4) số câu từng ô.', '<b>Bản đặc tả</b>: yêu cầu cần đạt điền từ danh mục, sửa được.', '<b>Chọn câu hỏi</b>: máy chọn sẵn, thầy cô đổi từng câu, thêm từ ngân hàng hoặc nhờ AI soạn câu còn thiếu.', '<b>Kiểm tra chất lượng</b>: tổng điểm, thời gian, tỉ lệ mức độ, câu trùng, lỗi đáp án, chính tả.', '<b>Mã đề, xuất, lưu</b>: số mã đề, định dạng, rồi tải bộ đề hoặc lưu vào Kho đề.', cot=2),
    ghi('Mẹo', 'Ma trận dùng nhiều lần thì bấm “Lưu ma trận + đặc tả”. Lần sau mở bằng nút “Mở ma trận đã lưu” ở góc trên.'))
S.trang(h2('Soát đề, xuất đề'), hinh('de5', (20, 142, 1062, 340), 600, chu='Bước 5: dòng xanh là đạt, dòng vàng là chỗ cần lưu ý trước khi dùng.'), hinh('de6', (20, 415, 1062, 262), 600, chu='Bước 6: chọn định dạng, phông, lề và những tệp cần tải.'),
    h2('Kho đề'),
    hinh('kd', (0, 0, 1102, 478), 560),
    ds('Lọc theo môn, lớp, loại đề, học kì, năm học, trạng thái. Kho gồm đề của tôi, của tổ, của trường.', 'Bấm vào đề: xem từng mã kèm đáp án, tải đề, đáp án, ma trận, bản đặc tả.', '<b>Dùng làm mẫu</b> để ra đề mới cùng cấu trúc; <b>Phân tích ma trận</b>; <b>Trích câu hỏi vào ngân hàng</b>.', '<b>Tải đề có sẵn lên</b> (Word, PDF): khai nguồn, tác giả, giấy phép. Đề chưa rõ bản quyền chỉ được xem.', cot=2),
    ghi('Bảo mật đề', 'Đề để “Bản nháp” trong Kho của tôi thì chỉ thầy cô thấy. Đề thi chính thức nên trộn và giữ trên máy, chỉ đưa vào kho trường sau ngày thi.', 'canh'))

# ===== 9. Phiếu bài tập, Học liệu =====
S.chuong(9, 'Phiếu bài tập, Học liệu', 'dao', 'Ngân hàng &amp; đề', 'Tạo phiếu ôn tập, phân hoá ba mức, xem trước đúng bản Word rồi mới tải.', 'Menu › Phiếu bài tập')
S.trang(hinh('pb', (0, 0, 1102, 1130), 440, 'tu', doi={1: (664, 352), 3: (1081, 627)}),
    buoc('Chọn cách tạo: lấy câu từ ngân hàng, nhờ AI theo yêu cầu, hoặc từ tài liệu Word, PDF của thầy cô.', 'Sửa mọi phần: thông tin học sinh, hướng dẫn, kiến thức trọng tâm, câu hỏi, khoảng trả lời, tự đánh giá. Đổi thứ tự bằng mũi tên.', 'Xem bản Word, chọn khổ giấy, phông, cỡ chữ, rồi tải Word hoặc PDF. Bản giáo viên có đáp án.', cot=1),
    ghi('Phân hoá 3 mức', 'Một chủ đề, ba phiếu Cơ bản, Khá, Nâng cao; tải cả ba một lần. Phiếu lưu vào kho cá nhân, tổ hoặc trường, giữ 10 lần lưu gần nhất.'),
    h2('Học liệu'),
    ds('Menu Học liệu có tư liệu dùng chung (đoạn văn, bảng số liệu, biểu đồ), SGK đọc trực tuyến và học liệu trường, tổ, giáo viên tải lên.', 'Xem trước ảnh, PDF, Word, video ngay trên trang; đưa vào phiếu hoặc soạn câu hỏi từ học liệu đó.', 'Tải lên: tệp tối đa 10 MB hoặc liên kết. Phải ghi nguồn, giấy phép, phạm vi được dùng.', 'Nhãn “số liệu giả định” nghĩa là số liệu do AI đặt ra để luyện kĩ năng, không trích dẫn như số liệu thật.', cot=2))

# ===== 10. Trộn đề =====
S.chuong(10, 'Trộn đề', 'vang', 'Kiểm tra &amp; hồ sơ', 'Từ một đề gốc Word ra nhiều mã đề, đáp án TN Maker và đáp án Word đối chiếu. Đề xử lí ngay trên máy, không gửi lên mạng.', 'Menu › Trộn đề')
S.trang(hai(hinh('td1', (0, 0, 1102, 1270), 402, 'tu'),
    buoc('Tải đề gốc Word chỉ gồm câu hỏi, đáp án đúng tô đỏ.', 'Xem máy nhận dạng đủ câu, đúng đáp án chưa. Chỗ thiếu có báo.', 'Điền sở, trường, kì kiểm tra, môn, thời gian.', 'Chọn số đề, cách đặt mã, kiểu trộn, phông và cỡ chữ.', 'Bấm ' + nut('Trộn đề và tải về (.zip)') + '.') +
    ghi('Trong tệp ZIP', 'Đề gốc đã trình bày, các mã đề theo mẫu đề tốt nghiệp THPT, đáp án TN Maker (.xlsx), đáp án Word có bảng đối chiếu với đề gốc. Công thức và hình giữ nguyên.'), '402px 1fr', 22),
    h2('Quy ước soạn đề gốc'),
    bang(['Dạng câu', 'Máy nhận ra khi'], ['Nhiều lựa chọn', 'Câu có đủ bốn phương án A, B, C, D; phương án đúng tô đỏ. Phương án để cùng dòng, mỗi dòng một phương án hoặc trong bảng đều được.'], ['Đúng, sai', 'Câu có ý a), b), c), d); ý đúng tô đỏ.'], ['Trả lời ngắn', 'Dòng đáp án tô đỏ ngay dưới câu: “Đáp án: 13”, “A. 13” hoặc “13”.'], ['Chia phần', 'Dòng “PHẦN I”, “PHẦN II”, “PHẦN III” hoặc thẻ in đậm &lt;g1&gt;, &lt;g2&gt;, &lt;g3&gt;.'], cot=(20, 80)),
    ghi('Lưu ý', 'Tệp trộn xong vẫn nên mở lại một mã bất kì, đối chiếu vài câu với đáp án trước khi in.', 'canh'))

# ===== 11. Word → PDF, Ảnh → Word =====
S.chuong(11, 'Word → PDF, Ảnh → Word', 'vang', 'Kiểm tra &amp; hồ sơ', 'Hai bộ chuyển đổi chạy ngay trên máy thầy cô, tệp không gửi đi đâu.', 'Menu › Word → PDF, Menu › Ảnh → Word')
S.trang(h2('Word → PDF, đặt mật khẩu'),
    hai(hinh('pdf', (0, 105, 1100, 500), 390, 'tu'), buoc('Chọn một hay nhiều tệp .docx.', 'Phông chữ: để “Theo tệp Word”, hoặc chọn một trong sáu phông cho cả tệp. Cần nộp có mật khẩu thì tích “Đặt mật khẩu mở tệp PDF”.', 'Bấm ' + nut('Chuyển sang PDF') + '.', 'Xem trước rồi tải.'), '390px 1fr', 22),
    ds('PDF giữ khổ giấy, lề, bảng, đánh số, ảnh, đầu trang, chân trang.', 'Lần đầu Chrome, Edge hỏi quyền xem phông chữ: chọn Cho phép để lấy đúng phông trên máy.', 'Tệp cũ gõ .VnTime, VNI-Times được đổi sang Unicode.', 'Tệp PDF có sẵn cũng đặt mật khẩu được. Quên mật khẩu thì không mở lại được, nhớ ghi lại.', cot=2),
    h2('Ảnh, PDF → Word'),
    hai(hinh('aw1', (0, 90, 1102, 400), 390, 'tu'), buoc('Chọn “Ảnh → Word” hoặc “PDF → Word”, kéo tệp vào. Mỗi ảnh là một trang.', 'Để “Tự nhận biết”. Ảnh chụp lẫn thứ tự thì máy tự xếp theo số câu, sửa bằng mũi tên.', 'Bấm ' + nut('Chuyển sang Word') + ', đợi khoảng 5–10 giây mỗi trang.'), '390px 1fr', 22),
    hai(hinh('aw2', (0, 0, 1058, 540), 390, chu='Kết quả: chữ tô vàng là chỗ máy đọc chưa chắc, cần xem lại.'), ds('Đọc tiếng Việt có dấu, dựng lại câu hỏi, phương án, bảng.', 'Phương án tô đỏ hoặc gạch chân được nhận là đáp án, bảng đáp án thêm ở cuối tệp Word.', 'Ảnh rõ, thẳng, đủ sáng thì ít lỗi. Vẫn nên đọc lại một lượt trước khi dùng.', 'Muốn trộn đề ngay: tích “Giữ tô đỏ, gạch chân đáp án trong đề” rồi đưa tệp sang Trộn đề.'), '390px 1fr', 22))

# ===== 12. Check điểm =====
S.chuong(12, 'Check điểm', 'vang', 'Kiểm tra &amp; hồ sơ', 'Điền điểm từ một tệp gốc vào mẫu nhập điểm của từng lớp (FSP, CSDL), hoặc soát tệp đã nhập xem có lệch không.', 'Menu › Check điểm')
S.trang(hai(hinh('cd1', (0, 0, 1102, 700), 400, 'tu'),
    buoc('Chọn tệp điểm gốc: cả khối hoặc từng lớp, được nhiều tệp. Cần có họ tên hoặc mã học sinh và các cột TX, giữa kì, cuối kì.', 'Chọn các mẫu nhập điểm tải nguyên từ FSP, CSDL. Mẫu cần cột nào thì máy lấy đúng cột đó.', 'Chọn cách ghép học sinh. Dùng cả mã, họ tên và lớp thì chắc nhất.', 'Bấm ' + nut('Điền điểm') + '. Máy ghi vào đúng ô, đọc lại tệp và đối chiếu từng ô.'), '400px 1fr', 22),
    hinh('cd2', (0, 0, 1058, 540), 640, chu='Bảng xem trước: xanh là ô điền mới, cam là ô thay điểm cũ. Tên và điểm trong ảnh là dữ liệu mẫu.'),
    ds('Máy giữ nguyên định dạng, công thức tính trung bình và khoá trang của mẫu.', 'Trùng tên, khác mã, điểm ngoài thang 0–10, học sinh không tìm thấy: đều được báo, không điền bừa.', cot=2),
    ghi('Kiểm tra trùng khớp', 'Thẻ thứ hai: tải tệp gốc và tệp vừa xuất về từ FSP hoặc CSDL. Máy chỉ ra từng ô lệch, học sinh thiếu hoặc thừa, tải được báo cáo Excel.'))

# ===== 13. Phụ lục 1 =====
S.chuong(13, 'Phụ lục 1', 'vang', 'Kiểm tra &amp; hồ sơ', 'Kế hoạch dạy học của môn: bài nào, mấy tiết, tuần nào. Soạn bài, Dạy học và Thư viện đều bám theo bảng này.', 'Menu › Phụ lục 1')
S.trang(hinh('pl1', (0, 0, 1102, 640), 640, 'tu', doi={2: (318, 104)}),
    buoc('Chọn lớp rồi chọn môn ở cột trái.', 'Tổ trưởng, quản trị viên bấm ' + nut('Nạp Phụ lục 1') + ' để thay bảng: nhận Word, Excel, PDF xuất từ Word, hoặc dán bảng.', 'Xem cả năm hoặc từng học kì. Dòng vàng là tiết ôn tập, kiểm tra. Nhãn “Khớp SGK” cho biết tên bài trùng với sách.', cot=1),
    h2('Khi nạp bảng mới'),
    ds('Máy đọc xong sẽ báo tiết trùng, thiếu tiết, tuần lùi, bài chưa khớp SGK, kèm vị trí dòng để sửa ở tệp gốc.', 'Phần mềm chỉ báo, không tự sửa số liệu của tổ.', 'Sang năm học mới: bấm “Năm học mới”, chép bảng năm trước rồi nạp lại những môn thay đổi. Bảng năm cũ vẫn giữ để tra.', 'Khi soạn bài, ứng dụng chỉ lấy tên bài, số tiết, thứ tự tiết từ Phụ lục 1. Năng lực số, thiết bị được viết lại theo giáo án mới.', cot=2),
    ghi('Lưu ý', 'Con số “cần xem lại” cạnh tên lớp là bảng còn điểm chưa rõ so với bản gốc. Tổ trưởng mở bảng, đối chiếu rồi nạp lại.', 'canh'))

# ===== 14. Báo giảng =====
S.chuong(14, 'Báo giảng CSDL', 'vang', 'Kiểm tra &amp; hồ sơ', 'Tải mẫu báo giảng tuần từ CSDL, máy điền cột “Tiết theo PPCT”, tải lại đúng tệp Excel đó để nộp.', 'Menu › Báo giảng')
S.trang(hinh('bg1', None, 600), hinh('bg4', (0, 0, 890, 470), 600, chu='Kết quả: từng tiết có mã PPCT và tên bài. Ô nào cũng sửa tay được.'),
    buoc('Tải mẫu tuần xuất từ CSDL, đã có thời khoá biểu.', 'Tích ngày nghỉ trong tuần nếu có, ghi lí do.', 'Xem mục 3: máy nhớ mỗi lớp đã báo đến tiết nào. Lần đầu thì nạp tệp các tuần đã báo.', 'Xem mục 4, sửa ô cần sửa.', 'Bấm ' + nut('Tải tệp Excel báo giảng') + ', nộp lên CSDL.', 'Tuần sau bấm “Báo giảng tuần mới” rồi tải mẫu tuần kế tiếp.', cot=2),
    ghi('Tên tệp', 'Máy đặt sẵn theo tuần và tài khoản, ví dụ <span class="ma">Tuan19_HieuNH39.xlsx</span>. Tệp giữ nguyên mẫu, chỉ ghi vào các ô cần điền.'),
    ghi('Tệp đã điền sẵn', 'Tải lên tệp tự điền tay, máy soi từng tiết và chỉ ra chỗ lệch. Muốn máy tính lại thì tích “Bỏ các tiết điền sẵn, tính lại từ đầu”.'))
S.trang(h2('Máy điền theo quy tắc nào'),
    bang(['Trường hợp', 'Cách điền'],
         ['Môn thường', 'Báo lần lượt, mỗi tiết của một lớp chỉ báo một lần, nối tiếp tuần trước.'],
         ['Môn có tiết thực hành (TH): Toán, Ngữ văn, môn tự chọn lớp 12', 'Mỗi tuần báo đủ số tiết chính khoá trước, các tiết còn lại lần lượt là TH. Ví dụ Ngữ văn 10 có 5 tiết: 3 tiết chính khoá rồi TH1, TH2.'],
         ['Tuần mất tiết', 'Phần TH chưa báo dồn sang tuần sau. Mất cả tiết chính khoá thì số thứ tự lùi sang tuần sau.'],
         ['Kiểm tra tại lớp: GDĐP, HĐTN-HN, Mĩ thuật, Âm nhạc, Thể chất, Tin học', 'Báo tiết kiểm tra như tiết thường.'],
         ['Các môn còn lại, kiểm tra tập trung', 'Không báo tiết kiểm tra giữa kì, cuối kì. Hôm nào kiểm tra tại lớp thì chọn tay mã tiết.'],
         ['HĐTN-HN', 'Mỗi tuần 3 tiết. Tiết đầu (thứ tự 1, 4, 7…) của giáo viên chủ nhiệm, hai tiết sau của giáo viên bộ môn. Đổi được ở cột “Tuỳ chọn”.'],
         ['Ngày nghỉ', 'Các tiết của ngày đó ghi “Nghỉ lễ”, không tính tiết PPCT.'], cot=(36, 64)),
    hinh('bg3', (0, 0, 890, 430), 560, chu='Mục 3: sổ các tuần đã báo. Bấm vào ô để sửa cho đúng với CSDL; tuần thiếu thì nạp tệp hoặc để máy tính bù.'),
    h2('Làm lại nhiều tuần một lượt'),
    buoc('Ở mục 1 chọn cùng lúc nhiều tệp tuần cũ, kể cả tệp đã điền.', 'Xem cột “Đã báo đến” ở mục 3 cho đúng điểm bắt đầu.', 'Bấm “Làm cả … tuần một lượt”. Máy tính lần lượt, gộp vào một tệp .zip.', 'Mở bảng so sánh: mã mới nằm cạnh mã cũ của từng tuần để sửa trên CSDL.', cot=2),
    ghi('Lưu ý', 'Trang Tiến độ cho tổ trưởng biết giáo viên nào còn tuần thiếu tiết TH. Quản trị viên tải Syllabus và bảng phân chia số tiết vào đầu mỗi năm học.', 'canh'))

# ===== 15. Lịch =====
S.chuong(15, 'Lịch và ghi chú', 'la', 'Công việc', 'Hạn nộp, lịch họp, việc riêng. Gõ một dòng là xong, đến hạn có nhắc. Chỉ thầy cô thấy lịch của mình.', 'Menu › Lịch &amp; ghi chú')
S.trang(hinh('lc1', (0, 0, 1102, 650), 640, 'tu', doi={1: (560, 90), 3: (24, 357), 5: (842, 425)}),
    buoc('Thêm nhanh: gõ việc kèm ngày giờ rồi Enter.', 'Xem theo Sắp tới, Tuần, Tháng hoặc Ghi chú.', 'Tích ô vuông khi xong. Việc quá hạn nằm trên cùng, màu đỏ.', 'Đổi tên, đổi màu nhóm; chọn nhắc trước bao lâu.', 'Lịch tháng: bấm ngày để xem hoặc thêm việc.', 'Bấm vào một việc để sửa, thêm địa điểm, danh sách việc con, lặp lại hằng tuần.', cot=2),
    h2('Cách gõ nhanh'),
    bang(['Gõ', 'Ứng dụng hiểu'], ['Nộp kế hoạch tuần thứ 6 16h #hồ sơ', 'Hạn chót thứ Sáu tới, 16:00, nhóm Hồ sơ – Báo cáo'], ['Họp tổ chiều mai 14h #họp', 'Lịch họp ngày mai, 14:00'], ['Nhập điểm 15/01 !', 'Việc quan trọng, hạn 15/01'], ['Nộp báo giảng thứ 7 hằng tuần', 'Lặp lại mỗi tuần'], cot=(46, 54)),
    ghi('Nhắc hạn', 'Thông báo hiện ở góc phải dưới khi ứng dụng đang mở, có nút Đã xong và Nhắc lại sau. Muốn điện thoại nhắc cả khi không mở ứng dụng, xuất lịch (.ics) sang Google Calendar.'))

# ===== 16. Ghi chép họp, Kho biểu mẫu =====
S.chuong(16, 'Ghi chép họp, Kho biểu mẫu', 'la', 'Công việc', 'Ghi biên bản ngay trong cuộc họp, tải Word đúng thể thức. Biểu mẫu của trường nằm một chỗ.', 'Menu › Ghi chép họp, Menu › Kho biểu mẫu')
S.trang(hinh('gc1', (0, 0, 1102, 920), 520, 'tu', doi={4: (985, 194), 6: (893, 27)}),
    buoc('Bấm ' + nut('Ghi chép mới') + ', chọn loại: họp tổ, dự giờ, hội đồng, cha mẹ học sinh, sinh hoạt lớp, tập huấn. Các mục được dựng sẵn.', 'Điền thời gian, địa điểm, chủ trì, thư kí, thành phần, vắng.', 'Định dạng, chèn bảng, ảnh chụp, giờ. Dán từ Word, Zalo vẫn giữ định dạng.', '<b>Đọc để ghi</b>: nói, máy gõ thành chữ (Chrome, Edge).', 'Giao việc sau họp; bấm chuông để đưa vào Lịch.', 'Tải Word hoặc PDF.', cot=2),
    hai(hinh('gc2', None, 300), ds('<b>Biên bản</b>: thể thức Nghị định 30/2020, có quốc hiệu, chữ kí Thư kí, Chủ trì.', '<b>Bản ghi chép</b>: gọn, dùng cho tập huấn, ghi chép cá nhân.', 'Tự lưu sau mỗi lần gõ. “Nhân bản” để dùng lại cho cuộc họp tháng sau.', 'Khi dùng “Đọc để ghi”, giọng nói được gửi tới dịch vụ nhận dạng của trình duyệt. Nội dung mật thì gõ tay.'), '300px 1fr', 22))
S.trang(h2('Kho biểu mẫu'), hinh('bm', (0, 0, 1102, 740), 640, 'tu', doi={2: (950, 284), 4: (935, 357)}, chu='Tên biểu mẫu trong ảnh là ví dụ.'),
    buoc('Bấm nhóm để lọc: Báo cáo, Biên bản, Đề – Ma trận – HDC, Kế hoạch, KHDH – Syllabus FSP.', 'Gõ tên để tìm.', 'Xem trước Word, Excel, PDF, ảnh ngay trên web.', 'Tải về dùng.', cot=2),
    '<p>Nhãn “Mới” là biểu mẫu vừa cập nhật trong 14 ngày. “Bản 2”, “Bản 3” là lần thay mới, luôn tải được bản sau cùng.</p>',
    h2('Quản trị viên thêm, thay biểu mẫu'),
    buoc('Bấm ' + nut('Thêm biểu mẫu') + ', chọn hoặc kéo thả nhiều tệp cùng lúc, mỗi tệp tối đa 10 MB.', 'Đặt tên, chọn nhóm cho từng tệp.', 'Tệp lớn để trên Google Drive hoặc OneDrive thì dán liên kết.', 'Có mẫu mới: bấm bút chì ở dòng đó rồi thay tệp, số bản tự tăng.', 'Bấm ' + nut('Quản lí nhóm') + ' để đổi tên, sắp xếp, thêm nhóm.', cot=2),
    ghi('Mẹo', 'Thiếu mẫu nào thì báo quản trị viên thêm vào kho, cả trường cùng dùng một bản mới nhất.'))

# ===== 17. Dữ liệu, Tiến độ =====
S.chuong(17, 'Dữ liệu và Tiến độ', 'troi', 'Theo dõi', 'Số liệu từng tiết tự thu khi thầy cô bấm kết thúc. Khảo sát ba phút cho biết ứng dụng giúp được bao nhiêu.', 'Menu › Dữ liệu, Menu › Tiến độ')
S.trang(hai(hinh('dl', (0, 0, 1102, 900), 330, chu='Dữ liệu: tiết đã dạy, tỉ lệ tham gia, trả lời đúng.'), hinh('td_all', (0, 0, 1102, 900), 330, chu='Tiến độ: soạn bài, dạy học, báo giảng của từng giáo viên.')),
    '<p class="nho">Giáo viên và số liệu trong hai ảnh là dữ liệu mẫu để minh hoạ.</p>',
    h2('Dữ liệu'),
    ds('Lọc theo ngày, môn, giáo viên, lớp. Tải CSV hoặc in báo cáo làm minh chứng.', 'Mỗi tiết xem được câu nào lớp sai nhiều để dạy lại.', 'Tổ trưởng ghi phiếu nhận xét tiết dạy theo Công văn 5512.', 'Giáo viên thấy tiết của mình; tổ trưởng thấy tiết của tổ.', cot=2),
    h2('Tiến độ và khảo sát'),
    hai(hinh('ks', (0, 0, 640, 440), 300), buoc('Bấm ' + nut('Làm khảo sát (3 phút)') + '.', 'Ghi số phút trước đây và khi dùng Lesson 360° cho bốn việc: soạn tiết, báo giảng, điền điểm, trộn đề. Việc nào chưa làm thì để trống.', 'Chấm mức hài lòng, dễ dùng, hữu ích từ 1 đến 5 rồi gửi. Sửa lại lúc nào cũng được.') +
        '<p>Tổ trưởng, quản trị viên bấm ' + nut('Báo cáo sử dụng (Excel)') + ' để lấy số liệu tổng hợp, từng tiết học, phiên Arena, báo giảng và khảo sát; có thể thay tên giáo viên bằng mã.</p>', '300px 1fr', 24),
    ghi('Lưu ý', 'Ghi đúng thực tế của mình, ước lượng gần đúng là được. Số liệu này dùng để cải tiến ứng dụng và làm minh chứng.', 'canh'))

# ===== 18. Tổ trưởng, quản trị =====
S.chuong(18, 'Tổ trưởng và quản trị viên', 'hong', 'Cài đặt', 'Duyệt tài khoản, tải danh sách lớp, nạp dữ liệu đầu năm học, kiểm duyệt câu hỏi và đề.', 'bấm tên ở góc phải › Tài khoản, Danh sách lớp')
S.trang(h2('Duyệt tài khoản, phân quyền'),
    hai(hinh('tk1', None, 400, chu='Đăng kí mới hiện bằng chấm đỏ cạnh tên ở góc phải.') + buoc('Mở Tài khoản, tới khung “Đăng kí chờ duyệt”.', 'Bấm ' + nut('Duyệt…') + ', soát họ tên, chọn môn phụ trách (bắt buộc).', 'Chọn vai trò rồi bấm “Duyệt – cho phép sử dụng”.', 'Đổi môn, đổi vai trò, thu hồi quyền: bấm “Sửa · phân quyền” ở bảng tài khoản.'), hinh('tk3', None, 258), '400px 1fr', 24),
    bang(['Vai trò', 'Làm được'], ['Giáo viên', 'Dùng mọi công cụ; sửa, xoá bài và dữ liệu của mình.'], ['Tổ trưởng', 'Thêm: duyệt giáo viên, xem Tiến độ và Dữ liệu của tổ, nạp Phụ lục 1, duyệt câu hỏi và đề của tổ.'], ['Quản trị viên', 'Thêm: phân vai trò, danh sách lớp, Syllabus, bảng số tiết, biểu mẫu, quản trị dữ liệu.'], cot=(20, 80)),
    h2('Danh sách lớp'),
    hai(hinh('lop', (0, 0, 1102, 560), 372, chu='Mỗi lớp một danh sách, xếp theo năm học.'), ds('Tải Excel mỗi lớp một trang tính, tệp xuất từ phần mềm quản lí trường, hoặc dán từng lớp.', 'Mã S01, S02… theo thứ tự danh sách. Tên khi vào lớp là chữ cuối của họ tên; trùng thì thêm A, B, C.', 'Danh sách chỉ giáo viên đã duyệt đọc được. Học sinh và màn chiếu không thấy họ tên đầy đủ.'), '372px 1fr', 22))
S.trang(h2('Việc đầu năm học'),
    bang(['Việc', 'Ở đâu', 'Cần tệp gì'], ['Danh sách lớp', 'Danh sách lớp › Tải danh sách lên', 'Excel danh sách học sinh'], ['Phụ lục 1 từng môn', 'Phụ lục 1 › Năm học mới, Nạp Phụ lục 1', 'Word hoặc Excel của tổ'], ['Syllabus', 'Báo giảng › Quản trị: tải Syllabus năm học', 'Syllabus_CSDL_K*.xlsx, Syllabus_HDTNHN_K*.xlsx'], ['Bảng số tiết', 'Báo giảng › Quản trị: tải bảng phân chia số tiết', 'Tệp phân công chuyên môn hoặc bảng Excel tải từ trang'], ['Lịch nghỉ', 'Báo giảng › Lịch nghỉ của trường', 'Không cần tệp'], ['Biểu mẫu', 'Kho biểu mẫu › Thêm biểu mẫu', 'Word, Excel, PDF'], cot=(20, 43, 37)),
    h2('Quản trị dữ liệu câu hỏi, đề, học liệu'),
    hinh('qt', (0, 0, 1102, 640), 560, chu='Tổng quan: số câu, trạng thái và độ phủ theo môn, lớp.'),
    ds('<b>Nhập dữ liệu</b>: Excel theo mẫu, Word, PDF hoặc dán văn bản. Máy soát lỗi đáp án, câu trùng, chính tả, dấu hiệu bản quyền trước khi nhập.', '<b>Kiểm duyệt</b>: duyệt, yêu cầu sửa, không duyệt, ngừng dùng; làm hàng loạt được.', '<b>Phân quyền</b>: gán tổ cho giáo viên để họ góp vào kho tổ và tổ trưởng duyệt được câu của tổ.', '<b>Nhật ký, Sao lưu</b>: xem ai làm gì, tải bản sao lưu, phục hồi khi cần.', cot=2),
    ghi('Lưu ý', 'Bản cập nhật có đổi quyền truy cập thì phải xuất bản bộ luật mới trong Firebase Console (Realtime Database › Rules). Chưa làm bước này, tính năng mới báo lỗi quyền.', 'canh'))

# ===== 19. Câu hỏi thường gặp =====
S.chuong(19, 'Câu hỏi thường gặp', 'muc', 'Hỗ trợ', 'Tìm tình huống ở cột trái. Vẫn chưa được thì bấm nút ? trên trang đang dùng.')
S.trang(bang(['Tình huống', 'Cách xử lí'],
    ['Báo “email không hợp lệ”', 'Dùng email @fpt.edu.vn. Email cá nhân không đăng nhập được.'],
    ['Đăng kí rồi mà chưa vào được', 'Nhờ tổ trưởng duyệt. Đăng kí bằng mật khẩu thì bấm liên kết xác minh trong hộp thư, xem cả thư rác.'],
    ['Học sinh không vào được phòng', 'So lại mã phòng, kiểm tra mạng. Tên đã có bạn chọn thì nhả mã trên sơ đồ lớp.'],
    ['Màn chiếu không có tiếng', 'Rê chuột trên màn chiếu, bấm “Bật âm thanh”. Trình duyệt chặn tiếng tới khi có một lần bấm.'],
    ['Dán câu trả lời AI mà báo thiếu', 'Bấm “Sao chép câu viết tiếp”, gửi cho AI, dán phần mới xuống dưới. Nhớ sao chép cả câu trả lời.'],
    ['Ảnh trong bài không hiện', 'Ở trang Xem và sửa, bấm “Tìm ảnh cho khối còn thiếu”.'],
    ['PowerPoint không có hiệu ứng', 'Trình chiếu bằng F5, dùng PowerPoint 2010 trở lên. Bản xem trên web hoặc Google Slides không chạy hiệu ứng.'],
    ['PowerPoint lỗi phông', 'Chọn Times New Roman trước khi tải.'],
    ['PDF khác bản Word', 'Cho phép trình duyệt xem phông chữ của máy; bỏ hộp chữ tự do trong tệp Word nếu bị lệch.'],
    ['Góc màn hình báo “chưa lên máy chủ”', 'Đang mất mạng. Cứ làm tiếp, có mạng bài tự gửi. Đừng xoá dữ liệu trình duyệt lúc này.'],
    ['Báo giảng ra sai tiết', 'Xem mục 3 “Các tuần đã báo”. Sửa ô của tuần gần nhất cho đúng với CSDL, kết quả tính lại ngay.'],
    ['Không thấy nhắc hạn', 'Thông báo chỉ hiện khi ứng dụng đang mở. Xuất .ics sang Google Calendar để điện thoại nhắc.'],
    ['Sân chơi báo thiếu bộ luật', 'Quản trị viên chưa xuất bản luật mới trên Firebase. Các cách học khác vẫn dùng được.'],
    ['Đang dùng bản cũ', 'Mở “Có gì mới” ở cuối menu, bấm “Kiểm tra lại”. Hoặc tải lại trang bằng Ctrl + F5.'], cot=(33, 67)),
    ghi('Ảnh trong tài liệu', f'Chụp từ ứng dụng ngày {BAN}. Tên học sinh, giáo viên, điểm số và số liệu trong ảnh là dữ liệu mẫu. Giao diện có thể thay đổi nhẹ ở các bản sau; mục “Có gì mới” luôn ghi rõ.'))

# ===== Bìa sau =====
S.tho(f'''<div class="bia-t"><img class="fpt" src="{V5}fpt.png" alt="FPT Schools"><span>Bản {BAN}</span></div>
<h1>Bắt đầu<br>từ một bài</h1>
<p class="bia-d">Chọn một bài sắp dạy trong tuần này và làm trọn một vòng. Sau lần đầu, thầy cô sẽ biết phần nào hợp với mình.</p>
<ol class="cuoi-b"><li>Đăng nhập bằng email @fpt.edu.vn.</li><li>Soạn bài: chọn bài, sao chép lời nhắc, dán câu trả lời.</li><li>Tải giáo án Word, PowerPoint. Bấm “Xem và sửa” để chỉnh.</li><li>Mở lớp trước giờ dạy 10 phút, chiếu mã QR.</li><li>Hết giờ, bấm “Minh chứng &amp; kết thúc”.</li></ol>
<div class="cuoi-q"><div class="qr">@@QR@@</div><div><b>hieunh39.github.io/Lesson360-Studio</b><span>Bản đọc trên web: menu Hướng dẫn sử dụng. Tìm được theo từ khoá.</span></div></div>
<div class="bia-c"><div><b>Trường TH, THCS &amp; THPT FPT Bắc Giang</b><span>Tác giả: Nguyễn Hữu Hiệu</span></div><img src="{RP}assets/img/logo-hsh-trang.png" alt="Học Sử Hữu Hiệu"></div>''', 'cuoi', 'Bắt đầu ngay')
