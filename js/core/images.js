/* Tìm ảnh có giấy phép mở cho bài giảng: Wikipedia tiếng Việt (ảnh đại diện bài viết) + Wikimedia Commons.
   Mọi ảnh kèm tác giả và giấy phép để ghi nguồn. Ngoài ra: dán đường dẫn ảnh hoặc tải ảnh từ máy (tự thu nhỏ). */
(function () {
  const L360 = window.L360;
  const u = L360.u;
  const enc = encodeURIComponent;
  const COMMONS = "https://commons.wikimedia.org/w/api.php";
  const VIWIKI = "https://vi.wikipedia.org/w/api.php";
  // Tên tác giả gọn: bỏ tên tệp, tiền tố người dùng của Wikipedia
  const tacGia = (t) => String(t || "").replace(/^.*\.(jpe?g|png|gif|svg|tiff?|webp)\s*:\s*/i, "").replace(/^.*?original uploader was\s+/i, "").replace(/\b(?:[a-z]{2,3}:)?User:/gi, "").replace(/\s+(?:at|tại)\s+[\p{L} ]*Wikipedia[\p{L} ]*\.?(?=,|$)/iu, "").replace(/\s+/g, " ").trim();
  const strip = (h) => {
    const d = document.createElement("div");
    d.innerHTML = String(h || "");
    return (d.textContent || "").replace(/\s+/g, " ").trim();
  };
  const cache = {};

  // Wikimedia giới hạn số lượt hỏi (HTTP 429) khi nhiều máy cùng mạng tìm ảnh một lúc → chờ rồi thử lại.
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  async function getJson(url, tries = 3) {
    for (let i = 0; ; i++) {
      try {
        const r = await fetch(url, { headers: { "Api-User-Agent": "Lesson360Studio/2.0 (education; FPT Schools)" } });
        if (r.status === 429 || r.status >= 500) throw Object.assign(new Error("HTTP " + r.status), { retry: true });
        if (!r.ok) throw new Error("HTTP " + r.status);
        return await r.json();
      } catch (e) {
        if (i >= tries - 1 || (e && e.retry === false)) throw e;
        await sleep(1200 * Math.pow(2, i) + Math.random() * 400);
      }
    }
  }
  // Wikimedia chỉ phục vụ các cỡ thu nhỏ chuẩn (250, 330, 500, 960, 1280, 1920); cỡ khác bị từ chối.
  const CO = [250, 330, 500, 960, 1280, 1920];
  const coChuan = (w) => CO.find((x) => x >= w) || 1920;
  const doiCo = (src, w) => String(src).replace(/\/(\d+)px-(?=[^/]+$)/, `/${coChuan(w)}px-`);
  // Thông tin ảnh (đường dẫn cỡ 1280, tác giả, giấy phép) cho danh sách tên tệp.
  async function fileInfo(titles, width) {
    if (!titles.length) return [];
    // Hỏi qua Wikipedia tiếng Việt (dùng chung kho ảnh Commons), lỗi thì hỏi thẳng Commons.
    const qs = `?action=query&format=json&origin=*&prop=imageinfo&iiprop=url|extmetadata|size|mime&iiurlwidth=${coChuan(width || 1280)}&titles=${enc(titles.slice(0, 50).join("|"))}`;
    const j = await getJson(VIWIKI + qs).catch(() => getJson(COMMONS + qs));
    const pages = Object.values((j.query && j.query.pages) || {});
    return pages
      .filter((p) => p.imageinfo && p.imageinfo[0])
      .map((p) => {
        const ii = p.imageinfo[0];
        const md = ii.extmetadata || {};
        const artist = tacGia(strip(md.Artist && md.Artist.value)).slice(0, 80);
        const lic = strip(md.LicenseShortName && md.LicenseShortName.value);
        const desc = strip(md.ImageDescription && md.ImageDescription.value).slice(0, 160);
        return {
          title: p.title,
          src: String(ii.thumburl || ii.url).replace(/\?utm_[^#]*$/, ""),
          thumb: String(ii.thumburl || ii.url).replace(/\?utm_[^#]*$/, "").replace(/\/(\d+)px-(?=[^/]+$)/, "/330px-"),
          w: ii.thumbwidth || ii.width,
          h: ii.thumbheight || ii.height,
          ow: ii.width,
          oh: ii.height,
          mime: ii.mime,
          page: ii.descriptionurl,
          desc,
          credit: `${artist ? artist + ", " : ""}${lic || "Wikimedia Commons"} – Wikimedia Commons`
        };
      })
      .filter((x) => /image\/(jpeg|png|gif|webp|svg)/.test(x.mime || "image/jpeg"));
  }
  async function searchCommons(q, limit = 24, vec) {
    const url = `${COMMONS}?action=query&format=json&origin=*&generator=search&gsrnamespace=6&gsrlimit=${limit}&gsrsearch=${enc(q + (vec ? "" : " filetype:bitmap"))}&prop=info`;
    const j = await getJson(url);
    const titles = Object.values((j.query && j.query.pages) || {})
      .sort((a, b) => (a.index || 0) - (b.index || 0))
      .map((p) => p.title);
    const info = await fileInfo(titles);
    return titles.map((t) => info.find((x) => x.title === t)).filter(Boolean);
  }
  async function searchVi(q, limit = 12) {
    const url = `${VIWIKI}?action=query&format=json&origin=*&generator=search&gsrlimit=${limit}&gsrsearch=${enc(q)}&prop=pageimages&piprop=name&pilicense=free`;
    const j = await getJson(url);
    const pages = Object.values((j.query && j.query.pages) || {})
      .sort((a, b) => (a.index || 0) - (b.index || 0))
      .filter((p) => p.pageimage);
    const info = await fileInfo(pages.map((p) => "File:" + p.pageimage));
    return pages
      .map((p) => {
        const f = info.find((x) => x.title.replace(/^(File|Tập tin):/, "").replace(/ /g, "_") === p.pageimage.replace(/ /g, "_"));
        return f ? Object.assign({}, f, { article: p.title }) : null;
      })
      .filter(Boolean);
  }
  async function search(q, vec) {
    q = String(q || "").trim();
    if (!q) return [];
    const kk = q + (vec ? "|v" : "");
    if (cache[kk]) return cache[kk];
    const [a, b] = await Promise.all([searchVi(q).catch(() => []), searchCommons(q, 24, vec).catch(() => [])]);
    const seen = new Set();
    const out = a.concat(b).filter((x) => (seen.has(x.src) ? false : seen.add(x.src)));
    return (cache[kk] = out);
  }

  // Ảnh từ máy → JPEG thu nhỏ (cạnh dài ≤ 1280 px) dạng dataURL.
  function shrink(file, max = 1280) {
    return new Promise((res, rej) => {
      const fr = new FileReader();
      fr.onload = () => {
        const im = new Image();
        im.onload = () => {
          const k = Math.min(1, max / Math.max(im.width, im.height));
          const c = document.createElement("canvas");
          c.width = Math.round(im.width * k);
          c.height = Math.round(im.height * k);
          const g = c.getContext("2d");
          g.fillStyle = "#fff";
          g.fillRect(0, 0, c.width, c.height);
          g.drawImage(im, 0, 0, c.width, c.height);
          res(c.toDataURL("image/jpeg", 0.82));
        };
        im.onerror = rej;
        im.src = fr.result;
      };
      fr.onerror = rej;
      fr.readAsDataURL(file);
    });
  }

  /* Hộp chọn ảnh. Trả về {src, credit, caption} hoặc null. */
  function pick(opts = {}) {
    return new Promise((resolve) => {
      let done = false;
      const finish = (v) => {
        if (done) return;
        done = true;
        m.close();
        resolve(v);
      };
      const m = u.modal(
        `<div class="row" style="margin-bottom:10px"><h2 class="grow" style="margin:0">Chọn ảnh</h2><button class="btn sm ghost" data-close>Đóng</button></div>
        <div class="tabs"><button class="tab on" data-t="s">Tìm ảnh mở</button><button class="tab" data-t="u">Dán đường dẫn</button><button class="tab" data-t="f">Tải từ máy</button></div>
        <div data-p="s"><div class="row"><input id="imq" type="search" class="grow" placeholder="Ví dụ: Kim tự tháp Giza, Chùa Bút Tháp, đồi chè Bắc Giang…" value="${u.esc(opts.query || "")}"><button class="btn primary" id="imgo">Tìm</button></div>
          <p class="tiny muted" style="margin:6px 0 10px">Ảnh từ Wikipedia tiếng Việt và Wikimedia Commons (giấy phép mở, tự ghi nguồn). Gõ tiếng Việt hoặc tiếng Anh; tên riêng cho kết quả tốt nhất.</p>
          <div id="imres" class="img-grid"></div></div>
        <div data-p="u" class="hidden"><label class="lbl">Đường dẫn ảnh (https://…)</label><input id="imurl" placeholder="https://upload.wikimedia.org/…"><label class="lbl">Nguồn ảnh</label><input id="imcr" placeholder="Tác giả, giấy phép"><button class="btn primary" id="imok" style="margin-top:12px">Dùng ảnh này</button></div>
        <div data-p="f" class="hidden"><p class="small muted">Ảnh được thu nhỏ còn tối đa 1280 px và lưu cùng tiết học. Chỉ dùng ảnh thầy cô có quyền sử dụng.</p><input type="file" id="imfile" accept="image/*"><label class="lbl">Nguồn ảnh</label><input id="imcr2" placeholder="Ảnh tự chụp / nguồn"></div>`,
        { wide: true, onClose: () => !done && ((done = true), resolve(null)) }
      );
      const el = m.el;
      u.$$("[data-t]", el).forEach(
        (b) =>
          (b.onclick = () => {
            u.$$("[data-t]", el).forEach((x) => x.classList.toggle("on", x === b));
            u.$$("[data-p]", el).forEach((p) => p.classList.toggle("hidden", p.dataset.p !== b.dataset.t));
          })
      );
      const run = async () => {
        const q = u.$("#imq", el).value.trim();
        const box = u.$("#imres", el);
        if (!q) return;
        box.innerHTML = `<div class="empty">Đang tìm “${u.esc(q)}”…</div>`;
        try {
          const raw = await search(q);
          const list = rank(raw, { query: q, alt: opts.alt || "", kind: opts.kind || "" }).concat(raw.filter((x) => (x.ow || x.w) < 900 && !BAD.test(x.title)));
          if (!list.length) {
            box.innerHTML = `<div class="empty">Không thấy ảnh phù hợp. Thử từ khoá ngắn hơn, tên riêng, hoặc tiếng Anh.</div>`;
            return;
          }
          box.innerHTML = list
            .map(
              (x, i) =>
                `<button class="img-cell" data-i="${i}" title="${u.esc(x.desc || x.title)}"><img src="${u.esc(x.thumb)}" alt="" loading="lazy"><span>${u.esc(x.article || x.title.replace(/^(File|Tập tin):/, "").replace(/\.\w+$/, "")).slice(0, 60)}</span></button>`
            )
            .join("");
          u.$$("[data-i]", box).forEach((b) => (b.onclick = () => {
            const x = list[Number(b.dataset.i)];
            finish({ src: x.src, credit: x.credit, caption: x.article || "", page: x.page });
          }));
        } catch (e) {
          box.innerHTML = `<div class="empty">Không kết nối được Wikimedia (${u.esc(e.message)}). Kiểm tra Internet hoặc dùng “Dán đường dẫn”.</div>`;
        }
      };
      u.$("#imgo", el).onclick = run;
      u.$("#imq", el).onkeydown = (e) => e.key === "Enter" && run();
      u.$("#imok", el).onclick = () => {
        const src = u.$("#imurl", el).value.trim();
        if (!/^https?:\/\//.test(src)) return u.toast("Đường dẫn ảnh phải bắt đầu bằng https://", "bad");
        finish({ src, credit: u.$("#imcr", el).value.trim(), caption: "" });
      };
      u.$("#imfile", el).onchange = async (e) => {
        const f = e.target.files[0];
        if (!f) return;
        try {
          finish({ src: await shrink(f), credit: u.$("#imcr2", el).value.trim() || "Ảnh của giáo viên", caption: "" });
        } catch (err) {
          u.toast("Không đọc được ảnh.", "bad");
        }
      };
      if (opts.query) run();
      else setTimeout(() => u.$("#imq", el).focus(), 50);
    });
  }

  // Các khối ảnh trong gói (để tự điền / đếm ảnh còn thiếu).
  function slots(pack) {
    const out = [];
    (pack.steps || []).forEach((s) =>
      (s.pages || []).forEach((pg) =>
        (pg.blocks || []).forEach((b) => {
          if (b.kind === "image" || b.kind === "map") out.push({ step: s, block: b });
          if (b.kind === "gallery") (b.images || []).forEach((im) => out.push({ step: s, block: im }));
        })
      )
    );
    // Ảnh bí ẩn của trò chơi Mảnh ghép (lưu ở bước: image, query, keyword).
    (pack.steps || []).forEach((s) => {
      if (s.type !== "quiz" || s.mode !== "puzzle") return;
      const blk = {
        kind: "image",
        get src() { return s.image || ""; },
        set src(v) { s.image = v; },
        get verified() { return !!s.imageOk; },
        set verified(v) { s.imageOk = !!v; },
        query: s.query || s.keyword || "",
        alt: s.keyword || "",
        caption: s.keyword || ""
      };
      out.push({ step: s, block: blk });
    });
    return out;
  }
  /* ---------- Xác minh ảnh do trợ lý AI đưa vào ---------- */
  // Kích thước thật của một ảnh trên mạng (không tải được → null).
  function probe(src, ms = 9000) {
    return new Promise((res) => {
      const im = new Image();
      const to = setTimeout(() => res(null), ms);
      im.onload = () => (clearTimeout(to), res({ w: im.naturalWidth, h: im.naturalHeight }));
      im.onerror = () => (clearTimeout(to), res(null));
      im.referrerPolicy = "no-referrer";
      im.src = src;
    });
  }
  // Tên tệp Commons từ đường dẫn upload.wikimedia.org hoặc trang commons.wikimedia.org/wiki/File:…
  function commonsTitle(b) {
    let t = String(b.commons || "").trim();
    const src = String(b.src || "");
    if (!t) {
      const m = src.match(/(?:upload|thumb)\.wikimedia\.org\/wikipedia\/[\w-]+\/(?:thumb\/)?[0-9a-f]\/[0-9a-f]{2}\/([^/?#]+)/i);
      const w = src.match(/wikimedia\.org\/wiki\/((?:File|Tập_tin|Tập tin):[^?#]+)/i) || src.match(/wikipedia\.org\/wiki\/((?:File|Tập_tin|Tập tin|Tập tin):[^?#]+)/i);
      if (m) t = decodeURIComponent(m[1]);
      else if (w) t = decodeURIComponent(w[1]);
    }
    if (!t) return "";
    t = t.replace(/^(Tập[ _]tin|Image|Hình|File)\s*:\s*/i, "").replace(/_/g, " ");
    return "File:" + t;
  }
  // Ảnh có thật, đủ nét (≥ 800 px), có nguồn → trả về ảnh đã chuẩn hoá (cỡ 1600 px của Commons).
  async function verify(b) {
    const title = commonsTitle(b);
    if (title) {
      const info = (await fileInfo([title], 1280).catch(() => []))[0];
      const svg = info && /svg/.test(info.mime || "");
      // Hình vẽ SVG luôn nét (máy chủ trả bản PNG); khối bản đồ chỉ nhận đúng bản đồ.
      if (info && b.kind !== "map" && nguoiLa(`${info.title} ${info.desc}`, b)) return null;
      if (info && b.kind === "map" && !LA_BANDO.test(`${info.title} ${info.desc}`)) return null;
      if (info && (svg || (info.ow || info.w) >= 800)) return { src: info.src, credit: info.credit, page: info.page, w: info.ow, h: info.oh };
      return null;
    }
    if (/^https:\/\//.test(b.src || "")) {
      const d = await probe(b.src);
      if (d && d.w >= 800) return { src: b.src, credit: b.credit || "Nguồn: " + new URL(b.src).hostname, w: d.w, h: d.h };
    }
    return null;
  }
  const BAD = /\b(logo|icon|flag|coat of arms|emblem|seal|signature|stamp|banner|button|diagram|chart|graph|screenshot|qr)\b/i;
  const LA_BANDO = /\bmaps?\b|bản đồ|lược đồ|\bcarte\b|karte|\bmapa\b|atlas|地圖|地图/i;
  // Bỏ hư từ (tiếng Anh, tiếng Việt) khi so khớp từ khoá ảnh.
  const STOPW = new Set("the and for from with into over under this that are was were has have its their about view photo image picture file jpg png svg of in on at to by an a cua cac nhung mot trong voi cho tren duoi anh hinh vietnam viet nam vietnamese".split(" "));
  const chuan = (t) => String(t || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[đĐ]/g, "d").toLowerCase().replace(/[^a-z0-9\u3000-\u9fff]+/g, " ").trim();
  const words = (s) => chuan(s).split(" ").filter((w) => w.length > 1 && !STOPW.has(w));
  // Danh từ chung Anh – Việt: ảnh phải đúng loại vật đang hỏi (bảo tàng, sông, đèo…)
  const LOAI = "museum:bảo tàng|river:sông|mountain:núi,dãy núi|pass:đèo|statue:tượng|monument:tượng đài,đài tưởng niệm,di tích|temple:đền,chùa,miếu|pagoda:chùa,tháp|battle:trận,chiến dịch|portrait:chân dung|painting:tranh|bridge:cầu|forest:rừng|sea:biển|beach:bãi biển|island:đảo,cù lao|village:làng|market:chợ|school:trường học,lớp học|factory:nhà máy|cell:tế bào|leaf:lá|flower:hoa|tree:cây|rice:lúa,gạo|pyramid:kim tự tháp|experiment:thí nghiệm|canyon:hẻm núi|waterfall:thác|lake:hồ|dam:đập,thuỷ điện|citadel:kinh thành,hoàng thành,thành cổ|palace:cung điện|pottery:gốm|drum:trống|lantern:đèn lồng|costume:trang phục,áo dài|singer:ca sĩ|orchestra:dàn nhạc|volcano:núi lửa|desert:sa mạc|farm:nông trại,trang trại|field:cánh đồng,ruộng|port:cảng|hospital:bệnh viện|church:nhà thờ|tomb:lăng mộ,lăng|ship:tàu|boat:thuyền|train:tàu hoả".split("|").map((x) => [x.split(":")[0], x.split(":")[1].split(",")]);
  const coTu = (t, w) => new RegExp(`(?<![\\p{L}])${w}(?![\\p{L}])`, "u").test(t);
  const loaiCua = (en, vi) => { const v = String(vi || "").normalize("NFC").toLowerCase(); return LOAI.filter(([e, ds]) => new RegExp(`(^| )${e}(s|es)?( |$)`).test(en) || ds.some((w) => coTu(v, w))); };
  const DANHTU = new Set("song nui deo chua den cau ho thanh lang pho dao bien vinh thac cho dinh thap tuong vua ong ba bao tang".split(" "));
  // Tên riêng: chuỗi chữ viết hoa liền nhau (tiếng Việt trong chú thích, tiếng Anh trong từ khoá)
  function tenRieng(t, dauCau) {
    const out = [];
    String(t || "").split(/[.,;:()"“”–\-|/]+/).forEach((c) => {
      const w = c.trim().split(/\s+/);
      let cur = [];
      w.forEach((x, i) => {
        const hoa = /^\p{Lu}/u.test(x) || (cur.length && /^\d+$/.test(x));
        if (hoa && !(i === 0 && !(w[1] && /^\p{Lu}/u.test(w[1])) && !dauCau)) cur.push(x);
        else (cur.length && out.push(cur.join(" ")), (cur = []));
      });
      if (cur.length) out.push(cur.join(" "));
    });
    // Bỏ danh từ chung đứng đầu ("Sông Gianh" → "gianh") để khớp cả tên tiếng Anh
    return out.map((x) => { const w = chuan(x).split(" "); while (w.length && DANHTU.has(w[0])) w.shift(); return w.join(" "); }).filter((x) => x.length > 2 && !STOPW.has(x));
  }
  // Tên riêng trong từ khoá (nơi, người) phải có mặt trong mô tả ảnh: sông Trường Giang ở Quảng Nam khác Dương Tử (Yangtze)
  const riengTu = (q) => [...new Set(String(q || "").split(/[\s,.;:()"“”–\-|/]+/).filter((w) => /^\p{Lu}/u.test(w)).map(chuan).filter((w) => w.length > 1 && !STOPW.has(w) && !LOAI.some(([e]) => e === w || e + "s" === w)))];
  const dungNoi = (q, tu) => { const r = riengTu(q); return !r.length || r.some((w) => tu.has(w)); };
  /* Ảnh tìm tự động có hợp với trang không. Bài Lịch sử, Ngữ văn: ảnh phong cảnh ngày nay (sông, núi, đèo…)
     chỉ dùng khi tên trang nhắc đúng nơi ấy; tranh, tượng, di tích, bản đồ, hiện vật thì dùng được. */
  const CANH = /\b(song|nui|day nui|deo|doi|canh dong|bai bien|phong canh|vung|rung|thung lung|river|mountains?|pass|hills?|landscape|view|valley|fields?)\b/;
  const VAT_SU = /\b(tuong|dai tuong niem|tuong niem|tranh|di tich|hien vat|chan dung|bao tang|den tho|chua|mieu|thanh co|kinh thanh|trong dong|sung|ban do|luoc do|statue|monument|memorial|painting|portrait|museum|temple|citadel|drum|map|relic|engraving|woodblock|scroll|manuscript)\b/;
  // Ảnh chụp người lạ (học sinh, đám đông…) mà chú thích không nói tới người thì không dùng
  const NGUOI = /\b(students?|people|crowds?|pupils?|classrooms?|man|men|woman|women|girls?|boys?|child|children|kids?|family|families|tourists?|visitors?|teachers?|selfie)\b/;
  const NOI_NGUOI = /học sinh|sinh viên|người|nghệ nhân|nông dân|công nhân|trẻ em|gia đình|lớp học|bác sĩ|phụ nữ|đàn ông|em bé|cư dân|dân tộc|du khách|thầy|cô giáo|chân dung/i;
  const nguoiLa = (mt, b) => {
    const h = chuan(mt), ct = `${b.captionAi || ""} ${b.caption || ""}`.trim() || String(b.alt || ""), tu = new Set(words(mt));
    return NGUOI.test(h) && !NOI_NGUOI.test(ct) && !NGUOI.test(chuan(ct)) && !words(ct).some((w) => w.length > 3 && tu.has(w));
  };
  function hopTrang(b, trang = "", mon = "") {
    // Ảnh giáo viên tự chọn hoặc đã kiểm thì giữ nguyên
    if (!b || !b.src || (b.auto !== true && b.verified === true) || !/wikimedia\.org/.test(b.src)) return true;
    let tep = "";
    try { tep = decodeURIComponent(String(b.src).split("/").pop()); } catch (e) {}
    const mt = `${b.moTaAnh || ""} ${tep}`, tu = new Set(words(mt)), hay = chuan(mt + " " + (b.caption || ""));
    if (nguoiLa(mt, b)) return false;
    if (b.moTaAnh && !dungNoi(b.query, tu)) return false;
    if (/lịch sử|ngữ văn|lich-su|ngu-van/i.test(mon) && CANH.test(hay) && !VAT_SU.test(hay)) {
      const t = " " + chuan(trang) + " ";
      return tenRieng(`${b.captionAi || ""}|${b.caption || ""}`).some((x) => t.includes(" " + x + " ") || x.split(" ").slice(0, 2).every((w) => w.length > 1 && t.includes(" " + w + " ")));
    }
    return true;
  }
  const laVatSu = (b) => VAT_SU.test(chuan(`${b.moTaAnh || ""} ${b.caption || ""} ${b.alt || ""}`));
  // Xếp hạng kết quả tìm: khớp tên riêng, đúng loại vật, đủ nét. Không chắc thì loại:
  // thà để trống cho giáo viên chọn còn hơn chiếu ảnh sai nội dung.
  function rank(list, b) {
    const qw = new Set(words(b.query || b.alt || b.caption || ""));
    const want = new Set([...qw, ...words(`${b.alt || ""} ${b.caption || ""}`)]);
    const tag = `${b.query || ""} ${b.alt || ""} ${b.caption || ""}`;
    const isMap = b.kind === "map" || /\bmap\b|bản đồ|lược đồ/i.test(tag);
    const isDiagram = /diagram|illustration|scheme|structure|theorem|sơ đồ|hình vẽ|mô phỏng|cấu tạo/i.test(tag);
    const vector = isMap || isDiagram;
    const ten = tenRieng(`${b.caption || ""}|${b.alt || ""}`);
    const qn = chuan(b.query), vn = `${b.caption || ""} ${b.alt || ""}`;
    const tenQ = ten.length ? ten : tenRieng(b.query, true).map((x) => x.split(" ").filter((w) => !LOAI.some(([e]) => e === w || e + "s" === w) && !STOPW.has(w)).join(" ")).filter((x) => x.length > 2);
    const loai = loaiCua(qn, vn).filter(([e]) => e !== "city");
    const LE = /\b(ubnd|uy ban|tru so|office|van phong|station|ben xe|airport|stadium|hotel|khach san|restaurant|parking|fence|hang rao|park|cong vien|street|road|highway|duong pho|sign|signboard|bien hieu|traffic|selfie|building site|construction|apartment|chung cu|supermarket|sieu thi|bus)\b/;
    return list
      .filter((x) => /svg/.test(x.mime || "") ? vector : (x.ow || x.w) >= (isMap ? 600 : 900))
      .map((x) => {
        const goc = `${x.title} ${x.desc} ${x.article || ""}`, hay = " " + chuan(goc) + " ", tu = new Set(words(goc));
        const hit = [...want].filter((w) => tu.has(w)).length, qhit = [...qw].filter((w) => tu.has(w)).length;
        const tenOk = !tenQ.length || tenQ.some((t) => hay.includes(" " + t + " ")) || (tenQ.length && tenQ.every((t) => t.split(" ").length > 3) && tenQ.some((t) => t.split(" ").slice(0, 2).every((w) => tu.has(w)) && t.split(" ").filter((w) => tu.has(w)).length >= 3));
        const loaiOk = !loai.length || loaiCua(hay, goc).some(([e]) => loai.some(([z]) => z === e));
        const bad = isDiagram ? /\b(logo|icon|flag|coat of arms|emblem|seal|signature|stamp|banner|button|screenshot|qr)\b/i : BAD;
        let sc = hit * 1.5 + qhit + (tenOk && tenQ.length ? 3 : 0) + (loai.length && loaiOk ? 3 : 0) + ((x.ow || 0) >= 1600 ? 1 : 0.4) + (x.article ? 0.8 : 0);
        if (!isMap && bad.test(x.title)) sc -= 5;
        if (!isMap && LA_BANDO.test(x.title)) sc -= 5;
        if (LE.test(hay) && !LE.test(qn + " " + chuan(vn))) sc -= 5;
        const dat = tenOk && (isMap || (dungNoi(b.query, tu) && !nguoiLa(goc, b))) && (isMap ? LA_BANDO.test(goc) : !loai.length || loaiOk) && !(LE.test(hay) && !LE.test(qn + " " + chuan(vn))) && (qhit >= Math.min(2, qw.size) || (tenOk && tenQ.length && hit >= 2));
        return Object.assign({ score: sc, qhit, dat }, x);
      })
      .filter((x) => x.dat && x.score > 2)
      .sort((a, c) => c.score - a.score);
  }
  async function bestFor(b, used) {
    const qs = [b.query, b.alt, b.caption].map((x) => String(x || "").trim()).filter(Boolean);
    const vec = b.kind === "map" || /map|diagram|illustration|structure|theorem|bản đồ|lược đồ|sơ đồ|hình vẽ/i.test(qs.join(" "));
    let all = [];
    for (const q of qs.slice(0, 3)) {
      all = all.concat(await search(q, vec).catch(() => []));
      const seen = new Set();
      all = all.filter((x) => (seen.has(x.src) ? false : seen.add(x.src)));
      const r = rank(all, b).filter((x) => !used.has(x.src));
      if (r[0] && (r[0].score > 9 || q === qs[Math.min(2, qs.length - 1)])) return r[0];
    }
    return rank(all, b).filter((x) => !used.has(x.src))[0] || null;
  }
  // Chú thích lấy từ mô tả thật của ảnh khi mô tả bằng tiếng Việt; tên tệp vô nghĩa thì giữ chú thích của bài.
  const DAUV = /[ăâđêôơưàảãáạằẳẵắặầẩẫấậèẻẽéẹềểễếệìỉĩíịòỏõóọồổỗốộờởỡớợùủũúụừửữứựỳỷỹýỵ]/i;
  function chuThichThat(x) {
    const t = String(x.title || "").replace(/^(File|Tập tin):/i, "").replace(/\.[a-z0-9]{2,5}$/i, "").replace(/_/g, " ").replace(/[\s,(–-]*\d*\)?\s*$/, "").trim();
    const d = String(x.desc || "").split(/(?<=[.;])\s|\n/)[0].replace(/[.;]\s*$/, "").trim();
    for (const c of [d, t]) if (DAUV.test(c) && c.length >= 8 && c.length <= 90 && c.split(" ").length >= 2) return c.charAt(0).toUpperCase() + c.slice(1);
    return "";
  }
  // Với mọi khối ảnh: ảnh AI ghi sẵn → kiểm tra có thật, đủ nét; sai/thiếu → tìm ảnh thay theo từ khoá + mô tả.
  async function autoFill(pack, onProgress) {
    const all = slots(pack);
    const todo = all.filter((x) => (!x.block.src && (x.block.query || x.block.caption || x.block.alt)) || (x.block.src && !x.block.verified && !/^data:|^assets\//.test(x.block.src)));
    let verified = 0, found = 0, replaced = 0;
    for (let i = 0; i < todo.length; i++) {
      const b = todo[i].block;
      onProgress && onProgress(i + 1, todo.length, b.query || b.caption);
      try {
        if (b.src || b.commons) {
          const v = await verify(b);
          if (v) {
            Object.assign(b, { src: v.src, credit: v.credit || b.credit, page: v.page || b.page || "", verified: true, auto: false });
            verified++;
            continue;
          }
          b.srcAi = b.src || b.commons;
          b.src = "";
          replaced++;
        }
        const used = new Set(slots(pack).map((x) => x.block.src).filter(Boolean));
        const x = await bestFor(b, used);
        if (x) {
          Object.assign(b, { src: x.src, credit: x.credit, page: x.page, verified: false, auto: true, moTaAnh: x.desc || x.title });
          const c = chuThichThat(x);
          if (c && b.caption && chuan(c) !== chuan(b.caption)) (b.captionAi = b.caption), (b.caption = c);
          found++;
        }
      } catch (e) {
        /* bỏ qua ảnh lỗi */
      }
    }
    return { verified, found, replaced, total: todo.length, filled: verified + found, missing: slots(pack).filter((x) => !x.block.src).length };
  }

  L360.Images = { doiCo, search, pick, shrink, slots, autoFill, verify, probe, rank, hopTrang, laVatSu, tacGia };
})();
