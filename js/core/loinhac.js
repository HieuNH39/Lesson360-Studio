/* Lời nhắc soạn bài cho trợ lý AI. Hai chế độ:
   – "nhanh": một lượt, ra đủ giáo án + trang chiếu + hoạt động;
   – "ki": hai lượt. Lượt 1 chỉ giáo án (đủ sâu để dạy); lượt 2 (từng tiết) trang chiếu, hoạt động, tự soát; ghép theo mã nhiệm vụ.
   Danh sách khối, hoạt động lấy từ những gì ứng dụng thật sự dựng được (L360.blocks.kinds, L360.types). */
(function () {
  const L360 = window.L360;
  const arr = (x) => (Array.isArray(x) ? x : x == null || x === "" ? [] : [x]);
  // In JSON gọn: nút ngắn nằm trọn một dòng để lời nhắc không dài vô ích.
  const gonJson = (x, lui = "") => {
    const s = JSON.stringify(x);
    if (x === null || typeof x !== "object" || s.length + lui.length <= 150) return s;
    const trong = lui + " ";
    const con = Array.isArray(x) ? x.map((v) => trong + gonJson(v, trong)) : Object.entries(x).filter(([, v]) => v !== undefined).map(([k, v]) => `${trong}${JSON.stringify(k)}: ${gonJson(v, trong)}`);
    return `${Array.isArray(x) ? "[" : "{"}\n${con.join(",\n")}\n${lui}${Array.isArray(x) ? "]" : "}"}`;
  };

  /* ---------- Khuôn khối (một dòng mỗi khối) ---------- */
  const KHOI = {
    text: '{"kind":"text","md":"đoạn ngắn; dòng bắt đầu bằng - là gạch đầu dòng; **đậm**"}',
    image: '{"kind":"image","commons":"File:Tên tệp chính xác.jpg","src":"","alt":"ảnh phải thể hiện gì","query":"từ khoá tiếng Anh","caption":"tên ảnh ≤ 8 chữ"}',
    gallery: '{"kind":"gallery","images":[2–4 khối image]}',
    timeline: '{"kind":"timeline","items":[{"time":"mốc","label":"sự kiện","desc":"ngắn"}]} (3–7 mốc)',
    mindmap: '{"kind":"mindmap","center":"≤ 6 chữ","branches":[{"label":"nhánh ≤ 5 chữ","items":["từ khoá ≤ 8 chữ"]}]} (3–6 nhánh, mỗi nhánh 1–3 ý)',
    compare: '{"kind":"compare","columns":["Tiêu chí","A","B"],"rows":[["…","…","…"]],"che":true} ("che": true khi học sinh phải tự điền trước, giáo viên mở từng hàng)',
    flow: '{"kind":"flow","steps":[{"label":"bước","desc":"ngắn"}]} (diễn biến, nguyên nhân – kết quả)',
    cycle: '{"kind":"cycle","center":"…","items":["…"]}',
    venn: '{"kind":"venn","left":"A","leftItems":["…"],"right":"B","rightItems":["…"],"both":["điểm chung"]}',
    pyramid: '{"kind":"pyramid","items":[{"label":"tầng trên cùng","desc":"ngắn"}]}',
    stats: '{"kind":"stats","items":[{"value":"số liệu có nguồn","label":"ý nghĩa"}]}',
    quote: '{"kind":"quote","text":"trích ngắn","source":"nguồn"}',
    keyterms: '{"kind":"keyterms","items":[{"term":"thuật ngữ","def":"giải thích"}]}',
    question: '{"kind":"question","text":"câu hỏi cho cả lớp","dap":"đáp án, hiện khi giáo viên bấm"}',
    cards: '{"kind":"cards","items":[{"title":"…","text":"…"}]} (2–6 thẻ)',
    video: '{"kind":"video","edu":"mã trong danh sách video ở trên"} hoặc {"kind":"video","url":"https://www.youtube.com/watch?v=…","start":0,"end":90,"caption":"tên video – kênh"} (chỉ khi chắc video có thật)',
    map: '{"kind":"map","query":"từ khoá bản đồ tiếng Anh","caption":"…"} (chỉ khi cần bản đồ có sẵn)',
    formula: '{"kind":"formula","tex":["công thức, không cần dấu $"],"items":[{"k":"$kí hiệu$","v":"ý nghĩa (đơn vị)"}],"note":"điều kiện áp dụng"}',
    steps: '{"kind":"steps","title":"…","de":"yêu cầu","items":["bước 1","bước 2"],"kq":"kết quả"} (thao tác, quy trình 3–6 bước)',
    chart: '{"kind":"chart","type":"bar|line|pie","title":"…","labels":["2010","2020"],"series":[{"name":"…","values":[số,số]}],"unit":"đơn vị","source":"SGK trang …"} (chỉ khi trục ngang là năm, vùng, nhóm; trục số thì dùng dothi)',
    experiment: '{"kind":"experiment","title":"Thí nghiệm 1. …","tools":["…"],"steps":["…"],"observe":"quan sát gì, trả lời câu nào","safety":"…"}',
    passage: '{"kind":"passage","title":"…","text":"ngữ liệu, tình huống ≤ 90 chữ","source":"nguồn"}',
    dialogue: '{"kind":"dialogue","lines":[{"who":"Mai","text":"…"}]} (4–8 lượt)',
    vocab: '{"kind":"vocab","items":[{"word":"…","ipa":"/…/","pos":"n","mean":"nghĩa","ex":"câu ví dụ"}]} (4–8 từ)',
    code: '{"kind":"code","lang":"Python","text":"mã, xuống dòng bằng \\n","out":"kết quả"} (≤ 14 dòng)',
    hinhve: '{"kind":"hinhve","khung":[0,0,10,7],"diem":{"A":[3.6,6.5],"B":[0.8,0.8],"C":[9.3,0.8],"B\'":{"tren":["A","B"],"ti":"2/3"},"C\'":{"qua":"B\'","songsong":["B","C"],"cat":["A","C"]}},"doan":[["A","B"],["B","C"],["A","C"],{"d":["B\'","C\'"],"mau":2}],"nhan":[{"d":["A","B\'"],"chu":"4 cm"}],"kihieu":[{"songsong":[["B\'","C\'"],["B","C"]]}],"hoi":"…","dap":"…"} — điểm phụ khai theo quan hệ: tren/ti, giua, chan/xuong (chân đường vuông góc), giao, qua/songsong/cat, trongtam, ngoaitiep, noitiep, tron/goc, doixung/qua; thêm được "tron":[{"tam":"O","qua":"A"}], "vecto":[{"tu":"O","den":[3,5],"chu":"$\\\\vec{F}$"}], "to":[{"d":["A","B","C"]}]; "kihieu": vuong [A,H,B] (đỉnh ở giữa), goc, bang, songsong; độ dài ghi trên hình phải đúng tỉ lệ với toạ độ',
    dothi: '{"kind":"dothi","title":"…","x":{"ten":"t²","donvi":"s²"},"y":{"ten":"d","donvi":"m"},"day":[{"ten":"Số đo","kieu":"diem","diem":[[0,0],[0.01,0.049]]}],"khop":"qua-goc|thang|cong","ham":[{"bt":"x^2-2*x-3","ten":"$y=x^2-2x-3$","tu":-2,"den":4}],"danhdau":[{"diem":[1,-4],"chu":"đỉnh I"}],"hoi":"…","dap":"…"} (dùng "day" cho số đo, "ham" cho hàm số)',
    luocdo: '{"kind":"luocdo","nen":"viet-nam|bac-bo|trung-bo|nam-bo|dong-nam-a|dong-a|chau-a|chau-au|the-gioi|so-do","title":"…","diem":[{"ten":"Phú Xuân","kieu":"thanh","nay":"TP. Huế"}],"mui":[{"tu":"Quy Nhơn","den":"Phú Xuân","phe":"ta","duong":"thuy","moc":"5–1786","chu":"Nguyễn Huệ"}],"vung":[{"ten":"Đàng Trong","tinh":["…"]}],"phe":{"ta":"Quân Tây Sơn","dich":"Quân Xiêm"},"hoi":"…","dap":"…"} — ghi TÊN địa danh, máy tự tra toạ độ, KHÔNG đoán x, y; trận đánh hẹp, khúc sông dùng nen "so-do": mỗi điểm có "o":[x%,y%]; có sông thì khai "song":[{"d":[[-4,52],[30,48],[65,50],[104,44]],"rong":26,"ten":"Sông Tiền"}] (d đi suốt từ mép này sang mép kia, rong là % chiều cao; rạch nhỏ là một dòng nữa, rong 5), cù lao là điểm "kieu":"culao"',
    hatvimo: '{"kind":"hatvimo","trangthai":[{"ten":"Ban đầu","hat":{"N2":4,"H2":12}},{"ten":"Cân bằng","hat":{"N2":2,"H2":6,"NH3":4}}],"hoi":"…","dap":"…"} (số nguyên tử mỗi loại phải bảo toàn)',
    bangsolieu: '{"kind":"bangsolieu","title":"…","cot":[{"ten":"Lần"},{"ten":"t","donvi":"s"},{"ten":"t²","donvi":"s²","tinh":"[t]^2","le":4}],"dong":[["1",0.1,null]],"che":"cot:2","nguon":"…","bieudo":{"loai":"cot|duong|tron","x":0,"y":[1]},"yeuCau":["Tính …","Nhận xét …"],"dap":["…","…"]} ("tinh": máy tính cột; "che": ô học sinh tự điền)',
    loigiai: '{"kind":"loigiai","title":"Ví dụ 1","de":"đề bài","hinh":{khối hinhve hoặc dothi},"cach":[{"ten":"Cách 1","buoc":[{"lam":"biến đổi","vi":"căn cứ: định lí, công thức nào"}],"kq":"đáp số"}],"saiLam":{"loiGiai":["dòng 1","dòng 2 (sai)"],"dongSai":1,"vi":"vì sao sai","sua":"sửa thế nào"}}',
    tulieu: '{"kind":"tulieu","text":"trích ngắn ≤ 80 chữ","nguon":"tác giả, tác phẩm – SGK trang …","giaiNghia":[["từ khó","nghĩa"]],"hoi":[{"q":"câu hỏi khai thác","dap":"đáp án"}]} (2–3 câu hỏi)',
    docvan: '{"kind":"docvan","title":"…","tacgia":"…","cot":[{"ten":"Phiên âm","dong":["…"]},{"ten":"Dịch thơ","dong":["…"]}],"danhDau":[{"chu":"cụm từ có trong bài","loai":"tu-ngu|hinh-anh|bien-phap|nhip-van","giai":"tác dụng"}],"hoi":[{"q":"…","dap":"…"}],"nguon":"SGK trang …"} (một cột thì dùng "dong":[…]; mỗi trang 4–8 dòng)',
    mach: '{"kind":"mach","nguon":{"loai":"pin","tri":"6 V"},"noi":["K","A",{"songsong":[["R1"],["R2","Đ"]]}],"linhkien":{"K":{"loai":"khoa","dong":true},"A":{"loai":"ampe"},"R1":{"loai":"dientro","tri":"10 Ω"},"Đ":{"loai":"den"}},"von":[{"o":"R1","ten":"V"}],"hoi":"…","dap":"…"}',
    luudo: '{"kind":"luudo","nut":[{"id":"a","loai":"batdau","chu":"Bắt đầu"},{"id":"b","loai":"nhap","chu":"Nhập n"},{"id":"c","loai":"dieukien","chu":"n > 0?"}],"noi":[["a","b"],["b","c"],["c","d","Đúng"]]} (loai: batdau, ketthuc, nhap, xuat, xuli, dieukien)',
    hinhchuthich: '{"kind":"hinhchuthich","commons":"File:….svg","query":"animal cell diagram","diem":[{"x":42,"y":37,"ten":"Nhân tế bào","vaitro":"…"}],"hoi":"…"} (x, y là % trên ảnh; chỉ dùng khi chắc tệp ảnh)',
    cochet: '{"kind":"cochet","noi":"nơi diễn ra","vao":["chất vào"],"ra":["chất ra"],"giaidoan":[{"ten":"…","dienbien":"…","thaydoi":"…","giunguyen":"…"}]} (3–6 giai đoạn)',
    sodolai: '{"kind":"sodolai","gen":[{"kh":"A","troi":"hạt vàng","lan":"hạt xanh"}],"p":["Aa","Aa"],"hoi":"…"} (máy tự tính giao tử, tỉ lệ)',
    chaytungbuoc: '{"kind":"chaytungbuoc","lang":"Python","text":"mã","bien":["i","s"],"vet":[{"dong":1,"gt":["","0"]}],"out":"…","thu":[{"vao":"5","ra":"15","y":"trường hợp biên"}]}',
    dieuluat: '{"kind":"dieuluat","vanBan":"Luật …","nam":"…","dieu":"Điều …, khoản …","trich":"trích ngắn"}',
    latcat: '{"kind":"latcat","x":"km","y":"m","diem":[[0,20],[50,3143]],"nhan":[{"x":50,"chu":"Phan-xi-păng"}]}',
    nghe: '{"kind":"nghe","title":"…","loi":[{"who":"Mai","text":"…"}],"hoi":[{"q":"…","dap":"…"}]} (lời thoại tự che đến khi giáo viên mở)',
    khungnoi: '{"kind":"khungnoi","mau":["My hometown is famous for ___."],"tu":["handicraft","festival"],"moDan":true}',
    dongtac: '{"kind":"dongtac","ten":"…","buoc":[{"nhip":"1","tt":"tư thế tay, chân"}],"sai":[{"loi":"…","sua":"…"}],"luong":{"lan":8,"to":3,"nghi":60}}',
    santap: '{"kind":"santap","mau":"trong|cau-long|bong-ro|bong-da|bong-chuyen|duong-chay|doi-hinh","vat":[{"loai":"hs","x":20,"y":40},{"loai":"coc","x":50,"y":50}],"duong":[{"tu":[20,40],"den":[60,40],"loai":"chay"}]} (x, y theo %)',
    tiettau: '{"kind":"tiettau","nhip":"2/4","o":[["d","d"],["mm","d"],["t"]],"layDa":1} (t trắng, d đen, m móc đơn, mm hai móc đơn, l lặng đen; mỗi mảng con là một ô nhịp đủ phách)',
    khuongnhac: '{"kind":"khuongnhac","khoa":"sol","nhip":"2/4","o":[["C4:d","E4:d"],["G4:t"]],"ten":true} (C4 là Đô; sau dấu hai chấm là trường độ như tiettau)',
    lienket: '{"kind":"lienket","title":"Mở rộng","items":[{"ten":"…","url":"https://…","mota":"…"}]}'
  };
  const CHUNG = ["text", "image", "question", "compare", "mindmap", "flow", "timeline", "cards", "keyterms", "video"];

  /* ---------- Khuôn hoạt động ---------- */
  const HD = {
    poll2: 'Dự đoán, học từ bạn hai vòng: {"type":"poll2","question":"câu hay nhầm","options":["…","…"],"answer":0,"explain":"…"} (thăm dò ý kiến thì bỏ "answer")',
    quiz: 'Trò chơi câu hỏi: {"type":"quiz","mode":"puzzle|gift|rcv","title":"…","questions":[…]} (puzzle: mảnh ghép bí ẩn, thêm "keyword","keyClue","query"; gift: hộp quà; rcv: rung chuông vàng, thêm "timer":20; bỏ "mode" là trắc nghiệm thường)',
    text: 'Viết ngắn, thông điệp, phiếu thoát: {"type":"text","question":"…","maxWords":40,"placeholder":"câu mở đầu","sample":"gợi ý đáp án","selfAssess":true,"askDoubt":true}',
    cards: 'Chọn thẻ, nêu giả thuyết: {"type":"cards","question":"…","cards":["thẻ 1","thẻ 2"],"maxPick":2,"textPrompt":"Vì sao em chọn?","conclusion":"…"}',
    stance: 'Bày tỏ quan điểm: {"type":"stance","question":"Nhận định …","options":["Đồng ý","Phân vân","Không đồng ý"],"reasonPrompt":"Vì sao?","conclusion":"GV chốt"}',
    match: 'Ghép nối: {"type":"match","question":"…","pairs":[{"left":"…","right":"…"}],"explain":"…"}',
    order: 'Sắp xếp: {"type":"order","question":"…","items":["theo thứ tự ĐÚNG, không ghi số, không lộ năm"],"explain":"…"}',
    groupwork: 'Hồ sơ nhóm phân vai (tối đa 1 lần cả bài): {"type":"groupwork","task":"…","roles":["Thư kí","Người đọc tư liệu","Người kiểm chứng","Người thuyết minh"],"fields":[{"key":"A","label":"…","goiY":"đáp án cho GV"}],"resources":[{"title":"Tư liệu nhóm 1","body":"80–120 chữ","for":[1]}]} (mỗi nhóm một mảnh kiến thức khác nhau)',
    expo: 'Triển lãm, chấm chéo (đi ngay sau groupwork): {"type":"expo","perGroupSec":120,"criteria":["Đúng, đủ","Có dẫn chứng","Trình bày rõ"],"askQuestion":true}',
    auction: 'Đấu giá của nhóm: {"type":"auction","question":"…","items":[{"title":"Lô 01. …","text":"câu đố gợi tò mò"}],"budget":1000,"min":100,"stepBy":50,"truongNhom":true}',
    crossword: 'Ô chữ: {"type":"crossword","keyword":"TUKHOA","keyClue":"…","rows":[{"answer":"VIETHOA","clue":"… (7 chữ cái)"}]} (viết hoa không dấu; hàng thứ i chứa chữ thứ i của từ khoá)',
    flash: 'Thẻ ghi nhớ lật: {"type":"flash","question":"…","pairs":[{"left":"mặt trước","right":"mặt sau"}]}',
    wheel: 'Vòng quay: {"type":"wheel","question":"…","items":["ô ≤ 14 kí tự"]} (4–8 ô)',
    kwl: 'KWL: {"type":"kwl","question":"Chủ đề …","stage":"kw"} ở Mở đầu và {"type":"kwl","question":"…","stage":"l"} ở cuối giờ',
    video: 'Video có câu hỏi: {"type":"video","source":{"edu":"mã video"},"questions":[{"t":30,"kind":"mcq","q":"…","options":["…"],"answer":0}]} (t: giây dừng lại hỏi)',
    cungdo: 'Cả lớp cùng đo: {"type":"cungdo","question":"…","x":{"ten":"t²","donvi":"s²"},"y":{"ten":"d","donvi":"m"},"soDong":3,"khop":"qua-goc","conclusion":"…"} (mỗi nhóm nhập số đo, màn chiếu vẽ chung một đồ thị)',
    timloi: 'Tìm bước sai: {"type":"timloi","question":"…","dong":["bước 1","bước 2"],"sai":1,"sua":"…","explain":"…"}',
    keohinh: 'Kéo điểm trên hình: {"type":"keohinh","question":"Kéo B\' và quan sát hai tỉ số","hinh":{khối hinhve},"keo":"B\'","tren":["A","B"],"do":[{"ten":"AB\'/AB","bt":"d(A,B\')/d(A,B)"}],"conclusion":"…"}',
    bangkiem: 'Bảng kiểm: {"type":"bangkiem","question":"…","tieuChi":["…"],"muc":["Chưa đạt","Đạt","Tốt"],"ai":"minh|ban"}',
    matran: 'Ma trận 2 × 2 (không đáp án): {"type":"matran","question":"…","trucX":["Gấp","Chưa gấp"],"trucY":["Quan trọng","Ít quan trọng"],"viec":["…"]}',
    kehoach: 'Kế hoạch, cam kết cá nhân (chỉ em và giáo viên thấy): {"type":"kehoach","question":"…","o":[{"nhan":"Mục tiêu","mau":"Nếu … thì …"}],"rieng":true}',
    tinhhuong: 'Tình huống rẽ nhánh: {"type":"tinhhuong","ke":"…","chon":[{"viec":"cách xử lí","heQua":"…","nhanXet":"…"}],"conclusion":"…"} (3 cách trở lên)',
    gannhan: 'Gắn tên lên hình: {"type":"gannhan","question":"…","hinh":{khối hinhchuthich}}',
    canbang: 'Cân bằng phương trình: {"type":"canbang","question":"…","ve":[["N2","H2"],["NH3"]],"heso":[[1,3],[2]]}',
    gonhip: 'Gõ nhịp theo mẫu: {"type":"gonhip","question":"…","mau":{khối tiettau},"tocdo":72}'
  };
  const HD_CHUNG = ["poll2", "quiz", "text", "cards", "stance", "match", "order", "groupwork", "expo", "auction", "crossword", "flash", "wheel", "kwl"];

  // Khối, hoạt động ứng dụng đang dựng được.
  const coKhoi = (k) => !L360.blocks || !L360.blocks.kinds || L360.blocks.kinds.some((x) => x[0] === k) || !!(L360.KhoiHinh && L360.KhoiHinh.co && L360.KhoiHinh.co(k));
  const coHd = (t) => !L360.types || !!L360.types[t];
  // Khối dự phòng khi bản đang chạy chưa vẽ được khối mới.
  const THAY = { loigiai: "steps", tulieu: "quote", docvan: "passage", luocdo: "map", bangsolieu: "chart", dothi: "chart", luudo: "flow", cochet: "flow", hinhchuthich: "image", dieuluat: "quote", dongtac: "steps", nghe: "dialogue", chaytungbuoc: "code" };
  function khoiMon(mon) {
    const m = L360.Mon && L360.Mon.get(mon);
    const t = m ? m.khoi : "";
    const rieng = Object.keys(KHOI).filter((k) => !CHUNG.includes(k) && new RegExp("\\b" + k + "\\b").test(t));
    const out = [];
    const them = (k) => {
      const x = coKhoi(k) ? k : THAY[k] && coKhoi(THAY[k]) ? THAY[k] : "";
      if (x && !out.includes(x)) out.push(x);
    };
    rieng.forEach(them);
    const n = out.length;
    CHUNG.forEach(them);
    return { rieng: out.slice(0, n), chung: out.slice(n) };
  }
  function hdMon(mon, o = {}) {
    const q = L360.Mon ? L360.Mon.quyTac(mon) : { hd: [] };
    const kb = o.kichBan && L360.KichBan ? (L360.KichBan.get(o.kichBan) || {}).can || [] : [];
    const uu = [...new Set(kb.concat(q.hd))].filter((t) => HD[t] && coHd(t));
    if (o.video && coHd("video")) uu.push("video");
    const khac = q.may === false ? [] : HD_CHUNG.filter((t) => !uu.includes(t) && coHd(t));
    return { uu, khac };
  }

  /* ---------- Các đoạn dùng chung ---------- */
  const tenBai = (b) => {
    const ten = String((b && b.ten) || "").trim();
    if (!b || !b.so || /^(bài|chủ đề|chuyên đề|unit|tiết)\s*[\dIVX]/i.test(ten)) return ten;
    return `${/^(CĐ|Chủ đề|Unit)/i.test(b.so) ? b.so : "Bài " + b.so}. ${ten}`;
  };
  function nlai(g) {
    const D = window.L360_NLAI;
    if (!D || !D.yccd) return [];
    return Object.entries(D.yccd)
      .filter(([k]) => k.split(".")[0] === String(g))
      .map(([ma, nd]) => ({ ma, nd, nl: { A: "NLa", B: "NLb", C: "NLc", D: "NLd" }[ma.split(".")[1][0]], mr: /MR/.test(ma) }));
  }
  function thongTin(o, c) {
    const { ten, grade, cfg } = c;
    const phut = o.duration || 45;
    const ct = arr(o.chiTiet).filter(Boolean);
    const nd = [...new Set(ct.map((t) => String(t.noiDung || "").trim()).filter(Boolean))];
    const chung = nd.length === 1 && ct.length > 1 ? nd[0] : "";
    const tietDong = ct
      .map((t, i) => {
        const x = [t.ten ? `“${String(t.ten).trim()}”` : "", !chung && t.noiDung ? String(t.noiDung).trim() : ""].filter(Boolean).join(" – ");
        return x || t.so ? `  + Tiết ${t.thu || i + 1}${t.so ? ` (PPCT ${t.so}${t.tuan ? `, tuần ${t.tuan}` : ""})` : ""}${x ? ": " + x : ""}` : "";
      })
      .filter(Boolean);
    const vids = arr(o.videos).filter(Boolean);
    return `THÔNG TIN BÀI
- Môn: ${ten || "(theo SGK)"}; lớp ${grade}; bài: ${tenBai(o.bai)}${o.bai && o.bai.trang ? ` (SGK trang ${o.bai.trang})` : ""}${o.chuDe ? `; thuộc: ${o.chuDe}` : ""}.
- Số tiết phải soạn: ${o.tong || 1}, mỗi tiết ${phut} phút${o.ppct ? `; tiết theo PPCT: ${o.ppct}` : ""}${o.tuan ? `; tuần: ${o.tuan}` : ""}.${tietDong.length ? `\n- Từng tiết theo Phụ lục 1 của tổ (soạn ĐÚNG văn bản, nội dung này, không lấy nội dung tiết khác):\n${tietDong.join("\n")}` : ""}${chung ? `\n- Yêu cầu cần đạt ghi trong Phụ lục 1 cho cả chủ đề (chọn phần thuộc tiết đang soạn): ${chung}` : ""}${arr(o.nlsPl).length || arr(o.aiPl).length ? `\n- Phụ lục 1 của tổ đã ghi ${[arr(o.nlsPl).length ? `mã năng lực số ${o.nlsPl.join(", ")}` : "", arr(o.aiPl).length ? `năng lực AI ${o.aiPl.join(", ")}` : ""].filter(Boolean).join("; ")}: giáo án phải dùng các mã này, thêm nhiều nhất 1–2 mã khác nếu bài thật sự có.` : ""}${o.noiDung ? `\n- Nội dung giáo viên yêu cầu: ${o.noiDung}` : ""}${vids.length ? `\n- Video có sẵn đúng bài này (dùng đúng mã, chọn 1–2 video, kèm 2 câu hỏi khi xem):\n${vids.map((v) => `  + ${v.ma} – ${v.ten}${v.sec ? ` (${v.sec} giây)` : ""}`).join("\n")}` : ""}
- Lớp khoảng ${o.size || 35} học sinh, ${o.groups || 4} nhóm, trình độ không đều${c.q.may === false ? "; học ngoài sân, học sinh không dùng máy." : "; mỗi em một laptop hoặc iPad mở Lesson 360° Studio, giáo viên điều khiển, màn chiếu hiện kết quả cả lớp."}`;
  }
  const phaText = (q) => q.pha;

  function quyTacGiaoAn(o, c) {
    const { q, lv, dac, grade } = c;
    const K = L360.Khbd;
    const ki = o.cheDo === "ki1";
    const [p1, p2, p3, p4] = phaText(q);
    const phut = o.duration || 45;
    const ai = nlai(grade);
    const cau = q.cau[1] && !q.cau[0] ? `chủ yếu luyện bằng việc làm, vận động, biểu diễn; nhiều nhất ${q.cau[1]} câu hỏi ngắn, có đáp án và lời giải ở "explain"` : q.cau[1] ? `${q.cau[0]}–${q.cau[1]} câu, tăng dần nhận biết → thông hiểu → vận dụng${q.cau[1] >= 5 ? ", ít nhất 2 dạng" : ""}; mỗi câu có đáp án và lời giải đầy đủ ở "explain"` : "KHÔNG có câu hỏi chấm đúng – sai";
    return `CÁCH DẠY VÀ CÁCH VIẾT GIÁO ÁN
1. HỌC SINH LÀM TRƯỚC, GIÁO VIÊN CHỐT SAU. Trong mỗi mục: tình huống, câu hỏi → học sinh dự đoán, đọc, đo, thử, tranh luận → báo cáo → cuối cùng mới chốt. Định nghĩa, định lí, công thức, đáp án, kết cục KHÔNG xuất hiện ở bất kì chỗ nào trước lúc học sinh khám phá.
2. Cấu trúc cả bài: đúng 1 ${p1} (tiết đầu), phần ${p2} chia mục 2.1, 2.2… theo mục của SGK, đúng 1 ${p3} và 1 ${p4} (tiết cuối). Tối đa 1 việc nhóm cho cả bài; còn lại là cá nhân, cặp đôi. Tiết 2 trở đi mở bằng một câu "noiBai" nối với tiết trước.
3. Thời gian: cộng "phut" của mọi hoạt động, nhiệm vụ và chốt trong MỘT tiết phải đúng ${phut}. Đừng ghi số phút, số trang chiếu vào câu chữ.
4. Mỗi nhiệm vụ có mã "ma" (KD; 2.1.1, 2.1.2, 2.2.1…; LT; VD) và đủ 4 bước:
   - Bước 1 (mảng): GV giao việc bằng câu nói thật, có câu hỏi cụ thể trong ngoặc kép.
   - Bước 2 (mảng): HS làm gì, sản phẩm gì; GV gỡ khó cho HS chậm bằng câu hỏi nào, giao thêm gì cho HS khá.
   - Bước 3 (mảng): ai báo cáo, bằng cách nào; câu hỏi để lớp phản biện.
   - Bước 4 là ĐỐI TƯỢNG đủ bốn phần:
     "duKien": chỗ học sinh hay vướng, hay nhầm và cách gỡ (1–2 câu);
     "chot": giáo viên chốt kiến thức, ${ki ? "2 đoạn, 120–180 chữ" : "80–130 chữ"}: trả lời đúng câu hỏi ở Bước 1, giải thích VÌ SAO, nối với điều đã học;
     "loiGiang": ${ki ? "60–100" : "40–70"} chữ văn nói, có hình ảnh gần gũi với học sinh, thầy cô đọc lên dùng được ngay;
     "chuyenY": một câu hỏi mở sang nhiệm vụ sau.
5. Mỗi mục 2.x có "mucTieu", "noiDung", "sanPham" riêng; "sanPham" ghi ĐÁP ÁN cụ thể của từng nhiệm vụ, không viết chung chung kiểu “câu trả lời của HS”; với câu trắc nghiệm ghi NỘI DUNG đáp án, không ghi chữ cái A, B, C, D (ứng dụng xáo thứ tự phương án).${ki ? ' Nhiệm vụ khó có thêm "khoKhan": [{"loi":"lỗi hay mắc","hoi":"câu hỏi gỡ"}] và "phanHoa": {"yeu":"…","kha":"…","gioi":"…"}.' : ""}
6. Cuối mỗi mục có "chot" (học sinh ghi vở): bảng 2 cột, cột trái là ý, cột phải là nội dung ngắn; tối đa 4 dòng, mỗi dòng ≤ 25 chữ.
7. ${p3}: ${cau}.${q.diem ? "" : " Không chấm điểm, không xếp hạng."} ${p4}: việc thật, làm được, có tiêu chí; có thể giao về nhà.
8. Năng lực số (TT 02/2025/TT-BGDĐT): chọn 2–4 năng lực thành phần THẬT SỰ có trong bài, mức ${K.LEVEL_NAME[lv]}, mã dạng "1.1.${lv}a"; mỗi mã khai ở mục tiêu phải có biểu hiện ("nls") ở một nhiệm vụ. Danh mục:
${K.NLS.map((d) => `   ${d.items.map(([a, b]) => `${a} ${b}`).join("; ")}`).join("\n")}
9. Năng lực AI (QĐ 2422/QĐ-BGDĐT): chọn 1–2 yêu cầu cần đạt hợp với hoạt động thật của tiết, "code" lấy ĐÚNG trong danh sách lớp ${grade} dưới đây (NLa ← A, NLb ← B, NLc ← C, NLd ← D), "nd" ghi học sinh làm gì:
   ${ai.map((x) => `${x.ma} ${x.nd}`).join("; ") || "(để trống nếu không có)"}
10. Mỗi tiết có "veNha": {"tasks": việc cụ thể, đo được, "prepare": đọc trước mục nào, trả lời câu hỏi nào}. Mỗi phiếu học tập nằm đủ trong "phuLuc" (bảng trống, đáp án hoặc tiêu chí).
11. Chính xác theo SGK; không bịa số liệu, năm, tên riêng, trích dẫn, đường dẫn. Khách quan, đúng chủ trương của Đảng, pháp luật Nhà nước; tên tỉnh, xã theo đơn vị hành chính từ 01/7/2025. TUYỆT ĐỐI không ghi “[GV kiểm tra]” hay lời nhắc giáo viên vào nội dung: chỗ chưa chắc thì viết phương án hợp lí nhất và nêu trong mảng "canKiemTra" ở cấp bài, ví dụ "Nhiệm vụ 2.1.2: đối chiếu số quân với SGK trang 37".
12. Văn phong tự nhiên, câu ngắn, bắt đầu bằng "GV …", "HS …"; in đậm từ **không** trong câu hỏi phủ định; sách gọi là “SGK ${c.sach} ${grade}”; không nhắc tới trợ lý AI đã soạn bài.
13. Mục tiêu: kiến thức viết bằng động từ đo được, bám yêu cầu cần đạt; năng lực chung (${K.CHUNG.join(", ")}); ${dac.ten.toLowerCase()}${dac.items.length ? ` (${dac.items.join(", ")})` : ""}; phẩm chất: chỉ nêu điều bài thật sự rèn được.`;
  }

  function quyTacChieu(o, c) {
    const { q, mon } = c;
    const k = khoiMon(mon);
    const h = hdMon(mon, { kichBan: o.kichBan, video: arr(o.videos).length > 0 });
    const vd = L360.Mon ? L360.Mon.viDu(mon) : {};
    const A = L360.Architect || {};
    const g = q.may === false;
    // Bài nhiều tiết: tính theo từng tiết, không tính cả bài.
    const nhieu = (Number(o.tong) || 1) > 1 || o.motTiet;
    const tro = nhieu ? [Math.max(1, Math.min(2, q.tro[0])), Math.min(3, q.tro[1])] : q.tro;
    const n0 = 14;
    return `TRANG CHIẾU VÀ HOẠT ĐỘNG TRÊN MÁY
${n0}. "trinhChieu": ${q.trang}. Thứ tự trang là thứ tự dạy; ứng dụng giữ nguyên. Mỗi trang MỘT ý, khoảng 45–70 chữ, chữ phải đọc được từ cuối lớp. "tieuDe" là câu hoặc cụm từ có nội dung (“${vd.tieuDe}”), không đặt “Nhiệm vụ 1”.
${n0 + 1}. Trang nào cũng có thứ để NHÌN và để LÀM: hình, lược đồ, đồ thị, bảng, tư liệu của chính nội dung đó${["toan", "vat-li", "hoa-hoc", "sinh-hoc", "khtn", "tin-hoc", "cong-nghe"].includes(mon) ? ". Khai dữ liệu để máy vẽ, KHÔNG tả hình bằng lời; ảnh chụp chỉ dùng khi học sinh phải quan sát nó" : "; ảnh phải đúng sự kiện, tác phẩm, địa danh, không dùng ảnh trang trí"}. Hai trang liền nhau không cùng một kiểu khối.
${n0 + 2}. "loiGiang" của mỗi trang: {"giang":"lời nói 2–4 câu","hoi":"câu hỏi dẫn dắt","chot":"đáp án ngắn","thaoTac":"bấm gì, lúc nào"}; chỉ giáo viên thấy. Đáp án của câu hỏi trên trang đặt trong "dap" để giáo viên bấm mới hiện.
${n0 + 3}. Khối dùng được trong "blocks" (đúng tên trường; khối lạ sẽ bị báo lỗi):
${k.rieng.length ? `   Ưu tiên cho môn này:\n${k.rieng.map((x) => "   - " + KHOI[x]).join("\n")}\n   Dùng chung:\n` : ""}${k.chung.map((x) => "   - " + KHOI[x]).join("\n")}
   Ảnh: chỉ ghi "commons" khi chắc tệp có thật trên Wikimedia Commons; không chắc thì để trống và ghi "alt", "query" thật cụ thể. Không tạo trang tên bài, tên mục, ghi vở, về nhà: ứng dụng tự dựng.
${n0 + 4}. Câu hỏi trong "cauHoi" (của nhiệm vụ hoặc hoạt động ${q.pha[2].toLowerCase()}):
   - {"kind":"mcq","q":"…","options":["…","…","…","…"],"answer":0,"explain":"…"} — "answer" là SỐ thứ tự, 0 là phương án đầu; bốn phương án dài tương đương, chỉ một đúng, nhiễu là lỗi thật của học sinh; không ghi sẵn A, B, C, D.
   - {"kind":"tf","q":"đoạn dẫn","statements":[{"text":"…","answer":true},{"text":"…","answer":false}],"explain":"…"} — đúng 4 ý, không ghi sẵn a), b).
   - ${vd.short || '{"kind":"short","q":"…","answer":"đáp án ngắn","accept":["cách viết khác"],"explain":"…"}'} — câu số có "donvi", "tol" (sai số cho phép), câu dẫn nói rõ làm tròn đến đâu.
   - {"kind":"fill","q":"Điền vào chỗ trống.","text":"${String(vd.fill || "Câu có [[đáp án]].").replace(/"/g, "'")}","bank":["2–3 từ nhiễu"]}
   - {"kind":"sort","q":"Xếp vào đúng nhóm.","groups":["Nhóm 1","Nhóm 2"],"items":[{"text":"…","group":0}],"explain":"…"}
${n0 + 5}. ${g ? `Học sinh không dùng máy: "tuongTac" tối đa ${tro[1]} hoạt động, chỉ khi thật cần.` : `Hoạt động trên máy trong "tuongTac" của nhiệm vụ: ${nhieu ? "mỗi tiết" : "cả bài"} ${tro[0]}–${tro[1]} hoạt động khác kiểu; mỗi mục 2.x có ít nhất một việc CẢ LỚP trả lời trước khi chốt. Hoạt động khám phá, dự đoán ghi "dat":"truoc" để đứng TRƯỚC các trang của nhiệm vụ.`} Mỗi hoạt động có "title", "minutes" (nằm TRONG "phut" của nhiệm vụ), "instructions" (việc của học sinh, một câu) và "script": {"giang":"luật chơi và câu dẫn","hoi":"câu hỏi khi công bố kết quả","chot":"câu chốt"}${q.diem ? "" : ', "khongDiem": true'}.
${h.uu.length ? `   Ưu tiên cho môn này:\n${h.uu.map((t) => "   - " + HD[t]).join("\n")}\n` : ""}${h.khac.length ? `   Dùng khi hợp:\n${h.khac.map((t) => "   - " + HD[t]).join("\n")}\n` : ""}   Trường "type" chỉ nhận các tên trên; ghép nối, sắp xếp đặt trong "tuongTac", không đặt trong "cauHoi".`;
  }

  /* ---------- Khung JSON ---------- */
  const b4 = { duKien: "…", chot: "…", loiGiang: "…", chuyenY: "…?" };
  function khung(o, c) {
    const { q, lv, dac, cfg, grade, ten } = c;
    const K = L360.Khbd;
    const co2 = o.cheDo !== "ki1";
    const [p1, p2, p3, p4] = q.pha;
    const trang = (x) => (co2 ? x : {});
    const cau = q.cau[1] ? { cauHoi: [{ kind: "mcq", q: "…", options: ["…", "…", "…", "…"], answer: 2, explain: "lời giải" }] } : {};
    const kb = o.kichBan && L360.KichBan && L360.KichBan.get(o.kichBan);
    const ai = nlai(grade)[1] || { ma: "", nl: "NLa" };
    const ex = Object.assign(
      { schema: "l360-khbd/2" },
      kb ? { kichBan: { id: kb.id, ten: kb.ten, cauHoiLon: "…" } } : {},
      {
        tenBai: "BÀI … . TÊN BÀI VIẾT HOA",
        mon: ten || "",
        lop: String(grade),
        thoiGian: "… tiết (Tiết … theo PPCT – Tuần …)",
        mucTieu: {
          kienThuc: ["Nêu được …"],
          nangLucChung: [{ ten: K.CHUNG[0], nd: "biểu hiện cụ thể trong bài" }],
          dacThu: { ten: dac.ten, items: [{ ten: dac.items[0] || "…", nd: "…" }] },
          nls: { muc: K.LEVEL_NAME[lv], items: [{ ma: `1.1.${lv}a`, ten: "Duyệt, tìm kiếm và lọc dữ liệu, thông tin và nội dung số", nd: "HS …" }] },
          ai: [{ ma: ai.nl, code: ai.ma, nd: "HS …" }],
          phamChat: [{ ten: "Trách nhiệm", nd: "…" }]
        },
        thietBi: { giaoVien: ["…"], hocSinh: ["…"], hocLieuSo: [{ ten: "…", thoiLuong: "…", suDung: "…" }], moRong: [{ ten: "trang web có thật", url: "https://…" }] },
        tiet: [
          {
            ten: "TIẾT 1 (TIẾT … THEO PPCT)",
            hoatDong: [
              Object.assign(
                { ma: "KD", ten: `HOẠT ĐỘNG 1. ${p1}`, phut: 5, mucTieu: "…", noiDung: "…", sanPham: "…", buoc: [["GV …"], ["HS …"], ["…"], b4] },
                trang({ trinhChieu: [{ tieuDe: "…", loiGiang: { giang: "…", hoi: "…", chot: "…" }, blocks: [{ kind: "image", alt: "…", query: "…", caption: "…" }, { kind: "question", text: "…", dap: "…" }] }], tuongTac: [{ type: "poll2", title: "…", minutes: 2, instructions: "…", question: "…", options: ["…", "…"], script: { giang: "…", hoi: "…", chot: "…" } }] })
              ),
              {
                ten: `HOẠT ĐỘNG 2. ${p2}`,
                mucTieu: "…",
                muc: [
                  {
                    ma: "2.1",
                    ten: "2.1. Tên mục theo SGK",
                    mucTieu: "…",
                    noiDung: "…",
                    sanPham: ["Nhiệm vụ 1: đáp án cụ thể"],
                    nhiemVu: [Object.assign({ ma: "2.1.1", ten: "Nhiệm vụ 1. …", phut: 8, buoc: [["GV …"], ["HS …"], ["…"], b4], nls: [{ ma: `1.1.${lv}a`, nd: "HS …" }], ai: [] }, trang({ trinhChieu: ["…"], cauHoi: ["…"], tuongTac: ["…"] }))],
                    chot: { phut: 2, bang: { tieuDe: "1. …", dong: [["Ý", "nội dung ghi vở"]] } }
                  }
                ]
              },
              Object.assign({ ma: "LT", ten: `HOẠT ĐỘNG 3. ${p3}`, phut: 8, mucTieu: "…", noiDung: "…", sanPham: "…", buoc: [["…"], ["…"], ["…"], b4] }, cau),
              { ma: "VD", ten: `HOẠT ĐỘNG 4. ${p4}`, phut: 3, mucTieu: "…", noiDung: "…", sanPham: "…", buoc: [["…"], ["…"], ["…"], b4] }
            ],
            veNha: { tasks: ["…"], prepare: "…" }
          }
        ],
        phuLuc: [{ ten: "Phụ lục 1. Phiếu học tập số 1", moTa: "…", bang: { cot: ["…", "…"], dong: [["…", ""]] }, dapAn: { cot: ["…", "…"], dong: [["…", "…"]] } }],
        canKiemTra: ["…"]
      }
    );
    return gonJson(ex);
  }
  const traLoi = (them) => `ĐỊNH DẠNG TRẢ LỜI
Trả về DUY NHẤT một khối \`\`\`json … \`\`\` hợp lệ theo khung sau, giữ đúng tên trường, trường không dùng thì bỏ. Trong chuỗi dùng “ ” thay cho dấu ngoặc kép thẳng. Không giải thích ngoài khối JSON. Dài quá giới hạn thì cứ viết tới đâu dừng tới đó, tôi sẽ nhắn “viết tiếp”.${them || ""}`;

  function chung(o) {
    const cfg = L360.cfg || {};
    const K = L360.Khbd;
    const mon = o.subjectId || "";
    const grade = Number(o.grade) || 10;
    const ten = o.subject || (L360.Curr ? L360.Curr.subjectName(mon, grade) : "");
    const q = L360.Mon ? L360.Mon.quyTac(mon) : { cau: [6, 10], tro: [2, 4], trang: "1–3 trang mỗi nhiệm vụ", pha: ["MỞ ĐẦU (KHỞI ĐỘNG)", "HÌNH THÀNH KIẾN THỨC MỚI", "LUYỆN TẬP", "VẬN DỤNG"], diem: true, hd: [] };
    // Lịch sử, Địa lí THCS nằm chung một cuốn SGK.
    const sach = grade <= 9 && /^(lich-su|dia-li)$/.test(mon) ? "Lịch sử và Địa lí" : ten || "môn học";
    return { cfg, mon, grade, ten, sach, q, lv: K.NLS_LEVEL(grade), dac: K.DAC_THU[mon] || { ten: "Năng lực đặc thù", items: [] } };
  }
  const nguon = (o) =>
    o.source
      ? `GIÁO ÁN CÓ SẴN CỦA GIÁO VIÊN – chuyển ĐÚNG nội dung dưới đây sang khung JSON (giữ các hoạt động, câu hỏi, phần ghi bài; bổ sung phần còn thiếu theo quy tắc):\n"""\n${o.source}\n"""`
      : "TÀI LIỆU: nếu tôi đính kèm SGK hoặc giáo án cũ thì bám theo; không có thì soạn NGAY theo SGK và Chương trình GDPT 2018, không hỏi lại.";

  /* ---------- Lời nhắc lượt 1 hoặc một lượt ---------- */
  function tao(o = {}) {
    const c = chung(o);
    const ki = o.cheDo === "ki1";
    const kb = o.kichBan && L360.KichBan ? L360.KichBan.prompt(o.kichBan, { tong: Number(o.tong) || 1, che: ki ? "1" : "nhanh" }) : "";
    return `Bạn là tổ trưởng chuyên môn môn ${c.ten || "học"}, dạy giỏi nhiều năm, đang soạn một tiết dạy thật cho lớp ${c.grade} ở trường phổ thông Việt Nam.

NHIỆM VỤ${ki ? " (LƯỢT 1/2: GIÁO ÁN)" : ""}
${
      ki
        ? `Soạn trọn vẹn GIÁO ÁN của bài dưới đây, đủ sâu để một đồng nghiệp chưa đọc trước cũng dạy được ngay. Lượt này CHƯA viết trang chiếu, hoạt động trên máy: lượt sau tôi sẽ nhờ tiếp, ghép theo mã "ma" của từng nhiệm vụ. Dồn sức cho chất lượng chuyên môn, bốn phần của Bước 4 và đáp án.`
        : `Soạn trọn vẹn bài dưới đây trong MỘT khối JSON. Từ đó Lesson 360° Studio dựng cùng lúc: giáo án Word theo Phụ lục IV – Công văn 5512; bài giảng PowerPoint; tiết học tương tác trên máy học sinh. Ba thứ ghép với nhau theo từng nhiệm vụ, đúng thứ tự bạn viết.`
    }

${thongTin(o, c)}

${L360.Mon ? L360.Mon.prompt(c.mon, c.grade, c.ten) + "\n\n" : ""}${kb ? kb + "\n\n" : ""}${o.hoatDong ? `HOẠT ĐỘNG GIÁO VIÊN ĐÃ CHỌN (phải có đủ, đặt đúng pha):\n${o.hoatDong}\n\n` : ""}${quyTacGiaoAn(o, c)}
${ki ? "" : "\n" + quyTacChieu(o, c) + "\n"}${o.extra ? `\nYÊU CẦU THÊM CỦA GIÁO VIÊN (ưu tiên cao nhất): ${o.extra}\n` : ""}
${nguon(o)}

${traLoi()}
\`\`\`json
${khung(o, c)}
\`\`\`

TỰ SOÁT TRƯỚC KHI GỬI: tổng "phut" mỗi tiết đúng ${o.duration || 45}; đúng 1 khởi động, 1 luyện tập, 1 vận dụng cho cả bài; mỗi nhiệm vụ đủ 4 bước, Bước 4 đủ bốn phần; giải lại từng câu, từng phép tính, đáp án khớp phương án; kiến thức không lộ trước khi học sinh khám phá; ${ki ? "" : "mỗi trang có hình hoặc bảng; "}JSON đóng đủ ngoặc.`;
  }

  /* ---------- Lời nhắc lượt 2: trang chiếu + hoạt động + tự soát cho MỘT tiết ---------- */
  function luot2(o = {}) {
    const c = chung(o);
    const k = o.khbd;
    const ti = k.tiet[o.tietThu || 0];
    const n = (o.tietThu || 0) + 1;
    const K = L360.Khbd;
    const nv = K.dsNhiemVu(ti);
    const gon = (t, m) => {
      t = String(t || "").replace(/\*\*/g, "").replace(/\s+/g, " ").trim();
      return t.length > m ? t.slice(0, m).replace(/\s+\S*$/, "") + "…" : t;
    };
    const tom = nv
      .map((x) => {
        const v = x.x;
        const b = arr(v.buoc);
        return `[${x.ma}] ${x.ten} – ${v.phut || "?"} phút${x.muc ? ` (mục ${x.muc})` : ""}\n  Giao việc: ${gon(arr(b[0]).join(" "), 420)}\n  Chốt: ${gon((v.b4 && v.b4.chot) || arr(b[3]).join(" "), 420)}${arr(v.cauHoi).length ? `\n  Đã có ${v.cauHoi.length} câu hỏi ở lượt 1: ${v.cauHoi.map((q, i) => `(${i + 1}) ${gon(q.q || q.text, 110)}`).join(" ")}` : ""}`;
      })
      .join("\n");
    const kb = o.kichBan && L360.KichBan && (o.tietKB == null || o.tietKB === (o.tietThu || 0)) ? L360.KichBan.prompt(o.kichBan, { tong: 1, che: "2" }) : "";
    const ds = nv.map((x) => x.ma);
    const vd = {};
    ds.slice(0, 2).forEach((m, i) => (vd[m] = i ? { trinhChieu: ["…"], tuongTac: ["…"], cauHoi: ["…"] } : { trinhChieu: [{ tieuDe: "…", loiGiang: { giang: "…", hoi: "…", chot: "…", thaoTac: "…" }, blocks: [{ kind: "…" }], canKiemTra: ["…"] }], tuongTac: [{ type: "…", title: "…", minutes: 3, dat: "truoc", instructions: "…", script: { giang: "…", hoi: "…", chot: "…" } }] }));
    return `LƯỢT 2/2: BÀI GIẢNG CHO TIẾT ${n}${k.tiet.length > 1 ? `/${k.tiet.length}` : ""} (dán tiếp trong cùng cuộc trò chuyện vừa soạn giáo án)

Bạn vừa soạn giáo án bài ${gon(k.tenBai, 140)} (${c.ten || k.mon}, lớp ${c.grade}). Bây giờ làm HAI việc cho tiết ${n}:
A. SOÁT LẠI giáo án: giải lại mọi bài tập, kiểm từng số liệu, năm, tên, công thức; chỗ nào sai hoặc nông thì ghi bản sửa vào "sua" theo mã nhiệm vụ.
B. DỰNG trang chiếu, câu hỏi, hoạt động trên máy cho từng nhiệm vụ, đặt đúng theo mã. Không đổi tên, không thêm bớt nhiệm vụ.

CÁC NHIỆM VỤ CỦA TIẾT ${n}
${tom}
${arr(o.videos).length ? `\nVIDEO CÓ SẴN ĐÚNG BÀI (dùng đúng mã): ${o.videos.map((v) => `${v.ma} – ${v.ten}${v.sec ? ` (${v.sec} giây)` : ""}`).join("; ")}\n` : ""}
${kb ? kb + "\n\n" : ""}${L360.Mon && L360.Mon.get(c.mon) ? `NHẮC LẠI ĐẶC THÙ MÔN: ${L360.Mon.get(c.mon).cot}\n${c.q.them.map((x) => "- " + x).join("\n")}\n\n` : ""}${quyTacChieu(Object.assign({}, o, { motTiet: k.tiet.length > 1 }), c)}
20. HỌC SINH LÀM TRƯỚC, CHỐT SAU: trang nào nêu đáp án, định lí, công thức, kết cục phải đứng sau việc khám phá; đáp án đặt trong "dap", "cach", "che". Trang cuối của nhiệm vụ mới là trang kiến thức.
21. Mỗi nhiệm vụ trong danh sách trên có ít nhất ${c.q.may === false ? "một phần tử nếu thật cần (tiết vận động: cả tiết tối đa 4 trang)" : "một trang chiếu hoặc một hoạt động"}. Luyện tập: ${c.q.cau[1] ? `đủ ${c.q.cau[0]}–${c.q.cau[1]} câu; câu của lượt 1 dùng lại được thì chép sang, đã giải lại` : "không có câu chấm đúng – sai"}.
22. Không ghi “[GV kiểm tra]” vào nội dung; chỗ chưa chắc nêu trong "canKiemTra".
${o.extra ? `\nYÊU CẦU THÊM CỦA GIÁO VIÊN (ưu tiên cao nhất): ${o.extra}\n` : ""}
${traLoi(` "nhiemVu" là đối tượng có đủ các mã: ${ds.join(", ")}.`)}
\`\`\`json
${gonJson({ schema: "l360-baigiang/1", tiet: n, nhiemVu: vd, sua: { [ds[1] || ds[0]]: { sanPham: "chỉ ghi khi phải sửa", buoc4: { chot: "…" }, lyDo: "sai ở đâu" } }, soat: ["đã giải lại câu …: đúng"], canKiemTra: ["…"] })}
\`\`\``;
  }

  L360.LoiNhac = { tao, luot2, KHOI, HD, khoiMon, hdMon, nlai, tenBai, coKhoi, coHd };
})();
