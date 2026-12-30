/* Nhận diện theo BÀI: mỗi bài một bộ hoạ tiết + một bảng màu, dùng chung cho PowerPoint, màn chiếu trực tiếp và máy học sinh.
   Tệp này chỉ có danh mục và cách chọn (nhẹ, nạp cùng trang); nét vẽ nằm ở hoatiet*.js, tự nạp khi cần.

   const nd = L360.NhanDien.chon(pack);            // bộ hợp nhất với bài (đã lưu trong pack.design.nd thì dùng lại)
   L360.NhanDien.goiY(pack)                        // 3 gợi ý; L360.NhanDien.dat(pack, nd) ghi lựa chọn của thầy cô vào bài
   await L360.NhanDien.tai(nd);                    // nạp nét vẽ của bộ (một lần)
   L360.NhanDien.ve(nd, phan, w, h, opts)          // → chuỗi <svg>. phan: "vien" | "sang" | "toi" | "bia" | "bia-nen" | "canh" | "vo" | "tiendo" | "tiendo-tat" | "vat:<tên>"
   L360.NhanDien.url(nd, phan, w, h, opts)         // → data:image/svg+xml… (đặt vào background-image, src)
   L360.NhanDien.anh(nd, phan, w, h, opts)         // → Promise<dataURL JPEG/PNG> (canvas)
   L360.NhanDien.gan(el, nd)                       // gắn biến màu --nd-* lên phần tử (mặc định cả trang)
   nd = { bo, ten, mau, tenMau, hat, P (màu để vẽ), T (màu cho chữ, thẻ – đã kiểm tương phản), tienDo } */
