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
      khoi: "docvan (chiếu văn bản từng khổ, đoạn ngắn, có đánh dấu từ ngữ; phiên âm – dịch nghĩa – dịch thơ đặt song song), passage (trích ngữ liệu NGẮN, đúng SGK, ghi tác giả – tác phẩm), compare (nghệ thuật ↔ tác dụng; chi tiết ↔ ý nghĩa), mindmap (cấu tứ, nhân vật), quote (câu văn, câu thơ đắt giá), timeline (cốt truyện), question mở nhiều đáp án",
      hoi: "Câu hỏi đọc hiểu theo 3 mức: nhận biết – thông hiểu – vận dụng; ưu tiên câu hỏi mở, stance (bày tỏ quan điểm về nhân vật, thông điệp), fill cho tri thức ngữ văn, sort cho biện pháp tu từ. Trắc nghiệm chỉ kiểm tra kiến thức thể loại và chi tiết văn bản. Kiểm tra định kì của trường không dùng lại ngữ liệu SGK.",
      hl: "Chân dung nhà văn, bìa sách, tranh minh hoạ, bản đọc/diễn ngâm; phiếu đọc hiểu, bảng kiểm viết – nói.",
      ghi: "Ghi đặc sắc nghệ thuật và nội dung theo cặp “chi tiết → ý nghĩa”; không chép đoạn bình dài.",
      tranh: "Không chép dài văn bản SGK lên slide; không bịa câu thơ, câu văn, năm sáng tác; trích dẫn chưa chắc từng chữ thì nêu trong canKiemTra; thơ dịch phải đối chiếu nguyên tác; tác phẩm còn bản quyền chỉ trích ngắn."
    },
    "lich-su": {
      cot: "Học sinh LÀM VIỆC VỚI SỬ LIỆU như nhà sử học: khai thác tư liệu, hình ảnh, lược đồ → rút ra nhận thức; đặt sự kiện trong không gian – thời gian – bối cảnh; phân tích nguyên nhân – diễn biến – kết quả – ý nghĩa, đồng đại và lịch đại.",
      tt: [
        ["Bài về sự kiện, cuộc kháng chiến, cách mạng", "bối cảnh → nguyên nhân → diễn biến trên lược đồ, trục thời gian → kết quả, ý nghĩa → bài học, liên hệ hôm nay"],
        ["Bài về nền văn minh, đời sống văn hoá", "cơ sở hình thành (điều kiện tự nhiên, kinh tế, xã hội) → thành tựu tiêu biểu qua hiện vật → giá trị, di sản hôm nay"],
        ["Bài chuyên đề, nhận thức lịch sử", "khái niệm qua tình huống thật → phân tích ví dụ → vận dụng vào di tích, bảo tàng, địa phương"]
      ],
      khoi: "luocdo (lược đồ có mũi tên hành quân, vùng, địa danh), tulieu (đọc tư liệu kèm 2–3 câu hỏi có đáp án), timeline (mốc đúng SGK), gallery (hiện vật, di tích, tư liệu ảnh gốc), flow (nguyên nhân → kết quả), compare (so sánh giai đoạn, tổ chức, chiến lược), stats (số liệu có trong SGK)",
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
      khoi: "luocdo (địa danh, vùng, luồng di chuyển), bangsolieu (số liệu có đơn vị, nguồn, năm; học sinh tính rồi máy vẽ biểu đồ), chart (biểu đồ có sẵn), latcat (lát cắt địa hình), compare (thế mạnh ↔ hạn chế; vùng A ↔ vùng B), flow/cycle (vòng tuần hoàn nước, hoàn lưu khí quyển), gallery (cảnh quan), stats",
      hoi: "Đọc bản đồ, đọc biểu đồ, tính toán địa lí (mật độ, tỉ trọng, tốc độ tăng trưởng, cự li) bằng dạng short có đơn vị; tf theo bảng số liệu. " + THI["3p"],
      hl: "Atlat Địa lí Việt Nam, bản đồ số, ảnh vệ tinh, số liệu Cục Thống kê (ghi năm).",
      ghi: "Ghi theo cặp đặc điểm – nguyên nhân; kèm một con số tiêu biểu nếu SGK có.",
      tranh: "Số liệu luôn ghi năm và nguồn, không có trong SGK thì nêu trong canKiemTra; bản đồ Việt Nam phải có đủ quần đảo Hoàng Sa, Trường Sa; tên tỉnh theo đơn vị hành chính từ 01/7/2025."
    },
    gdcd: {
      cot: "Hình thành HÀNH VI qua tình huống đời thực gần lứa tuổi THCS: nhận biết – phân tích, đánh giá – thực hiện; học sinh tự rút ra chuẩn mực, không nghe thuyết giảng.",
      tt: [["Bài đạo đức, kĩ năng sống, pháp luật, kinh tế", "câu chuyện/tình huống khởi động → khám phá: khái niệm, biểu hiện, ý nghĩa qua thông tin và tranh SGK → luyện tập: nhận xét hành vi, xử lí tình huống, sắm vai → vận dụng: kế hoạch rèn luyện, dự án nhỏ"]],
      khoi: "passage (tình huống ngắn, tên nhân vật giả định), compare (nên làm ↔ không nên làm), flow (các bước ứng xử), cards, pyramid, keyterms",
      hoi: "stance (đồng ý / không đồng ý và lí do), tình huống nhiều lựa chọn, sort hành vi đúng – sai, wheel thử thách.",
      hl: "Bản tin, câu chuyện người tốt việc tốt, điều luật trích dẫn chính xác tên văn bản, bảng tự đánh giá.",
      ghi: "Ghi khái niệm 1 câu, 3–4 biểu hiện, ý nghĩa, việc cần làm.",
      tranh: "Không nêu tên người thật trong tình huống tiêu cực; trích luật đúng tên văn bản, điều khoản; không chắc thì nêu trong canKiemTra."
    },
    gdktpl: {
      cot: "Gắn KINH TẾ và PHÁP LUẬT với quyết định thật của công dân: phân tích thông tin, trường hợp (case) → rút khái niệm → vận dụng (lập kế hoạch tài chính, ý tưởng kinh doanh, xử lí tình huống pháp lí).",
      tt: [
        ["Bài kinh tế", "thông tin, số liệu, trường hợp thật → khái niệm, vai trò, chủ thể → phân tích lợi ích, rủi ro → thực hành (kế hoạch, mô phỏng thị trường)"],
        ["Bài pháp luật", "tình huống có tranh chấp → quy định của Hiến pháp, luật (ghi đúng điều) → quyền – nghĩa vụ – hậu quả vi phạm → xử lí tình huống"]
      ],
      khoi: "dieuluat (trích điều luật: tên, năm, điều), dothi (cung – cầu, giá cân bằng), bangsolieu, chart (số liệu kinh tế có nguồn), flow (cung – cầu → giá; quy trình thủ tục), compare (quyền ↔ nghĩa vụ; hình thức A ↔ B), venn, keyterms",
      hoi: "Đúng/Sai theo đoạn thông tin/tình huống là dạng chủ lực; stance về quyết định kinh tế. " + THI["2p"],
      hl: "Hiến pháp 2013 (sửa đổi, bổ sung 2025), văn bản luật hiện hành, bản tin kinh tế, biểu mẫu kế hoạch tài chính.",
      ghi: "Khái niệm – đặc điểm – vai trò – trách nhiệm công dân.",
      tranh: "Luật có thể đã sửa đổi: ghi rõ tên, năm văn bản; luôn nêu trong canKiemTra việc rà hiệu lực; không tư vấn đầu tư cụ thể."
    },
    toan: {
      cot: "Kiến thức hình thành từ BÀI TOÁN: trải nghiệm → khái quát → phát biểu chính xác → ví dụ mẫu → luyện tập theo mức độ → vận dụng thực tiễn. Suy luận chặt chẽ, trình bày lời giải từng bước; kí hiệu đúng SGK.",
      tt: [
        ["Hình thành khái niệm, định lí, công thức", "HĐ khám phá (tình huống, đo đạc, dự đoán) → học sinh nêu quy luật → chốt định nghĩa/định lí/công thức (formula) → ví dụ mẫu có lời giải từng bước (steps) → luyện tập tương tự trên bảng → vận dụng"],
        ["Luyện tập, ôn tập chương", "sơ đồ hệ thống kiến thức → phân dạng bài (mỗi dạng 1 ví dụ mẫu + phương pháp) → luyện phân hoá: cơ bản – khá – giỏi → sửa lỗi sai thường gặp"],
        ["Thống kê, xác suất", "thu thập/đọc dữ liệu → biểu diễn (chart, bảng tần số) → tính số đặc trưng → kết luận theo ngữ cảnh"]
      ],
      khoi: "hinhve (mọi hình học: khai điểm, đoạn, góc; máy vẽ đúng tỉ lệ), dothi (mọi hàm số), formula (công thức, định lí – kèm ý nghĩa kí hiệu), loigiai (ví dụ mẫu: mỗi bước kèm căn cứ, hai cách giải, một lời giải sai), bangsolieu, chart (thống kê), compare (dạng bài ↔ phương pháp), flow (thuật toán giải)",
      hoi: "short cho kết quả số; mcq có phương án nhiễu là LỖI SAI THẬT của học sinh (nhầm dấu, quên điều kiện); order cho các bước giải; tf cho mệnh đề về một hàm số/hình. " + THI["3p"],
      hl: "GeoGebra để kéo điểm, thay tham số; thước, compa, máy tính cầm tay, giấy kẻ ô.",
      ghi: "Ghi định nghĩa/định lí/công thức + 1 ví dụ mẫu; công thức đặt trong $…$.",
      tranh: "Tự KIỂM TRA LẠI PHÉP TÍNH và điều kiện xác định của mọi bài trước khi trả lời; không tả hình bằng lời, luôn khai khối hình; dấu thập phân trong câu chữ dùng dấu phẩy."
    },
    khtn: {
      cot: "Khoa học qua THỰC HÀNH – TÌM TÒI: quan sát hiện tượng → đặt câu hỏi → giả thuyết → thí nghiệm → kết luận; tích hợp Vật lí – Hoá học – Sinh học trong các nguyên lí chung.",
      tt: [
        ["Bài có thí nghiệm", "hiện tượng đời sống → câu hỏi nghiên cứu → dự đoán → thí nghiệm (experiment: dụng cụ, bước, an toàn) → bảng kết quả → kết luận → ứng dụng"],
        ["Bài khái niệm, cấu tạo", "quan sát hình/mẫu vật/mô hình → mô tả, so sánh → khái quát → liên hệ sức khoẻ, môi trường"]
      ],
      khoi: "experiment, bangsolieu (kết quả đo, có ô để trống), hinhchuthich (hình có tên bộ phận), hatvimo (hạt trước và sau phản ứng), cochet (quá trình từng giai đoạn), dothi, image (hình cấu tạo, hiện tượng), cycle/flow (vòng tuần hoàn, chuỗi năng lượng, quá trình), formula (công thức, phương trình chữ/hoá học), chart (kết quả đo), compare",
      hoi: "Dự đoán kết quả thí nghiệm (poll2 – học từ bạn), sort phân loại chất/sinh vật, short có đơn vị, fill cho kết luận.",
      hl: "Bộ thí nghiệm, mô phỏng PhET, video thí nghiệm ngắn, mẫu vật thật.",
      ghi: "Khái niệm – đặc điểm – ứng dụng; công thức kèm đơn vị; sơ đồ đơn giản.",
      tranh: "Danh pháp hoá học theo tiếng Anh như SGK mới (oxygen, sodium hydroxide…); thí nghiệm phải có lưu ý an toàn; đơn vị theo SI."
    },
    "vat-li": {
      cot: "Mô hình hoá và THỰC NGHIỆM: hiện tượng → đại lượng → quan hệ định lượng → kiểm chứng; công thức luôn đi kèm ý nghĩa, đơn vị, điều kiện áp dụng.",
      tt: [
        ["Xây dựng khái niệm, định luật", "tình huống có vấn đề → đề xuất phương án thí nghiệm → số liệu, đồ thị → rút định luật (formula) → vận dụng giải thích, tính toán"],
        ["Bài tập", "tóm tắt đại lượng, đổi đơn vị → vẽ hình, phân tích lực/mạch → chọn định luật → giải từng bước (steps) → biện luận kết quả"]
      ],
      khoi: "hinhve (vectơ lực, sơ đồ thí nghiệm), dothi (trục số thật, đường khớp), bangsolieu (số lần đo, cột tính), mach (mạch điện), formula (kèm items: kí hiệu – tên – đơn vị), experiment, loigiai (bài giải mẫu), flow",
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
      khoi: "hatvimo (hộp hạt trước – sau, máy đếm nguyên tử), formula với \\ce{…} (phương trình có điều kiện, trạng thái), experiment (hiện tượng – giải thích – an toàn), dothi, bangsolieu, loigiai, compare (tính chất các chất), flow (sơ đồ chuyển hoá, quy trình sản xuất), chart, steps (bài toán hoá)",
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
      khoi: "hinhchuthich (hình cấu tạo có đường chú thích), cochet (cơ chế từng giai đoạn: chất vào, chất ra), sodolai (phép lai, máy tính tỉ lệ), flow và cycle, compare (nguyên phân ↔ giảm phân…), venn, experiment (tiêu bản, thí nghiệm), chart, mindmap",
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
      khoi: "code (≤ 14 dòng, chạy được, có out), chaytungbuoc (bảng giá trị biến khi chạy), luudo (thuật toán đúng kí hiệu), steps (thao tác phần mềm), compare, keyterms, image (giao diện phần mềm)",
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
      khoi: "luudo, flow, steps (quy trình), mach (mạch điện), hinhchuthich (bộ phận thiết bị), bangsolieu (thông số, kết quả thử), image/gallery (thiết bị, bản vẽ), compare (phương án thiết kế), experiment (thực hành), stats, chart",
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
      khoi: "nghe (bài nghe, lời thoại che đến lần nghe 2), khungnoi (mẫu câu mờ dần), vocab (word, ipa, pos, mean, ex), dialogue, passage (bài đọc ngắn đúng trình độ), formula KHÔNG dùng – cấu trúc ngữ pháp ghi bằng compare (Form – Use – Example), image, mindmap từ vựng",
      hoi: "match từ ↔ nghĩa/tranh, fill trong đoạn văn, order câu trong hội thoại, crossword từ vựng, flash ôn từ, mcq như đề thi (40 câu nhiều lựa chọn: điền thông báo, điền đoạn, sắp xếp câu, đọc hiểu).",
      hl: "Tệp nghe của SGK, từ điển phát âm, thẻ từ, video ngắn tiếng Anh.",
      ghi: "Từ mới (từ – phiên âm – nghĩa – ví dụ) và cấu trúc kèm ví dụ của chính học sinh.",
      tranh: "Trang chiếu, câu hỏi, hướng dẫn cho HỌC SINH viết bằng TIẾNG ANH (đúng bậc: THCS A2, THPT B1); phần giáo án (mục tiêu, tổ chức) viết tiếng Việt hoặc song ngữ theo mẫu tổ; phiên âm IPA chính xác."
    },
    gdqp: {
      cot: "Kết hợp HIỂU BIẾT quốc phòng, an ninh với THỰC HÀNH đội ngũ, kĩ thuật; bồi dưỡng lòng yêu nước, trách nhiệm bảo vệ Tổ quốc.",
      tt: [
        ["Bài lí thuyết", "phim/tư liệu ngắn → nội dung theo Luật, chủ trương → trách nhiệm học sinh → tình huống"],
        ["Bài thực hành", "phổ biến ý nghĩa, yếu lĩnh, khẩu lệnh → giảng động tác 3 bước (làm nhanh – làm chậm có phân tích – làm tổng hợp) → luyện tập cá nhân, tổ → hội thao, nhận xét"]
      ],
      khoi: "dongtac (cử động theo nhịp, lỗi sai – cách sửa, định lượng), santap (đội hình), dieuluat, steps (khẩu lệnh), image, compare, flow, keyterms",
      hoi: "order cử động; tf theo tình huống an ninh mạng, chủ quyền; rung chuông vàng (rcv).",
      hl: "Tranh động tác, video mẫu, sân tập, tài liệu của Bộ Quốc phòng.",
      ghi: "Khái niệm, trách nhiệm; các cử động đánh số.",
      tranh: "Chỉ dùng thông tin công khai trong SGK; tuyệt đối không nêu số liệu, bố trí quân sự ngoài SGK; bản đồ có đủ Hoàng Sa, Trường Sa."
    },
    gdtc: {
      cot: "VẬN ĐỘNG là chính (tối thiểu 2/3 thời gian): học sinh tập đúng kĩ thuật, an toàn, tăng dần lượng vận động, đánh giá theo sự tiến bộ.",
      tt: [["Giờ học vận động", "Mở đầu: nhận lớp, khởi động chung – chuyên môn, trò chơi (7–8 phút) → Hình thành kiến thức: xem mẫu, phân tích kĩ thuật, tập thử → Luyện tập: cá nhân – cặp – nhóm, đồng loạt – luân phiên – phân hoá → Vận dụng: trò chơi, thi đấu, bài tập thể lực → Thả lỏng, nhận xét"]],
      khoi: "dongtac (kĩ thuật theo nhịp, lỗi sai – cách sửa, định lượng), santap (sân, đội hình, đường chạy), steps, image/video (kĩ thuật), compare (đúng ↔ sai), flow (luân phiên trạm), stats (định lượng: lần × tổ)",
      hoi: "Rất ít câu hỏi giấy; dùng quan sát – nhận xét động tác bạn, order giai đoạn kĩ thuật, trò chơi vận động.",
      hl: "Sân tập, còi, bóng, cọc mốc, video quay chậm; màn chiếu chỉ dùng 1–4 trang.",
      ghi: "Không ghi vở nhiều: 2–3 yếu lĩnh kĩ thuật, bài tập về nhà có định lượng.",
      tranh: "Ghi rõ định lượng (số lần, số tổ, cự li, thời gian nghỉ) và lưu ý sức khoẻ, phân nhóm thể lực; không ép học sinh có vấn đề sức khoẻ."
    },
    "am-nhac": {
      cot: "THỂ HIỆN và CẢM THỤ âm nhạc: hát, nghe, đọc nhạc, nhạc cụ, lí thuyết gắn với tác phẩm; học sinh được hát, gõ, vận động, sáng tạo.",
      tt: [
        ["Học hát", "nghe mẫu → tìm hiểu tác giả, nội dung → đọc lời theo tiết tấu → khởi động giọng → tập từng câu, ghép bài → gõ đệm, vận động → biểu diễn"],
        ["Đọc nhạc, nhạc cụ", "tiết tấu → cao độ → ghép → hoàn thiện, đệm"],
        ["Thường thức, nghe nhạc", "nghe có định hướng → cảm nhận → kiến thức → liên hệ"]
      ],
      khoi: "tiettau (âm hình tiết tấu theo ô nhịp), khuongnhac (cao độ), nghe (trích đoạn giáo viên gắn), steps (tập từng câu), image (nhạc cụ, bản nhạc trong SGK), video (biểu diễn), compare (nhạc cụ, thể loại), keyterms",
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
      khoi: "cards (thẻ), compare (điểm mạnh ↔ cần cải thiện), pyramid (nhu cầu, mục tiêu), flow (kế hoạch hành động), stats, question mở, quote",
      hoi: "stance, poll2 KHÔNG có answer (thăm dò, xem cả lớp chọn gì), cards chọn ưu tiên, wheel thử thách, text cam kết; KHÔNG chấm đúng – sai, KHÔNG xếp hạng.",
      hl: "Phiếu trải nghiệm, bảng kế hoạch, video nghề nghiệp, trắc nghiệm hướng nghiệp chính thống, giấy khổ lớn.",
      ghi: "Kế hoạch cá nhân, cam kết; không ghi lí thuyết dài.",
      tranh: "Tôn trọng riêng tư: không bắt học sinh công khai chuyện gia đình, cảm xúc; không gọi là “bài mới/bài tập”; năng lực đặc thù: thích ứng với cuộc sống – thiết kế và tổ chức hoạt động – định hướng nghề nghiệp."
    },
    gddp: {
      cot: "Hiểu và yêu QUÊ HƯƠNG qua lịch sử, địa lí, văn hoá, kinh tế, môi trường địa phương; ưu tiên trải nghiệm di sản và nhân chứng thật.",
      tt: [["Bài về di sản, văn hoá, kinh tế địa phương", "hình ảnh/âm thanh quê hương → tìm hiểu theo tài liệu địa phương → khảo sát, phỏng vấn, tham quan ảo → sản phẩm giới thiệu quê hương"]],
      khoi: "gallery (di tích, lễ hội, nghề), luocdo (địa danh của tỉnh), tulieu (lời kể, tài liệu địa phương), timeline, compare, stats, quote (lời kể, tư liệu địa phương)",
      hoi: "match di sản ↔ địa danh, stance về bảo tồn, dự án nhỏ, ô chữ địa danh.",
      hl: "Tài liệu giáo dục địa phương của tỉnh, bảo tàng tỉnh, người cao tuổi, nghệ nhân; tham quan 360°.",
      ghi: "Tên di sản – giá trị – việc em làm để gìn giữ.",
      tranh: "Tên xã, tỉnh theo đơn vị hành chính từ 01/7/2025 (ghi kèm tên cũ khi cần); số liệu địa phương phải có trong tài liệu, không thì nêu trong canKiemTra."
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
  /* Quy tắc riêng của môn: GHI ĐÈ quy tắc chung trong lời nhắc và trong bộ soát.
     cau: số câu luyện tập; trang: số trang chiếu; hd: hoạt động ưu tiên; diem: có chấm điểm, xếp hạng; pha: tên bốn pha;
     them: yêu cầu bắt buộc của môn; may: học sinh có dùng máy trong tiết không. */
  const PHA = ["MỞ ĐẦU (KHỞI ĐỘNG)", "HÌNH THÀNH KIẾN THỨC MỚI", "LUYỆN TẬP", "VẬN DỤNG"];
  const QT0 = { cau: [6, 10], trang: "1–3 trang mỗi nhiệm vụ", tro: [2, 4], hd: ["poll2", "quiz", "match", "order", "text"], diem: true, pha: PHA, them: [], may: true };
  const KHAM = "Mỗi định luật, công thức chỉ được phát biểu SAU khi học sinh đã đo, thử hoặc nhận xét số liệu.";
  const QT = {
    toan: { cau: [5, 8], hd: ["keohinh", "timloi", "poll2", "quiz", "order"], them: ["Mỗi định lí, mỗi bài hình có một khối hinhve; độ dài ghi trên hình đúng tỉ lệ với toạ độ. Mỗi hàm số có một khối dothi.", "Ví dụ mẫu dùng khối loigiai: mỗi bước ghi căn cứ (định lí, công thức nào); cả tiết có ít nhất một ví dụ giải hai cách và một lời giải SAI để học sinh tìm lỗi.", "Câu nhiễu là lỗi sai thật của học sinh (nhầm dấu, lập sai tỉ số, quên điều kiện)."] },
    "vat-li": { cau: [5, 8], hd: ["cungdo", "poll2", "keohinh", "timloi", "quiz"], them: [KHAM, "Mỗi thí nghiệm có đủ: đại lượng cần đo, dụng cụ, bảng số liệu nhiều lần đo, cách tính trung bình và sai số, đồ thị. Muốn chứng tỏ hai đại lượng tỉ lệ thuận thì phải vẽ đồ thị ra đường thẳng qua gốc (khối dothi, khop: qua-goc).", "Trước thí nghiệm có một câu dự đoán (poll2) đánh vào quan niệm sai phổ biến."] },
    "hoa-hoc": { cau: [5, 8], hd: ["poll2", "canbang", "match", "order", "quiz"], them: [KHAM, "Giải thích mỗi hiện tượng ở ba mức: điều quan sát được – hạt vi mô (khối hatvimo) – phương trình hoá học đã cân bằng.", "Mỗi thí nghiệm có lưu ý an toàn, cách xử lí hoá chất thừa."] },
    "sinh-hoc": { cau: [5, 8], hd: ["gannhan", "order", "sort", "poll2", "quiz"], them: ["Mỗi quá trình ghi rõ: nơi diễn ra, chất vào, chất ra, điều gì thay đổi và giữ nguyên ở từng giai đoạn (khối cochet).", "Phép lai khai bằng khối sodolai, KHÔNG tự viết tỉ lệ."] },
    khtn: { cau: [5, 8], hd: ["cungdo", "poll2", "sort", "gannhan", "quiz"], them: [KHAM, "Mỗi thí nghiệm ghi rõ biến thay đổi, biến đo, biến giữ nguyên."] },
    "tin-hoc": { cau: [4, 8], hd: ["order", "timloi", "poll2", "quiz", "stance"], them: ["Mỗi đoạn mã có bảng giá trị biến khi chạy (khối chaytungbuoc) và ba bộ dữ liệu thử, trong đó một trường hợp biên.", "Học sinh dự đoán kết quả TRƯỚC khi chạy mã."] },
    "cong-nghe": { cau: [4, 8], hd: ["order", "gannhan", "bangkiem", "cards", "quiz"], them: ["Mỗi sản phẩm có: yêu cầu, tiêu chí đo được, phương án, kết quả thử, cải tiến.", "Luôn có quy tắc an toàn lao động cụ thể."] },
    "lich-su": { cau: [6, 10], hd: ["stance", "cards", "order", "groupwork", "auction"], them: ["Bài có diễn biến phải có ít nhất một khối luocdo (có mũi tên, thời gian); mỗi mục có một khối tulieu kèm 2–3 câu hỏi có đáp án.", "Có một tình huống đặt học sinh vào vai người trong cuộc, chọn kế rồi mới biết kết cục.", "Phân biệt sử liệu với chuyện truyền tụng; nêu rõ ai ghi, ghi khi nào."] },
    "dia-li": { cau: [5, 8], hd: ["cards", "poll2", "match", "groupwork", "quiz"], them: ["Mỗi bài có một lược đồ (luocdo) và một bảng số liệu (bangsolieu) học sinh phải tính hoặc chọn biểu đồ.", "Nhận xét số liệu theo trình tự khái quát → chi tiết → giải thích."] },
    "ngu-van": { cau: [3, 6], hd: ["text", "stance", "cards", "poll2", "bangkiem"], them: ["Chiếu văn bản thành từng khổ, đoạn ngắn có đánh dấu từ ngữ (khối docvan), học sinh đọc và phát hiện TRƯỚC, giáo viên bình sau.", "Mỗi luận điểm có một câu hỏi mở kèm 2–3 cách hiểu chấp nhận được.", "Luyện tập, vận dụng ưu tiên viết ngắn (text) hơn trắc nghiệm."] },
    "tieng-anh": { cau: [6, 10], hd: ["match", "quiz", "text", "flash", "bangkiem"], them: ["Nêu rõ giai đoạn Pre – While – Post hoặc Presentation – Practice – Production trên từng nhiệm vụ.", "Không chiếu lời thoại trước lần nghe thứ hai (khối nghe).", "Mỗi tiết có ít nhất 10 phút học sinh nói theo cặp, có khung nói (khungnoi); câu lệnh kèm một câu kiểm tra hiểu (ICQ)."] },
    gdcd: { cau: [4, 6], hd: ["stance", "tinhhuong", "cards", "poll2", "text"], them: ["Mỗi bài có một tình huống với ít nhất ba cách xử lí, mỗi cách nêu hệ quả."] },
    gdktpl: { cau: [4, 8], hd: ["stance", "tinhhuong", "poll2", "cards", "quiz"], them: ["Mỗi bài có một tình huống với ít nhất ba cách xử lí kèm hệ quả; điều luật ghi đủ tên, năm, điều (khối dieuluat) và nêu trong canKiemTra để rà hiệu lực."] },
    gddp: { cau: [3, 6], hd: ["cards", "auction", "groupwork", "text", "match"], them: ["Lấy địa danh, di sản, con người của tỉnh làm trung tâm; mỗi mục có một câu hỏi học sinh trả lời được từ trải nghiệm của mình."] },
    gdqp: { cau: [3, 5], trang: "bài lí thuyết 1–2 trang mỗi nhiệm vụ; bài thực hành tối đa 5 trang cả tiết", tro: [1, 2], hd: ["order", "poll2", "stance", "quiz", "bangkiem"], them: ["Bài thực hành: tối thiểu 2/3 thời gian học sinh tập; mỗi động tác có khối dongtac (cử động, lỗi sai – cách sửa, định lượng)."] },
    gdtc: { cau: [0, 3], trang: "tối đa 4 trang CẢ TIẾT, chỉ để xem kĩ thuật và sơ đồ sân; nhiệm vụ tập luyện KHÔNG có trinhChieu", tro: [0, 1], hd: ["bangkiem", "order"], may: false, diem: false, pha: ["MỞ ĐẦU (KHỞI ĐỘNG)", "HÌNH THÀNH KIẾN THỨC, KĨ NĂNG", "LUYỆN TẬP", "VẬN DỤNG, THẢ LỎNG"], them: ["Học sinh VẬN ĐỘNG tối thiểu 30/45 phút, tập ngoài sân, KHÔNG dùng máy; đánh giá bằng quan sát, bảng kiểm.", "Mỗi nội dung tập ghi định lượng: số lần × số tổ, cự li, thời gian nghỉ; đội hình tập (khối santap); lỗi sai – cách sửa (khối dongtac).", "Có phương án cho học sinh yếu, học sinh có vấn đề sức khoẻ; có thả lỏng, hồi tĩnh cuối giờ."] },
    "am-nhac": { cau: [2, 4], trang: "1–2 trang mỗi nhiệm vụ, nhiều âm thanh, ít chữ", tro: [1, 3], hd: ["gonhip", "poll2", "match", "wheel", "bangkiem"], them: ["Học sinh nghe, hát, đọc nhạc, gõ hoặc vận động trong ít nhất 2/3 thời gian; lí thuyết rút ra SAU khi đã nghe, đã gõ.", "Tiết tấu ghi bằng khối tiettau, cao độ bằng khuongnhac, không gõ kí hiệu nốt nhạc bằng chữ."] },
    "mi-thuat": { cau: [0, 3], trang: "1–2 trang mỗi nhiệm vụ, ảnh lớn, rất ít chữ", tro: [1, 3], hd: ["cards", "stance", "expo", "bangkiem", "text"], diem: false, them: ["Dành ít nhất một nửa thời gian cho học sinh sáng tạo sản phẩm; kết thúc bằng trưng bày, nhận xét theo tiêu chí.", "Câu hỏi là câu mở về cảm nhận, yếu tố và nguyên lí tạo hình; không chấm đúng – sai cảm nhận."] },
    hdtn: { cau: [0, 0], trang: "1–2 trang mỗi nhiệm vụ", tro: [2, 4], hd: ["matran", "kehoach", "stance", "cards", "text"], diem: false, pha: ["KHỞI ĐỘNG – NHẬN DIỆN", "KHÁM PHÁ – KẾT NỐI", "RÈN LUYỆN – THỰC HÀNH", "VẬN DỤNG – ĐÁNH GIÁ"], them: ["KHÔNG có câu hỏi chấm đúng – sai, không điểm, không xếp hạng: mọi hoạt động ghi \"khongDiem\": true; tình huống ứng xử dùng poll2 không có answer hoặc stance.", "KHÔNG gọi là “bài mới”, “bài tập”, “kiến thức mới”. Phần ghi vở là kế hoạch hoặc cam kết của chính học sinh, có chỗ trống để điền.", "Kết thúc mỗi chủ đề bằng tự đánh giá và một việc làm được ngay trong tuần."] }
  };
  // Ví dụ đúng môn cho khuôn câu hỏi (không lấy ví dụ môn Sử cho mọi môn).
  const VIDU = {
    toan: { tieuDe: "Đường thẳng song song cắt hai cạnh tam giác thì sao?", fill: "Đường thẳng song song với một cạnh của tam giác và cắt hai cạnh còn lại thì định ra trên hai cạnh đó những đoạn thẳng [[tương ứng tỉ lệ]].", short: '{"kind":"short","q":"Cho AB\' = 4 cm, B\'B = 2 cm, AC\' = 6 cm, B\'C\' ∥ BC. Tính C\'C (cm).","answer":"3","donvi":"cm","explain":"AB\'/B\'B = AC\'/C\'C nên C\'C = 6 · 2 : 4 = 3."}' },
    "vat-li": { tieuDe: "Vật nặng có rơi nhanh hơn vật nhẹ không?", fill: "Khi không có lực cản, mọi vật rơi tự do với [[cùng gia tốc]].", short: '{"kind":"short","q":"Hòn bi rơi tự do 0,5 s. Tính quãng đường rơi (m), làm tròn đến hàng phần trăm, lấy g = 9,8 m/s².","answer":"1,23","donvi":"m","tol":0.01,"explain":"s = 1/2 · 9,8 · 0,5² = 1,225 m."}' },
    "hoa-hoc": { tieuDe: "Phản ứng dừng lại hay vẫn đang diễn ra?", fill: "Ở trạng thái cân bằng, tốc độ phản ứng thuận [[bằng]] tốc độ phản ứng nghịch.", short: '{"kind":"short","q":"Cho 0,1 mol Zn phản ứng hết với HCl dư. Tính thể tích H₂ (lít, đkc 24,79 L/mol).","answer":"2,479","donvi":"L","tol":0.01,"explain":"n(H₂) = 0,1 mol; V = 0,1 · 24,79."}' },
    "sinh-hoc": { tieuDe: "Vì sao tế bào con giống hệt tế bào mẹ?", fill: "Ở kì giữa, các nhiễm sắc thể kép xếp thành [[một hàng]] trên mặt phẳng xích đạo." },
    khtn: { tieuDe: "Vì sao cây trong bóng tối lại úa vàng?", fill: "Quang hợp tạo ra glucose và khí [[oxygen]] từ khí [[carbon dioxide]] và nước." },
    "tin-hoc": { tieuDe: "Máy tính lặp 100 lần, ta viết mấy dòng lệnh?", fill: "Trong Python, lệnh [[for]] dùng khi biết trước số lần lặp." },
    "cong-nghe": { tieuDe: "Bóng đèn sáng yếu, lỗi nằm ở đâu?", fill: "Trước khi sửa mạch điện trong nhà phải [[ngắt nguồn điện]]." },
    "lich-su": { tieuDe: "Bắc có quân Trịnh, nam có quân Nguyễn: em chọn kế nào?", fill: "Năm [[938]], [[Ngô Quyền]] đánh tan quân Nam Hán trên sông [[Bạch Đằng]]." },
    "dia-li": { tieuDe: "Vì sao dân cư dồn về hai đồng bằng lớn?", fill: "Nước ta nằm trong vành đai [[nhiệt đới]] của bán cầu Bắc.", short: '{"kind":"short","q":"Một tỉnh có 1,8 triệu người, diện tích 3 900 km². Tính mật độ dân số (người/km², làm tròn đến hàng đơn vị).","answer":"462","donvi":"người/km²","tol":1,"explain":"1 800 000 : 3 900 ≈ 461,5."}' },
    "ngu-van": { tieuDe: "Mùa thu trong câu thơ này có màu gì?", fill: "Thơ Đường luật thất ngôn bát cú có [[tám]] câu, mỗi câu [[bảy]] chữ." },
    "tieng-anh": { tieuDe: "What makes a community great?", fill: "My neighbourhood is famous [[for]] its handicrafts." },
    gdcd: { tieuDe: "Bạn N. nên làm gì khi bị rủ rê?", fill: "Giữ chữ tín là coi trọng [[lòng tin]] của mọi người đối với mình." },
    gdktpl: { tieuDe: "Giá tăng thì người bán làm gì?", fill: "Khi các yếu tố khác không đổi, giá tăng thì lượng cung [[tăng]]." },
    gddp: { tieuDe: "Làng em có điều gì khiến em tự hào?", fill: "Dân ca [[Quan họ]] là di sản văn hoá phi vật thể đại diện của nhân loại." },
    gdqp: { tieuDe: "Nhận một tin nhắn lạ, em xử lí thế nào?", fill: "Động tác nghiêm được thực hiện khi nghe khẩu lệnh “[[Nghiêm]]”." },
    gdtc: { tieuDe: "Đặt chân thế nào để bật xa hơn?", fill: "Kĩ thuật nhảy xa gồm chạy đà, [[giậm nhảy]], trên không và tiếp đất." },
    "am-nhac": { tieuDe: "Câu nhạc này bắt đầu ở phách nào?", fill: "Nhịp 2/4 có [[hai]] phách trong mỗi ô nhịp." },
    "mi-thuat": { tieuDe: "Hai bức tranh, mắt em nhìn vào đâu trước?", fill: "Màu nóng và màu lạnh đặt cạnh nhau tạo sự [[tương phản]]." },
    hdtn: { tieuDe: "Một ngày của em trôi đi đâu?", fill: "" }
  };
  const Mon = {
    data: M,
    QT,
    PHA,
    // Quy tắc áp dụng cho môn (quy tắc chung + phần môn ghi đè).
    quyTac: (id) => Object.assign({}, QT0, QT[id] || {}),
    viDu: (id) => Object.assign({ tieuDe: "Một câu hỏi thật, gợi tò mò, đúng nội dung", fill: "Câu bám SGK có [[đáp án 1]] và [[đáp án 2]]." }, VIDU[id] || {}),
    trang: (id) => TRANG[id] || null,
    khoi: (id) => {
      const m = M[id];
      if (!m) return Object.values(KHOI).join("\n");
      const t = m.khoi + (TRANG[id] ? JSON.stringify(TRANG[id]) : "");
      return Object.keys(KHOI).filter((k) => new RegExp("\\b" + k + "\\b").test(t) && !(k === "formula" && id === "tieng-anh")).map((k) => KHOI[k]).join("\n");
    },
    get: (id) => M[id] || null,
    // Đoạn "đặc thù môn" đưa vào lời nhắc. o.gon: chỉ phần giáo án (lượt 1 của Soạn kĩ).
    prompt(id, grade, name, o = {}) {
      const m = M[id];
      if (!m) return "";
      const g = Number(grade) || 10;
      const q = Mon.quyTac(id);
      const hoi = g <= 9 ? m.hoi.replace(/ ?Lớp 10–12:[^.]*\.?/g, "").trim() + " " + THI_THCS : m.hoi;
      return `ĐẶC THÙ MÔN ${String(name || "").toUpperCase()} (bắt buộc; chỗ nào khác quy tắc chung bên dưới thì theo phần này)
- Cốt lõi: ${m.cot}
- Tiến trình theo dạng bài (chọn dạng hợp với bài đang soạn):
${m.tt.map(([a, b]) => `  + ${a}: ${b}.`).join("\n")}
${q.them.map((x) => "- " + x).join("\n")}${q.them.length ? "\n" : ""}- Câu hỏi: ${hoi}
- Học liệu, thiết bị: ${m.hl}
- Ghi vở: ${m.ghi}
- Tránh: ${m.tranh}${CONG_THUC.includes(id) ? "\n- " + FX : ""}`;
    }
  };
  L360.Mon = Mon;
})();
