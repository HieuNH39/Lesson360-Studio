/* 360° Arena – Sân chơi: LẬT TRANH, máy học sinh. Câu hỏi dùng js/san/may.js; sau mỗi lần lật, em gõ lời đoán. Máy thầy cô so và trả kết quả riêng cho em ở san/r/{em}. */
(function () {
  const L360 = window.L360, u = L360.u, San = L360.San, $ = (s, e) => u.$(s, e);
  San.latMay = (el, ctx) => {
    const { lich, thuong } = San.lattranh._, HS = L360.HS, uid = ctx.uid;
    let R = {}, nhap = "", gui = 0, F = null, ketS = null; // R: kết quả lời đoán gần nhất; nhap: chữ em đang gõ dở, giữ sang lượt sau
    const trung = () => R.d === 2;
    const K = San.mayChung(el, ctx, {
      cho: () => ({ de: "Bức tranh bí mật", chu: "Em nhìn lên màn chiếu. Cả lớp trả lời đúng thì gạch lật ra, em nào đoán được tranh thì gửi trên máy." }),
      daGui: () => "Chờ các bạn rồi cùng lật tranh",
      loi: ({ a, r, ks }) => ({ phu: !a ? "" : ks || r === 1 ? "+100 điểm" : r > 0 ? `+${Math.round(r * 100)} điểm` : "" }),
      canh: (b, s) => (b === "lat" ? doan(s) : b === "mo" ? moTranh(s) : 0),
      nhip(s, e) { if (s.b !== "lat") { if (F) HS.Dau.gio(0, 0); F = null; return; } const L = lich(s); if (F) HS.Dau.gio(e > L.xong ? L.het - e : 0, e > L.xong ? L.het - L.xong : 0); },
      ket: (s) => { ketS = s; ket(); }
    });

    /* ---------- Đoán tranh ---------- */
    const doan = (s) => {
      F = null;
      if (trung()) return void K.the({ nhan: `Đã lật ${s.mo}/${s.T} mảnh`, de: "Em đã đoán ra rồi", chu: `Em được ${San.so(R.p)} điểm. Giữ bí mật cho các bạn nhé.` }, "vui");
      if (!s.mo) return void K.the({ de: "Chưa lật được mảnh nào", chu: s.c ? "Em nhìn lên màn chiếu, cả bức tranh sắp mở ra." : "Câu sau cả lớp cùng cố nhé." }, "vui");
      const M = K.the({ nhan: `Đã lật ${s.mo}/${s.T} mảnh`, de: "Bức tranh này là gì?", chu: `Đoán trúng lúc này được ${San.so(thuong(s.mo, s.T))} điểm`, them: `<form class="lt-f" autocomplete="off"><label class="o-go"><input type="text" maxlength="60" autocapitalize="sentences" autocorrect="off" spellcheck="false" enterkeyhint="send" placeholder="Em gõ lời đoán" aria-label="Lời đoán của em"></label>${HS.nut("doan", "Gửi", "chinh")}</form><p class="lt-tl" role="status"></p>` }, "thuong"), f = $("form", M.goc), o = $("input", f), b = $("button", f), tl = $(".lt-tl", M.goc);
      F = { M, o, b, tl, cho: false }; o.value = nhap; b.disabled = !nhap.trim();
      o.oninput = () => { nhap = o.value; b.disabled = !nhap.trim() || F.cho; };
      b.onclick = () => f.requestSubmit();
      f.onsubmit = async (ev) => {
        ev.preventDefault();
        const val = o.value.trim().slice(0, 60), con = 2700 - (Date.now() - gui); if (!val || !F || F.cho || !K.s || K.s.b !== "lat") return;
        const F0 = F; F.cho = true; b.disabled = true; HS.am("bam"); tl.className = "lt-tl"; tl.textContent = "Đang xem lời đoán của em";
        if (con > 0) await new Promise((r) => setTimeout(r, con)); // luật chỉ nhận một lời đoán mỗi 2,5 giây
        gui = Date.now();
        try { await ctx.gui(`san/do/${uid}`, { v: val, t: ctx.TS }); F0.han = setTimeout(() => { if (F === F0 && F.cho) mo("Chưa xem được, em gửi lại nhé"); }, 7000); }
        catch (e) { console.warn(e); if (F === F0) mo("Chưa gửi được, em gửi lại nhé"); }
      };
      if (!matchMedia("(pointer:coarse)").matches) setTimeout(() => F && F.o === o && o.focus({ preventScroll: true }), 350); // máy tính thì đặt sẵn con trỏ, điện thoại để em tự chạm cho khỏi bật bàn phím che màn hình
    };
    const mo = (chu, lop = "") => { if (!F) return; F.cho = false; F.b.disabled = !F.o.value.trim(); F.tl.className = `lt-tl ${lop}`; F.tl.textContent = chu; };
    ctx.nghe(`san/r/${uid}`, (v) => {
      const cu = R; R = v || {};
      if (K.dong) return;
      if (R.k && R.k !== cu.k && ketS) return void ket();
      if (!R.t || R.t === cu.t || !F) return;
      clearTimeout(F.han);
      if (trung()) {
        const M = K.the({ nhan: "Em đoán trúng rồi", de: `+${San.so(R.p)} điểm`, chu: "Em giữ bí mật cho các bạn nhé." }, "reo"); F = null; HS.Dau.gio(0, 0); HS.am("dung");
        if (!K.it) { const r = $(".tg-nv", M.goc).getBoundingClientRect(); HS.no(r.left + r.width / 2, r.top + r.height * 0.5, 80, { goc: -90, xoe: 60, manh: 0.7 }); }
        return;
      }
      mo(R.d === 1 ? "Gần đúng rồi, em viết lại cho đủ nhé" : "Chưa phải, em nhìn kĩ rồi đoán lại nhé", R.d === 1 ? "gan" : "sai"); F && (F.o.select(), F.M.nv.doi(R.d === 1 ? "ngac" : "nghi")); HS.am(R.d === 1 ? "mo" : "sai");
    });

    /* ---------- Mở tranh, kết thúc ---------- */
    const moTranh = (s) => { F = null; HS.Dau.gio(0, 0); K.the({ nhan: "Bức tranh bí mật là", de: u.esc(s.kw || "Em xem trên màn chiếu"), chu: trung() ? `Em đoán ra khi mới lật ${R.m} mảnh, được ${San.so(R.p)} điểm.` : "Lần sau em đoán sớm hơn nhé." }, trung() ? "reo" : "vui"); };
    const ket = async () => {
      const d = await K.demDung(), [sao, hang] = String(R.k || "").split(",").map(Number);
      if (K.dong || !K.s || K.s.b !== "ket") return;
      K.the({ nhan: u.esc(K.s.kw || ""), de: !sao || !hang ? "Xong rồi!" : hang === 1 ? "Em đứng đầu cả lớp!" : `Em đứng thứ ${hang}`, them: `<div class="tt-so"><p><b>${d.dung}/${d.n}</b>câu đúng</p>${trung() ? `<p><b>${San.so(R.p)}</b>điểm đoán tranh</p>` : ""}${hang ? `<p><b>${San.so(sao)}</b>điểm cả trận</p>` : ""}</div>`, nut: HS.nut("xemkq", "Xem lại bài làm", "chinh") }, sao && hang <= 3 ? "reo" : "vui");
      $("#xemkq", K.M.goc).onclick = () => ctx.xong();
      if (sao && hang <= 3 && !K.it) HS.no(innerWidth / 2, innerHeight * 0.5, 90, { goc: -90, xoe: 60 });
    };
    return { capNhat: K.nhip, huy: K.huy, get S() { return K.S; } };
  };
})();
