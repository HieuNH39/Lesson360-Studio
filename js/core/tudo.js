/* 360° Arena – tủ đồ của học sinh: ví xu, kho đồ, cửa hàng, đổi nhân vật. Chỉ tài khoản Google mới lưu và mua được. */
(function () {
  const L360 = window.L360;
  const u = L360.u;
  const S = () => L360.store;
  const NV = L360.NV;
  const TD = { c: 0, own: {}, look: "", cl: {} };
  const KEY = "l360:ar-nv";
  TD.member = () => !!(S().auth.user && !S().auth.user.anonymous);
  const uid = () => S().auth.user.uid;
  TD.has = (s, i) => NV.price(s, i) === 0 || !!TD.own[NV.item(s, i)];
  // Bỏ món chưa sở hữu khỏi nhân vật
  TD.allow = (code) => NV.code(NV.parse(code).map((v, s) => (TD.has(s, v) ? v : 0)));
  TD.load = async () => {
    let local = "";
    try {
      local = localStorage.getItem(KEY) || "";
    } catch (e) {}
    Object.assign(TD, { c: 0, own: {}, cl: {}, look: "" });
    if (TD.member()) {
      const g = (p) => S().get(`arena/${p}/${uid()}`).catch(() => null);
      const [w, o, c, l] = await Promise.all(["w", "own", "cl", "look"].map(g));
      Object.assign(TD, { c: (w || {}).c || 0, own: o || {}, cl: c || {}, look: l || "" });
    }
    TD.look = TD.allow(TD.look || local || NV.rand());
    try {
      localStorage.setItem(KEY, TD.look);
    } catch (e) {}
    return TD;
  };
  // Huy hiệu: gom từ các phiên đã nhận xu (máy chủ xác nhận), nhớ lại trên máy để lần sau không phải hỏi
  TD.badges = async () => {
    const A = L360.Arena, n = {}, K = "l360:ar-bd:" + uid();
    let m = {};
    try {
      m = JSON.parse(localStorage.getItem(K) || "{}");
    } catch (e) {}
    const need = Object.keys(TD.cl).filter((c) => m[c] == null).slice(-60);
    await Promise.all(need.map(async (c) => {
      const v = await S().get(`arena/s/${c}/ctl/${uid()}/bd`).catch(() => undefined);
      if (v !== undefined) m[c] = v || "";
    }));
    try {
      localStorage.setItem(K, JSON.stringify(m));
    } catch (e) {}
    Object.values(m).forEach((v) => String(v).split(",").forEach((b) => A.BD[b] && (n[b] = (n[b] || 0) + 1)));
    const x = { phien: Object.keys(TD.cl).length, do: Object.keys(TD.own).length };
    Object.keys(A.BD).forEach((b) => A.BD[b].t && A.BD[b].t(x) && (n[b] = 1));
    return n;
  };
  TD.save = async (code) => {
    TD.look = TD.allow(code);
    try {
      localStorage.setItem(KEY, TD.look);
    } catch (e) {}
    if (TD.member()) await S().set(`arena/look/${uid()}`, TD.look).catch((e) => console.warn(e));
    return TD.look;
  };
  // Nhận xu của một phiên (giáo viên thưởng ở s/mã/aw); trả về số xu nhận được
  TD.claim = async (ma, n) => {
    if (!TD.member() || TD.cl[ma] || !(n > 0)) return 0;
    try {
      await S().update("arena", { [`w/${uid()}`]: { c: TD.c + n, last: String(ma) }, [`cl/${uid()}/${ma}`]: true });
      TD.c += n;
      TD.cl[ma] = true;
      return n;
    } catch (e) {
      console.warn(e);
      return 0;
    }
  };
  TD.buy = async (s, i) => {
    const it = NV.item(s, i), p = NV.price(s, i);
    if (TD.c < p) throw new Error(`Còn thiếu ${p - TD.c} xu.`);
    await S().update("arena", { [`w/${uid()}`]: { c: TD.c - p, last: it }, [`own/${uid()}/${it}`]: true });
    TD.c -= p;
    TD.own[it] = true;
  };
  TD.login = async () => {
    try {
      await S().auth.signInGoogle();
      await TD.load();
      return true;
    } catch (e) {
      console.warn(e);
      if (!/popup-closed|cancelled/.test(String(e && e.code))) u.toast(/popup-blocked/.test(String(e.code)) ? "Trình duyệt chặn cửa sổ đăng nhập. Em cho phép cửa sổ bật lên rồi thử lại." : "Chưa đăng nhập được. Em thử lại nhé.", "bad", 4000);
      return false;
    }
  };
  const xu = (n) => `<span class="xu"><i aria-label="xu"></i>${Number(n).toLocaleString("vi-VN")}</span>`;
  TD.xu = xu;
  const SW = { da: 1, mautoc: 1, mauao: 1 };
  const COL = { da: ["#FFE3CF", "#FFD2C0", "#F9CFA0", "#EDB47C", "#D59660", "#A96B42", "#74452B", "#9FE07E", "#86CBFA", "#C5A4F6"], mautoc: ["#23202B", "#5A3825", "#8A4B2A", "#F0C04A", "#D8432F", "#F781B3", "#8D5CF0", "#3B82F6", "#36B56A", "#DDE3EC"], mauao: ["#F37021", "#2F6BE8", "#1FA35B", "#DE2F3B", "#F7C325", "#F472A8", "#8552E8", "#F4F6FA", "#2A2F3D", "#14B3A8"] };
  // Mở tủ đồ. onDone(code) khi bấm Xong; onLogin() sau khi đăng nhập Google.
  TD.open = async ({ onDone, onLogin } = {}) => {
    let cfg = NV.parse(TD.look), tab = 6, live = null;
    const el = document.createElement("div");
    el.className = "td arena-dark";
    el.setAttribute("role", "dialog");
    el.setAttribute("aria-label", "Tủ đồ nhân vật");
    document.body.append(el);
    document.documentElement.style.overflow = "hidden";
    const lack = () => cfg.map((v, s) => (TD.has(s, v) ? null : [s, v])).filter(Boolean);
    el.innerHTML = `<header class="td-h"><button class="qe-bt" id="tdX">‹ Đóng</button><b>Nhân vật của em</b><span class="grow"></span><span id="tdC"></span></header><div class="td-m"><section class="td-l"><div class="td-3d" id="td3"></div><div class="td-b"><button class="qe-bt" id="tdR">🎲 Ngẫu nhiên</button><button class="ac-btn sm" id="tdS">Dùng nhân vật này</button></div><div id="tdN"></div></section><section class="td-r"><nav class="td-t" id="tdT"></nav><div class="td-g" id="tdG"></div></section></div>`;
    const q = (s) => u.$(s, el);
    const head = () => {
      q("#tdC").innerHTML = TD.member() ? xu(TD.c) : `<button class="qe-bt td-gg" id="tdL"><img src="assets/img/google-g.svg" alt="" width="18" height="18"> Đăng nhập Google để lưu xu, mua đồ</button>`;
      if (q("#tdL")) q("#tdL").onclick = async () => (await TD.login()) && (draw(), onLogin && onLogin());
      const l = lack(), t = l.reduce((a, [s, i]) => a + NV.price(s, i), 0);
      q("#tdN").innerHTML = l.length ? `<p class="td-n">Đang mặc thử: ${l.map(([s, i]) => u.esc(NV.SLOTS[s][2][i][0])).join(", ")}</p>${TD.member() ? `<button class="ac-btn sm" id="tdB" ${t > TD.c ? "disabled" : ""}>Mua ${xu(t)}</button>${t > TD.c ? `<p class="td-n">Còn thiếu ${t - TD.c} xu. Chơi thêm để nhận xu nhé.</p>` : ""}` : `<p class="td-n">Đăng nhập Google để mua. Chưa mua thì chỉ mặc thử được.</p>`}` : "";
      if (q("#tdB"))
        q("#tdB").onclick = async (e) => {
          e.target.disabled = true;
          try {
            for (const [s, i] of l) await TD.buy(s, i);
            await TD.save(NV.code(cfg));
            L360.sound && L360.sound.award && L360.sound.award();
            L360.CD && L360.CD.burst(50);
            live && live.act("nhay");
          } catch (err) {
            console.warn(err);
            u.toast(/thiếu/.test(err.message) ? err.message : "Chưa mua được. Em kiểm tra mạng rồi thử lại.", "bad", 3500);
          }
          draw();
        };
    };
    const draw = () => {
      head();
      q("#tdT").innerHTML = NV.SLOTS.map((s, i) => `<button data-t="${i}" class="${i === tab ? "on" : ""}">${s[1]}</button>`).join("");
      q("#tdT").insertAdjacentHTML("afterbegin", `<button data-t="-1" class="${tab < 0 ? "on" : ""}">🏅 Huy hiệu</button>`);
      u.$$("[data-t]", el).forEach((b) => (b.onclick = () => ((tab = Number(b.dataset.t)), draw())));
      if (tab < 0) {
        const A = L360.Arena, g = q("#tdG"), show = (n) => (g.innerHTML = `${TD.member() ? "" : `<p class="td-n td-w">Đăng nhập Google để giữ huy hiệu.</p>`}${Object.keys(A.BD).map((b) => `<div class="td-bd ${n[b] ? "" : "off"}" style="--bd:${A.BD[b].mau}">${A.badge(b, 84, !n[b])}<b>${A.BD[b].ten}${n[b] > 1 ? ` ×${n[b]}` : ""}</b><small>${A.BD[b].mo}</small><u>${n[b] ? "Đã đạt" : "Chưa đạt"}</u></div>`).join("")}`);
        show({});
        if (TD.member()) TD.badges().then((n) => tab < 0 && show(n));
        return;
      }
      const s = NV.SLOTS[tab];
      q("#tdG").innerHTML = s[2]
        .map(([n], i) => {
          const h = TD.has(tab, i), on = cfg[tab] === i;
          const pic = SW[s[0]] ? `<i class="td-sw" style="background:${COL[s[0]][i]}"></i>` : NV.html(NV.code(cfg.map((v, k) => (k === tab ? i : v))), 104);
          return `<button data-i="${i}" class="${on ? "on" : ""} ${h ? "" : "lk"}">${pic}<span>${u.esc(n)}</span>${h ? "" : xu(NV.price(tab, i))}</button>`;
        })
        .join("");
      u.$$("[data-t]", el).forEach((b) => (b.onclick = () => ((tab = Number(b.dataset.t)), draw())));
      u.$$("[data-i]", el).forEach((b) => (b.onclick = () => {
        cfg[tab] = Number(b.dataset.i);
        live && (live.set(NV.code(cfg)), live.act("xoay", 0.9));
        const y = q("#tdG").scrollTop;
        draw();
        q("#tdG").scrollTop = y;
      }));
      const a = q("#tdT .on");
      a && a.scrollIntoView({ inline: "center", block: "nearest" });
    };
    const close = () => {
      live && live.stop();
      el.remove();
      document.documentElement.style.overflow = "";
    };
    q("#tdX").onclick = close;
    q("#tdS").onclick = async () => {
      const c = await TD.save(NV.code(cfg));
      close();
      onDone && onDone(c);
    };
    q("#tdR").onclick = () => {
      cfg = NV.parse(NV.rand()).map((v, s) => { const o = NV.SLOTS[s][2].map((_, i) => i).filter((i) => TD.has(s, i)); return s < 2 ? v : o[Math.floor(Math.random() * o.length)]; });
      live && (live.set(NV.code(cfg)), live.act("nhay"));
      draw();
    };
    draw();
    try {
      live = await NV.live(q("#td3"), NV.code(cfg));
    } catch (e) {
      console.warn(e);
    }
  };
  L360.TD = TD;
})();
