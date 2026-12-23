/* Diện mạo bài giảng PowerPoint: bảng màu suy ra từ bảng màu của tiết học, nền chuyển sắc có hoạ tiết riêng từng môn,
   quầng sáng, biểu tượng, lớp phủ ảnh. Tất cả vẽ bằng canvas ngay trên máy giáo viên (không cần mạng). */
(function () {
  const L360 = window.L360;
  const hx = (c) => String(c || "").replace("#", "").toUpperCase().padStart(6, "0").slice(0, 6);
  const rgb = (c) => [0, 2, 4].map((i) => parseInt(hx(c).substr(i, 2), 16));
  const mix = (a, b, t) => {
    const x = rgb(a), y = rgb(b);
    return x.map((v, i) => Math.round(v + (y[i] - v) * t).toString(16).padStart(2, "0")).join("").toUpperCase();
  };
  const css = (c, a = 1) => `rgba(${rgb(c).join(",")},${a})`;
  const lum = (c) => rgb(c).map((v) => ((v /= 255) <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4))).reduce((s, v, i) => s + v * [0.2126, 0.7152, 0.0722][i], 0);
  const contrast = (a, b) => {
    const x = lum(a), y = lum(b);
    return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
  };
  // Đậm dần cho tới khi đủ tương phản với nền.
  const dam = (c, bg, need) => {
    let t = 0, x = hx(c);
    while (contrast(x, bg) < need && t < 1) x = mix(c, "0A0F1C", (t += 0.06));
    return x;
  };

  /* ---------- Bảng màu của bài: một tông chủ đạo ---------- */
  function theme(palette, dark) {
    const a = hx(palette.accent), a2 = hx(palette.accent2), ink0 = hx(palette.ink), soft = hx(palette.soft);
    const deep = mix(mix(ink0, a2, 0.18), "05070F", 0.28);
    return {
      dark: !!dark,
      acc: a,
      acc2: dam(a2, "FFFFFF", 5.2),
      accOn: dam(a, "FFFFFF", 3.4), // đủ tương phản khi đặt chữ trắng lên
      soft,
      pale: mix(soft, "FFFFFF", 0.55),
      deep,
      deep2: mix(deep, a2, 0.42),
      glow: mix(a, "FFFFFF", 0.42),
      ink: dark ? "F3F7FD" : mix(ink0, "0A0F1C", 0.25),
      muted: dark ? "B4C3D9" : mix(ink0, "7A8599", 0.62),
      card: dark ? mix(deep, "FFFFFF", 0.09) : "FFFFFF",
      line: dark ? mix(deep, "FFFFFF", 0.22) : mix(soft, a, 0.16),
      ok: "15915A",
      no: "D2453B",
      gold: "D98A00"
    };
  }

  /* ---------- Hoạ tiết theo môn (nét mảnh, mờ) ---------- */
  const NHOM = { "lich-su": "su", gddp: "su", "dia-li": "dia", toan: "toan", "vat-li": "li", khtn: "sinh", "hoa-hoc": "hoa", "sinh-hoc": "sinh", "ngu-van": "van", "tin-hoc": "tin", "cong-nghe": "cn", "tieng-anh": "anh", "am-nhac": "nhac", "mi-thuat": "mi", gdtc: "tc", gdcd: "cd", gdktpl: "cd", hdtn: "tn", gdqp: "qp" };
  const TAU = Math.PI * 2;
  function motif(g, mon, x, y, R, color, alpha) {
    const k = NHOM[mon] || "tn";
    g.save();
    g.translate(x, y);
    g.strokeStyle = css(color, alpha);
    g.fillStyle = css(color, alpha);
    g.lineWidth = Math.max(1.5, R / 190);
    g.lineCap = g.lineJoin = "round";
    const ring = (r, w) => {
      g.beginPath();
      g.arc(0, 0, r, 0, TAU);
      if (w) (g.lineWidth = w), g.stroke(), (g.lineWidth = Math.max(1.5, R / 190));
      else g.stroke();
    };
    const poly = (n, r, rot = 0, cx = 0, cy = 0) => {
      g.beginPath();
      for (let i = 0; i <= n; i++) g[i ? "lineTo" : "moveTo"](cx + r * Math.cos(rot + (i * TAU) / n), cy + r * Math.sin(rot + (i * TAU) / n));
      g.stroke();
    };
    const wave = (fn, a, b, n = 90) => {
      g.beginPath();
      for (let i = 0; i <= n; i++) {
        const t = a + ((b - a) * i) / n;
        const [px, py] = fn(t);
        g[i ? "lineTo" : "moveTo"](px, py);
      }
      g.stroke();
    };
    if (k === "su") {
      // Mặt trống đồng: ngôi sao 14 cánh, các vành hoa văn.
      g.beginPath();
      for (let i = 0; i < 28; i++) {
        const r = i % 2 ? R * 0.09 : R * 0.27, a = (i * TAU) / 28;
        g[i ? "lineTo" : "moveTo"](r * Math.cos(a), r * Math.sin(a));
      }
      g.closePath();
      g.fill();
      [0.32, 0.36, 0.5, 0.54, 0.72, 0.76, 0.94, 1].forEach((r) => ring(R * r));
      for (let i = 0; i < 60; i++) {
        const a = (i * TAU) / 60;
        g.beginPath();
        g.moveTo(R * 0.38 * Math.cos(a), R * 0.38 * Math.sin(a));
        g.lineTo(R * 0.48 * Math.cos(a + 0.05), R * 0.48 * Math.sin(a + 0.05));
        g.stroke();
        if (i % 2 === 0) {
          g.beginPath();
          g.arc(R * 0.63 * Math.cos(a), R * 0.63 * Math.sin(a), R * 0.036, 0, TAU);
          g.stroke();
          g.beginPath();
          g.arc(R * 0.63 * Math.cos(a), R * 0.63 * Math.sin(a), R * 0.012, 0, TAU);
          g.fill();
        }
        g.beginPath();
        g.moveTo(R * 0.79 * Math.cos(a), R * 0.79 * Math.sin(a));
        g.lineTo(R * 0.91 * Math.cos(a + 0.052), R * 0.91 * Math.sin(a + 0.052));
        g.lineTo(R * 0.79 * Math.cos(a + 0.104), R * 0.79 * Math.sin(a + 0.104));
        g.stroke();
      }
    } else if (k === "dia") {
      for (let j = 1; j <= 9; j++) wave((t) => { const r = (R * j) / 9 * (1 + 0.1 * Math.sin(3 * t + j * 0.35) + 0.06 * Math.sin(5 * t + j)); return [r * Math.cos(t), r * 0.8 * Math.sin(t)]; }, 0, TAU);
    } else if (k === "toan") {
      g.save();
      g.globalAlpha = 0.45;
      for (let i = -8; i <= 8; i++) {
        g.beginPath();
        g.moveTo((i * R) / 8, -R);
        g.lineTo((i * R) / 8, R);
        g.moveTo(-R, (i * R) / 8);
        g.lineTo(R, (i * R) / 8);
        g.stroke();
      }
      g.restore();
      g.lineWidth = R / 110;
      wave((t) => [t * R, (1.55 * t * t - 0.75) * R], -0.98, 0.98);
      ring(R * 0.5);
      poly(3, R * 0.5, -Math.PI / 2);
    } else if (k === "li") {
      [0, 1, 2].forEach((i) => {
        g.save();
        g.rotate((i * Math.PI) / 3);
        g.beginPath();
        g.ellipse(0, 0, R * 0.95, R * 0.34, 0, 0, TAU);
        g.stroke();
        g.beginPath();
        g.arc(R * 0.95, 0, R * 0.035, 0, TAU);
        g.fill();
        g.restore();
      });
      g.beginPath();
      g.arc(0, 0, R * 0.09, 0, TAU);
      g.fill();
    } else if (k === "hoa") {
      const r = R * 0.27;
      [[0, 0], [1, 0], [-1, 0], [0.5, 1], [-0.5, 1], [0.5, -1], [-0.5, -1], [1.5, 1], [1.5, -1]].forEach(([a, b], i) => {
        const cx = a * r * Math.sqrt(3), cy = b * r * 1.5;
        poly(6, r, Math.PI / 6, cx, cy);
        if (i % 2 === 0) poly(6, r * 0.78, Math.PI / 6, cx, cy);
        g.beginPath();
        g.arc(cx + r * Math.cos(Math.PI / 6), cy + r * Math.sin(Math.PI / 6), R * 0.025, 0, TAU);
        g.fill();
      });
    } else if (k === "sinh") {
      g.rotate(0.5);
      const w = R * 0.34;
      wave((t) => [w * Math.sin(t), (t / 9.5 - 0.99) * R], 0, 18.8, 160);
      wave((t) => [-w * Math.sin(t), (t / 9.5 - 0.99) * R], 0, 18.8, 160);
      for (let t = 0.35; t < 18.8; t += 0.45) {
        const s = w * Math.sin(t);
        if (Math.abs(s) < w * 0.15) continue;
        g.beginPath();
        g.moveTo(s, (t / 9.5 - 0.99) * R);
        g.lineTo(-s, (t / 9.5 - 0.99) * R);
        g.stroke();
      }
    } else if (k === "van") {
      for (let i = 0; i < 7; i++) wave((t) => [t * R * 1.2, (0.55 * Math.sin(t * 2.4 + i * 0.16) + (i - 3) * 0.09) * R], -1, 1);
      g.font = `bold ${R * 0.9}px Georgia, serif`;
      g.textAlign = "center";
      g.globalAlpha = 0.6;
      g.fillText("“", 0, R * 0.18);
    } else if (k === "tin") {
      let s = 7;
      const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
      for (let i = 0; i < 26; i++) {
        let px = (rnd() * 2 - 1) * R, py = (rnd() * 2 - 1) * R;
        g.beginPath();
        g.arc(px, py, R * 0.018, 0, TAU);
        g.fill();
        g.beginPath();
        g.moveTo(px, py);
        px += R * (0.15 + 0.3 * rnd());
        g.lineTo(px, py);
        const d = (rnd() > 0.5 ? 1 : -1) * R * 0.14;
        g.lineTo((px += Math.abs(d)), (py += d));
        g.lineTo((px += R * 0.2 * rnd()), py);
        g.stroke();
        g.beginPath();
        g.arc(px, py, R * 0.026, 0, TAU);
        g.stroke();
      }
    } else if (k === "cn") {
      const gear = (cx, cy, r, n) => {
        g.beginPath();
        for (let i = 0; i <= n * 4; i++) {
          const a = (i * TAU) / (n * 4), q = i % 4 < 2 ? r : r * 0.84;
          g[i ? "lineTo" : "moveTo"](cx + q * Math.cos(a), cy + q * Math.sin(a));
        }
        g.stroke();
        [0.6, 0.22].forEach((f) => {
          g.beginPath();
          g.arc(cx, cy, r * f, 0, TAU);
          g.stroke();
        });
      };
      gear(-R * 0.2, R * 0.12, R * 0.62, 16);
      gear(R * 0.56, -R * 0.42, R * 0.36, 11);
    } else if (k === "anh") {
      const bub = (cx, cy, w, h, dir) => {
        g.beginPath();
        if (g.roundRect) g.roundRect(cx - w / 2, cy - h / 2, w, h, h * 0.3);
        else g.rect(cx - w / 2, cy - h / 2, w, h);
        g.stroke();
        g.beginPath();
        g.moveTo(cx + dir * w * 0.2, cy + h / 2);
        g.lineTo(cx + dir * w * 0.32, cy + h * 0.78);
        g.lineTo(cx + dir * w * 0.05, cy + h / 2);
        g.stroke();
        for (let i = 0; i < 3; i++) {
          g.beginPath();
          g.moveTo(cx - w * 0.33, cy - h * 0.18 + i * h * 0.18);
          g.lineTo(cx + w * (0.33 - i * 0.12), cy - h * 0.18 + i * h * 0.18);
          g.stroke();
        }
      };
      bub(-R * 0.25, -R * 0.3, R * 1.1, R * 0.6, -1);
      bub(R * 0.35, R * 0.42, R * 1.0, R * 0.55, 1);
    } else if (k === "nhac") {
      for (let i = 0; i < 5; i++) wave((t) => [t * R * 1.2, (0.24 * Math.sin(t * 3) + (i - 2) * 0.13) * R], -1, 1);
      [[-0.7, 0.05], [-0.3, -0.2], [0.15, 0.08], [0.6, 0.25]].forEach(([a, b]) => {
        const cx = a * R * 1.2, cy = b * R;
        g.save();
        g.translate(cx, cy);
        g.rotate(-0.35);
        g.beginPath();
        g.ellipse(0, 0, R * 0.075, R * 0.052, 0, 0, TAU);
        g.fill();
        g.restore();
        g.beginPath();
        g.moveTo(cx + R * 0.068, cy);
        g.lineTo(cx + R * 0.068, cy - R * 0.42);
        g.quadraticCurveTo(cx + R * 0.22, cy - R * 0.32, cx + R * 0.18, cy - R * 0.16);
        g.stroke();
      });
    } else if (k === "mi") {
      for (let i = 0; i < 7; i++) {
        const a = (i * TAU) / 7;
        g.beginPath();
        g.arc(R * 0.46 * Math.cos(a), R * 0.46 * Math.sin(a), R * 0.42, 0, TAU);
        g.stroke();
      }
    } else if (k === "tc") {
      for (let i = 0; i < 7; i++) {
        const w = R * (0.7 + i * 0.13), h = R * (0.28 + i * 0.13);
        g.beginPath();
        if (g.roundRect) g.roundRect(-w, -h, w * 2, h * 2, h);
        else g.rect(-w, -h, w * 2, h * 2);
        g.stroke();
      }
    } else if (k === "cd") {
      const P = [[0, 0], [0.7, -0.35], [0.45, 0.55], [-0.6, 0.5], [-0.7, -0.35], [0, -0.75]];
      P.forEach(([a, b], i) => {
        P.slice(i + 1).forEach(([c, d]) => {
          g.beginPath();
          g.moveTo(a * R, b * R);
          g.lineTo(c * R, d * R);
          g.stroke();
        });
        g.beginPath();
        g.arc(a * R, b * R, R * (i ? 0.1 : 0.17), 0, TAU);
        g.fill();
      });
    } else if (k === "qp") {
      [1, 0.86].forEach((f) => ring(R * f));
      g.beginPath();
      for (let i = 0; i < 10; i++) {
        const r = i % 2 ? R * 0.26 : R * 0.66, a = -Math.PI / 2 + (i * TAU) / 10;
        g[i ? "lineTo" : "moveTo"](r * Math.cos(a), r * Math.sin(a));
      }
      g.closePath();
      g.stroke();
    } else {
      // La bàn.
      [1, 0.93, 0.6].forEach((f) => ring(R * f));
      for (let i = 0; i < 72; i++) {
        const a = (i * TAU) / 72, r = i % 6 ? 0.89 : 0.82;
        g.beginPath();
        g.moveTo(R * 0.93 * Math.cos(a), R * 0.93 * Math.sin(a));
        g.lineTo(R * r * Math.cos(a), R * r * Math.sin(a));
        g.stroke();
      }
      for (let i = 0; i < 8; i++) {
        const a = (i * TAU) / 8, r = i % 2 ? 0.42 : 0.76;
        g.beginPath();
        g.moveTo(R * r * Math.cos(a), R * r * Math.sin(a));
        g.lineTo(R * 0.13 * Math.cos(a + TAU / 16), R * 0.13 * Math.sin(a + TAU / 16));
        g.lineTo(0, 0);
        g.lineTo(R * 0.13 * Math.cos(a - TAU / 16), R * 0.13 * Math.sin(a - TAU / 16));
        g.closePath();
        g.stroke();
      }
    }
    g.restore();
  }

  /* ---------- Nền ---------- */
  const canvas = (w, h) => {
    const c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    return c;
  };
  // Nhiễu hạt rất nhẹ để chuyển sắc không bị "sọc" khi chiếu.
  function grain(g, w, h, amp) {
    const d = g.getImageData(0, 0, w, h);
    const p = d.data;
    let s = 12345;
    for (let i = 0; i < p.length; i += 4) {
      s = (s * 1103515245 + 12345) & 0x7fffffff;
      const n = ((s >> 12) / 262144 - 1) * amp;
      p[i] += n;
      p[i + 1] += n;
      p[i + 2] += n;
    }
    g.putImageData(d, 0, 0);
  }
  const blob = (g, x, y, r, c, a) => {
    const q = g.createRadialGradient(x, y, 0, x, y, r);
    q.addColorStop(0, css(c, a));
    q.addColorStop(0.55, css(c, a * 0.36));
    q.addColorStop(1, css(c, 0));
    g.fillStyle = q;
    g.fillRect(0, 0, g.canvas.width, g.canvas.height);
  };
  const BW = 1600, BH = 900;
  function nen(t, mon, kind) {
    const c = canvas(BW, BH);
    const g = c.getContext("2d", { willReadFrequently: true });
    const toi = kind !== "sang";
    if (!toi && !t.dark) {
      const l = g.createLinearGradient(0, 0, BW, BH);
      l.addColorStop(0, "#" + mix(t.pale, "FFFFFF", 0.35));
      l.addColorStop(0.5, "#" + mix(t.pale, "FFFFFF", 0.82));
      l.addColorStop(1, "#" + mix(t.pale, "FFFFFF", 0.2));
      g.fillStyle = l;
      g.fillRect(0, 0, BW, BH);
      blob(g, BW * 0.02, BH * 0.02, BW * 0.42, t.acc, 0.13);
      blob(g, BW * 1.0, BH * 1.02, BW * 0.5, t.glow, 0.24);
      motif(g, mon, BW * 0.96, BH * 0.96, 330, t.acc, 0.075);
    } else {
      const l = g.createLinearGradient(0, 0, BW, BH);
      l.addColorStop(0, "#" + t.deep);
      l.addColorStop(0.6, "#" + mix(t.deep, t.deep2, 0.45));
      l.addColorStop(1, "#" + t.deep2);
      g.fillStyle = l;
      g.fillRect(0, 0, BW, BH);
      blob(g, BW * 0.92, BH * 0.04, BW * 0.48, t.acc, toi ? 0.42 : 0.22);
      blob(g, BW * 0.02, BH * 1.05, BW * 0.42, t.glow, toi ? 0.24 : 0.12);
      if (kind === "mo") motif(g, mon, BW * 0.79, BH * 0.5, 390, "FFFFFF", 0.13);
      else motif(g, mon, BW * 0.95, BH * 0.93, 340, "FFFFFF", 0.055);
    }
    grain(g, BW, BH, 2.2);
    return c.toDataURL("image/jpeg", 0.9);
  }
  // Quầng sáng mềm (trôi nhẹ giữa các trang nhờ chuyển cảnh Morph).
  function quang(color, a) {
    const c = canvas(300, 300);
    const g = c.getContext("2d");
    const q = g.createRadialGradient(150, 150, 0, 150, 150, 150);
    q.addColorStop(0, css(color, a));
    q.addColorStop(0.5, css(color, a * 0.4));
    q.addColorStop(1, css(color, 0));
    g.fillStyle = q;
    g.fillRect(0, 0, 300, 300);
    return c.toDataURL("image/png");
  }
  // Lớp phủ chuyển sắc đặt trên ảnh để chữ luôn rõ. dir: "trai" | "duoi" | "deu"
  function phu(color, dir) {
    const c = canvas(640, 360);
    const g = c.getContext("2d");
    const q = dir === "duoi" ? g.createLinearGradient(0, 0, 0, 360) : g.createLinearGradient(0, 0, 640, 0);
    if (dir === "duoi") [[0, 0.05], [0.45, 0.12], [0.75, 0.66], [1, 0.94]].forEach(([p, a]) => q.addColorStop(p, css(color, a)));
    else [[0, 0.97], [0.36, 0.93], [0.56, 0.66], [0.8, 0.2], [1, 0.06]].forEach(([p, a]) => q.addColorStop(p, css(color, a)));
    g.fillStyle = q;
    g.fillRect(0, 0, 640, 360);
    return c.toDataURL("image/png");
  }
  const icCache = {};
  async function icon(name, color, px = 192) {
    const k = name + color;
    if (icCache[k]) return icCache[k];
    const svg = (L360.icons || {})[name];
    if (!svg) return null;
    const s = svg.replace("<svg ", `<svg xmlns="http://www.w3.org/2000/svg" `).replace(/width="1em" height="1em"/, `width="${px}" height="${px}"`).replace(/currentColor/g, "#" + color).replace(/stroke-width="1.8"/, 'stroke-width="2"');
    const im = new Image();
    await new Promise((r) => ((im.onload = r), (im.onerror = r), (im.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(s))));
    const c = canvas(px, px);
    try {
      c.getContext("2d").drawImage(im, 0, 0, px, px);
      return (icCache[k] = c.toDataURL("image/png"));
    } catch (e) {
      return null;
    }
  }
  async function assets(t, mon, icons) {
    const A = { nenSang: nen(t, mon, "sang"), nenToi: nen(t, mon, "toi"), nenMo: nen(t, mon, "mo"), quang: quang(t.dark ? t.acc : t.glow, t.dark ? 0.4 : 0.55), quangToi: quang(t.acc, 0.6), phuTrai: phu(t.deep, "trai"), phuDuoi: phu(t.deep, "duoi"), ic: {} };
    await Promise.all(icons.flatMap((n) => [["w", "FFFFFF"], ["a", t.acc2]].map(async ([s, c]) => (A.ic[n + s] = await icon(n, c)))));
    return A;
  }
  L360.PptMau = { theme, assets, motif, mix, contrast, dam, nen };
})();
