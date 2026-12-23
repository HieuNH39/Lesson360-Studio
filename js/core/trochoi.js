/* 360° Arena – trò chơi nhỏ trong lúc chờ: Lật hình, Chim Lạc vượt tre, Hứng xu, Rồng săn ngọc. Không cộng xu, chỉ lưu kỉ lục trên máy. */
(function () {
  const L360 = window.L360;
  const u = L360.u;
  const TC = {};
  const snd = (n) => L360.sound && L360.sound[n] && L360.sound[n]();
  const best = (k, v) => {
    let b = 0;
    try {
      b = Number(localStorage.getItem("l360:tc-" + k)) || 0;
      if (v > b) localStorage.setItem("l360:tc-" + k, (b = v));
    } catch (e) {}
    return b;
  };
  const LS = [
    ["lat", "🎴", "Lật hình", "Tìm các cặp giống nhau"],
    ["chim", "🎋", "Chim Lạc vượt tre", "Chạm để bay qua khe tre"],
    ["hung", "🧺", "Hứng xu", "Kéo giỏ hứng xu, né bom"],
    ["rong", "🐉", "Rồng săn ngọc", "Vuốt để đổi hướng"]
  ];
  // Mở trò chơi; ended(): phiên đã kết thúc thì tự đóng
  TC.open = (av, ended) => {
    const el = u.html(`<div class="tc" role="dialog" aria-label="Trò chơi trong lúc chờ"><header><button class="qe-bt" data-b>‹ Đóng</button><b data-t>Trò chơi trong lúc chờ</b><span class="grow"></span><span data-s></span></header><div class="tc-m"></div></div>`);
    document.body.append(el);
    const m = u.$(".tc-m", el), T = (t) => (u.$("[data-t]", el).textContent = t), Sc = (t) => (u.$("[data-s]", el).innerHTML = t);
    let stop = null, inG = false;
    const quit = () => {
      stop && stop();
      stop = null;
    };
    const close = () => (quit(), clearInterval(wt), el.remove());
    const wt = setInterval(() => ended && ended() && close(), 1000);
    const menu = () => {
      quit();
      inG = false;
      T("Trò chơi trong lúc chờ");
      Sc("");
      m.innerHTML = `<div class="tc-l">${LS.map(([k, i, n, d]) => `<button data-g="${k}"><i>${i}</i><b>${n}</b><span>${d}<br>Kỉ lục: ${best(k, 0)}</span></button>`).join("")}</div>`;
      u.$$("[data-g]", m).forEach((b) => (b.onclick = () => run(b.dataset.g)));
    };
    u.$("[data-b]", el).onclick = () => (inG ? menu() : close());
    const run = (k) => {
      quit();
      inG = true;
      T(LS.find((x) => x[0] === k)[2]);
      m.innerHTML = "";
      stop = { lat, chim, hung, rong }[k](k);
    };
    const over = (k, sc) => {
      const b = best(k, sc);
      snd(sc >= b && sc ? "award" : "wrong");
      const x = u.html(`<section class="ac-card center" style="position:absolute;z-index:2"><h1>${sc} điểm</h1><p>Kỉ lục của em: ${b}</p><button class="ac-btn" data-r>Chơi lại</button> <button class="ac-btn ghost" data-m>Trò khác</button></section>`);
      m.append(x);
      u.$("[data-r]", x).onclick = () => run(k);
      u.$("[data-m]", x).onclick = menu;
    };

    /* ---------- Lật hình ---------- */
    function lat(k) {
      const NV = L360.NV, I = NV.ID, mk = (o) => NV.code(NV.SLOTS.map((s) => o[s[0]] || 0));
      const all = [{ ao: 4, mu: 4, toc: 7, mauao: 7 }, { ao: 13, mu: 12, toc: 7 }, { ao: 12, mu: 13 }, { ao: 16, mu: 15, lung: 14 }, { ao: 17, mu: 14 }, { loai: 7, ao: 14, mauao: 2 }, { ao: 8, mu: 5, mauao: 1 }, { loai: 2, mauao: 0 }, { loai: 6, mauao: 9 }, { ao: 12, mu: 16 }, { ao: 10, mu: 11 }, { loai: 4, mauao: 4 }].map(mk);
      const seed = Math.random() * 1e9, P = u.shuffle(all, seed).slice(0, 6), C = u.shuffle(P.concat(P), seed + 1);
      m.innerHTML = `<div class="tc-g">${C.map((c, i) => `<button data-i="${i}" aria-label="Thẻ ${i + 1}"><span class="in"><span class="k"></span><span class="f">${NV.html(c, 120)}</span></span></button>`).join("")}</div>`;
      let a = null, lock = false, ok = 0, n = 0;
      Sc("0 lượt");
      u.$$("[data-i]", m).forEach((b) => (b.onclick = () => {
        if (lock || b.classList.contains("op")) return;
        b.classList.add("op");
        snd("tick");
        if (!a) return void (a = b);
        n++;
        Sc(`${n} lượt`);
        const x = a;
        a = null;
        if (C[x.dataset.i] === C[b.dataset.i]) {
          [x, b].forEach((e) => e.classList.add("ok"));
          snd("correct");
          if (++ok === 6) setTimeout(() => over(k, Math.max(10, 160 - n * 10)), 600);
        } else {
          lock = true;
          setTimeout(() => ([x, b].forEach((e) => e.classList.remove("op")), (lock = false)), 750);
        }
      }));
      return null;
    }

    /* ---------- Khung canvas ---------- */
    function canvas(W, H, step, input) {
      const c = document.createElement("canvas"), d = Math.min(2, devicePixelRatio || 1);
      c.width = W * d;
      c.height = H * d;
      const fit = () => {
        const r = Math.min(m.clientWidth - 20, ((m.clientHeight - 20) * W) / H);
        c.style.width = r + "px";
        c.style.height = (r * H) / W + "px";
      };
      m.append(c);
      fit();
      const x = c.getContext("2d");
      x.scale(d, d);
      let go = true, last = performance.now();
      const pos = (e) => {
        const r = c.getBoundingClientRect();
        return [((e.clientX - r.left) * W) / r.width, ((e.clientY - r.top) * H) / r.height];
      };
      const pd = (e) => (e.preventDefault(), input("down", ...pos(e))), pm = (e) => input("move", ...pos(e)), pu = (e) => input("up", ...pos(e)), kd = (e) => (/^(Arrow|\s| )/.test(e.key) && e.preventDefault(), input("key", e.key));
      c.onpointerdown = pd;
      c.onpointermove = pm;
      c.onpointerup = pu;
      document.addEventListener("keydown", kd);
      window.addEventListener("resize", fit);
      const loop = (t) => {
        if (!go) return;
        const dt = Math.min(0.04, (t - last) / 1000);
        last = t;
        if (step(x, dt) === false) return end();
        requestAnimationFrame(loop);
      };
      const end = () => {
        go = false;
        document.removeEventListener("keydown", kd);
        window.removeEventListener("resize", fit);
      };
      requestAnimationFrame(loop);
      return end;
    }
    const xuI = new Image();
    xuI.src = "assets/img/xu.svg";

    /* ---------- Chim Lạc vượt tre ---------- */
    function chim(k) {
      const W = 420, H = 620;
      let y = 260, v = 0, sc = 0, t = 0, on = false, P = [], bx = 0;
      Sc("0");
      const flap = () => ((on = true), (v = -330), snd("tick"));
      const bamboo = (x, X, y0, y1, dn) => {
        const g = x.createLinearGradient(X, 0, X + 62, 0);
        g.addColorStop(0, "#3F8F3A");
        g.addColorStop(0.4, "#8FD267");
        g.addColorStop(1, "#2F7030");
        x.fillStyle = g;
        x.fillRect(X, y0, 62, y1 - y0);
        x.fillStyle = "#2A632B";
        for (let q = dn ? y1 : y0; dn ? q > y0 : q < y1; q += dn ? -58 : 58) x.fillRect(X - 3, q - (dn ? 8 : 0), 68, 8);
        x.fillStyle = "#57B04A";
        x.beginPath();
        x.ellipse(X + 74, dn ? y1 - 46 : y0 + 46, 20, 6, dn ? 0.5 : -0.5, 0, 7);
        x.fill();
      };
      return canvas(W, H, (x, dt) => {
        t += dt;
        bx += dt * 24;
        const g = x.createLinearGradient(0, 0, 0, H);
        g.addColorStop(0, "#2B4FA8");
        g.addColorStop(0.6, "#F39A6B");
        g.addColorStop(1, "#FFD98A");
        x.fillStyle = g;
        x.fillRect(0, 0, W, H);
        x.fillStyle = "#FFF0B8";
        x.beginPath();
        x.arc(310, 150, 46, 0, 7);
        x.fill();
        [["#8E6AA8", 430, 110, 0.4], ["#5D7F6B", 500, 90, 1]].forEach(([c, b, h, s]) => {
          x.fillStyle = c;
          x.beginPath();
          x.moveTo(0, H);
          for (let q = 0; q <= W; q += 14) x.lineTo(q, b - Math.abs(Math.sin((q + bx * s) * 0.011)) * h);
          x.lineTo(W, H);
          x.fill();
        });
        if (on) {
          v += 980 * dt;
          y += v * dt;
          const sp = 145 + Math.min(80, sc * 3);
          if (!P.length || P[P.length - 1].x < W - 235) P.push({ x: W + 30, g: 120 + Math.random() * 270, h: Math.max(135, 175 - sc * 1.5) });
          P.forEach((p) => (p.x -= sp * dt));
          P = P.filter((p) => p.x > -90);
        } else y = 260 + Math.sin(t * 3) * 10;
        P.forEach((p) => (bamboo(x, p.x, 0, p.g, true), bamboo(x, p.x, p.g + p.h, H, false)));
        // chim Lạc
        x.save();
        x.translate(110, y);
        x.rotate(Math.max(-0.45, Math.min(0.9, v / 620)));
        const w = Math.sin(t * (on ? 16 : 7)) * 17;
        x.fillStyle = "#A56A1C";
        x.beginPath();
        x.moveTo(-4, 0);
        x.lineTo(-30, -w - 10);
        x.lineTo(-10, -w * 1.3 - 14);
        x.lineTo(14, 0);
        x.fill();
        x.fillStyle = "#D9A441";
        x.beginPath();
        x.ellipse(0, 0, 25, 12, 0, 0, 7);
        x.fill();
        x.beginPath();
        x.moveTo(-20, 0);
        x.lineTo(-52, -9);
        x.lineTo(-44, 0);
        x.lineTo(-52, 10);
        x.fill();
        x.beginPath();
        x.arc(24, -10, 9, 0, 7);
        x.fill();
        x.fillStyle = "#F6E3B0";
        x.beginPath();
        x.moveTo(31, -14);
        x.lineTo(62, -8);
        x.lineTo(31, -6);
        x.fill();
        x.strokeStyle = "#1C8C82";
        x.lineWidth = 4;
        x.beginPath();
        x.moveTo(20, -18);
        x.quadraticCurveTo(6, -30, -10, -26);
        x.stroke();
        x.fillStyle = "#1B1B24";
        x.beginPath();
        x.arc(26, -12, 2.4, 0, 7);
        x.fill();
        x.fillStyle = "#F2C65A";
        x.beginPath();
        x.moveTo(-6, 0);
        x.lineTo(-34, w - 4);
        x.lineTo(-10, w * 1.4 - 2);
        x.lineTo(12, 2);
        x.fill();
        x.restore();
        x.fillStyle = "#fff";
        x.font = "700 46px 'Space Grotesk',sans-serif";
        x.textAlign = "center";
        x.fillText(sc, W / 2, 70);
        if (!on) ((x.font = "700 21px 'Be Vietnam Pro',sans-serif"), x.fillText("Chạm hoặc bấm phím cách để bay", W / 2, 380));
        for (const p of P) {
          if (!p.ok && p.x + 62 < 100) ((p.ok = true), Sc(String(++sc)), snd("reveal"));
          if (p.x < 136 && p.x + 62 > 90 && (y - 10 < p.g || y + 10 > p.g + p.h)) return over(k, sc), false;
        }
        if (y > H - 8 || y < -40) return over(k, sc), false;
      }, (e, a) => (e === "down" || (e === "key" && /^( |ArrowUp)$/.test(a))) && flap());
    }

    /* ---------- Hứng xu ---------- */
    function hung(k) {
      const W = 420, H = 620;
      let bx = W / 2, sc = 0, hp = 3, t = 0, nx = 0, F = [];
      const st = () => Sc(`${sc} · ${"❤️".repeat(hp)}`);
      st();
      return canvas(W, H, (x, dt) => {
        t += dt;
        const g = x.createLinearGradient(0, 0, 0, H);
        g.addColorStop(0, "#101B4A");
        g.addColorStop(1, "#5B3B8C");
        x.fillStyle = g;
        x.fillRect(0, 0, W, H);
        x.fillStyle = "#fff8";
        for (let i = 0; i < 26; i++) x.fillRect((i * 97) % W, (i * 151) % 480, 2, 2);
        if ((nx -= dt) < 0) {
          nx = Math.max(0.32, 0.85 - t * 0.009);
          const r = Math.random();
          F.push({ x: 28 + Math.random() * (W - 56), y: -30, v: 150 + Math.random() * 70 + t * 3.4, k: r < 0.2 ? "💣" : r < 0.28 ? "🎁" : "" });
        }
        F = F.filter((f) => {
          f.y += f.v * dt;
          if (f.k) ((x.fillStyle = "#fff"), (x.font = "34px sans-serif"), (x.textAlign = "center"), x.fillText(f.k, f.x, f.y + 12));
          else if (xuI.complete) x.drawImage(xuI, f.x - 19, f.y - 19, 38, 38);
          if (f.y > H - 84 && f.y < H - 40 && Math.abs(f.x - bx) < 54) {
            if (f.k === "💣") (hp--, snd("wrong"));
            else ((sc += f.k ? 5 : 1), snd("tickHi"));
            st();
            return false;
          }
          return f.y < H + 40;
        });
        x.fillStyle = "#8A5A2B";
        x.beginPath();
        x.moveTo(bx - 54, H - 78);
        x.lineTo(bx + 54, H - 78);
        x.lineTo(bx + 38, H - 26);
        x.lineTo(bx - 38, H - 26);
        x.fill();
        x.strokeStyle = "#D9B96E";
        x.lineWidth = 5;
        for (let i = 0; i < 3; i++) (x.beginPath(), x.moveTo(bx - 52 + i * 5, H - 70 + i * 17), x.lineTo(bx + 52 - i * 5, H - 70 + i * 17), x.stroke());
        if (hp <= 0) return over(k, sc), false;
      }, (e, a) => {
        if (e === "down" || e === "move") bx = Math.max(50, Math.min(W - 50, a));
        if (e === "key") bx = Math.max(50, Math.min(W - 50, bx + (a === "ArrowLeft" ? -34 : a === "ArrowRight" ? 34 : 0)));
      });
    }

    /* ---------- Rồng săn ngọc ---------- */
    function rong(k) {
      const N = 15, Z = 30, W = N * Z, H = 18 * Z, M = 18;
      let s = [[7, 9], [6, 9], [5, 9]], d = [1, 0], q = [], f = [11, 6], tt = 0, sc = 0, p0 = null;
      Sc("0");
      const turn = (a) => {
        const l = q.length ? q[q.length - 1] : d;
        if ((a[0] !== -l[0] || a[1] !== -l[1]) && (a[0] !== l[0] || a[1] !== l[1]) && q.length < 2) q.push(a);
      };
      return canvas(W, H, (x, dt) => {
        tt += dt;
        if (tt > Math.max(0.085, 0.19 - sc * 0.004)) {
          tt = 0;
          if (q.length) d = q.shift();
          const h = [(s[0][0] + d[0] + N) % N, (s[0][1] + d[1] + M) % M];
          if (s.some((c) => c[0] === h[0] && c[1] === h[1])) return over(k, sc), false;
          s.unshift(h);
          if (h[0] === f[0] && h[1] === f[1]) {
            Sc(String(++sc));
            snd("reveal");
            do f = [Math.floor(Math.random() * N), Math.floor(Math.random() * M)]; while (s.some((c) => c[0] === f[0] && c[1] === f[1]));
          } else s.pop();
        }
        for (let i = 0; i < N; i++) for (let j = 0; j < M; j++) ((x.fillStyle = (i + j) % 2 ? "#14532D" : "#166534"), x.fillRect(i * Z, j * Z, Z, Z));
        const g = x.createRadialGradient(f[0] * Z + 11, f[1] * Z + 10, 1, f[0] * Z + 15, f[1] * Z + 15, 14);
        g.addColorStop(0, "#fff");
        g.addColorStop(0.5, "#7DD3FC");
        g.addColorStop(1, "#2563EB");
        x.fillStyle = g;
        x.beginPath();
        x.arc(f[0] * Z + 15, f[1] * Z + 15, 12, 0, 7);
        x.fill();
        s.slice().reverse().forEach((c, i) => {
          const hd = i === s.length - 1;
          x.fillStyle = hd ? "#DE2F3B" : i % 2 ? "#F6C945" : "#F08A24";
          x.beginPath();
          x.arc(c[0] * Z + 15, c[1] * Z + 15, hd ? 16 : 13, 0, 7);
          x.fill();
          if (hd) {
            x.save();
            x.translate(c[0] * Z + 15, c[1] * Z + 15);
            x.rotate(Math.atan2(d[1], d[0]));
            x.fillStyle = "#F6C945";
            [-1, 1].forEach((z) => (x.beginPath(), x.moveTo(-4, z * 9), x.lineTo(-20, z * 19), x.lineTo(-11, z * 6), x.fill()));
            x.fillStyle = "#fff";
            [-1, 1].forEach((z) => (x.beginPath(), x.arc(6, z * 6, 4.4, 0, 7), x.fill()));
            x.fillStyle = "#111";
            [-1, 1].forEach((z) => (x.beginPath(), x.arc(7.5, z * 6, 2.2, 0, 7), x.fill()));
            x.restore();
          }
        });
      }, (e, a, b) => {
        if (e === "key") ({ ArrowUp: 1, ArrowDown: 1, ArrowLeft: 1, ArrowRight: 1 })[a] && turn({ ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] }[a]);
        if (e === "down") p0 = [a, b];
        if (e === "move" && p0) {
          const X = a - p0[0], Y = b - p0[1];
          if (Math.hypot(X, Y) > 26) (turn(Math.abs(X) > Math.abs(Y) ? [Math.sign(X), 0] : [0, Math.sign(Y)]), (p0 = [a, b]));
        }
        if (e === "up") p0 = null;
      });
    }
    menu();
  };
  L360.TC = TC;
})();
