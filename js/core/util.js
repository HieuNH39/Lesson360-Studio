/* Tiện ích dùng chung – không phụ thuộc thư viện ngoài. */
(function () {
  const L360 = (window.L360 = window.L360 || {});
  const u = {};

  u.esc = (s) =>
    String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  // Văn bản nhiều dòng: thoát kí tự rồi đổi xuống dòng thành <br>; hỗ trợ **đậm**.
  u.rich = (s) => u.esc(s).replace(/\*\*(.+?)\*\*/g, "<b>$1</b>").replace(/\n/g, "<br>");
  u.$ = (sel, root) => (root || document).querySelector(sel);
  u.$$ = (sel, root) => Array.from((root || document).querySelectorAll(sel));
  u.html = (str) => {
    const t = document.createElement("template");
    t.innerHTML = str.trim();
    return t.content.firstElementChild;
  };
  u.qs = (k) => new URLSearchParams(location.search).get(k);
  u.uid = (n = 12) => {
    const a = "abcdefghijkmnpqrstuvwxyz23456789";
    let s = "";
    const r = crypto.getRandomValues(new Uint8Array(n));
    for (let i = 0; i < n; i++) s += a[r[i] % a.length];
    return s;
  };
  u.roomCode = () => {
    const a = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    let s = "";
    const r = crypto.getRandomValues(new Uint8Array(5));
    for (let i = 0; i < 5; i++) s += a[r[i] % a.length];
    return s;
  };
  u.clone = (o) => (o == null ? o : JSON.parse(JSON.stringify(o)));
  u.hash = (str) => {
    let h = 2166136261 >>> 0;
    for (let i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619) >>> 0;
    }
    return h >>> 0;
  };
  // Xáo trộn có hạt giống: cùng hạt giống -> cùng thứ tự (mọi máy thấy giống nhau, đáp án không lộ theo vị trí gốc).
  u.shuffle = (arr, seed) => {
    const a = arr.slice();
    let s = u.hash(String(seed)) || 1;
    const rnd = () => ((s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296);
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(rnd() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  };
  u.words = (s) => String(s || "").trim().split(/\s+/).filter(Boolean).length;
  u.pct = (a, b) => (b ? Math.round((a / b) * 100) : 0);
  u.letter = (i) => "ABCDEFGHIJKLMNOP"[i] || String(i + 1);
  u.pad = (n, w = 2) => String(n).padStart(w, "0");
  u.fmtSec = (sec) => {
    sec = Math.max(0, Math.round(sec));
    return `${Math.floor(sec / 60)}:${u.pad(sec % 60)}`;
  };
  u.fmtDate = (ms) => {
    if (!ms) return "";
    const d = new Date(ms);
    return `${u.pad(d.getDate())}/${u.pad(d.getMonth() + 1)}/${d.getFullYear()}`;
  };
  u.fmtDateTime = (ms) => {
    if (!ms) return "";
    const d = new Date(ms);
    return `${u.pad(d.getHours())}:${u.pad(d.getMinutes())} ${u.fmtDate(ms)}`;
  };
  u.isoDay = (ms) => {
    const d = new Date(ms);
    return `${d.getFullYear()}-${u.pad(d.getMonth() + 1)}-${u.pad(d.getDate())}`;
  };
  u.slug = (s) =>
    String(s || "")
      .normalize("NFD")
      .replace(/[̀-ͯ]/g, "")
      .replace(/đ/g, "d")
      .replace(/Đ/g, "D")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 48);
  // Chuẩn hoá để tìm kiếm (bỏ dấu, chữ thường, không cắt độ dài).
  u.fold = (s) =>
    String(s || "")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/đ/g, "d")
      .replace(/Đ/g, "D")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, " ")
      .trim();
  u.get = (obj, path) => {
    if (!path) return obj;
    const parts = String(path).split("/").filter(Boolean);
    let cur = obj;
    for (const p of parts) {
      if (cur == null || typeof cur !== "object") return undefined;
      cur = cur[p];
    }
    return cur;
  };
  u.vals = (o) => (o && typeof o === "object" ? Object.values(o) : []);
  u.entries = (o) => (o && typeof o === "object" ? Object.entries(o) : []);
  u.debounce = (fn, ms) => {
    let t;
    return (...a) => {
      clearTimeout(t);
      t = setTimeout(() => fn(...a), ms);
    };
  };
  /* Cập nhật cây "to" cho giống "from" mà giữ lại các nút không đổi: ảnh không tải lại, thanh biểu đồ chuyển động liền mạch,
     màn chiếu không chớp khi có học sinh nộp bài. */
  u.morph = (to, from) => {
    const attrs = (a, b) => {
      for (const x of [...a.attributes]) if (!b.hasAttribute(x.name)) a.removeAttribute(x.name);
      for (const x of b.attributes) if (a.getAttribute(x.name) !== x.value) a.setAttribute(x.name, x.value);
    };
    const same = (a, b) => a.nodeType === b.nodeType && a.nodeName === b.nodeName && (a.nodeType !== 1 || (a.id === b.id && a.getAttribute("data-k") === b.getAttribute("data-k") && (a.nodeName !== "IMG" || a.getAttribute("src") === b.getAttribute("src"))));
    const kids = (a, b) => {
      let x = a.firstChild;
      for (const y of [...b.childNodes]) {
        if (!x) {
          a.appendChild(y);
          continue;
        }
        if (!same(x, y)) {
          const nx = x.nextSibling;
          a.replaceChild(y, x);
          x = nx;
          continue;
        }
        if (x.nodeType === 1) {
          if (!x.isEqualNode(y)) (attrs(x, y), kids(x, y));
        } else if (x.nodeValue !== y.nodeValue) x.nodeValue = y.nodeValue;
        x = x.nextSibling;
      }
      while (x) {
        const nx = x.nextSibling;
        x.remove();
        x = nx;
      }
    };
    kids(to, from);
  };
  u.throttleRaf = (fn) => {
    let queued = false;
    return () => {
      if (queued) return;
      queued = true;
      requestAnimationFrame(() => {
        queued = false;
        fn();
      });
    };
  };
  u.csv = (rows) =>
    "﻿" +
    rows
      .map((r) =>
        r
          .map((c) => {
            let s = c == null ? "" : String(c);
            // Ô bắt đầu bằng = + - @ (không phải số) dễ bị Excel hiểu thành công thức: thêm dấu nháy đơn
            if (/^[=+\-@\t\r]/.test(s) && !/^[-+][\d\s.,()%-]*$/.test(s)) s = "'" + s;
            return /[",\n;]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
          })
          .join(",")
      )
      .join("\r\n");
  u.download = (name, text, mime = "text/plain;charset=utf-8") => {
    const blob = new Blob([text], { type: mime });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = name;
    document.body.appendChild(a);
    a.click();
    setTimeout(() => {
      URL.revokeObjectURL(a.href);
      a.remove();
    }, 500);
  };
  u.downloadBlob = (name, blob) => {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = name;
    document.body.appendChild(a);
    a.click();
    setTimeout(() => {
      URL.revokeObjectURL(a.href);
      a.remove();
    }, 1500);
  };
  // Lỗi mở tệp của thư viện (JSZip, XLSX) ghi bằng tiếng Anh: đổi thành lời thầy cô làm theo được.
  const LOI_TEP = [
    [/^D0CF11E0/, "Tệp Word hoặc Excel đời cũ (.doc, .xls) hoặc đang đặt mật khẩu. Thầy cô mở tệp, bỏ mật khẩu nếu có, chọn Lưu thành (Save As) .docx hoặc .xlsx rồi tải lại."],
    [/^25504446/, "Đây là tệp PDF. Thầy cô chọn tệp Word (.docx) hoặc Excel (.xlsx)."],
    [/^/, "Tệp bị hỏng hoặc sai loại. Thầy cô mở bằng Word hoặc Excel, chọn Lưu thành (Save As) .docx hoặc .xlsx rồi tải lại."]
  ];
  async function vaoTep(d) {
    try {
      const b = new Uint8Array(d instanceof Blob ? await d.slice(0, 4).arrayBuffer() : d.buffer ? d.buffer.slice(d.byteOffset, d.byteOffset + 4) : d.slice(0, 4));
      return [...b].map((x) => u.pad(x.toString(16))).join("").toUpperCase();
    } catch (e) {
      return "";
    }
  }
  function moTep(src) {
    const Z = /jszip/.test(src) && window.JSZip;
    if (Z && !Z._vi) {
      const mo = Z.loadAsync;
      Z._vi = 1;
      Z.loadAsync = async function (d, o) {
        try {
          return await mo.call(this, d, o);
        } catch (e) {
          const h = await vaoTep(d);
          throw Object.assign(new Error(LOI_TEP.find((x) => x[0].test(h))[1]), { goc: e });
        }
      };
    }
    const E = /xlsx/.test(src) && window.XLSX;
    if (E && !E._vi) {
      const doc = E.read;
      E._vi = 1;
      E.read = function (d, o) {
        try {
          return doc.call(this, d, o);
        } catch (e) {
          throw Object.assign(new Error(/password|encrypt/i.test(e.message) ? "Tệp Excel đang đặt mật khẩu. Thầy cô bỏ mật khẩu rồi tải lại." : LOI_TEP[2][1]), { goc: e });
        }
      };
    }
  }
  // Lỗi của trình duyệt, máy chủ thường gặp → tiếng Việt.
  const LOI_VI = [
    [/quota|exceeded the quota/i, "Bộ nhớ của trình duyệt trên máy này đã đầy."],
    [/failed to fetch|networkerror|load failed|network request failed|client is offline/i, "Không kết nối được. Kiểm tra mạng rồi thử lại."],
    [/permission[_ ]denied/i, "Tài khoản chưa có quyền làm việc này."],
    [/end of central directory|corrupted zip|unsupported (zip )?file|is this a zip file/i, LOI_TEP[2][1]]
  ];
  u.vi = (t) => {
    const s = String(t == null ? "" : t);
    const x = LOI_VI.find((y) => y[0].test(s));
    if (!x) return s;
    const i = s.indexOf(": ");
    // Giữ phần dẫn tiếng Việt ở trước dấu hai chấm: “Không lưu được: …”
    return (i > 0 && i < 60 && !x[0].test(s.slice(0, i)) && /[à-ỹđ]/i.test(s.slice(0, i)) ? s.slice(0, i + 2) : "") + x[1];
  };
  /* Làm sạch tệp .docx vừa dựng: bỏ mục thư mục trong zip, nối bảng phông (fontTable) vào quan hệ tài liệu
     để Word, Google Docs và Edoc mở không báo lỗi. */
  u.sachDocx = async (blob) => {
    try {
      await u.loadScript("js/vendor/jszip.min.js");
      const zip = await window.JSZip.loadAsync(blob);
      const rp = "word/_rels/document.xml.rels", KT = { createFolders: false };
      if (zip.file("word/fontTable.xml") && zip.file(rp)) {
        const rels = await zip.file(rp).async("string");
        if (!/fontTable\.xml/.test(rels))
          zip.file(rp, rels.replace("</Relationships>", '<Relationship Id="rIdL360Font" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/fontTable" Target="fontTable.xml"/></Relationships>'), KT);
      }
      // Viền đoạn văn: lược đồ Word đòi đúng thứ tự trên, trái, dưới, phải
      const TT = ["top", "left", "bottom", "right", "between", "bar"];
      for (const n of Object.keys(zip.files).filter((x) => /^word\/(document|header\d*|footer\d*)\.xml$/.test(x))) {
        const x = await zip.file(n).async("string");
        const y = x.replace(/<w:pBdr>([\s\S]*?)<\/w:pBdr>/g, (m, v) => `<w:pBdr>${TT.map((t) => (v.match(new RegExp(`<w:${t}\\b[^>]*/>`)) || [""])[0]).join("")}</w:pBdr>`);
        if (y !== x) zip.file(n, y, KT);
      }
      Object.keys(zip.files).forEach((n) => zip.files[n].dir && delete zip.files[n]);
      return await zip.generateAsync({ type: "blob", mimeType: "application/vnd.openxmlformats-officedocument.wordprocessingml.document", compression: "DEFLATE" });
    } catch (e) {
      return blob;
    }
  };
  // Kí tự điều khiển không được phép có trong tệp Office. Xuống dòng mềm (\x0b) của Word thành xuống dòng thường.
  u.sachChu = (t) => String(t == null ? "" : t).replace(/\u000b|\u000c/g, "\n").replace(/[\u0000-\u0008\u000e-\u001f\ufffe\uffff]/g, "");
  // Tải thư viện lớn (docx, pptxgenjs) khi cần.
  const loaded = {};
  u.loadScript = (src) =>
    loaded[src] ||
    (loaded[src] = new Promise((res, rej) => {
      const s = document.createElement("script");
      s.src = src;
      s.onload = () => (moTep(src), res());
      s.onerror = () => {
        delete loaded[src];
        rej(new Error("Không tải được " + src));
      };
      document.head.appendChild(s);
    }));
  u.copy = async (text) => {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch (e) {
      const ta = document.createElement("textarea");
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      let ok = false;
      try {
        ok = document.execCommand("copy");
      } catch (_) {}
      ta.remove();
      return ok;
    }
  };
  u.toast = (msg, type = "", ms = 2600) => {
    let box = document.getElementById("toast");
    if (!box) {
      box = document.createElement("div");
      box.id = "toast";
      document.body.appendChild(box);
    }
    const el = document.createElement("div");
    el.className = "toast " + type;
    el.textContent = type === "bad" ? u.vi(msg) : msg;
    box.appendChild(el);
    setTimeout(() => el.remove(), ms);
  };
  u.modal = (innerHtml, { onClose, wide } = {}) => {
    const bg = u.html(`<div class="modal-bg"><div class="modal ${wide ? "wide" : ""}">${innerHtml}</div></div>`);
    const onKey = (e) => {
      // Cửa sổ trên cùng mới đóng; không so với phần tử cuối trang vì thông báo nổi (#toast) có thể nằm sau
      if (e.key === "Escape" && [...document.body.children].filter((x) => x.classList.contains("modal-bg")).pop() === bg) close();
    };
    const close = () => {
      if (!bg.isConnected) return;
      bg.remove();
      document.removeEventListener("keydown", onKey);
      onClose && onClose();
    };
    document.addEventListener("keydown", onKey);
    bg.addEventListener("click", (e) => {
      if (e.target === bg) close();
    });
    if (!bg.querySelector("[data-close]")) {
      const x = u.html(`<button class="modal-x" data-close title="Đóng (Esc)" aria-label="Đóng">×</button>`);
      bg.firstElementChild.prepend(x);
    }
    u.$$("[data-close]", bg).forEach((b) => b.addEventListener("click", close));
    document.body.appendChild(bg);
    return { el: bg.firstElementChild, close };
  };
  u.confirm = (msg, okLabel = "Đồng ý") =>
    new Promise((resolve) => {
      const m = u.modal(
        `<p style="font-size:1.05rem">${u.rich(msg)}</p><div class="row" style="justify-content:flex-end;margin-top:16px"><button class="btn" data-close>Huỷ</button><button class="btn primary" data-ok>${u.esc(okLabel)}</button></div>`,
        { onClose: () => resolve(false) }
      );
      m.el.querySelector("[data-ok]").onclick = () => {
        m.el.parentElement.remove();
        resolve(true);
      };
    });
  u.qr = (text, cell = 6) => {
    if (!window.qrcode) return "";
    const q = window.qrcode(0, "M");
    q.addData(text);
    q.make();
    return q.createSvgTag({ cellSize: cell, margin: 2, scalable: true });
  };
  u.groupColor = (i) => `var(--g${(i % 6) + 1})`;
  u.median = (arr) => {
    const a = arr.filter((x) => typeof x === "number").sort((x, y) => x - y);
    if (!a.length) return null;
    const m = Math.floor(a.length / 2);
    return a.length % 2 ? a[m] : (a[m - 1] + a[m]) / 2;
  };
  u.avg = (arr) => {
    const a = arr.filter((x) => typeof x === "number" && !isNaN(x));
    return a.length ? a.reduce((s, x) => s + x, 0) / a.length : null;
  };
  u.round1 = (x) => (x == null ? null : Math.round(x * 10) / 10);

  // Đếm từ phổ biến cho "đám mây từ" (bỏ hư từ tiếng Việt thường gặp).
  const STOP = new Set(
    "và là của có những các một cho được trong với đã không người này đó thì mà để từ ra vào khi như về nên cũng rất lại hơn đến theo nhiều nhưng sẽ bị do vì nơi còn hay hoặc tôi em mình chúng ta họ nó ở trên dưới".split(" ")
  );
  u.topWords = (texts, n = 24) => {
    const cnt = {};
    texts.forEach((t) => {
      const seen = new Set();
      String(t || "")
        .toLowerCase()
        .replace(/[.,;:!?()"“”'‘’…\-–—/\\[\]{}]/g, " ")
        .split(/\s+/)
        .filter((w) => w.length > 1 && !STOP.has(w) && !/^\d+$/.test(w))
        .forEach((w) => {
          if (!seen.has(w)) {
            cnt[w] = (cnt[w] || 0) + 1;
            seen.add(w);
          }
        });
    });
    return Object.entries(cnt)
      .sort((a, b) => b[1] - a[1])
      .slice(0, n);
  };

  L360.u = u;
  L360.cfg = window.L360_CONFIG || {};
  // Bộ nhớ đệm tệp tĩnh có mã phiên bản (sw.js): đăng ký sau khi trang tải xong để không tranh băng thông lúc mở trang; ?nosw=1 để gỡ.
  try {
    if ("serviceWorker" in navigator && (location.protocol === "https:" || /^(localhost|127\.0\.0\.1)$/.test(location.hostname))) {
      if (/[?&]nosw=1/.test(location.search)) navigator.serviceWorker.getRegistrations().then((rs) => rs.forEach((r) => r.unregister())).catch(() => {});
      else addEventListener("load", () => setTimeout(() => navigator.serviceWorker.register("sw.js").catch(() => {}), 1500));
    }
  } catch (e) {}
})();
