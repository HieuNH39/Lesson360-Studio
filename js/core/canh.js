/* 360° Arena – bối cảnh (chủ đề). Mỗi chủ đề là một thế giới riêng: ảnh lớp vẽ sẵn (assets/canh, sinh bằng tools/canh) + phần động
   vẽ bằng canvas (js/canh/<mã>.js, chỉ tải khi cần) + bảng màu cho giao diện. Khung vẽ chuẩn: ngang 1600×900, dọc 900×1600.
   Hợp đồng: Canh.ds, get, anh, dung, duong. Phần thêm: Canh.cho (chỗ đứng ở phòng chờ), dung().khung/.vt/.lop. */
(function () {
  const L360 = (window.L360 = window.L360 || {});
  const Canh = (L360.Canh = L360.Canh || {});
  const BAN = "53108be1"; // mã nội dung của js/canh và assets/canh, do tools/build_pages.py ghi
  const goc = (() => { const s = document.currentScript; return s && s.src ? s.src.replace(/js\/core\/canh\.js.*$/, "") : ""; })();

  /* ---------- Bảng màu ----------
     nen, nen2: nền trang khi ảnh chưa kịp tải · phien: phiến câu hỏi · chu: chữ (đọc được trên phien, cả bốn ô, dung và sai) · chu2: chữ phụ trên phien
     nhan, nhan2: màu nhấn · chuNhan: chữ đặt trên nhan · o: bốn phiến đáp án · dung, sai: phiến khi đúng, sai · dungS, saiS: xanh, đỏ sáng rõ cho thanh điểm, con số trên phien · vien: nét viền mảnh */
  const DS = [
    { id: "sandau", khu: "nhip", ten: "Sân trống đồng", mo: "Đêm hội dưới mái đình, ánh vàng toả lên từ mặt trống đồng khổng lồ", toi: true,
      mau: { nen: "#070B24", nen2: "#17386E", phien: "#0B1230", chu: "#FFFFFF", chu2: "#C3D0E6", nhan: "#FFC04D", nhan2: "#4FD6C0", chuNhan: "#2A1602", vien: "#3A568C", o: ["#2F6FA8", "#295894", "#234183", "#1C2A6E"], dung: "#1E7A48", sai: "#B2343A", dungS: "#5FE09A", saiS: "#FF8C82", vienPhieu: "#FFD58A", buc: ["#2B1511", "#B4702C", "#FFD58A", "#E89A40"] } },
    { id: "phoden", khu: "nhip", ten: "Phố đèn lồng", mo: "Phố cổ sau cơn mưa đêm, đèn lồng soi xuống mặt đường còn ướt", toi: true,
      mau: { nen: "#0C1A22", nen2: "#17343A", phien: "#12242B", chu: "#FFF3DC", chu2: "#C9D3C6", nhan: "#F2A93B", nhan2: "#E4603F", chuNhan: "#2A1405", vien: "#3E5A5C", o: ["#73303F", "#83501F", "#5F5A25", "#285C55"], dung: "#1F7046", sai: "#A33A33", dungS: "#5FD08C", saiS: "#FF8A78" } },
    { id: "gatroi", khu: "nhip", ten: "Ga trời", mo: "Nhà ga vòm kính giữa vũ trụ, tàu sao chạy qua hành tinh có vành", toi: true,
      mau: { nen: "#0B1524", nen2: "#17324A", phien: "#101F33", chu: "#F3F6F4", chu2: "#B7C7D3", nhan: "#FF9A6B", nhan2: "#6FD6D0", chuNhan: "#2B1108", vien: "#35506B", o: ["#1D5A68", "#2B4C7C", "#565069", "#7C4736"], dung: "#1C7056", sai: "#A23C40", dungS: "#5CD6A8", saiS: "#FF8E86" } },
    { id: "domdom", khu: "nhip", ten: "Rừng đom đóm", mo: "Khoảng trống giữa rừng già, đom đóm chớp theo nhau trên mặt suối", toi: true,
      mau: { nen: "#08170F", nen2: "#153524", phien: "#0F2419", chu: "#F6F7DF", chu2: "#BFD0B0", nhan: "#D6E65A", nhan2: "#5CC79A", chuNhan: "#1C2406", vien: "#365840", o: ["#4F5B20", "#27623A", "#175D57", "#654A2B"], dung: "#2A7431", sai: "#9E4031", dungS: "#8BDB72", saiS: "#FF9279" } },
    { id: "vinhdem", khu: "nhip", ten: "Vịnh đêm", mo: "Đáy vịnh phát sáng, sứa và đàn cá thắp đèn quanh con tàu cổ", toi: true,
      mau: { nen: "#04141F", nen2: "#0A3A4A", phien: "#08202D", chu: "#EAFBF8", chu2: "#A9CDD0", nhan: "#4FE3D0", nhan2: "#FF9C7E", chuNhan: "#03241F", vien: "#24566A", o: ["#0D5A6E", "#1A4B7E", "#1B6055", "#74424F"], dung: "#11725A", sai: "#A33E4A", dungS: "#55E0AE", saiS: "#FF9091" } },
    { id: "sanhe", khu: "nhip", ten: "Sân bóng hè phố", mo: "Sân bóng rổ trong khu tập thể, nắng cuối ngày đổ dài trên nền sân", toi: true,
      mau: { nen: "#2A141C", nen2: "#7C3A38", phien: "#1D1016", chu: "#FFF7EC", chu2: "#DCC7BC", nhan: "#FFB347", nhan2: "#4FC0C0", chuNhan: "#2C1300", vien: "#6A4446", o: ["#A8482C", "#7F4A4A", "#57546A", "#27607A"], dung: "#1F7546", sai: "#AE3B32", dungS: "#6BDD92", saiS: "#FF9A85" } },
    { id: "chuyentau", khu: "nhip", ten: "Chuyến tàu xuyên Việt", mo: "Ngồi bên cửa sổ tàu, cảnh đất nước trôi từ Bắc vào Nam", toi: true,
      mau: { nen: "#0C2226", nen2: "#2D6A66", phien: "#0D1E22", chu: "#F6FFF9", chu2: "#BFD3CE", nhan: "#FFC65C", nhan2: "#5FD0B4", chuNhan: "#2A1A02", vien: "#35585A", o: ["#1F7568", "#2A6573", "#30587C", "#2C4C84"], dung: "#1F7546", sai: "#A83F34", dungS: "#6BDD92", saiS: "#FF9A85" } },
    { id: "hoanglien", khu: "tinh", ten: "Đỉnh Hoàng Liên", mo: "Từ ruộng bậc thang, qua đồi thông và biển mây, lên đỉnh Fansipan", toi: true,
      mau: { nen: "#13283A", nen2: "#C98A63", phien: "#14293A", chu: "#F7F2E2", chu2: "#BCCBCD", nhan: "#FFC15A", nhan2: "#E9694F", chuNhan: "#2B1804", vien: "#3C5A6B", o: ["#2C5F47", "#2C5675", "#7A5522", "#7B3F3C"], dung: "#24724A", sai: "#A33F33", dungS: "#6AD592", saiS: "#FF9179" } },
    { id: "caythan", khu: "tinh", ten: "Cây thần", mo: "Leo thân cây khổng lồ, qua nhà nấm và cầu dây lên tán mây", toi: true,
      mau: { nen: "#132219", nen2: "#7C8F3C", phien: "#1D2A1C", chu: "#FFF6DA", chu2: "#CBD2AE", nhan: "#FFCB52", nhan2: "#F0824A", chuNhan: "#2C1C03", vien: "#4B5F39", o: ["#6A5120", "#3C612A", "#1D6054", "#83482A"], dung: "#2E7433", sai: "#A4412F", dungS: "#94DB6B", saiS: "#FF9777" } },
    { id: "dentroi", khu: "tinh", ten: "Đèn trời", mo: "Khinh khí cầu mang đèn bay qua từng tầng trời", toi: true,
      mau: { nen: "#142143", nen2: "#E08A5A", phien: "#18264A", chu: "#FFF4DF", chu2: "#C2CADB", nhan: "#FFB44F", nhan2: "#F2705A", chuNhan: "#2E1604", vien: "#43578A", o: ["#2C4E86", "#1C6374", "#854A33", "#6E5726"], dung: "#207053", sai: "#A73F41", dungS: "#66D7A4", saiS: "#FF938A" } },
    { id: "vucsau", khu: "tinh", ten: "Vực sâu", mo: "Tàu lặn nổi dần từ đáy đại dương lên mặt biển đầy nắng", toi: true,
      mau: { nen: "#031019", nen2: "#0F7E8E", phien: "#06232F", chu: "#ECFBF6", chu2: "#A8CCCE", nhan: "#FFD25A", nhan2: "#38C9C2", chuNhan: "#2A1D02", vien: "#1F5868", o: ["#0C5868", "#124D7A", "#3F5E2E", "#744728"], dung: "#0F7257", sai: "#A33F3A", dungS: "#55DDA9", saiS: "#FF9384" } }
  ];
  // mau.phieu: bốn phiến đáp án cùng một dải màu [trên, dưới], chữ trắng đọc được ở cả hai đầu
  const PHIEU = { sandau: ["#2F6FA8", "#1C2A6E"], phoden: ["#B8432F", "#1C5560"], gatroi: ["#B04A3C", "#22497F"], domdom: ["#5F6A1C", "#14544A"], vinhdem: ["#1A7480", "#3A3F8C"], sanhe: ["#BF4A2A", "#245E78"], chuyentau: ["#1F7568", "#2C4F86"], hoanglien: ["#A9563A", "#234F73"], caythan: ["#75641A", "#1D5A44"], dentroi: ["#B4503F", "#3A3F90"], vucsau: ["#12707F", "#2B3C86"] };
  /* ---------- Ánh sáng ---------- để nhân vật, chữ, hiệu ứng ăn nhập với cảnh (toạ độ theo khung 1600×900)
     den: màu đèn chính · vien: viền sáng hắt lên nhân vật · huong: hướng tia sáng đi tới, [phải, xuống] · troi: màu môi trường · phan: mặt đất soi bóng 0..1
     dat: dải mặt đất đứng được · nguon: nguồn sáng nhìn thấy [{x, y, r, mau}] · nguonDoc, datDoc: bản dọc 900×1600 */
  const N = (L) => L.map(([x, y, r, mau]) => ({ x, y, r, mau }));
  const SANG = {
    sandau: { den: "#FFD894", vien: "#FFD48A", huong: [0, -1], troi: "#1D3A72", phan: 0.14, dat: { y1: 600, y2: 870 }, datDoc: { y1: 900, y2: 1500 },
      nguon: N([[800, 790, 420, "#E89A40"], [436, 78, 90, "#F2A63C"], [1164, 78, 90, "#F2A63C"], [140, 560, 200, "#F2A63C"], [1460, 560, 200, "#F2A63C"]]),
      nguonDoc: N([[450, 1050, 330, "#E89A40"], [104, 368, 80, "#F2A63C"], [796, 368, 80, "#F2A63C"]]) },
    phoden: { den: "#FFB45A", vien: "#FFC88A", huong: [0.18, 0.98], troi: "#2C5458", phan: 0.45, dat: { y1: 606, y2: 864 }, datDoc: { y1: 1010, y2: 1500 },
      nguon: N([[338, 114, 120, "#FF6A34"], [523, 153, 120, "#FF9A3C"], [708, 173, 120, "#FF9C8A"], [892, 173, 120, "#FFC24E"], [1077, 153, 120, "#FFE2A6"], [1262, 114, 120, "#FF5A34"], [800, 178, 84, "#FF9C8A"], [594, 158, 84, "#FF6A34"], [1006, 158, 84, "#FFE2A6"], [1286, 420, 190, "#FFB25A"], [500, 440, 120, "#FFB25A"], [1010, 92, 130, "#D8F0E4"]]),
      nguonDoc: N([[222, 352, 100, "#FF6A34"], [374, 387, 100, "#FF9A3C"], [526, 387, 100, "#FF9C8A"], [678, 352, 100, "#FFC24E"], [830, 690, 150, "#FFB25A"], [600, 250, 130, "#D8F0E4"]]) },
    gatroi: { den: "#FFB98A", vien: "#FFD2A8", huong: [0.42, 0.9], troi: "#2B5863", phan: 0.3, dat: { y1: 700, y2: 868 }, datDoc: { y1: 1160, y2: 1520 },
      nguon: N([[222, 333, 64, "#FFB97E"], [1378, 333, 64, "#FFB97E"], [126, 305, 74, "#FFB97E"], [1474, 305, 74, "#FFB97E"], [360, 526, 300, "#FF9A5C"], [1412, 570, 170, "#FFB070"]]),
      nguonDoc: N([[115, 583, 64, "#FFB97E"], [785, 583, 64, "#FFB97E"], [51, 530, 76, "#FFB97E"], [849, 530, 76, "#FFB97E"], [300, 920, 220, "#FF9A5C"], [748, 986, 140, "#FFB070"]]) },
    domdom: { den: "#EAF5B8", vien: "#D4F08E", huong: [0.56, 0.83], troi: "#2A6652", phan: 0, dat: { y1: 700, y2: 866 }, datDoc: { y1: 1180, y2: 1520 },
      nguon: N([[610, 150, 300, "#EAF7C0"], [226, 716, 80, "#6FE6C4"], [348, 744, 66, "#A6EFA0"], [1388, 716, 80, "#6FE6C4"], [1452, 686, 60, "#F2D27A"], [1246, 752, 60, "#F2D27A"], [1500, 616, 170, "#FFB45A"]]),
      nguonDoc: N([[330, 330, 260, "#EAF7C0"], [190, 1238, 78, "#6FE6C4"], [724, 1238, 74, "#F2D27A"], [824, 1130, 130, "#FFB45A"]]) },
    vinhdem: { den: "#9FF2E4", vien: "#C8FFF2", huong: [-0.06, 1], troi: "#0E5568", phan: 0.08, dat: { y1: 706, y2: 868 }, datDoc: { y1: 1190, y2: 1520 },
      nguon: N([[860, 0, 380, "#CFFFF0"], [330, 620, 90, "#FF8E72"], [250, 640, 100, "#E8788A"], [1436, 630, 100, "#F2B44E"], [1526, 646, 90, "#FF8E72"], [1080, 560, 170, "#46D9CC"]]),
      nguonDoc: N([[470, 0, 300, "#CFFFF0"], [60, 1010, 100, "#FF8E72"], [846, 1020, 96, "#E8788A"], [560, 930, 140, "#46D9CC"]]) },
    sanhe: { den: "#FFC680", vien: "#FFDC9A", huong: [0.4, 0.92], troi: "#C08A7C", phan: 0.1, dat: { y1: 704, y2: 868 }, datDoc: { y1: 1262, y2: 1530 },
      nguon: N([[610, 356, 340, "#FFE6A2"], [335, 256, 50, "#FFB45A"], [1275, 215, 50, "#FFB45A"], [1409, 328, 50, "#FFB45A"], [1010, 128, 150, "#FFE9BC"]]),
      nguonDoc: N([[300, 690, 280, "#FFE6A2"], [754, 575, 50, "#FFB45A"], [604, 440, 130, "#FFE9BC"]]) },
    chuyentau: { den: "#FFE9BE", vien: "#FFF6DC", huong: [0.45, 0.89], troi: "#9FC4BC", phan: 0.12, dat: { y1: 760, y2: 870 }, datDoc: { y1: 1250, y2: 1520 }, nguon: N([[1180, 150, 260, "#FFF3CC"]]), nguonDoc: N([[640, 260, 240, "#FFF3CC"]]) },
    hoanglien: { den: "#FFE2B0", vien: "#FFE9C4", huong: [0.7, -0.7], troi: "#4C7890", phan: 0, dat: { y1: 740, y2: 862 }, datDoc: { y1: 1300, y2: 1540 },
      nguon: N([[985, 268, 240, "#FFE6B4"], [784, 748, 60, "#FFB04E"], [1114, 714, 66, "#FFB04E"], [752, 618, 56, "#FFB04E"], [354, 570, 60, "#FFB04E"], [692, 467, 50, "#FFB04E"], [1010, 408, 54, "#FFB04E"], [1000, 790, 70, "#FFB04E"]]),
      nguonDoc: N([[640, 646, 220, "#FFE6B4"], [492, 1402, 66, "#FFB04E"], [754, 1336, 72, "#FFB04E"], [462, 1212, 60, "#FFB04E"], [152, 1130, 68, "#FFB04E"], [442, 986, 58, "#FFB04E"], [730, 892, 62, "#FFB04E"]]) },
    caythan: { den: "#FFECAE", vien: "#FFF3C0", huong: [-0.62, 0.78], troi: "#6FA88C", phan: 0, dat: { y1: 800, y2: 872 }, datDoc: { y1: 1440, y2: 1560 },
      nguon: N([[812, 140, 190, "#FFD25A"], [1290, 150, 320, "#FFF0B4"], [800, 706, 90, "#FFB04E"], [1276, 616, 90, "#FFB04E"], [208, 468, 90, "#FFB04E"]]),
      nguonDoc: N([[486, 386, 180, "#FFD25A"], [720, 230, 260, "#FFF0B4"], [470, 1392, 90, "#FFB04E"], [152, 1220, 80, "#FFB04E"]]) },
    dentroi: { den: "#FFC878", vien: "#FFE0AE", huong: [-0.7, 0.36], troi: "#6E86A8", phan: 0, dat: { y1: 716, y2: 868 }, datDoc: { y1: 1290, y2: 1540 },
      nguon: N([[812, 104, 200, "#FFC05A"], [1300, 690, 300, "#FFE2A0"], [386, 720, 90, "#8FF0DC"], [522, 706, 90, "#FFC36A"], [657, 688, 90, "#FFC9A8"], [793, 668, 90, "#A8D4FF"], [802, 500, 84, "#8FF0DC"], [930, 536, 84, "#FFE08A"], [1060, 562, 84, "#FFB48A"], [462, 404, 80, "#FFC36A"], [584, 376, 80, "#FFC9A8"], [692, 350, 80, "#A8D4FF"], [903, 236, 76, "#FFE08A"], [1009, 262, 76, "#FFB48A"]]),
      nguonDoc: N([[486, 352, 190, "#FFC05A"], [700, 1236, 240, "#FFE2A0"], [163, 1244, 84, "#FFB458"], [140, 970, 80, "#FFB458"], [176, 716, 76, "#FFB458"]]) },
    vucsau: { den: "#BFF4EC", vien: "#D8FFF6", huong: [0.12, 0.99], troi: "#0F6472", phan: 0, dat: { y1: 790, y2: 866 }, datDoc: { y1: 1430, y2: 1550 }, nguon: N([[820, 60, 380, "#FFF6CC"]]), nguonDoc: N([[450, 80, 320, "#FFF6CC"]]) }
  };
  DS.forEach((x) => { x.nhac = x.id; x.sang = SANG[x.id]; x.mau.phieu = PHIEU[x.id]; });
  // Chủ đề cũ (phiên, báo cáo trước 12/2026) → thế giới mới gần nhất
  const CU = { vutru: "gatroi", tet: "phoden", noel: "domdom", fpt: "sanhe", kinhbac: "phoden", trungthu: "phoden", bien: "vinhdem", rung: "domdom", aicap: "sandau", neon: "gatroi", nui: "hoanglien", leo: "hoanglien", dinh: "hoanglien" };
  const M = new Map(DS.map((x) => [x.id, x]));
  Canh.CU = CU;
  // chua: cảnh chưa vẽ xong, không cho chọn (phiên cũ đã chọn vẫn mở được)
  ["vucsau", "chuyentau"].forEach((id) => (M.get(id).chua = true));
  Canh.ds = (khu) => DS.filter((x) => !x.chua && (!khu || x.khu === khu));
  Canh.get = (id) => M.get(id) || M.get(CU[id]) || DS[0];
  // Ảnh tĩnh: the (thẻ chọn) · nen (ngang) · doc (dọc) · toi (nền tối sau câu hỏi) · san (sân khấu chờ có bục); hai bản sau thêm doc = true cho máy dọc
  Canh.anh = (id, loai, doc) => `${goc}assets/canh/${Canh.get(id).id}-${loai === "toi" || loai === "san" ? loai + (doc ? "d" : "") : { the: "the", doc: "doc" }[loai] || "nen"}.webp?v=${BAN}`;

  /* ---------- Đường lên (khu tinh) ----------
     Bốn chặng 0–25–50–75–100 %, mỗi chặng là chuỗi điểm [x, y, cỡ] nối cong; nhân vật đặt gót tại điểm. */
  const DUONG = {
    hoanglien: {ngang:[[[480,826,1],[800,780,.97],[1080,710,.94]],[[1080,710,.94],[760,650,.9],[400,566,.86]],[[400,566,.86],[700,500,.82],[980,408,.78]],[[980,408,.78],[780,356,.75],[604,302,.73],[650,246,.71],[735,198,.7]]],doc:[[[250,1478,1],[500,1436,.98],[716,1332,.95]],[[716,1332,.95],[470,1246,.92],[206,1126,.88]],[[206,1126,.88],[450,1024,.85],[690,892,.82]],[[690,892,.82],[530,812,.8],[386,716,.78],[420,636,.76],[500,566,.74]]]},
    caythan: {ngang:[[[236,848,1],[350,852,1],[470,842,.99],[590,820,.98],[700,796,.97],[820,772,.95],[930,738,.94],[1040,702,.92],[1150,664,.9]],[[1150,664,.9],[1040,652,.88],[930,630,.87],[810,610,.86],[700,590,.85],[580,566,.84],[460,534,.82],[340,508,.8]],[[340,508,.8],[450,494,.78],[560,470,.77],[670,452,.75],[780,432,.74],[890,410,.72],[990,382,.7],[1090,356,.68]],[[1090,356,.68],[1000,342,.66],[910,320,.65],[820,302,.63],[740,278,.61],[676,246,.6],[716,214,.58],[770,192,.57],[812,172,.56]]],doc:[[[165,1496,1],[280,1500,1],[400,1476,1],[530,1462,.99],[650,1424,.98],[742,1384,.97],[645,1352,.96],[525,1332,.96],[400,1296,.95],[285,1268,.94]],[[285,1268,.94],[395,1240,.93],[510,1212,.92],[632,1172,.91],[738,1130,.9],[632,1096,.89],[512,1072,.88],[385,1032,.87],[262,996,.86]],[[262,996,.86],[370,970,.85],[482,936,.84],[592,908,.83],[690,864,.82],[592,830,.81],[486,808,.8],[385,768,.79],[292,732,.78]],[[292,732,.78],[385,710,.77],[476,676,.76],[560,650,.75],[622,606,.74],[550,576,.73],[470,548,.72],[396,500,.7],[430,458,.69],[486,420,.68]]]},
    dentroi: {ngang:[[[236,832,1],[350,846,1],[470,840,.99],[590,816,.98],[700,806,.97],[820,780,.95],[930,738,.94],[1040,706,.92],[1150,674,.9]],[[1150,674,.9],[1040,672,.88],[930,648,.87],[810,616,.86],[700,602,.85],[580,578,.84],[460,536,.82],[340,512,.8]],[[340,512,.8],[450,510,.78],[560,486,.77],[670,456,.75],[780,440,.74],[890,416,.72],[990,378,.7],[1090,356,.68]],[[1090,356,.68],[1000,352,.66],[910,328,.65],[820,300,.63],[736,284,.61],[676,250,.6],[712,216,.58],[764,196,.57],[812,184,.56]]],doc:[[[165,1486,1],[280,1504,1],[400,1486,1],[530,1456,.99],[650,1430,.98],[742,1384,.97],[645,1362,.96],[525,1328,.96],[400,1302,.95],[285,1262,.94]],[[285,1262,.94],[395,1250,.93],[510,1210,.92],[632,1178,.91],[738,1130,.9],[632,1106,.89],[512,1068,.88],[385,1040,.87],[262,992,.86]],[[262,992,.86],[370,980,.85],[482,934,.84],[592,914,.83],[690,864,.82],[592,840,.81],[486,804,.8],[385,776,.79],[292,730,.78]],[[292,730,.78],[385,718,.77],[476,678,.76],[560,654,.75],[622,606,.74],[550,584,.73],[470,548,.72],[396,504,.7],[430,460,.69],[486,432,.68]]]},
    vucsau: {ngang:[[[240,810,1],[560,780,1],[900,720,.95],[1180,640,.9]],[[1180,640,.9],[880,580,.88],[560,530,.86],[360,470,.84]],[[360,470,.84],[640,410,.82],[940,360,.8],[1180,300,.78]],[[1180,300,.78],[960,240,.76],[800,190,.74],[800,130,.72]]]}
  };
  Canh.DUONG = DUONG;
  const NHO = {};
  const cr = (a, b, c, d, t) => 0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t);
  function dungDuong(ch) {
    return ch.map((P) => {
      const L = [], n = P.length;
      for (let i = 0; i < n - 1; i++) {
        const a = P[Math.max(0, i - 1)], b = P[i], c = P[i + 1], d = P[Math.min(n - 1, i + 2)];
        for (let j = i ? 1 : 0; j <= 24; j++) { const t = j / 24; L.push([cr(a[0], b[0], c[0], d[0], t), cr(a[1], b[1], c[1], d[1], t), b[2] + (c[2] - b[2]) * t]); }
      }
      let s = 0;
      L.forEach((q, i) => { if (i) s += Math.hypot(q[0] - L[i - 1][0], q[1] - L[i - 1][1]); q[3] = s; });
      return { L, dai: s };
    });
  }
  Canh.duong = (id, doc) => {
    const c = Canh.get(id), key = c.id + (doc ? "-doc" : "");
    if (NHO[key]) return NHO[key];
    let g = DUONG[c.id];
    if (!g) g = DUONG.hoanglien;
    let ch = doc ? g.doc : g.ngang;
    if (!ch) ch = g.ngang.map((s) => s.map(([x, y, k]) => [450 + (x - 760) * 0.62, y * 1.62 + 90, k * 1.05])); // tạm khi chưa vẽ bản dọc
    const S = dungDuong(ch);
    const vt = (p) => {
      p = Math.max(0, Math.min(1, +p || 0));
      const i = Math.min(3, Math.floor(p * 4)), g2 = S[i], d = (p * 4 - i) * g2.dai, L = g2.L;
      let a = 0, b = L.length - 1;
      while (b - a > 1) { const m = (a + b) >> 1; L[m][3] <= d ? (a = m) : (b = m); }
      const A = L[a], B = L[b], t = (d - A[3]) / Math.max(1e-6, B[3] - A[3]);
      return { x: A[0] + (B[0] - A[0]) * t, y: A[1] + (B[1] - A[1]) * t, k: A[2] + (B[2] - A[2]) * t, huong: B[0] >= A[0] ? 1 : -1, goc: Math.atan2(B[1] - A[1], B[0] - A[0]) };
    };
    return (NHO[key] = { vt, trai: [0, 0.25, 0.5, 0.75, 1], w: doc ? 900 : 1600, h: doc ? 1600 : 900 });
  };

  /* ---------- Chỗ đứng (phòng chờ) ----------
     Canh.cho(id, n, doc) → n chỗ trên mặt đất của cảnh, xếp từ hàng sau ra hàng trước: [{x, y, k, hang, cao}]
     (gót chân theo khung thiết kế; cao: chiều cao nhân vật nên dùng để các bạn không che nhau) */
  // [y hàng sau, y hàng trước, x trái–phải ở hàng sau, x trái–phải ở hàng trước, cỡ sau, cỡ trước]
  const DAT = {
    sandau: { ngang: [600, 866, 290, 1310, 270, 1330, 0.92, 1.04], doc: [940, 1480, 130, 770, 120, 780, 0.9, 1.04] },
    phoden: { ngang: [606, 866, 290, 1310, 270, 1330, 0.92, 1.04], doc: [1010, 1500, 130, 770, 120, 780, 0.9, 1.04] },
    gatroi: { ngang: [640, 868, 290, 1310, 270, 1330, 0.92, 1.04], doc: [1100, 1520, 130, 770, 120, 780, 0.9, 1.04] },
    domdom: { ngang: [640, 866, 290, 1310, 270, 1330, 0.92, 1.04], doc: [1120, 1520, 130, 770, 120, 780, 0.9, 1.04] },
    caythan: { ngang: [800, 872, 60, 1000, 60, 1080, 0.9, 1.05], doc: [1440, 1560, 120, 780, 110, 790, 0.86, 1.02] },
    sanhe: { ngang: [640, 868, 290, 1310, 270, 1330, 0.92, 1.04], doc: [1180, 1530, 130, 770, 120, 780, 0.9, 1.04] },
    vinhdem: { ngang: [640, 868, 290, 1310, 270, 1330, 0.92, 1.04], doc: [1120, 1520, 130, 770, 120, 780, 0.9, 1.04] },
    hoanglien: { ngang: [640, 866, 290, 1310, 270, 1330, 0.92, 1.04], doc: [1100, 1520, 130, 770, 120, 780, 0.9, 1.04] }
  };
  // đường chân nhân vật khi đứng một hàng, theo tỉ lệ chiều cao khung: Canh.get(id).dat = {ngang, doc}
  DS.forEach((x) => { const g = DAT[x.id] || {}, a = g.ngang || [624, 862], b = g.doc || [1010, 1500]; x.dat = { ngang: +((a[0] + (a[1] - a[0]) * 0.72) / 900).toFixed(3), doc: +((b[0] + (b[1] - b[0]) * 0.6) / 1600).toFixed(3) }; });
  // Mỗi hàng một dải ngang riêng, đủ chỗ cho nhân vật và viên tên trên đầu (ten: mép trên viên tên, rong: bề rộng ô); phần trên y < 470 chừa cho khung mã phòng
  Canh.cho = (id, n, doc) => {
    const g = DAT[Canh.get(id).id] || {}, [, yb, a0, a1, b0, b1, ka, kb] = (doc ? g.doc : g.ngang) || (doc ? [1010, 1500, 130, 770, 120, 780, 0.9, 1.04] : [624, 862, 290, 1310, 270, 1330, 0.92, 1.04]), tren = doc ? 780 : 470, VIEN = 30, r = [];
    n = Math.max(0, n | 0);
    const h = doc ? Math.max(1, Math.ceil(n / (n <= 12 ? 4 : n <= 30 ? 5 : 6))) : n <= 8 ? 1 : n <= 18 ? 2 : n <= 30 ? 3 : n <= 48 ? 4 : Math.ceil(n / 13), buoc = Math.min((yb - tren) / h, h === 1 ? 240 : h === 2 ? 190 : 130), nhieu = Math.ceil(n / h);
    let con = n;
    for (let i = 0; i < h; i++) {
      const t = h === 1 ? 1 : i / (h - 1), m = Math.min(con, Math.ceil(con / (h - i))), x0 = a0 + (b0 - a0) * t, x1 = a1 + (b1 - a1) * t, o = Math.min((x1 - x0) / Math.max(1, nhieu), 190), k = ka + (kb - ka) * t, cao = Math.min(buoc - VIEN - 6, o * 1.3, 176) * (h > 1 ? k / kb : 1), y = yb - (h - 1 - i) * buoc;
      for (let j = 0; j < m; j++) r.push({ x: (x0 + x1) / 2 + (j - (m - 1) / 2) * o, y, k, hang: i, cao, ten: y - cao - VIEN + 2, rong: o });
      con -= m;
    }
    return r;
  };

  /* ---------- Bục chờ của học sinh ----------
     Bục tròn hai tầng giữa sân, dùng cho vai "san". Canh.buc(id, doc) → { x, y: chỗ đặt chân, nv: chiều cao nhân vật nên dùng,
     tren, giua, duoi: các đường ellipse {y, rx, ry} của mặt bục, mép trên và mép dưới dải tên, cao1: chiều cao dải tên ở chính giữa } theo khung thiết kế.
     Trên màn thật dùng dung(...).buc() (đã đổi ra điểm ảnh) và dung(...).ten("tên của em"). */
  const BUC = { ngang: { x: 800, hy: 300, by: 588, fs: 1000, r1: 1.72, h1: 0.42, r2: 1.22, h2: 0.7, nv: 262 }, doc: { x: 450, hy: 560, by: 930, fs: 1250, r1: 1.9, h1: 0.4, r2: 1.32, h2: 0.7, nv: 340 } }, BUCY = { hoanglien: [96, 150], caythan: [96, 150], dentroi: [96, 150], vucsau: [96, 150], gatroi: [70, 110], domdom: [80, 120], vinhdem: [80, 120], sanhe: [80, 130], chuyentau: [80, 130], phoden: [40, 60] }; // BUCY: dời xuống cho bục đặt đúng mặt đất của cảnh [ngang, dọc]
  Canh.buc = (id, doc) => {
    const g = BUC[doc ? "doc" : "ngang"], d = (BUCY[Canh.get(id).id] || [0, 0])[doc ? 1 : 0], hy = g.hy + d, Zb = (3 * g.fs) / (g.by - g.hy);
    const diem = (a, R, h = 0) => { const Z = Zb + R * Math.cos(a); return [g.x + (g.fs * R * Math.sin(a)) / Z, hy + ((3 - h) * g.fs) / Z, Z]; }, el = (R, h) => { const a = diem(0, R, h)[1], b = diem(Math.PI, R, h)[1]; return { y: (a + b) / 2, rx: (g.fs * R) / Math.sqrt(Zb * Zb - R * R), ry: (b - a) / 2 }; };
    const tren = el(g.r2, g.h2), duoi = el(g.r1, 0);
    return { x: g.x, y: tren.y + 3, nv: g.nv, r1: g.r1, h1: g.h1, r2: g.r2, h2: g.h2, r1x: duoi.rx, diem, tren, giua: el(g.r1, g.h1), duoi, cao1: diem(Math.PI, g.r1, 0)[1] - diem(Math.PI, g.r1, g.h1)[1] };
  };
  Canh.bucHS = (() => { const f = (doc) => { const b = Canh.buc("sandau", doc); return { x: b.x, y: Math.round(b.y), cao: b.nv, dai: { x: b.x, y: b.giua.y, rx: b.giua.rx, ry: b.giua.ry, cao: b.cao1 } }; }; return Object.assign(f(false), { doc: f(true) }); })();

  /* ---------- Bục vinh danh ---------- ba trống đồng, dùng cho mọi chủ đề
     Canh.trong(1|2|3) → { src: ảnh nền trong, w, h: cỡ thiết kế, mat: {x, y, rx, ry} mặt trống (đặt điểm giữa hai chân nhân vật ở (x, y)), day: mép dưới chân trống }
     Canh.bucVD: chỗ đặt gợi ý trong khung rộng 1600, y tính từ đáy màn lên: [{so, x: tâm, mat: độ cao mặt trống, k: cỡ}] theo thứ tự hạng 1, 2, 3. */
  Canh.trong = (so) => { const h = { 1: [493.9, 454.9], 2: [427.2, 388.3], 3: [372.4, 333.4] }[so]; return { src: `${goc}assets/canh/trong-${so}.webp?v=${BAN}`, w: 386, h: h[0], mat: { x: 193, y: 126, rx: 150, ry: 30 }, day: h[1] }; };
  Canh.bucVD = [{ so: 1, x: 800, mat: 362, k: 1.04 }, { so: 2, x: 446, mat: 292, k: 1.04 }, { so: 3, x: 1154, mat: 234, k: 1.04 }];

  /* ---------- Dựng cảnh ---------- */
  const calm = () => !!(window.matchMedia && matchMedia("(prefers-reduced-motion:reduce)").matches);
  const KHO = {}, TAI = {}, ANH = {};
  const url = (f) => `${goc}assets/canh/${f}.webp?v=${BAN}`;
  // Mỗi tệp js/canh/<mã>.js gọi Canh.them(mã, { anh:{ngang,doc,chung}, dung(S), ve(S,x,t) })
  Canh.them = (id, m) => { KHO[id] = m; };
  const taiMa = (id) => TAI[id] || (TAI[id] = KHO[id] ? Promise.resolve() : new Promise((ok, no) => { const s = document.createElement("script"); s.src = `${goc}js/canh/${id}.js?v=${BAN}`; s.onload = ok; s.onerror = () => { delete TAI[id]; no(new Error("Không tải được cảnh " + id)); }; document.head.append(s); }));
  const taiAnh = (f) => ANH[f] || (ANH[f] = new Promise((ok, no) => { const i = new Image(); i.decoding = "async"; i.crossOrigin = "anonymous"; i.onload = () => (i.decode ? i.decode().then(() => ok(i), () => ok(i)) : ok(i)); i.onerror = () => { delete ANH[f]; no(new Error("Không tải được ảnh " + f)); }; i.src = url(f); }));
  const mk = (w, h) => { const c = document.createElement("canvas"); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; };
  const kep = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
  // Hạt giấy: phủ một lần lên nền đã phóng đúng cỡ, không tốn lúc chạy
  let HAT = null;
  const hat = () => { if (HAT) return HAT; const n = 190, c = mk(n, n), x = c.getContext("2d"), d = x.createImageData(n, n); let s = 9; for (let i = 0; i < d.data.length; i += 4) { s = (Math.imul(s, 1664525) + 1013904223) | 0; const v = s >>> 31 ? 255 : 0; d.data[i] = v; d.data[i + 1] = v * 0.94; d.data[i + 2] = v * 0.84; d.data[i + 3] = ((s >>> 16) & 255) * 0.062; } x.putImageData(d, 0, 0); return (HAT = c); };
  // Đồ nghề dùng chung cho các cảnh
  Canh.ve = {
    mk, kep, TAU: Math.PI * 2,
    lerp: (a, b, t) => a + (b - a) * t,
    muot: (a, b, v) => { v = kep((v - a) / (b - a)); return v * v * (3 - 2 * v); },
    rd: (s) => () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; },
    // quầng sáng tròn vẽ sẵn: màu, bán kính điểm ảnh
    quang: (() => { const n = {}; return (c, r = 64) => { const k = c + r; if (n[k]) return n[k]; const v = mk(r * 2, r * 2), x = v.getContext("2d"), g = x.createRadialGradient(r, r, 0, r, r, r), [R, G, B] = [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)), q = (a) => `rgba(${R},${G},${B},${a})`; [[0, 0.95], [0.12, 0.62], [0.3, 0.27], [0.55, 0.09], [0.8, 0.02], [1, 0]].forEach(([p, a]) => g.addColorStop(p, q(a))); x.fillStyle = g; x.fillRect(0, 0, r * 2, r * 2); return (n[k] = v); }; })(),
    sang: (x, c, X, Y, r, a = 1, sy = 1) => { const q = Canh.ve.quang(c); x.globalAlpha = a > 1 ? 1 : a < 0 ? 0 : a; x.drawImage(q, X - r, Y - r * sy, r * 2, r * 2 * sy); },
    // nhuộm một ảnh: giữ sáng tối, đổi tông
    nhuom: (img, c, che = "multiply", a = 1) => { const v = mk(img.width, img.height), x = v.getContext("2d"); x.drawImage(img, 0, 0); x.globalCompositeOperation = che; x.globalAlpha = a; x.fillStyle = c; x.fillRect(0, 0, v.width, v.height); x.globalAlpha = 1; x.globalCompositeOperation = "destination-in"; x.drawImage(img, 0, 0); return v; }
  };

  Canh.dung = (el, id, o = {}) => {
    const c = Canh.get(id), m = c.mau, vai = o.vai || "chieu", d = document.createElement("div"), cv = document.createElement("canvas"), lop = document.createElement("div");
    d.className = "canh canh-" + c.id;
    d.setAttribute("aria-hidden", "true");
    d.style.cssText = `position:absolute;inset:0;overflow:hidden;z-index:0;contain:strict;background:linear-gradient(${m.nen},${m.nen2})`;
    cv.style.cssText = "position:absolute;left:0;top:0;width:100%;height:100%;display:block;opacity:0;transition:opacity .45s";
    lop.style.cssText = "position:absolute;left:0;top:0;transform-origin:0 0";
    const quay = document.createElement("div"); // khung máy quay: canvas và lớp nhân vật cùng lướt
    quay.style.cssText = "position:absolute;inset:0;transform-origin:0 0";
    quay.append(cv, lop); d.append(quay);
    let Q = { z: 1, x: 0, y: 0 };
    if (getComputedStyle(el).position === "static") el.style.position = "relative";
    el.prepend(d);
    const x = cv.getContext("2d", { alpha: false }), dong = o.dong !== false && !calm(), laSan = vai === "san", may = vai === "may" || laSan;
    // S: trạng thái cảnh, đưa cho js/canh/<mã>.js
    const S = { id: c.id, vai, may, dong, mau: m, W: 1600, H: 900, doc: false, s: 1, ox: 0, oy: 0, w: 0, h: 0, p: kep(o.p == null ? (c.khu === "nhip" ? 1 : 0) : +o.p || 0), chat: 2, anh: {}, lop, yen: may, duong: o.duong != null ? !!o.duong : vai === "sanh" }; // duong: cảnh tự vẽ nét đứt đường lên (màn chiếu của arena tự vẽ; máy học sinh chỉ hiện khi máy quay bám đường)
    let mod = null, dich = S.p, raf = 0, dung = false, huy = false, xong = false, t0 = 0, truoc = 0, tg = 0, dem = 0, tong = 0, cham = 0, ranh = 0, hoi = 0, dpr = 1, nenP = -1, nenC = null, nenA = null, nenB = null, lan = 0;
    const HD = { ngang: [1600, 900], doc: [900, 1600] };
    const NEN = new Map(), QS = {}; // ảnh nền đã phóng, quầng sáng vẽ sẵn theo cỡ điểm ảnh hiện tại
    const kich = () => {
      const w = Math.max(2, el.clientWidth || innerWidth), h = Math.max(2, el.clientHeight || innerHeight), doc = h > w * 1.05, doi = doc !== S.doc || !S.w;
      const mp = (laSan ? 1.8e6 : may ? 1.35e6 : 2.3e6) * [0.5, 0.75, 1][S.chat];
      dpr = Math.min(devicePixelRatio || 1, may ? 2 : 1.5, Math.sqrt(mp / (w * h)));
      S.w = w; S.h = h; S.doc = doc; [S.W, S.H] = HD[doc ? "doc" : "ngang"];
      const k = Math.max(w / S.W, h / S.H);
      S.k = k; S.s = k * dpr; S.ox = ((w - S.W * k) / 2) * dpr; S.oy = ((h - S.H * k) / 2) * dpr;
      // khung nhìn thấy, tính theo toạ độ thiết kế
      S.x0 = -S.ox / S.s; S.y0 = -S.oy / S.s; S.x1 = S.x0 + w / k; S.y1 = S.y0 + h / k;
      const W = Math.round(w * dpr), H = Math.round(h * dpr);
      if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; }
      lop.style.width = S.W + "px"; lop.style.height = S.H + "px"; lop.style.transform = `translate(${S.ox / dpr}px,${S.oy / dpr}px) scale(${k})`;
      nenP = -1; nenA = nenB = nenC = null; NEN.clear(); for (const q in QS) delete QS[q];
      o.khiCo && o.khiCo(khung());
      return doi;
    };
    const khung = () => ({ s: S.k, x: S.ox / dpr, y: S.oy / dpr, w: S.w, h: S.h, doc: S.doc });
    // phóng ảnh nền đúng cỡ khung, phủ hạt giấy, dịu xuống khi là máy học sinh
    const phong = (img) => { const v = mk(cv.width, cv.height), y = v.getContext("2d", { alpha: false }); y.imageSmoothingQuality = "high"; if (tinhLang()) { const a = mk(S.W / 9, S.H / 9), b = mk(S.W / 18, S.H / 18), za = a.getContext("2d"), zb = b.getContext("2d"), k = 1.16; za.imageSmoothingQuality = zb.imageSmoothingQuality = "high"; za.drawImage(img, 0, 0, a.width, a.height); zb.drawImage(a, 0, 0, b.width, b.height); za.drawImage(b, 0, 0, a.width, a.height); y.drawImage(a, S.ox - ((k - 1) * S.W * S.s) / 2, S.oy - (k - 1) * S.H * S.s * 0.8, S.W * S.s * k, S.H * S.s * k); } /* sân chờ: cảnh lùi xa, nhoè dịu */ else y.drawImage(img, S.ox, S.oy, S.W * S.s, S.H * S.s); if (mod.em && !S.diu) emGiua(v, y); if (o.hat !== false && !(mod && mod.hat === 0)) { y.globalCompositeOperation = "overlay"; y.fillStyle = y.createPattern(hat(), "repeat"); y.fillRect(0, 0, v.width, v.height); } if (S.diu) { y.globalCompositeOperation = "source-over"; y.globalAlpha = S.diu; y.fillStyle = m.nen; y.fillRect(0, 0, v.width, v.height); } return v; };
    // vùng giữa êm lại cho khung và nhân vật: nhoè theo chiều sâu, hạ tương phản, hai bên vẫn sắc nét
    const emGiua = (v, y) => {
      const n = 7, a = mk(v.width / n, v.height / n), b = mk(v.width / n / 2.2, v.height / n / 2.2), za = a.getContext("2d"), zb = b.getContext("2d"), [cx, cy, rx, ry] = S.doc ? [450, 640, 430, 560] : [800, 410, 700, 400]; za.imageSmoothingQuality = zb.imageSmoothingQuality = "high"; za.drawImage(v, 0, 0, a.width, a.height); zb.drawImage(a, 0, 0, b.width, b.height); za.drawImage(b, 0, 0, a.width, a.height); za.globalAlpha = mod.emDam || 0.5; za.fillStyle = mod.emMau || m.nen; za.fillRect(0, 0, a.width, a.height); za.globalAlpha = 1;
      const q = S.s / n; za.globalCompositeOperation = "destination-in"; za.setTransform(rx * q, 0, 0, ry * q, (S.ox + cx * S.s) / n, (S.oy + cy * S.s) / n); const g = za.createRadialGradient(0, 0, 0, 0, 0, 1); [[0, 1], [0.45, 0.94], [0.72, 0.56], [0.9, 0.14], [1, 0]].forEach(([p, k]) => g.addColorStop(p, `rgba(0,0,0,${k * mod.em})`)); za.fillStyle = g; za.fillRect(-9, -9, 18, 18); za.setTransform(1, 0, 0, 1, 0, 0); y.globalAlpha = 1; y.drawImage(a, 0, 0, v.width, v.height);
    };
    // chi tiết động đi qua vùng giữa thì mờ bớt: nhân độ đậm với S.em(X, Y)
    S.em = (X, Y) => { if (S.may || !mod.em) return 1; const [cx, cy, rx, ry] = S.doc ? [450, 760, 400, 620] : [800, 520, 620, 420], d = Math.hypot((X - cx) / rx, (Y - cy) / ry); return 1 - 0.68 * kep((1.05 - d) / 0.45); };
    S.phong = (img, X, Y, w, h) => { const v = mk(w * S.s, h * S.s), y = v.getContext("2d"); y.imageSmoothingQuality = "high"; y.drawImage(img, 0, 0, v.width, v.height); v.o = [X, Y, w, h]; return v; };
    // vẽ nền: một ảnh, hoặc nhiều ảnh nối tiếp, trộn theo p (0..1). S.nen(a) · S.nen(a, b, p) · S.nen([a, b, c], p)
    S.nen = (a, b, p) => {
      if (Array.isArray(a)) { const n = a.length - 1, q = kep(+b || 0) * n, i = Math.min(n - 1, Math.floor(q)); b = a[i + 1]; a = a[i]; p = q - i; }
      const lay = (i) => { let v = NEN.get(i); if (!v) NEN.set(i, (v = phong(i))); return v; };
      let n;
      if (!b || p <= 0.0015) n = lay(a);
      else if (p >= 0.9985) n = lay(b);
      else { const A = lay(a), B = lay(b); if (!nenC) { nenC = mk(cv.width, cv.height); nenP = -1; } if (nenA !== a || nenB !== b || Math.abs(p - nenP) > 0.0025) { const y = nenC.getContext("2d", { alpha: false }); y.globalAlpha = 1; y.drawImage(A, 0, 0); y.globalAlpha = p; y.drawImage(B, 0, 0); nenP = p; nenA = a; nenB = b; } n = nenC; }
      x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1; x.globalCompositeOperation = "source-over"; x.drawImage(n, 0, 0); he();
    };
    // bản biến sắc của ảnh nền, vẽ một lần: S.bien(ảnh, (y, w, h, q) => …) với q là số điểm ảnh trên một đơn vị thiết kế
    S.bien = (img, f) => { const c2 = mk(img.width, img.height), y = c2.getContext("2d"); y.drawImage(img, 0, 0); f(y, c2.width, c2.height, c2.height / S.H); return c2; };
    S.loe = (y, q, X, Y, R, m, a, sy = 1) => { y.save(); y.globalCompositeOperation = "lighter"; y.globalAlpha = a; y.drawImage(Canh.ve.quang(m, 128), (X - R) * q, (Y - R * sy) * q, 2 * R * q, 2 * R * sy * q); y.restore(); };
    // quầng sáng vẽ sẵn đúng cỡ điểm ảnh (bán kính r theo khung thiết kế); S.dat đặt nguyên điểm, không phải phóng lại nên rất nhẹ
    S.vang = (mau, r, sy = 1) => { const R2 = Math.max(2, Math.round(r * S.s)), k = `${mau}|${R2}|${sy}`; if (QS[k]) return QS[k]; const v = mk(R2 * 2, R2 * 2 * sy), y = v.getContext("2d"); y.drawImage(Canh.ve.quang(mau, Math.min(128, Math.max(16, R2))), 0, 0, v.width, v.height); return (QS[k] = v); };
    S.dat = (img, X, Y, a = 1) => { if (a <= 0.004) return; x.globalAlpha = a > 1 ? 1 : a; x.setTransform(1, 0, 0, 1, 0, 0); x.drawImage(img, Math.round(S.ox + X * S.s - img.width / 2), Math.round(S.oy + Y * S.s - img.height / 2)); he(); };
    // về hệ toạ độ thiết kế
    const he = (S.he = () => x.setTransform(S.s, 0, 0, S.s, S.ox, S.oy));
    const veMot = (t) => { x.globalAlpha = 1; x.globalCompositeOperation = "source-over"; he(); S.t = t; tinhLang() ? S.nen(S.anh[S.doc ? "doc" : "nen"]) : mod.ve(S, x, t); if (laSan) { x.globalAlpha = 1; x.globalCompositeOperation = "source-over"; he(); KHO.buc.ve(S, x, t); } x.globalAlpha = 1; x.globalCompositeOperation = "source-over"; };
    const tinhLang = () => laSan && !mod.anhSan; // sân chờ dùng ảnh tĩnh của cảnh
    const dungLai = () => { mod.dung && !tinhLang() && mod.dung(S); laSan && KHO.buc.dung(S); };
    const nhip = (now) => {
      raf = 0; if (huy || dung) return;
      raf = requestAnimationFrame(nhip);
      const g = now - truoc, buoc = (may ? 32 : 0) - 3;
      if (g < buoc) return;
      truoc = now;
      const dt = Math.min(0.06, g / 1000); tg += dt; S.dt = dt;
      if (Math.abs(dich - S.p) > 0.0004) S.p += (dich - S.p) * (1 - Math.exp(-dt * 0.95)); else S.p = dich;
      veMot(tg);
      // máy yếu thì tự hạ độ mịn, không để giật
      if (g < 400) { tong += g; if (++dem >= 45) { const tb = tong / dem; dem = tong = 0; if (tb > (may ? 46 : 23.5)) { if (++cham >= 2 && S.chat > 0) { cham = 0; S.chat--; kich(); dungLai(); } } else { cham = 0; if (tb < (may ? 36 : 18) && S.chat < 2) { if (++ranh >= 14 && hoi < 2) { ranh = 0; hoi++; S.chat++; kich(); dungLai(); } } else ranh = 0; } } }
    };
    const chay = () => { if (!huy && !dung && xong && dong && !raf) { truoc = performance.now(); dem = tong = 0; raf = requestAnimationFrame(nhip); } };
    const nap = () => {
      const l = ++lan, A = laSan ? mod.anhSan || { ngang: ["nen"], doc: ["doc"] } : (may && mod.anhMay) || mod.anh || {}, ds = [...((S.doc ? A.doc : A.ngang) || []), ...(A.chung || [])];
      return Promise.all(ds.map((f) => taiAnh(`${c.id}-${f}`).then((i) => [f, i]))).then((r) => {
        if (huy || l !== lan) return;
        S.anh = Object.fromEntries(r); S.diu = laSan ? (mod.anhSan ? 0 : 0.42) : may ? (mod.diu == null ? 0.55 : mod.diu) : 0; NEN.clear(); nenA = null;
        dungLai();
        xong = true; if (!tg) tg = mod.t0 || 8;
        veMot(tg); cv.style.opacity = 1; chay();
      });
    };
    const loi = (e) => { console.warn(e); if (huy) return; d.style.backgroundImage = `url("${Canh.anh(c.id, S.doc ? "doc" : "nen")}")`; d.style.backgroundSize = "cover"; d.style.backgroundPosition = "center"; };
    kich();
    const san = Promise.all([taiMa(c.id), laSan && taiMa("buc")]).then(() => { if (huy) return; mod = KHO[c.id]; if (!mod) throw new Error("Cảnh trống " + c.id); return nap(); }).catch(loi);
    let hen = 0;
    const co = () => { clearTimeout(hen); hen = setTimeout(() => { if (huy || (el.clientWidth === S.w && el.clientHeight === S.h)) return; const doi = kich(); if (!mod) return; if (doi) nap().catch(loi); else if (xong) { dungLai(); veMot(tg); } }, 90); };
    const ro = window.ResizeObserver ? new ResizeObserver(co) : null;
    ro ? ro.observe(el) : addEventListener("resize", co);
    const an = () => { if (document.hidden) { cancelAnimationFrame(raf); raf = 0; } else chay(); };
    document.addEventListener("visibilitychange", an);
    return {
      id: c.id, el: d, lop, S, san,
      khung,
      // Điểm trên đường (0..1) → toạ độ điểm ảnh trong el, kèm cỡ đã nhân theo khung
      vt: (p) => { const q = Canh.duong(c.id, S.doc).vt(p), K = khung(); return { ...q, x: Q.x + (K.x + q.x * K.s) * Q.z, y: Q.y + (K.y + q.y * K.s) * Q.z, k: q.k * K.s * Q.z }; },
      // Máy quay lướt tới điểm p trên đường (phóng z lần, mặc định 1,45 ở khung dọc); nhin(null) là về toàn cảnh. Trả về Promise khi lướt xong
      nhin: (p, ms = 700, z = S.doc ? 1.45 : 1.3) => {
        if (vai === "may" && o.duong == null) { S.duong = p != null; if (xong && (!dong || dung)) veMot(tg); } // máy quay bám đường thì hiện nét đứt
        const K = khung(), q = p == null ? null : Canh.duong(c.id, S.doc).vt(p), k = q ? Math.max(1, z) : 1, X = q ? K.x + q.x * K.s : 0, Y = q ? K.y + (q.y - 40) * K.s : 0;
        Q = { z: k, x: q ? kep(S.w / 2 - X * k, S.w - S.w * k, 0) : 0, y: q ? kep(S.h * 0.54 - Y * k, S.h - S.h * k, 0) : 0 };
        const t = calm() ? 0 : Math.max(0, +ms || 0); quay.style.transition = t ? `transform ${t}ms cubic-bezier(.45,.05,.2,1)` : "none"; quay.style.transform = k === 1 ? "none" : `translate(${Q.x}px,${Q.y}px) scale(${k})`;
        return new Promise((r) => setTimeout(r, t));
      },
      // Bục chờ (vai "san"), đã đổi ra điểm ảnh trong el: {x, y chỗ đặt chân, cao nhân vật, dai: đường ellipse mép trên dải tên và chiều cao dải}
      buc: () => { const b = Canh.buc(c.id, S.doc), K = khung(), f = (e) => ({ x: K.x + b.x * K.s, y: K.y + e.y * K.s, rx: e.rx * K.s, ry: e.ry * K.s }); return { x: K.x + b.x * K.s, y: K.y + b.y * K.s, k: K.s, cao: b.nv * K.s, tren: f(b.tren), dai: Object.assign(f(b.giua), { cao: b.cao1 * K.s }), duoi: f(b.duoi) }; },
      ten: (t) => { S.ten = String(t || ""); const lam = () => { if (huy || !S.b) return; S.b.chu = S.ten; KHO.buc.chu(S); if (xong && (!dong || dung)) veMot(tg); }; lam(); if (S.ten && document.fonts && document.fonts.load) document.fonts.load("800 25px Nunito", S.ten).then(lam, () => {}); }, // tên chạy quanh bục
      codong: (on) => { S.codong = on ? "du" : "tren"; }, // hiện thêm cổ động viên ở hai lề dưới (khi hai lề trống)
      nhan: (p) => { dich = kep(+p || 0); if (!dong || dung) { S.p = dich; if (xong) veMot(tg); } },
      ngung: (on) => { dung = !!on; if (dung) { cancelAnimationFrame(raf); raf = 0; } else chay(); },
      ve: (t) => { if (t != null) tg = t; if (xong) veMot(tg); }, // vẽ đúng một khung (chụp ảnh, chạy thử)
      huy: () => { huy = true; cancelAnimationFrame(raf); clearTimeout(hen); ro ? ro.disconnect() : removeEventListener("resize", co); document.removeEventListener("visibilitychange", an); d.remove(); }
    };
  };
  Canh.yen = calm;
})();
