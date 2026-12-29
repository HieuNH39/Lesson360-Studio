"""Đưa một bài nhạc thu ở ngoài vào Arena (tệp thầy cô có quyền dùng).
    python3 tools/nhac/xu_ly.py <tệp mp3/wav> <mã bài> [--bpm 90] [--nhip 4|3|6] [--giong Am] [--ten "Tên bài"] [--nguon ngoai] [--dai 184] [--noi khop|bai] [--ra thư mục] [--thu]
Việc làm: cắt lặng hai đầu → đo nhịp, vạch nhịp, giọng, các đoạn → chọn chỗ nối vòng khớp nhịp và hoà âm nhất (không có thì chồng mờ 2–4 giây ở vạch nhịp)
→ đưa về −16 LUFS, đỉnh thật −1 dBTP → mp3 không quá 2,4 MB → ghi assets/nhac/nhac.json → vẽ ảnh kiểm tra.
Nhịp, số chỉ nhịp gợi ý lấy từ bảng GOI_Y theo mã bài; --bpm, --nhip, --giong để ép khi máy đo sai. --thu: chỉ phân tích, không ghi vào ứng dụng."""
import sys, os, json, math, argparse, hashlib, subprocess, tempfile, warnings
warnings.filterwarnings('ignore')
import numpy as np
from scipy import signal
from scipy.ndimage import gaussian_filter1d, median_filter
from may import SR, nj, lufs, dinh_that, db, eq
from phoi import gioi_han, BANG, pho_bang, duong_mau, ghi_wav, ma_hoa_mp3, ghi_danh_muc
GOC = os.path.dirname(os.path.abspath(__file__)); RA = os.path.normpath(GOC + '/../../assets/nhac'); XEM = os.environ.get('XEM_NHAC', '/home/claude/bu/xem/nhac')
TEN_PC = ['Đô', 'Đô thăng', 'Rê', 'Mi giáng', 'Mi', 'Pha', 'Pha thăng', 'Sol', 'La giáng', 'La', 'Si giáng', 'Si']; KY = ['C', 'C#', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'Ab', 'A', 'Bb', 'B']
# gợi ý theo lời nhắc: (nhịp đen hoặc phách mỗi phút, số phách mỗi ô)
GOI_Y = dict(phoden=(78, 4), gatroi=(102, 4), domdom=(66, 2), vinhdem=(92, 4), sanhe=(90, 4), chuyentau=(126, 4), hoanglien=(84, 4), caythan=(132, 3), dentroi=(76, 4), vucsau=(80, 4), trongtran=(108, 4), vuan=(118, 4), thuongcang=(96, 2), sanh=(108, 4))
HOP = 441  # 10 ms

def doc(p):
    b = subprocess.run(['ffmpeg', '-v', 'error', '-i', p, '-f', 'f32le', '-ac', '2', '-ar', str(SR), '-'], capture_output=True, check=True).stdout; return np.frombuffer(b, np.float32).reshape(-1, 2).copy()
