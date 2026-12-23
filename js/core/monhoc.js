/* Đặc thù từng môn trong lời nhắc soạn bài: bản chất môn, tiến trình theo dạng bài, khối trình chiếu, dạng câu hỏi,
   học liệu, cách ghi vở và lỗi phải tránh (theo Chương trình GDPT 2018 của từng môn). */
(function () {
  const L360 = window.L360;
  // Cấu trúc đề thi tốt nghiệp THPT từ 2025 (QĐ 764/QĐ-BGDĐT) – để câu hỏi luyện tập quen dạng.
  const THI = {
    "3p": "Lớp 10–12: phối hợp đủ 3 dạng như đề thi tốt nghiệp THPT: nhiều lựa chọn (mcq), Đúng/Sai 4 ý theo ngữ cảnh (tf), trả lời ngắn (short).",
    "2p": "Lớp 10–12: phối hợp 2 dạng như đề thi tốt nghiệp THPT: nhiều lựa chọn (mcq) và Đúng/Sai 4 ý theo tư liệu, tình huống (tf)."
  };
  const M = {
    "ngu-van": {
      cot: "Dạy ĐỌC – VIẾT – NÓI VÀ NGHE – TIẾNG VIỆT qua ngữ liệu; đọc hiểu theo ĐẶC TRƯNG THỂ LOẠI, không giảng thay cảm nhận của học sinh, không dạy theo văn mẫu.",
      tt: [
        ["Đọc hiểu", "Trước khi đọc (huy động trải nghiệm, tri thức ngữ văn về thể loại) → Đọc văn bản (chiến lược đọc: dự đoán, theo dõi, suy luận) → Khám phá văn bản: hình thức nghệ thuật → nội dung → thông điệp, luôn có DẪN CHỨNG từ văn bản → Tổng kết đặc trưng thể loại → Viết kết nối với đọc (đoạn văn 5–7 câu hoặc theo yêu cầu SGK)"],
        ["Thực hành tiếng Việt", "Nhận diện hiện tượng trong ngữ liệu đã đọc → khái quát quy tắc → luyện tập tăng dần → vận dụng khi viết"],
        ["Viết", "Phân tích bài viết tham khảo → rút yêu cầu kiểu bài → tìm ý, lập dàn ý → viết → chỉnh sửa bằng bảng kiểm"],
        ["Nói và nghe", "Chuẩn bị nội dung → trình bày → trao đổi, đánh giá theo bảng kiểm (người nói, người nghe)"]
      ],
      khoi: "passage (trích ngữ liệu NGẮN, đúng SGK, ghi tác giả – tác phẩm), compare (nghệ thuật ↔ tác dụng; chi tiết ↔ ý nghĩa), mindmap (cấu tứ, nhân vật), quote (câu văn, câu thơ đắt giá), timeline (cốt truyện), question mở nhiều đáp án",
      hoi: "Câu hỏi đọc hiểu theo 3 mức: nhận biết – thông hiểu – vận dụng; ưu tiên câu hỏi mở, stance (bày tỏ quan điểm về nhân vật, thông điệp), fill cho tri thức ngữ văn, sort cho biện pháp tu từ. Trắc nghiệm chỉ kiểm tra kiến thức thể loại và chi tiết văn bản. Kiểm tra định kì của trường không dùng lại ngữ liệu SGK.",
      hl: "Chân dung nhà văn, bìa sách, tranh minh hoạ, bản đọc/diễn ngâm; phiếu đọc hiểu, bảng kiểm viết – nói.",
      ghi: "Ghi đặc sắc nghệ thuật và nội dung theo cặp “chi tiết → ý nghĩa”; không chép đoạn bình dài.",
      tranh: "Không chép dài văn bản SGK lên slide; không bịa câu thơ, câu văn, năm sáng tác; trích dẫn chưa chắc từng chữ thì ghi [GV kiểm tra]."
    },
    "lich-su": {
      cot: "Học sinh LÀM VIỆC VỚI SỬ LIỆU như nhà sử học: khai thác tư liệu, hình ảnh, lược đồ → rút ra nhận thức; đặt sự kiện trong không gian – thời gian – bối cảnh; phân tích nguyên nhân – diễn biến – kết quả – ý nghĩa, đồng đại và lịch đại.",
      tt: [
        ["Bài về sự kiện, cuộc kháng chiến, cách mạng", "bối cảnh → nguyên nhân → diễn biến trên lược đồ, trục thời gian → kết quả, ý nghĩa → bài học, liên hệ hôm nay"],
        ["Bài về nền văn minh, đời sống văn hoá", "cơ sở hình thành (điều kiện tự nhiên, kinh tế, xã hội) → thành tựu tiêu biểu qua hiện vật → giá trị, di sản hôm nay"],
        ["Bài chuyên đề, nhận thức lịch sử", "khái niệm qua tình huống thật → phân tích ví dụ → vận dụng vào di tích, bảo tàng, địa phương"]
      ],
      khoi: "timeline (mốc đúng SGK), map (lược đồ có ghim), quote (tư liệu có nguồn, ≤ 60 chữ), gallery (hiện vật, di tích, tư liệu ảnh gốc), flow (nguyên nhân → kết quả), compare (so sánh giai đoạn, tổ chức, chiến lược), stats (số liệu có trong SGK)",
      hoi: "Câu Đúng/Sai dựa trên đoạn tư liệu; order cho trình tự sự kiện (KHÔNG lộ năm); match hiện vật ↔ nền văn minh, nhân vật ↔ sự kiện; ô chữ thuật ngữ. " + THI["2p"],
      hl: "Lược đồ, hiện vật bảo tàng, tư liệu gốc, phim tư liệu, di tích 360°, di sản địa phương.",
      ghi: "Ghi theo khung: thời gian – sự kiện – ý nghĩa; mốc năm viết đậm.",
      tranh: "Không bịa năm, số liệu, lời nói nhân vật; không dùng chân dung nhân vật để minh hoạ chung chung (dùng di tích, hiện vật, tư liệu); địa danh cũ ghi kèm tên hiện nay theo đơn vị hành chính từ 01/7/2025; nội dung về Đảng, Bác Hồ, chủ quyền biển đảo bám đúng SGK và văn kiện chính thức."
    },
    "dia-li": {
      cot: "Tư duy KHÔNG GIAN: mọi nội dung gắn với bản đồ, biểu đồ, bảng số liệu; giải thích phân bố và mối quan hệ tự nhiên – dân cư – kinh tế; học sinh đọc, vẽ, nhận xét, giải thích.",
      tt: [
        ["Bài tự nhiên", "quan sát hình ảnh, bản đồ → mô tả đặc điểm, phân bố → giải thích nguyên nhân, quá trình → tác động đến con người"],
        ["Bài kinh tế – xã hội, vùng", "xác định vị trí trên bản đồ → thế mạnh, hạn chế → tình hình phát triển qua số liệu → phân bố và giải thích → định hướng"],
        ["Bài thực hành", "xử lí số liệu → chọn dạng biểu đồ → vẽ → nhận xét (tăng/giảm, cao/thấp, tỉ trọng) → giải thích"]
      ],
      khoi: "map (có ghim địa danh), chart (biểu đồ cột, đường, tròn từ số liệu SGK – ghi đơn vị, nguồn), compare (thế mạnh ↔ hạn chế; vùng A ↔ vùng B), flow/cycle (vòng tuần hoàn nước, hoàn lưu khí quyển), gallery (cảnh quan), stats",
      hoi: "Đọc bản đồ, đọc biểu đồ, tính toán địa lí (mật độ, tỉ trọng, tốc độ tăng trưởng, cự li) bằng dạng short có đơn vị; tf theo bảng số liệu. " + THI["3p"],
      hl: "Atlat Địa lí Việt Nam, bản đồ số, ảnh vệ tinh, số liệu Cục Thống kê (ghi năm).",
      ghi: "Ghi theo cặp đặc điểm – nguyên nhân; kèm một con số tiêu biểu nếu SGK có.",
      tranh: "Số liệu luôn ghi năm và nguồn, không có trong SGK thì ghi [GV kiểm tra]; bản đồ Việt Nam phải có đủ quần đảo Hoàng Sa, Trường Sa; tên tỉnh theo đơn vị hành chính từ 01/7/2025."
    },
    gdcd: {
      cot: "Hình thành HÀNH VI qua tình huống đời thực gần lứa tuổi THCS: nhận biết – phân tích, đánh giá – thực hiện; học sinh tự rút ra chuẩn mực, không nghe thuyết giảng.",
      tt: [["Bài đạo đức, kĩ năng sống, pháp luật, kinh tế", "câu chuyện/tình huống khởi động → khám phá: khái niệm, biểu hiện, ý nghĩa qua thông tin và tranh SGK → luyện tập: nhận xét hành vi, xử lí tình huống, sắm vai → vận dụng: kế hoạch rèn luyện, dự án nhỏ"]],
      khoi: "quote/passage (tình huống ngắn, tên nhân vật giả định), compare (nên làm ↔ không nên làm), flow (các bước ứng xử), cards, pyramid, keyterms",
      hoi: "stance (đồng ý / không đồng ý và lí do), tình huống nhiều lựa chọn, sort hành vi đúng – sai, wheel thử thách.",
      hl: "Bản tin, câu chuyện người tốt việc tốt, điều luật trích dẫn chính xác tên văn bản, bảng tự đánh giá.",
      ghi: "Ghi khái niệm 1 câu, 3–4 biểu hiện, ý nghĩa, việc cần làm.",
      tranh: "Không nêu tên người thật trong tình huống tiêu cực; trích luật đúng tên văn bản, điều khoản – không chắc ghi [GV kiểm tra]."
    },
    gdktpl: {
      cot: "Gắn KINH TẾ và PHÁP LUẬT với quyết định thật của công dân: phân tích thông tin, trường hợp (case) → rút khái niệm → vận dụng (lập kế hoạch tài chính, ý tưởng kinh doanh, xử lí tình huống pháp lí).",
      tt: [
        ["Bài kinh tế", "thông tin, số liệu, trường hợp thật → khái niệm, vai trò, chủ thể → phân tích lợi ích, rủi ro → thực hành (kế hoạch, mô phỏng thị trường)"],
        ["Bài pháp luật", "tình huống có tranh chấp → quy định của Hiến pháp, luật (ghi đúng điều) → quyền – nghĩa vụ – hậu quả vi phạm → xử lí tình huống"]
      ],
      khoi: "chart (số liệu kinh tế có nguồn), flow (cung – cầu → giá; quy trình thủ tục), compare (quyền ↔ nghĩa vụ; hình thức A ↔ B), quote (trích điều luật), venn, keyterms",
      hoi: "Đúng/Sai theo đoạn thông tin/tình huống là dạng chủ lực; stance về quyết định kinh tế. " + THI["2p"],
      hl: "Hiến pháp 2013 (sửa đổi, bổ sung 2025), văn bản luật hiện hành, bản tin kinh tế, biểu mẫu kế hoạch tài chính.",
      ghi: "Khái niệm – đặc điểm – vai trò – trách nhiệm công dân.",
      tranh: "Luật có thể đã sửa đổi: ghi rõ tên, năm văn bản và [GV kiểm tra] nếu không chắc còn hiệu lực; không tư vấn đầu tư cụ thể."
    },
    toan: {
      cot: "Kiến thức hình thành từ BÀI TOÁN: trải nghiệm → khái quát → phát biểu chính xác → ví dụ mẫu → luyện tập theo mức độ → vận dụng thực tiễn. Suy luận chặt chẽ, trình bày lời giải từng bước; kí hiệu đúng SGK.",
      tt: [
        ["Hình thành khái niệm, định lí, công thức", "HĐ khám phá (tình huống, đo đạc, dự đoán) → học sinh nêu quy luật → chốt định nghĩa/định lí/công thức (formula) → ví dụ mẫu có lời giải từng bước (steps) → luyện tập tương tự trên bảng → vận dụng"],
        ["Luyện tập, ôn tập chương", "sơ đồ hệ thống kiến thức → phân dạng bài (mỗi dạng 1 ví dụ mẫu + phương pháp) → luyện phân hoá: cơ bản – khá – giỏi → sửa lỗi sai thường gặp"],
        ["Thống kê, xác suất", "thu thập/đọc dữ liệu → biểu diễn (chart, bảng tần số) → tính số đặc trưng → kết luận theo ngữ cảnh"]
      ],
      khoi: "formula (công thức, định lí – kèm ý nghĩa kí hiệu), steps (lời giải mẫu 3–6 bước, mỗi bước một ý, có kq), chart (đồ thị số liệu), compare (dạng bài ↔ phương pháp), flow (thuật toán giải), image (hình vẽ: ghi query rõ loại hình)",
      hoi: "short cho kết quả số; mcq có phương án nhiễu là LỖI SAI THẬT của học sinh (nhầm dấu, quên điều kiện); order cho các bước giải; tf cho mệnh đề về một hàm số/hình. " + THI["3p"],
      hl: "GeoGebra (type \"web\", tool geogebra) để kéo điểm, thay tham số; thước, compa, máy tính cầm tay, giấy kẻ ô.",
      ghi: "Ghi định nghĩa/định lí/công thức + 1 ví dụ mẫu; công thức đặt trong $…$.",
      tranh: "Tự KIỂM TRA LẠI PHÉP TÍNH và điều kiện xác định của mọi bài trước khi trả lời; hình vẽ phức tạp mô tả bằng lời kèm [GV vẽ hình]; dấu thập phân dùng dấu phẩy."
    },
    khtn: {
      cot: "Khoa học qua THỰC HÀNH – TÌM TÒI: quan sát hiện tượng → đặt câu hỏi → giả thuyết → thí nghiệm → kết luận; tích hợp Vật lí – Hoá học – Sinh học trong các nguyên lí chung.",
      tt: [
        ["Bài có thí nghiệm", "hiện tượng đời sống → câu hỏi nghiên cứu → dự đoán → thí nghiệm (experiment: dụng cụ, bước, an toàn) → bảng kết quả → kết luận → ứng dụng"],
        ["Bài khái niệm, cấu tạo", "quan sát hình/mẫu vật/mô hình → mô tả, so sánh → khái quát → liên hệ sức khoẻ, môi trường"]
      ],
      khoi: "experiment, image (hình cấu tạo, hiện tượng), cycle/flow (vòng tuần hoàn, chuỗi năng lượng, quá trình), formula (công thức, phương trình chữ/hoá học), chart (kết quả đo), compare",
      hoi: "Dự đoán kết quả thí nghiệm (poll2 – học từ bạn), sort phân loại chất/sinh vật, short có đơn vị, fill cho kết luận.",
      hl: "Bộ thí nghiệm, mô phỏng PhET (type \"web\"), video thí nghiệm ngắn, mẫu vật thật.",
      ghi: "Khái niệm – đặc điểm – ứng dụng; công thức kèm đơn vị; sơ đồ đơn giản.",
      tranh: "Danh pháp hoá học theo tiếng Anh như SGK mới (oxygen, sodium hydroxide…); thí nghiệm phải có lưu ý an toàn; đơn vị theo SI."
    },
    "vat-li": {
      cot: "Mô hình hoá và THỰC NGHIỆM: hiện tượng → đại lượng → quan hệ định lượng → kiểm chứng; công thức luôn đi kèm ý nghĩa, đơn vị, điều kiện áp dụng.",
      tt: [
        ["Xây dựng khái niệm, định luật", "tình huống có vấn đề → đề xuất phương án thí nghiệm → số liệu, đồ thị → rút định luật (formula) → vận dụng giải thích, tính toán"],
        ["Bài tập", "tóm tắt đại lượng, đổi đơn vị → vẽ hình, phân tích lực/mạch → chọn định luật → giải từng bước (steps) → biện luận kết quả"]
      ],
      khoi: "formula (kèm items: kí hiệu – tên – đơn vị), experiment, chart (đồ thị quan hệ), steps (bài giải mẫu), flow, image (sơ đồ thí nghiệm, mạch điện)",
      hoi: "short có đơn vị và số chữ số có nghĩa; tf theo đồ thị/bảng số liệu thí nghiệm; poll2 cho quan niệm sai phổ biến. " + THI["3p"],
      hl: "Mô phỏng PhET, cảm biến, video quay chậm, bộ thí nghiệm lớp 10–12.",
      ghi: "Định luật + công thức + đơn vị + điều kiện áp dụng.",
      tranh: "Kiểm tra lại đơn vị và phép tính; vectơ viết $\\vec{F}$; không nhầm khối lượng – trọng lượng, nhiệt độ – nhiệt lượng."
    },
    "hoa-hoc": {
      cot: "Mối liên hệ CẤU TẠO → TÍNH CHẤT → ỨNG DỤNG; quan sát hiện tượng, viết phương trình hoá học cân bằng, giải thích bản chất (electron, liên kết, cân bằng).",
      tt: [
        ["Bài về chất, nhóm chất", "ứng dụng/hiện tượng thực tế → cấu tạo → dự đoán tính chất → thí nghiệm kiểm chứng → phương trình → điều chế, ứng dụng, an toàn, môi trường"],
        ["Bài lí thuyết (liên kết, tốc độ, cân bằng, năng lượng)", "hiện tượng → mô hình → quy luật → vận dụng dự đoán, tính toán"]
      ],
      khoi: "formula với \\ce{…} (phương trình có điều kiện, trạng thái), experiment (hiện tượng – giải thích – an toàn), compare (tính chất các chất), flow (sơ đồ chuyển hoá, quy trình sản xuất), chart, steps (bài toán hoá)",
      hoi: "match chất ↔ ứng dụng/hiện tượng; order cho quy trình thí nghiệm; short tính theo phương trình; tf theo thí nghiệm. " + THI["3p"],
      hl: "Video thí nghiệm nguy hiểm thay cho làm thật, mô hình phân tử 3D, bảng tuần hoàn tương tác.",
      ghi: "Tính chất – phương trình minh hoạ – hiện tượng – ứng dụng.",
      tranh: "CÂN BẰNG mọi phương trình; danh pháp IUPAC như SGK mới; không hướng dẫn tổng hợp chất độc, chất nổ; ghi rõ quy tắc an toàn."
    },
    "sinh-hoc": {
      cot: "Sự sống là HỆ THỐNG có cấu trúc phù hợp chức năng, luôn trao đổi chất, thích nghi, tiến hoá; học qua quan sát, thực hành, giải thích quá trình.",
      tt: [
        ["Bài cấu trúc, chức năng", "hình ảnh/tiêu bản/mô hình → mô tả cấu tạo → chức năng → mối quan hệ cấu tạo – chức năng → sức khoẻ, sản xuất"],
        ["Bài quá trình, cơ chế", "hiện tượng → diễn biến từng giai đoạn (flow/cycle, video) → kết quả, ý nghĩa → ứng dụng, đạo đức sinh học"],
        ["Bài di truyền, sinh thái", "tình huống → quy luật/sơ đồ lai/lưới thức ăn → bài tập → vận dụng bảo tồn, chọn giống"]
      ],
      khoi: "image (hình cấu tạo có chú thích), flow và cycle (các giai đoạn), compare (nguyên phân ↔ giảm phân…), venn, experiment (tiêu bản, thí nghiệm), chart, mindmap",
      hoi: "sort phân loại sinh vật/bào quan; order giai đoạn; fill thuật ngữ; tf theo thí nghiệm/đồ thị; short cho bài toán di truyền. " + THI["3p"],
      hl: "Kính hiển vi, tiêu bản, video cơ chế, mô hình 3D tế bào – cơ thể.",
      ghi: "Khái niệm – sơ đồ quá trình – ý nghĩa; thuật ngữ khoa học ghi kèm tiếng Anh theo SGK.",
      tranh: "Tên khoa học viết nghiêng đúng quy tắc; không minh hoạ gây sợ; nội dung sinh sản trình bày khoa học, đúng lứa tuổi."
    },
    "tin-hoc": {
      cot: "HỌC BẰNG LÀM trên máy: tư duy máy tính (phân rã, nhận dạng mẫu, trừu tượng hoá, thuật toán), sản phẩm số, đạo đức – pháp luật – an toàn trong môi trường số.",
      tt: [
        ["Bài lập trình", "bài toán → input/output → ý tưởng thuật toán (flow) → mã lệnh (code) → chạy thử với bộ dữ liệu → sửa lỗi → mở rộng"],
        ["Bài phần mềm, dữ liệu", "sản phẩm mẫu → thao tác theo bước (steps) → thực hành trên máy → nhận xét sản phẩm bằng bảng kiểm"],
        ["Bài xã hội số, an toàn", "tình huống → phân tích rủi ro → quy tắc ứng xử → cam kết/sản phẩm tuyên truyền"]
      ],
      khoi: "code (≤ 14 dòng, chạy được, có out), flow (thuật toán), steps (thao tác phần mềm), compare, keyterms, image (giao diện phần mềm)",
      hoi: "Đọc đoạn mã → dự đoán kết quả (short/mcq); order sắp xếp dòng lệnh; tìm lỗi sai; stance về ứng xử số. " + THI["2p"],
      hl: "Trình soạn Python trực tuyến, phần mềm trong SGK, tệp dữ liệu mẫu.",
      ghi: "Cú pháp + ví dụ ngắn + lỗi thường gặp.",
      tranh: "Chạy thử (nhẩm) từng dòng mã để kết quả đúng; thụt lề Python bằng 4 dấu cách; không hướng dẫn hành vi xâm nhập trái phép."
    },
    "cong-nghe": {
      cot: "Tư duy THIẾT KẾ KĨ THUẬT và quy trình: xác định vấn đề → tìm hiểu → đề xuất → chế tạo/thực hiện → thử nghiệm → cải tiến; gắn nghề nghiệp, an toàn lao động.",
      tt: [
        ["Bài quy trình, thiết bị", "sản phẩm/tình huống thật → cấu tạo, nguyên lí → quy trình vận hành → thực hành an toàn"],
        ["Bài thiết kế, dự án", "nhu cầu người dùng → tiêu chí → phác thảo → bản vẽ/mô hình → đánh giá theo tiêu chí → cải tiến"]
      ],
      khoi: "flow/steps (quy trình), image/gallery (thiết bị, bản vẽ), compare (phương án thiết kế), experiment (thực hành), stats, chart",
      hoi: "order quy trình; match bộ phận ↔ chức năng; tình huống an toàn; tính toán đơn giản (short). " + THI["2p"],
      hl: "Bản vẽ kĩ thuật, vật mẫu, video quy trình, phiếu đánh giá sản phẩm.",
      ghi: "Cấu tạo – nguyên lí – quy trình – an toàn.",
      tranh: "Kí hiệu bản vẽ, thông số đúng tiêu chuẩn; luôn có mục an toàn lao động."
    },
    "tieng-anh": {
      cot: "Phát triển GIAO TIẾP qua 4 kĩ năng, tối đa thời gian học sinh dùng tiếng Anh; ngôn ngữ dạy trong ngữ cảnh, không dạy từ rời hay ngữ pháp suông.",
      tt: [
        ["Vocabulary – Pronunciation – Grammar (Getting started, A closer look, Language)", "Warm-up → Presentation trong ngữ cảnh (hội thoại, tranh) → Practice có kiểm soát → Production tự do (nói/viết về bản thân)"],
        ["Listening/Reading", "Pre- (kích hoạt vốn từ, dự đoán) → While- (đọc/nghe lấy ý chính → chi tiết) → Post- (thảo luận, tóm tắt, liên hệ)"],
        ["Speaking/Writing", "mẫu → phân tích mẫu, cụm từ hữu ích → chuẩn bị → thực hiện → phản hồi bằng rubric"]
      ],
      khoi: "vocab (word, ipa, pos, mean, ex), dialogue, passage (bài đọc ngắn đúng trình độ), formula KHÔNG dùng – cấu trúc ngữ pháp ghi bằng compare (Form – Use – Example), image, mindmap từ vựng",
      hoi: "match từ ↔ nghĩa/tranh, fill trong đoạn văn, order câu trong hội thoại, crossword từ vựng, flash ôn từ, mcq như đề thi (40 câu nhiều lựa chọn: điền thông báo, điền đoạn, sắp xếp câu, đọc hiểu).",
      hl: "Tệp nghe của SGK, từ điển phát âm, thẻ từ, video ngắn tiếng Anh.",
      ghi: "Từ mới (từ – phiên âm – nghĩa – ví dụ) và cấu trúc kèm ví dụ của chính học sinh.",
      tranh: "Trang chiếu, câu hỏi, hướng dẫn cho HỌC SINH viết bằng TIẾNG ANH (đúng bậc: THCS A2, THPT B1); phần giáo án (mục tiêu, tổ chức) viết tiếng Việt hoặc song ngữ theo mẫu tổ; phiên âm IPA chính xác."
    },
    gdqp: {
      cot: "Kết hợp HIỂU BIẾT quốc phòng, an ninh với THỰC HÀNH đội ngũ, kĩ thuật; bồi dưỡng lòng yêu nước, trách nhiệm bảo vệ Tổ quốc.",
      tt: [
        ["Bài lí thuyết", "phim/tư liệu ngắn → nội dung theo Luật, chủ trương → trách nhiệm học sinh → tình huống"],
        ["Bài thực hành", "phổ biến ý nghĩa, yêu lĩnh, khẩu lệnh → giảng động tác 3 bước (làm nhanh – làm chậm có phân tích – làm tổng hợp) → luyện tập cá nhân, tổ → hội thao, nhận xét"]
      ],
      khoi: "steps (cử động của động tác, khẩu lệnh), image, compare, quote (trích luật đúng điều), flow, keyterms",
      hoi: "order cử động; tf theo tình huống an ninh mạng, chủ quyền; rung chuông vàng (rcv).",
      hl: "Tranh động tác, video mẫu, sân tập, tài liệu của Bộ Quốc phòng.",
      ghi: "Khái niệm, trách nhiệm; các cử động đánh số.",
      tranh: "Chỉ dùng thông tin công khai trong SGK; tuyệt đối không nêu số liệu, bố trí quân sự ngoài SGK; bản đồ có đủ Hoàng Sa, Trường Sa."
    },
    gdtc: {
      cot: "VẬN ĐỘNG là chính (tối thiểu 2/3 thời gian): học sinh tập đúng kĩ thuật, an toàn, tăng dần lượng vận động, đánh giá theo sự tiến bộ.",
      tt: [["Giờ học vận động", "Mở đầu: nhận lớp, khởi động chung – chuyên môn, trò chơi (7–8 phút) → Hình thành kiến thức: xem mẫu, phân tích kĩ thuật, tập thử → Luyện tập: cá nhân – cặp – nhóm, đồng loạt – luân phiên – phân hoá → Vận dụng: trò chơi, thi đấu, bài tập thể lực → Thả lỏng, nhận xét"]],
      khoi: "steps (kĩ thuật từng giai đoạn, lỗi sai – cách sửa), image/video (kĩ thuật), compare (đúng ↔ sai), flow (luân phiên trạm), stats (định lượng: lần × tổ)",
      hoi: "Rất ít câu hỏi giấy; dùng quan sát – nhận xét động tác bạn, order giai đoạn kĩ thuật, trò chơi vận động.",
      hl: "Sân tập, còi, bóng, cọc mốc, video quay chậm; màn chiếu chỉ dùng 1–4 trang.",
      ghi: "Không ghi vở nhiều: 2–3 yêu lĩnh kĩ thuật, bài tập về nhà có định lượng.",
      tranh: "Ghi rõ định lượng (số lần, số tổ, cự li, thời gian nghỉ) và lưu ý sức khoẻ, phân nhóm thể lực; không ép học sinh có vấn đề sức khoẻ."
    },
    "am-nhac": {
      cot: "THỂ HIỆN và CẢM THỤ âm nhạc: hát, nghe, đọc nhạc, nhạc cụ, lí thuyết gắn với tác phẩm; học sinh được hát, gõ, vận động, sáng tạo.",
      tt: [
        ["Học hát", "nghe mẫu → tìm hiểu tác giả, nội dung → đọc lời theo tiết tấu → khởi động giọng → tập từng câu, ghép bài → gõ đệm, vận động → biểu diễn"],
        ["Đọc nhạc, nhạc cụ", "tiết tấu → cao độ → ghép → hoàn thiện, đệm"],
        ["Thường thức, nghe nhạc", "nghe có định hướng → cảm nhận → kiến thức → liên hệ"]
      ],
      khoi: "steps (tập từng câu, tiết tấu), image (nhạc cụ, bản nhạc trong SGK), video (biểu diễn), compare (nhạc cụ, thể loại), keyterms",
      hoi: "Nghe – đoán (mcq), match nhạc cụ ↔ nhóm, order câu hát, wheel thử thách biểu diễn.",
      hl: "File nhạc beat, đàn phím, nhạc cụ gõ, video của kênh chính thống.",
      ghi: "Tác giả, nhịp, tính chất; kí hiệu âm nhạc mới.",
      tranh: "Không chép lời bài hát còn bản quyền lên slide – ghi “SGK trang …”; thông tin tác giả phải chính xác."
    },
    "mi-thuat": {
      cot: "SÁNG TẠO SẢN PHẨM: quan sát – nhận thức → thực hành sáng tạo → trưng bày, phân tích, đánh giá; gắn di sản, thiết kế, đời sống.",
      tt: [["Chủ đề thực hành", "Khám phá (quan sát tác phẩm, hiện vật) → Kiến tạo kiến thức, kĩ năng (thị phạm các bước) → Luyện tập – sáng tạo (≥ 50% thời gian) → Phân tích – đánh giá (phòng tranh) → Vận dụng"]],
      khoi: "gallery (tác phẩm, hiện vật ghi tên – tác giả – bảo tàng), steps (các bước thể hiện), compare (phong cách, chất liệu), keyterms (yếu tố và nguyên lí tạo hình)",
      hoi: "Nhận xét tác phẩm (câu mở), match tác phẩm ↔ trào lưu, expo – triển lãm và chấm chéo theo tiêu chí.",
      hl: "Ảnh tác phẩm từ bảo tàng, vật liệu tái chế, bảng màu, sản phẩm học sinh khoá trước.",
      ghi: "Yếu tố/nguyên lí tạo hình, các bước, tiêu chí đánh giá.",
      tranh: "Ghi đúng tác giả, năm, chất liệu của tác phẩm; tác phẩm còn bản quyền chỉ dẫn SGK/bảo tàng."
    },
    hdtn: {
      cot: "HỌC SINH TRẢI NGHIỆM – CHIÊM NGHIỆM – VẬN DỤNG; giáo viên thiết kế, khơi gợi, không giảng bài; đánh giá bằng sản phẩm và sự tham gia.",
      tt: [
        ["Hoạt động giáo dục theo chủ đề", "Nhận diện – khám phá (chia sẻ trải nghiệm) → Tìm hiểu – mở rộng (khái quát kinh nghiệm) → Thực hành – vận dụng (sắm vai, xử lí tình huống, lập kế hoạch) → Đánh giá – phát triển (tự đánh giá, cam kết)"],
        ["Sinh hoạt dưới cờ", "nghi lễ → hoạt động theo chủ đề tuần (kịch, giao lưu, toạ đàm) → chia sẻ cảm nhận → định hướng tuần"],
        ["Sinh hoạt lớp", "sơ kết tuần, kế hoạch tuần tới → sinh hoạt theo chủ đề, phản hồi kết quả vận dụng"]
      ],
      khoi: "cards, compare (điểm mạnh ↔ cần cải thiện), pyramid (nhu cầu, mục tiêu), flow (kế hoạch hành động), stats, question mở, quote",
      hoi: "stance, poll, wheel thử thách, cards chọn ưu tiên, KWL; KHÔNG chấm đúng – sai với câu hỏi giá trị, cảm xúc.",
      hl: "Phiếu trải nghiệm, bảng kế hoạch, video nghề nghiệp, trắc nghiệm hướng nghiệp chính thống, giấy khổ lớn.",
      ghi: "Kế hoạch cá nhân, cam kết; không ghi lí thuyết dài.",
      tranh: "Tôn trọng riêng tư: không bắt học sinh công khai chuyện gia đình, cảm xúc; không gọi là “bài mới/bài tập”; năng lực đặc thù: thích ứng với cuộc sống – thiết kế và tổ chức hoạt động – định hướng nghề nghiệp."
    },
    gddp: {
      cot: "Hiểu và yêu QUÊ HƯƠNG qua lịch sử, địa lí, văn hoá, kinh tế, môi trường địa phương; ưu tiên trải nghiệm di sản và nhân chứng thật.",
      tt: [["Bài về di sản, văn hoá, kinh tế địa phương", "hình ảnh/âm thanh quê hương → tìm hiểu theo tài liệu địa phương → khảo sát, phỏng vấn, tham quan ảo → sản phẩm giới thiệu quê hương"]],
      khoi: "gallery (di tích, lễ hội, nghề), map (có ghim), timeline, compare, stats, quote (lời kể, tư liệu địa phương)",
      hoi: "match di sản ↔ địa danh, stance về bảo tồn, dự án nhỏ, ô chữ địa danh.",
      hl: "Tài liệu giáo dục địa phương của tỉnh, bảo tàng tỉnh, người cao tuổi, nghệ nhân; tham quan 360°.",
      ghi: "Tên di sản – giá trị – việc em làm để gìn giữ.",
      tranh: "Tên xã, tỉnh theo đơn vị hành chính từ 01/7/2025 (ghi kèm tên cũ khi cần); số liệu địa phương phải có trong tài liệu, không thì ghi [GV kiểm tra]."
    }
  };
  const THI_THCS = "Lớp 6–9: câu hỏi ngắn, nhiều hình ảnh, tăng dạng trò chơi (ghép nối, sắp xếp, kéo thả).";
  // Môn dùng công thức → thêm hướng dẫn gõ công thức.
  const CONG_THUC = ["toan", "khtn", "vat-li", "hoa-hoc", "sinh-hoc", "tin-hoc", "cong-nghe", "dia-li"];
  const FX = `CÔNG THỨC: đặt trong $…$ theo kiểu LaTeX rút gọn; ứng dụng đổi thành công thức gốc của Word và PowerPoint. Ví dụ: $x_{1,2}=\\\\frac{-b\\\\pm\\\\sqrt{\\\\Delta}}{2a}$, $\\\\vec{F}=m\\\\vec{a}$, $\\\\widehat{ABC}=90^\\\\circ$, $\\\\begin{cases}x+y=5\\\\\\\\x-y=1\\\\end{cases}$; phương trình hoá học: $\\\\ce{2H2 + O2 ->[t^o] 2H2O}$, $\\\\ce{SO4^2-}$. Vì nằm trong JSON nên mọi dấu \\ phải viết thành \\\\ (như các ví dụ trên). Số và đơn vị đơn giản viết chữ thường, không cần $.`;
  // Trang chiếu mẫu theo môn (đưa vào khung JSON để AI thấy đúng kiểu dữ liệu của môn).
  const TRANG = {
    toan: [{ tieuDe: "Công thức nghiệm", blocks: [{ kind: "formula", tex: ["\\Delta=b^2-4ac", "x_{1,2}=\\frac{-b\\pm\\sqrt{\\Delta}}{2a}"], items: [{ k: "$\\Delta>0$", v: "hai nghiệm phân biệt" }], note: "…" }] }, { tieuDe: "Ví dụ 1", blocks: [{ kind: "steps", de: "Giải phương trình $x^2-5x+6=0$.", items: ["$a=1;\\ b=-5;\\ c=6$", "$\\Delta=(-5)^2-4\\cdot1\\cdot6=1>0$", "…"], kq: "$x_1=3;\\ x_2=2$" }] }],
    "hoa-hoc": [{ tieuDe: "Thí nghiệm", blocks: [{ kind: "experiment", tools: ["ống nghiệm", "dung dịch HCl loãng", "kẽm viên"], steps: ["…", "…"], observe: "Hiện tượng gì xảy ra?", safety: "Đeo kính, không ngửi trực tiếp." }] }, { tieuDe: "Phương trình hoá học", blocks: [{ kind: "formula", tex: ["\\ce{Zn + 2HCl -> ZnCl2 + H2 ^}"], note: "sủi bọt khí không màu" }] }],
    "vat-li": [{ tieuDe: "Định luật II Newton", blocks: [{ kind: "formula", tex: ["\\vec{a}=\\frac{\\vec{F}}{m}"], items: [{ k: "$a$", v: "gia tốc (m/s²)" }, { k: "$F$", v: "lực (N)" }, { k: "$m$", v: "khối lượng (kg)" }], note: "…" }] }, { tieuDe: "Ví dụ", blocks: [{ kind: "steps", de: "…", items: ["Tóm tắt: …", "Áp dụng: $a=\\frac{F}{m}$ …"], kq: "…" }] }],
    khtn: [{ tieuDe: "Thí nghiệm", blocks: [{ kind: "experiment", tools: ["…"], steps: ["…", "…"], observe: "…", safety: "…" }] }],
    "sinh-hoc": [{ tieuDe: "Các giai đoạn", blocks: [{ kind: "flow", steps: [{ label: "Kì đầu", desc: "…" }, { label: "Kì giữa", desc: "…" }] }] }],
    "dia-li": [{ tieuDe: "Sản lượng qua các năm", blocks: [{ kind: "chart", type: "bar", labels: ["2010", "2015", "2020"], series: [{ name: "Sản lượng", values: [0, 0, 0] }], unit: "triệu tấn", source: "SGK trang …" }, { kind: "question", text: "Nhận xét xu hướng và giải thích." }] }],
    gdktpl: [{ tieuDe: "Tình huống", blocks: [{ kind: "passage", title: "Thông tin", text: "…", source: "SGK trang …" }, { kind: "question", text: "…" }] }],
    gdcd: [{ tieuDe: "Tình huống", blocks: [{ kind: "passage", title: "Câu chuyện của bạn N.", text: "…" }, { kind: "question", text: "Em đồng tình với cách làm nào? Vì sao?" }] }],
    "ngu-van": [{ tieuDe: "Vẻ đẹp ngôn từ", blocks: [{ kind: "quote", text: "câu văn/câu thơ đúng SGK", source: "tác giả, tác phẩm – SGK trang …" }, { kind: "compare", columns: ["Chi tiết nghệ thuật", "Tác dụng"], rows: [["…", "…"]] }] }],
    "tieng-anh": [{ tieuDe: "Vocabulary", blocks: [{ kind: "vocab", items: [{ word: "heritage", ipa: "/ˈherɪtɪdʒ/", pos: "n", mean: "di sản", ex: "Ha Long Bay is a world heritage site." }] }] }, { tieuDe: "Conversation", blocks: [{ kind: "dialogue", lines: [{ who: "Mai", text: "…" }, { who: "Nam", text: "…" }] }] }],
    "tin-hoc": [{ tieuDe: "Vòng lặp for", blocks: [{ kind: "code", lang: "Python", text: "for i in range(1, 4):\n    print(i, i * i)", out: "1 1\n2 4\n3 9" }, { kind: "question", text: "Nếu đổi thành range(4) thì kết quả là gì?" }] }],
    "lich-su": [{ tieuDe: "Khai thác tư liệu", blocks: [{ kind: "quote", text: "trích tư liệu đúng SGK, ≤ 60 chữ", source: "SGK trang …" }, { kind: "question", text: "Tư liệu cho em biết điều gì về …?" }] }, { tieuDe: "Diễn biến", blocks: [{ kind: "timeline", items: [{ time: "…", label: "…", desc: "…" }] }] }]
  };
  // Khối đặc thù: chỉ giới thiệu trong lời nhắc những khối hợp với môn (lời nhắc gọn, AI không dùng nhầm).
  const KHOI = {
    formula: '- {"kind":"formula","tex":["công thức viết theo mục CÔNG THỨC, không cần dấu $"],"items":[{"k":"$kí hiệu$","v":"ý nghĩa (đơn vị)"}],"note":"điều kiện áp dụng/hiện tượng"} (công thức, định lí, phương trình hoá học – hiện chữ rất lớn)',
    steps: '- {"kind":"steps","title":"Ví dụ 1","de":"đề bài","items":["bước 1","bước 2"],"kq":"kết luận/đáp số"} (lời giải hoặc thao tác 3–6 bước, bấm hiện từng bước)',
    chart: '- {"kind":"chart","type":"bar|line|pie","title":"tên biểu đồ","labels":["2010","2020"],"series":[{"name":"tên","values":[số,số]}],"unit":"đơn vị","source":"SGK trang …"} (biểu đồ thật trong PowerPoint; CHỈ số liệu có nguồn)',
    experiment: '- {"kind":"experiment","title":"Thí nghiệm 1. …","tools":["dụng cụ, hoá chất"],"steps":["bước ngắn"],"observe":"yêu cầu quan sát, câu hỏi","safety":"lưu ý an toàn"}',
    passage: '- {"kind":"passage","title":"…","text":"ngữ liệu/tình huống/thông tin ≤ 90 chữ","source":"nguồn"}',
    dialogue: '- {"kind":"dialogue","lines":[{"who":"Mai","text":"…"},{"who":"Nam","text":"…"}]} (hội thoại 4–8 lượt)',
    vocab: '- {"kind":"vocab","items":[{"word":"…","ipa":"/…/","pos":"n/v/adj","mean":"nghĩa","ex":"câu ví dụ"}]} (4–8 từ)',
    code: '- {"kind":"code","lang":"Python","text":"mã lệnh, xuống dòng bằng \\n","out":"kết quả chạy"} (≤ 14 dòng)'
  };
  const Mon = {
    data: M,
    trang: (id) => TRANG[id] || null,
    khoi: (id) => {
      const m = M[id];
      if (!m) return Object.values(KHOI).join("\n");
      const t = m.khoi + (TRANG[id] ? JSON.stringify(TRANG[id]) : "");
      return Object.keys(KHOI).filter((k) => new RegExp("\\b" + k + "\\b").test(t) && !(k === "formula" && id === "tieng-anh")).map((k) => KHOI[k]).join("\n");
    },
    get: (id) => M[id] || null,
    // Đoạn "đặc thù môn" đưa vào lời nhắc.
    prompt(id, grade, name) {
      const m = M[id];
      if (!m) return "";
      const g = Number(grade) || 10;
      const hoi = g <= 9 ? m.hoi.replace(/ ?Lớp 10–12:[^.]*\\.?/g, "").replace(/Lớp 10–12:.*$/, "").trim() + " " + THI_THCS : m.hoi;
      return `ĐẶC THÙ MÔN ${String(name || "").toUpperCase()} (bắt buộc thể hiện rõ trong giáo án và trang chiếu – người đọc phải nhận ra ngay đây là giờ ${name || "học môn này"})
- Cốt lõi: ${m.cot}
- Tiến trình theo dạng bài (chọn dạng hợp với bài đang soạn):
${m.tt.map(([a, b]) => `  + ${a}: ${b}.`).join("\n")}
- Khối trang chiếu nên dùng: ${m.khoi}.
- Câu hỏi, trò chơi: ${hoi}
- Học liệu, thiết bị: ${m.hl}
- Ghi vở: ${m.ghi}
- Tránh: ${m.tranh}${CONG_THUC.includes(id) ? "\n- " + FX : ""}`;
    }
  };
  L360.Mon = Mon;
})();
