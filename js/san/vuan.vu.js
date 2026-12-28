/* 360° Arena – Sân chơi: hồ sơ sáu vụ án của trò "Vụ án 0 giờ". Suy luận bằng lí lẽ thường ngày, không cần kiến thức môn học.
   Mỗi vụ có 9 đối tượng, 4 đặc điểm, mỗi đặc điểm 3 giá trị, xếp theo bảng trực giao: biết chắc hai đặc điểm bất kì là ra đúng một đối tượng.
   mm[đặc điểm][giá trị]: manh mối loại trừ giá trị ấy, đúng với cả hai giá trị còn lại. Đáp án mỗi trận do mã phòng quyết định nên chơi lại không bị lộ. */
(function () {
  const San = window.L360.San;
  const O = [[0, 0, 0, 0], [0, 1, 1, 1], [0, 2, 2, 2], [1, 0, 1, 2], [1, 1, 2, 0], [1, 2, 0, 1], [2, 0, 2, 1], [2, 1, 0, 2], [2, 2, 1, 0]];
  San.VU = [
    {
      id: "baotang", ten: "Hiện vật bị tráo", noi: "Bảo tàng tỉnh", hoi: "Hiện vật nào đã bị tráo?", loai: "hiện vật",
      ke: "0 giờ, chuông báo động ở bảo tàng kêu một tiếng rồi im. Một trong chín hiện vật đã bị thay bằng bản giống hệt.",
      ds: ["Cóc đồng", "Bình men lam", "Cột gỗ chạm", "Trống đồng", "Chum lớn", "Mộc bản", "Chuông đồng", "Nghê đất nung", "Đàn nguyệt"],
      dd: [["Tầng một", "Tầng hai", "Tầng ba"], ["Bằng đồng", "Bằng gốm", "Bằng gỗ"], ["Vừa một bàn tay", "Vừa vòng tay ôm", "Cao ngang người"], ["Tủ khoá chìa", "Tủ khoá số", "Không khoá"]],
      mm: [
        ["Bác bảo vệ ngồi ở sảnh tầng một cả đêm, phòng nào ở đó cũng trong tầm mắt bác.", "Đèn cảm ứng ở hành lang tầng hai cả đêm không sáng lần nào.", "Cửa sắt lên tầng ba rỉ cứng, sáng nay ba người mới đẩy ra được."],
        ["Máy dò kim loại ở cửa sau vẫn bật và không kêu tiếng nào.", "Người lạ đánh rơi đồ hai lần trên sàn đá mà không có mảnh vỡ nào.", "Vật ấy rơi xuống hồ sen và chìm nghỉm ngay."],
        ["Camera ghi được bóng người phải dùng cả hai tay mới nhấc nổi một bọc vải.", "Kho mất hai loại hộp: hộp bằng bàn tay và thùng dài hai mét. Hộp cỡ vừa còn đủ.", "Lỗ chui ở hàng rào chỉ rộng bằng cái gối."],
        ["Chùm chìa khoá treo ở phòng bảo vệ, sáp niêm phong còn nguyên.", "Nhật kí khoá số không ghi lần mở nào sau 18 giờ.", "Một chiếc dùi mở khoá bị bỏ lại ngay cạnh tủ."]
      ],
      ket: "Cô phục chế mang hiện vật thật về xưởng vá một vết nứt, đặt tạm bản sao vào chỗ và quên dán giấy báo."
    },
    {
      id: "taudem", ten: "Chiếc vali vô chủ", noi: "Chuyến tàu đêm Bắc – Nam", hoi: "Vali là của hành khách nào?", loai: "hành khách",
      ke: "0 giờ, một chiếc vali nằm chơ vơ ở toa ăn, bên trong có tiếng tích tắc. Chín hành khách còn thức, ai cũng bảo không phải của mình.",
      ds: ["Mận", "Khoai", "Gừng", "Sen", "Bưởi", "Mít", "Cau", "Na", "Trầu"],
      dd: [["Toa một", "Toa hai", "Toa ba"], ["Đội nón lá", "Đội mũ len", "Đầu trần"], ["Đeo ba lô", "Mang đàn ghi-ta", "Mang ván trượt"], ["Lên từ Hà Nội", "Lên từ Vinh", "Lên từ Huế"]],
      mm: [
        ["Người soát vé ngồi ở toa một cả đêm, không ai trong toa rời chỗ.", "Cửa toa hai kẹt cứng từ lúc tàu chạy, khách ở đó không sang được toa nào.", "Khách toa ba thức chơi cờ với nhau cả đêm, không ai bỏ ván."],
        ["Cửa vào toa ăn rất hẹp, đội nón lá thì không lọt qua được.", "Người ấy kêu lạnh tai và hỏi mua một chiếc mũ len.", "Bóng người ấy in trên kính: trên đầu có đội một thứ gì đó."],
        ["Người ấy tựa sát lưng vào ghế mà ngủ, sau lưng không đeo túi gì.", "Suốt chuyến tàu, người ngồi cạnh không nghe một tiếng đàn nào.", "Tàu lắc mạnh, ván trượt nào cũng lăn tới góc toa. Người ấy không phải đi nhặt gì."],
        ["Vé của người ấy in tên một ga dọc đường, không phải ga đầu Hà Nội.", "Ở ga Vinh mưa như trút, ai lên tàu cũng ướt sũng. Áo người ấy khô nguyên.", "Khi tàu vào ga Huế, người ấy đã ngủ say trên ghế từ lâu."]
      ],
      ket: "Trong vali là bộ sưu tập đồng hồ quả lắc mang tặng ông. Người ấy ngại không dám nhận vì sợ làm cả tàu mất ngủ."
    },
    {
      id: "daodem", ten: "Ánh đèn trên đảo vắng", noi: "Vùng đảo Chín Hòn", hoi: "Đèn chớp ở hòn đảo nào?", loai: "hòn đảo",
      ke: "0 giờ, tàu tuần tra thấy một ánh đèn chớp ba lần trên đảo rồi tắt hẳn. Quanh đây có chín hòn đảo không người ở.",
      ds: ["Hòn Én", "Hòn Sò", "Hòn Ngao", "Hòn Nhạn", "Hòn Ốc", "Hòn Mực", "Hòn Cua", "Hòn Tôm", "Hòn Hải Âu"],
      dd: [["Phía bắc", "Ở giữa", "Phía nam"], ["Bờ cát", "Bờ vách đá", "Bờ rừng ngập mặn"], ["Có cây dừa", "Có cây bàng", "Không có cây cao"], ["Một ngọn núi", "Hai ngọn núi", "Ba ngọn núi"]],
      mm: [
        ["Sương mù phủ kín các đảo phía bắc từ chập tối, đứng gần cũng không thấy gì.", "Một tàu cá neo giữa cụm đảo ở giữa cả đêm và không thấy ánh sáng nào.", "Người gác thấy đèn qua ô cửa hướng bắc. Từ ô ấy không nhìn được các đảo phía nam."],
        ["Sáng ra, mọi bãi cát đều phẳng lì, không một dấu chân.", "Chiếc xuồng tìm được không một vết xước. Cập vách đá trong đêm thì khó mà như vậy.", "Đàn cò ngủ trong rừng ngập mặn cả đêm không hề bay lên."],
        ["Gió rất mạnh nhưng máy ghi âm trên đảo không có tiếng tàu lá dừa nào.", "Mùa này lá bàng rụng đỏ gốc. Xuồng bỏ lại không dính chiếc lá đỏ nào.", "Đèn được kéo lên cao bằng dây, vết dây còn hằn trên một thân cây."],
        ["Bóng đảo in trên nền trời có hơn một ngọn núi.", "Người gác vẽ lại bóng đảo, số ngọn núi là số lẻ.", "Giơ hai ngón tay lên trước mắt là che hết các ngọn núi trên đảo."]
      ],
      ket: "Nhóm nghiên cứu rùa biển bật đèn đếm trứng. Đèn hết pin sau ba lần chớp."
    },
    {
      id: "chincua", ten: "Chín cánh cửa", noi: "Toà nhà bỏ hoang", hoi: "Cửa nào là lối ra?", loai: "cánh cửa",
      ke: "0 giờ, câu lạc bộ trinh thám bị kẹt trong toà nhà cũ. Trước mặt là chín cánh cửa, chỉ một cánh mở ra đường.",
      ds: ["Cửa số 1", "Cửa số 2", "Cửa số 3", "Cửa số 4", "Cửa số 5", "Cửa số 6", "Cửa số 7", "Cửa số 8", "Cửa số 9"],
      dd: [["Sơn đỏ", "Sơn xanh", "Sơn vàng"], ["Núm tròn", "Vòng đồng", "Thanh ngang"], ["Ô kính tròn", "Ô kính vuông", "Không ô kính"], ["Không bậc thềm", "Một bậc thềm", "Hai bậc thềm"]],
      mm: [
        ["Sổ sửa nhà ghi: phía sau mọi cánh cửa sơn đỏ đều đã xây tường.", "Lối ra có gió lùa. Đặt nến trước các cửa xanh, ngọn nến đứng yên.", "Thợ sơn nhắn lại: hết sơn vàng trước khi làm tới cửa ra đường."],
        ["Bác gác nhà hay mở lối ra bằng khuỷu tay vì hai tay ôm đồ. Núm tròn thì không mở kiểu ấy được.", "Gió lùa qua lối ra suốt đêm mà không ai nghe tiếng vòng đồng gõ vào gỗ.", "Ra tới cửa phải nắm lấy tay cửa mà kéo, tì tay đẩy thì không được."],
        ["Cả ba ô kính tròn trong nhà đều nhìn vào nhà kho.", "Kính vuông ở đây đều là kính vẽ giả, phía sau là gạch.", "Đứng trong nhà, bác gác vẫn biết trời mưa hay tạnh trước khi mở lối ra."],
        ["Ai vội chạy ra đường cũng vấp chân ngay trước cửa.", "Số bậc thềm ở lối ra là số chẵn, tính cả khi không có bậc nào.", "Đẩy xe ra đường chỉ cần kê ván cho nhiều nhất một bậc."]
      ],
      ket: "Cửa mở ra đúng quán phở đêm của bác gác nhà. Bác đã nấu sẵn cho cả câu lạc bộ."
    },
    {
      id: "tinhieu", ten: "Tin nhắn từ đài quan sát", noi: "Đài thiên văn trên núi", hoi: "Rô-bốt nào đã gửi tin?", loai: "rô-bốt",
      ke: "0 giờ, đài thiên văn phát đi một dòng chữ: “Có ai ở đó không?”. Trong đài chỉ có chín rô-bốt trực đêm.",
      ds: ["R-1", "R-2", "R-3", "R-4", "R-5", "R-6", "R-7", "R-8", "R-9"],
      dd: [["Mắt đèn đỏ", "Mắt đèn xanh", "Mắt đèn vàng"], ["Không ăng-ten", "Một ăng-ten", "Hai ăng-ten"], ["Đi bằng bánh xe", "Đi bằng chân", "Biết bay"], ["Phù hiệu tam giác", "Phù hiệu tròn", "Phù hiệu vuông"]],
      mm: [
        ["Lúc gửi tin, cửa kính phòng phát sóng không hắt ra một tia đỏ nào.", "Cây mắt mèo trong phòng chỉ xoè lá khi gặp đèn xanh. Sáng nay lá vẫn khép.", "Đàn thiêu thân mê đèn vàng đêm ấy vẫn đậu yên ngoài hiên."],
        ["Tin phát thẳng lên trời, không qua dây cáp. Không có ăng-ten thì chịu.", "Rô-bốt một ăng-ten đi qua cửa thấp luôn để lại một vệt xước. Khung cửa không có vệt nào.", "Khe cửa hẹp, rô-bốt hai ăng-ten nào chui vào cũng mắc kẹt."],
        ["Sàn vừa lau còn ướt mà không có vệt bánh xe nào.", "Máy đếm bước chân ở hành lang chỉ số không cả đêm.", "Chuông gió treo giữa phòng không rung, chẳng có luồng gió nào từ cánh quạt."],
        ["Phù hiệu in trên lớp bụi không phải hình ba góc.", "Phù hiệu in trên lớp bụi có góc cạnh rõ ràng.", "Phù hiệu in trên lớp bụi đặt vào khuôn vuông thì lệch, xoay kiểu nào cũng không khớp."]
      ],
      ket: "Rô-bốt trực đêm một mình buồn quá nên gửi tin làm quen. Sáng hôm sau, có một đài ở Chile trả lời."
    },
    {
      id: "danhhoi", ten: "Mặt nạ đêm hội", noi: "Sân đình đêm rằm", hoi: "Ai đã giấu đèn kéo quân?", loai: "mặt nạ",
      ke: "0 giờ, đèn kéo quân của làng biến mất ngay trước lúc rước đèn. Chín người đeo mặt nạ vừa đi ngang qua đình.",
      ds: ["Mặt nạ 1", "Mặt nạ 2", "Mặt nạ 3", "Mặt nạ 4", "Mặt nạ 5", "Mặt nạ 6", "Mặt nạ 7", "Mặt nạ 8", "Mặt nạ 9"],
      dd: [["Nền đỏ", "Nền trắng", "Nền xanh"], ["Có sừng", "Có mào lông", "Đầu trơn"], ["Miệng cười", "Miệng mím", "Lè lưỡi"], ["Trán vẽ mặt trời", "Trán vẽ xoáy nước", "Trán vẽ chiếc lá"]],
      mm: [
        ["Bé Na rất sợ mặt nạ đỏ, vậy mà lúc người ấy đi qua bé vẫn vẫy tay.", "Dưới trăng, mặt nạ trắng sáng rực. Quanh đình không ai thấy bóng trắng nào.", "Sơn xanh còn ướt, chạm đâu dính đó. Chỗ treo đèn không dính vết xanh nào."],
        ["Người ấy chui qua cửa bếp rất thấp mà khung cửa không có vết cào.", "Mào lông rụng lông suốt đêm hội. Quanh chỗ treo đèn không có chiếc lông nào.", "Bóng người ấy in trên vách đình có thứ nhô lên khỏi đỉnh đầu."],
        ["Cậu bé bán bỏng nhớ rõ: chiếc mặt nạ ấy không cười.", "Người ấy vừa đi vừa thổi kẹo qua lỗ miệng mặt nạ.", "Nhìn nghiêng, mặt nạ ấy phẳng, không có gì thè ra phía trước."],
        ["Ba người đeo mặt nạ mặt trời múa giữa sân tới lúc trăng lặn.", "Con mèo đình hễ thấy hình xoáy là vờn theo. Nó nằm im khi người ấy đi ngang.", "Ba người đeo mặt nạ chiếc lá ngồi xem cờ từ đầu tới cuối."]
      ],
      ket: "Người ấy mang đèn đi dán lại chỗ rách. Đèn sáng trở lại đúng lúc đám rước bắt đầu."
    }
  ];
  San.VU.forEach((v) => { v.o = O; v.so = 8; });
  // Đáp án và tám manh mối của một trận: mỗi đặc điểm hai manh mối loại trừ hai giá trị sai
  San.vuMoi = (ma, id) => {
    const u = window.L360.u, V = San.VU.find((x) => x.id === id) || San.VU[u.hash("vu" + ma) % San.VU.length], dap = u.hash("dap" + ma) % 9, a = V.o[dap], mm = [];
    [0, 1, 2, 3].forEach((d) => [0, 1, 2].forEach((g) => g !== a[d] && mm.push({ d, g, tx: V.mm[d][g], loai: V.o.map((x, i) => (x[d] === g ? i : -1)).filter((i) => i >= 0) })));
    return { V, dap, mm: u.shuffle(mm, "mm" + ma) }; // thứ tự này cũng là thứ tự phá án trên màn chiếu
  };
  // Thứ tự nhận manh mối khác nhau giữa các tổ, nên tổ này không chép được của tổ kia
  San.vuTo = (ma, to, n = 8) => window.L360.u.shuffle(Array.from({ length: n }, (_, i) => i), `to${ma}${to}`);
  San.get("vuan").caiDat.find((x) => x.k === "vu").chon = [["", "Máy chọn"]].concat(San.VU.map((v) => [v.id, v.ten]));
})();
