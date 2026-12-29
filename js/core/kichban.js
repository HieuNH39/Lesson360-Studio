/* Kịch bản tiết học (tuỳ chọn, mặc định không dùng): một chuỗi bước dựng sẵn từ các hoạt động của ứng dụng,
   trợ lý AI chỉ điền nội dung. Kịch bản thay cách tổ chức phần hình thành kiến thức của MỘT tiết;
   bài vẫn có 1 khởi động, 1 luyện tập, 1 vận dụng và tối đa 1 việc nhóm. */
(function () {
  const L360 = window.L360;
  const KB = [
    {
      id: "dau-gia",
      ten: "Đấu giá di sản",
      ngan: "Nhóm đấu giá để giành một nội dung, nghiên cứu rồi mở triển lãm cho lớp.",
      hop: ["lich-su", "dia-li", "gddp", "mi-thuat", "ngu-van", "hdtn", "am-nhac"],
      hs: "Trưởng nhóm đặt giá kèm lí do; cả nhóm lập hồ sơ về lô mình giành được; đi xem và chấm hồ sơ nhóm bạn.",
      chieu: "Bốn lô và giá đang trả; bảng nhóm nào giữ lô nào; hồ sơ từng nhóm khi triển lãm.",
      can: ["auction", "groupwork", "expo"],
      buoc: [
        { ma: "KD", phut: 5, viec: "Phiên đấu giá: bốn lô là bốn nội dung chính của tiết, giới thiệu bằng câu đố gợi tò mò, KHÔNG lộ kiến thức. Trưởng nhóm đặt giá trong ngân sách và viết một lí do.", hd: { type: "auction", title: "Phiên đấu giá …", minutes: 4, question: "Nhóm em muốn giữ lô nào? Vì sao?", items: [{ title: "Lô 01. …", text: "câu đố 15–25 chữ", nd: "nội dung nhóm sẽ nghiên cứu" }], budget: 1000, min: 100, stepBy: 50, truongNhom: true, traoCho: "noi-dung" } },
        { ma: "2.1.1", phut: 11, viec: "Nhóm nghiên cứu lô đã giành được: mỗi nhóm đọc tư liệu riêng, điền hồ sơ A–D. Mỗi thành viên một vai.", hd: { type: "groupwork", title: "Hồ sơ …", minutes: 10, task: "…", roles: ["Thư kí", "Người đọc tư liệu", "Người kiểm chứng", "Người thuyết minh"], fields: [{ key: "A", label: "…", goiY: "đáp án cho giáo viên" }], resources: [{ title: "Tư liệu nhóm 1", body: "80–120 chữ", for: [1] }] } },
        { ma: "2.1.2", phut: 13, viec: "Triển lãm: từng nhóm trình bày 2 phút, nhóm khác chấm theo tiêu chí và đặt câu hỏi. Kiến thức mỗi nhóm giữ là mảnh các nhóm khác cần.", hd: { type: "expo", title: "Triển lãm …", minutes: 12, dat: "truoc", perGroupSec: 150, criteria: ["Đúng, đủ", "Có dẫn chứng", "Trình bày rõ"], askQuestion: true } },
        { ma: "2.1", phut: 4, viec: "Giáo viên ghép bốn mảnh thành một bảng tổng kết (chot), học sinh ghi vở." }
      ],
      kiem: (loai) => (["auction", "groupwork", "expo"].every((t) => loai.includes(t)) ? "" : "Kịch bản Đấu giá di sản cần đủ ba hoạt động: đấu giá, hồ sơ nhóm, triển lãm.")
    },
    {
      id: "tram",
      ten: "Trạm nghiên cứu",
      ngan: "Mỗi nhóm thành chuyên gia của một trạm, rồi ghép nhóm mới để dạy lại cho nhau.",
      hop: null,
      hs: "Đọc tư liệu của trạm mình, điền phiếu trạm; sang nhóm ghép dạy lại; làm câu kiểm tra cả bốn trạm.",
      chieu: "Bản đồ bốn trạm, tiến độ từng nhóm, đồng hồ; bảng tổng hợp sau khi ghép.",
      can: ["groupwork"],
      buoc: [
        { ma: "KD", phut: 4, viec: "Khởi động bình thường, nêu câu hỏi lớn mà KHÔNG trạm nào trả lời trọn vẹn một mình." },
        { ma: "2.1.1", phut: 12, viec: "Vòng chuyên gia: bốn trạm, mỗi nhóm một trạm với tư liệu, câu hỏi riêng; điền phiếu trạm.", hd: { type: "groupwork", title: "Bốn trạm nghiên cứu", minutes: 11, ghep: true, task: "…", roles: ["Thư kí", "Người đọc tư liệu", "Người kiểm chứng", "Người dạy lại"], fields: [{ key: "A", label: "Trạm em tìm được gì?", goiY: "…" }], resources: [{ title: "Trạm 1. …", body: "80–120 chữ kèm 2 câu hỏi", for: [1] }] } },
        { ma: "2.1.2", phut: 10, viec: "Vòng ghép: mỗi nhóm mới có đủ người của bốn trạm; lần lượt dạy lại trong 2 phút, cả nhóm hoàn thành bảng chung.", hd: { type: "text", title: "Điều em học được từ ba trạm bạn", minutes: 4, question: "Viết một điều quan trọng em học được từ MỖI trạm khác.", maxWords: 60 } },
        { ma: "2.1.3", phut: 5, viec: "Câu kiểm tra sau ghép: mỗi trạm một câu, ai cũng phải trả lời cả bốn.", hd: { type: "quiz", title: "Bốn trạm, bốn câu", minutes: 4, questions: ["4 câu mcq hoặc tf, mỗi trạm một câu"] } },
        { ma: "2.1", phut: 4, viec: "Giáo viên chốt bằng bảng bốn trạm (chot) và trả lời câu hỏi lớn." }
      ],
      kiem: (loai) => (loai.includes("groupwork") ? "" : "Kịch bản Trạm nghiên cứu cần hoạt động nhóm chia trạm (groupwork).")
    },
    {
      id: "tranh-bien",
      ten: "Phòng tranh biện",
      ngan: "Cả lớp chọn phe, đọc chứng cứ, viết lí lẽ, rồi được đổi ý lần hai.",
      hop: ["ngu-van", "gdcd", "gdktpl", "lich-su", "tieng-anh", "dia-li", "hdtn", "gddp", "tin-hoc", "sinh-hoc", "khtn", "gdqp"],
      hs: "Bày tỏ ý kiến lần một, đọc chứng cứ của hai phía, viết lí lẽ có dẫn chứng, bày tỏ lần hai và nói vì sao đổi hoặc giữ.",
      chieu: "Thước ý kiến của cả lớp trước và sau; ba lí lẽ nổi bật của mỗi phía.",
      can: ["stance", "text"],
      buoc: [
        { ma: "KD", phut: 5, viec: "Nêu nhận định gây tranh luận, thật sự có hai phía và có căn cứ trong bài; bày tỏ ý kiến lần một.", hd: { type: "stance", title: "Ý kiến đầu tiên của em", minutes: 3, dat: "truoc", question: "Nhận định: …", options: ["Đồng ý", "Phân vân", "Không đồng ý"], reasonPrompt: "Một lí do", conclusion: "" } },
        { ma: "2.1.1", phut: 9, viec: "Đọc chứng cứ: hai hoặc ba tư liệu, số liệu cho CẢ hai phía; học sinh tìm chi tiết ủng hộ và phản bác (trang chiếu dùng tulieu, bangsolieu)." },
        { ma: "2.1.2", phut: 9, viec: "Viết lí lẽ: mỗi em viết một lập luận gồm ý kiến – dẫn chứng – giải thích; giáo viên chiếu lí lẽ nổi bật của hai phía.", hd: { type: "text", title: "Lí lẽ mạnh nhất của em", minutes: 5, question: "Viết: Em cho rằng … vì … (dẫn chứng từ tư liệu …).", maxWords: 60 } },
        { ma: "2.1.3", phut: 7, viec: "Đối đáp hai phía theo lượt 30 giây, rồi bày tỏ ý kiến lần hai; hỏi 2–3 em vì sao đổi hoặc giữ.", hd: { type: "stance", title: "Bây giờ em nghĩ gì?", minutes: 3, dat: "truoc", question: "Nhận định (giữ nguyên câu ở lần một)", options: ["Đồng ý", "Phân vân", "Không đồng ý"], hoiLai: true, reasonPrompt: "Điều gì khiến em đổi hoặc giữ ý kiến?", conclusion: "Kết luận theo SGK và chuẩn mực, ghi rõ điều nào đã chắc, điều nào còn mở" } },
        { ma: "2.1", phut: 4, viec: "Giáo viên chốt: hai mặt của vấn đề, tiêu chí đánh giá, kết luận theo bài học (chot)." }
      ],
      kiem: (loai) => (loai.filter((t) => t === "stance").length >= 2 ? "" : "Kịch bản Phòng tranh biện cần bày tỏ ý kiến hai lần (hai hoạt động stance).")
    }
  ];
  const KichBan = {
    ds: KB,
    get: (id) => KB.find((k) => k.id === id) || null,
    // Kịch bản hợp với môn đứng trước.
    choMon: (mon) => KB.slice().sort((a, b) => (KichBan.hop(b, mon) ? 1 : 0) - (KichBan.hop(a, mon) ? 1 : 0)),
    hop: (k, mon) => !k.hop || k.hop.includes(mon),
    // Đoạn đưa vào lời nhắc. che: "nhanh" | "1" (giáo án) | "2" (bài giảng)
    prompt(id, o = {}) {
      const k = KichBan.get(id);
      if (!k) return "";
      const tiet = o.tong > 1 ? ` Đặt trọn kịch bản vào TIẾT ${o.tietKB || 1} của phần soạn; các tiết khác dạy bình thường.` : "";
      const b = k.buoc.map((x) => `  ${x.ma} (${x.phut} phút): ${x.viec}${x.hd && o.che !== "1" ? `\n     tuongTac: ${JSON.stringify(x.hd)}` : ""}`).join("\n");
      return `KỊCH BẢN TIẾT HỌC: “${k.ten}” (giáo viên đã chọn, bắt buộc theo đúng chuỗi bước)${tiet}
Ý tưởng: ${k.ngan}
Học sinh làm: ${k.hs}
${b}
- Cả tiết xoay quanh MỘT câu hỏi lớn, ghi ở "kichBan": {"id":"${k.id}","ten":"${k.ten}","cauHoiLon":"…"}; sản phẩm của bước trước là nguyên liệu của bước sau.
- Chỉ điền nội dung vào chuỗi này, có thể co giãn mỗi bước 1–2 phút; Luyện tập, Vận dụng đặt sau chuỗi (nếu tiết này là tiết cuối) và lấy chính sản phẩm của học sinh làm chất liệu.`;
    }
  };
  L360.KichBan = KichBan;
})();
