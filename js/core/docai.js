/* Đọc câu trả lời của trợ lý AI: tự sửa các lỗi JSON hay gặp (thiếu/thừa dấu phẩy, dấu ngoặc kép trong câu, xuống dòng trong chuỗi,
   dấu \ của công thức viết một lần, ngoặc kép cong), nối câu trả lời bị cắt làm nhiều phần, báo khi còn thiếu. */
(function () {
  const L360 = window.L360;
  // Lệnh công thức bắt đầu bằng chữ trùng kí tự thoát của JSON (\b \f \n \r \t \u): trong $…$ phải hiểu là lệnh, không phải kí tự điều khiển.
  const CMD = /^(?:bar|begin|beta|big|bigg|bigcup|bigcap|bullet|bmod|boxed|frac|forall|flat|fbox|neq|ne|neg|nu|nabla|ni|not|notin|nolimits|right|rightarrow|rightleftharpoons|rho|rm|rangle|rbrace|rvert|rceil|rfloor|times|text|textbf|textit|tfrac|tan|to|theta|tau|triangle|tilde|tg|top|underline|underbrace|uparrow|upsilon|unit)(?![a-zA-Z])/;

  function tolerant(src) {
    let i = 0;
    const n = src.length;
    const fixes = {};
    const fix = (k) => (fixes[k] = (fixes[k] || 0) + 1);
    let cut = false;
    const ws = () => {
      for (;;) {
        while (i < n && /[\s\uFEFF\u00A0]/.test(src[i])) i++;
        if (src[i] === "/" && src[i + 1] === "/") {
          while (i < n && src[i] !== "\n") i++;
        } else if (src[i] === "/" && src[i + 1] === "*") {
          i = Math.max(i + 2, src.indexOf("*/", i) + 2);
        } else return;
      }
    };
    const isQ = (c) => c === '"' || c === "“" || c === "”" || c === "„";
    // Dấu " tại vị trí p có phải là dấu kết thúc chuỗi không (nhìn kí tự phía sau).
    const closes = (p, isKey, inObj) => {
      let j = p + 1;
      while (j < n && /\s/.test(src[j])) j++;
      if (j >= n) return true;
      const c = src[j];
      if (isKey) return c === ":";
      if (c === "}" || c === "]") return true;
      if (c === ",") {
        j++;
        while (j < n && /\s/.test(src[j])) j++;
        if (j >= n) return true;
        const d = src[j];
        if (inObj) return d === "}" || (isQ(d) && /^.[A-Za-z_][\w.-]{0,40}["”]\s*:/.test(src.slice(j, j + 60)));
        return isQ(d) || /[{[\]}\d-]/.test(d) || /^(true|false|null)\b/.test(src.slice(j, j + 6));
      }
      // Thiếu dấu phẩy: "…" xuống dòng "khoá":
      if (isQ(c) && /\n/.test(src.slice(p + 1, j))) return inObj ? /^.[A-Za-z_][\w.-]{0,40}["”]\s*:/.test(src.slice(j, j + 60)) : true;
      return false;
    };
    const string = (isKey, inObj) => {
      i++;
      let s = "";
      let math = false; // đang trong $…$
      while (i < n) {
        const c = src[i];
        if (c === "\\") {
          const e = src[i + 1];
          if (e === undefined) {
            i = n;
            break;
          }
          const rest = src.slice(i + 1, i + 24);
          const inMath = math || /\\?ce\{[^"]*$/.test(s.slice(-80));
          if (e === "\\") {
            s += "\\";
            i += 2;
            // "\\\\" (xuống dòng trong hệ phương trình) giữ nguyên hai dấu.
          } else if (e === '"' || e === "/") {
            s += e;
            i += 2;
          } else if (inMath && (CMD.test(rest) || !/[bfnrtu]/.test(e))) {
            s += "\\" + e;
            i += 2;
            fix("congthuc");
          } else if (e === "u" && /^u[0-9a-fA-F]{4}/.test(rest)) {
            s += String.fromCharCode(parseInt(rest.slice(1, 5), 16));
            i += 6;
          } else if ("bfnrt".includes(e)) {
            if (CMD.test(rest) && !math && /^(?:frac|begin|times|text|neq|right|theta|triangle|rho|beta|tan)/.test(rest)) {
              s += "\\" + e;
              fix("congthuc");
            } else s += { b: "", f: "", n: "\n", r: "", t: " " }[e];
            i += 2;
          } else {
            s += "\\" + e;
            i += 2;
            fix("congthuc");
          }
          continue;
        }
        if (isQ(c)) {
          if (closes(i, isKey, inObj) && c !== "“" && c !== "„") {
            i++;
            return s;
          }
          s += c === '"' ? (/(^|[\s([{“"'])$/.test(s) ? "“" : "”") : c;
          if (c === '"') fix("ngoackep");
          i++;
          continue;
        }
        if (c === "$" && src[i - 1] !== "\\") math = !math;
        if (c === "\n" || c === "\r") {
          if (c === "\n") s += "\n";
          fix("xuongdong");
          i++;
          continue;
        }
        s += c;
        i++;
      }
      cut = true;
      return s;
    };
    const value = (inObj) => {
      ws();
      if (i >= n) {
        cut = true;
        return undefined;
      }
      const c = src[i];
      if (c === "{") {
        i++;
        const o = {};
        for (;;) {
          ws();
          if (i >= n) {
            cut = true;
            return o;
          }
          if (src[i] === "}") {
            i++;
            return o;
          }
          if (src[i] === ",") {
            i++;
            continue;
          }
          let k;
          if (isQ(src[i])) k = string(true, true);
          else {
            const m = src.slice(i).match(/^[A-Za-z_][\w-]*/);
            if (!m) {
              if (src[i] === "]") return fix("ngoac"), o; // thiếu }
              throw new Error(`Không đọc được ở kí tự ${i}: “${src.slice(Math.max(0, i - 30), i + 30).replace(/\s+/g, " ")}”`);
            }
            k = m[0];
            i += k.length;
          }
          ws();
          if (src[i] === ":") i++;
          else if (i >= n) {
            cut = true;
            return o;
          }
          const v = value(true);
          if (v !== undefined) o[k] = v;
          if (cut) return o;
          ws();
          if (i < n && src[i] !== "," && src[i] !== "}") fix("phay");
        }
      }
      if (c === "[") {
        i++;
        const a = [];
        for (;;) {
          ws();
          if (i >= n) {
            cut = true;
            return a;
          }
          if (src[i] === "]") {
            i++;
            return a;
          }
          if (src[i] === ",") {
            i++;
            continue;
          }
          if (src[i] === "}") return fix("ngoac"), a; // thiếu ]
          const v = value(false);
          if (v !== undefined) a.push(v);
          if (cut) return a;
        }
      }
      if (isQ(c)) return string(false, inObj);
      const m = src.slice(i, i + 60).match(/^(true|false|null|-?\d+(?:\.\d+)?(?:[eE][+-]?\d+)?)/);
      if (m) {
        i += m[0].length;
        return m[0] === "true" ? true : m[0] === "false" ? false : m[0] === "null" ? null : Number(m[0]);
      }
      const w = src.slice(i).match(/^[^,}\]\n]+/);
      if (w) {
        i += w[0].length;
        fix("thieungoac");
        return w[0].trim();
      }
      throw new Error(`Không đọc được ở kí tự ${i}.`);
    };
    const v = value(false);
    return { value: v, end: i, cut, fixes };
  }

  // Nối phần viết tiếp: bỏ đoạn AI lặp lại ở chỗ nối.
  function join(a, b) {
    a = a.replace(/\s+$/, "");
    b = b.replace(/^\s+/, "");
    for (let k = Math.min(400, a.length, b.length); k >= 12; k--) if (a.slice(-k) === b.slice(0, k)) return a + b.slice(k);
    return a + b;
  }
  function parts(text) {
    const t = String(text || "").replace(/\r\n/g, "\n");
    const out = [];
    const re = /```[ \t]*(?:json|JSON|javascript|js)?[ \t]*\n?([\s\S]*?)(?:```|$)/g;
    let m;
    while ((m = re.exec(t))) {
      if (m[1].trim()) out.push(m[1].trim());
      if (m.index + m[0].length >= t.length) break;
    }
    if (out.length) return out;
    const a = t.indexOf("{");
    return a >= 0 ? [t.slice(a)] : [];
  }
  const ERR = "Không thấy khối JSON trong nội dung đã dán.";
  // → { value, cut, fixes, all } ; value: đối tượng chính (giáo án hoặc gói tiết học).
  function read(text) {
    if (!String(text || "").trim()) throw new Error("Chưa dán kết quả của trợ lý AI.");
    const ps = parts(text);
    if (!ps.length) throw new Error(ERR);
    const all = [];
    for (let k = 0; k < ps.length; k++) {
      let s = ps[k];
      const a = s.indexOf("{");
      if (a < 0 && !all.length) continue;
      if (a < 0) continue;
      if (a > 0) s = s.slice(a);
      let r;
      try {
        const v = JSON.parse(s.slice(0, s.lastIndexOf("}") + 1));
        // JSON đọc được vẫn có thể hỏng công thức (\frac → kí tự điều khiển): chỉ dùng khi sạch.
        r = /[\u0000-\u0009\u000b-\u001f]/.test(JSON.stringify(v).replace(/\\n/g, "")) || /\\[bfrt]/.test(JSON.stringify(v)) ? tolerant(s) : { value: v, cut: false, fixes: {} };
      } catch (e) {
        r = tolerant(s);
      }
      while (r.cut && k + 1 < ps.length) {
        k++;
        s = join(s, ps[k]);
        r = tolerant(s);
      }
      if (r.cut) r.tail = s.slice(-160);
      if (r.value && typeof r.value === "object") all.push(r);
    }
    if (!all.length) throw new Error(ERR);
    const rank = (r) => (/khbd/.test(r.value.schema || "") || r.value.tiet ? (Array.isArray(r.value.tiet) ? 3 : 1) : Array.isArray(r.value.steps) ? 2 : 0);
    all.sort((a, b) => rank(b) - rank(a));
    return Object.assign({ all }, all[0]);
  }
  const TEN = { congthuc: "dấu \\ trong công thức", ngoackep: "dấu ngoặc kép trong câu", xuongdong: "xuống dòng trong câu", phay: "dấu phẩy thiếu", ngoac: "dấu đóng ngoặc thiếu", thieungoac: "chữ thiếu ngoặc kép" };
  L360.DocAI = {
    read,
    tolerant,
    loai: (v) => (v && (/khbd/.test(v.schema || "") || (Array.isArray(v.tiet) && v.tiet.length)) ? "khbd" : v && Array.isArray(v.steps) ? "pack" : ""),
    daSua: (f) => Object.keys(f || {}).map((k) => TEN[k]).filter(Boolean).join(", "),
    // Lời nhắc viết tiếp khi câu trả lời bị cắt giữa chừng.
    vietTiep: (tail) => `Câu trả lời trên bị dừng giữa chừng. Viết TIẾP đúng từ chỗ dừng cho tới hết khối JSON, KHÔNG viết lại phần đã có, không giải thích; chỉ in phần còn lại trong một khối \`\`\`json … \`\`\`. Đoạn cuối cùng đã nhận được là:\n${String(tail || "").slice(-160)}`
  };
})();
