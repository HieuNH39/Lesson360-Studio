/* Khung dựng PowerPoint: chữ tự đo và tự chọn cỡ, thẻ, huy hiệu, ảnh, công thức; hậu kì gắn hiệu ứng theo tên đối tượng.
   Quy ước tên (thầy cô xem trong khung Selection Pane):
     A{n}_…  hiện ở lần bấm n · Z{n}_… ẩn ở lần bấm n
     T{k}_btn… nút bấm k · T{k}_fx… hiện khi bấm nút k · T{k}_out… ẩn khi bấm nút k · T{k}s{m}_… lần bấm thứ m+1 vào nút đó
     Cap_…   chú thích, trang trí: đứng yên.
   Mọi thứ nằm trực tiếp trên trang nên chọn, sửa, xoá được; trang mẫu chỉ có nền và ô tiêu đề. */
(function () {
  const L360 = window.L360;
  const u = L360.u;
  const W = 13.333, H = 7.5, MX = 0.6, CW = W - 2 * MX, MIN = 20, MINC = 13;
  const Y0 = 1.62, Y1 = 7.02; // vùng nội dung
  const arr = (x) => (Array.isArray(x) ? x : x == null || x === "" ? [] : [x]);
  const PX0 = (L360.PX = {});

  /* ---------- Biểu tượng đặc 24 × 24 (vẽ tay) ---------- */
  const IC = {
    lich: "M7 2h2v2h6V2h2v2h2a2 2 0 0 1 2 2v13a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2zM5 9v10h14V9zm2 2h3v3H7zm5 0h3v3h-3z",
    bando: "M9 3L3 5.4V21l6-2.4 6 2.4 6-2.4V3l-6 2.4zm.8 2.4l4.4 1.8v11.4l-4.4-1.8z",
    kinh: "M10 2a8 8 0 1 0 4.9 14.3l5.4 5.4 1.9-1.9-5.4-5.4A8 8 0 0 0 10 2zm0 2.8a5.2 5.2 0 1 1 0 10.4 5.2 5.2 0 0 1 0-10.4z",
    sach: "M12 5.5C9.8 3.9 6.6 3.3 2 3.5v15c4.6-.2 7.8.4 10 2 2.2-1.6 5.4-2.2 10-2v-15c-4.6-.2-7.8.4-10 2zM11 17.6c-1.900-.8-4.100-1.200-7-1.200V5.600c3 0 5.300.5 7 1.500z",
    cuon: "M6 2h12a3 3 0 0 1 3 3v2h-4v11a4 4 0 0 1-4 4H5a3 3 0 0 1-3-3v-1h10v1a1.500 1.500 0 0 0 3 0V5H7v11H4V4a2 2 0 0 1 2-2zm3 6h4v1.800H9zm0 3.600h4v1.800H9z",
    dongho: "M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm-1.200 4.500h2.400v5l3.700 2.200-1.200 2-4.900-2.900z",
    cat: "M5 2h14v3h-1.500c0 3.500-1.800 5.500-3.800 7 2 1.500 3.800 3.500 3.800 7H19v3H5v-3h1.500c0-3.500 1.800-5.500 3.800-7-2-1.500-3.800-3.500-3.800-7H5zm4.200 4.500h5.600C14.500 8.300 13.300 9.500 12 10.500 10.700 9.500 9.500 8.300 9.200 6.500z",
    lua: "M12.500 1.500c.6 3.700-1.500 5.300-3.300 7.500C7.500 11 6 12.800 6 15.500A6.300 6.300 0 0 0 12.300 22 6.200 6.200 0 0 0 18.500 15.600c0-2.500-1.200-4.100-2.300-5.600-.2 1.400-.8 2.300-1.900 3 .3-4.500-.3-8.500-1.800-11.500zM12.200 14c1.500 1.300 2.300 2.400 2.300 3.800a2.300 2.300 0 0 1-4.600 0c0-1.400.9-2.500 2.300-3.800z",
    but: "M21.700 5.300l-3-3a1 1 0 0 0-1.400 0L6 13.600 3 21l7.400-3L21.700 6.700a1 1 0 0 0 0-1.400zM12.500 13.700a1.600 1.600 0 1 1-2.200-2.200 1.600 1.600 0 0 1 2.200 2.200z",
    chuong: "M12 2a1.700 1.700 0 0 0-1.700 1.700v.6A6.500 6.500 0 0 0 5.500 10.500c0 4.500-1.300 5.800-2.500 7h18c-1.200-1.200-2.500-2.500-2.500-7a6.500 6.500 0 0 0-4.800-6.200v-.6A1.700 1.700 0 0 0 12 2zm-2.600 17a2.600 2.600 0 0 0 5.200 0z",
    thu: "M3 5h18a1 1 0 0 1 .8.400L12 13 2.200 5.400A1 1 0 0 1 3 5zm-1 3v10a1 1 0 0 0 1 1h18a1 1 0 0 0 1-1V8l-10 7.700z",
    mattroi: "M12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10zM11 1h2v4h-2zm0 18h2v4h-2zM1 11h4v2H1zm18 0h4v2h-4zM4.900 3.500l2.800 2.800-1.400 1.400-2.800-2.800zm12.800 12.800l2.800 2.800-1.400 1.400-2.800-2.800zM19.100 3.500l1.400 1.400-2.800 2.800-1.400-1.400zM6.300 16.300l1.400 1.400-2.800 2.800-1.400-1.400z",
    can: "M11 2h2v2.200l6.500 1.300 3 7.500a3.800 3.800 0 0 1-7.200 0l2.300-5.700L13 6.400V19h4v2.500H7V19h4V6.400l-4.600.9L8.700 13a3.800 3.800 0 0 1-7.200 0l3-7.500L11 4.200zM5.100 8.600L3.500 12.700h3.200zm13.800 0l-1.600 4.100h3.200z",
    manh: "M9.500 3.500a2.300 2.300 0 0 1 4.600 0c0 .6-.2 1-.500 1.500H19v5.400c.5-.3.9-.5 1.500-.5a2.300 2.300 0 0 1 0 4.600c-.6 0-1-.2-1.500-.5V20h-5.400c.3-.5.500-.9.500-1.500a2.300 2.300 0 0 0-4.600 0c0 .6.2 1 .5 1.500H4v-5.500c.5.3.9.5 1.500.5a2.300 2.300 0 0 0 0-4.600c-.6 0-1 .2-1.500.5V5h6c-.3-.5-.5-.9-.5-1.500z",
    thuoc: "M16.500 1.500l6 6-15 15-6-6zM15 6l1.500 1.500 1-1L16 5zM12 9l2.500 2.500 1-1L13 8zm-3 3l1.500 1.500 1-1L10 11zm-3 3l2.500 2.500 1-1L7 14z",
    bo: "M8 5.500a4 4 0 0 1 8 0l2.300-2 1.200 1.500-3 2.500c.3.500.5 1 .600 1.500H21v2h-3.500v2H21v2h-3.600c-.1.700-.3 1.300-.600 1.900l3.200 2.600-1.300 1.500-3-2.400A5.500 5.500 0 0 1 13 20V10h-2v10a5.500 5.500 0 0 1-2.700-1.400l-3 2.400L4 19.500l3.200-2.600c-.3-.6-.5-1.200-.6-1.900H3v-2h3.500v-2H3V9h3.900c.1-.5.3-1 .600-1.500l-3-2.500 1.200-1.500z",
    nui: "M9 4l5 8.500 2-3L23 21H1zm0 4.300l-2.300 4.400 2.300-.9 2 1.300z",
    co: "M4 2h2v1.500c4-2 7 2 14 0v11c-7 2-10-2-14 0V22H4z",
    binh: "M8 2h8v2h-1v5l5.600 10a2 2 0 0 1-1.800 3H5.200a2 2 0 0 1-1.800-3L9 9V4H8zm3 2v5.600L8.200 14.500h7.600L13 9.600V4z",
    ma: "M8.500 6.500L3 12l5.500 5.500 1.900-1.900L6.800 12l3.600-3.600zm7 0l-1.900 1.900 3.600 3.600-3.600 3.600 1.900 1.900L21 12z",
    nhac: "M20 2v14.500a3.500 3.500 0 1 1-2.500-3.300V7.500L9.500 9v10a3.500 3.500 0 1 1-2.500-3.300V5z",
    bong: "M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm0 3.500l3 2.200-1.100 3.500h-3.800L9 7.700zM5 9.500l2.800 1.200L8.600 14l-2.300 2A8 8 0 0 1 4 11zm14 0l1 1.500a8 8 0 0 1-2.300 5l-2.300-2 .800-3.300zM9.500 15.500h5l1 2.800a8 8 0 0 1-7 0z",
    tim: "M12 21.300C5.500 16.500 2 12.800 2 8.700A5.200 5.200 0 0 1 7.200 3.500c1.900 0 3.700 1 4.800 2.600 1.100-1.600 2.900-2.600 4.800-2.600A5.200 5.200 0 0 1 22 8.700c0 4.100-3.500 7.800-10 12.600z",
    noi: "M4 3h16a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2h-8l-6 5v-5H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2zm3 5v2h10V8zm0 3.800v2h7v-2z",
    den: "M12 2a7 7 0 0 0-4 12.700c.6.500 1 1.200 1 2V17h6v-.3c0-.8.4-1.500 1-2A7 7 0 0 0 12 2zM9 18.500h6V20H9zm1.200 2.500h3.600l-1 1.500h-1.600z",
    dich: "M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm0 3a7 7 0 1 1 0 14 7 7 0 0 1 0-14zm0 3a4 4 0 1 0 0 8 4 4 0 0 0 0-8z",
    khoa: "M8 7a5 5 0 1 0 4.700 6.700H15V17h3.500v-3.300H22V10.300h-9.300A5 5 0 0 0 8 7zm0 3.300a1.700 1.700 0 1 1 0 3.400 1.700 1.700 0 0 1 0-3.400z",
    qua: "M8 2.500c1.800 0 3 1.300 4 3 1-1.700 2.200-3 4-3 2.600 0 3.600 2.700 2.200 4.500H21v5H13V7h-2v5H3V7h2.800C4.400 5.200 5.400 2.500 8 2.500zM4 13.500h7V21H5a1 1 0 0 1-1-1zm9 0h7V20a1 1 0 0 1-1 1h-6z",
    vong: "M12 3a9 9 0 0 1 8.500 6H18a6.700 6.700 0 0 0-11.500-1.700L9 9.800H2.500V3.300L4.900 5.700A9 9 0 0 1 12 3zm9.500 11.200v6.500l-2.400-2.400A9 9 0 0 1 3.500 15H6a6.700 6.700 0 0 0 11.500 1.700L15 14.200z",
    nhom: "M8 4a3.300 3.300 0 1 0 0 6.600A3.300 3.300 0 0 0 8 4zm8.500 1a2.800 2.800 0 1 0 0 5.600 2.800 2.800 0 0 0 0-5.600zM8 12c-3.700 0-6.500 2-6.500 5v2h13v-2c0-3-2.800-5-6.500-5zm8.500 0c-.7 0-1.300.1-1.900.3 1.600 1.200 2.400 2.800 2.400 4.700v2h5.500v-1.800c0-3-2.500-5.200-6-5.200z",
    cup: "M6 2h12v2h4v3a5 5 0 0 1-4.600 5 6 6 0 0 1-4.200 3.300V18H17v3.500H7V18h3.800v-2.700A6 6 0 0 1 6.600 12 5 5 0 0 1 2 7V4h4zm0 4H4v1c0 1.300.8 2.300 2 2.800zm12 0v3.800c1.200-.5 2-1.500 2-2.800V6z",
    nha: "M12 2.500L1.500 11.500l1.500 1.700 1.500-1.300V21h5.700v-6h3.600v6h5.700v-9.100l1.500 1.300 1.500-1.700z",
    bieudo: "M3 3h2.500v15.500H21V21H3zm5 8h3v6H8zm4.700-5h3v11h-3zM17.400 9h3v8h-3z",
    phim: "M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zM9.500 7l8 5-8 5z",
    mic: "M12 2a3.500 3.500 0 0 0-3.500 3.500v6a3.500 3.500 0 0 0 7 0v-6A3.500 3.500 0 0 0 12 2zM4.500 10.500h2.300a5.200 5.200 0 0 0 10.400 0h2.300a7.500 7.500 0 0 1-6.300 7.400V20H17v2H7v-2h3.800v-2.100a7.500 7.500 0 0 1-6.300-7.400z",
    mat: "M12 5C6.500 5 2.500 9 1 12c1.500 3 5.500 7 11 7s9.500-4 11-7c-1.500-3-5.500-7-11-7zm0 2.500a4.500 4.500 0 1 1 0 9 4.500 4.500 0 0 1 0-9zm0 2.300a2.200 2.200 0 1 0 0 4.400 2.200 2.200 0 0 0 0-4.400z",
    hienvi: "M9 2h4v2h1v7h-1v1.500H9V11H8V4h1zm6.500 4.500A7.500 7.500 0 0 1 17.600 18H20v3H4v-3h9.300a4.700 4.700 0 0 0 2.200-8.200zM6 14h9v2H6z",
    la: "M21 3C11 3 4 6.500 4 13.500c0 1.600.4 2.900 1.100 4L3 20.500 4.700 22l2.200-2.800c1.100.6 2.300.8 3.600.8C18 20 21 12 21 3zM8 16.500C9 13 12 10 16 8.500c-3 2.500-5 5-6 9z",
    sao: "M12 2l3 6.600 7.200.8-5.400 4.800 1.600 7.100L12 17.600l-6.400 3.700 1.600-7.100L1.800 9.400 9 8.600z",
    tich: "M9.500 18.500L3 12l2.300-2.300 4.200 4.200 9.200-9.200L21 7z",
    hoi: "M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm0 4.200c2.400 0 4.200 1.500 4.200 3.700 0 1.700-.9 2.600-1.900 3.300-.8.6-1.200.9-1.200 1.800h-2.300c0-1.900.9-2.700 1.900-3.400.8-.6 1.200-.9 1.200-1.600 0-.9-.7-1.600-1.900-1.600-1.200 0-2 .7-2.200 1.900l-2.300-.4c.3-2.200 2-3.700 4.500-3.700zM12 16a1.400 1.400 0 1 1 0 2.800A1.400 1.400 0 0 1 12 16z",
    chop: "M13.500 1.500L4 13.500h6.500L9 22.500 20 9.500h-7z",
    nguyentu: "M12 10a2 2 0 1 0 0 4 2 2 0 0 0 0-4zM12 1.500c2 0 3.600 2.200 4.400 5.500 3.300-1 6-.8 7 .900 1 1.700-.1 4.200-2.500 6.600 0 0-1.500-1.300-1.600-1.400 1.800-1.800 2.400-3.400 2.100-4-.4-.700-2.400-.800-5-.1a22 22 0 0 1 0 6c2.600.700 4.600.6 5-.1l1.900 1.100c-1 1.700-3.700 1.900-7 .9-.8 3.300-2.400 5.500-4.400 5.500S8.400 20 7.600 16.700c-3.300 1-6 .8-7-.900-1-1.700.1-4.200 2.500-6.600l1.600 1.400c-1.800 1.800-2.400 3.400-2.100 4 .4.700 2.400.8 5 .1a22 22 0 0 1 0-6c-2.600-.7-4.600-.6-5 .1L.7 7.900c1-1.700 3.700-1.900 7-.9C8.400 3.700 10 1.500 12 1.500zm0 2.200c-.8 0-1.600 1.400-2.200 4 .7.2 1.400.5 2.200.900.7-.3 1.500-.6 2.200-.9-.6-2.600-1.400-4-2.200-4zm-2.500 6.700a18 18 0 0 0 0 3.200l2.500 1.500 2.500-1.500a18 18 0 0 0 0-3.200L12 8.900zM9.800 16.300c.6 2.600 1.400 4 2.200 4s1.600-1.400 2.200-4c-.7-.2-1.500-.5-2.200-.9-.8.4-1.500.7-2.200.9z",
    dia: "M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zM4.300 13h3.500c.1 2 .5 3.800 1.100 5.200A8 8 0 0 1 4.300 13zm0-2a8 8 0 0 1 4.600-5.200C8.300 7.200 7.900 9 7.800 11zm6 2h3.400c-.2 3.600-1.200 6-1.700 6.300-.5-.3-1.500-2.700-1.700-6.300zm0-2c.2-3.600 1.200-6 1.700-6.300.5.3 1.500 2.700 1.700 6.300zm4.800 7.200c.6-1.400 1-3.200 1.100-5.200h3.500a8 8 0 0 1-4.600 5.200zM16.200 11c-.1-2-.5-3.800-1.100-5.200a8 8 0 0 1 4.600 5.200z",
    bangkiem: "M9 2h6v2h3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h3zm1 11.500l-2-2-1.500 1.500 3.500 3.500 7-7L15.500 8z",
    khien: "M12 1.500l8.500 3v7c0 5-3.500 8.800-8.500 11-5-2.200-8.500-6-8.500-11v-7zM11 15.800l6-6-1.700-1.700-4.300 4.300-2.100-2.100-1.700 1.700z",
    lienket: "M10.600 13.400a4 4 0 0 0 5.700 0l3.500-3.500a4 4 0 0 0-5.700-5.700l-1.800 1.800 1.700 1.700 1.800-1.800a1.600 1.600 0 0 1 2.300 2.300l-3.500 3.500a1.600 1.600 0 0 1-2.300 0zm2.800-2.800a4 4 0 0 0-5.700 0l-3.500 3.500a4 4 0 0 0 5.700 5.700l1.800-1.800-1.700-1.700-1.800 1.800a1.600 1.600 0 0 1-2.300-2.300l3.500-3.500a1.600 1.600 0 0 1 2.300 0z",
    loa: "M3 9h4l6-5v16l-6-5H3zm12.500-1.500a6 6 0 0 1 0 9l-1.300-1.500a4 4 0 0 0 0-6zm2.700-3a10 10 0 0 1 0 15l-1.400-1.600a8 8 0 0 0 0-11.800z",
    nut: "M9 1.500a4 4 0 0 1 4 4V9l5.500 1.300a3 3 0 0 1 2.300 3.400l-1 5.800A3 3 0 0 1 16.800 22H11a4 4 0 0 1-3.300-1.700L3.500 14.500 5 13l3 1.500V5.500a1 1 0 0 1 2 0V11H9z"
  };
  // Chọn biểu tượng theo tên trang, rồi theo loại nội dung.
  const IC_TU = [
    [/lược đồ|bản đồ|vị trí|địa điểm|đường đi|hành quân/i, "bando"], [/thí nghiệm|phản ứng|hoá chất|dung dịch/i, "binh"], [/trò chơi|thắp|rung chuông/i, "chuong"], [/vận dụng|về nhà|dự án/i, "co"], [/luyện tập|củng cố|bài tập/i, "bangkiem"], [/khởi động|mở đầu/i, "chop"],
    [/ghi (bài|vở)|ghi vào vở/i, "but"], [/lời dụ|tư liệu|sử liệu|văn bản|chiếu|hịch|cáo|đoạn trích/i, "cuon"], [/nhóm|thảo luận|phân công/i, "nhom"], [/bài hát|giai điệu|nhịp|tiết tấu|âm nhạc|giọng/i, "nhac"], [/video|phim/i, "phim"], [/nghe|listen/i, "loa"], [/nói|speak|hội thoại|dialogue/i, "noi"], [/đọc|read|văn/i, "sach"],
    [/tế bào|kính hiển vi|nguyên phân|vi khuẩn/i, "hienvi"], [/cây|lá|quang hợp|sinh thái|môi trường/i, "la"], [/điện|năng lượng|công suất/i, "chop"], [/mã lệnh|đoạn mã|chương trình|code|python|thuật toán|lập trình/i, "ma"], [/mật mã|bí mật|bí ẩn/i, "khoa"], [/chứng minh|vì sao|tại sao|why/i, "den"], [/so sánh|khác nhau|đối chiếu|thế nào là hơn/i, "can"], [/đo|vẽ hình|tam giác|đường thẳng|độ dài/i, "thuoc"], [/bao nhiêu|số liệu|biểu đồ|thống kê|đồ thị/i, "bieudo"],
    [/tết|ngày|năm|thời gian|lịch/i, "lich"], [/quan sát|nhìn|xem/i, "mat"], [/bóng|chạy|nhảy|động tác/i, "bong"], [/cảm xúc|yêu thương|gia đình/i, "tim"], [/thế giới|châu|toàn cầu/i, "dia"], [/\?$/, "hoi"]
  ];
  const IC_LOAI = { timeline: "lich", flow: "vong", cycle: "vong", mindmap: "den", compare: "can", venn: "can", pyramid: "nui", stats: "bieudo", chart: "bieudo", dothi: "bieudo", bangsolieu: "bieudo", quote: "cuon", tulieu: "cuon", image: "mat", gallery: "mat", map: "bando", luocdo: "bando", keyterms: "khoa", text: "sach", list: "bangkiem", video: "phim", formula: "thuoc", steps: "thuoc", loigiai: "thuoc", hinhve: "thuoc", experiment: "binh", hatvimo: "nguyentu", mach: "chop", passage: "sach", docvan: "sach", dialogue: "noi", vocab: "sach", code: "ma", chaytungbuoc: "ma", luudo: "ma", hinhchuthich: "hienvi", cochet: "hienvi", sodolai: "hienvi", latcat: "nui", tiettau: "nhac", khuongnhac: "nhac", santap: "bong", dongtac: "bong", nghe: "loa", khungnoi: "noi", dieuluat: "can", cards: "manh", lienket: "lienket", conclusion: "den", question: "hoi" };
  function chonIcon(t, loai) {
    const x = IC_TU.find(([re]) => re.test(t || ""));
    return x && (x[1] !== "hoi" || !IC_LOAI[loai]) ? x[1] : IC_LOAI[loai] || (x && x[1]) || "sach";
  }

  /* ---------- Chữ có định dạng nhẹ → các đoạn: [{o: thụt đầu dòng, r:[{t,b,i,u,c,tex}]}] ---------- */
  const DVI = /(\d) (?=(?:m|cm|mm|km|nm|kg|g|mg|s|h|l|L|ml|mL|N|J|W|V|A|K|Pa|M|m²|m³|km²|ha|%|giờ|phút|giây|tấn|triệu|tỉ|nghìn|vạn|người|năm|điểm|tiết)(?![\p{L}\d]))/gu;
  function nghia(md, o = {}) {
    const M = L360.Math;
    const t0 = String(md == null ? "" : md).replace(/\r/g, "").replace(/<br\s*\/?>/gi, "\n").replace(DVI, "$1\u00A0");
    const out = [];
    t0.split("\n").forEach((dong) => {
      let t = dong.trim();
      if (!t) return;
      const o1 = /^[-•*]\s+/.test(t);
      if (o1) t = t.replace(/^[-•*]\s+/, "");
      t = t.replace(/^#+\s*/, "");
      const giu = [];
      if (M && M.has(t)) t = M.split(t).map((x) => (x.tex != null ? (giu.push(x.tex), `\uE010${giu.length - 1}\uE011`) : x.s)).join("");
      const r = [];
      const day = (s, k) => {
        s.split(/(\uE010\d+\uE011)/).forEach((x) => {
          if (!x) return;
          const m = x.match(/^\uE010(\d+)\uE011$/);
          r.push(Object.assign({}, k, m ? { tex: giu[Number(m[1])], t: M.text(giu[Number(m[1])]) } : { t: x }));
        });
      };
      t.split(/(\*\*[^*]+\*\*|(?<![\p{L}\d*])\*[^*\s][^*]*\*(?![\p{L}\d*])|__[^_]+__)/u).forEach((x) => {
        if (!x) return;
        if (/^\*\*[^*]+\*\*$/.test(x)) day(x.slice(2, -2), { b: true, nh: true });
        else if (/^__[^_]+__$/.test(x)) day(x.slice(2, -2), { u: true });
        else if (/^\*[^*]+\*$/.test(x)) day(x.slice(1, -1), { i: true });
        else day(x, {});
      });
      out.push({ o: o1, r });
    });
    if (o.phuDinh) out.forEach((d) => (d.r = d.r.flatMap(tachKhong)));
    return out.length ? out : [{ o: false, r: [{ t: "" }] }];
  }
  /* Từ "không" trong câu hỏi phủ định ("Ý nào không đúng…") được làm nổi; câu hỏi có – không thì giữ nguyên. */
  const PD = [/((?:nào|đâu|gì|sau đây|dưới đây|này)(?:(?![.?!;]).)*?(?<![\p{L}]))(không|KHÔNG|Không|chưa(?=\s+(?:đúng|chính xác|phù hợp)))(?=\s+(?!những|chỉ|ạ|gian|khí|quân|trung|lưu|phận|kích|số|vận|ngừng|ít|ai|trọng|tặc)[\p{L}])/u, /()((?<![\p{L}])(?:không|KHÔNG|chưa))(?=\s+(?:đúng|phải là|phải|thuộc|chính xác|phù hợp|nằm trong|được coi|xảy ra))/u, /((?:(?:which|what)(?:(?![.?!]).)*?|(?:is|are|does|do) ))(not|NOT)(?=\s)/iu, /()((?<![\p{L}])NOT(?![\p{L}])|(?<![\p{L}])EXCEPT(?![\p{L}]))/u];
  function tachKhong(r) {
    if (r.tex != null || r._k) return [r];
    for (const re of PD) {
      const m = r.t.match(re);
      if (!m) continue;
      const i = m.index + m[1].length;
      return [{ ...r, t: r.t.slice(0, i), _k: 1 }, { ...r, t: m[2], b: true, u: true, k: true, _k: 1 }, { ...r, t: r.t.slice(i + m[2].length), _k: 1 }].filter((x) => x.t);
    }
    return [r];
  }
  const thuan = (md) => nghia(md).map((d) => d.r.map((x) => x.t).join("")).join("\n");

  const tenGon = (t) => thuan(t).replace(/\n/g, " ").replace(/\s*[:.]\s*$/, "").trim() || "Nội dung";
  const haiDong = (t, w, f) => L360.DoChu.rong(tenGon(t), 32, (f || "cam") + "b") > (w || W - 1.52 - MX);

  /* ---------- Nạp ảnh thành phần tử <img> (cắt, thu nhỏ bằng canvas) ---------- */
  const taiAnh = (src) => new Promise((r) => { const im = new Image(); im.onload = () => r(im); im.onerror = () => r(null); im.src = src; });
  function cat(im, w, h, o = {}) {
    if (PX0.catNode && im.b) return PX0.catNode(im, w, h, o); // bộ thử ngoài trình duyệt
    // Cắt giữa ảnh theo tỉ lệ khung, tối đa 1600 px bề ngang.
    const R = w / h, r = im.naturalWidth / im.naturalHeight;
    let sw = im.naturalWidth, sh = im.naturalHeight, sx = 0, sy = 0;
    if (r > R) (sw = sh * R), (sx = (im.naturalWidth - sw) * (o.px == null ? 0.5 : o.px));
    else (sh = sw / R), (sy = (im.naturalHeight - sh) * (o.py == null ? 0.38 : o.py));
    const c = document.createElement("canvas");
    c.width = Math.round(Math.min(1600, Math.max(sw, 480), w * 200));
    c.height = Math.round(c.width / R);
    const g = c.getContext("2d");
    g.imageSmoothingQuality = "high";
    if (!o.trong) (g.fillStyle = "#FFFFFF"), g.fillRect(0, 0, c.width, c.height);
    g.drawImage(im, sx, sy, sw, sh, 0, 0, c.width, c.height);
    return o.trong ? c.toDataURL("image/png") : c.toDataURL("image/jpeg", 0.87);
  }

  /* ====================================================================================================================
     Bộ vẽ trên một tệp PowerPoint */
  function Deck(pptx, nd, o = {}) {
    const N = L360.NhanDien, DC = L360.DoChu, S = pptx.ShapeType;
    const h0 = (c) => String(c || "").replace("#", "").toUpperCase();
    const T = {};
    Object.keys(nd.T).forEach((k) => (T[k] = Array.isArray(nd.T[k]) ? nd.T[k].map(h0) : typeof nd.T[k] === "string" ? h0(nd.T[k]) : nd.T[k]));
    const tnr = /times/i.test(o.font || "");
    const HEAD = tnr ? "Times New Roman" : "Cambria", BODY = tnr ? "Times New Roman" : "Calibri";
    const fH = tnr ? "tnr" : "cam", fB = tnr ? "tnr" : "cal";
    const D = { pptx, nd, T, S, W, H, MX, CW, Y0, Y1, HEAD, BODY, uid: 0, ct: [], anhGoc: {}, bao: [], loai: [], hoa: {}, td: {}, _tr: 0 };
    const nm = (t) => `${t}_${++D.uid}`;
    D.mix = (a, b, t) => h0(N.mix("#" + a, "#" + b, t));
    D.soi = (i) => T.SERIES[((i % T.SERIES.length) + T.SERIES.length) % T.SERIES.length];
    const G = {}; // ảnh đã dựng sẵn
    D.nap = async () => {
      await N.tai(nd);
      const viec = [];
      const them = (k, p) => viec.push(p.then((d) => (G[k] = d)).catch(() => {}));
      them("sang", N.anh(nd, "sang", 1600, 900));
      them("toi", N.anh(nd, "toi", 1600, 900));
      them("bia", N.anh(nd, "bia-nen", 1600, 900));
      them("vien", N.anh(nd, "vien", 1920, 85));
      them("vienToi", N.anh(nd, "vien", 1920, 85, { toi: 1 }));
      them("vo", N.anh(nd, "vo", 1600, 719));
      [0, 1, 2].forEach((k) => them("canh" + k, N.anh(nd, "canh", 820, 858, { k })));
      them("bang", N.anh(nd, "bang", 1920, 677));
      them("canhTron", N.anh(nd, "canh", 760, 760, { k: 1, kieu: "tron" }));
      N.vat(nd).concat(["tiendo", "tiendo-tat"]).forEach((v) => {
        const c = N.cao(nd, /^tiendo/.test(v) ? "tiendo" : v);
        if (!c) return;
        const cao = 460, rong = Math.max(60, Math.min(1100, Math.round((cao * c.w) / c.h)));
        D.hoa[v] = { w: rong, h: cao };
        them("vat:" + v, N.anh(nd, /^tiendo/.test(v) ? v : "vat:" + v, rong, cao));
      });
      const mauIc = { w: "FFFFFF", d: T.DARK, m: T.MAIN, c: T.CAM, g: T.GOLD };
      const canIc = o.icons || Object.keys(IC);
      canIc.forEach((k) => Object.keys(mauIc).forEach((c) => {
        const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="168" height="168"><path fill="#${mauIc[c]}" fill-rule="evenodd" d="${IC[k]}"/></svg>`;
        them("ic:" + k + ":" + c, N.raster(svg, 168, 168));
      }));
      await Promise.all(viec);
      // trang mẫu: chỉ có nền và ô tiêu đề
      const td = (c, them1) => ({ placeholder: { options: Object.assign({ name: "title", type: "title", x: 1.52, y: 0.72, w: W - 1.52 - MX, h: 0.74, fontFace: HEAD, fontSize: 32, bold: true, color: c, align: "left", valign: "middle", margin: 0 }, them1 || {}), text: "" } });
      const nen = (k) => ({ data: (G[k] || "").replace(/^data:/, "") });
      const kemD = "FFFFFF";
      pptx.defineSlideMaster({ title: "Noi dung", background: nen("sang"), objects: [td(T.DARK)] });
      pptx.defineSlideMaster({ title: "Trang vo", background: nen("sang"), objects: [td(T.DARK, { x: 2.95, y: 0.66, w: 9.78, h: 0.7, fontSize: 32 })] });
      pptx.defineSlideMaster({ title: "Nen toi", background: nen("toi"), objects: [td(kemD)] });
      pptx.defineSlideMaster({ title: "Canh", background: nen("sang"), objects: [td(nd.sang ? T.DARK : "FFFFFF")] });
      pptx.defineSlideMaster({ title: "Mo muc", background: nen("toi"), objects: [td(kemD, { x: MX, y: 2.5, w: 6.4, h: 1.5, fontSize: 38, valign: "top" })] });
      pptx.defineSlideMaster({ title: "Bia", background: nen("bia"), objects: [td(nd.sang ? T.DARK : "FFFFFF", { x: MX, y: 2.2, w: 7.2, h: 2.0, fontSize: 54, valign: "top" })] });
    };
    // Vật lớn trên trang bìa: dựng nét hơn, là ảnh rời để thầy cô di chuyển, xoá.
    D.napVat = async (v) => {
      const c = N.cao(nd, v);
      if (!c || D.hoa["roi:" + v]) return;
      const h = Math.min(820, Math.round(c.h * 2)), w = Math.min(1600, Math.round((h * c.w) / c.h));
      D.hoa["roi:" + v] = { w, h };
      G["vat:roi:" + v] = await N.anh(nd, "vat:" + v, w, h);
    };
    D.co = (k) => !!G[k];
    D.du = (k) => (G[k] || "").replace(/^data:/, "");

    /* --- hình, chữ --- */
    const bong = (b = 9, op = 0.2) => ({ type: "outer", blur: b, offset: 2.5, angle: 90, color: T.DARK, opacity: op });
    const ten = (q, md) => nm((q.cap ? "Cap_" : "") + (q.ten || md));
    D.shape = (s, type, x, y, w, h, q = {}) => {
      const p = { x, y, w, h, fill: q.fill ? { color: q.fill, transparency: q.tr || 0 } : { type: "none" }, line: q.line ? { color: q.line, width: q.lw == null ? 1.25 : q.lw, dashType: q.dash } : { type: "none" }, objectName: ten(q, "Hinh") };
      if (q.r != null) p.rectRadius = Math.min(q.r, Math.min(w, h) / 2);
      if (q.bong) p.shadow = bong(q.bong === true ? 9 : q.bong);
      if (q.xoay) p.rotate = q.xoay;
      if (q.lat) p.flipH = true;
      if (q.up) p.flipV = true;
      s.addShape(type, p);
    };
    D.rect = (s, x, y, w, h, q) => D.shape(s, S.rect, x, y, w, h, q);
    D.rrect = (s, x, y, w, h, q = {}) => D.shape(s, S.roundRect, x, y, w, h, Object.assign({ r: 0.1 }, q));
    D.oval = (s, x, y, w, h, q) => D.shape(s, S.ellipse, x, y, w, h, q);
    D.the = (s, x, y, w, h, q = {}) => D.rrect(s, x, y, w, h, Object.assign({ fill: T.CARD, line: T.LINE, bong: true }, q));
    D.duong = (s, x1, y1, x2, y2, q = {}) => {
      const x = Math.min(x1, x2), y = Math.min(y1, y2);
      s.addShape(S.line, { x, y, w: Math.abs(x2 - x1), h: Math.abs(y2 - y1), flipH: x2 < x1, flipV: y2 < y1, line: { color: q.c || T.LINE, width: q.lw || 1.5, dashType: q.dash, endArrowType: q.cuoi, beginArrowType: q.dau }, objectName: ten(q, "Duong") });
    };
    // Nét tự do: P = [[x,y], [x,y] | [c1x,c1y,c2x,c2y,x,y] …]
    D.net = (s, P, q = {}) => {
      const xs = [], ys = [];
      let [px, py] = P[0];
      xs.push(px), ys.push(py);
      P.slice(1).forEach((c) => {
        if (c.length === 2) (xs.push(c[0]), ys.push(c[1])), ([px, py] = c);
        else {
          for (let t = 0; t <= 1.001; t += 0.05) {
            const m = 1 - t;
            xs.push(m ** 3 * px + 3 * m * m * t * c[0] + 3 * m * t * t * c[2] + t ** 3 * c[4]);
            ys.push(m ** 3 * py + 3 * m * m * t * c[1] + 3 * m * t * t * c[3] + t ** 3 * c[5]);
          }
          px = c[4];
          py = c[5];
        }
      });
      const x0 = Math.min(...xs), y0 = Math.min(...ys), w = Math.max(0.01, Math.max(...xs) - x0), h = Math.max(0.01, Math.max(...ys) - y0);
      const pts = P.map((c, i) => (i === 0 ? { x: c[0] - x0, y: c[1] - y0, moveTo: true } : c.length === 2 ? { x: c[0] - x0, y: c[1] - y0 } : { curve: { type: "cubic", x1: c[0] - x0, y1: c[1] - y0, x2: c[2] - x0, y2: c[3] - y0 }, x: c[4] - x0, y: c[5] - y0 }));
      if (q.kin) pts.push({ close: true });
      const p = { x: x0, y: y0, w, h, points: pts, fill: q.fill ? { color: q.fill, transparency: q.tr || 0 } : { type: "none" }, line: q.line === null ? { type: "none" } : { color: q.line || T.MAIN, width: q.lw || 2, dashType: q.dash, endArrowType: q.cuoi, beginArrowType: q.dau }, objectName: ten(q, "Net") };
      if (q.bong) p.shadow = bong(4, 0.25);
      s.addShape(S.custGeom, p);
    };

    /* Đổi chữ thành các đoạn của PowerPoint; công thức xen trong câu để dấu giữ chỗ, hậu kì thay bằng công thức gốc. */
    const maHoa = (tex) => `\uE010${D.ct.push({ tex }) - 1}\uE011`;
    const doan = (ds, q) => {
      const out = [];
      ds.forEach((d, di) =>
        d.r.forEach((r, i) => {
          const op = {};
          if (r.b || q.dam) op.bold = true;
          if (r.nh && q.nhan) op.color = q.nhan;
          if (r.i) op.italic = true;
          if (r.u) op.underline = { style: "sng" };
          if (r.k) op.color = q.nhanK || (s_toi(q) ? T.GOLDD || T.GOLD : T.MAIN);
          if (r.c) op.color = r.c;
          if (r.f) op.fontFace = r.f;
          if (r.pt) op.fontSize = r.pt;
          if (d.o && i === 0 && q.cham !== false) op.bullet = { indent: Math.round((q.pt || 20) * 0.8) };
          if (i === d.r.length - 1 && di < ds.length - 1) op.breakLine = true;
          out.push({ text: r.tex != null ? maHoa(r.tex) : r.t, options: op });
        })
      );
      return out;
    };
    const s_toi = (q) => q.toi || (q.color && /^F/.test(q.color) && q.color !== "F") || false;
    const doChu = (ds, q) => ds.map((d) => d.r.map((r) => ({ t: r.t, b: r.b || q.dam, f: r.tex != null ? "cam" : undefined, k: r.k0 })).concat(d.o ? [] : []));
    const coFrac = (ds) => ds.some((d) => d.r.some((r) => r.tex && /\\[dt]?frac|\\sum|\\int|cases|matrix/.test(r.tex)));
    // Tính cỡ chữ cho khung: q.max, q.min, q.f ("H" đầu đề | "B" thân)
    D.vua = (md, w, h, q = {}) => {
      const ds = Array.isArray(md) && md[0] && md[0].r ? md : nghia(md, q);
      const f = (q.f === "H" ? fH : fB) + (q.dam ? "b" : "");
      const ls = (q.ls || 1) * (coFrac(ds) ? 1.5 : 1);
      const thut = ds.some((d) => d.o) ? 0.24 : 0;
      return DC.vua(doChu(ds, q), Math.max(0.3, w - thut), h, q.max || 24, q.min || MIN, f, { ls, ps: q.ps || 0, dong: q.dong });
    };
    D.cao = (md, w, pt, q = {}) => {
      const ds = Array.isArray(md) && md[0] && md[0].r ? md : nghia(md, q);
      const f = (q.f === "H" ? fH : fB) + (q.dam ? "b" : "");
      const thut = ds.some((d) => d.o) ? 0.24 : 0;
      return DC.cao(doChu(ds, q), Math.max(0.3, w - thut), pt, f, { ls: (q.ls || 1) * (coFrac(ds) ? 1.5 : 1), ps: q.ps || 0 });
    };
    D.rong = (t, pt, q = {}) => DC.rong(thuan(t), pt, (q.f === "H" ? fH : fB) + (q.dam ? "b" : ""));
    D.soDong = (md, w, pt, q = {}) => Math.round(D.cao(md, w, pt, q) / ((pt * DC.lh(q.f === "H" ? fH : fB)) / 72));
    /* Ô chữ: q = {f, dam, nghieng, c, al, va, pt | max/min, ls, ps, le:[trên,phải,dưới,trái] (inch), fill, line, lw, r, bong, hinh, ten, cap, nhan, phuDinh} */
    D.chu = (s, md, x, y, w, h, q = {}) => {
      const ds = Array.isArray(md) && md[0] && md[0].r ? md : nghia(md, q);
      const le = q.le == null ? (q.fill || q.line ? [0.07, 0.15, 0.07, 0.15] : [0, 0, 0, 0]) : Array.isArray(q.le) ? q.le : [q.le, q.le, q.le, q.le];
      // Ô chỉ có một công thức: đặt công thức đứng riêng, phân số đứng đúng kiểu trên mọi phần mềm.
      if (ds.length === 1 && ds[0].r.length === 1 && ds[0].r[0].tex != null && !q.xen) {
        if (q.fill || q.line) D.shape(s, q.hinh || (q.r === 0 ? S.rect : S.roundRect), x, y, w, h, Object.assign({}, q, { r: q.r == null ? 0.1 : q.r, cap: q.cap }));
        return D.toan(s, ds[0].r[0].tex, x + le[3], y + le[0], w - le[1] - le[3], h - le[0] - le[2], q);
      }
      const min = q.cap ? Math.max(MINC, q.min || MINC) : q.min || MIN;
      const kE = q.hinh && q.hinh === S.ellipse ? 0.72 : 1;
      const pt = q.pt || D.vua(ds, (w - le[1] - le[3]) * kE - 0.02, (h - le[0] - le[2]) * (kE < 1 ? 0.8 : 1), Object.assign({}, q, { min }));
      if (!q.cap && !q.dau && D.cao(ds, w - le[1] - le[3], pt, q) > h - le[0] - le[2] + 0.12) D.bao.push(`tràn chữ: ${thuan(md).slice(0, 60)} (${pt}pt, ${w.toFixed(1)}×${h.toFixed(1)})`);
      const st = q.hinh || (q.fill || q.line ? (q.r === 0 ? S.rect : S.roundRect) : null);
      const op = {
        x, y, w, h, fontFace: q.f === "H" ? HEAD : BODY, fontSize: pt, color: q.c || T.INK, align: { l: "left", c: "center", r: "right" }[q.al || "l"], valign: { t: "top", m: "middle", b: "bottom" }[q.va || (st ? "m" : "t")],
        margin: [le[3], le[1], le[2], le[0]].map((v) => v * 72), isTextBox: !st, fit: "none", wrap: true, objectName: ten(q, st ? "Hop" : "Chu")
      };
      // Chữ có chân, canh giữa, hai dòng trở lên: co lề hai bên cho các dòng dài gần bằng nhau (vẫn sửa chữ bình thường).
      if (q.al === "c" && q.f === "H" && kE === 1 && ds.length === 1 && w > 2.4) {
        const f = fH + (q.dam ? "b" : ""), d1 = doChu(ds, q)[0], W1 = w - le[1] - le[3], L = DC.dong(d1, W1, pt, f), n = L.length;
        if (n > 1 && n < 5) {
          let a = W1 * 0.45, b = W1;
          for (let i = 0; i < 12; i++) { const m = (a + b) / 2, k = DC.dong(d1, m, pt, f); if (k.length > n || k.tu > m * 0.98) a = m; else b = m; }
          const them = Math.max(0, (W1 - b * 1.015) / 2);
          if (them > 0.05) op.margin = [le[3] + them, le[1] + them, le[2], le[0]].map((v) => v * 72);
        }
      }
      if (q.nghieng) op.italic = true;
      if (q.ls) op.lineSpacingMultiple = q.ls;
      if (q.ps) op.paraSpaceAfter = q.ps;
      if (q.cs) op.charSpacing = q.cs;
      if (q.xoay) op.rotate = q.xoay;
      if (st) {
        op.shape = st;
        op.fill = q.fill ? { color: q.fill, transparency: q.tr || 0 } : { type: "none" };
        op.line = q.line ? { color: q.line, width: q.lw == null ? 1.25 : q.lw, dashType: q.dash } : { type: "none" };
        if (st === S.roundRect) op.rectRadius = Math.min(q.r == null ? 0.1 : q.r, Math.min(w, h) / 2);
        if (q.bong) op.shadow = bong(q.bong === true ? 9 : q.bong);
      }
      if (q.link) op.hyperlink = { url: q.link };
      const runs = doan(ds, Object.assign({ color: op.color, pt }, q));
      if (q.link) runs.forEach((r) => (r.options.hyperlink = { url: q.link })), delete op.hyperlink;
      s.addText(runs, op);
      return pt;
    };
    D.hop = (s, md, x, y, w, h, q = {}) => D.chu(s, md, x, y, w, h, Object.assign({ fill: T.CARD, line: T.LINE }, q));
    D.vien = (s, t, x, y, w, h, q = {}) => D.chu(s, t, x, y, w, h, Object.assign({ r: h / 2, al: "c", le: [0, 0.08, 0, 0.08], dam: true, pt: 20, fill: T.SOFT, c: T.CAM }, q));
    D.so = (s, t, x, y, d, q = {}) => D.chu(s, String(t), x, y, d, d, Object.assign({ hinh: S.ellipse, fill: T.MAIN, line: "FFFFFF", lw: 2, al: "c", le: 0, dam: true, pt: Math.max(20, Math.round(d * 34)), c: "FFFFFF", f: "H", dau: 1 }, q));
    // Công thức đứng riêng trong một khung
    D.toan = (s, tex, x, y, w, h, q = {}) => {
      const M = L360.Math;
      let pt = q.pt || q.max || 30;
      const lo = (p) => M.xep(tex, p, { f: tnr ? "tnr" : "cam", b: !!q.dam });
      let b = lo(pt);
      while (pt > 14 && (b.w > w || b.l + b.x > h)) b = lo(--pt);
      if (pt < (q.cap ? 13 : 17)) D.bao.push(`công thức nhỏ: ${tex.slice(0, 40)} (${pt}pt)`);
      D.ct.push({ tex, rieng: 1, x, y, w, h, pt, c: q.c || T.INK, dam: !!q.dam, al: q.al || "c" });
      s.addText(`\uE010${D.ct.length - 1}\uE011`, { x, y, w, h, fontFace: "Cambria", fontSize: pt, bold: !!q.dam, color: q.c || T.INK, align: { l: "left", c: "center", r: "right" }[q.al || "c"], valign: "middle", margin: 0, isTextBox: true, objectName: ten(q, "CongThuc") });
      return pt;
    };

    /* --- ảnh --- */
    D.hinh = (s, data, x, y, w, h, q = {}) => {
      if (!data) return;
      const alt = String(q.alt || "Hình minh hoạ").replace(/[|"<>&]/g, " ").slice(0, 160);
      s.addImage({ data: data.replace(/^data:/, ""), x, y, w, h, rotate: q.xoay, flipH: q.lat, altText: q.khung ? `L360F|${q.khung}|${q.vien == null ? 4 : q.vien}|${q.mauVien || "FFFFFF"}|${q.bong === 0 ? 0 : 1}|${q.bo || 0}|${alt}` : alt, objectName: ten(q, "Hinh") });
    };
    D.vat = (s, v, x, y, cao, q = {}) => {
      const k = D.hoa[v];
      if (!k || !G["vat:" + v]) return 0;
      const w = (cao * k.w) / k.h;
      D.hinh(s, G["vat:" + v], x, y, w, cao, Object.assign({ ten: "Cap_vat", alt: "Hoạ tiết" }, q));
      return w;
    };
    D.vatGiua = (s, v, cx, cy, d, q) => {
      const k = D.hoa[v];
      if (!k) return;
      // Trang nền tối: nhiều hình có nét màu tối của bài, đặt trên đĩa sáng thì mới thấy đủ
      if (s._toi && !/^tiendo/.test(v) && !(q && q.dia)) D.oval(s, cx - d / 2, cy - d / 2, d, d, { fill: T.SOFT, line: T.GOLD, lw: 2, ten: (q && q.ten) || "Vat" }), (d *= 0.7);
      const t = Math.min(d / k.w, d / k.h);
      D.vat(s, v, cx - (k.w * t) / 2, cy - (k.h * t) / 2, k.h * t, q);
    };
    D.ic = (s, k, x, y, d, c = "w", q = {}) => D.hinh(s, G[`ic:${IC[k] ? k : "sach"}:${c}`], x, y, d, d, Object.assign({ ten: "BieuTuong", alt: "Biểu tượng" }, q));
    D.huy = (s, k, x, y, d, q = {}) => {
      D.oval(s, x, y, d, d, { fill: q.fill || T.MAIN, line: q.vong || T.GOLD, lw: q.lw == null ? 2.25 : q.lw, bong: q.bong, ten: q.ten || "Cap_huy", cap: false });
      D.ic(s, k, x + d * 0.25, y + d * 0.25, d * 0.5, "w", { ten: q.ten || "Cap_huy" });
    };
    // Ảnh chụp: phủ kín khung, viền trắng, bóng nhẹ (một đối tượng duy nhất nên đổi ảnh bằng Change Picture là xong).
    D.anh = (s, src, x, y, w, h, q = {}) => {
      const im = D.anhGoc[src];
      if (!im) return null;
      const r = im.naturalWidth / im.naturalHeight;
      const mat = r > w / h ? 1 - w / h / r : 1 - r / (w / h);
      const giu = q.giu || (!q.phu && mat > 0.36);
      if (giu) {
        let iw = w, ih = w / r;
        if (ih > h) (ih = h), (iw = h * r);
        const ix = x + (w - iw) * (q.neoX == null ? 0.5 : q.neoX), iy = y + (h - ih) * (q.neoY == null ? 0.5 : q.neoY);
        D.hinh(s, cat(im, iw, ih, { trong: im._trong }), ix, iy, iw, ih, Object.assign({ khung: "chu", bo: 0 }, q));
        return { x: ix, y: iy, w: iw, h: ih };
      }
      D.hinh(s, cat(im, w, h, { px: q.px, py: q.py }), x, y, w, h, Object.assign({ khung: "chu", bo: 0 }, q));
      return { x, y, w, h };
    };
    D.tiLe = (src) => (D.anhGoc[src] ? D.anhGoc[src].naturalWidth / D.anhGoc[src].naturalHeight : 0);

    /* --- trang --- */
    D.trang = (kieu, o1 = {}) => {
      const MAU = { sang: "Noi dung", vo: "Trang vo", toi: "Nen toi", muc: "Mo muc", bia: "Bia", canh: "Canh" };
      if (o1.phan && o1.phan !== D.phan) {
        D.phan = o1.phan;
        pptx.addSection({ title: String(o1.phan).slice(0, 60) });
      }
      const s = pptx.addSlide(Object.assign({ masterName: MAU[kieu] }, D.phan ? { sectionTitle: D.phan.slice(0, 60) } : {}));
      s._toi = kieu !== "sang" && kieu !== "vo" && kieu !== "canh" && !(kieu === "bia" && nd.sang);
      if (kieu === "canh") D.hinh(s, G.bang, 0, 0.42, W, 4.7, { ten: "Cap_ToanCanh", alt: "Toàn cảnh" });
      s._b = 0;
      s._t = 0;
      D.loai.push(kieu);
      if (kieu !== "bia" || !o1.khongVien) D.hinh(s, G[s._toi || (kieu === "canh" && !nd.sang) ? "vienToi" : "vien"], 0, 0, W, 0.59, { ten: "Cap_Vien", alt: "Dải hoạ tiết" });
      if (kieu !== "bia") D.rect(s, 0, H - 0.1, W, 0.1, { fill: s._toi ? T.MAIN : T.DARK, ten: "Cap_Day" });
      return s;
    };
    // Tiêu đề (ô placeholder, 32 pt) + huy hiệu. Tên dài thì xuống hai dòng và đẩy nội dung thấp hơn một chút (s._y0).
    D.tua = (s, t, o1) => {
      const op = Object.assign({ placeholder: "title" }, o1 || {});
      if (o1) D.td[D.loai.length - 1] = o1;
      s.addText((Array.isArray(t) ? t : [t]).map((x, i, a) => ({ text: x, options: Object.assign({}, i < a.length - 1 ? { breakLine: true } : {}, op.fontSize ? { fontSize: op.fontSize } : {}) })), op);
    };
    // Ngắt dòng cân: tên hai, ba dòng dài gần bằng nhau, không để lại một chữ lẻ.
    D.canDong = (t, w, pt) => {
      const L = DC.dong(t, w, pt, fH + "b"), n = L.length;
      if (n < 2) return [t];
      let a = w * 0.35, b = w;
      for (let i = 0; i < 14; i++) { const m = (a + b) / 2, k = DC.dong(t, m, pt, fH + "b"); if (k.length > n || k.tu > m) a = m; else b = m; }
      return DC.dong(t, b, pt, fH + "b").map((x) => x.t.trim());
    };
    D.dau = (s, t, icon, q = {}) => {
      t = tenGon(t);
      const w = q.w || W - 1.52 - MX - (q.phai || 0);
      const hai = haiDong(t, w, fH);
      s._y0 = hai ? Y0 + 0.28 : Y0;
      const pt = hai && DC.dong(t, w, 32, fH + "b").length > 2 ? 28 : 32;
      D.tua(s, hai ? D.canDong(t, w, pt) : t, hai || q.phai || q.w ? { fontSize: pt, x: 1.52, y: hai ? 0.64 : 0.72, w, h: hai ? 1.12 : 0.74 } : null);
      D.huy(s, icon || "sach", MX, hai ? 0.82 : 0.7, 0.76, { fill: q.fill || T.MAIN, bong: true });
    };
    D.tranh = (s, x, y, w, h) => {
      const k = D._tr++ % 5, vt = N.vat(nd), a = vt[(D._tr * 3) % vt.length], b = vt[(D._tr * 3 + 2) % vt.length], c = vt[(D._tr * 3 + 4) % vt.length], cx = x + w / 2, cy = y + h / 2;
      if (k === 0 || k === 3) {
        const hh = Math.min(h, w * 1.047);
        D.hinh(s, G["canh" + (k ? 1 : 0)], cx - hh / 1.047 / 2, cy - hh / 2, hh / 1.047, hh, { alt: "Tranh minh hoạ", ten: "Tranh" });
      } else if (k === 2) {
        const d = Math.min(w, h);
        D.hinh(s, G.canhTron, cx - d / 2, cy - d / 2, d, d, { alt: "Tranh minh hoạ", ten: "Tranh" });
      } else {
        // vật của bài đứng trên bục, nền là vầng tròn nhạt
        const d = Math.min(w, h * 0.86), yy = cy + d * 0.42;
        D.oval(s, cx - d / 2, cy - d / 2 - 0.1, d, d, { fill: T.SOFT, line: T.GOLD, lw: 2, ten: "Tranh" });
        D.vatGiua(s, a, cx, cy - 0.05, d * 0.74, { ten: "Tranh", dia: 1 });
        const kt = (v, cao, x1, y1) => { const q = D.hoa[v], m = Math.min(cao, (w * 0.8 * q.h) / q.w); D.vat(s, v, x1 - (m * q.w) / q.h / 2, y1 - m, m, { ten: "Tranh" }); };
        if (k === 4 || w > 3.4) (kt(b, d * 0.36, cx - d * 0.4, yy + 0.22), kt(c, d * 0.34, cx + d * 0.42, yy + 0.24));
      }
    };
    // Hàng vật đứng ở chân trang khi nội dung ngắn: lấp chỗ trống bằng hình của bài.
    D.hangVat = (s, y0, y1) => {
      const h = Math.min(1.7, y1 - y0), vt = N.vat(nd);
      if (h < 0.95) return;
      const n = 5, bat = (D.uid * 3) % vt.length;
      for (let i = 0; i < n; i++) {
        const v = vt[(bat + i) % vt.length], q = D.hoa[v];
        if (!q) continue;
        const m = Math.min(h * [0.98, 0.78, 0.9, 0.74, 0.95][i], (2.1 * q.h) / q.w), w = (m * q.w) / q.h, cx = MX + (CW / n) * (i + 0.5);
        D.vat(s, v, cx - w / 2, y1 - m, m);
      }
    };
    D.bam = (s) => ++s._b; // lần bấm tiếp theo
    D.nutMoi = (s) => ++s._t;
    D.muiTen = (s, x, y, w, h, q = {}) => D.shape(s, q.xuong ? S.downArrow : S.rightArrow, x, y, w, h, Object.assign({ fill: T.GOLD }, q));
    D.capChu = (s, t, x, y, w, q = {}) => D.chu(s, t, x, y, w, q.h || 0.3, Object.assign({ cap: true, max: 14, min: 13, nghieng: true, c: s._toi ? T.KEMD : T.MUTED, va: "m", ten: "Chu_thich" }, q));
    // Dải câu hỏi (nền tối, chữ có chân) – nét riêng của bộ mẫu.
    D.dai = (s, md, x, y, w, h, q = {}) => {
      return D.chu(s, md, x, y, w, h, Object.assign({ f: "H", dam: true, max: 28, min: 20, al: "c", fill: s._toi ? D.mix(T.DARK, "FFFFFF", 0.1) : T.DARK, line: s._toi ? T.GOLD : undefined, lw: 2, c: "FFFFFF", nhan: T.GOLDD, toi: 1, bong: true, le: [0.08, 0.3, 0.08, 0.3] }, q));
    };
    /* Đồng hồ: bấm vào thì thanh vàng rút dần trong đúng số phút, hết giờ hiện "Hết giờ". */
    D.gio = (s, phut, q = {}) => {
      const m = Math.round(Number(phut) || 0);
      if (m < 1 || m > 45) return 0;
      const w = 1.72, h = 0.48, x = q.x == null ? W - MX - w : q.x, y = q.y == null ? 0.84 : q.y, k = D.nutMoi(s);
      D.rrect(s, x, y, w, h, { r: h / 2, fill: s._toi ? D.mix(T.DARK, "FFFFFF", 0.16) : T.SOFT, line: T.GOLD, lw: 1, ten: "Cap_gio" });
      D.rrect(s, x, y, w, h, { r: h / 2, fill: T.GOLD, ten: `T${k}_dem${m * 60000}_gio` });
      D.ic(s, "dongho", x + 0.16, y + 0.1, 0.28, "d", { ten: "Cap_gio" });
      D.chu(s, `${m} ${(D.nhan || {}).phut || "phút"}`, x, y, w, h, { pt: 20, dam: true, al: "c", va: "m", c: T.DARK, le: [0, 0.06, 0, 0.4], ten: `T${k}_btn_gio`, dau: 1, fill: null });
      D.chu(s, (D.nhan || {}).gio || "Hết giờ", x, y, w, h, { pt: 20, dam: true, al: "c", c: "FFFFFF", fill: T.MAIN, r: h / 2, le: 0, ten: `T${k}_sau${m * 60000}_gio`, dau: 1 });
      return w + 0.2;
    };
    return D;
  }
  Object.assign(PX0, { Deck, W, H, MX, CW, Y0, Y1, MIN, MINC, IC, nghia, thuan, tenGon, haiDong, chonIcon, taiAnh, cat, arr });
})();
