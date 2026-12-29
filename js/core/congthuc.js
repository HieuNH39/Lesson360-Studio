/* Công thức Toán – Lí – Hoá: gõ $…$ (LaTeX rút gọn) ở bất kì chỗ nào trong bài học, giáo án, câu hỏi.
   Một nguồn duy nhất → hiển thị trên web (MathML), giáo án Word và PowerPoint (công thức gốc của Office, sửa được),
   và dạng chữ thường (đo cỡ chữ, ghi chú, dự phòng).  Hoá học: $\ce{2H2 + O2 ->[t^o] 2H2O}$. */
(function () {
  const L360 = window.L360;
  const u = L360.u;
  const esc = u.esc;

  const GREEK = "alpha α beta β gamma γ delta δ epsilon ε varepsilon ε zeta ζ eta η theta θ vartheta ϑ iota ι kappa κ lambda λ mu μ nu ν xi ξ pi π rho ρ sigma σ tau τ upsilon υ phi φ varphi φ chi χ psi ψ omega ω Gamma Γ Delta Δ Theta Θ Lambda Λ Xi Ξ Pi Π Sigma Σ Phi Φ Psi Ψ Omega Ω ell ℓ hbar ℏ infty ∞ partial ∂ nabla ∇ emptyset ∅ varnothing ∅ circ ∘ degree ° angle ∠ triangle △ prime ′ aleph ℵ";
  const OPS =
    "times × cdot · div : pm ± mp ∓ leq ≤ le ≤ geq ≥ ge ≥ neq ≠ ne ≠ approx ≈ equiv ≡ sim ∼ simeq ≃ cong ≅ propto ∝ in ∈ notin ∉ ni ∋ subset ⊂ supset ⊃ subseteq ⊆ supseteq ⊇ cup ∪ cap ∩ setminus ∖ forall ∀ exists ∃ perp ⊥ parallel ∥ mid | to → rightarrow → longrightarrow → leftarrow ← Rightarrow ⇒ implies ⇒ Leftarrow ⇐ Leftrightarrow ⇔ iff ⇔ leftrightarrow ↔ rightleftharpoons ⇌ uparrow ↑ downarrow ↓ ldots … dots … cdots ⋯ vdots ⋮ ddots ⋱ colon : lt < gt > ast ∗ star ⋆ bullet • oplus ⊕ otimes ⊗ land ∧ lor ∨ neg ¬ mapsto ↦ ll ≪ gg ≫";
  const pairsOf = (s) => {
    const a = s.split(/\s+/);
    const o = {};
    for (let i = 0; i + 1 < a.length; i += 2) o[a[i]] = a[i + 1];
    return o;
  };
  const SYM = pairsOf(GREEK);
  const OP = pairsOf(OPS);
  const NARY = { sum: "∑", prod: "∏", int: "∫", iint: "∬", iiint: "∭", oint: "∮", bigcup: "⋃", bigcap: "⋂" };
  const FUNC = "sin cos tan cot sec csc arcsin arccos arctan sinh cosh tanh log ln lg exp lim max min sup inf det gcd deg dim ker arg mod UCLN BCNN tg cotg".split(" ");
  const ACC = { vec: "→", overrightarrow: "→", overline: "‾", bar: "‾", hat: "^", widehat: "^", tilde: "~", widetilde: "~", dot: "˙", ddot: "¨", overarc: "⌢", wideparen: "⌢" };
  const SPACE = { ",": "\u2009", ";": "\u2005", ":": "\u2005", " ": " ", quad: "\u2003", qquad: "\u2003\u2003", "!": "" };

  /* ---------- Tách từ ---------- */
  function lex(s) {
    const out = [];
    let i = 0;
    while (i < s.length) {
      const c = s[i];
      if (c === "\\") {
        const m = s.slice(i + 1).match(/^([A-Za-z]+)\s*/);
        if (m) {
          out.push({ t: "cmd", v: m[1] });
          i += 1 + m[0].length;
        } else {
          out.push(s[i + 1] === "\\" ? { t: "br" } : { t: "cmd", v: s[i + 1] || "" });
          i += 2;
        }
      } else if (/[{}^_&]/.test(c)) out.push({ t: c }), i++;
      else if (/\s/.test(c)) i++;
      else if (/[0-9]/.test(c)) {
        const m = s.slice(i).match(/^[0-9]+(?:[.,][0-9]+)*/);
        out.push({ t: "n", v: m[0] });
        i += m[0].length;
      } else {
        out.push({ t: "c", v: c });
        i++;
      }
    }
    return out;
  }
  // Nhóm {…} ngay sau vị trí i trong chuỗi gốc (dùng cho \text, \ce).
  function rawGroup(s, i) {
    while (s[i] === " ") i++;
    if (s[i] !== "{") return [s[i] || "", i + 1];
    let d = 0;
    for (let j = i; j < s.length; j++) {
      if (s[j] === "{") d++;
      else if (s[j] === "}" && --d === 0) return [s.slice(i + 1, j), j + 1];
    }
    return [s.slice(i + 1), s.length];
  }

  /* ---------- Hoá học: \ce{…} → LaTeX thường ---------- */
  function ce(s) {
    s = s.trim();
    const ARR = { "->": "\\to ", "<-": "\\leftarrow ", "<=>": "\\rightleftharpoons ", "<->": "\\leftrightarrow " };
    let out = "";
    let i = 0;
    let start = true; // đầu một chất: số là hệ số
    while (i < s.length) {
      const rest = s.slice(i);
      let m;
      if ((m = rest.match(/^(<=>|<->|->|<-)(\[([^\]]*)\])?(\[([^\]]*)\])?/))) {
        const over = m[3] ? ceNote(m[3]) : "";
        const under = m[5] ? ceNote(m[5]) : "";
        out += over || under ? ` \\xarrow{${ARR[m[1]].trim()}}{${over}}{${under}} ` : " " + ARR[m[1]];
        i += m[0].length;
        start = true;
      } else if ((m = rest.match(/^\s+\+\s*/)) || (start && (m = rest.match(/^\+\s*/)))) {
        out += " + ";
        i += m[0].length;
        start = true;
      } else if ((m = rest.match(/^\s+/))) {
        out += "\\,";
        i += m[0].length;
        start = true;
      } else if ((m = rest.match(/^\^\{([^}]*)\}/)) || (m = rest.match(/^\^([0-9]*[+-])/))) {
        out += `^{\\text{${m[1].replace(/-/g, "−")}}}`;
        i += m[0].length;
      } else if ((m = rest.match(/^_\{([^}]*)\}/)) || (m = rest.match(/^_([0-9a-z]+)/))) {
        out += `_{\\text{${m[1]}}}`;
        i += m[0].length;
      } else if ((m = rest.match(start ? /^[0-9]+(?:[.,/][0-9]+)?/ : /^[0-9]+/))) {
        out += start ? m[0] : `_{${m[0]}}`;
        i += m[0].length;
      } else if ((m = rest.match(/^\((s|l|g|aq|r|k|dd|ddpu|rắn|lỏng|khí)\)/i))) {
        out += `\\text{(${m[1]})}`;
        i += m[0].length;
      } else if ((m = rest.match(/^[A-Z][a-z]?/))) {
        out += `\\text{${m[0]}}`;
        i += m[0].length;
        start = false;
      } else if ((m = rest.match(/^(↑|↓|\^(?=\s|$)|v(?=\s|$))/))) {
        out += m[0] === "↑" || m[0] === "^" ? "\\uparrow " : "\\downarrow ";
        i += m[0].length;
      } else if (/^[+-]/.test(rest) && !start) {
        out += `^{\\text{${rest[0] === "-" ? "−" : "+"}}}`;
        i++;
      } else if (rest[0] === "." || rest[0] === "*" || rest[0] === "·") {
        out += "\\cdot ";
        i++;
        start = true;
      } else {
        out += rest[0] === "\\" ? "\\" : /[a-zà-ỹ]/i.test(rest[0]) ? `\\text{${rest[0]}}` : rest[0];
        if (rest[0] === ")" || rest[0] === "]") start = false;
        i++;
      }
    }
    return out;
  }
  // Điều kiện trên mũi tên: t°, công thức hoá học (MnO2 → chỉ số dưới), chữ thường.
  const ceNote = (t) => {
    if (/\\/.test(t)) return t;
    return t
      .split(/(\s*[,;]\s*)/)
      .map((x) => {
        const v = x.trim();
        if (!v) return "";
        if (/^[,;]$/.test(v)) return `\\text{${v} }`;
        if (/^t\s*(\^\s*(o|0|\{o\})|°|⁰|o)?$/i.test(v)) return "\\text{t}^{\\circ}";
        const m = v.match(/^((?:[A-Z][a-z]?\d*|[()\d])+)(\s+.*)?$/);
        if (m && (/\d/.test(m[1]) || /^(?:[A-Z][a-z]?){1,3}$/.test(m[1])) && /[A-Z]/.test(m[1])) return ce(m[1]) + (m[2] ? `\\text{ ${m[2].trim()}}` : "");
        return `\\text{${v.replace(/[{}]/g, "").replace(/\^o|\^0/g, "°")}}`;
      })
      .join("");
  };

  /* ---------- Cây công thức ---------- */
  const cache = new Map();
  function parse(tex) {
    tex = String(tex || "");
    if (cache.has(tex)) return cache.get(tex);
    // \ce{…} và \text{…} xử lí trên chuỗi gốc trước khi tách từ.
    let src = "";
    const texts = [];
    for (let i = 0; i < tex.length; ) {
      const m = tex.slice(i).match(/^\\(ce|text|mathrm|textbf|mathbf|textit|operatorname)\s*(?=\{)/);
      if (!m) {
        src += tex[i++];
        continue;
      }
      const [g, j] = rawGroup(tex, i + m[0].length);
      if (m[1] === "ce") tex = tex.slice(0, i) + "{" + ce(g) + "}" + tex.slice(j);
      else {
        texts.push(g);
        src += `\\TXT{${texts.length - 1}}`;
        i = j;
      }
    }
    const tk = lex(src);
    let p = 0;
    const row = (stop) => {
      const c = [];
      while (p < tk.length && !(stop && stop(tk[p]))) {
        const a = scripted();
        if (a) c.push(a);
      }
      return c.length === 1 ? c[0] : { k: "row", c };
    };
    const group = () => {
      if (p >= tk.length) return { k: "row", c: [] };
      if (tk[p].t === "{") {
        p++;
        const r = row((t) => t.t === "}");
        p++;
        return r;
      }
      return atom() || { k: "row", c: [] };
    };
    // Đối số không có ngoặc nhọn: \frac12, x^23 → chỉ lấy một chữ số.
    const one = () => {
      const t = tk[p];
      if (t && t.t === "n" && t.v.length > 1) {
        tk.splice(p, 1, { t: "n", v: t.v[0] }, { t: "n", v: t.v.slice(1) });
      }
      return group();
    };
    const scripted = () => {
      let base = tk[p].t === "^" || tk[p].t === "_" ? { k: "row", c: [] } : atom();
      if (!base) return null;
      let sup = null;
      let sub = null;
      while (p < tk.length && (tk[p].t === "^" || tk[p].t === "_" || (tk[p].t === "c" && tk[p].v === "'"))) {
        const t = tk[p++];
        if (t.t === "c") {
          let n = 1;
          while (p < tk.length && tk[p].t === "c" && tk[p].v === "'") n++, p++;
          sup = { k: "o", t: "′".repeat(n) };
        } else if (t.t === "^") sup = one();
        else sub = one();
      }
      if (base.k === "nary") return Object.assign({}, base, { sub, sup });
      if (base.k === "f" && base.t === "lim" && sub) return { k: "under", a: base, b: sub };
      if (sup && sub) return { k: "ss", a: base, sub, sup };
      if (sup) return { k: "sup", a: base, sup };
      if (sub) return { k: "sub", a: base, sub };
      return base;
    };
    const delim = () => {
      const t = tk[p++];
      if (!t) return "";
      if (t.t === "cmd") return { "{": "{", "}": "}", langle: "⟨", rangle: "⟩", "|": "∥", lvert: "|", rvert: "|", lbrace: "{", rbrace: "}" }[t.v] || "";
      if (t.t === "c") return t.v === "." ? "" : t.v;
      return "";
    };
    const atom = () => {
      const t = tk[p++];
      if (!t) return null;
      if (t.t === "{") {
        const r = row((x) => x.t === "}");
        p++;
        return r.k === "row" ? r : { k: "row", c: [r] };
      }
      if (t.t === "}" || t.t === "&" || t.t === "br") return null;
      if (t.t === "n") return { k: "n", t: t.v };
      if (t.t === "c") {
        if (/[A-Za-z]/.test(t.v)) return { k: "i", t: t.v };
        if (/\p{L}/u.test(t.v)) return { k: "t", t: t.v };
        if (GREEK.includes(t.v)) return { k: "i", t: t.v };
        return { k: "o", t: t.v === "-" ? "−" : t.v === "*" ? "·" : t.v };
      }
      const v = t.v;
      if (v === "TXT") {
        p++; // {
        const n = tk[p++];
        p++; // }
        return { k: "t", t: texts[Number(n && n.v)] || "" };
      }
      if (v === "frac" || v === "dfrac" || v === "tfrac") return { k: "frac", a: one(), b: one() };
      if (v === "sqrt") {
        let n = null;
        if (tk[p] && tk[p].t === "c" && tk[p].v === "[") {
          p++;
          n = row((x) => x.t === "c" && x.v === "]");
          p++;
        }
        return { k: "sqrt", a: group(), n };
      }
      if (ACC[v]) return { k: "acc", t: ACC[v], a: group() };
      if (v === "underline") return group();
      if (v === "xarrow") {
        const o = group();
        return { k: "arr", t: o.t || "→", over: group(), under: group() };
      }
      if (v === "xrightarrow" || v === "xleftarrow") {
        let un = { k: "row", c: [] };
        if (tk[p] && tk[p].t === "c" && tk[p].v === "[") {
          p++;
          un = row((x) => x.t === "c" && x.v === "]");
          p++;
        }
        return { k: "arr", t: v === "xleftarrow" ? "←" : "→", over: group(), under: un };
      }
      if (v === "left") {
        const o = delim();
        const a = row((x) => x.t === "cmd" && x.v === "right");
        p++;
        return { k: "fence", o, c: delim(), a };
      }
      if (v === "right") return delim(), null;
      if (v === "begin") {
        const name = envName();
        const rows = [[]];
        const stop = (x) => x.t === "&" || x.t === "br" || (x.t === "cmd" && x.v === "end");
        if (name === "array" && tk[p] && tk[p].t === "{") while (p < tk.length && tk[p++].t !== "}");
        while (p < tk.length) {
          rows[rows.length - 1].push(row(stop));
          const x = tk[p++];
          if (!x || x.t === "cmd") break;
          if (x.t === "br") rows.push([]);
        }
        envName();
        const rr = rows.filter((r) => r.some((c) => !(c.k === "row" && !c.c.length)));
        const D = { cases: ["{", ""], pmatrix: ["(", ")"], bmatrix: ["[", "]"], vmatrix: ["|", "|"], Bmatrix: ["{", "}"] }[name] || ["", ""];
        return { k: "mat", rows: rr, o: D[0], c: D[1], left: /cases|align|gather|array/.test(name) };
      }
      if (NARY[v]) return { k: "nary", t: NARY[v] };
      if (FUNC.includes(v)) return { k: "f", t: v };
      if (SYM[v]) return /^[∞∅∘°∠△′]$/.test(SYM[v]) ? { k: "o", t: SYM[v] } : { k: "i", t: SYM[v] };
      if (OP[v]) return { k: "o", t: OP[v] };
      if (v in SPACE) return { k: "sp", t: SPACE[v] };
      if (/^[{}%$#&_|]$/.test(v)) return { k: "o", t: v === "|" ? "∥" : v };
      if (/^(displaystyle|textstyle|limits|nolimits|big|Big|bigg|Bigg|rm|it|bf)$/.test(v)) return null;
      return { k: "t", t: v };
    };
    const envName = () => {
      let s = "";
      if (tk[p] && tk[p].t === "{") {
        p++;
        while (p < tk.length && tk[p].t !== "}") s += tk[p++].v || "";
        p++;
      }
      return s;
    };
    let ast;
    try {
      ast = row();
    } catch (e) {
      ast = { k: "t", t: tex };
    }
    if (cache.size > 3000) cache.clear();
    cache.set(tex, ast);
    return ast;
  }

  // Phần tử đứng trước cho biết dấu − tiếp theo là dấu âm (đầu dòng, sau =, (, ;, ,) hay phép trừ.
  const am = (p) => !p || p.k === "sp" || (p.k === "o" && !/^[)\]!%°′]$/.test(p.t));
  /* ---------- MathML (web) ---------- */
  function mml(n) {
    if (!n) return "<mrow></mrow>";
    const R = (x) => `<mrow>${mml(x)}</mrow>`;
    switch (n.k) {
      case "row":
        // Dấu âm của số: form="prefix" để không bị cách như phép trừ.
        return `<mrow>${n.c.map((x, i, a) => (x.k === "o" && /^[−+±]$/.test(x.t) && am(a[i - 1]) ? `<mo form="prefix" lspace="0" rspace="0">${x.t}</mo>` : mml(x))).join("")}</mrow>`;
      case "n":
        return `<mn>${esc(n.t)}</mn>`;
      case "i":
        return `<mi>${esc(n.t)}</mi>`;
      case "o":
        return `<mo${/^[|∥]$/.test(n.t) ? ' stretchy="false"' : ""}>${esc(n.t)}</mo>`;
      case "t":
        return `<mtext>${esc(n.t).replace(/ /g, "&nbsp;")}</mtext>`;
      case "f":
        return `<mi mathvariant="normal">${esc(n.t)}</mi><mo>&#x2061;</mo>`;
      case "sp":
        return `<mtext>${n.t}</mtext>`;
      case "frac":
        return `<mfrac>${R(n.a)}${R(n.b)}</mfrac>`;
      case "sqrt":
        return n.n ? `<mroot>${R(n.a)}${R(n.n)}</mroot>` : `<msqrt>${mml(n.a)}</msqrt>`;
      case "sup":
        return `<msup>${R(n.a)}${R(n.sup)}</msup>`;
      case "sub":
        return `<msub>${R(n.a)}${R(n.sub)}</msub>`;
      case "ss":
        return `<msubsup>${R(n.a)}${R(n.sub)}${R(n.sup)}</msubsup>`;
      case "under":
        return `<munder>${R(n.a)}${R(n.b)}</munder>`;
      case "acc":
        return `<mover accent="true">${R(n.a)}<mo stretchy="true">${n.t}</mo></mover>`;
      case "arr":
        return `<munderover><mo stretchy="true">${n.t}</mo><mrow><mspace width="0.4em"/>${mml(n.under)}<mspace width="0.4em"/></mrow><mrow><mspace width="0.4em"/>${mml(n.over)}<mspace width="0.4em"/></mrow></munderover>`;
      case "fence":
        return `<mrow><mo stretchy="true">${esc(n.o)}</mo>${mml(n.a)}<mo stretchy="true">${esc(n.c)}</mo></mrow>`;
      case "mat":
        return `<mrow>${n.o ? `<mo stretchy="true">${esc(n.o)}</mo>` : ""}<mtable${n.left ? ' columnalign="left"' : ""}>${n.rows.map((r) => `<mtr>${r.map((c) => `<mtd${n.left ? ' style="text-align:left"' : ""}>${mml(c)}</mtd>`).join("")}</mtr>`).join("")}</mtable>${n.c ? `<mo stretchy="true">${esc(n.c)}</mo>` : ""}</mrow>`;
      case "nary": {
        const o = `<mo>${n.t}</mo>`;
        if (!n.sub && !n.sup) return o;
        const lim = /[∑∏⋃⋂]/.test(n.t);
        return lim ? `<munderover>${o}${R(n.sub)}${R(n.sup)}</munderover>` : `<msubsup>${o}${R(n.sub)}${R(n.sup)}</msubsup>`;
      }
      default:
        return "";
    }
  }
  /* ---------- OMML (Word, PowerPoint): cấu trúc giống bản Office ghi ra ---------- */
  function om(n) {
    const r = (t, up) => (t ? `<m:r>${up ? `<m:rPr><m:sty m:val="p"/></m:rPr>` : ""}<m:t${/^\s|\s$/.test(t) ? ' xml:space="preserve"' : ""}>${esc(t)}</m:t></m:r>` : "");
    if (!n) return "";
    const E = (x) => om(x) || "";
    switch (n.k) {
      case "row":
        return n.c.map(om).join("");
      case "n":
      case "o":
      case "f":
        return r(n.t, true) + (n.k === "f" ? r("\u2009", true) : "");
      case "i":
        return r(n.t);
      case "t":
        return n.t ? `<m:r><m:rPr><m:nor/></m:rPr><m:t xml:space="preserve">${esc(n.t)}</m:t></m:r>` : "";
      case "sp":
        return r(n.t, true);
      case "frac":
        return `<m:f><m:fPr><m:type m:val="bar"/></m:fPr><m:num>${E(n.a)}</m:num><m:den>${E(n.b)}</m:den></m:f>`;
      case "sqrt":
        return n.n ? `<m:rad><m:deg>${E(n.n)}</m:deg><m:e>${E(n.a)}</m:e></m:rad>` : `<m:rad><m:radPr><m:degHide m:val="on"/></m:radPr><m:deg/><m:e>${E(n.a)}</m:e></m:rad>`;
      case "sup":
        return `<m:sSup><m:e>${E(n.a)}</m:e><m:sup>${E(n.sup)}</m:sup></m:sSup>`;
      case "sub":
        return `<m:sSub><m:e>${E(n.a)}</m:e><m:sub>${E(n.sub)}</m:sub></m:sSub>`;
      case "ss":
        return `<m:sSubSup><m:e>${E(n.a)}</m:e><m:sub>${E(n.sub)}</m:sub><m:sup>${E(n.sup)}</m:sup></m:sSubSup>`;
      case "under":
        return `<m:limLow><m:e>${E(n.a)}</m:e><m:lim>${E(n.b)}</m:lim></m:limLow>`;
      case "acc":
        if (n.t === "‾") return `<m:bar><m:barPr><m:pos m:val="top"/></m:barPr><m:e>${E(n.a)}</m:e></m:bar>`;
        return `<m:acc><m:accPr><m:chr m:val="${{ "→": "\u20D7", "^": "\u0302", "~": "\u0303", "˙": "\u0307", "¨": "\u0308", "⌢": "\u0311" }[n.t] || "\u0302"}"/></m:accPr><m:e>${E(n.a)}</m:e></m:acc>`;
      case "arr": {
        const a = r(n.t === "→" ? "⟶" : n.t, true);
        const has = (x) => x && !(x.k === "row" && !x.c.length);
        const up = has(n.over) ? `<m:limUpp><m:e>${a}</m:e><m:lim>${E(n.over)}</m:lim></m:limUpp>` : a;
        return has(n.under) ? `<m:limLow><m:e>${up}</m:e><m:lim>${E(n.under)}</m:lim></m:limLow>` : up;
      }
      case "fence":
        return `<m:d><m:dPr><m:begChr m:val="${esc(n.o)}"/><m:endChr m:val="${esc(n.c)}"/></m:dPr><m:e>${E(n.a)}</m:e></m:d>`;
      case "mat": {
        const nc = Math.max(1, ...n.rows.map((x) => x.length));
        const m = `<m:m><m:mPr><m:mcs><m:mc><m:mcPr><m:count m:val="${nc}"/><m:mcJc m:val="${n.left ? "left" : "center"}"/></m:mcPr></m:mc></m:mcs></m:mPr>${n.rows.map((x) => `<m:mr>${Array.from({ length: nc }, (_, i) => `<m:e>${E(x[i])}</m:e>`).join("")}</m:mr>`).join("")}</m:m>`;
        return n.o || n.c ? `<m:d><m:dPr><m:begChr m:val="${esc(n.o)}"/><m:endChr m:val="${esc(n.c)}"/></m:dPr><m:e>${m}</m:e></m:d>` : m;
      }
      case "nary":
        return `<m:nary><m:naryPr><m:chr m:val="${n.t}"/><m:limLoc m:val="${/[∑∏⋃⋂]/.test(n.t) ? "undOvr" : "subSup"}"/><m:subHide m:val="${n.sub ? "off" : "on"}"/><m:supHide m:val="${n.sup ? "off" : "on"}"/></m:naryPr><m:sub>${E(n.sub)}</m:sub><m:sup>${E(n.sup)}</m:sup><m:e/></m:nary>`;
      default:
        return "";
    }
  }
  /* ---------- Chữ thường (đo cỡ chữ, ghi chú, dự phòng) ---------- */
  const SUPS = { 0: "⁰", 1: "¹", 2: "²", 3: "³", 4: "⁴", 5: "⁵", 6: "⁶", 7: "⁷", 8: "⁸", 9: "⁹", "+": "⁺", "−": "⁻", n: "ⁿ", "∘": "°", "′": "′" };
  const SUBS = { 0: "₀", 1: "₁", 2: "₂", 3: "₃", 4: "₄", 5: "₅", 6: "₆", 7: "₇", 8: "₈", 9: "₉", "+": "₊", "−": "₋", n: "ₙ", m: "ₘ", ",": "," };
  const simple = (n) => ["n", "i", "t"].includes(n.k) || (n.k === "row" && n.c.length === 1 && simple(n.c[0]));
  function tx(n) {
    if (!n) return "";
    const par = (x) => (simple(x) || tx(x).length < 2 || /^[A-Z][A-Z'′]*$/.test(tx(x)) ? tx(x) : `(${tx(x)})`);
    const scr = (x, M, ch) => {
      const s = tx(x);
      return s && [...s].every((c) => M[c]) ? [...s].map((c) => M[c]).join("") : s ? ch + (s.length > 1 ? `(${s})` : s) : "";
    };
    switch (n.k) {
      case "row":
        return n.c
          .map((x, i, a) => {
            const p = a[i - 1];
            // Dấu âm đứng đầu hoặc sau dấu khác (=, (, ;) là dấu của số, không phải phép trừ.
            if (x.k === "o" && /^[−+±]$/.test(x.t) && am(p)) return x.t;
            if (x.k === "o" && /^[,;]$/.test(x.t)) return x.t + " ";
            return tx(x);
          })
          .join("")
          .replace(/ {2,}/g, " ");
      case "o":
        return /^[=<>≤≥≠≈≡→⇒⇔⇌↔←×+−±:]$/.test(n.t) ? ` ${n.t} ` : n.t;
      case "f":
        return n.t + " ";
      case "frac":
        return `${par(n.a)}/${par(n.b)}`;
      case "sqrt":
        return `${n.n ? scr(n.n, SUPS, "") : ""}√${par(n.a)}`;
      case "sup":
        return tx(n.a) + scr(n.sup, SUPS, "^");
      case "sub":
        return tx(n.a) + scr(n.sub, SUBS, "_");
      case "ss":
        return tx(n.a) + scr(n.sub, SUBS, "_") + scr(n.sup, SUPS, "^");
      case "under":
        return `${tx(n.a)}(${tx(n.b)}) `;
      case "acc":
        return n.t === "→" ? `vectơ ${tx(n.a)}` : n.t === "^" ? `∠${tx(n.a)}` : tx(n.a);
      case "arr":
        return ` ${n.t}${tx(n.over) ? `(${tx(n.over)})` : ""} `;
      case "fence":
        return n.o + tx(n.a) + n.c;
      case "mat":
        return n.o + n.rows.map((r) => r.map(tx).join("  ")).join("; ") + n.c;
      case "nary":
        return n.t + (n.sub ? scr(n.sub, SUBS, "_") : "") + (n.sup ? scr(n.sup, SUPS, "^") : "") + " ";
      default:
        return n.t || "";
    }
  }
  const toText = (tex) => tx(parse(tex)).replace(/ {2,}/g, " ").trim();

  /* ---------- Tách chữ thường và công thức trong một chuỗi ---------- */
  const RE = /\$\$([\s\S]+?)\$\$|\\\[([\s\S]+?)\\\]|\\\(([\s\S]+?)\\\)|\$(?=\S)((?:\\.|[^$\\\n])+?)\$(?!\d)|(\\ce\{(?:[^{}]|\{[^{}]*\})*\})/g;
  const has = (s) => /\$|\\\(|\\\[|\\ce\{|\\[a-zA-Z]{2,}/.test(s);
  /* Lệnh LaTeX viết trần, quên dấu $: gom cụm kí hiệu đứng quanh lệnh thành một công thức (không bao giờ in \frac{…} ra màn chiếu). */
  const TRAN = /\\(?:d?frac|sqrt|vec|over|under|bar|hat|text|math|sum|int|lim|sin|cos|tan|cot|log|ln|left|right|begin|times|cdot|div|pm|leq?|geq?|neq?|approx|equiv|sim|in|notin|subset|cup|cap|parallel|perp|angle|triangle|widehat|to|rightarrow|Rightarrow|Leftrightarrow|infty|circ|degree|alpha|beta|gamma|delta|Delta|epsilon|theta|lambda|mu|nu|pi|rho|sigma|tau|varphi|phi|omega|Omega|ce)(?![a-zA-Z])/;
  function boc(s) {
    if (!TRAN.test(s)) return s;
    const giu = [];
    let t = s.replace(RE, (m) => (giu.push(m), `\uE020${giu.length - 1}\uE021`));
    if (TRAN.test(t)) {
      // tách từ theo khoảng trắng nhưng giữ trọn nhóm { … }
      const tu = [];
      let cur = "", d = 0;
      for (const c of t) {
        if (c === "{") d++;
        else if (c === "}") d--;
        if (/\s/.test(c) && d <= 0) tu.push(cur, c), (cur = ""), (d = 0);
        else cur += c;
      }
      tu.push(cur);
      const kh = (x) => /\\[a-zA-Z]/.test(x);
      const phu = (x) => /^\d*[A-Za-z]{1,3}['′]?$|^[-+−=<>≤≥≠≈.·×/|()\d,;^_{}°%']+$|^[A-Za-z0-9'′(){}_^+\-−=/.,]*[=^_][A-Za-z0-9'′(){}_^+\-−=/.,\\]*$/.test(x) && !/\uE020/.test(x);
      const ok = tu.map(kh);
      for (let i = 0; i < tu.length; i += 2) {
        if (!kh(tu[i])) continue;
        for (let j = i + 2; j < tu.length && (kh(tu[j]) || (phu(tu[j]) && !/[,;.]$/.test(tu[j - 2]))); j += 2) ok[j] = true;
        for (let j = i - 2; j >= 0 && phu(tu[j]) && !/[,;.:]$/.test(tu[j]); j -= 2) ok[j] = true;
      }
      let ra = "", i = 0;
      while (i < tu.length) {
        if (!ok[i]) {
          ra += tu[i] + (tu[i + 1] || "");
          i += 2;
          continue;
        }
        let j = i, g = tu[i];
        while (ok[j + 2]) (g += tu[j + 1] + tu[j + 2]), (j += 2);
        const duoi = (g.match(/[.,;:!?]+$/) || [""])[0];
        ra += "$" + g.slice(0, g.length - duoi.length) + "$" + duoi + (tu[j + 1] || "");
        i = j + 2;
      }
      t = ra;
    }
    return t.replace(/\uE020(\d+)\uE021/g, (m, i) => giu[Number(i)]);
  }
  function split(s) {
    s = String(s == null ? "" : s);
    if (!has(s)) return [{ s }];
    s = boc(s);
    const out = [];
    let last = 0;
    s.replace(RE, (m, d1, d2, i1, i2, c, off) => {
      // "Giá $5 và 10$": có chữ thường xen giữa mà không có dấu toán → không phải công thức.
      if (i2 && !/[\\^_=<>+*/{}]/.test(i2) && (/\s$/.test(i2) || /\p{L}{2,}/u.test(i2) || i2.length > 24)) return m;
      if (off > last) out.push({ s: s.slice(last, off) });
      const tex = d1 || d2 || i1 || i2 || c;
      if (/^\s*[-−]?[\d.,\s]+%?\s*$/.test(tex)) {
        // Chỉ là một con số: chữ thường, không cần công thức.
        out.push({ s: tex.trim().replace(/^-/, "−") });
        last = off + m.length;
        return m;
      }
      out.push({ tex, display: !!(d1 || d2) });
      last = off + m.length;
      return m;
    });
    if (last < s.length) out.push({ s: s.slice(last) });
    return out.length ? out : [{ s }];
  }
  /* ---------- Xếp công thức thành mẩu chữ và nét (nhãn trên hình vẽ; bản dự phòng trên phần mềm không hiểu công thức gốc) ----------
     → { w, l (cao trên đường chân), x (sâu dưới đường chân), o:[{t,x,y,pt,i,b}|{g:[[x,y]…],lw,mt}] } – đơn vị inch, y dương hướng xuống. */
  function xep(tex, pt, o = {}) {
    const D = L360.DoChu;
    const ho = o.f || "cam";
    const chu = (t, p, i) => {
      const e = p / 72;
      return { w: D.rong(t, p, o.b ? ho + "b" : ho) * (i ? 0.98 : 1), l: 0.72 * e, x: 0.2 * e, o: [{ t, x: 0, y: 0, pt: p, i: !!i, b: !!o.b }] };
    };
    const doi = (b, dx, dy) => b.o.map((q) => (q.g ? Object.assign({}, q, { g: q.g.map(([x, y]) => [x + dx, y + dy]) }) : Object.assign({}, q, { x: q.x + dx, y: q.y + dy })));
    const rong0 = { w: 0, l: 0, x: 0, o: [] };
    const hang = (L) => {
      const r = { w: 0, l: 0, x: 0, o: [] };
      L.forEach((b) => {
        r.o.push(...doi(b, r.w + (b.tr || 0), 0));
        r.w += b.w + (b.tr || 0) + (b.ph || 0);
        r.l = Math.max(r.l, b.l);
        r.x = Math.max(r.x, b.x);
      });
      return r;
    };
    const ngoac = (c, tren, duoi, p) => {
      const e = p / 72, h = tren + duoi;
      if (!c) return rong0;
      if (h < 1.25 * e) return chu(c, p);
      const w = 0.3 * e, y0 = -tren - 0.04 * e, y1 = duoi + 0.04 * e, m = (y0 + y1) / 2, trai = /[(\[{⟨|]/.test(c);
      const X = (v) => (trai ? v * w : (1 - v) * w);
      const P = /[()]/.test(c) ? Array.from({ length: 9 }, (_, i) => [X(0.25 + 0.6 * Math.pow(Math.abs(i / 4 - 1), 2)), y0 + ((y1 - y0) * i) / 8]) : /[[\]]/.test(c) ? [[X(0.85), y0], [X(0.35), y0], [X(0.35), y1], [X(0.85), y1]] : /[{}]/.test(c) ? [[X(0.9), y0], [X(0.55), y0 + 0.08 * e], [X(0.55), m - 0.1 * e], [X(0.15), m], [X(0.55), m + 0.1 * e], [X(0.55), y1 - 0.08 * e], [X(0.9), y1]] : [[w / 2, y0], [w / 2, y1]];
      return { w, l: -y0, x: y1, o: [{ g: P, lw: Math.max(1, p / 18) }] };
    };
    const box = (n, p) => {
      const e = p / 72;
      if (!n) return rong0;
      switch (n.k) {
        case "row":
          return hang(
            n.c.map((x, i, a) => {
              const b = Object.assign({}, box(x, p));
              if (x.k === "o") {
                const dau = /^[−+±]$/.test(x.t) && am(a[i - 1]);
                if (!dau && /^[=<>≤≥≠≈≡≅∼→⇒⇔⇌↔←∈∉⊂⊃⊆∪∩∥⊥:]$/.test(x.t)) b.tr = b.ph = 0.24 * e;
                else if (!dau && /^[−+±×÷·∧∨]$/.test(x.t)) b.tr = b.ph = 0.18 * e;
                else if (/^[,;]$/.test(x.t)) b.ph = 0.16 * e;
              }
              if (x.k === "f") b.ph = 0.12 * e;
              if (x.k === "frac") b.tr = b.ph = 0.05 * e;
              return b;
            })
          );
        case "i":
          return chu(n.t, p, true);
        case "sp":
          return { w: n.t === "\u2003" ? e : n.t.length > 1 ? 2 * e : 0.2 * e, l: 0, x: 0, o: [] };
        case "frac": {
          const q = o._sau ? p * 0.78 : p;
          const s0 = o._sau;
          o._sau = (s0 || 0) + 1;
          const a = box(n.a, q), b = box(n.b, q);
          o._sau = s0;
          const w = Math.max(a.w, b.w) + 0.16 * e, tr = -0.25 * e, k = 0.1 * e;
          return { w: w + 0.1 * e, l: -tr + k + a.x + a.l, x: k + b.l + b.x + tr, o: doi(a, 0.05 * e + (w - a.w) / 2, tr - k - a.x).concat(doi(b, 0.05 * e + (w - b.w) / 2, tr + k + b.l), [{ g: [[0.05 * e, tr], [0.05 * e + w, tr]], lw: Math.max(1, p / 17) }]) };
        }
        case "sqrt": {
          const a = box(n.a, p), so = n.n ? box(n.n, p * 0.55) : rong0;
          const y0 = -a.l - 0.12 * e, x0 = Math.max(0, so.w - 0.12 * e), k = 0.5 * e;
          return { w: x0 + k + a.w + 0.1 * e, l: -y0, x: a.x, o: doi(a, x0 + k + 0.03 * e, 0).concat(doi(so, 0, -0.42 * e), [{ g: [[x0, -0.28 * e], [x0 + 0.12 * e, -0.36 * e], [x0 + 0.27 * e, a.x], [x0 + 0.46 * e, y0], [x0 + k + a.w + 0.08 * e, y0]], lw: Math.max(1, p / 18) }]) };
        }
        case "sup":
        case "sub":
        case "ss": {
          const a = box(n.a, p);
          const phay = n.sup && n.sup.t && /^′+$/.test(n.sup.t);
          const u1 = n.sup ? (phay ? chu(n.sup.t, p * 0.95) : box(n.sup, p * 0.66)) : rong0, d1 = n.sub ? box(n.sub, p * 0.66) : rong0;
          const yu = phay ? 0 : -Math.max(0.36 * e, a.l - 0.36 * e), yd = Math.max(0.17 * e, a.x - 0.04 * e);
          const lui = phay ? 0.02 * e : 0.03 * e;
          return { w: a.w + Math.max(u1.w, d1.w) + lui, l: Math.max(a.l, u1.w && !phay ? -yu + u1.l : 0), x: Math.max(a.x, d1.w ? yd + d1.x : 0), o: a.o.concat(doi(u1, a.w + lui, yu), doi(d1, a.w + lui, yd)) };
        }
        case "under": {
          const a = box(n.a, p), b = box(n.b, p * 0.62), w = Math.max(a.w, b.w);
          return { w: w + 0.1 * e, l: a.l, x: 0.12 * e + b.l + b.x, o: doi(a, (w - a.w) / 2, 0).concat(doi(b, (w - b.w) / 2, 0.12 * e + b.l)) };
        }
        case "acc": {
          const a = box(n.a, p), y = -a.l - 0.1 * e, w = Math.max(a.w, 0.4 * e), lw = Math.max(1, p / 20);
          const g = n.t === "→" ? [{ g: [[0, y], [w, y]], lw, mt: true }] : n.t === "‾" ? [{ g: [[0.02 * e, y], [w, y]], lw }] : n.t === "⌢" ? [{ g: Array.from({ length: 7 }, (_, i) => [(w * i) / 6, y + 0.03 * e - Math.sin((Math.PI * i) / 6) * 0.13 * e]), lw }] : n.t === "~" ? [{ g: [[w * 0.2, y], [w * 0.4, y - 0.08 * e], [w * 0.6, y], [w * 0.8, y - 0.08 * e]], lw }] : n.t === "^" ? [{ g: [[w * 0.12, y + 0.02 * e], [w / 2, y - 0.12 * e], [w * 0.88, y + 0.02 * e]], lw }] : chu(n.t, p).o.map((q) => Object.assign(q, { x: w / 2 - 0.15 * e, y: y + 0.6 * e }));
          return { w: w + 0.02 * e, l: -y + 0.12 * e, x: a.x, o: doi(a, (w - a.w) / 2, 0).concat(g) };
        }
        case "arr": {
          const t = box(n.over, p * 0.64), d = box(n.under, p * 0.64), w = Math.max(t.w, d.w, 0.9 * e) + 0.5 * e, y = -0.27 * e, lw = Math.max(1.25, p / 16), hai = /[⇌]/.test(n.t);
          const g = hai ? [{ g: [[0.08 * e, y - 0.05 * e], [w - 0.08 * e, y - 0.05 * e]], lw, mt: true }, { g: [[w - 0.08 * e, y + 0.07 * e], [0.08 * e, y + 0.07 * e]], lw, mt: true }] : n.t === "←" ? [{ g: [[w - 0.08 * e, y], [0.08 * e, y]], lw, mt: true }] : [{ g: [[0.08 * e, y], [w - 0.08 * e, y]], lw, mt: true }];
          return { w, l: -y + 0.12 * e + t.l + t.x, x: d.w ? y + 0.14 * e + d.l + d.x : 0.05 * e, o: doi(t, (w - t.w) / 2, y - 0.12 * e - t.x).concat(doi(d, (w - d.w) / 2, y + 0.14 * e + d.l), g) };
        }
        case "fence": {
          const a = box(n.a, p), t = Math.max(a.l, 0.72 * e), d = Math.max(a.x, 0.2 * e);
          return hang([ngoac(n.o, t, d, p), a, ngoac(n.c, t, d, p)]);
        }
        case "mat": {
          const c = n.rows.map((r) => r.map((x) => box(x, p)));
          const nc = Math.max(1, ...c.map((r) => r.length)), cw = Array.from({ length: nc }, (_, j) => Math.max(0, ...c.map((r) => (r[j] ? r[j].w : 0))));
          const hh = c.map((r) => [Math.max(0.72 * e, ...r.map((x) => x.l)), Math.max(0.2 * e, ...r.map((x) => x.x))]);
          const cao = hh.reduce((a, [l, x]) => a + l + x, 0) + (hh.length - 1) * 0.28 * e;
          let y = -0.26 * e - cao / 2;
          const out = [], gx = 0.55 * e;
          c.forEach((r, i) => {
            y += hh[i][0];
            let x = 0;
            r.forEach((b, j) => {
              out.push(...doi(b, x + (n.left ? 0 : (cw[j] - b.w) / 2), y));
              x += cw[j] + gx;
            });
            y += hh[i][1] + 0.28 * e;
          });
          const than = { w: cw.reduce((a, b) => a + b, 0) + (nc - 1) * gx, l: 0.26 * e + cao / 2, x: cao / 2 - 0.26 * e, o: out };
          return hang([ngoac(n.o, than.l, than.x, p), Object.assign(than, { tr: 0.08 * e, ph: 0.08 * e }), ngoac(n.c, than.l, than.x, p)]);
        }
        case "nary": {
          const s1 = chu(n.t, p * 1.45), lim = /[∑∏⋃⋂]/.test(n.t), a = n.sup ? box(n.sup, p * 0.62) : rong0, b = n.sub ? box(n.sub, p * 0.62) : rong0;
          s1.o[0].y = 0.16 * e;
          if (lim) {
            const w = Math.max(s1.w, a.w, b.w);
            return { w: w + 0.12 * e, l: 0.95 * e + a.l + a.x, x: 0.38 * e + b.l + b.x, o: doi(s1, (w - s1.w) / 2, 0).concat(doi(a, (w - a.w) / 2, -0.95 * e - a.x), doi(b, (w - b.w) / 2, 0.38 * e + b.l)) };
          }
          return { w: s1.w + Math.max(a.w, b.w) + 0.1 * e, l: 0.95 * e + a.l * 0.5, x: 0.4 * e, o: s1.o.concat(doi(a, s1.w, -0.72 * e), doi(b, s1.w * 0.8, 0.34 * e)) };
        }
        default:
          return chu(n.t || "", p, false);
      }
    };
    return box(typeof tex === "string" ? parse(tex) : tex, pt);
  }
  const M = {
    parse,
    xep,
    boc,
    split,
    has,
    ce,
    mathml: (tex, display) => `<math class="ct" xmlns="http://www.w3.org/1998/Math/MathML"${display ? ' display="block"' : ""}>${display ? "<mstyle displaystyle=\"true\">" : ""}${mml(parse(tex))}${display ? "</mstyle>" : ""}</math>`,
    omml: (tex) => om(parse(tex)) || "<m:r><m:t> </m:t></m:r>",
    text: toText,
    // Cả chuỗi có xen công thức → chữ thường.
    plain: (s) => (has(String(s == null ? "" : s)) ? split(s).map((x) => (x.tex != null ? toText(x.tex) : x.s)).join("") : String(s == null ? "" : s)),
    // Cả chuỗi có xen công thức → HTML (chữ thường đi qua hàm fmt).
    html: (s, fmt) => {
      const segs = split(s);
      if (segs.length === 1 && segs[0].s != null) return fmt(segs[0].s);
      // Giữ chỗ để **đậm** bao quanh công thức vẫn đúng.
      const hold = [];
      const t = segs.map((x) => (x.tex != null ? (hold.push(M.mathml(x.tex, x.display)), `\uE010${hold.length - 1}\uE011`) : x.s)).join("");
      return fmt(t).replace(/\uE010(\d+)\uE011/g, (m, i) => hold[Number(i)]);
    }
  };
  L360.Math = M;

  // Mọi chỗ hiện chữ trên web đi qua u.rich → tự hiểu công thức.
  const rich0 = u.rich;
  u.rich = (s) => (has(String(s == null ? "" : s)) ? M.html(s, rich0) : rich0(s));
})();
