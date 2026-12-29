/* Nghiệp vụ đề kiểm tra: ma trận (từ mẫu), đếm câu sẵn có theo ô, chọn câu tự động, dựng đề, tạo nhiều mã đề tương đương,
   kiểm tra chất lượng. Dùng ở Tạo đề và Kho đề. */
(function () {
  const L360 = window.L360;
  const u = L360.u;
  const NH = () => L360.NH;
  const DE = {};
  const FIXED = /(cả\s+[A-D]\s*(,|và)|tất cả (các )?(đáp án|phương án|ý)|cả (ba|bốn|hai) (đáp án|phương án)|không có (đáp án|phương án) nào)/i;

  DE.levels = (scheme) => NH().T.by.scheme[scheme || "3m"].items;
  DE.cellKey = (ri, pi, lv) => `${ri}|${pi}|${lv}`;
  // Ma trận mới từ mẫu và danh sách chủ đề.
  DE.fromTemplate = (tpl, sh, cds) => {
    const parts = (tpl.parts || []).map((p) => ({ dang: p.dang, ten: p.ten, diemCau: p.diemCau, diem: p.diem, soCau: p.soCau || (p.diemCau ? Math.round(p.diem / p.diemCau) : 0) }));
    return {
      ten: "",
      mon: sh.mon,
      lop: sh.lop,
      tpl: tpl.id,
      loai: tpl.loai,
      canCu: tpl.canCu || "",
      scheme: tpl.scheme || "3m",
      tg: tpl.tg,
      tongDiem: tpl.tongDiem || 10,
      mucTieu: tpl.mucTieu || null,
      parts,
      rows: (cds || []).map((id) => {
        const c = (sh.cd || []).find((x) => x.id === id) || { id, ten: id, yc: [] };
        return { cd: c.id, ten: c.ten, nd: "", cells: {}, yc: (c.yc || []).map((y) => y.t), nl: "", ghiChu: "" };
      })
    };
  };
  const allowed = (q, draft) => q._st === "duyet" || (draft && ["ai", "cho", "cxm", "sua"].includes(q._st));
  // Đề có hai phần cùng dạng (Đọc hiểu, Viết): câu nào gần điểm mỗi câu của phần nào thì thuộc phần ấy, một câu không tính cho cả hai phần.
  const hopPhan = (q, part, mt) => {
    const cung = mt.parts.filter((x) => x.dang === part.dang && x.diemCau);
    return cung.length < 2 || !q.diem || cung.reduce((a, b) => (Math.abs(b.diemCau - q.diem) <= Math.abs(a.diemCau - q.diem) ? b : a)) === part;
  };
  // Các câu phù hợp một ô ma trận. tuDong: máy tự chọn thì xét cả hợp phần; thầy cô chọn tay vẫn thấy đủ câu.
  DE.candidates = (sh, mt, ri, pi, lv, { draft, tuDong } = {}) => {
    const row = mt.rows[ri], part = mt.parts[pi];
    if (!row || !part) return [];
    return sh.q.filter((q) => q.cd === row.cd && q.dang === part.dang && NH().mdGroup(q.md, mt.scheme) === lv && allowed(q, draft) && !(q.nguon && (q.nguon.loai === "han-che" || q.nguon.xm === "khong-dat")) && (!tuDong || hopPhan(q, part, mt)));
  };
  DE.availability = (sh, mt, opt) => {
    const out = {};
    mt.rows.forEach((r, ri) => mt.parts.forEach((p, pi) => DE.levels(mt.scheme).forEach((l) => (out[DE.cellKey(ri, pi, l.id)] = DE.candidates(sh, mt, ri, pi, l.id, Object.assign({ tuDong: 1 }, opt)).length))));
    return out;
  };
  // Phân bổ tự động: số câu mỗi phần chia đều các chủ đề, tỉ lệ mức độ theo mục tiêu; ưu tiên ô có câu trong ngân hàng.
  DE.autoDistribute = (mt, avail) => {
    const lvs = DE.levels(mt.scheme);
    const target = mt.mucTieu || Object.fromEntries(lvs.map((l, i) => [l.id, [40, 30, 30, 0][i] || 0]));
    mt.rows.forEach((r) => (r.cells = {}));
    const nR = mt.rows.length;
    if (!nR) return mt;
    mt.parts.forEach((p, pi) => {
      const n = p.soCau || (p.diemCau ? Math.round((p.diem || 0) / p.diemCau) : 0);
      if (!n) return;
      // số câu theo mức độ
      const tot = lvs.reduce((a, l) => a + (target[l.id] || 0), 0) || 1;
      let byLv = lvs.map((l) => Math.floor((n * (target[l.id] || 0)) / tot));
      let rem = n - byLv.reduce((a, b) => a + b, 0);
      const order = lvs.map((l, i) => i).sort((a, b) => (target[lvs[b].id] || 0) - (target[lvs[a].id] || 0));
      for (let k = 0; rem > 0; k++, rem--) byLv[order[k % order.length]]++;
      // Tự luận: dồn về mức hiểu – vận dụng.
      if (p.dang === "essay" && n <= 3) byLv = lvs.map((l, i) => (i === lvs.length - 1 ? Math.ceil(n / 2) : i === lvs.length - 2 ? Math.floor(n / 2) : 0));
      byLv.forEach((cnt, li) => {
        const lv = lvs[li].id;
        for (let k = 0; k < cnt; k++) {
          // chọn chủ đề còn ít câu nhất mà còn câu trong ngân hàng
          let best = -1, bestScore = Infinity;
          mt.rows.forEach((r, ri) => {
            const have = Number(r.cells[`${pi}|${lv}`] || 0);
            const av = avail ? avail[DE.cellKey(ri, pi, lv)] || 0 : 99;
            const load = Object.values(r.cells).reduce((a, b) => a + Number(b || 0), 0);
            const score = (av > have ? 0 : 1000) + have * 10 + load;
            if (score < bestScore) (bestScore = score), (best = ri);
          });
          if (best >= 0) mt.rows[best].cells[`${pi}|${lv}`] = Number(mt.rows[best].cells[`${pi}|${lv}`] || 0) + 1;
        }
      });
    });
    return mt;
  };
  // Kiểm tra ma trận.
  DE.checkMatrix = (mt, avail) => {
    const out = [];
    const X = L360.NHX;
    const t = X.matrixTotals(mt);
    const lvs = DE.levels(mt.scheme);
    if (!mt.rows.length) out.push({ lv: "err", msg: "Chưa chọn chủ đề nào." });
    if (!mt.parts.length) out.push({ lv: "err", msg: "Chưa có phần nào (dạng câu, điểm mỗi câu)." });
    if (Math.abs(t.pts - (mt.tongDiem || 10)) > 1e-6) out.push({ lv: "err", msg: `Tổng điểm ${X.fmtPts(t.pts)} chưa bằng ${X.fmtPts(mt.tongDiem || 10)}.` });
    mt.parts.forEach((p, pi) => {
      const pts = t.byPartPts[pi] || 0;
      if (p.diem != null && Math.abs(pts - p.diem) > 1e-6) out.push({ lv: "warn", msg: `${p.ten}: ${X.fmtPts(pts)} điểm, mẫu đặt ${X.fmtPts(p.diem)} điểm.` });
      if (p.soCau && (t.byPart[pi] || 0) !== p.soCau) out.push({ lv: "warn", msg: `${p.ten}: ${t.byPart[pi] || 0} câu, mẫu đặt ${p.soCau} câu.` });
    });
    if (mt.mucTieu) lvs.forEach((l) => {
      const want = mt.mucTieu[l.id];
      if (want == null) return;
      const have = t.byLvPct[l.id] || 0;
      if (Math.abs(have - want) > 5) out.push({ lv: "warn", msg: `Mức “${l.name}”: ${have}% điểm, mục tiêu khoảng ${want}%.` });
    });
    mt.rows.forEach((r, ri) => {
      if (!t.byRow[ri] || !t.byRow[ri].n) out.push({ lv: "warn", msg: `Chủ đề “${r.ten}” chưa có câu nào trong ma trận (nội dung bị bỏ sót?).` });
    });
    if (avail) {
      let lack = 0, none = 0;
      mt.rows.forEach((r, ri) =>
        mt.parts.forEach((p, pi) =>
          lvs.forEach((l) => {
            const need = Number(r.cells[`${pi}|${l.id}`] || 0);
            const av = avail[DE.cellKey(ri, pi, l.id)] || 0;
            if (need && !av) none++;
            else if (need > av) lack++;
          })
        )
      );
      if (none || lack) out.push({ lv: "warn", msg: `Ngân hàng chưa đủ câu cho ${none + lack} ô ma trận (${none} ô không có câu nào) – có thể bật dùng câu chưa kiểm duyệt, thêm câu, hoặc nhờ AI đề xuất.` });
    }
    return out;
  };
  // Chọn câu tự động cho mọi ô (giữ các câu đã chọn tay còn hợp lệ).
  DE.autoPick = (sh, mt, picks, { draft, seed = 1 } = {}) => {
    const used = new Set();
    const out = {};
    const lvs = DE.levels(mt.scheme);
    Object.values(picks || {}).forEach((arr) => arr.forEach((id) => used.add(id)));
    mt.rows.forEach((r, ri) =>
      mt.parts.forEach((p, pi) =>
        lvs.forEach((l) => {
          const need = Number(r.cells[`${pi}|${l.id}`] || 0);
          if (!need) return;
          const k = DE.cellKey(ri, pi, l.id);
          const cand = DE.candidates(sh, mt, ri, pi, l.id, { draft, tuDong: 1 });
          const keep = (picks && picks[k] ? picks[k] : []).filter((id) => cand.some((q) => q.id === id)).slice(0, need);
          const rest = u
            .shuffle(cand.filter((q) => !used.has(q.id) && !keep.includes(q.id)), seed + k)
            .sort((a, b) => (b._st === "duyet") - (a._st === "duyet"));
          const chosen = keep.slice();
          // tránh câu quá giống câu đã chọn
          for (const q of rest) {
            if (chosen.length >= need) break;
            const all = Object.values(out).flat().concat(chosen).map((id) => sh.q.find((x) => x.id === id)).filter(Boolean);
            if (all.some((x) => NH().sim(x, q) > 0.75)) continue;
            chosen.push(q.id);
          }
          chosen.forEach((id) => used.add(id));
          out[k] = chosen;
        })
      )
    );
    return out;
  };
  // Dựng đề gốc (các phần theo thứ tự của ma trận) từ các ô đã chọn câu.
  DE.baseExam = (sh, mt, picks, extra = []) => {
    const lvs = DE.levels(mt.scheme);
    const parts = mt.parts.map((p, pi) => ({ ten: p.ten, dang: p.dang, diemCau: p.diemCau, items: [] }));
    mt.parts.forEach((p, pi) =>
      lvs.forEach((l) =>
        mt.rows.forEach((r, ri) =>
          (picks[DE.cellKey(ri, pi, l.id)] || []).forEach((id) => {
            const q0 = sh.q.find((x) => x.id === id);
            if (!q0) return;
            const q = Object.assign({}, q0, { diem: p.diemCau != null ? p.diemCau : q0.diem });
            parts[pi].items.push({ q, tl: q.tl ? Object.assign({ _key: sh.mon + sh.lop + q.tl }, sh.tl[q.tl]) : null, cell: DE.cellKey(ri, pi, l.id) });
          })
        )
      )
    );
    extra.forEach((x) => {
      let part = parts.find((p) => p.dang === x.q.dang);
      if (!part) parts.push((part = { ten: `Phần ${["I", "II", "III", "IV", "V", "VI"][parts.length] || parts.length + 1}. ${NH().name("dang", x.q.dang)}`, dang: x.q.dang, items: [] }));
      part.items.push({ q: Object.assign({}, x.q), tl: x.tl, cell: "extra" });
    });
    // Câu cùng tư liệu đứng liền nhau.
    parts.forEach((p) => {
      const groups = [];
      p.items.forEach((it) => {
        const g = it.tl ? groups.find((x) => x.key === it.tl._key) : null;
        if (g) g.items.push(it);
        else groups.push({ key: it.tl ? it.tl._key : Math.random(), items: [it] });
      });
      p.items = groups.flatMap((g) => g.items);
    });
    return { parts };
  };
  // Nhiều mã đề: đảo câu (theo nhóm tư liệu), đảo phương án; chế độ “tương đương” thay câu cùng ô ma trận khi ngân hàng đủ.
  DE.versions = (sh, mt, picks, base, { n = 1, start = 101, mode = "shuffle", shuffleQ = true, shuffleOpt = true, draft } = {}) => {
    const out = [];
    const usedBy = {};
    for (let v = 0; v < n; v++) {
      const code = String(start + v);
      const R = u.hash("v" + code);
      let parts = base.parts.map((p) => ({ ten: p.ten, dang: p.dang, items: p.items.map((it) => Object.assign({}, it)) }));
      if (mode === "equiv" && v > 0) {
        parts.forEach((p) =>
          p.items.forEach((it, idx) => {
            if (!it.cell || it.cell === "extra") return;
            const [ri, pi, lv] = it.cell.split("|");
            const cand = DE.candidates(sh, mt, +ri, +pi, lv, { draft }).filter((q) => !(usedBy[it.cell] || []).includes(q.id) && !p.items.some((x) => x.q.id === q.id));
            if (!cand.length) return (it.reused = true);
            const q0 = u.shuffle(cand, R + idx)[0];
            p.items[idx] = { q: Object.assign({}, q0, { diem: it.q.diem }), tl: q0.tl ? Object.assign({ _key: sh.mon + sh.lop + q0.tl }, sh.tl[q0.tl]) : null, cell: it.cell };
          })
        );
      }
      parts.forEach((p) => p.items.forEach((it) => it.cell && (usedBy[it.cell] = (usedBy[it.cell] || []).concat(it.q.id))));
      if (shuffleQ) {
        parts = parts.map((p) => {
          const groups = [];
          p.items.forEach((it) => {
            const g = it.tl ? groups.find((x) => x.key === it.tl._key) : null;
            if (g) g.items.push(it);
            else groups.push({ key: it.tl ? it.tl._key : "q" + it.q.id, items: [it] });
          });
          return Object.assign({}, p, { items: u.shuffle(groups, R + p.ten).flatMap((g) => g.items) });
        });
      }
      parts.forEach((p) =>
        p.items.forEach((it, j) => {
          const q = it.q;
          if ((q.dang === "mcq" || q.dang === "multi") && shuffleOpt && !(q.pa || []).some((x) => FIXED.test(NH().plain(x)))) it.perm = u.shuffle([...Array((q.pa || []).length).keys()], R + q.id + j);
          else it.perm = [...Array((q.pa || []).length).keys()];
        })
      );
      out.push({ code, parts });
    }
    return out;
  };
  // Mức tương đương giữa các mã đề.
  DE.equivReport = (versions, scheme) => {
    const lvs = DE.levels(scheme || "3m");
    const ids0 = new Set(versions[0] ? versions[0].parts.flatMap((p) => p.items.map((it) => it.q.id)) : []);
    return versions.map((v) => {
      const items = v.parts.flatMap((p) => p.items);
      const pts = items.reduce((a, it) => a + Number(it.q.diem || 0), 0);
      const byLv = Object.fromEntries(lvs.map((l) => [l.id, items.filter((it) => NH().mdGroup(it.q.md, scheme) === l.id).length]));
      const dk = items.length ? Math.round((items.reduce((a, it) => a + Number(it.q.dk || 0), 0) / items.length) * 100) / 100 : 0;
      const same = items.filter((it) => ids0.has(it.q.id)).length;
      return { code: v.code, n: items.length, pts: Math.round(pts * 100) / 100, byLv, dk, overlap: items.length ? Math.round((same / items.length) * 100) : 0, reused: items.filter((it) => it.reused).length };
    });
  };
  // Kiểm tra chất lượng đề (kiểm tra tự động – không thay thẩm định chuyên môn).
  DE.checkExam = async (ex, versions, mt, info, { draft } = {}) => {
    const out = [];
    const X = L360.NHX;
    const items = versions[0].parts.flatMap((p) => p.items);
    const pts = items.reduce((a, it) => a + Number(it.q.diem || 0), 0);
    const ok = (msg) => out.push({ lv: "ok", msg });
    const err = (msg) => out.push({ lv: "err", msg });
    const warn = (msg) => out.push({ lv: "warn", msg });
    if (!items.length) err("Đề chưa có câu hỏi nào.");
    Math.abs(pts - (info.tongDiem || 10)) < 1e-6 ? ok(`Tổng điểm ${X.fmtPts(pts)} đúng bằng ${X.fmtPts(info.tongDiem || 10)}.`) : err(`Tổng điểm ${X.fmtPts(pts)} khác ${X.fmtPts(info.tongDiem || 10)}.`);
    if (mt) {
      const need = X.matrixTotals(mt).n;
      const have = items.filter((it) => it.cell !== "extra").length;
      need === have ? ok(`Đủ ${need} câu theo ma trận.`) : err(`Ma trận cần ${need} câu, đề mới có ${have} câu (thiếu câu cho một số ô).`);
    }
    const mins = Math.round(items.reduce((a, it) => a + Number(it.q.tg || 0), 0) / 60);
    if (info.tg) {
      if (mins > info.tg * 1.1) warn(`Thời gian làm bài dự kiến khoảng ${mins} phút – vượt ${info.tg} phút.`);
      else if (mins < info.tg * 0.5) warn(`Thời gian làm bài dự kiến khoảng ${mins} phút – ngắn so với ${info.tg} phút.`);
      else ok(`Thời gian làm bài dự kiến khoảng ${mins} phút (đề ${info.tg} phút).`);
    }
    if (mt && mt.mucTieu) {
      const lvs = DE.levels(mt.scheme);
      const byLv = {};
      items.forEach((it) => (byLv[NH().mdGroup(it.q.md, mt.scheme)] = (byLv[NH().mdGroup(it.q.md, mt.scheme)] || 0) + Number(it.q.diem || 0)));
      const txt = lvs.map((l) => `${l.name} ${pts ? Math.round(((byLv[l.id] || 0) / pts) * 100) : 0}%`).join(", ");
      const off = lvs.filter((l) => mt.mucTieu[l.id] != null && Math.abs((pts ? ((byLv[l.id] || 0) / pts) * 100 : 0) - mt.mucTieu[l.id]) > 5);
      off.length ? warn(`Tỉ lệ mức độ: ${txt} – lệch mục tiêu.`) : ok(`Tỉ lệ mức độ: ${txt}.`);
    }
    if (mt) {
      const miss = mt.rows.filter((r) => !items.some((it) => it.q.cd === r.cd));
      miss.length ? warn(`Chủ đề chưa có câu trong đề: ${miss.map((r) => r.ten).join("; ")}.`) : ok(`Đề phủ đủ ${mt.rows.length} chủ đề của ma trận.`);
    }
    const ids = items.map((it) => it.q.id);
    const dupId = ids.filter((id, i) => ids.indexOf(id) !== i);
    if (dupId.length) err(`Có ${dupId.length} câu bị lặp lại trong đề.`);
    const near = [];
    for (let i = 0; i < items.length; i++) for (let j = i + 1; j < items.length; j++) if (items[i].q.id !== items[j].q.id && NH().sim(items[i].q, items[j].q) > 0.75) near.push(`câu ${i + 1} – câu ${j + 1}`);
    near.length ? warn(`Câu có nội dung gần giống nhau: ${near.slice(0, 6).join(", ")}.`) : ok("Không có câu trùng hoặc gần giống nhau.");
    const bad = items.map((it, i) => ({ i, e: NH().validateQ(it.q).filter((x) => x.lv === "err") })).filter((x) => x.e.length);
    bad.length ? err(`Câu thiếu hoặc sai đáp án / hướng dẫn chấm: ${bad.map((x) => `câu ${x.i + 1} (${x.e.map((e) => e.msg).join(", ")})`).join("; ")}.`) : ok("Mọi câu đều có đáp án (tự luận có hướng dẫn chấm), đáp án nhất quán với phương án.");
    const wrongScope = items.filter((it) => it.q.mon !== info.mon || Number(it.q.lop) !== Number(info.lop));
    if (wrongScope.length) warn(`${wrongScope.length} câu thuộc môn/lớp khác với đề – kiểm tra mức độ phù hợp chương trình.`);
    else ok(`Mọi câu thuộc ${NH().subjName(info.mon, info.lop)} lớp ${info.lop} (CT GDPT 2018).`);
    const unrev = items.filter((it) => it.q._st !== "duyet");
    if (unrev.length) (draft ? warn : err)(`${unrev.length}/${items.length} câu chưa kiểm duyệt (AI đề xuất / chờ duyệt) – đề chỉ là bản nháp cho tới khi tổ chuyên môn duyệt.`);
    else ok("Mọi câu đã được kiểm duyệt.");
    const restricted = items.filter((it) => it.q.nguon && (it.q.nguon.loai === "han-che" || it.q.nguon.loai === "tham-khao" || it.q.nguon.xm === "khong-dat"));
    if (restricted.length) err(`${restricted.length} câu có nguồn hạn chế / chỉ tham khảo – không dùng trong đề chính thức.`);
    const txt = items.map((it) => [it.q.de, ...(it.q.pa || []).flat(), it.q.lg, it.q.hdc].join(" ")).join(" ");
    const sp = await NH().spell(txt);
    sp.length ? warn(`Có thể sai chính tả: ${sp.slice(0, 12).join(", ")}.`) : ok("Không thấy âm tiết sai chính tả (kiểm tra theo từ điển âm tiết tiếng Việt).");
    const layout = items.filter((it) => NH().validateQ(it.q).some((x) => /khoảng trắng|ngoặc/.test(x.msg)));
    if (layout.length) warn(`Lỗi trình bày (khoảng trắng thừa, ngoặc chưa cân) ở ${layout.length} câu.`);
    if (versions.length > 1) {
      const rep = DE.equivReport(versions, mt && mt.scheme);
      const ptsSet = new Set(rep.map((r) => r.pts));
      ptsSet.size === 1 ? ok(`${versions.length} mã đề cùng tổng điểm, cùng số câu theo mức độ.`) : err("Các mã đề có tổng điểm khác nhau.");
      const reused = rep.reduce((a, r) => a + r.reused, 0);
      if (reused) warn(`Ngân hàng chưa đủ câu tương đương: ${reused} lượt dùng lại câu của mã đề khác.`);
    }
    out.push({ lv: "info", msg: "Kiểm tra tự động chỉ hỗ trợ; đề cần giáo viên, tổ trưởng chuyên môn thẩm định trước khi sử dụng chính thức." });
    return out;
  };
  // Ma trận suy ra từ một đề có sẵn (Kho đề → phân tích ma trận).
  DE.matrixFromExam = (ex, sh) => {
    const scheme = "3m";
    const lvs = DE.levels(scheme);
    const items = (ex.versions && ex.versions[0] ? ex.versions[0].parts : ex.parts || []).flatMap((p) => p.items.map((it) => Object.assign({ dang: p.dang }, it)));
    const parts = [];
    items.forEach((it) => {
      if (!parts.some((p) => p.dang === it.q.dang && p.diemCau === Number(it.q.diem))) parts.push({ dang: it.q.dang, diemCau: Number(it.q.diem), ten: `${NH().name("dang", it.q.dang)} (${String(it.q.diem).replace(".", ",")} điểm/câu)` });
    });
    const rows = [];
    items.forEach((it) => {
      let r = rows.find((x) => x.cd === (it.q.cd || "?"));
      if (!r) rows.push((r = { cd: it.q.cd || "?", ten: (sh && NH().topicName(sh, it.q.cd)) || it.q.cd || "Chưa gắn chủ đề", nd: "", cells: {}, yc: [], nl: "", ghiChu: "" }));
      const pi = parts.findIndex((p) => p.dang === it.q.dang && p.diemCau === Number(it.q.diem));
      const lv = NH().mdGroup(it.q.md, scheme);
      r.cells[`${pi}|${lv}`] = (r.cells[`${pi}|${lv}`] || 0) + 1;
      if (it.q.yc && !r.yc.includes(it.q.yc)) r.yc.push(it.q.yc);
    });
    void lvs;
    return { ten: "Ma trận phân tích từ đề: " + (ex.ten || ""), mon: ex.mon, lop: ex.lop, scheme, loai: "truong", tg: ex.tg, tongDiem: ex.tongDiem || 10, parts, rows };
  };

  L360.NHDE = DE;
})();
