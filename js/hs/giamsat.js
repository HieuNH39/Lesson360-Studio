/* 360° Arena – máy học sinh: rời màn hình, mất mạng, tạm dừng, được gọi tên.
   Mọi phiên trên lớp đều ghi lúc em rời trang và quay lại (cfg.theo) để thầy cô biết. Chỉ khi thầy cô bật giám sát (cfg.guard) mới mở toàn màn hình, che bài, khoá hoặc tự nộp. */
(function () {
  const L360 = window.L360, u = L360.u, S = L360.store, A = L360.Arena, HS = L360.HS, G = HS.G;
  const GS = (HS.GS = {});
  let on = false, xa = null, man = null, cuoi = 0, da = false;
  const de = document.documentElement, fs = () => document.fullscreenElement || document.webkitFullscreenElement;
  GS.toanMan = () => !HS.iOS && !!(de.requestFullscreen || de.webkitRequestFullscreen);
  const vaoFs = () => { try { const p = de.requestFullscreen ? de.requestFullscreen({ navigationUI: "hide" }) : de.webkitRequestFullscreen(); p && p.catch && p.catch(() => {}); } catch (e) {} };
  GS.doiFs = () => (fs() ? (document.exitFullscreen || document.webkitExitFullscreen).call(document) : vaoFs());
  const N = () => Number(G.cfg().nv) || 3, lan = () => Object.keys(G.V).length, tinh = () => lan() - (Number(G.C.free) || 0);
  const khoa = () => !!G.C.lock || (G.cfg().act === "khoa" && tinh() >= N());
  const chay = () => G.M && G.P && G.begun && !G.DONE && !G.het() && G.M.status === "run";
  const nho2 = () => !HS.iOS && !/Android/.test(navigator.userAgent) && innerWidth < (screen.availWidth || 0) * 0.7;
  const thay = () => !document.hidden && (!GS.toanMan() || fs()) && !nho2();
  const TEN = { tab: "chuyển tab hoặc thu nhỏ", blur: "rời cửa sổ làm bài", fs: "thoát toàn màn hình", size: "chia đôi hoặc thu nhỏ cửa sổ" };
  const ghi = async (k, me) => {
    try {
      me.id = await S.push(G.p(`viol/${G.uid}`), { k, t: S.TS });
      if (me.ve) S.set(G.p(`back/${G.uid}/${me.id}`), S.TS).catch(() => {});
    } catch (e) { console.warn(e); }
  };
  const veLai = () => { if (!xa) return; xa.ve = 1; if (xa.id) S.set(G.p(`back/${G.uid}/${xa.id}`), S.TS).catch(() => {}); xa = null; cuoi = Date.now(); };

  /* ----- Ghi nhẹ ở mọi phiên trên lớp: bỏ qua lần rời dưới 1,5 giây ----- */
  let henNhe = 0;
  document.addEventListener("visibilitychange", () => {
    if (!G.M || !G.P || G.nha() || G.cfg().theo === false || on) return;
    clearTimeout(henNhe);
    if (!document.hidden) return veLai();
    if (!chay() || L360.xem) return;
    const me = { k: "tab" };
    henNhe = setTimeout(() => { if (document.hidden && !xa) ((xa = me), ghi("tab", me)); }, 1500);
  });

  /* ----- Có giám sát ----- */
  async function roi(k) {
    if (!on || !chay() || xa) return;
    const cho = 1500 - (Date.now() - cuoi);
    // Vừa quay lại đã rời ngay: đợi hết 1,5 giây rồi nhìn lại, vẫn chưa trở về thì mới tính
    if (cho > 0) return void setTimeout(() => !xa && !thay() && roi(k), cho + 60);
    cuoi = Date.now();
    xa = { k, n: lan() + 1 };
    hien();
    ghi(k, xa);
  }
  function hien() {
    if (!man) { man = u.html(`<div class="che-gs ac-veil" role="alertdialog" aria-modal="true"></div>`); document.body.append(man); }
    const n = Math.max(tinh(), xa ? xa.n - (Number(G.C.free) || 0) : 0, 1), k = khoa();
    man.innerHTML = HS.theGiua(k ? { de: "Bài làm đang khoá", chu: `Em đã rời màn hình ${lan()} lần. Em giơ tay báo thầy cô để mở lại nhé.` } : { nhan: `<b class="lan">Lần ${n}${G.cfg().act === "bao" ? "" : ` trên ${N()}`}</b>`, de: "Em vừa rời màn hình", chu: `${xa ? `Máy ghi nhận: ${TEN[xa.k]}. ` : ""}Thầy cô đã nhận được tin.`, nut: HS.nut("vback", "Quay lại bài làm") });
    u.$(".tg-nv", man).innerHTML = L360.TH.svg(G.P.av, { khung: "ban", tt: k ? "buon" : "ngac" });
    const b = u.$("#vback", man);
    if (b) b.onclick = () => { if (GS.toanMan() && !fs()) vaoFs(); setTimeout(() => (nho2() ? u.toast("Em mở rộng cửa sổ ra hết màn hình nhé.", "bad", 3000) : tha()), 350); };
  }
  function tha() { veLai(); if (man && !khoa()) (man.remove(), (man = null)); else if (man) hien(); }
  const chan = (e) => { if (!on || !chay() || (e.target.closest && e.target.closest("textarea,input") && e.type === "selectstart")) return; e.preventDefault(); };
  GS.bat = () => {
    if (GS.toanMan()) vaoFs();
    if (on) return;
    on = true;
    de.classList.add("chan-chon");
    if (da) return;
    da = true;
    ["copy", "cut", "paste", "contextmenu", "dragstart", "selectstart"].forEach((x) => document.addEventListener(x, chan, true));
    document.addEventListener("visibilitychange", () => document.hidden && roi("tab"));
    window.addEventListener("blur", () => setTimeout(() => !document.hasFocus() && !(document.activeElement && document.activeElement.tagName === "IFRAME") && roi(document.hidden ? "tab" : "blur"), 250));
    ["fullscreenchange", "webkitfullscreenchange"].forEach((x) => document.addEventListener(x, () => GS.toanMan() && !fs() && roi("fs")));
    let rz = 0;
    window.addEventListener("resize", () => (clearTimeout(rz), (rz = setTimeout(() => nho2() && roi("size"), 700))));
  };
  GS.tat = () => {
    if (man) (man.remove(), (man = null));
    if (on && fs()) (document.exitFullscreen || document.webkitExitFullscreen || (() => {})).call(document);
    de.classList.remove("chan-chon");
    if (on) xa = null;
    on = false;
  };
  // Số lần rời hoặc lệnh của thầy cô vừa đổi
  GS.dongBo = () => {
    if (!G.P || G.DONE || !G.M || !G.begun) return;
    if (G.cfg().guard && G.cfg().act === "nop" && tinh() >= N()) return void Promise.resolve(HS.Thi.cat()).then(() => G.nop("Em đã rời màn hình quá số lần cho phép: bài được nộp tự động."));
    if (khoa()) hien();
    else if (man && !xa) (man.remove(), (man = null));
    else if (man) hien();
  };

  /* ----- Tạm dừng: che bài lại, chữ đang gõ và lựa chọn vẫn còn nguyên bên dưới ----- */
  let dung = null;
  GS.nghi = (bat) => {
    const an = (on) => u.$$(".hs-man,.hs-dau").forEach((e) => (e.inert = on, on ? e.setAttribute("aria-hidden", "true") : e.removeAttribute("aria-hidden"))); // bài nằm yên bên dưới, bấm phím hay chạm đều không tới
    if (!bat) { if (dung) (an(false), (dung.classList.add("ra")), setTimeout(((d) => () => d.remove())(dung), 200), (dung = null)); return; }
    if (dung) return;
    dung = u.html(`<div class="che-nghi" role="status">${HS.theGiua({ de: "Tạm dừng", chu: "Cả lớp nhìn lên bảng, nghe thầy cô nhé." })}</div>`);
    u.$(".tg-nv", dung).innerHTML = L360.TH.svg(G.P ? G.P.av : L360.TD.look, { khung: "ban", tt: "thuong" });
    HS.goc.append(dung);
    an(true);
  };

  /* ----- Mạng: báo nhẹ ở mép trên, bài vẫn giữ và tự gửi tiếp khi có mạng ----- */
  let matLuc = 0, henMang = 0;
  HS.mang = (co) => {
    clearTimeout(henMang);
    if (!co) return void (henMang = setTimeout(async () => { if (await S.thu()) return; matLuc = Date.now(); HS.bao("mang", `${HS.ic("matmang")}<span>Mất kết nối. Em cứ giữ nguyên trang, máy đang nối lại.</span>`, { cls: "xau" }); }, 2500));
    if (matLuc) { matLuc = 0; HS.bao("mang", `${HS.ic("mang")}<span>Đã nối lại</span>`, { cls: "tot", ms: 1800 }); }
  };
  window.addEventListener("offline", () => HS.mang(false));
  window.addEventListener("online", () => HS.mang(true));
  HS.goiTen = () => { HS.bao("goi", `${HS.ic("nguoi")}<span>Thầy cô mời <b>em</b> trả lời!</span>`, { ms: 8000, cls: "goi" }); HS.am("nhan"); navigator.vibrate && navigator.vibrate([200, 90, 200]); };
  // Thầy cô nhắc riêng em (chưa làm bài, ngồi yên quá lâu)
  HS.nhacEm = () => { HS.bao("nhac", `${HS.ic("nguoi")}<span>Thầy cô nhắc em làm tiếp nhé</span>`, { ms: 6000, cls: "goi" }); HS.am("nhan"); navigator.vibrate && navigator.vibrate(120); };
  // Thầy cô bật nhân điểm cho cả lớp
  setInterval(() => HS.Dau.nhan(G.M && G.M.status === "run" && G.khu() === "nhip" ? A.boostNow(G.ST, S.now()) : null), 400);
})();