def cat_lang(y):
    """Bỏ lặng hai đầu; tìm chỗ bài bắt đầu nhỏ dần (nếu có)."""
    k = SR // 100; e = np.sqrt((y[:len(y) // k * k].reshape(-1, k, 2) ** 2).mean((1, 2))); r = np.percentile(e, 95); i = np.nonzero(e > r * db(-46))[0]; a, b = max(0, i[0] - 1) * k, min(len(y), (i[-1] + 15) * k); y = y[a:b]
    m = 100; e = np.sqrt((y[:len(y) // k * k].reshape(-1, k, 2) ** 2).mean((1, 2))); s = np.sqrt(np.convolve(e ** 2, np.ones(m) / m, 'same')); than = np.median(s[len(s) // 5:len(s) * 4 // 5]); c = np.nonzero(s > than * db(-9))[0]; return y, a / SR, (c[-1] + 1) * k / SR  # (âm thanh, số giây bỏ đầu, giây hết thân bài)

def pho(y): # phổ độ lớn (khung 10 ms) và đường khởi âm
    m = y.mean(1); w = 2048; z = np.pad(m, (w // 2, w)); n = len(m) // HOP; win = np.hanning(w).astype(np.float32); S = np.empty((n, w // 2 + 1), np.float32)
    for a in range(0, n, 2000): b = min(n, a + 2000); S[a:b] = np.abs(np.fft.rfft(np.lib.stride_tricks.sliding_window_view(z, w)[a * HOP:b * HOP:HOP][:b - a] * win, axis=1))
    f = np.fft.rfftfreq(w, 1 / SR); mep = np.concatenate([[30, 60, 100, 150], np.geomspace(200, 12000, 33)]); B = np.stack([S[:, (f >= a) & (f < max(b, a + 22))].sum(1) for a, b in zip(mep[:-1], mep[1:])], 1); L = np.log1p(B * 20 / (np.percentile(B, 98) + 1e-9)); d = np.maximum(0, np.diff(L, axis=0, prepend=L[:1]))
    # hiệu so với 2 khung trước cho rõ tiếng gõ mềm
    d2 = np.maximum(0, L - np.roll(L, 2, 0)); d2[:2] = 0; d = .5 * d + .5 * d2; on = d.sum(1); on = on - gaussian_filter1d(on, 40); on = np.maximum(0, on) / (on.std() + 1e-9); tr = d[:, :3].sum(1); return S, L, on, np.maximum(0, tr - gaussian_filter1d(tr, 40)) / (tr.std() + 1e-9)
def sac_do(y): # chroma theo khung 46 ms, bù lệch chuẩn cao độ
    m = signal.resample_poly(y.mean(1), 1, 4); sr = SR / 4; w = 4096; h = 512; f, t, S = signal.stft(m, sr, nperseg=w, noverlap=w - h, boundary='even', padded=True); S = np.abs(S).T; f_ = f[1:]; p = 69 + 12 * np.log2(f_ / 440); ok = (f_ > 60) & (f_ < 2200); mx = (S[:, 1:-1] > S[:, :-2]) & (S[:, 1:-1] > S[:, 2:]); q = S[:, 1:] * ok; dinh = np.pad(mx, ((0, 0), (0, 1))) * q
    w_ = dinh.sum(0); lech = np.angle((w_[ok] * np.exp(2j * math.pi * p[ok])).sum()) / (2 * math.pi); C = np.zeros((len(S), 12)); k = np.round(p - lech).astype(int); g = np.exp(-.5 * ((p - lech - k) / .22) ** 2) * np.exp(-.5 * (np.log2(f_ / 330) / 1.5) ** 2)
    for c in range(12): j = ok & (k % 12 == c); C[:, c] = (np.sqrt(q[:, j]) * g[j]).sum(1)
    return C, h / sr, lech
KM, Km = np.array([5, 2, 3.5, 2, 4.5, 4, 2, 4.5, 2, 3.5, 1.5, 4]), np.array([5, 2, 3.5, 4.5, 2, 4, 2, 4.5, 3.5, 2, 3, 2.6])
def do_giong(c, cb=None):
    """→ [(điểm, chủ âm, 1 nếu thứ)] xếp giảm dần. Cộng ngược bậc năm (bồi âm thứ ba hay làm máy đo nhầm lên quãng năm) và xét thêm nốt bass (cb)."""
    c = c / (c.max() + 1e-9); c = c + .7 * np.roll(c, -7); q = None if cb is None else cb / (cb.max() + 1e-9); r = []
    for g in range(12):
        t = 0 if q is None else .3 * (.6 * q[g] + .25 * q[(g + 7) % 12] + .15 * q[(g + 5) % 12])
        for m, K in ((0, KM), (1, Km)): r.append((float(np.corrcoef(np.roll(c, -g), K)[0, 1] + t), g, m))
    return sorted(r, reverse=True)

# ───────── Nhịp ─────────
@nj
def _phach(on, P, chat):
    n = len(on); D = np.empty(n); T = np.full(n, -1, np.int64); a, b = int(P * .5), int(P * 1.6)
    for i in range(n):
        m = 0.; k = -1
        for d in range(a, b):
            j = i - d
            if j < 0: break
            v = D[j] - chat * math.log(d / P) ** 2
            if v > m: m = v; k = j
        D[i] = on[i] + m; T[i] = k
    return D, T
def do_nhip(on, goi=None, ep=False):
    n = len(on); F = np.fft.rfft(on - on.mean(), 2 * n); ac = np.fft.irfft(np.abs(F) ** 2)[:1200]; ac = ac / ac[0]; r = []
    for b in np.arange(55, 200, .1):
        P = 6000 / b; s = sum(w * np.interp(k * P, np.arange(1200), ac) for k, w in ((1, 1), (2, .8), (4, .6), (.5, .35)) if k * P < 1199)
        if goi: s += .25 * math.exp(-.5 * (math.log2(b / goi) / (.03 if ep else .05)) ** 2)
        else: s += .12 * math.exp(-.5 * (math.log2(b / 105) / .6) ** 2)
        r.append((s, b))
    b = max(r)[1]; P = 6000 / b; D, T = _phach(gaussian_filter1d(on, 1.2), P, 100.); i = int(n * .9 + np.argmax(D[int(n * .9):])); B = []
    while i >= 0: B.append(i); i = T[i]
    B = np.array(B[::-1], float)
    for k in range(len(B)): # tinh chỉnh theo đỉnh khởi âm gần nhất
        j = int(B[k]); a = max(0, j - 3); w = on[a:j + 4]
        if len(w) > 2 and w.max() > .6: q = a + int(np.argmax(w)); B[k] = q + (0 if q in (0, n - 1) else .5 * (on[q - 1] - on[q + 1]) / (on[q - 1] - 2 * on[q] + on[q + 1] - 1e-9))
    B = B / 100; k = np.arange(len(B)); w = np.ones(len(B))
    for _ in range(12): A = np.polyfit(k, B, 1, w=w); e = B - np.polyval(A, k); w = 1 / (1 + (e / .02) ** 2)
    deu = float(np.percentile(np.abs(e), 85)); return 60 / A[0], B, np.polyval(A, k), deu
def vach(B, on, tr, C, dtc, n):
    """Chọn phách nào là đầu ô: trống trầm + đổi hoà âm."""
    c = lambda a, b: C[int(a / dtc):max(int(a / dtc) + 1, int(b / dtc))].mean(0); X = np.array([c(a, b) for a, b in zip(B[:-1], B[1:])]); X /= np.linalg.norm(X, axis=1, keepdims=True) + 1e-9; dh = np.concatenate([[0, 0], 1 - (X[2:] * X[:-2]).sum(1) * .5 - (X[2:] * X[1:-1]).sum(1) * .5]); lay = lambda e, t: e[np.clip((t * 100).astype(int)[:, None] + np.arange(-3, 4), 0, len(e) - 1)].max(1)
    a = lay(tr, B[:-1]); b = lay(on, B[:-1]); z = lambda v: (v - v.mean()) / (v.std() + 1e-9); s = 1.3 * z(dh) + .6 * z(a) + .3 * z(b); r = [s[i::n].mean() for i in range(n)]; return int(np.argmax(r)), [round(float(x), 2) for x in r]

# ───────── Giống nhau, đoạn, chỗ nối ─────────
def dac_trung(O, S, C, dtc, L, on, n):
    """Đặc trưng từng phách (n mỗi ô): hoà âm + phổ + mật độ gõ."""
    B = np.concatenate([np.linspace(a, b, n + 1)[:-1] for a, b in zip(O[:-1], O[1:])]); E = np.append(B[1:], O[-1]); X = np.array([C[int(a / dtc):max(int(a / dtc) + 1, int(b / dtc))].mean(0) for a, b in zip(B, E)]); X = np.nan_to_num(X); X /= np.linalg.norm(X, axis=1, keepdims=True) + 1e-9
    T = np.nan_to_num(np.array([L[int(a * 100):max(int(a * 100) + 1, int(b * 100))].mean(0) for a, b in zip(B, E)])); T = (T - T.mean(0)) / (T.std(0) + .15); R = np.array([[on[int((a + (b - a) * q) * 100):int((a + (b - a) * (q + .25)) * 100) + 1].max(initial=0) for q in (0, .25, .5, .75)] for a, b in zip(B, E)]); R = np.tanh(R / 2); return X, T, R
def giong_nhau(X, T, R):
    a = X @ X.T; a = np.clip((a - .5) / .5, 0, 1); t = T / (np.linalg.norm(T, axis=1, keepdims=True) + 1e-9); d = ((T[:, None] - T[None]) ** 2).mean(2) if len(T) < 900 else None; b = np.exp(-d / .9) if d is not None else np.clip(t @ t.T, 0, 1); r = 1 - np.abs(R[:, None] - R[None]).mean(2); return .5 * a + .32 * b + .18 * r
def tim_noi(M, O, n, toi_da, het, dai_min=95):
    """Mọi cặp vạch nhịp (i, j): nghe tới vạch j rồi nhảy về vạch i. So 2 ô trước và 2 ô sau hai điểm."""
    N = len(O) - 1; r = []
    cheo = lambda a, b, l: float(np.mean([M[a + k, b + k] for k in range(l)])) if a >= 0 and b >= 0 and max(a, b) + l <= len(M) and l > 0 else None
    for j in range(8, N + 1):
        if O[j] > min(toi_da, het + 1.5): break
        for i in range(0, j - 7):
            L = O[j] - O[i]
            if L < min(dai_min, .62 * het): break
            t = cheo((i - 2) * n, (j - 2) * n, 2 * n) if i >= 2 else cheo(0, (j - i) * n, i * n) if i else None; s = cheo(i * n, j * n, min(2 * n, len(M) - j * n)) if j < N else None; v = [x for x in (t, s) if x is not None]
            if not v: continue
            q = (min(v) * .4 + np.mean(v) * .6) - (.06 if len(v) < 2 else 0); r.append((q + .30 * min(1, L / het) + (.02 if (j - i) % 4 == 0 else 0) + (.02 if i % 4 == 0 else 0), q, i, j))
    return sorted(r, reverse=True)
def canh_mau(y, ta, tb, rong=.03):
    """Dịch tb vài mili giây để hai chỗ trùng khít (tương quan sóng, rồi tới khởi âm)."""
    w = int(1.4 * SR); m = y.mean(1); a0, b0 = int((ta - .45) * SR), int((tb - .45) * SR); k = int(rong * SR)
    if a0 < 0: b0 -= a0; a0 = 0
    if b0 + w + k > len(m): w = len(m) - b0 - k
    if w < SR // 3: return tb, 0.
    a = m[a0:a0 + w]; b = m[b0 - k:b0 + w + k]; c = signal.correlate(b, a, 'valid', 'fft'); e = np.sqrt(np.convolve(b ** 2, np.ones(w), 'valid') * (a ** 2).sum()) + 1e-9; c = c / e; i = int(np.argmax(c)); return tb + (i - k) / SR, float(c[i])
def dung_vong(y, a, b, X, cong_suat, vao_nhanh=0):
    """Tệp = đệm 0,2 s + bài tới b (đoạn X giây cuối hoà sang đoạn đứng trước a) + 0,35 s lặp lại sau a. → (mẫu, a, b theo giây trong tệp)
    vao_nhanh: đoạn trước a vào đủ tiếng sau chừng ấy giây (dùng khi bài đã kết, chỉ còn ngân).
    70 ms cuối đã hoàn toàn là đoạn trước a nên trình duyệt giải mã lệch vài chục mili giây vẫn khít."""
    A, B, c = int(round(a * SR)), int(round(b * SR)), int(.07 * SR); x = min(int(X * SR), A, B) ; v = y[:B].copy(); u = np.linspace(0, 1, x - c, dtype=np.float32)[:, None]
    vao, ra = (np.sin(u * math.pi / 2), np.cos(u * math.pi / 2)) if cong_suat else (.5 - .5 * np.cos(math.pi * u), .5 + .5 * np.cos(math.pi * u))
    if vao_nhanh: vao = np.clip(np.arange(x - c, dtype=np.float32)[:, None] / (vao_nhanh * SR), 0, 1)
    v[B - x:B - c] = v[B - x:B - c] * ra + y[A - x:A - c] * vao; v[B - c:B] = y[A - c:A]; d = int(.2 * SR); return np.concatenate([np.zeros((d, 2), np.float32), v, y[A:A + int(.35 * SR)]]).astype(np.float32), a + .2, b + .2

def doan_bai(M, N, n):
    """Chia đoạn theo ô nhịp: biên là chỗ đổi mạnh nhất, nhãn theo độ giống nhau."""
    Q = np.array([[np.mean([M[i * n + k, j * n + k] for k in range(n)]) for j in range(N)] for i in range(N)]); w = 6; K = np.kron([[1, -1], [-1, 1]], np.ones((w, w))) * np.outer(*[np.hanning(2 * w + 2)[1:-1]] * 2); P = np.pad(Q, w, 'edge'); v = np.array([(P[i:i + 2 * w, i:i + 2 * w] * K).sum() for i in range(N + 1)]); v[:3] = v[-3:] = 0; B = [0]
    for i in np.argsort(-v):
        if v[i] < .25 * v.max() or len(B) > 11: break
        if all(abs(i - b) >= 4 for b in B) and N - i >= 3: B.append(int(i))
    B = sorted(B) + [N]; nh = []; mau = []
    for a, b in zip(B[:-1], B[1:]):
        s = [max(np.mean([Q[a + k, c + k + d] for k in range(min(b - a, e - c - d))]) for d in range(0, max(1, e - c - min(b - a, e - c) + 1))) for c, e, _ in mau]; k = int(np.argmax(s)) if s else -1
        if s and s[k] > .80: nh.append(mau[k][2])
        else: z = 'ABCDEFGHIJKL'[len({m[2] for m in mau})]; mau.append((a, b, z)); nh.append(z)
    return B[:-1], nh, Q
def do_doi_giong(C, Cb, dtc, O, chung):
    """Giọng theo từng cửa sổ 8 ô, làm mượt; → [(ô, chủ âm, thứ)]"""
    N = len(O) - 1; E = []
    for i in range(0, N, 2): a, b = O[max(0, i - 3)], O[min(N, i + 5)]; k = slice(int(a / dtc), int(b / dtc)); r = {(g, m): s for s, g, m in do_giong(C[k].mean(0), Cb[k].mean(0))}; E.append(r)
    ds = [(chung[0] + d) % 12 for d in range(12)]; m = chung[1]; V = np.array([[e[(g, m)] for g in ds] for e in E]); D = V[0].copy(); D[0] += .3; T = []
    for v in V[1:]: q = D[:, None] - .55 * (1 - np.eye(12)); T.append(q.argmax(0)); D = q.max(0) + v
    k = int(np.argmax(D)); p = [k]
    for t in T[::-1]: k = int(t[k]); p.append(k)
    p = p[::-1]; r = [(0, ds[p[0]], m)]
    for i in range(1, len(p)):
        if p[i] != p[i - 1]: r.append((i * 2, ds[p[i]], m))
    return r

def chinh_lufs(y, a, b, muc=-16., tran=-1.3):
    g = muc - lufs(y[a:b])
    for _ in range(4): z = gioi_han(y * db(g), db(tran)); g += muc - lufs(z[a:b])
    return z
def ma_hoa(z, f, ten, kb): w = tempfile.mktemp('.wav'); ghi_wav(w, z); ma_hoa_mp3(w, f, ten, kb); os.remove(w); return doc(f)

def ve(f, id, y, z, kq, S, Q, B, nh, O, seam):
    import matplotlib; matplotlib.use('Agg'); import matplotlib.pyplot as plt
    fig = plt.figure(figsize=(19, 11.5)); G = fig.add_gridspec(3, 3, height_ratios=[1, 1.5, 1.5]); T = len(y) / SR; mau = dict(zip('ABCDEFGHIJKL', plt.cm.tab20.colors[::2] + plt.cm.tab20.colors[1::2])); a = fig.add_subplot(G[0, :]); h = SR // 4; e = 10 * np.log10(np.array([(z[i:i + h] ** 2).mean() for i in range(0, len(z) - h, h)]) + 1e-9); t = np.arange(len(e)) / 4 - .2
    for i, (b, n) in enumerate(zip(B, nh)): x1 = O[B[i + 1]] if i + 1 < len(B) else O[-1]; a.axvspan(O[b], x1, color=mau[n], alpha=.35); a.text(O[b] + .3, -8, n, fontsize=13, weight='bold')
    a.plot(t, e, 'k', lw=1); a.set_ylim(-50, -5); a.set_xlim(0, T); a.axvline(kq['a'] - .2, color='g', lw=2); a.axvline(kq['b'] - .2, color='r', lw=2); [a.text(g[0] - .2, -47, KY[g[1]] + ('m' if g[2] else ''), color='navy', fontsize=12) for g in kq['gd']]; a.set_title(f"{id} – {kq['ten']}: {kq['bpm']} phách/phút, {kq['n']} phách/ô; vòng {kq['a'] - .2:.1f} → {kq['b'] - .2:.1f} s; {seam['cach']}, độ khớp {seam['q']:.2f}, tương quan sóng {seam['r']:.2f}", fontsize=13); a.set_ylabel('RMS (dB)')
    a = fig.add_subplot(G[1, :]); D = signal.resample_poly(z.mean(1), 1, 2); q, u, P = signal.spectrogram(D, SR / 2, nperseg=2048, noverlap=512); a.pcolormesh(u - .2, q, 10 * np.log10(P + 1e-11), vmin=-95, vmax=-35, cmap='magma', shading='auto', rasterized=True); a.set_yscale('log'); a.set_ylim(40, 11000); a.set_xlim(0, T); a.axvline(kq['a'] - .2, color='lime'); a.axvline(kq['b'] - .2, color='cyan'); a.set_ylabel('Hz')
    a = fig.add_subplot(G[2, 0]); a.imshow(Q, origin='lower', cmap='viridis', vmin=.3, vmax=1); [(a.axvline(b - .5, color='w', lw=.6), a.axhline(b - .5, color='w', lw=.6)) for b in B]; a.set_title('Tự giống nhau theo ô nhịp')
    A, E = int(kq['a'] * SR), int(kq['b'] * SR); a = fig.add_subplot(G[2, 1]); w = 4 * SR; D = np.concatenate([z[E - w:E], z[A:A + w]]).mean(1); q, u, P = signal.spectrogram(D, SR, nperseg=2048, noverlap=1536); a.pcolormesh(u - 4, q, 10 * np.log10(P + 1e-11), vmin=-95, vmax=-35, cmap='magma', shading='auto', rasterized=True); a.set_yscale('log'); a.set_ylim(40, 14000); a.axvline(0, color='cyan', lw=.8); a.set_title('Nghe qua chỗ nối: 4 giây trước, 4 giây sau')
    a = fig.add_subplot(G[2, 2]); a.semilogx(BANG, pho_bang(z), 'b', label='bài này'); a.semilogx(BANG, duong_mau(), 'k--', label='đường mẫu'); a.legend(); a.set_ylim(-35, 15); a.set_title('Phổ trung bình theo dải'); plt.tight_layout(); plt.savefig(f, dpi=62); plt.close()

def chay(tep, id, bpm=None, nhip=None, giong=None, ten=None, nguon='ngoai', dai=184., noi=None, thu=False, ra=None, in_=True):
    goi = GOI_Y.get(id, (None, 4)); y, bo, het = cat_lang(doc(tep)); T = len(y) / SR; S, L, on, tr = pho(y); C, dtc, lech = sac_do(y); Cb = sac_do(eq(y, ('lp', 180), ('lp', 180)))[0]; n = nhip or goi[1]; n = 2 if n == 6 else n; b0, Btho, Bdeu, deu = do_nhip(on, bpm or goi[0], bool(bpm)); on_dinh = deu < .03; B = Bdeu if on_dinh else gaussian_filter1d(Btho, 2)
    while B[0] - 60 / b0 > -.03: B = np.concatenate([[max(0, B[0] - 60 / b0)], B])
    while B[-1] + 60 / b0 < T: B = np.append(B, B[-1] + 60 / b0)
    ph, dph = vach(B, on, tr, C, dtc, n); O = B[ph::n]; N = len(O) - 1; kk = slice(int(O[0] / dtc), int(het * .7 / dtc)); r = do_giong(C[kk].mean(0), Cb[kk].mean(0)); g, m = (r[0][1], r[0][2]) if not giong else (KY.index(giong.rstrip('m')), int(giong.endswith('m')))
    X, Th, R = dac_trung(O, S, C, dtc, L, on, n); M = giong_nhau(X, Th, R); Bd, nh, Q = doan_bai(M, N, n); GD = do_doi_giong(C, Cb, dtc, O, (g, m)); g, m = GD[0][1], m
    if in_: print(f'{id}: {T:.1f} s (bỏ {bo:.2f} s lặng đầu), thân bài hết ở {het:.1f} s · {b0:.2f} phách/phút (lệch 85%: {deu * 1000:.0f} ms{"" if on_dinh else ", nhịp trôi: ghi từng vạch"}) · đầu ô ở phách {ph} {dph} · giọng {TEN_PC[g]} {"thứ" if m else "trưởng"} (kế: {KY[r[1][1]]}{"m" if r[1][2] else ""}, điểm {r[0][0]:.2f}/{r[1][0]:.2f}) · đoạn {"".join(nh)}')
    toi_da = dai; ds = [] if noi == 'bai' else tim_noi(M, O, n, toi_da, het); P = 60 / b0
    if ds and (ds[0][1] >= .78 or noi == 'khop'):
        _, q, i, j = ds[0]; a = O[i]; X_ = min(P, .7); b, rr = canh_mau(y, a, O[j]); cach = 'nối khớp'
        if a - X_ < .02: # nối về tận đầu bài: chồng mờ sau vạch thay vì trước
            a, b = a + P * 2, b + P * 2; X_ = P * 1.6
            if b * SR > len(y) - 100: a, b = a - P, b - P; X_ = P * .8
        cs = rr < .5; nhanh = 0
    else: # không có chỗ khớp: bài chơi hết rồi vào lại từ đầu, chồng mờ 2–4 giây, vạch nhịp trùng vạch nhịp
        j = max(k for k in range(1, N + 1) if O[k] <= min(toi_da - 4, het + .3)); X_ = min(4., max(2., round(2.6 / (P * n)) * P * n)); a = O[0] + X_; b = O[j] + X_; q = ds[0][1] if ds else 0; rr = 0.; cs = True; rm = lambda t: float(np.sqrt((y[int(t * SR):int((t + 1.) * SR)] ** 2).mean() + 1e-9)); lang = rm(O[j]) / rm(O[0]); nhanh = .012 if lang < .8 else .25 * X_; cach = f'vào lại từ đầu, chồng {X_:.1f} s (đoạn kết {"đã lắng" if lang < .8 else "còn to"})'
        if b * SR > len(y): y = np.concatenate([y, np.zeros((int(b * SR) - len(y) + 100, 2), np.float32)])
    if len(y) < int((a + .4) * SR): raise SystemExit('Bài quá ngắn để nối vòng')
    v, A, E = dung_vong(y, a, b, X_, cs, nhanh); ia, ie = int(.2 * SR), int(E * SR); ten = ten or json.load(open(f'{RA}/nhac.json', encoding='utf-8')).get('bai', {}).get(id, {}).get('ten') or id; kb = min(128, int(2.34e6 * 8 / 1000 / (len(v) / SR))); f = (ra or RA) + f'/{id}.mp3' if not thu else tempfile.mktemp('.mp3'); tran = -1.4
    for _ in range(4): # mã hoá có thể đẩy đỉnh lên: hạ trần tới khi đạt
        z = chinh_lufs(v, ia, ie, -16., tran); d = ma_hoa(z, f, ten, kb); tp = 20 * math.log10(dinh_that(d)); lu = lufs(d[ia:ie])
        if tp <= -1.: break
        tran -= tp + 1.05
    # kiểm chỗ nối trên tệp đã mã hoá: độ đổi phổ tại mối nối so với các vạch nhịp khác
    fx = lambda s: float(np.abs(np.log(np.abs(np.fft.rfft(s[:4096].mean(1) * np.hanning(4096))) + 1e-3) - np.log(np.abs(np.fft.rfft(s[4096:].mean(1) * np.hanning(4096))) + 1e-3)).mean()); w = np.concatenate([d[int(E * SR) - 4096:int(E * SR)], d[int(A * SR):int(A * SR) + 4096]]); kh = [fx(d[int((o + .2) * SR) - 4096:int((o + .2) * SR) + 4096]) for o in O[2:] if 1 < o < b - 1]; gat = float(np.mean(np.array(kh) < fx(w))); nhay = float(np.abs(w[4096] - w[4095]).max())
    mb = os.path.getsize(f) / 1e6; kq = dict(ten=ten, f=f'{id}.mp3', v=hashlib.md5(open(f, 'rb').read()).hexdigest()[:8], dau=.2, a=round(A, 5), b=round(E, 5), bpm=round(b0, 3), n=n, p0=round(float(O[0]) + .2, 4), g=int(g), m=int(m), gd=[[round(float(O[i]) + .2, 2) if i else 0, int(x), int(k)] for i, x, k in GD if O[i] < b], d=[[round(float(O[i]) + .2, 2) if i else 0, z_] for i, z_ in zip(Bd, nh) if O[i] < b], ng=nguon)
    if not on_dinh: kq['o'] = [round(float(x) + .2, 3) for x in O if x < b + 5]
    os.makedirs(XEM, exist_ok=True); ve(f'{XEM}/{id}.png', id, y, d, kq, S, Q, Bd, nh, O, dict(cach=cach, q=q, r=rr))
    if thu: os.remove(f)
    elif not ra: ghi_danh_muc(id, kq)
    print(f'  → {cach} (độ khớp {q:.2f}, tương quan sóng {rr:.2f}): vòng {a:.1f}–{b:.1f} s, dài {b - a:.1f} s · {lu:.1f} LUFS, đỉnh thật {tp:.1f} dBTP · {mb:.2f} MB ({kb} kb/s) · mối nối gắt hơn {gat * 100:.0f}% vạch nhịp, bước nhảy {nhay:.3f} · giọng đổi {[(round(x[0]), KY[x[1]] + ("m" if x[2] else "")) for x in kq["gd"]]} · ảnh {XEM}/{id}.png')
    canh = [] if 135 <= T <= 205 else [f'bài dài {T:.0f} s (nên 140–200)']; canh += ['tệp quá 2,4 MB'] if mb > 2.4 else []; canh += [f'nhịp {b0:.0f} khác gợi ý {goi[0]}'] if goi[0] and abs(b0 / goi[0] - 1) > .06 else []; canh += ['nên nghe lại chỗ nối'] if gat > .97 and cach.startswith('nối') else []
    if canh: print('  CHÚ Ý:', '; '.join(canh))
    return kq
if __name__ == '__main__':
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter); p.add_argument('tep'); p.add_argument('id'); p.add_argument('--bpm', type=float); p.add_argument('--nhip', type=int); p.add_argument('--giong'); p.add_argument('--ten'); p.add_argument('--nguon', default='ngoai'); p.add_argument('--dai', type=float, default=184.); p.add_argument('--noi', choices=['khop', 'bai']); p.add_argument('--thu', action='store_true'); p.add_argument('--ra'); a = p.parse_args()
    chay(a.tep, a.id, a.bpm, a.nhip, a.giong, a.ten, a.nguon, a.dai, a.noi, a.thu, a.ra)
