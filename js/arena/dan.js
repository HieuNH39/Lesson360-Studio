/* 360° Arena – màn chiếu: THẦY CÔ DẪN TỪNG CÂU, và CHỮA BÀI sau trận (K.chua() khác null).
   Trái: câu hỏi và phương án. Phải: đồng hồ, bao nhiêu bạn đã gửi, công bố rồi thì bao nhiêu bạn chọn từng phương án; dưới cùng là nút bước tiếp. */
(function () {
  const L360 = window.L360, u = L360.u, A = L360.Arena, C = L360.Chieu, { IC } = C, esc = u.esc, H = L360.AHost;
  const vong = (p, cls = "") => `<div class="vg ${cls}"><svg viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="53"/><circle class="v" cx="60" cy="60" r="53" pathLength="100" style="stroke-dasharray:${p} 100"/></svg><b>${p}<i>%</i></b></div>`;
  C.dan = (e, K) => {
    e.innerHTML = `<div class="da"><div class="da-t"></div><aside class="da-p"><div class="da-v"></div><div class="da-n"></div></aside></div>`;
    const t = u.$(".da-t", e), ph = u.$(".da-v", e), nut = u.$(".da-n", e);
    let cuS = -1;
    return {
      ve(V) {
        const D = K.D(), cf = D.meta.cfg || {}, st = D.state || {}, rv = K.chua(), i = rv ? rv.i : V.i, q = A.norm((D.q || {})[i] || {}), key = (D.key || {})[i] || {}, mo = rv ? !rv.an : (st.open || {})[i] === 2, n = V.ban.length;
        const cc = V.cau[i], B = cc.c, gui = V.ban.filter((b) => b.r.items[i].v != null).length, chon = A.choice(q.type), dung = String(B.key).split(","), s = H.nextStep() || {};
        const than = q.type === "tf"
          ? `<div class="da-y">${q.opts.map((o, k) => { const d = B.key[k] === "1", tl = B.n ? Math.round(((d ? B.cnt[k] : B.n - B.cnt[k]) / B.n) * 100) : 0; return `<div class="${mo ? (d ? "d" : "s") : ""}" data-vua><b>${"abcdefgh"[k]}</b><p>${A.clean(o)}</p>${mo ? `<em>${d ? "Đúng" : "Sai"}<small>${tl}% trả lời đúng</small></em>` : ""}</div>`; }).join("")}</div>`
          : chon
          ? `<div class="da-o n${q.opts.length}">${q.opts.map((o, k) => { const d = mo && !B.ks && dung.includes(String(k)); return `<div class="o${k % 4} ${mo && !B.ks ? (d ? "d" : "mo") : ""}" data-vua><b>${d ? IC.xong : u.letter(k)}</b><p>${A.clean(o)}</p></div>`; }).join("")}</div>`
          : q.type === "maytu" ? (B.tl ? A.may(B.goc) : `<p class="da-m">Các bạn gõ câu trả lời trên máy của mình</p>`)
          : mo && q.type !== "essay" ? `<div class="da-k">${A.answers(q, { key: B.key, off: true })}</div>`
          : `<p class="da-m">${q.type === "essay" ? "Viết câu trả lời trên máy của em" : "Trả lời trên máy của em"}</p>`;
        K.thay(t, `<section class="da-q ${q.img ? "co-anh" : ""}"><p class="da-s" data-de-duoc>${rv ? "Chữa bài, câu " : ""}${i + 1}${rv ? "" : ` / ${V.n}`}</p><div class="da-h" data-vua>${A.head(q, { open: !mo })}</div></section>${than}${mo && cf.exp !== false && A.plain(key.e) ? `<section class="da-g"><b>Giải thích</b><p>${A.clean(key.e)}</p></section>` : ""}`);
        K.vua(t, `${i}|${mo}|${rv ? rv.chu : ""}`);
        const lim = A.limitOf(q, cf), cao = chon && B.n ? Math.max(1, ...B.cnt) : 1;
        K.thay(ph, mo || rv
          ? `${B.ks ? `<p class="da-d"><b>${B.tl}</b>bạn trả lời</p>` : q.type === "essay" ? `<p class="da-d"><b>${B.tl}</b>bài viết</p>` : `${vong(cc.p || 0, cc.muc)}<p class="da-d nho">${B.ok}/${B.n} bạn đúng${q.type === "tf" ? " cả bốn ý" : ""}</p>`}${chon ? `<div class="da-c">${B.cnt.map((x, k) => `<div class="${!B.ks && mo && dung.includes(String(k)) ? "d" : ""}"><em>${x}</em><i><u style="height:${((x / cao) * 100).toFixed(1)}%"></u></i><b>${u.letter(k)}</b></div>`).join("")}</div>` : ""}`
          : `${lim ? `<div class="vg gio" id="dh"><svg viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="53"/><circle class="v" cx="60" cy="60" r="53" pathLength="100"/></svg><b></b></div>` : ""}<p class="da-d"><b>${gui}<i>/${n}</i></b>${cf.paper ? "thẻ đã quét" : "bạn đã gửi"}</p><div class="da-l" data-n="${n > 30 ? "nhieu" : ""}">${V.theoVao.slice(0, 50).map((b) => `<span class="${b.r.items[i].v != null ? "co" : ""}" data-k="${b.uid}" title="${esc(b.du)}">${cf.paper ? `<b>${Number(b.uid.slice(2))}</b>` : C.dau(b)}</span>`).join("")}</div>`);
        K.thay(nut, rv ? `<button type="button" class="np" data-a="dong">Tổng kết</button><button type="button" class="nc" data-a="step">${rv.cuoi ? "Xong" : "Câu tiếp"}</button>` : s.k && V.tt === "chay" ? `<button type="button" class="nc" data-a="step">${s.ten}</button>` : "");
      },
      nhip(g) {
        const d = u.$("#dh", e);
        if (!d || g.cau == null) return;
        const c = Math.ceil(g.cau), b = d.lastElementChild;
        if (b.textContent !== String(c)) b.textContent = c;
        u.$(".v", d).style.strokeDasharray = `${(g.cau / (g.tongCau || 1)) * 100} 100`;
        d.classList.toggle("gap", g.cau <= 5);
        if (g.cau <= 5 && c !== cuS && K.D().meta.status === "run") ((cuS = c), K.keu(c > 0 ? "dem" : "het", { bac: c }));
      }
    };
  };
})();