(function () {
  const L360 = window.L360;
  const W3 = ["toi", "toi2", "chinh", "nhan", "phu", "them", "giay"];
  // [tên bảng màu, "tối tối2 chính nhấn phụ thêm giấy", "trời từ trên xuống", màu đất, thêm]
  const B = (id, ten, nhom, mon, tu, tienDo, mau) => ({ id, ten, nhom, mon: mon.split(" "), tu: tu.split("|"), tienDo, mau });
  const BO = [
    B("ai-cap", "Ai Cập cổ đại", "xh", "lich-su", "ai cập|kim tự tháp|sông nin|pha-ra-ông|pharaoh|phương đông cổ đại|lưỡng hà|sa mạc|thalès|thales|văn minh cổ đại phương đông|châu phi", "ngọn đèn", [
      ["Nắng sa mạc", "#3A2214 #5E381B #A84A17 #F6C04D #1E6A86 #7A4A7A #FFF8E9", "#12324F #2E6C8E #8FBFBE #F7DDA4", "#E3B067"],
      ["Hoàng hôn sông Nin", "#2B1B3D #4E2656 #A23A3E #F4B942 #A8561A #5B4B8A #FFF7EC", "#1E1540 #5A2A62 #C4564A #F7A950", "#D99A5B"],
      ["Ngọc lam", "#0B3440 #11596A #0F756F #F8B733 #C2401D #6F48A6 #F7FBF7", "#0A3A49 #12747A #6CC2B2 #F6E3A6", "#E9BE78"]]),
    B("khoi-nghia", "Khởi nghĩa – cờ hội", "xh", "lich-su", "khởi nghĩa|tây sơn|quang trung|nguyễn huệ|lam sơn|hai bà trưng|bà triệu|lê lợi|phong trào nông dân|kháng chiến chống tống|kháng chiến chống quân|mông|nguyên|bạch đằng|ngô quyền|yên thế|cần vương|chống bắc thuộc|bắc thuộc|chống giặc ngoại xâm|chiến tranh bảo vệ tổ quốc|giải phóng dân tộc", "ngọn đuốc", [
      ["Đêm hành quân", "#1A2152 #33235C #B3202A #F2B544 #A84D18 #5B2C5C #FBF4E6", "#0A0F30 #1E2560 #5A2E62 #B8433F #EE8A3E #F6B65A", "#8A5A3A", { co: "#C4222B" }],
      ["Lửa rừng", "#2A1710 #4E2817 #A33A1C #F0B23C #6B4A1E #2F5D50 #FBF3E4", "#140C12 #3A1B22 #7A3220 #D8642A #F5A94A", "#6B4A2A", { co: "#B8341E" }],
      ["Rạng đông", "#123047 #1F4C66 #AC2C2C #F6C453 #1B6871 #7A3E6A #F8F6EC", "#0C2238 #1F4E6E #6E7FA0 #E58E6A #FAD08A", "#7A6A4A", { co: "#C4222B" }]]),
    B("trieu-dinh", "Triều đình Đại Việt", "xh", "lich-su gddp", "đại việt|đại cồ việt|nhà lý|nhà trần|nhà lê|lê sơ|nhà nguyễn|nhà đinh|tiền lê|lý thái tổ|thăng long|cố đô|hoa lư|triều đình|quan chế|cải cách|minh mạng|lê thánh tông|hồ quý ly|văn minh đại việt|quốc triều|phong kiến|vua|hoàng thành|đinh bộ lĩnh|nhà hồ|nhà mạc|trịnh|chúa nguyễn", "chiếc đèn lồng", [
      ["Hoàng thành", "#471418 #6E1F1C #A3271F #EFB93F #2A6552 #1F5C7A #FBF3E0", "#2A1230 #6A2440 #C2553F #F6B65E", "#C9B68E"],
      ["Ngọc bích", "#0E3B36 #14574E #1A735D #EFC04A #A33C1D #2A5C8A #F8F7EA", "#0B2E38 #1D6A6A #7DB8A0 #F8E0A0", "#C9B68E"],
      ["Chàm vàng", "#1B2450 #2C3A78 #2F4A9A #F2BE4B #A5382F #5A3F86 #FAF6EA", "#101741 #2B3B7E #8A6AA0 #F2A96A", "#C9B68E"]]),
    B("khang-chien", "Kháng chiến – cờ đỏ sao vàng", "xh", "lich-su gdqp", "kháng chiến chống pháp|kháng chiến chống mỹ|chống thực dân pháp|chống mĩ|chống mỹ|điện biên phủ|cách mạng tháng tám|1945|1954|1975|hồ chí minh|nguyễn ái quốc|đảng cộng sản việt nam|chiến dịch|giải phóng miền nam|kháng chiến|đổi mới|bảo vệ tổ quốc|việt bắc|xô viết nghệ|vận động dân chủ|toàn quốc kháng chiến|đồng chí|tây tiến|tiểu đội xe không kính|người lính", "chiếc đèn bão", [
      ["Hoàng hôn núi rừng", "#1F2E22 #35492F #3F6B3A #F5C04A #B3271E #83541B #F7F5E6", "#1A2233 #4A4258 #C05A3A #F4AE5A", "#6B5A3A", { co: "#C4222B", linh: "#5E7147" }],
      ["Cờ đỏ", "#4A1210 #741C16 #B3201A #FFD23F #4A6136 #8A4A1A #FDF5E6", "#2A0E18 #7A1E22 #D2452C #F9A84A", "#6B4A2A", { co: "#C4222B", linh: "#5E7147" }],
      ["Trời biên giới", "#16324A #25506E #2A6488 #F3C452 #B0302A #516B2C #F5F8F6", "#10263E #2F6288 #8DB0BE #F5D9A0", "#7A7A4A", { co: "#C4222B", linh: "#5E7147" }]]),
    B("dong-son", "Đông Sơn – trống đồng", "xh", "lich-su gddp", "văn lang|âu lạc|hùng vương|đông sơn|trống đồng|an dương vương|cổ loa|thời dựng nước|nhà nước đầu tiên|thời tiền sử|thời nguyên thuỷ|kim khí|sa huỳnh|óc eo|phù nam|chăm-pa|chăm pa|champa|truyền thuyết|thánh gióng|sơn tinh|con rồng cháu tiên", "bếp lửa", [
      ["Đồng thau", "#2E2212 #4C3819 #855518 #E9B44C #1C655C #9C3A20 #FAF3E2", "#1E1A1C #4A3524 #B0702E #F2C070", "#7A5A32", { dong: "#B07C35", nuoc: "#2A6F78" }],
      ["Lam ngọc", "#0F3A3C #17595A #1A716B #E8B04A #96461A #2F5F8C #F5F8F0", "#0C2C34 #1F6468 #7FB5A2 #F4DDA0", "#7A6A3A", { dong: "#B07C35" }],
      ["Đất nung", "#3E1A14 #63281C #A5452A #F0BD5C #48632F #2E5E70 #FBF2E6", "#2A121C #7A2E2C #D0683C #F7BC72", "#8A5A32", { dong: "#B07C35", nuoc: "#2E6A78" }]]),
    B("the-gioi", "Thế giới – cách mạng công nghiệp", "xh", "lich-su dia-li", "thế giới|cách mạng công nghiệp|công nghiệp hoá|công nghiệp hóa|liên hợp quốc|liên hiệp quốc|trật tự thế giới|chiến tranh lạnh|chiến tranh thế giới|toàn cầu hoá|toàn cầu hóa|hội nhập|asean|cách mạng tư sản|chủ nghĩa tư bản|chủ nghĩa xã hội|liên xô|châu âu|châu mỹ|châu mĩ|hoa kì|hoa kỳ|nhật bản|trung quốc|ấn độ|đông nam á|liên bang nga|phục hưng|hy lạp|hi lạp|la mã|phát kiến địa lí|cường quốc|nền kinh tế thế giới|khu vực|văn minh thế giới", "bóng đèn", [
      ["Lam điện", "#0E1F44 #1B3A73 #1F5AA8 #FFC247 #BC4C1C #18737F #F6F9FD", "#081330 #14306A #3F6FB5 #9CC0DE", "#4E7A5A"],
      ["Thép đỏ", "#2C1A24 #4C2A38 #9C3340 #F5B84A #3F5E78 #7A5A2A #FBF6F1", "#1A1020 #4A2440 #B14A4A #F0A060", "#6A5A4A"],
      ["Xanh bạc", "#12353A #1F545C #1B6F75 #F7C65A #B04428 #4A5FA5 #F5FAF9", "#0B262C #1E5D66 #7FB9B8 #F3E2B4", "#5A7A5A"]]),
    B("bien-dao", "Biển đảo Việt Nam", "xh", "dia-li lich-su gdqp", "biển đảo|biển đông|hoàng sa|trường sa|kinh tế biển|chủ quyền biển|vùng biển|hải đảo|thềm lục địa|đại dương|biển và|duyên hải|ven biển|biển|hải dương|đoàn thuyền đánh cá|thuỷ sản|thủy sản", "ngọn hải đăng", [
      ["Bình minh trên biển", "#0B2F4E #12527C #1469A0 #FFC64B #C2402A #177680 #F4FAFD", "#0C2748 #2B6E9E #8CC4CE #FBE0A4", "#D9B27A"],
      ["Hoàng hôn", "#1E2250 #3A2F6A #3F55A0 #FFB84D #B84636 #1B7283 #F8F6FB", "#151A45 #5A3A78 #D9605A #FDBB68", "#C99A6A"],
      ["Ngọc lục", "#083C40 #0E5C5C #0E736C #FFCE56 #BB4E1C #2466A0 #F3FBF8", "#07323A #15807E #8FD3BF #FFF0B8", "#D9B27A"]]),
    B("ruong-dong", "Ruộng đồng Việt Nam", "xh", "dia-li cong-nghe", "nông nghiệp|trồng trọt|lúa|đồng bằng|nông thôn|nông, lâm|nông lâm|chăn nuôi|đất trồng|phân bón|cây trồng|vật nuôi|sông cửu long|sông hồng|ngành nông|nông sản|giống cây|kĩ thuật trồng|mùa gặt|hạt gạo|làng quê|tát nước", "bông lúa chín", [
      ["Lúa chín", "#153A24 #22563A #2B7439 #F6CB45 #A85B18 #1C6680 #F9F8EA", "#0F4A5E #2F8A98 #A5D3BE #FBEBB0", "#5DA648", { la1: "#4E9A45" }],
      ["Đồng chiều", "#33270F #55401A #82601A #FFCB47 #A3401F #356A3F #FCF7E8", "#3A2230 #8A4A3E #E89A54 #FDDC96", "#C9A13A", { la1: "#8A8A2A" }],
      ["Sớm mai", "#0F3D3A #1A5E55 #1B7360 #F8D25C #B5501C #3F6FA8 #F4FAF2", "#12546A #57A8B0 #C6E4CC #FFF4C8", "#6DBB5E", { la1: "#3E9A6A" }]]),
    B("ban-do", "Bản đồ – la bàn", "xh", "dia-li gdqp hdtn", "bản đồ|địa hình|núi|vị trí địa lí|phạm vi lãnh thổ|khí hậu|thời tiết|khí áp|gió|sông ngòi|thuỷ quyển|thạch quyển|vỏ trái đất|trái đất|lớp vỏ địa lí|tự nhiên việt nam|thiên nhiên|kinh tuyến|vĩ tuyến|phân hoá|dân cư|dân số|đô thị|vùng|trung du|tây nguyên|bắc trung bộ|đông nam bộ|giao thông|dịch vụ|du lịch|địa lí|la bàn|phương hướng", "chiếc ghim bản đồ", [
      ["Địa hình", "#12383C #1D5658 #18726D #F5BC48 #B84D1C #3F6A9C #F8F8EE", "#0E3440 #2A7A84 #8EC4B4 #F5E2AE", "#8A9A5A"],
      ["Cao nguyên đỏ", "#3A2018 #5C3222 #A24E29 #F3C358 #2B6750 #3A6490 #FBF6EC", "#2A2038 #7A4A5A #D98A5C #FBD996", "#A5623A"],
      ["Trời xanh", "#123058 #1D4A82 #2467AE #FFC94F #B34527 #2A734E #F5F9FE", "#0F2C58 #3C7CBE #A4CCE2 #FAEFC8", "#7A9A5A"]]),
    B("thuy-mac", "Thuỷ mặc", "xh", "ngu-van", "đường luật|thơ đường|trung đại|đỗ phủ|lý bạch|nguyễn trãi|nguyễn du|truyện kiều|hồ xuân hương|nguyễn khuyến|bà huyện thanh quan|thu hứng|thu điếu|haiku|hai-cư|cảnh ngày hè|bạch đằng giang phú|bình ngô đại cáo|nam quốc sơn hà|chinh phụ|thất ngôn|ngũ ngôn|chữ nôm|chữ hán|thơ nôm|cáo tật|tự tình", "đèn hoa đăng", [
      ["Sương sớm", "#26333A #3A4B53 #44626A #D9694F #7A5A34 #3A6684 #F8F4E6", "#DDE6E2 #EEF0E6 #F8F1DF", "#8FA6A3", { sang: 1, dao: "#E58A9A", son: "#C8402F" }],
      ["Trăng đêm", "#1B2340 #2C3762 #3F5086 #F0C674 #8A4A52 #2C6876 #F5F4EE", "#10162F #27335F #5D6E9A #C4C2C4", "#4A5A7A", { dao: "#E58A9A" }],
      ["Thu vàng", "#3A2A18 #5A4022 #835420 #F0B64A #A33E22 #486644 #FBF5E6", "#3A2630 #8A5448 #DDA264 #F8E2AE", "#8A6A3A", { dao: "#E58A6A" }]]),
    B("san-dinh", "Sân đình dân gian", "xh", "ngu-van am-nhac gddp", "ca dao|tục ngữ|dân gian|chèo|tuồng|cổ tích|truyện cười|thành ngữ|lễ hội|trò chơi dân gian|dân ca|đồng dao|múa rối|làng|tết|trung thu|truyền thống|câu đố|sử thi|thần thoại|quan âm thị kính|thị mầu|xuý vân", "đèn ông sao", [
      ["Trăng rằm", "#1F2A4E #323F72 #A0391F #F4C150 #38643A #2E6690 #FBF4E4", "#0F1738 #2A3768 #6E6A92 #E9B57C", "#6B5A38", { dao: "#EE8FA0" }],
      ["Nắng hội", "#4A1C12 #6E2C1A #B03A1E #F8C342 #356A40 #1C6379 #FDF6E6", "#3A1A30 #A03E34 #EE8B48 #FBDD94", "#C08A48", { dao: "#EE8FA0" }],
      ["Tre xanh", "#17382A #25563F #2B6C4A #F3C55A #A3461F #3F6A9A #F8F8E9", "#0F3038 #2F7468 #9CC7A0 #F8E8AE", "#5A8A4A", { dao: "#EE8FA0" }]]),
    B("trang-sach", "Trang sách – ngòi bút", "xh", "ngu-van lich-su gdcd", "truyện ngắn|tiểu thuyết|nghị luận|văn bản thông tin|viết bài|viết đoạn|đọc sách|tuỳ bút|tùy bút|tản văn|kí|hồi kí|thơ|thơ mới|văn bản|nhân vật|tác giả|nói và nghe|thực hành tiếng việt|thảo luận|thuyết minh|biểu cảm|tự sự|kịch|phê bình|nhận thức lịch sử|sử học|tri thức lịch sử|tư liệu", "ngọn đèn bàn", [
      ["Đêm đọc sách", "#231F4A #3A3272 #5A4AA0 #F8C25A #A8455A #286B7E #F9F6F0", "#14123A #37307A #9A5A92 #F3A878", "#5A4A7A"],
      ["Nâu ấm", "#3A2417 #5C3A22 #8E5027 #F4C25E #9A3A32 #3B6457 #FBF5E9", "#2C1B28 #7A4238 #D98C54 #FADCA0", "#8A5A3A"],
      ["Xanh mực", "#102F48 #1B4A6E #22608F #F6C65C #AB4437 #4C6D35 #F6F9FA", "#0C2540 #2C6694 #90B8C8 #F8E6BC", "#5A7A8A"]]),
    B("thanh-pho", "Thành phố giao tiếp", "xh", "tieng-anh dia-li", "city|friends|neighbourhood|community|communication|school|travel|teen|lifestyle|television|media|english|music|sports|food|health|family|house|future|science|holiday|festival|đô thị hoá|đô thị hóa|đô thị|unit|lesson|getting started|language|skills|looking back|project|life|world|people|places", "bong bóng thoại", [
      ["Hoàng hôn phố", "#472048 #6A2E62 #AC3761 #FFC94A #B84F18 #3F5AA8 #FDF7F8", "#3A1F56 #A8416E #EE7A68 #FFC58A", "#5A3A5A"],
      ["Xanh London", "#14264E #223E7A #2A56A4 #FFC646 #BC3832 #19717A #F6F8FD", "#0F1E42 #355A9E #9A9AC2 #FBCF9C", "#4A5A7A"],
      ["Bạc hà", "#0F3B44 #1A5A64 #18707A #FFD058 #C24B28 #7A4FA0 #F4FBFA", "#0D3340 #2F8490 #A2D0C0 #FFE9B4", "#4A7A7A"]]),
    B("cong-dong", "Cộng đồng yêu thương", "xh", "gdcd hdtn", "yêu thương|tôn trọng|gia đình|trách nhiệm|trung thực|tự lập|quan tâm|chia sẻ|bạo lực học đường|đoàn kết|hoà bình|hòa bình|quyền trẻ em|công dân|cộng đồng|khoan dung|lao động|tiết kiệm|kỉ luật|kỷ luật|tự nhận thức|giao tiếp|ứng xử|tình bạn|nhà trường|mối quan hệ|pháp luật|quyền|nghĩa vụ|bình đẳng", "trái tim", [
      ["Nắng ấm", "#1D4B3A #2C6B52 #297550 #FFCF4D #C24329 #266A9A #FBFAF0", "#1B5F86 #4FA0BE #BFE3DA #FFF3C9", "#7AB05A", { la1: "#3E8B4A", la2: "#5EAB55" }],
      ["Hồng đào", "#52203C #7A3054 #AC3F6A #FFC85A #BD5423 #356E7D #FFF8F6", "#5A2A54 #C05A80 #FBB79A #FFE9C4", "#C98A6A", { la1: "#6A8B4A", la2: "#8EAB55" }],
      ["Xanh trời", "#123A62 #1D5488 #236AA8 #FFCB4A #C44823 #32784A #F6FAFD", "#164E86 #4F9BD0 #BFE0EC #FFF2CC", "#7AB05A", { la1: "#3E8B4A", la2: "#5EAB55" }]]),
    B("cho-dong-tien", "Chợ – đồng tiền", "xh", "gdktpl dia-li", "thị trường|cạnh tranh|cung|cầu|lạm phát|thất nghiệp|kinh doanh|doanh nghiệp|tài chính|ngân sách|thuế|tín dụng|sản xuất|tiêu dùng|tiền|bảo hiểm|kinh tế|hiến pháp|pháp luật|thương mại|ngân hàng|lập kế hoạch|đầu tư|tăng trưởng|hội nhập kinh tế|an sinh|chi tiêu|thu nhập|lãi suất", "đồng tiền", [
      ["Chợ đêm", "#1C2A4A #2C4272 #2F5C9E #FFC547 #B94425 #277362 #F9F8F2", "#111C3C #3A4C86 #B5687A #F8B874", "#8A6A4A"],
      ["Xanh thịnh vượng", "#0F3A30 #175648 #187055 #FFCB4E #B64F1B #2C66A0 #F6FAF4", "#0C3038 #2A7A70 #9CCBA6 #FCE7AE", "#7A8A5A"],
      ["Nâu cam", "#40210F #663616 #A04E17 #FFCF5A #9A2F2A #2B656E #FDF7EC", "#3A1C2C #9A4636 #EE9048 #FDDA94", "#B0804A"]]),
    B("lua-trai", "Hành trình – lửa trại", "xh", "hdtn gdtc", "trải nghiệm|hướng nghiệp|nghề nghiệp|nghề|kế hoạch|thời gian|bản thân|mục tiêu|rèn luyện|tập thể|dã ngoại|câu lạc bộ|kĩ năng|quản lí thời gian|khám phá|định hướng|ước mơ|cảnh quan|môi trường|thiện nguyện|ra trường|truyền thống nhà trường|chủ đề", "ngọn lửa trại", [
      ["Đêm trại", "#16213F #263A66 #2F5E8E #FFB73D #BE4A1A #2A6F52 #FAF7EE", "#0B1230 #23386C #6A5A8E #E08A5A", "#5A5A4A"],
      ["Rừng thông", "#14342B #1F5142 #286B4F #FFC24A #B94B1B #2F6C94 #F7FAF2", "#0A2630 #1F5E5C #6EA58A #F3C98A", "#5A6A4A"],
      ["Bình minh núi", "#3A1E3C #5C3058 #853F74 #FFC454 #C04F22 #3A6EA0 #FDF7F6", "#2A1840 #7A3E76 #E27A68 #FFCB8A", "#7A5A5A"]]),
    B("kinh-bac", "Kinh Bắc", "xh", "gddp am-nhac", "bắc ninh|bắc giang|quan họ|kinh bắc|đông hồ|phù lãng|chùa dâu|đền đô|vải thiều|lục ngạn|yên tử|sông cầu|hội lim|địa phương|di sản|làng nghề|làng nghề truyền thống|yên dũng|việt yên", "chiếc đèn lồng", [
      ["Hội Lim", "#4A1620 #70222C #A82C34 #F5C04E #2A654D #2C5F90 #FCF5E8", "#2E1436 #8A2E48 #E0704E #FBC67C", "#8A6A4A", { dao: "#EE8FA0" }],
      ["Sông Cầu", "#123A4A #1C5870 #1D6F89 #F6C552 #AC3D28 #456F36 #F5FAF9", "#0E2F44 #2C7890 #9CCCC4 #FAE4AC", "#7A7A5A", { dao: "#EE8FA0" }],
      ["Vải chín", "#2C3A16 #445A22 #527024 #F7C548 #B5302C #2F6A86 #FAF9EC", "#23381E #5E8440 #C3CE80 #FCEBB0", "#8A8A4A", { dao: "#EE8FA0" }]]),
    B("thuoc-tam-giac", "Thước – tam giác", "tn", "toan cong-nghe", "tam giác|hình học|đường tròn|tứ giác|song song|góc|định lí|định lý|thalès|thales|pythagore|py-ta-go|đa giác|hình thang|hình bình hành|hình vuông|hình chữ nhật|hình thoi|đường thẳng|đoạn thẳng|đồng dạng|hình chóp|hình lăng trụ|hình trụ|hình nón|hình cầu|khối|thể tích|không gian|vuông góc|vectơ|mặt phẳng|lượng giác|toạ độ|diện tích|đối xứng", "bóng đèn", [
      ["Bản vẽ lam", "#0B3440 #14697A #0F746F #F8B733 #C2401D #7A4FB0 #F7FBFA", "#0A2F3A #10495A #14697A", "#2A5A5A"],
      ["Chàm", "#17244F #27408A #3153B0 #FFC94A #BF3E2B #0D737A #F7F9FE", "#101A3E #1F3378 #3A58B0", "#3A4A7A"],
      ["Bảng xanh", "#143C2C #1F5C44 #206C51 #FFD25A #B9501B #3A66A6 #F6FAF5", "#0E2E22 #1A5440 #2C7A5C", "#3A6A4A"]]),
    B("do-thi", "Đồ thị – con số", "tn", "toan tin-hoc", "hàm số|đồ thị|phương trình|bất phương trình|đạo hàm|tích phân|nguyên hàm|giới hạn|dãy số|cấp số|logarit|luỹ thừa|lũy thừa|số nguyên|số tự nhiên|phân số|số thập phân|số hữu tỉ|số thực|căn bậc|đa thức|phân thức|xác suất|thống kê|biểu đồ|tổ hợp|tập hợp|mệnh đề|tỉ lệ|hệ thức|biến cố|dữ liệu|số liệu|cực trị|tỉ số|biểu thức", "ngôi sao", [
      ["Tím lam", "#1E1B4A #352F7E #4A3FB0 #FFCB45 #C43E37 #127890 #F8F7FD", "#141238 #2D2870 #4E46A6", "#3A3A6A"],
      ["Xanh thép", "#0E2C46 #1A4B74 #1D659E #FFB83D #C04228 #277553 #F5F9FC", "#0A2138 #17466E #2F78AC", "#3A5A6A"],
      ["Mận chín", "#3A1638 #5E2658 #8C3480 #FFCF5C #BA4E1B #3C62B0 #FCF7FB", "#260E28 #58224F #943E82", "#5A3A5A"]]),
    B("song-anh-sang", "Sóng – ánh sáng", "tn", "vat-li khtn", "sóng|ánh sáng|âm thanh|dao động|giao thoa|khúc xạ|phản xạ|thấu kính|tán sắc|lăng kính|gương|quang|âm|tần số|cộng hưởng|quang phổ|tia x|tia hồng ngoại|laser|con lắc|lò xo", "bóng đèn", [
      ["Lam sóng", "#0B1F4A #17408C #1F5FC4 #FFD23F #BC411C #0D7380 #F5F8FE", "#08173A #12357C #2C74D6", "#0F2A5A"],
      ["Cực quang", "#0C2F38 #12505A #0F727B #C6F05A #7A3FA8 #B45018 #F4FBFA", "#081F2C #0F5560 #2AA090", "#1A4A4A"],
      ["Tử ngoại", "#25123F #42206E #6A33A8 #FFC94A #BA3654 #1F6CA4 #FAF7FD", "#180A30 #42206E #7E44C4", "#3A2A5A"]]),
    B("vu-tru", "Vũ trụ – chuyển động", "tn", "vat-li khtn dia-li", "chuyển động|rơi tự do|vận tốc|gia tốc|lực|newton|niu-tơn|quán tính|hấp dẫn|vũ trụ|mặt trời|mặt trăng|thiên hà|hệ mặt trời|năng lượng|công suất|động lượng|động năng|thế năng|vật lí|ném|cơ học|tốc độ|khối lượng|trọng lực|hạt nhân|phóng xạ|nguyên tử|bầu trời|ngày và đêm|mômen|áp suất", "ngôi sao", [
      ["Đêm sao", "#0E1236 #232A6A #3A46A8 #FFC94A #C24D27 #18769A #F7F8FE", "#070A24 #1A2058 #4A3A8A", "#5A5A7A"],
      ["Tinh vân", "#240F38 #451C60 #7A3398 #FFD060 #BA365C #2F6CC0 #FBF7FD", "#130722 #3E1858 #8A3A8E", "#5A4A6A"],
      ["Sao Hoả", "#35150F #5C2618 #A8451F #FFCB5A #8A2F4A #2A6A8E #FDF7F2", "#1A0A10 #5A2218 #B0552E", "#8A5A3A"]]),
    B("dien-tu", "Điện – từ", "tn", "vat-li khtn cong-nghe", "điện|dòng điện|mạch điện|điện trở|hiệu điện thế|cường độ dòng điện|từ trường|nam châm|cảm ứng điện từ|máy biến áp|xoay chiều|tụ điện|điện tích|điện trường|ohm|ôm|an toàn điện|điện năng|điện tử|năng lượng tái tạo|gió|pin|nhiệt điện|truyền tải", "bóng đèn", [
      ["Phố đèn", "#12243E #1F3F6A #255C9C #FFD23F #BC4A25 #177366 #F7F9FC", "#0B1830 #24487A #7A7AA6 #F2B07A", "#3A4A5A"],
      ["Năng lượng xanh", "#0E3A34 #175A50 #18725E #FFD84A #B5521B #2A68A8 #F5FBF7", "#0A2C34 #1E6E70 #86C0A4 #F7E6A8", "#4A7A5A"],
      ["Sấm tím", "#231A42 #3C2E70 #5A45A4 #FFE04A #B03A64 #1C6E8C #F9F7FD", "#140F2E #3A2C70 #8A5AA0 #EBA088", "#4A3A6A"]]),
    B("phong-tn", "Phòng thí nghiệm", "tn", "hoa-hoc khtn", "phản ứng|oxi hoá|oxi hóa|oxi hoá – khử|axit|acid|bazơ|base|muối|dung dịch|hoá học|hóa học|cân bằng hoá học|kim loại|phi kim|nitrogen|sulfur|halogen|hydrocarbon|alcohol|ester|polymer|mol|nồng độ|chất|hỗn hợp|liên kết|bảng tuần hoàn|nguyên tố|phân tử|thí nghiệm|đốt cháy|ăn mòn|tốc độ phản ứng|năng lượng hoá học|carbohydrate|protein|lipid|ph", "ngọn đèn cồn", [
      ["Tím lục", "#1B1440 #33247A #5B3FB0 #46DDBC #BE3F62 #167A68 #F9F8FE", "#1B1440 #33247A #6A4FCB", "#2A2050"],
      ["Lam chàm", "#0C2D48 #14507C #1768A6 #FFC145 #BC402C #0F7875 #F5FAFD", "#08213A #124A78 #2F86C4", "#1A3A5A"],
      ["Đỏ mận", "#3B1030 #64204E #A02C6C #FFC95A #B9521A #28719A #FDF7FA", "#260A22 #641F4C #B04082", "#4A1A3A"]]),
    B("te-bao", "Tế bào – ADN", "tn", "sinh-hoc khtn", "tế bào|adn|dna|gene|gen|di truyền|nhiễm sắc thể|nguyên phân|giảm phân|đột biến|enzyme|enzim|hô hấp tế bào|vi sinh vật|virus|vi khuẩn|miễn dịch|protein|thụ tinh|sinh sản|sinh học phân tử|lai|mendel|công nghệ sinh học|máu|tuần hoàn|tiêu hoá|thần kinh|cơ thể người|hormone|trao đổi chất", "tế bào phát sáng", [
      ["Lục bảo", "#0B3B3A #0F6A66 #10746B #FFD27A #C54C25 #2F7A66 #F5FBF8", "#0B3B3A #0F6A66 #54B9A1", "#0A2A2A"],
      ["Hồng mô", "#42142E #6E2448 #A83662 #FFCB6A #7A3FA0 #BC4E39 #FEF7F9", "#34102A #7A2850 #D06A86", "#3A1428"],
      ["Lam", "#10284E #1C4684 #2460B0 #FFD166 #C03F38 #1F7683 #F6F9FE", "#0C1F42 #1F4E94 #5C9AD8", "#122A4A"]]),
    B("cay-la", "Cây lá – hệ sinh thái", "tn", "sinh-hoc khtn dia-li cong-nghe", "cây|thực vật|lá|quang hợp|rừng|hệ sinh thái|sinh vật|đa dạng sinh học|môi trường|động vật|nấm|quần thể|quần xã|chuỗi thức ăn|sinh quyển|đất|nảy mầm|sinh trưởng|phát triển ở thực vật|bảo vệ môi trường|thoát hơi nước|lâm nghiệp|hoa|quả|hạt|thiên nhiên|khoa học tự nhiên|sự sống|tiến hoá", "mầm cây", [
      ["Rừng sáng", "#123524 #1D5238 #2A7245 #F6D04D #B84E1B #267090 #F8FAF0", "#0F4A52 #3E9488 #BFE0B4 #FFF3C0", "#5A8A4A", { la1: "#3E8B4A", la2: "#5EAB55" }],
      ["Mùa thu", "#3A2412 #5C3A1C #8E521A #F8C545 #B0381F #52702F #FDF8EC", "#4A2A2E #B06A3E #F2BE6C #FFF0C0", "#9A7A3A", { la1: "#C06A24", la2: "#E09A34" }],
      ["Rừng đêm", "#0E2A3A #174860 #196472 #CFE85A #8A4A9A #297852 #F4FAFA", "#08182C #154A60 #3F8C8A #BFDCA8", "#2A5A5A", { la1: "#2F7A5E", la2: "#4F9A6E" }]]),
    B("mach-so", "Mạch số", "tn", "tin-hoc cong-nghe", "thuật toán|lập trình|dữ liệu|mạng máy tính|internet|python|chương trình|phần mềm|máy tính|trí tuệ nhân tạo|ai|cơ sở dữ liệu|html|web|robot|tin học|an toàn thông tin|số hoá|kĩ thuật số|thông tin|bit|scratch|vòng lặp|rẽ nhánh|biến nhớ|kĩ thuật điện tử|vi điều khiển|công nghệ số|mã hoá|bảng tính", "con chip", [
      ["Xanh neon", "#0B2B26 #0F4A3E #0D7550 #B8F05A #1B7090 #AC5817 #F3FAF6", "#071F1C #0C4A3E #137A5E", "#0A1F1C"],
      ["Tím số", "#1B1642 #2E2670 #4F3FB5 #5CE1E6 #BC3679 #1A6E8C #F7F6FD", "#0E0B2C #2A2270 #5A48C0", "#14102E"],
      ["Lam điện", "#08233F #0F3D68 #0F66A8 #FFD23F #0D756D #BA4526 #F4F9FD", "#051830 #0D3E70 #1F78B8", "#061A2E"]]),
    B("xuong", "Xưởng – bản vẽ", "tn", "cong-nghe tin-hoc", "bản vẽ|vẽ kĩ thuật|cơ khí|thiết kế|vật liệu|gia công|động cơ|máy|công nghệ|kĩ thuật|chế tạo|xây dựng|nhà ở|đồ dùng|dụng cụ|quy trình|sản phẩm|hình chiếu|truyền động|ô tô|cơ cấu|robot|lắp ráp|ren|cắt", "bánh răng", [
      ["Bản vẽ", "#10304A #1B4E76 #1F669C #FFBE3D #BC4A1B #38704F #F6F9FC", "#0C2439 #184870 #2B70A4", "#2A4A5A"],
      ["Thép cam", "#2B2A30 #47444E #AC4D19 #FFC54A #3F5F7A #7A3A2E #FAF8F5", "#1C1B22 #3E3A46 #8A5A46", "#4A4444"],
      ["Xanh kĩ thuật", "#123A38 #1D5A56 #1B6F66 #FFC94F #B34628 #3A5E9C #F5FAF8", "#0C2A2A #1A5652 #3A8A80", "#2A5A56"]]),
    B("khuong-nhac", "Khuông nhạc", "tn", "am-nhac", "nhạc|hát|bài hát|nhịp|tiết tấu|giai điệu|âm nhạc|đọc nhạc|nhạc cụ|hoà tấu|hòa tấu|dàn hợp xướng|cung|quãng|gam|đàn|sáo|ca khúc|giọng", "nốt nhạc", [
      ["Sân khấu", "#2C1240 #4C2068 #7E3396 #FFCB4D #C23560 #2B6FB0 #FCF7FC", "#1A0A2C #4A1E66 #A0407E", "#3A1A4A"],
      ["Lam trầm", "#12264C #1F3F7C #2C58A8 #FFC95A #BE442F #137378 #F7F9FE", "#0C1A38 #23468C #5A78C0", "#1A2A4A"],
      ["Đỏ nhung", "#4A0F1C #741C2C #AC2A3C #FFCF66 #B45818 #5A3F8E #FEF7F4", "#300A18 #7E1E30 #D05A4A", "#4A1420"]]),
    B("net-co", "Nét cọ – bảng màu", "tn", "mi-thuat", "vẽ|tranh|màu|mĩ thuật|mỹ thuật|điêu khắc|đồ hoạ|thiết kế|bố cục|hội hoạ|in|tạo hình|nét|hình khối|thời trang|kí hoạ|chân dung|phong cảnh|sáng tạo|nghệ thuật|trang trí", "giọt màu", [
      ["Hoàng hôn màu", "#2A1F4E #453480 #6A3FA0 #FFC83D #C9432B #107A8E #FEFAF4", "#2E2460 #7A4A9E #F08A6A", "#4A3A6A"],
      ["Rừng mưa", "#10403C #1C645C #147163 #FFD24D #C24F2B #336BAA #F8FBF6", "#134A4C #2F8A80 #A8D8A8", "#2A5A4A"],
      ["Đất sét", "#45241A #6C3A28 #A54C29 #FFC75A #A8324A #386E5F #FEF8F0", "#4A2434 #B05A44 #F8BC7A", "#6A4A3A"]]),
    B("san-van-dong", "Sân vận động", "tn", "gdtc", "bóng đá|bóng rổ|bóng chuyền|cầu lông|chạy|nhảy|thể dục|điền kinh|đá cầu|bơi|thể thao|đội hình|đội ngũ|ném|đẩy tạ|võ|khởi động|sức bền|thể chất|bật|động tác|bài tập|kĩ thuật", "huy chương", [
      ["Đường chạy", "#12345A #1D5088 #1F66AE #FFCE3F #C04128 #28764A #F6FAFD", "#0F2C52 #3C78B4 #A8CEE0 #FBE9BC", "#3A6A4A"],
      ["Cỏ xanh", "#113D2A #1B5E40 #1C7249 #FFD84A #C24D25 #2A6CB0 #F6FBF5", "#0F3E44 #2F8478 #A8D4B0 #FCEFB8", "#3A7A4A"],
      ["Lửa thi đấu", "#4A1A14 #742A1C #B4381F #FFC83D #2F6290 #267050 #FEF7F2", "#3A1428 #A83C30 #F08A4A #FEDA9A", "#6A4A3A"]]),
    B("thao-truong", "Thao trường", "tn", "gdqp", "quốc phòng|an ninh|quân sự|dân quân|điều lệnh|đội ngũ|bắn súng|súng|lựu đạn|chiến thuật|quân đội|công an|bảo vệ tổ quốc|lực lượng vũ trang|nghĩa vụ quân sự|biên giới|phòng không|cứu thương|băng bó|ma tuý|tệ nạn|thuốc nổ|bom mìn", "ngôi sao", [
      ["Xanh áo lính", "#22321E #384E2E #4C6B34 #F5C84A #B32D22 #75551F #F8F8EC", "#22384A #5A7E88 #C8D2A8 #FBE6AA", "#8A8A4A", { linh: "#5E7147", co: "#C4222B" }],
      ["Biên cương", "#17324A #26506E #2A6286 #F5C652 #B0302A #506A2C #F5F8F6", "#122A44 #3C7090 #A2C0BE #F7DFAC", "#7A8A5A", { linh: "#5E7147", co: "#C4222B" }],
      ["Nắng thao trường", "#3A2A16 #5C4422 #80591C #FFCB4F #A53622 #44663A #FBF7EA", "#3A2830 #96604A #EAB070 #FDE8B0", "#9A7A4A", { linh: "#5E7147", co: "#C4222B" }]])
  ];
  // Bộ chung của môn khi tên bài chưa đủ gợi ý (không đoán bối cảnh văn hoá).
  const CHUNG = { "lich-su": ["trang-sach", "the-gioi"], "dia-li": ["ban-do"], "ngu-van": ["trang-sach"], "tieng-anh": ["thanh-pho"], toan: ["do-thi", "thuoc-tam-giac"], "vat-li": ["vu-tru", "song-anh-sang"], "hoa-hoc": ["phong-tn"], "sinh-hoc": ["te-bao", "cay-la"], khtn: ["cay-la", "phong-tn"], "tin-hoc": ["mach-so"], "cong-nghe": ["xuong"], gdcd: ["cong-dong"], gdktpl: ["cho-dong-tien"], hdtn: ["lua-trai"], gddp: ["kinh-bac", "san-dinh"], "am-nhac": ["khuong-nhac"], "mi-thuat": ["net-co"], gdtc: ["san-van-dong"], gdqp: ["thao-truong"] };
  const TIN = { "lsdl-ls": "lich-su", "lsdl-dl": "dia-li" };

  /* ---------- Chữ: so khớp không phụ thuộc cách đặt dấu (hoá = hóa, thuỷ = thủy) ---------- */
  const DAU = { "\u0300": "1", "\u0301": "2", "\u0309": "3", "\u0303": "4", "\u0323": "5" };
  const chuan = (s) =>
    " " + String(s == null ? "" : s).toLowerCase().normalize("NFD").split(/[^\p{L}\p{M}\p{N}]+/u).filter(Boolean).map((w) => { let t = ""; const x = w.replace(/[\u0300\u0301\u0309\u0303\u0323]/g, (c) => ((t = DAU[c]), "")); return x + t; }).join(" ") + " ";
  const bam = (s) => { let h = 2166136261; for (const c of String(s)) { h ^= c.codePointAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  const TU = {};
  const tuCua = (b) => TU[b.id] || (TU[b.id] = b.tu.map(chuan));
  const theoId = (id) => BO.find((b) => b.id === id);

  /* ---------- Màu ---------- */
  const rgb = (c) => [1, 3, 5].map((i) => parseInt(c.substr(i, 2), 16));
  const mix = (a, b, t) => "#" + rgb(a).map((v, i) => Math.round(v + (rgb(b)[i] - v) * t).toString(16).padStart(2, "0")).join("").toUpperCase();
  const lum = (c) => rgb(c).map((v) => ((v /= 255) <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4))).reduce((s, v, i) => s + v * [0.2126, 0.7152, 0.0722][i], 0);
  const tuongPhan = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
  // Đẩy màu c về phía dich cho tới khi đủ tương phản với nền.
  const du = (c, nen, can, dich) => { let x = c, t = 0; while (tuongPhan(x, nen) < can && t < 1) x = mix(c, dich, (t += 0.05)); return x; };
  function mauCua(b, i) {
    const m = b.mau[((i % b.mau.length) + b.mau.length) % b.mau.length], v = m[1].split(" ");
    const P = { ten: m[0], troi: m[2].split(" "), dat: m[3], go: "#7A4A2A", da: "#E2A878", lua1: "#F0602A", lua2: "#FFB02E", lua3: "#FFF1BE", dao: "#F2929F", co: "#C4222B", trang: "#FFFFFF" };
    W3.forEach((k, j) => (P[k] = v[j]));
    P.vang = P.nhan;
    P.den = mix(P.toi, "#000000", 0.25);
    return Object.assign(P, m[4] || {});
  }
  // Bảng màu cho chữ và thẻ: mọi cặp chữ/nền đạt từ 4,5 : 1.
  function chuCua(P) {
    const T = {
      DARK: du(P.toi, "#FFFFFF", 9.5, "#000000"), DARK2: P.toi2, MAIN: du(P.chinh, "#FFFFFF", 4.8, "#000000"), GOLD: P.nhan, CAM: du(P.phu, "#FFFFFF", 4.8, "#000000"), THEM: du(P.them, "#FFFFFF", 4.8, "#000000"),
      PAPER: P.giay, CARD: mix(P.giay, "#FFFFFF", 0.72), LINE: mix(P.giay, mix(P.nhan, P.chinh, 0.45), 0.34), SOFT: mix("#FFFFFF", P.chinh, 0.12), VANGN: mix("#FFFFFF", P.nhan, 0.28), OK: "#2F7A4D", TRANG: "#FFFFFF"
    };
    T.INK = mix(T.DARK, "#17171D", 0.5);
    T.MUTED = du(mix(T.INK, P.giay, 0.36), P.giay, 5, "#000000");
    T.GOLDD = du(P.nhan, T.DARK, 5, "#FFFFFF"); // chữ nhấn trên nền tối
    T.GOLDI = du(P.nhan, P.giay, 4.6, "#000000"); // chữ nhấn trên nền sáng
    T.KEMD = mix(T.GOLDD, "#FFFFFF", 0.62); // chữ phụ trên nền tối
    T.SERIES = [T.CAM, T.THEM, T.MAIN, T.DARK, du(mix(P.phu, P.them, 0.5), "#FFFFFF", 4.8, "#000000"), du(mix(P.chinh, P.nhan, 0.35), "#FFFFFF", 4.8, "#000000")];
    return T;
  }
  function tao(id, mau = 0, hat = 7) {
    const b = theoId(id) || BO[0];
    const i = ((Number(mau) || 0) % b.mau.length + b.mau.length) % b.mau.length;
    const P = mauCua(b, i);
    return { bo: b.id, ten: b.ten, mau: i, tenMau: P.ten, hat: Number(hat) || 7, tienDo: b.tienDo, P, T: chuCua(P), sang: !!P.sang };
  }

  /* ---------- Chọn theo bài ---------- */
  const khoaBai = (p) => { const b = (p && p.bai) || {}; return `${TIN[p && p.subjectId] || (p && p.subjectId) || ""}|${(p && p.grade) || ""}|${b.ten || (p && p.title) || ""}`; };
  function chuCuaBai(p) {
    const muc = [], ma = [];
    ((p && p.steps) || []).forEach((s) => {
      if (s.phase === "hinh-thanh" && s.title) muc.push(s.title);
      (Array.isArray(s.pages) ? s.pages : []).forEach((g) => { if (g && g.title) ma.push(g.title); ((g && g.blocks) || []).forEach((k) => k && k.kind === "muc" && muc.push(k.ten)); });
    });
    const b = (p && p.bai) || {};
    return { ten: chuan(`${b.ten || ""} ${(p && p.title) || ""}`), muc: chuan(muc.join(" . ")), khac: chuan(`${((p && p.objectives) || []).join(" . ")} ${ma.join(" . ")}`) };
  }
  function cham(p) {
    const mon = TIN[p && p.subjectId] || (p && p.subjectId) || "";
    const c = chuCuaBai(p);
    const ai = p && p.design && p.design.boHoaTiet;
    return BO.map((b) => {
      let d = b.mon[0] === mon ? 3 : b.mon.includes(mon) ? 2 : 0;
      let co = 0;
      if (d) tuCua(b).forEach((t) => { const k = t.trim().split(" ").length > 1 ? 1.5 : 1; if (c.ten.includes(t)) (d += 4 * k), co++; else if (c.muc.includes(t)) (d += 2 * k), co++; else if (c.khac.includes(t)) (d += 0.6 * k), co++; });
      if (ai === b.id && (d || !mon)) d += 6;
      return { b, d, co };
    }).filter((x) => x.d > 0).sort((x, y) => y.d - x.d || (x.b.id < y.b.id ? -1 : 1));
  }
  const soBai = (p) => { const m = String((((p && p.bai) || {}).so) || "").match(/\d+/); return m ? Number(m[0]) : null; };
  function chon(p) {
    const luu = p && p.design && p.design.nd;
    if (luu && theoId(luu.bo)) return tao(luu.bo, luu.mau, luu.hat);
    const h = bam(khoaBai(p)), mon = TIN[p && p.subjectId] || (p && p.subjectId) || "";
    const ds = cham(p);
    const chung = CHUNG[mon] || ["trang-sach"];
    const n = soBai(p);
    const id = ds.length && ds[0].d >= 5 && ds[0].co ? ds[0].b.id : ds.length && p.design && p.design.boHoaTiet === ds[0].b.id ? ds[0].b.id : chung[(n == null ? h >>> 3 : n) % chung.length];
    // Hai bài liền nhau không trùng bảng màu: chọn theo số bài, không có số bài thì theo tên.
    return tao(id, n == null ? h % 3 : n + 1, (h % 9000) + 7);
  }
  // Ba gợi ý khác nhau: bộ đang dùng (đổi màu), bộ hợp thứ hai, bộ chung của môn.
  function goiY(p, so = 3) {
    const a = chon(p), out = [a], mon = TIN[p && p.subjectId] || (p && p.subjectId) || "";
    const id = [...new Set(cham(p).filter((x) => x.d >= 5 && x.co).map((x) => x.b.id).concat(CHUNG[mon] || [], BO.filter((b) => b.mon.includes(mon)).map((b) => b.id)))].filter((x) => x !== a.bo);
    id.slice(0, Math.max(0, so - 2)).forEach((x, i) => out.push(tao(x, a.mau + i, a.hat)));
    for (let k = 1; out.length < so; k++) out.push(tao(a.bo, a.mau + k, a.hat + k * 13));
    return out;
  }
  const gonNd = (nd) => ({ bo: nd.bo, mau: nd.mau, hat: nd.hat });
  function dat(p, nd) { [].concat(p).forEach((x) => x && (x.design = Object.assign({}, x.design, { nd: gonNd(nd) }))); return nd; }

  /* ---------- Vẽ ---------- */
  const goc = () => { const s = document.querySelector('script[src*="nhandien.js"]'); return s ? s.src.replace(/nhandien\.js.*$/, "") : "js/core/"; };
  const nap = {};
  const napTep = (t) => nap[t] || (nap[t] = new Promise((ok, loi) => { const s = document.createElement("script"); s.src = goc() + t; s.onload = () => ok(); s.onerror = () => { delete nap[t]; loi(new Error("Không tải được " + t)); }; document.head.appendChild(s); }));
  const HTX = () => L360.HT;
  async function tai(nd) {
    if (!L360.HT) await napTep("hoatiet.js");
    if (!L360.HT.VAT.den && !L360.HT.VAT.bongDen) await napTep("hoatiet-vat.js");
    const nh = nd ? [(theoId(nd.bo || nd) || BO[0]).nhom] : ["xh", "tn"];
    for (const n of nh) if (!L360.HT.bo[BO.find((b) => b.nhom === n).id]) await napTep(`hoatiet-${n}.js`);
  }
  const daTai = (nd) => !!(L360.HT && L360.HT.bo[nd.bo]);
  const RONG = 1600;
  // Nền giấy sáng theo kiểu: dó (sợi giấy), ô li, chấm, đường đồng mức, vải, trơn.
  function giay(H, nd, B0) {
    const { P, hat } = nd, r = H.rng(hat + 3), kieu = B0.giay[0], g = H.id("g"), f = H.f;
    const L = mix(P.giay, mix(P.nhan, P.chinh, 0.5), 0.5), dam = mix(P.giay, P.nhan, 0.16);
    let b = `<rect width="1600" height="900" fill="url(#${g})"/>`;
    if (kieu === "do") b += H.N(230, () => { const x = r() * 1600, y = r() * 900, a = r() * 6.28, l = 12 + r() * 38; return `<path d="M${f(x)} ${f(y)}q${f(l * Math.cos(a) * 0.5 + 5 * r())} ${f(l * Math.sin(a) * 0.5 + 5 * r())} ${f(l * Math.cos(a))} ${f(l * Math.sin(a))}" stroke="${L}" stroke-width="${f(0.5 + r() * 0.9)}" opacity="${f((0.18 + r() * 0.3) * 10) / 10}" fill="none"/>`; });
    else if (kieu === "oli") b += H.N(81, (i) => `<path d="M${i * 20} 0V900" stroke="${mix(P.giay, P.chinh, 0.3)}" stroke-width="${i % 5 ? 0.7 : 1.5}" opacity="${i % 5 ? 0.35 : 0.55}"/>`) + H.N(46, (i) => `<path d="M0 ${i * 20}H1600" stroke="${mix(P.giay, P.chinh, 0.3)}" stroke-width="${i % 5 ? 0.7 : 1.5}" opacity="${i % 5 ? 0.35 : 0.55}"/>`);
    else if (kieu === "cham") b += H.N(41 * 23, (i) => { const x = (i % 41) * 40, y = Math.floor(i / 41) * 40; return `<circle cx="${x}" cy="${y}" r="2.200" fill="${mix(P.giay, P.chinh, 0.35)}" opacity=".4"/>`; });
    else if (kieu === "dong") b += H.N(10, (j) => { const R = 60 + j * 52, q = []; for (let i = 0; i < 16; i++) { const a = (i / 16) * H.TAU, k = R * (1 + 0.1 * Math.sin(3 * a + j * 0.4) + 0.06 * Math.sin(5 * a + j)); q.push([1420 + k * 1.25 * Math.cos(a), 800 + k * 0.8 * Math.sin(a)]); } return `<path d="${H.smooth(q, true)}" fill="none" stroke="${P.chinh}" stroke-width="${j % 3 ? 2 : 3.6}" opacity=".16"/>`; });
    else if (kieu === "dong2") b += H.N(20, (i) => `<path d="M0 ${70 + i * 44}H1600" stroke="${mix(P.giay, P.them, 0.35)}" stroke-width="1.400" opacity=".4"/>`) + H.dat("sachMo", { chinh: P.chinh, phu: P.phu }, 1430, 880, 1.15, 'opacity=".16"');
    else if (kieu === "vai") b += H.N(90, (i) => `<path d="M${i * 18} 0V900" stroke="${L}" stroke-width=".8" opacity=".22"/>`) + H.N(50, (i) => `<path d="M0 ${i * 18}H1600" stroke="${L}" stroke-width=".8" opacity=".22"/>`);
    const bong = B0.giay[1] ? B0.giay[1](P) : "";
    return H.svg(1600, 900, b + (bong ? `<g opacity=".085">${bong}</g>` : ""), H.rad(g, [[0, mix(P.giay, "#FFFFFF", 0.75)], [0.7, P.giay], [1, dam]], 0.5, 0.42, 0.85));
  }
  function nenToi(H, nd) {
    const { P, hat } = nd, g = H.id("g"), q = H.id("q");
    const d2 = mix(P.toi, P.toi2, 0.85);
    return H.svg(1600, 900, `<rect width="1600" height="900" fill="url(#${g})"/>` + H.quang(q, 1360, 120, 620) + H.sao(1600, 620, 120, hat + 11, "#FFFFFF") + `<path d="${H.nui(1600, 690, 120, hat + 25, { n: 9 })}" fill="${mix(P.toi, "#FFFFFF", 0.05)}" opacity=".8"/><path d="${H.nui(1600, 770, 100, hat + 39, { n: 7 })}" fill="${mix(P.toi, "#000000", 0.16)}"/><path d="M-10 900V848Q500 818 900 836T1620 818V900Z" fill="${mix(P.toi, "#000000", 0.32)}"/>`, H.lin(g, [[0, mix(P.toi, "#000000", 0.24)], [0.6, P.toi], [1, d2]]) + H.quangDef(q, P.toi2, 0.8));
  }
  // Dải viền mép trên: ô lặp + tua rủ. Khung 1600 × 71 (tỉ lệ dải trên trang 13,33 inch).
  function vien(H, nd, B0, o) {
    const { P } = nd, [tw, ve, tua, nen] = B0.vien, Y = 48, f = H.f, N = H.N;
    const c0 = nen === "co" ? P.co : nen === "chinh" ? P.chinh : P.toi, vang = P.nhan, v2 = mix(vang, P.phu, 0.45);
    const g = H.id("v"), m = H.id("m"), k = Math.ceil(RONG / tw) + 1, x0 = -((k * tw - RONG) / 2);
    let t = "";
    if (tua === "lua") t = N(80, (i) => { const x = i * 20; return `<path d="M${x} ${Y - 2}C${x + 1} ${Y + 9} ${x + 7} ${Y + 12} ${x + 12.5} ${Y + 19}C${x + 11} ${Y + 11} ${x + 17.5} ${Y + 9} ${x + 20} ${Y - 2}Z" fill="${i % 2 ? v2 : vang}"/>`; });
    else if (tua === "rang") t = N(80, (i) => `<path d="M${i * 20} ${Y - 1}h20l-10 15z" fill="${i % 2 ? v2 : vang}"/>`);
    else if (tua === "tron") t = N(54, (i) => `<path d="M${i * 30} ${Y - 1}h30a15 13 0 0 1 -30 0z" fill="${i % 2 ? c0 : vang}"/>`);
    else if (tua === "vach") t = N(201, (i) => `<rect x="${i * 8}" y="${Y - 1}" width="${i % 5 ? 1.4 : 2.4}" height="${i % 10 ? (i % 5 ? 8 : 13) : 18}" fill="${i % 10 ? (o.toi ? "#FFFFFF" : c0) : P.phu}" opacity="${i % 10 ? 0.8 : 1}"/>`);
    else if (tua === "hat") t = N(80, (i) => `<path d="M${i * 20 + 10} ${Y}v${i % 2 ? 6 : 11}" stroke="${vang}" stroke-width="2"/><circle cx="${i * 20 + 10}" cy="${Y + (i % 2 ? 9 : 15)}" r="${i % 2 ? 3 : 4.4}" fill="${i % 2 ? P.phu : vang}"/>`);
    else if (tua === "song") t = `<path d="${N(41, (i) => `${i ? "" : `M0 ${Y - 1}`}Q${i * 40 + 10} ${Y + 24} ${i * 40 + 20} ${Y + 9}T${i * 40 + 40} ${Y + 9}`)}V${Y - 1}Z" fill="${mix(P.them, "#FFFFFF", 0.1)}"/>`;
    else if (tua === "la") t = N(64, (i) => `<path d="M${i * 25 + 12} ${Y - 1}c-12 5 -11 15 0 21c11 -6 12 -16 0 -21z" fill="${i % 2 ? mix(P.chinh, "#FFFFFF", 0.12) : vang}"/>`);
    else if (tua === "tua") t = N(54, (i) => `<path d="M${i * 30 + 15} ${Y - 1}v5" stroke="${vang}" stroke-width="2.400"/><path d="M${i * 30 + 10} ${Y + 4}h10l2 15h-14z" fill="${i % 2 ? P.phu : vang}"/>`);
    else if (tua === "canhsen") t = N(54, (i) => `<path d="M${i * 30} ${Y - 1}h30c0 9 -8 14 -15 20c-7 -6 -15 -11 -15 -20z" fill="${i % 2 ? v2 : vang}"/><path d="M${i * 30 + 8} ${Y - 1}h14c0 5 -4 8 -7 11c-3 -3 -7 -6 -7 -11z" fill="${c0}" opacity=".55"/>`);
    else if (tua === "bac") t = N(54, (i) => `<rect x="${i * 30}" y="${Y - 1}" width="${10 + ((i * 7) % 3) * 6}" height="${5 + ((i * 5) % 4) * 4}" fill="${i % 3 ? c0 : vang}"/>`);
    else if (tua === "giot") t = N(40, (i) => { const h = 8 + ((i * 7) % 5) * 3; return `<path d="M${i * 40 + 6} ${Y - 1}h26v${h - 8}a13 9 0 0 1 -26 0z" fill="${[vang, P.phu, P.them, P.chinh][i % 4]}"/>`; });
    return H.svg(1600, 71, `${t}<rect width="1600" height="${Y}" fill="url(#${g})"/><g clip-path="url(#${m})">${N(k, (i) => `<g transform="translate(${f(x0 + i * tw)} 0)">${ve(P)}</g>`)}</g><rect width="1600" height="3.500" fill="${mix(P.toi, "#000000", 0.35)}"/><rect y="${Y - 4}" width="1600" height="3.400" fill="${vang}"/>`, H.lin(g, [[0, mix(c0, "#000000", 0.16)], [0.5, c0], [1, mix(c0, "#000000", 0.2)]]) + `<clipPath id="${m}"><rect y="4" width="1600" height="${Y - 8}"/></clipPath>`, { par: "none" });
  }
  const roiVe = (H, nd, B0) => (B0.roi || []).map(([t, x, y, s, q]) => (H.VAT[t] ? H.at(x, y, s, q ? H.xoay(q, H.VAT[t][2](nd.P)) : H.VAT[t][2](nd.P)) : "")).join("");
  function bia(H, nd, B0, o) {
    const { P, hat } = nd, g = H.id("t"), mo = H.id("mo"), c = B0.canh(P, hat);
    const nen = nd.sang ? P.giay : P.toi;
    const lop = o.tran ? "" : `<rect width="1100" height="900" fill="url(#${mo})"/>`;
    // Lớp phủ bên trái để chữ tên bài luôn rõ; hình chính nằm bên phải.
    return { d: H.troi(g, P.troi) + c.d + H.lin(mo, [[0, nen, nd.sang ? 0.88 : 0.8], [0.5, nen, nd.sang ? 0.6 : 0.5], [1, nen, 0]], 0, 0, 1, 0), b: `<rect width="1600" height="900" fill="url(#${g})"/>${c.b}${lop}${o.nen ? "" : roiVe(H, nd, B0)}` };
  }
  // Tranh mở mục: cửa vòm, khung tròn hoặc khung chữ nhật nhìn vào một góc của cảnh.
  function canh(H, nd, B0, o) {
    const { P } = nd, k = (((o.k || 0) % 3) + 3) % 3, w = 860, h = 900, cl = H.id("v"), x = bia(H, nd, B0, { tran: 1 });
    const kh = [[700, 40, 900, 860], [620, 200, 720, 700], [860, 130, 740, 770]][k], tl = Math.max((w - 40) / kh[2], (h - 40) / kh[3]);
    const trong = `<g transform="translate(20 20) scale(${H.f(tl * 100) / 100}) translate(${-kh[0]} ${-kh[1]})">${x.b}</g>`;
    if (o.kieu === "tron") return H.svg(900, 900, `<circle cx="450" cy="450" r="446" fill="${P.nhan}"/><circle cx="450" cy="450" r="430" fill="${P.chinh}"/><circle cx="450" cy="450" r="414" fill="${P.nhan}"/><g clip-path="url(#${cl})"><g transform="translate(0 0) scale(1.05)">${trong}</g></g>`, x.d + `<clipPath id="${cl}"><circle cx="450" cy="450" r="402"/></clipPath>`);
    const vo = (m) => `M${m} ${h - m}V430A${w / 2 - m} ${w / 2 - m} 0 0 1 ${w - m} 430V${h - m}Z`;
    return H.svg(w, h, `<path d="${vo(0)}" fill="${P.nhan}"/><path d="${vo(9)}" fill="${P.chinh}"/><path d="${vo(20)}" fill="${P.nhan}"/><g clip-path="url(#${cl})">${trong}</g>`, x.d + `<clipPath id="${cl}"><path d="${vo(26)}"/></clipPath>`);
  }
  // Trang vở ô li cho phần GHI BÀI.
  function vo(H, nd, w, h) {
    const { P } = nd, W = 2000, HH = Math.round((2000 * h) / w), f = H.f, v = mix(P.giay, mix(P.nhan, P.chinh, 0.4), 0.45);
    let b = `<rect x="3" y="3" width="${W - 6}" height="${HH - 6}" rx="16" fill="#FFFEFA" stroke="${v}" stroke-width="4"/>`;
    for (let y = 40; y < HH - 10; y += 16.5) b += `<path d="M6 ${f(y)}H${W - 6}" stroke="#BFD0EA" stroke-width="1" opacity=".5"/>`;
    for (let y = 40; y < HH - 10; y += 66) b += `<path d="M6 ${y}H${W - 6}" stroke="#93AEDB" stroke-width="2.200" opacity=".75"/>`;
    for (let x = 12; x < W - 8; x += 66) b += `<path d="M${x} 6V${HH - 6}" stroke="#BFD0EA" stroke-width="1.200" opacity=".55"/>`;
    return H.svg(W, HH, b + `<path d="M138 6V${HH - 6}" stroke="#E2606A" stroke-width="3.500"/>` + H.N(9, (i) => `<circle cx="62" cy="${f(60 + (i * (HH - 120)) / 8)}" r="15" fill="${mix(P.giay, P.nhan, 0.18)}" stroke="${v}" stroke-width="3"/>`));
  }
  function ve(nd, phan, w, h, o = {}) {
    const H = HTX();
    if (!H) return "";
    if (typeof nd === "string") nd = tao(nd, o.mau, o.hat);
    const B0 = H.bo[nd.bo];
    if (!B0) return "";
    const P = nd.P;
    const cat = (s) => s.replace(/^<svg ([^>]*?)width="[^"]*" height="[^"]*"/, `<svg $1width="${Math.round(w || 1600)}" height="${Math.round(h || 900)}"`);
    if (phan === "vien") return cat(vien(H, nd, B0, o));
    if (phan === "sang") return cat(giay(H, nd, B0)).replace("<svg ", '<svg preserveAspectRatio="xMidYMid slice" ');
    if (phan === "toi") return cat(nenToi(H, nd)).replace("<svg ", '<svg preserveAspectRatio="xMidYMid slice" ');
    if (phan === "bia" || phan === "bia-nen") { const x = bia(H, nd, B0, { nen: phan === "bia-nen", tran: o.tran }); return cat(H.svg(1600, 900, x.b, x.d)).replace("<svg ", '<svg preserveAspectRatio="xMidYMid slice" '); }
    if (phan === "canh") return cat(canh(H, nd, B0, o));
    if (phan === "bang") {
      // Dải toàn cảnh nằm ngang cho trang có ít chữ: phần chân cảnh, phía trên phủ nhẹ để tiêu đề luôn rõ.
      const x = bia(H, nd, B0, { tran: 1 }), g = H.id("b"), hh = (1600 * (h || 552)) / (w || 1600), y0 = Math.max(0, 872 - hh), n = nd.sang ? P.giay : P.toi;
      return cat(H.svg(1600, hh, `<g transform="translate(0 ${H.f(-y0)})">${x.b}</g><rect width="1600" height="${H.f(hh * 0.5)}" fill="url(#${g})"/>`, x.d + H.lin(g, [[0, n, nd.sang ? 0.9 : 0.78], [0.5, n, nd.sang ? 0.55 : 0.42], [1, n, 0]])));
    }
    if (phan === "vo") return cat(vo(H, nd, w || 12.133, h || 5.45));
    const ten = phan === "tiendo" ? B0.td : phan === "tiendo-tat" ? (H.VAT[B0.td + "-tat"] ? B0.td + "-tat" : B0.td) : String(phan).replace(/^vat:/, "");
    const v = H.vat(ten, P);
    if (!v) return "";
    const p = 10;
    return cat(H.svg(v.w, v.h, H.at(v.w / 2 + p, v.h + p, 1, v.b), "", { vb: `0 0 ${v.w + 2 * p} ${v.h + 2 * p}` }));
  }
  const url = (nd, phan, w, h, o) => { const s = ve(nd, phan, w, h, o); return s ? "data:image/svg+xml;charset=utf-8," + encodeURIComponent(s) : ""; };
  // SVG → ảnh nét (canvas). Nền kín: JPEG; vật rời, viền, khung: PNG trong suốt.
  const nho = {};
  async function raster(svg, w, h, jpg, q = 0.88) {
    const im = new Image();
    im.src = URL.createObjectURL(new Blob([svg], { type: "image/svg+xml" }));
    try { await (im.decode ? im.decode() : new Promise((ok, loi) => ((im.onload = ok), (im.onerror = loi)))); } catch (e) { await new Promise((r) => (im.complete ? r() : ((im.onload = r), (im.onerror = r)))); }
    const c = document.createElement("canvas");
    c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h));
    const g = c.getContext("2d");
    if (jpg) { g.fillStyle = "#FFFFFF"; g.fillRect(0, 0, c.width, c.height); }
    g.drawImage(im, 0, 0, c.width, c.height);
    URL.revokeObjectURL(im.src);
    return jpg ? c.toDataURL("image/jpeg", q) : c.toDataURL("image/png");
  }
  async function anh(nd, phan, w, h, o = {}) {
    if (typeof nd === "string") nd = tao(nd, o.mau, o.hat);
    const k = [nd.bo, nd.mau, nd.hat, phan, w, h, JSON.stringify(o)].join("|");
    if (nho[k]) return nho[k];
    await tai(nd);
    const s = ve(nd, phan, w, h, o);
    if (!s) return "";
    return (nho[k] = await raster(s, w, h, /^(sang|toi|bia|bia-nen|bang)$/.test(phan)));
  }
  const vat = (nd) => { const B0 = L360.HT && L360.HT.bo[nd.bo]; return B0 ? B0.vat.slice() : []; };
  const cao = (nd, ten) => { const H = L360.HT, B0 = H && H.bo[nd.bo]; const t = ten === "tiendo" ? B0 && B0.td : ten; const v = H && H.VAT[t]; return v ? { w: v[0] + 20, h: v[1] + 20 } : null; };
  // Biến màu cho trang web: --nd-toi, --nd-chinh, --nd-nhan…
  function css(nd) {
    const T = nd.T;
    return { "--nd-toi": T.DARK, "--nd-toi2": T.DARK2, "--nd-chinh": T.MAIN, "--nd-nhan": T.GOLD, "--nd-nhan-toi": T.GOLDD, "--nd-nhan-sang": T.GOLDI, "--nd-phu": T.CAM, "--nd-them": T.THEM, "--nd-giay": T.PAPER, "--nd-the": T.CARD, "--nd-vien": T.LINE, "--nd-mem": T.SOFT, "--nd-vang": T.VANGN, "--nd-chu": T.INK, "--nd-mo": T.MUTED, "--nd-kem": T.KEMD, "--nd-dung": T.OK };
  }
  function gan(el, nd) { const e = el || document.documentElement; Object.entries(css(nd)).forEach(([k, v]) => e.style.setProperty(k, v)); return nd; }

  L360.NhanDien = { BO: BO.map((b) => ({ id: b.id, ten: b.ten, mon: b.mon, tienDo: b.tienDo, mau: b.mau.map((m) => m[0]) })), chon, goiY, dat, tao, cham, tai, taiHet: () => tai(null), daTai, ve, url, anh, raster, vat, cao, css, gan, mix, tuongPhan, chuan, bam, vienTiLe: 71 / 1600, danhMuc: (mon) => BO.filter((b) => !mon || b.mon.includes(mon)).map((b) => `${b.id} (${b.ten})`).join("; ") };
})();
