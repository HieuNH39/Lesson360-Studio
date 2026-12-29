/* Hậu kì tệp PowerPoint: gộp ảnh trùng, mã định danh duy nhất, công thức gốc (kèm bản dự phòng đứng đúng kiểu), khung ảnh,
   chuyển trang, hiệu ứng dựng theo tên đối tượng (quy ước ở pptxkhung.js), màu của bài vào bảng màu của tệp. */
(function () {
  const L360 = window.L360;
  const u = L360.u;
  const MC = 'xmlns:mc="http://schemas.openxmlformats.org/markup-compatibility/2006"';
  const EM = (v) => Math.round(v * 914400);

  /* ---------- Công thức ---------- */
  const rpr = (sz, c, b) => `<a:rPr lang="en-US" sz="${Math.round(sz * 100)}"${b ? ' b="1"' : ""}><a:solidFill><a:srgbClr val="${c}"/></a:solidFill><a:latin typeface="Cambria Math" panose="02040503050406030204" pitchFamily="18" charset="0"/></a:rPr>`;
  const omml = (tex, p) => L360.Math.omml(tex).replace(/<m:r>((?:<m:rPr>[\s\S]*?<\/m:rPr>)?)/g, (q, mr) => `<m:r>${mr}${p}`);
  function nhomChu(c, ids, name, id, font) {
    // Bản dự phòng: nhóm ô chữ và gạch phân số
    const b = L360.Math.xep(c.tex, c.pt, { b: c.dam });
    const X = c.x + (c.al === "l" ? 0.02 : c.al === "r" ? c.w - b.w - 0.02 : (c.w - b.w) / 2);
    const Y = c.y + (c.h - b.l - b.x) / 2 + b.l;
    const mau = `<a:solidFill><a:srgbClr val="${c.c}"/></a:solidFill>`;
    let x = "";
    b.o.forEach((q) => {
      if (q.t != null) {
        const w = L360.DoChu.rong(q.t, q.pt, q.b ? "camb" : "cam"), h = (q.pt / 72) * 1.3, cy = Y + q.y - (0.33 * q.pt) / 72;
        x += `<p:sp><p:nvSpPr><p:cNvPr id="${++ids.n}" name="CT"/><p:cNvSpPr txBox="1"/><p:nvPr/></p:nvSpPr><p:spPr><a:xfrm><a:off x="${EM(X + q.x - 0.15)}" y="${EM(cy - h / 2)}"/><a:ext cx="${EM(w + 0.3)}" cy="${EM(h)}"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom><a:noFill/></p:spPr><p:txBody><a:bodyPr wrap="none" lIns="0" tIns="0" rIns="0" bIns="0" anchor="ctr"/><a:lstStyle/><a:p><a:pPr algn="ctr"/><a:r><a:rPr lang="vi-VN" sz="${Math.max(100, Math.round(q.pt * 100))}" b="${q.b ? 1 : 0}" i="${q.i ? 1 : 0}">${mau}<a:latin typeface="${font}"/><a:cs typeface="${font}"/></a:rPr><a:t>${u.esc(q.t)}</a:t></a:r></a:p></p:txBody></p:sp>`;
      } else {
        const P = q.g.map(([a, d]) => [X + a, Y + d]);
        if (P.length === 2) {
          const [[x1, y1], [x2, y2]] = P;
          x += `<p:cxnSp><p:nvCxnSpPr><p:cNvPr id="${++ids.n}" name="CT gach"/><p:cNvCxnSpPr/><p:nvPr/></p:nvCxnSpPr><p:spPr><a:xfrm${x2 < x1 ? ' flipH="1"' : ""}><a:off x="${EM(Math.min(x1, x2))}" y="${EM(Math.min(y1, y2))}"/><a:ext cx="${EM(Math.abs(x2 - x1))}" cy="${EM(Math.abs(y2 - y1))}"/></a:xfrm><a:prstGeom prst="line"><a:avLst/></a:prstGeom><a:ln w="${Math.round(q.lw * 12700)}">${mau}${q.mt ? '<a:tailEnd type="triangle" w="med" len="med"/>' : ""}</a:ln></p:spPr></p:cxnSp>`;
        } else {
          const xs = P.map((p) => p[0]), ys = P.map((p) => p[1]), x0 = Math.min(...xs), y0 = Math.min(...ys), w = Math.max(0.01, Math.max(...xs) - x0), h = Math.max(0.01, Math.max(...ys) - y0);
          x += `<p:sp><p:nvSpPr><p:cNvPr id="${++ids.n}" name="CT net"/><p:cNvSpPr/><p:nvPr/></p:nvSpPr><p:spPr><a:xfrm><a:off x="${EM(x0)}" y="${EM(y0)}"/><a:ext cx="${EM(w)}" cy="${EM(h)}"/></a:xfrm><a:custGeom><a:avLst/><a:gdLst/><a:ahLst/><a:cxnLst/><a:rect l="0" t="0" r="r" b="b"/><a:pathLst><a:path w="${EM(w)}" h="${EM(h)}" fill="none">${P.map((p, i) => `<a:${i ? "lnTo" : "moveTo"}><a:pt x="${EM(p[0] - x0)}" y="${EM(p[1] - y0)}"/></a:${i ? "lnTo" : "moveTo"}>`).join("")}</a:path></a:pathLst></a:custGeom><a:noFill/><a:ln w="${Math.round(q.lw * 12700)}">${mau}</a:ln></p:spPr></p:sp>`;
        }
      }
    });
    const xf = `<a:off x="${EM(c.x)}" y="${EM(c.y)}"/><a:ext cx="${EM(c.w)}" cy="${EM(c.h)}"/>`;
    return `<p:grpSp><p:nvGrpSpPr><p:cNvPr id="${id}" name="${name}"/><p:cNvGrpSpPr/><p:nvPr/></p:nvGrpSpPr><p:grpSpPr><a:xfrm>${xf}${xf.replace("a:off", "a:chOff").replace("a:ext", "a:chExt")}</a:xfrm></p:grpSpPr>${x}</p:grpSp>`;
  }
  // Công thức xen trong câu (bản dự phòng): các mẩu chữ có chỉ số trên, dưới
  function mauChu(n, v, out) {
    const day = (t, i) => t && out.push({ t, v, i });
    if (!n) return out;
    const par = (x) => { const o = []; mauChu(x, v, o); const gon = o.map((q) => q.t).join(""); if (gon.length < 2 || /^[\p{L}\d′'.,]+$/u.test(gon)) out.push(...o); else (day("("), out.push(...o), day(")")); };
    switch (n.k) {
      case "row": n.c.forEach((x, i, a) => { if (x.k === "o" && /^[=<>≤≥≠≈≡→⇒⇔⇌↔←+−±×:]$/.test(x.t) && a[i - 1]) day(` ${x.t} `); else if (x.k === "o" && /^[,;]$/.test(x.t)) day(x.t + " "); else mauChu(x, v, out); }); return out;
      case "i": day(n.t, true); return out;
      case "f": day(n.t + " "); return out;
      case "sub": mauChu(n.a, v, out); mauChu(n.sub, v || -1, out); return out;
      case "sup": mauChu(n.a, v, out); mauChu(n.sup, n.sup && /^′+$/.test(n.sup.t || "") ? v : v || 1, out); return out;
      case "ss": mauChu(n.a, v, out); mauChu(n.sub, v || -1, out); mauChu(n.sup, v || 1, out); return out;
      case "frac": par(n.a); day("/"); par(n.b); return out;
      case "fence": day(n.o); mauChu(n.a, v, out); day(n.c); return out;
      case "sqrt": day("√"); par(n.a); return out;
      case "acc": mauChu(n.a, v, out); day({ "→": "\u20D7", "^": "\u0302", "‾": "\u0305" }[n.t] || ""); return out;
      case "arr": { day(` ${n.t} `); return out; }
      default: day(n.k === "sp" ? " " : L360.Math.text ? n.t || "" : ""); return out;
    }
  }
  const DON = (n) => !!n && (["n", "i", "o", "t", "f", "sp"].includes(n.k) || (n.k === "row" && n.c.every(DON)) || ["sub", "sup", "ss", "fence"].includes(n.k) && [n.a, n.sub, n.sup].filter(Boolean).every(DON) || (n.k === "frac" && DON(n.a) && DON(n.b)) || (["sqrt", "acc", "arr"].includes(n.k)));
  function congThuc(xml, ct, ids, font) {
    if (xml.indexOf("\uE010") < 0) return xml;
    const RUN = /<a:r>\s*(<a:rPr[\s\S]*?(?:<\/a:rPr>|\/>))?\s*<a:t>([^<]*)<\/a:t>\s*<\/a:r>/g;
    return xml.replace(/<p:sp>[\s\S]*?<\/p:sp>|<p:graphicFrame>[\s\S]*?<\/p:graphicFrame>/g, (sp) => {
      if (sp.indexOf("\uE010") < 0) return sp;
      let rieng = null;
      const goc = sp.replace(RUN, (m, rp, t) => {
        const k = t.match(/^\uE010(\d+)\uE011$/);
        if (!k) return m;
        const c = ct[Number(k[1])];
        const r = rp || "";
        const sz = Number((r.match(/ sz="(\d+)"/) || [])[1] || 2000) / 100;
        const mau = (r.match(/<a:srgbClr val="([0-9A-Fa-f]{6})"/) || [])[1] || "241F2E";
        const p = rpr(sz, mau, / b="1"/.test(r));
        const om = `<m:oMath${c.rieng ? "" : ' xmlns:m="http://schemas.openxmlformats.org/officeDocument/2006/math"'}>${omml(c.tex, p)}</m:oMath>`;
        if (!c.rieng) return `<a14:m>${om}</a14:m>`;
        rieng = c;
        return `<a14:m><m:oMathPara xmlns:m="http://schemas.openxmlformats.org/officeDocument/2006/math"><m:oMathParaPr><m:jc m:val="${{ l: "left", r: "right" }[c.al] || "center"}"/></m:oMathParaPr>${om}</m:oMathPara></a14:m>`;
      });
      const [, id, name] = sp.match(/<p:cNvPr id="(\d+)" name="([^"]*)"/) || [0, "2", "CT"];
      const du = rieng ? nhomChu(rieng, ids, name, id, font) : sp.replace(RUN, (m, rp, t) => {
        const k = t.match(/^\uE010(\d+)\uE011$/), cay = k && L360.Math.parse(ct[Number(k[1])].tex);
        if (!k || !DON(cay)) return m;
        const r0 = (rp || "<a:rPr/>").replace(/\sbaseline="[^"]*"/, "");
        return mauChu(cay, 0, []).map((q) => { const them = `${q.v ? ` baseline="${q.v > 0 ? 30000 : -25000}"` : ""}${q.i && !/ i="1"/.test(r0) ? ' i="1"' : ""}`; return `<a:r>${r0.replace(/^<a:rPr/, `<a:rPr${them}`)}<a:t>${u.esc(q.t)}</a:t></a:r>`; }).join("");
      }).replace(/\uE010(\d+)\uE011/g, (m, i) => u.esc(L360.Math.text(ct[Number(i)].tex)));
      return `<mc:AlternateContent ${MC}><mc:Choice xmlns:a14="http://schemas.microsoft.com/office/drawing/2010/main" Requires="a14">${goc}</mc:Choice><mc:Fallback>${du}</mc:Fallback></mc:AlternateContent>`;
    });
  }

  /* ---------- Khung ảnh: chữ nhật, bo góc, cửa vòm, tròn; viền và bóng nằm ngay trên ảnh ---------- */
  function khungAnh(xml) {
    return xml.replace(/<p:pic>[\s\S]*?<\/p:pic>/g, (pic) => {
      const m = pic.match(/descr="L360F\|(\w+)\|([\d.]+)\|([0-9A-F]{6})\|(\d)\|([\d.]+)\|([^"]*)"/);
      if (!m) return pic;
      const geo = { chu: '<a:prstGeom prst="rect"><a:avLst/></a:prstGeom>', vom: '<a:prstGeom prst="round2SameRect"><a:avLst><a:gd name="adj1" fmla="val 50000"/><a:gd name="adj2" fmla="val 0"/></a:avLst></a:prstGeom>', tron: '<a:prstGeom prst="ellipse"><a:avLst/></a:prstGeom>', bo: `<a:prstGeom prst="roundRect"><a:avLst><a:gd name="adj" fmla="val ${Math.round(Number(m[5]) * 100000)}"/></a:avLst></a:prstGeom>` }[m[1]] || '<a:prstGeom prst="rect"><a:avLst/></a:prstGeom>';
      const ln = Number(m[2]) ? `<a:ln w="${Math.round(Number(m[2]) * 12700)}"><a:solidFill><a:srgbClr val="${m[3]}"/></a:solidFill><a:miter lim="800000"/></a:ln>` : "";
      const sh = m[4] === "1" ? '<a:effectLst><a:outerShdw blurRad="114300" dist="31750" dir="5400000" algn="t" rotWithShape="0"><a:srgbClr val="1A1430"><a:alpha val="24000"/></a:srgbClr></a:outerShdw></a:effectLst>' : "";
      return pic.replace(m[0], `descr="${m[6]}"`).replace(/<a:prstGeom prst="rect">\s*<a:avLst\/>\s*<\/a:prstGeom>/, geo + ln + sh);
    });
  }

  /* ---------- Hiệu ứng theo tên ---------- */
  const VAI = /^(?:([AZ])(\d+)|T(\d+)(?:s(\d+))?_(btnout|btn|fxok|fxno|fx|out|dem\d+|sau\d+|quay\d+))/;
  function vai(name) {
    const out = [];
    let t = name;
    for (;;) {
      const m = t.match(VAI);
      if (!m) return null;
      out.push(m[1] ? { k: "A", n: Number(m[2]), fx: m[1] === "A" ? "in" : "out" } : { k: "T", n: Number(m[3]), m: Number(m[4] || 0), fx: m[5] });
      t = t.slice(m[0].length);
      if (t[0] === "+") {
        t = t.slice(1);
        continue;
      }
      return t === "" || t[0] === "_" ? out : null;
    }
  }
  const SHAPE = /<p:(sp|pic|graphicFrame|cxnSp|grpSp)>\s*<p:nv(?:Sp|Pic|GraphicFrame|CxnSp|GrpSp)Pr>\s*<p:cNvPr id="(\d+)" name="([^"]*)"/g;
  const SND = { ok: { file: "l360-dung.wav", name: "dung.wav", rid: "rIdL360snd1" }, no: { file: "l360-sai.wav", name: "sai.wav", rid: "rIdL360snd2" } };
  function hieuUng(xml, loai, sounds) {
    const hinh = [];
    xml.replace(SHAPE, (m, kind, id, name, off) => {
      const end = xml.indexOf(`</p:${kind}>`, off);
      const x = xml.slice(off, end);
      const o = x.match(/<a:off x="(-?\d+)" y="(-?\d+)"\/>\s*<a:ext cx="(\d+)" cy="(\d+)"\/>/);
      const v = o ? o.slice(1).map((n) => Number(n) / 914400) : null;
      hinh.push({ kind, id, name, td: /<p:ph [^>]*type="(title|ctrTitle|sldNum)"/.test(x) || /<p:ph type="title"/.test(x), v: v && [v[0], v[1], v[0] + v[2], v[1] + v[3]] });
      return m;
    });
    const loaiHinh = {};
    hinh.forEach((h) => (loaiHinh[h.id] = h.kind));
    const bam = {}, nut = {}, chuoi = {};
    const cum = [], to = [];
    hinh.forEach((h) => {
      if (h.name.startsWith("Cap")) return;
      const r = vai(h.name);
      if (r) {
        const coT = r.some((x) => x.k === "T" && /^fx/.test(x.fx));
        r.forEach((x) => {
          if (x.k === "A") (bam[x.n] = bam[x.n] || []).push({ id: h.id, fx: x.fx === "in" && coT ? "hien" : x.fx });
          else {
            if (/^btn/.test(x.fx)) nut[x.n] = h.id;
            if (x.fx !== "btn") ((chuoi[x.n] = chuoi[x.n] || {})[x.m] = chuoi[x.n][x.m] || []).push({ id: h.id, fx: x.fx === "btnout" ? "out" : x.fx });
          }
        });
        return;
      }
      if (h.kind === "graphicFrame" || h.name.startsWith("Video") || h.td || !h.v) return;
      const [x0, y0, x1, y1] = h.v;
      if (loai !== "bia" && loai !== "muc" && (y1 <= 1.5 || y0 >= 7.1)) return; // đầu trang đứng yên
      if ((x1 - x0) * (y1 - y0) >= 0.3 * 13.333 * 7.5) return to.push(h);
      cum.push(h);
    });
    // Gom hình chồng lấn thành cụm, hiện lần lượt khi mở trang.
    const cha = cum.map((_, i) => i);
    const goc = (a) => { while (cha[a] !== a) (cha[a] = cha[cha[a]]), (a = cha[a]); return a; };
    for (let a = 0; a < cum.length; a++) for (let b = a + 1; b < cum.length; b++) {
      const A = cum[a].v, B = cum[b].v;
      if (Math.min(A[2], B[2]) - Math.max(A[0], B[0]) > 0.03 && Math.min(A[3], B[3]) - Math.max(A[1], B[1]) > 0.03) cha[goc(a)] = goc(b);
    }
    const nhom = {};
    cum.forEach((h, i) => (nhom[goc(i)] = nhom[goc(i)] || []).push(h));
    const lan = (to.length ? [to] : []).concat(Object.values(nhom).sort((p, q) => Math.round(Math.min(...p.map((h) => h.v[1])) / 0.35) - Math.round(Math.min(...q.map((h) => h.v[1])) / 0.35) || Math.min(...p.map((h) => h.v[0])) - Math.min(...q.map((h) => h.v[0]))));
    const nBam = Object.keys(bam).map(Number).sort((a, b) => a - b);
    const nNut = Object.keys(chuoi).map(Number).filter((k) => nut[k]).sort((a, b) => a - b);
    if (!lan.length && !nBam.length && !nNut.length) return { xml: "", snd: [] };

    let id = 2;
    const nid = () => ++id;
    const dem = {}, bld = [], snd = new Set();
    const grp = (sp) => {
      const g = (dem[sp] = dem[sp] == null ? 0 : dem[sp] + 1);
      if (loaiHinh[sp] === "sp") bld.push(`<p:bldP spid="${sp}" grpId="${g}" animBg="1"/>`);
      return g;
    };
    const tg = (sp) => `<p:tgtEl><p:spTgt spid="${sp}"/></p:tgtEl>`;
    const hien = (sp, v, tre) => `<p:set><p:cBhvr><p:cTn id="${nid()}" dur="1" fill="hold"><p:stCondLst><p:cond delay="${tre || 0}"/></p:stCondLst></p:cTn>${tg(sp)}<p:attrNameLst><p:attrName>style.visibility</p:attrName></p:attrNameLst></p:cBhvr><p:to><p:strVal val="${v}"/></p:to></p:set>`;
    const mo = (sp, d, kieu, dur) => `<p:animEffect transition="${d}" filter="${kieu}"><p:cBhvr><p:cTn id="${nid()}" dur="${dur}"/>${tg(sp)}</p:cBhvr></p:animEffect>`;
    const chay = (sp, attr, a, b, dur, them) => `<p:anim calcmode="lin" valueType="num"><p:cBhvr><p:cTn id="${nid()}" dur="${dur}"${them || ""} fill="hold"/>${tg(sp)}<p:attrNameLst><p:attrName>${attr}</p:attrName></p:attrNameLst></p:cBhvr><p:tavLst><p:tav tm="0"><p:val><p:strVal val="${a}"/></p:val></p:tav><p:tav tm="100000"><p:val><p:strVal val="${b}"/></p:val></p:tav></p:tavLst></p:anim>`;
    const tieng = (k) => {
      if (!sounds[k]) return "";
      snd.add(k);
      return `<p:subTnLst><p:audio><p:cMediaNode vol="80000" showWhenStopped="0"><p:cTn id="${nid()}" display="0" masterRel="sameClick"><p:stCondLst><p:cond delay="0"/></p:stCondLst></p:cTn><p:tgtEl><p:sndTgt r:embed="${SND[k].rid}" name="${SND[k].name}"/></p:tgtEl></p:cMediaNode></p:audio></p:subTnLst>`;
    };
    const dau = (preset, lop, sub, sp, node, tre) => `<p:par><p:cTn id="${nid()}" presetID="${preset}" presetClass="${lop}" presetSubtype="${sub}" fill="hold" grpId="${grp(sp)}" nodeType="${node}"><p:stCondLst><p:cond delay="${tre || 0}"/></p:stCondLst><p:childTnLst>`;
    const het = (k) => `</p:childTnLst>${k ? tieng(k) : ""}</p:cTn></p:par>`;
    const fx = (e, node, tre) => {
      const sp = e.id;
      if (e.fx === "hien") return dau(1, "entr", 0, sp, node, tre) + hien(sp, "visible") + het();
      if (/^sau/.test(e.fx)) return dau(1, "entr", 0, sp, node, Number(e.fx.slice(3))) + hien(sp, "visible") + het();
      if (/^dem/.test(e.fx)) {
        const ms = Number(e.fx.slice(3));
        return dau(22, "exit", 2, sp, node, tre) + mo(sp, "out", "wipe(right)", ms) + hien(sp, "hidden", ms - 1) + het();
      }
      if (/^quay/.test(e.fx)) return dau(8, "emph", 0, sp, node, tre) + `<p:animRot by="${Number(e.fx.slice(4)) * 60000}"><p:cBhvr><p:cTn id="${nid()}" dur="3400" decel="85000" fill="hold"/>${tg(sp)}<p:attrNameLst><p:attrName>r</p:attrName></p:attrNameLst></p:cBhvr></p:animRot>` + het();
      if (e.fx === "out") return dau(42, "exit", 0, sp, node, tre) + mo(sp, "out", "fade", 400) + chay(sp, "ppt_y", "#ppt_y", "#ppt_y+0.05", 400, ' accel="100000"') + hien(sp, "hidden", 399) + het();
      return dau(42, "entr", 0, sp, node, tre) + hien(sp, "visible") + mo(sp, "in", "fade", e.d || 450) + chay(sp, "ppt_x", "#ppt_x", "#ppt_x", e.d || 450) + chay(sp, "ppt_y", "#ppt_y+0.05", "#ppt_y", e.d || 450, ' decel="100000"') + het(e.fx === "fxok" ? "ok" : e.fx === "fxno" ? "no" : "");
    };
    const mot = (ds) => {
      const co = {};
      return ds.map((e, i) => {
        const k = (e.fx === "fxok" || e.fx === "fxno") && co[e.fx] ? Object.assign({}, e, { fx: "fx" }) : e;
        co[e.fx] = 1;
        return fx(k, i ? "withEffect" : "clickEffect");
      }).join("");
    };
    const khoi = (ds, batDau) => `<p:par><p:cTn id="${nid()}" fill="hold"><p:stCondLst><p:cond delay="${batDau}"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="${nid()}" fill="hold"><p:stCondLst><p:cond delay="0"/></p:stCondLst><p:childTnLst>${mot(ds)}</p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par>`;
    let chinh = "";
    if (lan.length) {
      const buoc = Math.min(180, Math.floor(1800 / lan.length));
      const e = lan.map((g, i) => g.map((h) => fx({ id: h.id, fx: "in", d: 500 }, "withEffect", i * buoc)).join("")).join("");
      chinh += `<p:par><p:cTn id="${nid()}" fill="hold"><p:stCondLst><p:cond delay="indefinite"/><p:cond evt="onBegin" delay="0"><p:tn val="2"/></p:cond></p:stCondLst><p:childTnLst><p:par><p:cTn id="${nid()}" fill="hold"><p:stCondLst><p:cond delay="0"/></p:stCondLst><p:childTnLst>${e}</p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par>`;
    }
    nBam.forEach((n) => (chinh += khoi(bam[n], "indefinite")));
    let than = chinh ? `<p:seq concurrent="1" nextAc="seek"><p:cTn id="2" dur="indefinite" nodeType="mainSeq"><p:childTnLst>${chinh}</p:childTnLst></p:cTn><p:prevCondLst><p:cond evt="onPrev" delay="0"><p:tgtEl><p:sldTgt/></p:tgtEl></p:cond></p:prevCondLst><p:nextCondLst><p:cond evt="onNext" delay="0"><p:tgtEl><p:sldTgt/></p:tgtEl></p:cond></p:nextCondLst></p:seq>` : "";
    nNut.forEach((k) => {
      const b = tg(nut[k]);
      const m = Object.keys(chuoi[k]).map(Number).sort((a, c) => a - c);
      than += `<p:seq concurrent="1" nextAc="seek"><p:cTn id="${nid()}" restart="whenNotActive" fill="hold" evtFilter="cancelBubble" nodeType="interactiveSeq"><p:stCondLst><p:cond evt="onClick" delay="0">${b}</p:cond></p:stCondLst><p:endSync evt="end" delay="0"><p:rtn val="all"/></p:endSync><p:childTnLst>${m.map((x, i) => khoi(chuoi[k][x], i ? "indefinite" : "0")).join("")}</p:childTnLst></p:cTn><p:nextCondLst><p:cond evt="onClick" delay="0">${b}</p:cond></p:nextCondLst></p:seq>`;
    });
    return { xml: `<p:timing><p:tnLst><p:par><p:cTn id="1" dur="indefinite" restart="never" nodeType="tmRoot"><p:childTnLst>${than}</p:childTnLst></p:cTn></p:par></p:tnLst>${bld.length ? `<p:bldLst>${bld.join("")}</p:bldLst>` : ""}</p:timing>`, snd: [...snd] };
  }
  const CHUYEN = { bia: '<p:transition spd="slow"><p:fade/></p:transition>', muc: '<p:transition spd="med"><p:push dir="u"/></p:transition>' };

  async function gopAnh(zip) {
    const seen = {}, doi = {};
    for (const f of Object.keys(zip.files).filter((x) => /^ppt\/media\/.+\.(png|jpe?g|gif)$/i.test(x))) {
      const d = await zip.file(f).async("uint8array");
      let h = 2166136261 ^ d.length;
      const step = Math.max(1, Math.floor(d.length / 20000));
      for (let i = 0; i < d.length; i += step) h = Math.imul(h ^ d[i], 16777619);
      const k = `${d.length}|${h >>> 0}|${f.split(".").pop().toLowerCase()}`;
      if (seen[k]) (doi[f.replace("ppt/", "../")] = seen[k].replace("ppt/", "../")), zip.remove(f);
      else seen[k] = f;
    }
    if (!Object.keys(doi).length) return;
    for (const f of Object.keys(zip.files).filter((x) => /^ppt\/(slides|slideLayouts|slideMasters)\/_rels\/.+\.rels$/.test(x))) {
      const x = await zip.file(f).async("string");
      const y = x.replace(/Target="(\.\.\/media\/[^"]+)"/g, (m, t) => (doi[t] ? `Target="${doi[t]}"` : m));
      if (y !== x) zip.file(f, y);
    }
  }
  async function amThanh() {
    const out = {};
    await Promise.all(Object.entries({ ok: "assets/sound/dung.wav", no: "assets/sound/sai.wav" }).map(async ([k, src]) => {
      try {
        const r = await fetch(src);
        if (r.ok) out[k] = await r.arrayBuffer();
      } catch (e) {}
    }));
    return out;
  }
  async function hauKi(buf, D, opt = {}) {
    const zip = await window.JSZip.loadAsync(buf);
    await gopAnh(zip);
    const sounds = opt.sounds || {}, dung = new Set();
    const files = Object.keys(zip.files).filter((f) => /^ppt\/slides\/slide\d+\.xml$/.test(f)).sort((a, b) => Number(a.match(/(\d+)\.xml$/)[1]) - Number(b.match(/(\d+)\.xml$/)[1]));
    let tong = 0;
    for (const f of files) {
      const no = Number(f.match(/(\d+)\.xml$/)[1]);
      let xml = await zip.file(f).async("string");
      let n = 0;
      xml = xml.replace(/<p:cNvPr id="\d+"/g, () => `<p:cNvPr id="${++n}"`);
      xml = xml.replace(/<a:p>[\s\S]*?<\/a:p>/g, (q) => { let i = 0; return q.replace(/<a:pPr(?:\s[^>]*)?(?:\/>|>[\s\S]*?<\/a:pPr>)/g, (m, o) => (i++ === 0 && o === 5 ? m : "")); });
      xml = xml.replace(/<p:ph\s[^>]*type="title"[^>]*\/>/g, '<p:ph type="title"/>');
      xml = khungAnh(xml);
      const td = D.td[no - 1];
      if (td) xml = xml.replace(/<p:sp>(?:(?!<\/p:sp>)[\s\S])*?<p:ph [^>]*type="title"[\s\S]*?<\/p:sp>/, (sp) => {
        const xf = `<a:xfrm><a:off x="${EM(td.x)}" y="${EM(td.y)}"/><a:ext cx="${EM(td.w)}" cy="${EM(td.h)}"/></a:xfrm>`;
        return /<a:xfrm[\s\S]*?<\/a:xfrm>/.test(sp) ? sp.replace(/<a:xfrm[\s\S]*?<\/a:xfrm>/, xf) : sp.replace(/<p:spPr>/, `<p:spPr>${xf}`).replace(/<p:spPr\/>/, `<p:spPr>${xf}</p:spPr>`);
      });
      const loai = D.loai[no - 1] || "sang";
      const h = hieuUng(xml, loai, sounds);
      if (h.xml) tong++;
      if (h.snd.length) {
        const rf = `ppt/slides/_rels/slide${no}.xml.rels`;
        let rels = zip.file(rf) ? await zip.file(rf).async("string") : '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"></Relationships>';
        h.snd.forEach((k) => {
          dung.add(k);
          if (rels.indexOf(`Id="${SND[k].rid}"`) < 0) rels = rels.replace("</Relationships>", `<Relationship Id="${SND[k].rid}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/audio" Target="../media/${SND[k].file}"/></Relationships>`);
        });
        zip.file(rf, rels);
      }
      xml = congThuc(xml, D.ct, { n: 5000 }, D.HEAD === "Cambria" ? "Cambria" : D.HEAD);
      xml = xml.replace(/<\/p:clrMapOvr>/, `</p:clrMapOvr>${CHUYEN[loai] || '<p:transition spd="med"><p:fade/></p:transition>'}${h.xml}`);
      zip.file(f, xml);
    }
    if (dung.size) {
      dung.forEach((k) => zip.file(`ppt/media/${SND[k].file}`, sounds[k]));
      const ct = "[Content_Types].xml";
      let x = await zip.file(ct).async("string");
      if (!/Extension="wav"/i.test(x)) x = x.replace(/<Types([^>]*)>/, `<Types$1><Default Extension="wav" ContentType="audio/wav"/>`);
      zip.file(ct, x);
    }
    for (const f of Object.keys(zip.files).filter((x) => /^ppt\/slideLayouts\/slideLayout\d+\.xml$/.test(x))) {
      const x = await zip.file(f).async("string"), y = x.replace(/<p:ph\s[^>]*type="title"[^>]*\/>/g, '<p:ph type="title"/>');
      if (y !== x) zip.file(f, y);
    }
    // Bảng màu của tệp theo màu của bài: thêm hình mới trong PowerPoint vẫn cùng tông.
    for (const f of Object.keys(zip.files).filter((x) => /^ppt\/theme\/theme\d+\.xml$/.test(x))) {
      let x = await zip.file(f).async("string");
      const M = { dk2: D.T.DARK, lt2: D.T.SOFT, accent1: D.T.MAIN, accent2: D.T.GOLD, accent3: D.T.CAM, accent4: D.T.THEM, accent5: D.T.DARK, accent6: D.T.OK };
      Object.keys(M).forEach((k) => (x = x.replace(new RegExp(`<a:${k}>[\\s\\S]*?</a:${k}>`), `<a:${k}><a:srgbClr val="${M[k]}"/></a:${k}>`)));
      zip.file(f, x);
    }
    Object.keys(zip.files).forEach((k) => zip.files[k].dir && delete zip.files[k]);
    return { blob: await zip.generateAsync({ type: "blob", mimeType: "application/vnd.openxmlformats-officedocument.presentationml.presentation", compression: "DEFLATE" }), total: tong };
  }
  Object.assign(L360.PX, { hauKi, amThanh, hieuUng, congThucXml: congThuc });
})();
