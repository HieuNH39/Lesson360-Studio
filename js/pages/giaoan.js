/* Trang "Soạn bài": một đường đi duy nhất – chọn bài → chọn Soạn nhanh hoặc Soạn kĩ → sao chép lời nhắc, dán vào trợ lý AI, dán câu trả lời về
   → xem, sửa → tải giáo án Word, PowerPoint hoặc mở lớp. Mọi môn đều dùng được, kể cả khi chưa có Phụ lục 1 (gõ tên bài). */
(function () {
  const L360 = window.L360;
  const u = L360.u;
  const C = L360.Curr;
  const P = L360.Ppct;
  const K = L360.Khbd;
  const Pack = L360.Pack;
  const app = u.$("#app");
  const ic = L360.icon;
  const dt = /che-do=dien-tap/.test(location.search) ? "&che-do=dien-tap" : "";
  let SKEY = "l360:ga";
  let teacher = null;
  const ST0 = { mon: "", lop: "", cd: false, baiId: "", tiets: [], ten: "", soTiet: 1, ppct: "", tuan: "", cheDo: "nhanh", kichBan: "", src: "ai", docName: "", docText: "", extra: "", raw: "", v: 1, gaId: "", view: "ga", font: "", day: true, done: "", can2: false };
  const st = Object.assign({}, ST0);
  let doc = null; // Phụ lục 1 của môn – lớp đang chọn
  let k = null; // giáo án đã đọc
  let built = null; // { packs, k, gaId }
  let saved = [];
  let imgJob = null; // tìm, kiểm tra ảnh chạy ngầm sau khi đọc giáo án
  let cut = ""; // đoạn cuối của câu trả lời bị cắt
  let thongBao = null; // { loai: ok|bad|warn, t, sua }
  let moThem = false, moFile = false;
  let khopKho = false; // giáo án đang mở đúng bằng bản đã lưu: không cần lưu lại, không cần hỏi

  const save = () => {
    try {
      const o = Object.assign({}, st, { k: k || null });
      if (o.docText.length > 150000) o.docText = o.docText.slice(0, 150000);
      localStorage.setItem(SKEY, JSON.stringify(o));
    } catch (e) {
      try {
        localStorage.setItem(SKEY, JSON.stringify(Object.assign({}, st, { docText: "", raw: "" })));
      } catch (e2) {}
    }
  };

  /* ---------- Bài dạy ---------- */
  async function loadDoc() {
    doc = null;
    if (!st.mon || !st.lop) return;
    doc = await P.forSubject(st.mon, st.lop, { cd: st.cd }).catch(() => null);
  }
  const boDau = (t) => String(t || "").replace(/^\s*(Đọc hiểu văn bản|Đọc hiểu|Đọc văn bản|Văn bản(?:\s*\d+)?|Đọc)\s*[:.]\s*/i, "").trim();
  /* Đơn vị chọn bài. Phụ lục 1 ghi tên riêng từng tiết (Ngữ văn, GDĐP…): gom các tiết liền nhau cùng tên thành một bài, xếp dưới chủ đề. */
  function donVi() {
    if (!doc) return [];
    return doc.bai.flatMap((b) => {
      const ts = C.chiaTiet(b.tiet || []);
      const coTen = ts.filter((t) => String(t.ten || "").trim()).length;
      if (coTen < Math.max(1, ts.length * 0.6) || new Set(ts.map((t) => u.fold(t.ten))).size < 2) return [{ id: "pl:" + b.id, ten: b.ten, b, tiet: ts, nhom: b.chuong || "" }];
      const out = [];
      ts.forEach((t, i) => {
        const cu = out[out.length - 1];
        const ten = String(t.ten || "").trim() || (cu ? cu.goc : b.ten);
        if (cu && u.fold(cu.goc) === u.fold(ten)) cu.tiet.push(t);
        else out.push({ id: `pl:${b.id}|${i}`, goc: ten, ten: boDau(ten), b, tiet: [t], nhom: b.ten, rieng: true, dau: i === 0 });
      });
      return out;
    });
  }
  const soPpct = (tong) => {
    const n = String(st.ppct || "").match(/\d+/g) || [];
    if (!n.length) return [];
    if (n.length === 2 && /[-–]/.test(st.ppct)) return Array.from({ length: Math.min(20, Math.max(1, n[1] - n[0] + 1)) }, (_, i) => String(Number(n[0]) + i));
    return n.length < tong ? Array.from({ length: tong }, (_, i) => n[i] || String(Number(n[n.length - 1]) + i - n.length + 1)) : n;
  };
  const tietTay = (n) => {
    const pp = soPpct(n || st.soTiet);
    const tu = String(st.tuan || "").match(/\d+/g) || [];
    return Array.from({ length: Math.max(1, Math.min(20, Number(n || st.soTiet) || 1)) }, (_, i) => ({ so: pp[i] || "", tuan: tu[i] || tu[0] || "" }));
  };
  function curBai() {
    if (doc && st.baiId.startsWith("pl:")) {
      const d = donVi().find((x) => x.id === st.baiId) || donVi().find((x) => x.id.split("|")[0] === st.baiId);
      if (!d) return null;
      const l = d.b.key ? C.lesson(d.b.key) : null;
      return { ten: d.ten, so: d.rieng ? "" : (l && l.so) || "", key: d.b.key || "", trang: d.rieng ? "" : l && l.trang, book: l && l.bookTitle, chuong: d.rieng ? d.b.ten : d.b.chuong || (l && l.chuong) || "", tiet: d.tiet, pl: d.b, rieng: d.rieng, dau: d.dau, lesson: l };
    }
    if (st.baiId.startsWith("sgk:")) {
      const l = C.lesson(st.baiId.slice(4));
      // Bài học có nhiều phần, mỗi phần một tiết (Tiếng Anh): chọn phần cần soạn.
      if (l && l.phan) {
        const chon = st.tiets.length ? st.tiets : [0];
        const pp = tietTay(chon.length);
        return { ten: l.ten, so: l.so, key: l.key, trang: l.trang, book: l.bookTitle, chuong: l.chuong || "", tiet: l.phan.map((ten, i) => Object.assign({ so: "", tuan: "" }, pp[chon.indexOf(i)], { ten })), tay: true, phan: true, kiem: l.kiem, lesson: l };
      }
      return l ? { ten: l.ten, so: l.so, key: l.key, trang: l.trang, book: l.bookTitle, chuong: l.chuong || "", tiet: tietTay(), tay: true, kiem: l.kiem, lesson: l } : null;
    }
    if (st.baiId === "go") return st.ten.trim() ? { ten: st.ten.trim(), so: "", key: "", chuong: "", tiet: tietTay(), tay: true } : null;
    return null;
  }
  function chosenTiet(b) {
    const all = b.phan ? [0] : b.tiet.map((t, i) => i);
    const sel = b.tay && !b.phan ? [] : st.tiets.filter((i) => i < b.tiet.length);
    return (sel.length ? sel : all).sort((a, c) => a - c);
  }
  // Bài đầu tiên của chủ đề/chương → có trang giới thiệu chủ đề.
  function chudeOf(b) {
    if (!b || !b.chuong) return "";
    if (b.rieng) return b.dau ? b.chuong : "";
    if (b.pl && doc) {
      const i = doc.bai.indexOf(b.pl);
      return i === 0 || (doc.bai[i - 1] || {}).chuong !== b.pl.chuong ? b.chuong : "";
    }
    try {
      const f = C.lessons(st.mon, st.lop).flatMap((x) => x.lessons).find((l) => l.chuong === b.chuong);
      return f && f.key === b.key ? b.chuong : "";
    } catch (e) {
      return "";
    }
  }
  function info() {
    const b = curBai();
    if (!b) return null;
    const idx = chosenTiet(b);
    const ts = idx.map((i) => b.tiet[i]).filter(Boolean);
    return { b, idx, ts, tong: idx.length, caBai: idx.length === b.tiet.length, ppct: ts.map((t) => t.so).filter((x) => x !== "" && x != null), tuan: [...new Set(ts.map((t) => t.tuan).filter(Boolean))], chude: idx[0] === 0 ? chudeOf(b) : "" };
  }

  /* ---------- Lời nhắc ---------- */
  const tietXong = () => (k ? K.tietCoChieu(k) : []);
  // Đang ở lượt nào: 1 = chờ giáo án; 2 = chờ bài giảng (tiết "tiet"); 0 = xong.
  function luot() {
    if (!k) return { n: 1 };
    const x = tietXong();
    const i = x.indexOf(false);
    return i < 0 || !st.can2 ? { n: 0 } : { n: 2, tiet: i };
  }
  function optLoiNhac() {
    const f = info();
    if (!f) return null;
    const b = f.b;
    return {
      subject: C.subjectName(st.mon, st.lop),
      subjectId: st.mon,
      grade: st.lop,
      bai: { so: b.so, ten: b.ten, trang: b.trang },
      chuDe: b.chuong || "",
      tong: f.tong,
      ppct: f.ppct.join(", "),
      tuan: f.tuan.join(", "),
      chiTiet: b.tay && !b.phan ? [] : f.idx.map((i) => ({ thu: b.tiet.indexOf(b.tiet[i]) + 1, so: b.tiet[i].so, tuan: b.tiet[i].tuan, ten: b.tiet[i].ten, noiDung: b.tiet[i].noiDung })),
      nlsPl: [...new Set(f.ts.flatMap((t) => arr(t.nls)))],
      aiPl: [...new Set(f.ts.flatMap((t) => arr(t.ai)))],
      videos: b.lesson ? C.eduVideos(b.lesson) : [],
      kichBan: st.kichBan,
      giaoVien: teacher.name || "",
      extra: [st.extra, f.chude ? `Đây là bài mở đầu “${f.chude}”.` : "", f.caBai ? "" : `Chỉ soạn ${f.tong} tiết đã chọn (tiết ${f.idx.map((i) => i + 1).join(", ")} trong ${b.tiet.length} tiết của bài).`].filter(Boolean).join(" ")
    };
  }
  function promptText() {
    const o = optLoiNhac();
    if (!o) return "";
    const l = luot();
    if (l.n === 2) return L360.LoiNhac.luot2(Object.assign(o, { khbd: k, tietThu: l.tiet, tietKB: 0 }));
    return L360.LoiNhac.tao(Object.assign(o, { cheDo: st.cheDo === "ki" ? "ki1" : "nhanh", source: st.src === "word" ? st.docText : "" }));
  }
  // Rút chữ từ giáo án Word (.docx): đoạn văn giữ nguyên, bảng ghi theo hàng "ô | ô".
  async function docxText(file) {
    await u.loadScript("js/vendor/jszip.min.js");
    const zip = await window.JSZip.loadAsync(await file.arrayBuffer()).catch(() => null);
    const x = zip && zip.file("word/document.xml");
    if (!x) throw new Error("Tệp này không phải Word (.docx) hoặc đã hỏng.");
    const d = new DOMParser().parseFromString(await x.async("string"), "application/xml");
    const W = "http://schemas.openxmlformats.org/wordprocessingml/2006/main";
    const para = (p) => [...p.getElementsByTagNameNS(W, "t")].map((t) => t.textContent).join("");
    const out = [];
    const walk = (el) => {
      [...el.children].forEach((c) => {
        if (c.localName === "p") {
          const t = para(c).trim();
          if (t) out.push(t);
        } else if (c.localName === "tbl") {
          [...c.children].filter((r) => r.localName === "tr").forEach((r) => {
            const cells = [...r.children].filter((y) => y.localName === "tc").map((tc) => [...tc.getElementsByTagNameNS(W, "p")].map(para).filter(Boolean).join(" / "));
            if (cells.some(Boolean)) out.push("| " + cells.join(" | ") + " |");
          });
        } else if (c.children && c.children.length) walk(c);
      });
    };
    walk(d.getElementsByTagNameNS(W, "body")[0] || d.documentElement);
    return out.join("\n");
  }
  function edoc() {
    const f = info();
    const b = f && f.b;
    return K.edocName({
      lop: st.lop,
      mon: st.mon,
      monTen: C.subjectName(st.mon, st.lop),
      cd: st.cd,
      tuan: f ? f.tuan.join(", ") : "",
      tiet: f ? f.ppct.join(", ") : "",
      tenBai: (b && b.ten) || (k && k.tenBai) || "",
      gv: (k && k.giaoVien) || teacher.name || "",
      v: st.v
    });
  }

  /* ---------- Dựng ---------- */
  function build() {
    if (!k) return null;
    khopKho = false;
    const f = info();
    const b = f && f.b;
    if (!st.gaId) st.gaId = `ga-${u.slug((b && b.ten) || k.tenBai).slice(0, 40)}-${u.uid(4).toLowerCase()}`;
    // Phần hành chính lấy theo ứng dụng (Phụ lục 1, hồ sơ), không lấy theo AI.
    const to = K.toChuyenMon(st.mon, teacher);
    k.to = to.to;
    k.toTruong = to.toTruong;
    k.mon = C.subjectName(st.mon, st.lop) || k.mon;
    k.lop = String(st.lop || k.lop);
    k.giaoVien = teacher.name || k.giaoVien;
    if (b) {
      k.tenBai = (L360.LoiNhac.tenBai(b) + (b.phan && f.tong === 1 ? ` – ${f.ts[0].ten}` : "")).toLocaleUpperCase("vi");
      const nd = [f.ppct.length ? `Tiết ${f.ppct.join(", ")} theo PPCT` : "", f.tuan.length ? `Tuần ${f.tuan.join(", ")}` : ""].filter(Boolean).join(" – ");
      k.thoiGian = `${k.tiet.length} tiết${nd ? ` (${nd})` : ""}`;
      k.tiet.forEach((t, i) => (t.ten = `TIẾT ${(f.idx[i] != null ? f.idx[i] : i) + 1}${f.ppct[i] ? ` (TIẾT ${f.ppct[i]} THEO PPCT)` : ""}`));
    }
    built = K.toPacks(k, {
      subjectId: st.mon,
      subject: C.subjectName(st.mon, st.lop),
      grade: st.lop,
      bai: b ? { key: b.rieng ? "" : b.key || "", so: b.so || "", ten: b.ten } : undefined,
      chude: f ? f.chude : "",
      gaId: st.gaId,
      ppct: f ? f.ppct : [],
      tuan: f ? f.tuan : [],
      tenTiet: f ? f.ts.map((t) => boDau(t.ten)) : []
    });
    if (f && !f.caBai && (!b.tay || b.phan)) built.packs.forEach((p, i) => (p.tiet = { so: f.idx[i] + 1, tong: b.tiet.length }));
    k = built.k;
    return built;
  }
  // Đang chờ lượt 2 thì chưa soát phần trang chiếu, câu hỏi.
  const soatDs = () => (built ? K.report(k, built.packs, { subjectId: st.mon, choChieu: st.can2 }).filter((x) => !x.nhac) : []);
  const loiDs = () => {
    const f = info();
    return K.validate(k, { caBai: !f || f.caBai, tong: f ? f.tong : 0 });
  };

  /* ---------- Nhận câu trả lời: tự biết là giáo án, bài giảng lượt 2 hay gói tiết học ---------- */
  async function nhan(txt) {
    cut = "";
    thongBao = null;
    if (!String(txt || "").trim()) return u.toast("Chưa có gì trong ô. Dán toàn bộ câu trả lời của AI vào đây.", "bad", 4000);
    st.raw = txt;
    let r;
    try {
      r = L360.DocAI.read(txt);
    } catch (e) {
      thongBao = { loai: "bad", t: `${e.message || "Không đọc được."} Hãy sao chép TOÀN BỘ câu trả lời, có cả khối \`\`\`json … \`\`\`.` };
      save();
      return render();
    }
    if (r.cut) cut = r.tail || " ";
    const ds = (r.all || [r]).map((x) => x.value);
    const ga = ds.find((v) => K.loai(v) === "khbd");
    const bg = ds.filter((v) => K.loai(v) === "baigiang");
    const goi = !ga && !bg.length && ds.find((v) => K.loai(v) === "pack");
    if (!ga && !bg.length && !goi) {
      thongBao = { loai: "bad", t: "Đọc được dữ liệu nhưng không phải giáo án của ứng dụng. Hãy gửi đúng lời nhắc ở trên cho AI." };
      save();
      return render();
    }
    if (bg.length && !ga && !k) {
      thongBao = { loai: "bad", t: "Đây là câu trả lời của lượt 2 (bài giảng) nhưng chưa có giáo án lượt 1. Dán câu trả lời lượt 1 trước." };
      save();
      return render();
    }
    // Giáo án đang mở đã được sửa trong trình soạn: hỏi trước khi thay.
    if (k && built && (ga || goi) && L360.Lib.moiHon) {
      const chon = await L360.Lib.hoiGhiDe(built.packs);
      if (!chon || chon === "mo") return chon ? moSua(0) : render();
      if (chon === "moi") st.gaId = "";
    }
    const tin = [];
    try {
      if (ga || goi) {
        k = K.normalize(ga || K.fromPacks([Pack.normalize(goi)]));
        const co = K.tietCoChieu(k);
        // Chỉ có giáo án, chưa có trang chiếu: còn lượt 2 (kể cả khi thầy cô chọn Soạn nhanh mà AI trả lời thiếu).
        // Môn vận động ngoài sân không bắt buộc có trang chiếu.
        const canChieu = L360.Mon.quyTac(st.mon).may !== false || (st.cheDo === "ki" && !co.some(Boolean));
        st.can2 = canChieu && co.some((x) => !x) && !goi;
        if (st.can2) st.cheDo = "ki";
        tin.push(st.can2 ? "Đã nhận lượt 1: giáo án. Bấm nút Sao chép để làm tiếp lượt 2." : "Đã nhận đủ giáo án và bài giảng.");
        if (st.kichBan && !k.kichBan && L360.KichBan.get(st.kichBan)) k.kichBan = { id: st.kichBan, ten: L360.KichBan.get(st.kichBan).ten, cauHoiLon: "" };
        st.done = "";
      }
      bg.forEach((v) => {
        const g = K.ghep(k, v);
        if (g.loi) return (thongBao = { loai: "bad", t: g.loi });
        k = g.k;
        st.can2 = K.tietCoChieu(k).some((x) => !x);
        st.done = "";
        tin.push(`Đã ghép bài giảng tiết ${g.tiet + 1}: ${g.nhan} nhiệm vụ${g.thieu.length ? `, còn thiếu ${g.thieu.join(", ")}` : ""}${g.sua.length ? `; AI đã tự sửa ${g.sua.length} chỗ trong giáo án` : ""}.`);
      });
    } catch (e) {
      console.warn(e);
      thongBao = { loai: "bad", t: "Không dựng được giáo án từ câu trả lời này: " + (e.message || e) };
      save();
      return render();
    }
    const daSua = L360.DocAI.daSua(r.fixes);
    if (cut) thongBao = { loai: "bad", cut: true, t: "Câu trả lời bị cắt giữa chừng. Bấm nút dưới, gửi cho AI, rồi dán phần viết tiếp vào NGAY SAU nội dung trong ô." };
    else {
      st.raw = "";
      if (!thongBao) thongBao = { loai: "ok", t: tin.join(" ") + (daSua ? ` (Đã tự sửa lỗi định dạng: ${daSua}.)` : "") };
    }
    build();
    save();
    render();
    fillImages();
    if (!cut) luuNgam();
    const kq = u.$("#gKq");
    if (kq && window.innerWidth < 1050) kq.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  /* ---------- Lưu vào "Bài đã soạn" ---------- */
  const ganMeta = (p) => (p.meta = Object.assign({}, p.meta, { authorUid: teacher.uid, authorName: teacher.name || "", khbdV: st.v, madeWithAI: true }));
  async function luu(hoi) {
    if (!built) return "";
    let chon = "de";
    if (hoi && L360.Lib.hoiGhiDe) chon = await L360.Lib.hoiGhiDe(built.packs);
    if (!chon || chon === "mo") return chon;
    if (chon === "moi") {
      st.gaId = "";
      const cu = built.packs;
      build();
      built.packs.forEach((p, i) => cu[i] && (p.steps = cu[i].steps));
    }
    for (const p of built.packs) {
      ganMeta(p);
      const s = await L360.Lib.drafts.save(p, teacher, { de: true });
      if (s && s.id) p.id = s.id;
    }
    await loadSaved();
    save();
    khopKho = true;
    return "de";
  }
  // Tự lưu sau khi nhận câu trả lời: không ghi đè bài đã sửa trong trình soạn.
  async function luuNgam() {
    try {
      const sua = L360.Lib.moiHon ? (await Promise.all(built.packs.map((p) => L360.Lib.moiHon(p.id).catch(() => null)))).some(Boolean) : false;
      if (sua) return;
      await luu(false);
      const el = u.$("#gLuu");
      if (el) el.textContent = " · Đã lưu vào Bài đã soạn";
    } catch (e) {
      const el = u.$("#gLuu");
      if (el) el.textContent = " · Chưa lưu được: " + (e.message || e);
    }
  }
  async function moSua(i, buoc) {
    if (!khopKho && !(await luu(true))) return;
    location.href = `studio.html?tab=soan&sua=${encodeURIComponent(built.packs[i].id)}${buoc ? `&buoc=${encodeURIComponent(buoc)}` : ""}${dt}`;
  }
  async function moLop(i) {
    if (!khopKho && !(await luu(true))) return;
    location.href = `giaovien.html?pack=${encodeURIComponent(built.packs[i].id)}${dt}`;
  }

  /* ---------- Giao diện ---------- */
  function shell(inner) {
    app.innerHTML = L360.shell.topbar(`${L360.shell.modeBadge()}${L360.shell.userMenu(teacher)}`, { sub: "Soạn bài", nav: "giaoan" }) + `<main class="wrap" style="max-width:1400px">${inner}</main>` + L360.shell.footer();
    L360.shell.bindUserMenu(teacher);
  }
  const AI_LINKS = [["ChatGPT", "https://chatgpt.com/"], ["Gemini", "https://gemini.google.com/app"], ["Claude", "https://claude.ai/new"]];
  const dirty = () => !!(k || st.raw || st.baiId || st.docName || st.extra);

  function theBai(f) {
    const b = f && f.b;
    const grades = st.mon ? C.gradesFor(st.mon) : [];
    const opt = (v, t) => `<option value="${u.esc(v)}" ${st.baiId === v ? "selected" : ""}>${u.esc(t)}</option>`;
    const nhomOpt = (ds) => {
      let out = "", g = null;
      ds.forEach((x) => {
        if (x.nhom !== g) (out += (g ? "</optgroup>" : "") + (x.nhom ? `<optgroup label="${u.esc(x.nhom)}">` : "")), (g = x.nhom);
        out += opt(x.id, x.t);
      });
      return out + (g ? "</optgroup>" : "");
    };
    const sgk = !doc && st.mon && st.lop ? C.lessons(st.mon, st.lop).filter((g) => !!g.book.cd === !!st.cd) : [];
    const ds = doc
      ? donVi().map((d) => ({ id: d.id, nhom: d.nhom, t: `${d.ten} (${d.tiet.length} tiết)` }))
      : sgk.flatMap((g) => g.lessons.map((l) => ({ id: "sgk:" + l.key, nhom: [/tập (một|hai)/.test(g.book.title) || sgk.filter((x) => x.lessons.length).length < 2 ? "" : C.bookShort(g.book), l.chuong].filter(Boolean).join(": "), t: L360.LoiNhac.tenBai({ so: l.so, ten: l.ten }) })));
    const chonDuoc = st.mon && st.lop;
    if (chonDuoc && !ds.length && st.baiId !== "go") st.baiId = "go";
    const kiem = !doc && sgk.some((g) => g.book.kiem);
    const goTay = st.baiId === "go";
    return `<section class="card"><h2 style="margin-top:0"><span class="ga-so">1</span> Chọn bài</h2>
      <div class="grid g2" style="gap:8px"><label class="field">Môn<select id="gMon"><option value="">– Chọn môn –</option>${C.subjects.map((s) => `<option value="${s.id}" ${st.mon === s.id ? "selected" : ""}>${u.esc(s.name)}</option>`).join("")}</select></label>
      <label class="field">Lớp<select id="gLop"><option value="">–</option>${grades.map((g) => `<option ${String(st.lop) === String(g) ? "selected" : ""}>${g}</option>`).join("")}</select></label></div>
      ${Number(st.lop) >= 10 ? `<label class="row nowrap small" style="gap:6px;margin:8px 0 0"><input type="checkbox" id="gCd" ${st.cd ? "checked" : ""}> Chuyên đề học tập</label>` : ""}
      ${
        chonDuoc
          ? `<label class="field ga-cach"${ds.length ? "" : " hidden"}>Bài <span class="hint">${doc ? `theo Phụ lục 1 năm học ${u.esc((doc.nam || "").replace("-", "–"))}` : "theo mục lục SGK"}</span><select id="gBai"><option value="">– Chọn bài –</option>${nhomOpt(ds)}<option value="go" ${goTay ? "selected" : ""}>✎ Gõ tên bài khác…</option></select></label>
          ${goTay ? `<label class="field ga-cach">Tên bài<input type="text" id="gTen" value="${u.esc(st.ten)}" placeholder="Gõ đúng tên bài trong SGK" maxlength="200" autocomplete="off"></label>` : ""}
          ${goTay || (b && b.tay) ? `<div class="grid ga-3 ga-cach">${b && b.phan ? "" : `<label class="field">Số tiết<input id="gSo" type="number" min="1" max="20" value="${st.soTiet}"></label>`}<label class="field">Tiết PPCT<input type="text" id="gPp" value="${u.esc(st.ppct)}" placeholder="ví dụ 13" maxlength="60"></label><label class="field">Tuần<input type="text" id="gTu" value="${u.esc(st.tuan)}" placeholder="ví dụ 10" maxlength="40"></label></div>` : ""}
          ${kiem && !goTay ? `<p class="tiny muted" style="margin:-2px 0 6px">Mục lục môn này chưa được tổ đối chiếu với SGK${b && b.kiem ? "; <b>tên bài đang chọn cần kiểm tra lại</b>" : ""}. Tên bài chưa đúng thì chọn “Gõ tên bài khác”.</p>` : ""}`
          : ""
      }
      ${
        b && (!b.tay || b.phan)
          ? `<div class="ga-tiet" role="group" aria-label="Tiết cần soạn">${b.tiet
              .map((t, i) => {
                const ten = b.rieng || b.phan ? "" : boDau(t.ten);
                const nd = b.rieng || b.phan ? "" : ten || String(t.noiDung || "").replace(/^[-–\s]+/, "");
                return `<label class="${f.idx.includes(i) ? "on" : ""}"><input type="checkbox" data-gt="${i}" ${f.idx.includes(i) ? "checked" : ""}><span><b>${b.phan ? u.esc(t.ten) : `Tiết ${i + 1}`}</b>${t.so ? ` · PPCT ${u.esc(t.so)}` : ""}${t.tuan ? ` · tuần ${u.esc(t.tuan)}` : ""}${nd ? `<small title="${u.esc(nd)}">${u.esc(nd.length > 110 ? nd.slice(0, 108).replace(/\s+\S*$/, "") + "…" : nd)}</small>` : ""}</span></label>`;
              })
              .join("")}</div>`
          : ""
      }
      ${b ? `<p class="tiny muted" style="margin:8px 0 0">${[b.trang ? `SGK trang ${u.esc(b.trang)}` : "", b.book ? u.esc(b.book) : "", b.rieng ? u.esc(b.chuong) : "", b.lesson && C.eduVideos(b.lesson).length ? `${C.eduVideos(b.lesson).length} video EduHistory` : ""].filter(Boolean).join(" · ")}</p>` : ""}
    </section>`;
  }
  function theSoan(f) {
    const b = f && f.b;
    const l = luot();
    const ki = st.cheDo === "ki";
    const x = tietXong();
    const kb = L360.KichBan.choMon(st.mon).filter(() => (L360.Mon.quyTac(st.mon) || {}).may !== false);
    const kbCur = L360.KichBan.get(st.kichBan);
    const nut = l.n === 2 ? `Sao chép lời nhắc lượt 2/2${x.length > 1 ? `, tiết ${l.tiet + 1}` : ""}` : ki ? "Sao chép lời nhắc lượt 1/2" : "Sao chép lời nhắc";
    const buoc = ki
      ? `<ol class="ga-luot"><li class="${k ? "ok" : "on"}"><i>${k ? "✓" : "1"}</i><span><b>Lượt 1/2: giáo án</b><small>${k ? "đã nhận" : "đang chờ câu trả lời"}</small></span></li><li class="${l.n === 0 && k ? "ok" : l.n === 2 ? "on" : ""}"><i>${l.n === 0 && k ? "✓" : "2"}</i><span><b>Lượt 2/2: bài giảng</b><small>${
          !k ? "trang chiếu, hoạt động, tự soát" : x.length > 1 ? x.map((v, i) => `tiết ${i + 1} ${v ? "✓" : "…"}`).join(" · ") : x[0] ? "đã nhận" : "đang chờ câu trả lời"
        }</small></span></li></ol>`
      : "";
    return `<section class="card"><h2 style="margin-top:0"><span class="ga-so">2</span> Soạn cùng trợ lý AI</h2>
      <div class="ga-che" role="radiogroup" aria-label="Cách soạn"><button role="radio" aria-checked="${!ki}" data-che="nhanh" class="${ki ? "" : "on"}"><b>Soạn nhanh</b><span>1 lần dán, đủ giáo án và bài giảng</span></button><button role="radio" aria-checked="${ki}" data-che="ki" class="${ki ? "on" : ""}"><b>Soạn kĩ</b><span>2 lần dán, giáo án sâu, bài giảng đã soát</span></button></div>
      ${buoc}
      <details class="ga-them" id="gThem" ${moThem || st.kichBan || st.extra || st.src === "word" ? "open" : ""}><summary>Tuỳ chọn thêm <span class="hint">không bắt buộc</span></summary>
        ${kb.length ? `<label class="field">Kịch bản tiết học<select id="gKb"><option value="">Không dùng</option>${kb.map((v) => `<option value="${v.id}" ${st.kichBan === v.id ? "selected" : ""}>${u.esc(v.ten)}${L360.KichBan.hop(v, st.mon) ? "" : " (ít hợp môn này)"}</option>`).join("")}</select></label>${kbCur ? `<p class="tiny muted" style="margin:-4px 0 8px">${u.esc(kbCur.ngan)}</p>` : ""}` : ""}
        <label class="field">Yêu cầu riêng<textarea id="gExtra" rows="2" placeholder="Ví dụ: lớp yếu, tăng hoạt động nói; dùng tư liệu Bắc Ninh…">${u.esc(st.extra)}</textarea></label>
        <label class="bg-drop sm" id="gDoc"><input type="file" accept=".docx" hidden>${ic("upload")}<b>${st.docName && st.src === "word" ? u.esc(st.docName) : "Có sẵn giáo án Word? Chọn tệp để AI chuyển sang"}</b>${st.src === "word" && st.docText ? `<span class="small muted">Đã đọc ${st.docText.length.toLocaleString("vi-VN")} kí tự. <a href="#" id="gBoDoc">Bỏ tệp này</a></span>` : ""}</label>
      </details>
      <button class="btn primary ga-to" id="gCopy" ${b ? "" : "disabled"}>${ic("copy")} ${nut}</button>
      <p class="ga-ai">Mở ${AI_LINKS.map(([n, h]) => `<a href="${h}" target="_blank" rel="noopener">${n} ↗</a>`).join(" ")} rồi dán vào.${l.n === 2 ? " Dán tiếp trong <b>cùng cuộc trò chuyện</b> với lượt 1." : " Nên đính kèm trang SGK của bài."}</p>
      <label class="field ga-dan">Dán câu trả lời của AI vào đây<textarea id="gRaw" rows="4" placeholder="${l.n === 2 ? "Dán câu trả lời lượt 2, ứng dụng tự ghép vào giáo án." : "Dán toàn bộ câu trả lời, ứng dụng tự đọc."}">${u.esc(st.raw)}</textarea></label>
      <button class="btn sm ga-doclai" id="gRead"${st.raw ? "" : " hidden"}>${ic("check")} Đọc lại nội dung trong ô</button>
      <div aria-live="polite">${thongBao ? `<div class="ga-tb ${thongBao.loai}">${u.esc(thongBao.t).replace(/NGAY SAU/, "<b>ngay sau</b>").replace(/TOÀN BỘ/, "<b>toàn bộ</b>")}${thongBao.cut ? `<button class="btn sm primary" id="gTiep">${ic("copy")} Sao chép câu “viết tiếp”</button>` : ""}</div>` : ""}</div>
    </section>`;
  }
  function render() {
    const f = info();
    shell(`<div class="row" style="align-items:flex-end;gap:12px;margin-bottom:14px;flex-wrap:wrap"><div class="grow" style="flex:1 1 420px"><h1 style="margin:0">Soạn bài</h1>
        <p class="muted" style="margin:4px 0 0">Chọn bài, nhờ AI soạn, xem lại rồi tải giáo án Word, PowerPoint hoặc mở lớp ngay.</p></div>
        ${dirty() ? `<button class="btn ${st.done ? "primary" : ""}" id="gNew" style="flex:none;margin-left:auto" title="Soạn bài khác. Bài đang mở vẫn nằm trong Bài đã soạn">${ic("plus")} Bài mới</button>` : ""}</div>
      <div class="ga-grid"><aside class="col" style="gap:14px;min-width:0">${theBai(f)}${theSoan(f)}${theDaSoan()}</aside>
      <section class="col" id="gKq" style="gap:14px;min-width:0">${k ? resultView() : f ? tomTat(f) : emptyView()}</section></div>`);
    bind();
  }
  function theDaSoan() {
    if (!saved.length) return "";
    return `<section class="card"><h3 style="margin-top:0">Bài đã soạn</h3>${saved
      .slice(0, 6)
      .map((g) => `<button class="ga-saved ${g.gaId === st.gaId ? "on" : ""}" data-open="${u.esc(g.gaId)}"><b class="clamp2">${u.esc(g.title)}</b><span class="tiny muted">${u.esc(g.label)} · ${g.n} tiết · ${u.fmtDate(g.up)}</span></button>`)
      .join("")}<a class="btn sm ghost" style="margin-top:8px" href="studio.html?tab=cua-toi${dt}">Xem tất cả bài của tôi</a></section>`;
  }
  function emptyView() {
    return `<div class="card ga-empty"><div class="ga-flow">${[
      ["1", "Chọn bài", "Môn, lớp, bài. Chưa có trong danh sách thì gõ tên bài."],
      ["2", "Sao chép, gửi AI", "Soạn nhanh dán một lần. Soạn kĩ dán hai lần, giáo án sâu hơn."],
      ["3", "Dán câu trả lời", "Ứng dụng tự đọc, soát lỗi, tìm ảnh, vẽ hình."],
      ["4", "Tải về hoặc mở lớp", "Giáo án Word đúng mẫu tổ, PowerPoint, tiết học trên máy học sinh."]
    ]
      .map(([n, t, d]) => `<div class="ga-fs"><span>${n}</span><b>${t}</b><p class="small muted">${d}</p></div>`)
      .join("")}</div>
      <p class="small muted" style="margin:14px 0 0">Giáo án theo Phụ lục IV, Công văn 5512, có năng lực số (TT 02/2025), năng lực AI (QĐ 2422), phiếu học tập, hướng dẫn tự học và phần kí xác nhận của tổ. Word và PowerPoint khớp nhau theo từng nhiệm vụ. <a href="studio.html?tab=tao&cu=1${dt}">Tự dựng khung, không dùng AI</a></p></div>`;
  }
  // Đã chọn bài, chưa có giáo án: tóm tắt để thầy cô soát trước khi nhờ AI.
  function tomTat(f) {
    const b = f.b;
    const ki = st.cheDo === "ki";
    const nd = f.ts.map((t) => String(t.noiDung || "").trim());
    const rieng = [...new Set(nd.filter(Boolean))];
    // Mô tả giống nhau ở mọi tiết là yêu cầu cần đạt chung; khác nhau là nội dung từng tiết.
    const chung = rieng.length === 1 && (f.ts.length > 1 || /^[-–•]/.test(rieng[0])) ? rieng[0] : "";
    const y = (t) => String(t).split(/(?:^|\s)[-–•]\s+(?=\p{Lu})/u).map((x) => x.trim().replace(/[.;]$/, "")).filter(Boolean);
    const nls = [...new Set(f.ts.flatMap((t) => arr(t.nls)))], ai = [...new Set(f.ts.flatMap((t) => arr(t.ai)))];
    const vids = b.lesson ? C.eduVideos(b.lesson) : [];
    const url = b.lesson ? C.lessonUrl(b.lesson) : "";
    const o = (n, t) => `<div><small>${n}</small><b>${t}</b></div>`;
    const kb = L360.KichBan.get(st.kichBan);
    return `<div class="card ga-tt"><p class="small muted" style="margin:0">${u.esc([C.subjectName(st.mon, st.lop), "lớp " + st.lop].join(" ")) + (b.chuong ? " · " + u.esc(b.chuong) : "")}</p>
      <h2>${u.esc(L360.LoiNhac.tenBai(b))}</h2>
      <div class="ga-tso">${o("Số tiết soạn", `${f.tong}${(b.tay && !b.phan) || f.caBai ? "" : ` trong ${b.tiet.length}`}`)}${o("Tiết theo PPCT", u.esc(f.ppct.join(", ") || "chưa ghi"))}${f.tuan.length ? o("Tuần", u.esc(f.tuan.join(", "))) : ""}${o("SGK", url ? `<a href="${u.esc(url)}" target="_blank" rel="noopener">${b.trang ? "trang " + u.esc(b.trang) : "mở sách"} ↗</a>` : b.trang ? "trang " + u.esc(b.trang) : "xem mục lục")}</div>
      ${
        chung
          ? `<h3>Yêu cầu cần đạt</h3><ul>${y(chung).map((x) => `<li>${u.esc(x)}</li>`).join("")}</ul>${b.rieng ? `<p class="tiny muted">Phụ lục 1 ghi chung cho cả chủ đề; lời nhắc dặn AI chỉ lấy phần thuộc tiết này.</p>` : ""}`
          : b.phan
            ? `<h3>Phần cần soạn</h3><p style="margin:0">${f.ts.map((t) => u.esc(t.ten)).join("; ")}</p>`
          : rieng.length
            ? `<h3>Nội dung từng tiết</h3><ol class="ga-tnd">${f.idx.map((i, j) => `<li><b>Tiết ${i + 1}</b><span>${nd[j] ? u.esc(nd[j]) : `<i class="muted">Phụ lục 1 không ghi riêng</i>`}</span></li>`).join("")}</ol>`
            : `<h3>Yêu cầu cần đạt</h3><p class="muted" style="margin:0">Phụ lục 1 chưa ghi cho bài này. AI sẽ bám Chương trình GDPT 2018; thầy cô nên đính kèm ảnh chụp trang SGK khi gửi lời nhắc.</p>`
      }
      ${nls.length || ai.length ? `<p class="small" style="margin:10px 0 0">Tổ đã ghi trong Phụ lục 1: ${[nls.length ? `năng lực số <b>${u.esc(nls.join(", "))}</b>` : "", ai.length ? `năng lực AI <b>${u.esc(ai.join(", "))}</b>` : ""].filter(Boolean).join("; ")}.</p>` : ""}
      <h3>Sẽ có sau khi dán câu trả lời</h3>
      <ul class="ga-sp"><li>${ic("doc")}<span><b>Giáo án Word</b> ${f.tong} tiết theo Phụ lục IV, Công văn 5512, đủ đề bài, đáp án, lời giảng</span></li><li>${ic("slides")}<span><b>PowerPoint</b> khớp từng nhiệm vụ của giáo án, có ghi chú cho người dạy</span></li><li>${ic("play")}<span><b>${f.tong > 1 ? f.tong + " tiết học" : "Tiết học"} trên máy học sinh</b>, mở lớp được ngay${vids.length ? `; kèm ${vids.length} video EduHistory: ${u.esc(vids.slice(0, 3).map((v) => v.ten).join(", "))}${vids.length > 3 ? "…" : ""}` : ""}</span></li>${kb ? `<li>${ic("spark")}<span><b>Kịch bản ${u.esc(kb.ten)}</b>: ${u.esc(kb.ngan)}</span></li>` : ""}</ul>
      <p class="ga-tiep">${ic("copy")}<span>Bấm <b>Sao chép lời nhắc${ki ? " lượt 1/2" : ""}</b> ở bên trái, dán vào trợ lý AI, rồi dán câu trả lời về.</span></p></div>`;
  }
  function theSoat() {
    const v = loiDs();
    const rp = soatDs();
    const do_ = v.errors.map((t) => ({ ok: false, t, sua: t })).concat(rp.filter((x) => x.ok === false));
    const vang = rp.filter((x) => x.ok == null).concat(v.warnings.map((t) => ({ ok: null, t, sua: t })));
    const xanh = rp.filter((x) => x.ok === true);
    const sua = do_.concat(vang).filter((x) => x.sua);
    return `<div class="ga-rp">${do_.map((x) => `<div class="bad">✕ ${u.esc(x.t)}</div>`).join("")}${vang.map((x) => `<div class="warn">! ${u.esc(x.t)}</div>`).join("")}${
      xanh.length ? `<details><summary class="small">✓ ${xanh.length} điều đã đạt</summary>${xanh.map((x) => `<div class="ok">✓ ${u.esc(x.t)}</div>`).join("")}</details>` : ""
    }${sua.length ? `<button class="btn sm ${do_.length ? "primary" : ""}" id="gFix">${ic("copy")} Sao chép yêu cầu sửa cho AI (${sua.length})</button>` : ""}</div>`;
  }
  function resultView() {
    const packs = built ? built.packs : [];
    let slides = 0;
    try {
      slides = built ? L360.Pptx.plan(packs).slides.length : 0;
    } catch (e) {}
    const l = luot();
    const cho = l.n === 2;
    const nhac = [...new Map(packs.flatMap((p) => arr(p.canKiemTra)).map((x) => [u.fold(x.nd), x])).values()];
    const fonts = [["", "Cambria + Calibri"], ["Times New Roman", "Times New Roman"]];
    if (!fonts.some((x) => x[0] === st.font)) st.font = ""; // phông đã chọn ở bản cũ (Arial…) thì về mặc định
    const to = K.toChuyenMon(st.mon, teacher);
    return `<div class="card ga-bar"><div class="row" style="gap:10px;align-items:flex-start"><div class="grow"><h2 style="margin:0">${u.esc(k.tenBai)}</h2><p class="small muted" style="margin:3px 0 0">${k.tiet.length} tiết · ${slides} trang PowerPoint · ${packs.reduce((a, p) => a + p.steps.filter((s) => s.type !== "slide").length, 0)} hoạt động, bộ câu hỏi<span id="gLuu"></span></p></div></div>
        ${cho ? `<div class="ga-tb warn">Mới có giáo án (lượt 1). Tải Word được ngay; làm tiếp lượt 2 ở bên trái để có bài giảng${k.tiet.length > 1 ? ` tiết ${l.tiet + 1}` : ""}.</div>` : ""}
        <div class="ga-dl"><button class="btn primary" id="dWord">${ic("download")} Giáo án Word</button><button class="btn ${cho ? "" : "primary"}" id="dPpt" ${cho && !tietXong().some(Boolean) ? "disabled" : ""}>${ic("slides")} PowerPoint</button><button class="btn" id="dPdf">${ic("print")} Giáo án PDF</button></div>
        <div class="ga-mo">${packs
          .map((p, i) => `<div><b>${packs.length > 1 || p.tiet.tong > 1 ? `Tiết ${p.tiet.so}` : "Tiết học"}</b><button class="btn sm" ${i ? "" : 'id="dSave"'} data-sua="${i}">${ic("edit")} Xem và sửa</button><button class="btn sm" data-lop="${i}" ${cho && !tietXong()[i] ? "disabled" : ""}>${ic("play")} Mở lớp</button></div>`)
          .join("")}</div>
        ${nhac.length ? `<details class="ga-nhac" ${nhac.length <= 4 ? "open" : ""}><summary><b>${nhac.length} chỗ thầy cô nên soát trước khi dạy</b></summary><ul>${nhac.map((x) => `<li>${x.o ? `<b>${u.esc(x.o)}:</b> ` : ""}${u.esc(x.nd)}</li>`).join("")}</ul><p class="tiny muted">Danh sách này chỉ thầy cô thấy, không in vào giáo án, không hiện trên màn chiếu.</p></details>` : ""}
        ${theSoat()}
        <details class="ga-them" id="gFile" ${moFile ? "open" : ""}><summary>Tên tệp, phông chữ, tổ chuyên môn, năng lực AI</summary>
          <label class="field">Tên tệp nộp Edoc<input type="text" id="gName" value="${u.esc(edoc())}" style="font-size:.85rem"></label>
          <div class="grid ga-3"><label class="field">Phiên bản<input id="gV" type="number" min="1" value="${st.v}"></label><label class="field">Phông PowerPoint<select id="gFont">${fonts.map(([v, t]) => `<option value="${u.esc(v)}" ${st.font === v ? "selected" : ""}>${u.esc(t)}</option>`).join("")}</select></label></div>
          <div class="grid g2" style="gap:8px"><label class="field">Tổ chuyên môn<input type="text" id="gTo" value="${u.esc(to.to)}" maxlength="80"></label><label class="field">Tổ trưởng kí<input type="text" id="gTt" value="${u.esc(to.toTruong)}" maxlength="60" placeholder="để trống nếu kí tay"></label></div>
          <label class="row nowrap small" style="gap:6px;margin:4px 0 8px"><input type="checkbox" id="gDay" ${st.day ? "checked" : ""}> Giáo án Word in cả nội dung trình chiếu, đề bài, đáp án và lời giải</label>
          ${nlaiView()}</details>
        <div id="gProg" class="small muted" aria-live="polite"></div><div id="gDone">${doneBar()}</div></div>
      <div class="seg"><button data-view="ga" class="${st.view === "ga" ? "on" : ""}">Giáo án</button><button data-view="slides" class="${st.view === "slides" ? "on" : ""}">Bài giảng</button></div>
      <div class="card" id="gView" style="padding:0;overflow:hidden"></div>`;
  }
  const arr = (x) => (Array.isArray(x) ? x : x == null ? [] : [x]);
  // Mã năng lực AI: ứng dụng tự chọn theo lớp, thầy cô chọn lại được.
  function nlaiView() {
    const ds = L360.LoiNhac.nlai(Number(st.lop) || 0);
    if (!ds.length) return "";
    const D = (window.L360_NLAI || {}).nangLuc || {};
    const nhom = ["NLa", "NLb", "NLc", "NLd"];
    return `<div class="ga-ai2"><b class="small">Năng lực AI theo QĐ 2422, lớp ${u.esc(st.lop)}</b>${k.mucTieu.ai
      .map(
        (x, i) =>
          `<div class="row nowrap" style="gap:6px;align-items:flex-start"><div class="grow"><select data-ai="${i}" aria-label="Mã năng lực AI">${nhom
            .map((n) => `<optgroup label="${n} – ${u.esc(D[n] || "")}">${ds.filter((y) => y.nl === n).map((y) => `<option value="${y.ma}" ${y.ma === x.code ? "selected" : ""}>${y.ma} – ${u.esc(y.nd)}</option>`).join("")}</optgroup>`)
            .join("")}</select><textarea data-aind="${i}" rows="2" aria-label="Biểu hiện">${u.esc(x.nd)}</textarea></div><button class="btn sm ghost" data-aix="${i}" title="Bỏ mã này" aria-label="Bỏ mã này">✕</button></div>`
      )
      .join("")}<button class="btn sm" id="aiThem">${ic("plus")} Thêm mã</button></div>`;
  }
  function doneBar() {
    if (!st.done) return "";
    return `<div class="bg-done"><span>${ic("check")}<span>Đã tải <b>${u.esc(st.done)}</b>. Soạn bài tiếp theo?</span></span><button class="btn primary" id="gNew2">${ic("plus")} Bài mới</button></div>`;
  }
  function markDone(what) {
    st.done = what;
    save();
    const el = u.$("#gDone");
    if (el) el.innerHTML = doneBar();
    const b = u.$("#gNew");
    if (b) b.classList.add("primary");
    const b2 = u.$("#gNew2");
    if (b2) b2.onclick = () => newGa();
  }
  // Bắt đầu bài mới: giữ môn, lớp, cách soạn; bài đang mở đã nằm trong Bài đã soạn.
  function xoaPhien() {
    Object.assign(st, { baiId: "", tiets: [], ten: "", soTiet: 1, ppct: "", tuan: "", kichBan: "", src: "ai", docName: "", docText: "", extra: "", raw: "", v: 1, gaId: "", view: "ga", done: "", can2: false });
    k = null;
    built = null;
    imgJob = null;
    cut = "";
    thongBao = null;
  }
  async function newGa(hoiLai = true) {
    if (hoiLai && k && !saved.some((g) => g.gaId === st.gaId) && !st.done && !(await u.confirm("Giáo án đang mở **chưa lưu được**. Vẫn bắt đầu bài mới?", "Bắt đầu bài mới"))) return;
    xoaPhien();
    save();
    render();
    window.scrollTo({ top: 0, behavior: "smooth" });
    const sel = u.$("#gBai");
    if (sel) sel.focus();
  }
  // Đổi bài khi giáo án cũ còn trên trang: hỏi trước, không để tên bài mới đi với nội dung bài cũ.
  async function doiBai(fn) {
    if (k) {
      if (!(await u.confirm(`Đang mở giáo án **${u.esc(k.tenBai)}**. Bắt đầu bài mới? Giáo án này vẫn nằm trong **Bài đã soạn**.`, "Bắt đầu bài mới"))) return render();
      const g = { mon: st.mon, lop: st.lop, cd: st.cd };
      xoaPhien();
      Object.assign(st, g);
    }
    thongBao = null;
    await fn();
    save();
    render();
  }

  function drawView() {
    const el = u.$("#gView");
    if (!el || !k) return;
    if (st.view === "ga") {
      el.innerHTML = `<div class="ga-doc">${K.html(k, { gon: !st.day })}</div>`;
      return;
    }
    veChieu(el);
  }

  /* Thẻ Bài giảng: khung trên là chính trang màn chiếu (manchieu.html?xem=1) nên hiện đúng như khi dạy, có đáp án cho người soát;
     danh sách dưới gồm mọi hoạt động, bấm tên để nhảy tới. */
  let vt = 0; // trang đang xem, tính trên cả bài
  let khungXong = false;
  const trangChieu = () =>
    built.packs.flatMap((p, pi) =>
      p.steps.flatMap((s, si) => {
        const n = Math.max(1, s.type === "slide" ? arr(s.pages).length : arr(s.questions).length);
        return Array.from({ length: n }, (_, j) => ({ pi, si, j, n, s }));
      })
    );
  function dapAn(t) {
    const q = t.s.type === "slide" ? null : arr(t.s.questions)[t.j];
    if (!q) return "";
    let d = "";
    if (q.kind === "tf") d = arr(q.statements).map((x, i) => `${"abcdefgh"[i]}) ${x.answer == null ? "?" : x.answer ? "Đúng" : "Sai"}`).join(" · ");
    else if (q.kind === "short") d = `${u.rich(q.answer == null ? "" : String(q.answer))} ${u.esc(q.donvi || "")}`;
    else if (q.kind === "fill") d = (String(q.text || "").match(/\[\[.+?\]\]/g) || []).map((x) => u.rich(x.slice(2, -2))).join(" · ");
    else if (q.kind === "sort") d = arr(q.groups).map((g, i) => `<b>${u.rich(g)}:</b> ${arr(q.items).filter((x) => x.group === i).map((x) => u.rich(x.text)).join(", ")}`).join("; ");
    else if (arr(q.options).length && Number.isInteger(q.answer)) d = `<b>${"ABCDEFGH"[q.answer]}.</b> ${u.rich(arr(q.options)[q.answer] || "")}`;
    return `${q.loi ? `<span class="ga-loi">${u.esc(q.loi)}</span> ` : ""}${d ? `Đáp án: ${d}` : ""}`;
  }
  function veChieu(el) {
    const T = trangChieu();
    vt = Math.max(0, Math.min(vt, T.length - 1));
    if (!u.$("#gaPrev", el)) {
      khungXong = false;
      el.innerHTML = `<div class="ga-chieu"><div class="xem-w"><iframe id="gaPrev" title="Màn chiếu xem trước" src="manchieu.html?xem=1"></iframe></div>
        <div class="ga-chieu-b"><button class="btn sm" id="gaT">‹ Trang trước</button><b id="gaN"></b><button class="btn sm" id="gaS">Trang sau ›</button></div>
        <p class="ga-da" id="gaDa"></p></div><div class="ga-ds" id="gaDs"></div>`;
      const w = u.$(".xem-w", el);
      const vua = () => (u.$("#gaPrev", el) ? (u.$("#gaPrev", el).style.transform = `scale(${w.clientWidth / 1600})`) : 0);
      vua();
      if (window.ResizeObserver) new ResizeObserver(vua).observe(w);
      u.$("#gaT", el).onclick = () => chieu(vt - 1);
      u.$("#gaS", el).onclick = () => chieu(vt + 1);
    }
    u.$("#gaDs", el).innerHTML = built.packs
      .map(
        (p, pi) =>
          `<h3>Tiết ${p.tiet.so}/${p.tiet.tong} <span class="small muted">${p.steps.reduce((a, s) => a + s.minutes, 0)} phút</span></h3>${p.steps
            .map((s, si) => {
              const k0 = T.findIndex((t) => t.pi === pi && t.si === si);
              const n = T[k0].n;
              return `<div class="ga-hd" data-hd="${pi}|${si}"><button class="ga-hd-n" data-nhay="${k0}"><span class="pill ga-ph ph-${s.phase}">${u.esc(s.nv && !/^(KD|LT|VD)$/.test(s.nv) ? s.nv : L360.phase(s.phase).name)}</span><b>${u.esc(s.title)}</b><span class="tiny muted">${[s.minutes ? s.minutes + " phút" : "đi liền", n > 1 ? n + (s.type === "slide" ? " trang" : " câu") : ""].filter(Boolean).join(" · ")}</span></button><button class="btn sm ghost" data-suab="${pi}|${u.esc(s.id)}">${ic("edit")} Sửa</button></div>`;
            })
            .join("")}`
      )
      .join("");
    u.$$("[data-suab]", el).forEach((b) => (b.onclick = () => { const [i, id] = b.dataset.suab.split("|"); moSua(Number(i), id); }));
    u.$$("[data-nhay]", el).forEach((b) => (b.onclick = () => chieu(Number(b.dataset.nhay), true)));
    chieu(vt);
  }
  function chieu(i, cuon) {
    const f = u.$("#gaPrev");
    if (!f || !built) return;
    const T = trangChieu();
    vt = Math.max(0, Math.min(i, T.length - 1));
    const t = T[vt];
    if (!t) return;
    const lon = t.s.type === "slide";
    if (khungXong) f.contentWindow.postMessage({ type: "l360-xem", pack: u.clone(built.packs[t.pi]), step: t.si, page: lon ? t.j : 0, q: lon ? 0 : t.j }, location.origin);
    u.$("#gaN").textContent = `${vt + 1}/${T.length}`;
    u.$("#gaT").disabled = vt === 0;
    u.$("#gaS").disabled = vt === T.length - 1;
    const d = u.$("#gaDa");
    d.innerHTML = dapAn(t);
    d.hidden = !d.innerHTML;
    u.$$("#gaDs [data-hd]").forEach((x) => x.classList.toggle("on", x.dataset.hd === `${t.pi}|${t.si}`));
    if (cuon) u.$(".ga-chieu").scrollIntoView({ block: "nearest", behavior: "smooth" });
  }
  window.addEventListener("message", (e) => {
    const f = u.$("#gaPrev");
    if (e.origin !== location.origin || !f || e.source !== f.contentWindow || !e.data || e.data.type !== "l360-xem-san-sang") return;
    khungXong = true;
    chieu(vt);
  });

  // Tìm và kiểm tra ảnh cho các trang chiếu (chạy ngầm; PowerPoint chờ xong mới dựng).
  function fillImages() {
    if (!built) return Promise.resolve();
    const packs = built.packs;
    imgJob = (async () => {
      for (const p of packs) {
        await L360.Images.autoFill(p, (i, n) => {
          const el = u.$("#gProg");
          if (el) el.textContent = `Đang tìm ảnh minh hoạ cho tiết ${p.tiet.so}: ${i}/${n}…`;
        }).catch(() => null);
      }
      const el = u.$("#gProg");
      if (el) el.textContent = "";
      if (!built || built.packs !== packs) return;
      // Ảnh tìm được ghi lại vào giáo án để lần sau không phải tìm nữa.
      k = K.dongBo(k, packs).k;
      packs.forEach((p) => (p.khbd = k));
      built.k = k;
      save();
      if (saved.some((g) => g.gaId === st.gaId)) luuNgam();
      if (st.view === "slides") drawView();
    })();
    return imgJob;
  }
  function bind() {
    const on = (id, ev, fn) => u.$(id) && (u.$(id)[ev] = fn);
    on("#gMon", "onchange", (e) =>
      doiBai(async () => {
        st.mon = e.target.value;
        const gs = C.gradesFor(st.mon);
        if (!gs.map(String).includes(String(st.lop))) st.lop = gs.length ? String(gs[0]) : "";
        Object.assign(st, { baiId: "", tiets: [], cd: false, kichBan: "" });
        await loadDoc();
      })
    );
    on("#gLop", "onchange", (e) =>
      doiBai(async () => {
        st.lop = e.target.value;
        Object.assign(st, { baiId: "", tiets: [] });
        if (Number(st.lop) < 10) st.cd = false;
        await loadDoc();
      })
    );
    on("#gCd", "onchange", (e) => {
      const v = e.target.checked;
      doiBai(async () => {
        Object.assign(st, { cd: v, baiId: "", tiets: [] });
        await loadDoc();
      });
    });
    on("#gBai", "onchange", (e) => doiBai(() => Object.assign(st, { baiId: e.target.value, tiets: [], gaId: "", done: "" })));
    // Gõ tên bài, số tiết, tiết PPCT: cập nhật ngay, không dựng lại trang giữa chừng.
    const doiThongTin = () => {
      const c = u.$("#gCopy");
      if (c) c.disabled = !curBai();
      const kq = u.$("#gKq");
      if (!k && kq) kq.innerHTML = info() ? tomTat(info()) : emptyView();
      if (k) {
        build();
        const n = u.$("#gName");
        if (n) n.value = edoc();
        drawView();
      }
      save();
    };
    on("#gTen", "oninput", (e) => ((st.ten = e.target.value), doiThongTin()));
    on("#gPp", "oninput", (e) => ((st.ppct = e.target.value), doiThongTin()));
    on("#gTu", "oninput", (e) => ((st.tuan = e.target.value), doiThongTin()));
    on("#gSo", "onchange", (e) => ((st.soTiet = Math.max(1, Math.min(20, Number(e.target.value) || 1))), (e.target.value = st.soTiet), doiThongTin()));
    u.$$("[data-gt]").forEach(
      (c) =>
        (c.onchange = () => {
          const cur = chosenTiet(curBai());
          const i = Number(c.dataset.gt);
          let next = c.checked ? cur.concat([i]) : cur.filter((x) => x !== i);
          if (!next.length) next = [i];
          doiBai(() => (st.tiets = [...new Set(next)].sort((a, z) => a - z)));
        })
    );
    u.$$("[data-che]").forEach((x) => (x.onclick = () => {
      if (st.cheDo === x.dataset.che) return;
      if (k && st.can2 && x.dataset.che === "nhanh") return u.toast("Đang soạn dở lượt 2. Làm nốt lượt 2 hoặc bấm “Bài mới”.", "", 4000);
      st.cheDo = x.dataset.che;
      save();
      render();
    }));
    const th = u.$("#gThem");
    if (th) th.ontoggle = () => (moThem = th.open);
    const fl = u.$("#gFile");
    if (fl) fl.ontoggle = () => (moFile = fl.open);
    on("#gKb", "onchange", (e) => ((st.kichBan = e.target.value), save(), render()));
    const dz = u.$("#gDoc");
    if (dz) {
      const inp = dz.querySelector("input");
      const take = async (file) => {
        try {
          st.docText = await docxText(file);
          st.docName = file.name;
          st.src = "word";
          save();
          render();
          u.toast(`Đã đọc ${file.name}. Nội dung nằm trong lời nhắc.`, "ok");
        } catch (e) {
          u.toast(e.message || "Không đọc được tệp Word.", "bad", 5000);
        }
      };
      inp.onchange = () => inp.files[0] && take(inp.files[0]);
      dz.ondragover = (e) => (e.preventDefault(), dz.classList.add("over"));
      dz.ondragleave = () => dz.classList.remove("over");
      dz.ondrop = (e) => (e.preventDefault(), dz.classList.remove("over"), e.dataTransfer.files[0] && take(e.dataTransfer.files[0]));
    }
    on("#gBoDoc", "onclick", (e) => (e.preventDefault(), e.stopPropagation(), Object.assign(st, { src: "ai", docName: "", docText: "" }), save(), render()));
    on("#gExtra", "oninput", (e) => ((st.extra = e.target.value), save()));
    // Dán (hoặc kéo thả) xong là đọc luôn, không cần bấm thêm; nút chỉ để đọc lại khi thầy cô tự sửa trong ô.
    let dai = st.raw.length;
    const docNgay = (el) => {
      const v = el.value;
      if (/[{[]/.test(v) && v.length > 200) nhan(v);
    };
    on("#gRaw", "oninput", (e) => {
      const v = e.target.value;
      st.raw = v;
      save();
      const b = u.$("#gRead");
      if (b) b.hidden = !v.trim();
      if (v.length - dai > 200) docNgay(e.target);
      dai = v.length;
    });
    on("#gRead", "onclick", () => nhan(u.$("#gRaw").value));
    on("#gCopy", "onclick", async () => {
      const l = luot();
      const ok = await u.copy(promptText());
      u.toast(ok ? (l.n === 2 ? "Đã sao chép lời nhắc lượt 2. Dán tiếp vào cuộc trò chuyện vừa soạn giáo án." : "Đã sao chép lời nhắc. Dán vào ChatGPT, Gemini hoặc Claude rồi gửi.") : "Trình duyệt không cho sao chép. Thử lại sau khi bấm vào trang.", ok ? "ok" : "bad", 4500);
    });
    on("#gTiep", "onclick", async () => u.toast((await u.copy(L360.DocAI.vietTiep(cut))) ? "Đã sao chép. Dán tiếp vào cuộc trò chuyện với AI." : "Không sao chép được.", "ok"));
    u.$$("[data-open]").forEach((x) => (x.onclick = () => openSaved(x.dataset.open)));
    [u.$("#gNew"), u.$("#gNew2")].forEach((b) => b && (b.onclick = () => newGa()));
    if (!k) return;
    on("#gFix", "onclick", async () => {
      const v = loiDs();
      const rp = soatDs().filter((x) => x.ok !== true && x.sua);
      const ds = v.errors.concat(rp.map((x) => x.sua), v.warnings);
      u.toast((await u.copy(K.fixPrompt(ds, { luot2: st.cheDo === "ki" && !st.can2 }))) ? "Đã sao chép. Dán tiếp vào cuộc trò chuyện với AI, rồi dán câu trả lời mới vào ô bên trái." : "Không sao chép được.", "ok", 5000);
    });
    u.$$("[data-view]").forEach((x) => (x.onclick = () => ((st.view = x.dataset.view), save(), u.$$("[data-view]").forEach((y) => y.classList.toggle("on", y === x)), drawView())));
    u.$$("[data-sua]").forEach((b) => (b.onclick = () => busy(b, () => moSua(Number(b.dataset.sua)))));
    u.$$("[data-lop]").forEach((b) => (b.onclick = () => busy(b, () => moLop(Number(b.dataset.lop)))));
    on("#gV", "onchange", (e) => ((st.v = Math.max(1, Number(e.target.value) || 1)), save(), (u.$("#gName").value = edoc())));
    on("#gFont", "onchange", (e) => ((st.font = e.target.value), save()));
    on("#gDay", "onchange", (e) => ((st.day = e.target.checked), save(), drawView()));
    const luuTo = () => {
      try {
        localStorage.setItem("l360:to", JSON.stringify({ to: u.$("#gTo").value.trim(), toTruong: u.$("#gTt").value.trim() }));
      } catch (e) {}
      build();
      save();
      drawView();
    };
    on("#gTo", "onchange", luuTo);
    on("#gTt", "onchange", luuTo);
    // Năng lực AI
    const doiAi = (ve) => {
      khopKho = false;
      k = K.normalize(k);
      built.k = k;
      built.packs.forEach((p) => (p.khbd = k));
      save();
      drawView();
      if (ve) render();
      luuNgam();
    };
    u.$$("[data-ai]").forEach((s) => (s.onchange = () => {
      const x = k.mucTieu.ai[Number(s.dataset.ai)];
      const cu = x.code;
      x.code = s.value;
      x.tuChon = false;
      const y = L360.LoiNhac.nlai(Number(st.lop)).find((v) => v.ma === s.value);
      const g = (K.NLAI_GOIY[Number(st.lop)] || []);
      if (y && (!x.nd || g.some((v) => v[1] === x.nd) || L360.LoiNhac.nlai(Number(st.lop)).some((v) => v.nd === x.nd))) x.nd = (g.find((v) => v[0] === s.value) || [])[1] || `HS ${y.nd.charAt(0).toLocaleLowerCase("vi")}${y.nd.slice(1)}.`;
      k.tiet.forEach((t) => K.dsNhiemVu(t).forEach((n) => arr(n.x.ai).forEach((e) => e.ma === cu && (e.ma = s.value))));
      doiAi(true);
    }));
    u.$$("[data-aind]").forEach((s) => (s.onchange = () => ((k.mucTieu.ai[Number(s.dataset.aind)].nd = s.value.trim()), doiAi())));
    u.$$("[data-aix]").forEach((s) => (s.onclick = () => (k.mucTieu.ai.splice(Number(s.dataset.aix), 1), doiAi(true))));
    on("#aiThem", "onclick", () => {
      const co = k.mucTieu.ai.map((x) => x.code);
      const g = (K.NLAI_GOIY[Number(st.lop)] || []).find((v) => !co.includes(v[0]));
      const y = g || L360.LoiNhac.nlai(Number(st.lop)).filter((v) => !co.includes(v.ma)).map((v) => [v.ma, `HS ${v.nd.charAt(0).toLocaleLowerCase("vi")}${v.nd.slice(1)}.`])[0];
      if (y) k.mucTieu.ai.push({ ma: "", ten: "", code: y[0], nd: y[1] });
      doiAi(true);
    });
    const name = () => u.$("#gName").value.trim() || edoc();
    async function busy(btn, fn) {
      btn.disabled = true;
      try {
        await fn();
      } catch (e) {
        console.warn(e);
        u.toast(e.message || String(e), "bad", 6000);
      }
      btn.disabled = false;
      const pg = u.$("#gProg");
      if (pg) pg.textContent = "";
    }
    on("#dWord", "onclick", (e) =>
      busy(e.currentTarget, async () => {
        u.$("#gProg").textContent = "Đang tạo giáo án Word…";
        await K.download(k, name() + ".docx", { gon: !st.day });
        markDone("giáo án Word");
      })
    );
    // Giáo án PDF: chuyển chính tệp Word sang PDF; có công thức, hình vẽ hoặc lỗi thì dùng bản in của trình duyệt.
    on("#dPdf", "onclick", (e) =>
      busy(e.currentTarget, async () => {
        const prog = u.$("#gProg");
        const o = { gon: !st.day };
        try {
          if (L360.Math && L360.Math.split(JSON.stringify(k)).some((x) => x.tex != null)) return K.pdf(k, name(), o), markDone("giáo án PDF");
          prog.textContent = "Đang tạo giáo án PDF…";
          await u.loadScript("js/core/word2pdf.js");
          const blob = await K.docxBlob(k, o);
          const r = await L360.Word2Pdf.convert(await blob.arrayBuffer(), { title: name(), onProgress: (t) => (prog.textContent = t) });
          u.downloadBlob(name() + ".pdf", new Blob([r.bytes], { type: "application/pdf" }));
          u.toast(`Đã tải giáo án PDF (${r.pages} trang).`, "ok");
        } catch (err) {
          console.warn(err);
          K.pdf(k, name(), o);
        }
        markDone("giáo án PDF");
      })
    );
    on("#dPpt", "onclick", (e) =>
      busy(e.currentTarget, async () => {
        const prog = u.$("#gProg");
        await (imgJob || fillImages());
        prog.textContent = "Đang dựng PowerPoint…";
        const x = tietXong();
        const packs = st.can2 ? built.packs.filter((p, i) => x[i]) : built.packs;
        await L360.Pptx.download(packs, { font: st.font, fileName: name().replace(/_KHBD_/, "_BaiGiang_") + ".pptx" });
        markDone("PowerPoint");
        u.toast("Đã tải PowerPoint, dùng được khi không có mạng.", "ok");
      })
    );
    drawView();
  }
  async function loadSaved() {
    const list = await L360.Lib.drafts.list(teacher).catch(() => []);
    const g = {};
    list
      .filter((p) => p.khbd && p.meta && p.meta.gaId)
      .forEach((p) => {
        const x = (g[p.meta.gaId] = g[p.meta.gaId] || { gaId: p.meta.gaId, title: p.title, label: [C.subjectName(p.subjectId, p.grade), p.grade ? "lớp " + p.grade : ""].filter(Boolean).join(" "), n: 0, up: 0, packs: [] });
        x.n++;
        x.up = Math.max(x.up, (p.meta && p.meta.updatedAt) || 0);
        x.packs.push(p);
      });
    saved = Object.values(g).sort((a, b) => b.up - a.up);
  }
  // Mở bài đã soạn: phần đã sửa trong trình soạn được đưa ngược vào giáo án, nên Word và PowerPoint luôn là bản mới nhất.
  async function openSaved(id, giuNguyen) {
    const g = saved.find((x) => x.gaId === id);
    if (!g) return false;
    const packs = g.packs.sort((a, b) => a.tiet.so - b.tiet.so);
    const p0 = packs[0];
    k = K.dongBo(p0.khbd, packs).k;
    packs.forEach((p) => (p.khbd = k));
    built = { packs, k, gaId: id };
    khopKho = true;
    if (!giuNguyen) {
      Object.assign(st, { mon: p0.subjectId, lop: String(p0.grade), cd: false, gaId: id, v: Number(p0.meta.khbdV) || 1, raw: "", done: "", kichBan: (k.kichBan && k.kichBan.id) || "", tiets: [], ten: "", ppct: "", tuan: "", extra: "" });
      thongBao = null;
      cut = "";
      await loadDoc();
      const pp = packs.map((p) => p.meta.ppct).filter(Boolean);
      const dv = donVi().find((d) => (pp.length && d.tiet.some((t) => String(t.so) === String(pp[0]))) || (p0.bai.key && d.b.key === p0.bai.key && !d.rieng));
      if (dv) {
        st.baiId = dv.id;
        if (pp.length && pp.length < dv.tiet.length) st.tiets = pp.map((s) => dv.tiet.findIndex((t) => String(t.so) === String(s))).filter((i) => i >= 0);
      } else if (p0.bai.key && C.lesson(p0.bai.key)) Object.assign(st, { baiId: "sgk:" + p0.bai.key, soTiet: packs.length, ppct: pp.join(", "), tuan: p0.meta.tuan || "" });
      else Object.assign(st, { baiId: "go", ten: (p0.bai && p0.bai.ten) || p0.title, soTiet: packs.length, ppct: pp.join(", "), tuan: p0.meta.tuan || "" });
    }
    st.can2 = K.tietCoChieu(k).some((x) => !x) && st.cheDo === "ki";
    imgJob = Promise.resolve();
    save();
    render();
    if (!giuNguyen) window.scrollTo({ top: 0, behavior: "smooth" });
    return true;
  }
  // Tới từ trang khác: ?bai=… | ?mon=…&lop=…&tiet=… | ?ga=<mã bài đã soạn>
  async function tuDuongDan() {
    const bai = u.qs("bai"), mon = u.qs("mon"), lop = u.qs("lop"), tiet = Number(u.qs("tiet")) || 0;
    if (!bai && !mon) return false;
    const pm = bai && bai.match(/^ppct:((cd-)?([a-z-]+?)-(\d+)):(.+)$/);
    const l = bai && !pm ? C.lesson(bai) : null;
    if (bai && !pm && !l) return false;
    xoaPhien();
    Object.assign(st, { mon: pm ? pm[3] : l ? l.subject : mon, lop: String(pm ? pm[4] : l ? l.grade : lop || C.gradesFor(mon)[0] || ""), cd: pm ? !!pm[2] : l ? !!(C.books[l.bookId] || {}).cd : false });
    await loadDoc();
    const dv = donVi().filter((d) => (pm ? d.b.id === pm[5] : l && d.b.key === l.key));
    if (dv.length) {
      const thu = (d, t) => d.b.tiet.findIndex((y) => y.so === t.so);
      const chon = (tiet && dv.find((d) => thu(d, d.tiet[0]) < tiet && thu(d, d.tiet[d.tiet.length - 1]) >= tiet - 1)) || dv[0];
      st.baiId = chon.id;
      if (tiet && !chon.rieng) st.tiets = [tiet - 1];
    } else if (l) st.baiId = "sgk:" + l.key;
    history.replaceState(null, "", location.pathname + (dt ? "?" + dt.slice(1) : ""));
    return true;
  }

  // Quay lại bằng nút Back của trình duyệt: tải lại để có bản vừa sửa trong trình soạn.
  addEventListener("pageshow", (e) => e.persisted && location.reload());
  (async function init() {
    teacher = await L360.Auth.requireTeacher(app, { title: "Đăng nhập để soạn bài" });
    if (L360.Lib.khoa) SKEY = L360.Lib.khoa(SKEY);
    let cu = null;
    try {
      const o = JSON.parse(localStorage.getItem(SKEY) || "{}") || {};
      cu = o.k;
      delete o.k;
      Object.assign(st, o);
    } catch (e) {}
    if (!st.mon && teacher.subjects && teacher.subjects.length) st.mon = teacher.subjects[0];
    if (st.mon && !st.lop) st.lop = String((C.gradesFor(st.mon)[0] || "") || "");
    await loadSaved();
    const ga = u.qs("ga");
    if (ga && saved.some((g) => g.gaId === ga)) return openSaved(ga);
    if (await tuDuongDan()) return save(), render();
    await loadDoc();
    // Phiên đang soạn: bản đã lưu (có thể đã sửa trong trình soạn) là bản mới nhất.
    if (st.gaId && saved.some((g) => g.gaId === st.gaId)) return openSaved(st.gaId, true);
    try {
      if (!cu && st.raw) {
        // Phiên lưu bằng bản trước 28/12/2026: chỉ có câu trả lời gốc.
        const v = L360.DocAI.read(st.raw).value;
        cu = K.loai(v) === "pack" ? K.fromPacks([Pack.normalize(v)]) : K.loai(v) === "khbd" ? v : null;
        if (cu) st.raw = "";
      }
      if (cu) {
        k = K.normalize(cu);
        build();
        setTimeout(fillImages, 300);
      }
    } catch (e) {
      k = null;
      built = null;
    }
    render();
  })();
})();
