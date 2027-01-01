/* 360° Arena – máy học sinh: khu Học theo nhịp độ. Hai cách chạy: em tự làm, hoặc thầy cô dẫn từng câu.
   Em tự làm: qua hết một lượt, câu nào chưa đúng thì quay lại một lần ở cuối bài (cfg.sua) rồi mới nộp. */
(function () {
  const L360 = window.L360, u = L360.u, S = L360.store, A = L360.Arena, HS = L360.HS, G = HS.G, Hoi = HS.Hoi, Dau = HS.Dau;
  const Lam = (HS.Lam = {});
  let nav = null, cuoi = -1, khoCu = 0, daMoi = "", doi = false; // daMoi: phiên và lượt đã hiện lời mời làm lại câu sai
  Lam.moi = () => ((nav = null), (cuoi = -1), (daMoi = ""), Hoi.thoi());

  // Câu chưa xong gần nhất, tính từ sau câu i rồi vòng lại đầu
  const tiepTheo = (i) => { const o = G.ord(), p = o.indexOf(i); return o.slice(p + 1).concat(o.slice(0, p + 1)).find((x) => !G.xong(x)); };
  const nenCanh = () => HS.chuDe(A.cd(G.M), { nghiem: !!G.cfg().calm });
  const LOI = ["Không sao, câu sau làm chắc hơn nhé.", "Bình tĩnh, còn nhiều câu để gỡ.", "Sai để nhớ lâu hơn."];
  // Lời phản hồi theo kết quả chấm
  const phan = (i, v, r, R) => {
    const q = G.Q[i], k = G.K[i], y = k ? HS.Loai.dem(q, k.k, v) : null, n = (R.items[i] || {}).st || 0, lo = G.M.show === 2 || (G.suaSai() && r !== 1);
    if (A.ks(q.type)) return { ve: "cho", dau: "Đã gửi ý kiến", phu: "Cảm ơn em đã góp ý." };
    if (r == null) return { ve: "cho", dau: "Đã gửi", phu: q.type === "essay" ? "Thầy cô sẽ đọc và chấm câu này." : "" };
    if (r === 1) return { ve: "ok", dau: Hoi.DUNG[(i + n) % Hoi.DUNG.length], phu: n > 1 ? `Chuỗi ${n} câu đúng` : "", lo };
    if (v === "") return { ve: "no", dau: "Hết giờ", phu: "Câu sau mình nhanh tay hơn nhé.", lo };
    const sua = A.suaCuoi(G.M) ? "Câu này sẽ quay lại ở cuối bài." : A.va(G.M) && !G.suaSai() && !lo ? "Em sẽ được sửa câu này ở vòng sau." : "";
    if (r > 0) { return { ve: "mid", dau: y ? `Đúng ${y.ok}/${y.n} ${y.ten}` : "Đúng một phần", phu: sua || `Được ${Math.round(r * 100)}% số điểm`, lo }; }
    return { ve: "no", dau: "Chưa đúng", phu: sua || (lo && A.plain((k || {}).e) && G.cfg().exp !== false ? "" : LOI[i % LOI.length]), lo };
  };

  /* ================= Em tự làm ================= */
  Lam.nhip = () => {
    if (Hoi.khoa().startsWith(`nhip${G.tr}.`)) return; // câu đang mở tự lo tới khi em sang câu
    // Vừa mở lại trang: câu trả lời còn cất trong máy thì gửi trước, rồi về đúng câu em đang đứng
    if (doi) return;
    const o = G.ord(), bu = o.find((x) => G.canGui(x) != null || (G.vp()[x] === "khien" && G.canGui(A.L2 + x) != null)), lai = o.find(G.chonLai), dang = nav != null ? nav : cuoi < 0 ? G.dungO() : null;
    const ke = bu != null ? bu : lai != null ? lai : dang != null && o.includes(dang) && !G.xong(dang) ? dang : o.includes(cuoi) ? tiepTheo(cuoi) : o.find((x) => !G.xong(x));
    if (ke != null) return mo(ke);
    // Còn câu máy chủ chưa trả lời kịp: đợi nốt để biết câu nào cần làm lại
    if (G.dangTra.size) {
      doi = true;
      const h = setTimeout(async () => { if (doi) HS.thongBao("nghi", "Đang gửi nốt câu trả lời", "Em đợi một chút nhé."); if (doi && !(await S.thu()) && doi) HS.thongBao("nghi", "Máy em đang mất mạng", "Các câu trả lời đã được giữ trong máy, có mạng là tự gửi."); }, 500);
      return void Promise.all([...G.dangTra].map((x) => x.catch(() => {}))).then(() => { clearTimeout(h); doi = false; HS.ve(true); });
    }
    const sua = G.canSua();
    if (!sua.length) return G.nop();
    if (daMoi === G.ma + G.tr) return moSua(sua[0]);
    daMoi = G.ma + G.tr;
    G.dsSua().length > sua.length ? moSua(sua[0]) : moiSua(sua.length); // tải lại trang giữa chừng thì làm tiếp ngay
  };
  // Lời mời trước đoạn làm lại, tự đi sau chừng hai giây, chạm vào màn là đi luôn
  function moiSua(n) {
    doi = true;
    nenCanh();
    const r = HS.man("bao msg moi-sua", HS.theGiua({ nhan: "Cuối bài", de: `Làm lại ${n} câu chưa đúng`, chu: "Mỗi câu một lần. Sửa đúng câu nào, em được cộng nửa số điểm câu đó." }), { che: "mo" });
    HS.ganThe(r, G.P.av, "vui");
    HS.am("mo");
    let da = false;
    const di = () => { if (da) return; da = true; doi = false; if (r.isConnected) HS.ve(true); };
    HS.diLuon(r, di);
    setTimeout(di, 2200);
  }
  // Phương án đổi chỗ so với lần đầu (câu có thứ tự cố định thì giữ nguyên)
  const khacCho = (i) => { const cu = G.pa(i), x = G.pa(i, 1); return G.Q[i].fix || x.join() !== cu.join() ? x : x.slice(1).concat(x[0]); };
  function moSua(i) {
    const ds = G.dsSua(), O = G.oSua(i);
    cuoi = i;
    G.dungO(i);
    G.thay(O);
    nenCanh();
    Dau.dung();
    Hoi.mo({
      khoaMan: `nhip${G.tr}.${O}`, i, o: O, dem: `${ds.indexOf(i) + 1} / ${ds.length}`, nhan: "Làm lại", ord: khacCho(i), guiNgay: G.canGui(O),
      lim: () => G.han(i), t0: () => G.moc()[O] || S.now(), khoaGio: G.cfg().lockQ,
      tra: (v) => G.tra(i, O, v),
      xong: ({ r }, v) => {
        const R = G.run(), it = R.items[i], x = phan(i, v, r, R);
        x.phu = r === 1 ? "Em đã sửa được câu này." : "Em nhìn lại đáp án để nhớ nhé.";
        Hoi.phanHoi(Object.assign(x, { r, diem: Math.max(0, it.pts - (it.pts0 || 0)), tu: x.ve === "ok" ? Hoi.TU : 0, nut: G.canSua().length ? "Câu tiếp" : "Xem kết quả", tiep, cap: () => { Dau.thanh(); Dau.diem(R); } }));
      }
    });
  }
  function mo(i) {
    const o = G.ord(), q = G.Q[i], lai = G.chonLai(i), O = lai ? A.L2 + i : i, con = o.filter((x) => !G.xong(x));
    cuoi = i;
    nav = null;
    G.dungO(i);
    G.thay(i);
    nenCanh();
    Dau.dung();
    khoCu = G.vpKho().length;
    Hoi.mo({
      khoaMan: `nhip${G.tr}.${O}`, i, o: O, dem: `${o.indexOf(i) + 1} / ${o.length}`, nhan: lai ? "Chọn lại" : G.suaSai() ? "Sửa câu sai" : "", ord: G.pa(i), v: lai && q.type !== "mcq" ? G.cua(i).v : null, guiNgay: G.canGui(O), cls: lai ? "lai" : "",
      lim: () => G.han(i), t0: () => G.moc()[i] || S.now(), khoaGio: G.cfg().lockQ, vp: G.vpCo() && !lai, bo: G.vpBo(i), lai: lai && q.type === "mcq" ? Number(G.cua(i).v) : null,
      boQua: G.cfg().skip && !lai && con.length > 1 ? () => { nav = tiepTheo(i); Hoi.thoi(); Lam.nhip(); } : null,
      tra: (v) => G.tra(i, O, v),
      xong: (kq, v) => xong(i, kq, v),
      // Máy chủ trả lời chậm: em làm câu khác ngay, câu này nằm trong hộp gửi bù, gửi được là chấm và báo
      quaCau: () => (lai || !o.some((x) => x !== i && !G.xong(x)) ? null : (v) => { G.bay()[O] = { v, t: S.now(), cho: 1 }; HS.bao("bu", `${HS.ic("gio")}<span>Câu ${o.indexOf(i) + 1} đang được gửi, kết quả báo sau</span>`, { ms: 2600 }); tiep(); }),
      xongTre: (kq) => { Dau.thanh(); Dau.diem(G.run()); HS.bao("bu", `${HS.ic(kq.r === 1 ? "dung" : kq.r == null ? "gio" : kq.r > 0 ? "nua" : "sai")}<span>Câu ${o.indexOf(i) + 1}${kq.r == null ? " đã gửi xong" : kq.r === 1 ? ": đúng" : kq.r > 0 ? ": đúng một phần" : ": chưa đúng"}</span>`, { ms: 3200, cls: kq.r === 1 ? "tot" : "" }); }
    });
  }
  const tiep = () => { Hoi.thoi(); HS.ve(true); };
  function xong(i, kq, v) {
    // Vật phẩm "Sai được chọn lại": lần đầu chưa đúng thì mở lại câu, gạch phương án vừa chọn
    if (G.chonLai(i)) { HS.am("sai"); Hoi.thoi(); return mo(i); }
    const q = G.Q[i], con = G.ord().some((x) => !G.xong(x)) || G.canSua().length;
    if (!G.biet() && !A.ks(q.type)) { u.toast("Đã gửi câu trả lời.", "", 1200); return setTimeout(tiep, 250); }
    const R = G.run(), r = kq.r, x = phan(i, v, r, R), d = G.diemCau(R, i), kho = G.vpKho(), moi = kho.length > khoCu ? kho[kho.length - 1] : "", n = (R.items[i] || {}).st || 0, dang = G.vp()[i];
    if (dang && r === 1 && /^(x2|lua)$/.test(dang)) x.phu = [A.pwSet(G.M)[dang][0], x.phu].filter(Boolean).join(" · ");
    Hoi.phanHoi(Object.assign(x, { r, diem: d, lon: r === 1 && n > 0 && n % 5 === 0, qua: moi ? { x2: "Nhân đôi", bang: "50:50", khien: "Chọn lại", lua: "+300 điểm" }[moi] : "", tu: (x.ve === "ok" ? Hoi.TU : x.ve === "cho" ? 1100 : Hoi.SAI) + (moi ? 700 : 0), nut: con ? "Câu tiếp" : HS.doc() ? "Kết quả" : "Xem kết quả", tiep, cap: () => { Dau.thanh(); Dau.diem(R); } }));
    // Hạng: hỏi thưa, lúc này em đang xem đáp án nên khỏi phải chờ
    if (G.cfg().lb !== false && G.M.kind === "live") G.layLb(20000).then(() => { const v2 = Dau.hang(); if (v2 > 0 && Hoi.khoa() === `nhip${G.tr}.${i}`) Hoi.phu(v2 > 1 ? `vượt ${v2} bạn` : "vượt một bạn"); });
  }
  /* ================= Thầy cô dẫn từng câu ================= */
  Lam.dan = async () => {
    const i = G.ST.i, q = G.Q[i], op = (G.ST.open || {})[i], km = `dan${i}`;
    if (i == null || !q) return HS.thongBao("nghi", "Chuẩn bị nhé", "Câu hỏi sắp hiện, em nhìn lên màn chiếu.");
    const a = G.cua(i), H = Hoi.dang();
    if (!H || H.khoaMan !== km) {
      nenCanh();
      Dau.dung();
      const lim = () => (G.han(i) ? G.han(i) + (Number((G.ST.more || {})[i]) || 0) : 0);
      Hoi.mo({
        khoaMan: km, i, o: i, dem: `${i + 1} / ${G.M.n}`, ord: G.pa(i), v: a ? a.v : null, guiNgay: !a && op === 1 ? G.canGui(i) : null, lim, t0: () => (G.ST.at || {})[i] || S.now(), khoaGio: G.cfg().lockQ,
        cho: op !== 2 && a ? "Chờ cả lớp, rồi mình cùng xem đáp án." : null,
        tra: (v) => G.gui(i, v).then((ok) => (ok ? { r: null } : null)),
        xong: () => { Hoi.cho("Chờ cả lớp, rồi mình cùng xem đáp án."); Dau.thanh(); HS.ve(true); }
      });
    }
    const h = Hoi.dang();
    if (op !== 2 || h.buoc === "xong" || h.dangCb) return;
    // Công bố đáp án
    h.dangCb = 1;
    const cho = "Chờ thầy cô sang câu mới";
    if (!G.cua(i)) return h.cau.khoa(true), Hoi.phanHoi({ ve: "no", r: null, dau: "Hết giờ", phu: "Em chưa kịp gửi câu này. Đáp án có trên màn chiếu.", lg: "", choChu: cho, im: true });
    if (G.M.show < 1) return Hoi.phanHoi({ ve: "cho", r: null, dau: "Đã ghi nhận", phu: "Em nhìn lên màn chiếu nhé.", lg: "", choChu: cho });
    if (!G.K[i]) await Promise.all([G.khoa(i), G.cua(i).mc ? 0 : S.get(G.p(`ans/${G.uid}/${G.tr}/${i}`)).then((x) => x && (G.bay()[i] = x)).catch(() => {})]);
    if (Hoi.khoa() !== km) return;
    const R = G.run(), r = G.cham(i), d = G.diemCau(R, i), x = phan(i, G.cua(i).v, r, R);
    Hoi.phanHoi(Object.assign(x, { r, diem: d, lon: r === 1 && (R.items[i].st || 0) % 5 === 0 && R.items[i].st > 0, choChu: cho, cap: () => { Dau.thanh(); Dau.diem(R); } }));
  };

  /* ================= Danh sách câu: xem lại câu đã làm, nhảy tới câu để sau ================= */
  Lam.ds = () => {
    const o = G.dan() ? Object.keys(G.ST.open || {}).map(Number) : G.ord(), biet = G.biet(), R = biet ? G.run() : null, sk = G.cfg().skip && !G.dan();
    const h = HS.hop(`<h2>Các câu trong bài</h2><div class="ds-cau">${o.map((i, p) => { const it = R && R.items[i], c = !G.cua(i) ? "" : !it || it.r == null ? "c" : it.r === 1 ? "d" : it.r > 0 ? "m" : "s"; return `<button type="button" class="k-${c || "0"}" data-c="${i}" ${G.xong(i) || sk ? "" : "disabled"} aria-label="Câu ${p + 1}${c ? { c: ", đã gửi", d: ", đúng", m: ", đúng một phần", s: ", chưa đúng" }[c] : ", chưa làm"}">${p + 1}</button>`; }).join("")}</div><p class="nho">${sk ? "Chạm câu chưa làm để tới câu đó, chạm câu đã làm để xem lại." : "Chạm câu đã làm để xem lại."}</p>`, { ten: "Danh sách câu", cls: "rong" });
    u.$$("[data-c]", h.el).forEach((b) => (b.onclick = () => { const i = Number(b.dataset.c); h.tat(); G.xong(i) ? Lam.xem(i, o.indexOf(i) + 1) : ((nav = i), Hoi.thoi(), HS.ve(true)); }));
  };
  Lam.xem = (i, so) => {
    const lo = G.M.show === 2 && (!G.dan() || (G.ST.open || {})[i] === 2), r = G.biet() ? G.cham(i) : null;
    const h = HS.hop(`<div class="xl-n xem-c co-de"><article class="de"></article><div class="tl"></div>${lo && G.cfg().exp !== false && G.K[i] ? HS.Cau.loiGiai(G.K[i].e) : ""}</div>`, { ten: `Câu ${so}`, cls: "rong" });
    const c = HS.Cau.dung(u.$(".xem-c", h.el), G.Q[i], { ord: G.pa(i), v: (G.bay()[A.L3 + i] || G.cua2(i) || G.cua(i)).v, xem: "gon", phu: "" });
    u.$(".xem-c", h.el).insertAdjacentHTML("afterbegin", `<h2>Câu ${so}</h2><p class="nho">${r == null ? "Em đã gửi câu này" : r === 1 ? "Em đã làm đúng" : r > 0 ? "Em làm đúng một phần" : "Em chưa làm đúng câu này"}</p>`);
    if (r != null) c.cham({ k: (G.K[i] || {}).k, es: (G.K[i] || {}).es, r, lo });
  };
})();
