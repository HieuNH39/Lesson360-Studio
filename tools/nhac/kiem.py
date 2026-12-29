"""Kiểm một bài tự soạn bằng số và ảnh: python3 kiem.py <mã>…  (cần chạy dung.py trước)
Nốt giai điệu so với hoà âm, bè nào kêu ở ô nào, độ giống nhau giữa các đoạn, phổ, khoảng lặng, mối nối vòng."""
import sys, pickle, warnings; warnings.filterwarnings('ignore')
from phoi import *
import xu_ly as X
KY = X.KY
def cau_lap(P): # câu hai ô (cao độ tương đối, nhịp) của từng bè giai điệu lặp y hệt mấy lần
    from collections import defaultdict
    nh, N = P['nhip'], P['o']; D = defaultdict(set)
    for k, (ns, chinh, tr) in P['be'].items():
        if not chinh: continue
        for o in range(0, N - 1):
            c = sorted((round(x[5] - o * nh), round(x[1])) for x in ns if o * nh - .3 <= x[5] < (o + 2) * nh - .3)
            if len(c) >= 6: D[tuple((u, p - c[0][1]) for u, p in c)].add(o)
    ds = [sorted(v) for v in D.values()]; m = max((len(v) for v in ds), default=0); return m, [v for v in ds if len(v) == m][:3]
def so_do(P, y): # mật độ nốt, độ sáng phổ, độ to, tỉ lệ trống của từng đoạn
    o_s = P['nhip'] * P['q']; ed = [o for _, o in P['doan']] + [P['o']]; R = []
    for (t, a), b in zip(P['doan'], ed[1:]):
        z = y[int(a * o_s * SR):int(b * o_s * SR)]; f, S = signal.welch(z.mean(1), SR, nperseg=4096); n = sum(1 for ns, _, _ in P['be'].values() for x in ns if a * P['nhip'] <= x[5] < b * P['nhip']) / ((b - a) * o_s); R.append((t, round(n, 1), round(float((f * S ** .5).sum() / (S ** .5).sum())), round(lufs(z), 1)))
    return R
def bai(id):
    import matplotlib; matplotlib.use('Agg'); import matplotlib.pyplot as plt
    P = pickle.load(open(f'{KHO}/{id}.pkl', 'rb')); y0 = X.doc(f'{RA}/{id}.m4a'); q, nh, N = P['q'], P['nhip'], P['o']; o_s = nh * q; T = P.get('T', 0.); a_, b_ = P.get('diem', (0., P['L'])); H = [HopAm(u, l, g, iv, g, t) for u, l, g, iv, t in P['H']]; y = y0[int(.2 * SR):int((.2 + P['L']) * SR)]; tong = hop = cang = 0; xau = []
    for k, (ns, chinh, tr) in P['be'].items():
        if not chinh: continue
        for t, p, l, v, a, U in ns:
            if U >= N * nh: continue
            h = hop_tai(H, U + .01); c = (round(p) - h.g) % 12; iv = {i % 12 for i in h.iv}; w = l; tong += w
            if c in iv: hop += w
            elif any((c - i) % 12 == 1 for i in iv if i % 12 != 0) and l > 1.6 * 4 * q and U % 8 < .3: cang += w; xau.append(f'{k} ô {int(U // nh) + 1}.{U % nh / 4 + 1:.1f} {KY[round(p) % 12]} trên {h.ten}')
    S, L, on, tr = X.pho(y); C, dtc, _ = X.sac_do(y); O = np.arange(N + 1) * o_s; Xx, T, R = X.dac_trung(O, S, C, dtc, L, on, 4); M = X.giong_nhau(Xx, T, R); Q = np.array([[np.mean([M[i * 4 + k, j * 4 + k] for k in range(4)]) for j in range(N)] for i in range(N)]); D = [(a, b) for (a, b), in zip(P['doan'])]; B = [b for _, b in D] + [N]
    lap = max(((i, j, float(np.mean([Q[i + k, j + k] for k in range(8)]))) for i in range(N - 15) for j in range(i + 8, N - 7)), key=lambda x: x[2]); im = np.sqrt((y[:len(y) // 4410 * 4410].reshape(-1, 4410, 2) ** 2).mean((1, 2))); e = [round(lufs(y[int(a * o_s * SR):int(b * o_s * SR)]), 1) for a, b in zip(B[:-1], B[1:])]; w = lambda s: np.log(np.abs(np.fft.rfft(s.mean(1) * np.hanning(len(s)))) + 1e-3); f = lambda s: float(np.abs(w(s[:4096]) - w(s[4096:])).mean()); A, E = int((.2 + a_) * SR), int((.2 + b_) * SR); noi = f(np.concatenate([y0[E - 4096:E], y0[A:A + 4096]])); noi_goc = f(y0[max(0, A - 4096):A + 4096]); kh = [f(y[int(i * o_s * SR) - 4096:int(i * o_s * SR) + 4096]) for i in range(1, N)]; Cb = X.sac_do(eq(y, ('lp', 180), ('lp', 180)))[0]; n1 = int((P['giong'][1][0] * o_s if len(P['giong']) > 1 else P['L']) / dtc); g = X.do_giong(C[:n1].mean(0), Cb[:n1].mean(0))[0]
    lr = float(np.corrcoef(y[:, 0], y[:, 1])[0, 1])
    print(f"{id}: giai điệu {hop / tong * 100:.0f}% thời lượng là nốt hợp âm, {cang / tong * 100:.1f}% nốt nghịch dài · máy đo giọng {KY[g[1]]}{'m' if g[2] else ''} · hai đoạn 8 ô giống nhau nhất: ô {lap[0] + 1} và {lap[1] + 1} ({lap[2]:.2f}; 1 là y hệt) · LUFS từng đoạn {e} · lặng nhất {20 * np.log10(im.min() + 1e-9):.0f} dB · mối nối gắt bằng {noi / noi_goc:.2f} lần chính vạch nhịp ấy trong bài · tương quan trái phải {lr:.2f}"); [print('   nghịch:', x) for x in xau[:10]]
    fig = plt.figure(figsize=(20, 15)); G = fig.add_gridspec(4, 3, height_ratios=[1.5, 1.1, 1.4, 1.5]); a = fig.add_subplot(G[0, :]); mau = plt.cm.tab10.colors; i = 0
    for k, (ns, chinh, tr) in P['be'].items():
        if chinh:
            for t, p, l, v, _, U in ns:
                if U < N * nh: a.plot([t, t + l], [p, p], color=mau[i % 10], lw=2.6, alpha=min(1, .35 + .7 * v), solid_capstyle='butt')
            a.plot([], [], color=mau[i % 10], lw=3, label=k); i += 1
    lo = a.get_ylim()[0]; [a.axvline(b * o_s, color='k', lw=1.2) for b in B]; [a.text(b * o_s + .3, a.get_ylim()[1] - 1.5, n, fontsize=12, weight='bold') for n, b in D]; [a.text(h.u * q, lo - (1.6 if j % 2 else .2), h.ten, fontsize=6.5, rotation=0) for j, h in enumerate(H)]; a.set_xlim(0, P['L']); a.legend(loc='lower right'); a.set_title(f"{id} – {P['ten']}: giai điệu và hoà âm")
    a = fig.add_subplot(G[1, :]); ks = list(P['be']); Z = np.zeros((len(ks), N))
    for r, k in enumerate(ks):
        for n in P['be'][k][0]:
            if n[5] < N * nh: Z[r, max(0, min(N - 1, int(n[5] // nh)))] += n[3]
    a.imshow(Z / (Z.max(1, keepdims=True) + 1e-9), aspect='auto', cmap='Blues', extent=(0, N, len(ks), 0)); a.set_yticks(np.arange(len(ks)) + .5, ks); [a.axvline(b, color='r', lw=1) for b in B]; a.set_title('Bè nào kêu ở ô nào')
    a = fig.add_subplot(G[2, :2]); d = signal.resample_poly(y.mean(1), 1, 2); f_, u, Pp = signal.spectrogram(d, SR / 2, nperseg=2048, noverlap=512); a.pcolormesh(u, f_, 10 * np.log10(Pp + 1e-11), vmin=-95, vmax=-35, cmap='magma', shading='auto', rasterized=True); a.set_yscale('log'); a.set_ylim(35, 11000); [a.axvline(b * o_s, color='w', lw=.6) for b in B]
    a = fig.add_subplot(G[3, 0]); a.imshow(Q, origin='lower', cmap='viridis', vmin=.3, vmax=1); [(a.axvline(b - .5, color='w', lw=.7), a.axhline(b - .5, color='w', lw=.7)) for b in B[1:-1]]; a.set_title('Tự giống nhau theo ô nhịp')
    a = fig.add_subplot(G[3, 1]); w4 = int(3.5 * SR); dd = np.concatenate([y0[E - w4:E], y0[A:A + w4]]).mean(1); f_, u, Pp = signal.spectrogram(dd, SR, nperseg=2048, noverlap=1536); a.pcolormesh(u - 3.5, f_, 10 * np.log10(Pp + 1e-11), vmin=-95, vmax=-35, cmap='magma', shading='auto', rasterized=True); a.set_yscale('log'); a.set_ylim(40, 14000); a.axvline(0, color='cyan', lw=.8); a.set_title(f'Nghe qua chỗ nối vòng ({b_:.1f} s về {a_:.1f} s)')
    a = fig.add_subplot(G[2, 2]); t = np.arange(len(im)) / 10; a.plot(t, 20 * np.log10(im + 1e-9), 'k', lw=.7); a.set_ylim(-50, -5); [a.axvline(b * o_s, color='r', lw=.8) for b in B]; a.set_title('Độ lớn (dB)'); a = fig.add_subplot(G[3, 2]); a.semilogx(BANG, pho_bang(y), 'b'); a.semilogx(BANG, duong_mau(), 'k--'); a.set_ylim(-35, 15); a.set_title('Phổ trung bình và đường mẫu'); plt.tight_layout(); plt.savefig(f'{XEM}/{id}.png', dpi=58); plt.close()
    im2 = im[5:-5]; vo = int((np.abs(y0) >= .995).sum()); cl = cau_lap(P); sd = so_do(P, y)
    return dict(vo=vo, lap_cau=cl, sd=sd, im_t=float((np.argmin(im2) + 5) / 10), hop=hop / tong * 100, cang=cang / tong * 100, giong=KY[g[1]] + ('m' if g[2] else ''), lap=lap, e=e, im=20 * np.log10(im.min() + 1e-9), noi=noi / noi_goc, lr=lr, P=P, dai=len(y0) / SR - .55, lufs=lufs(y0[int(.2 * SR):E]), tp=20 * np.log10(dinh_that(y0)), mb=os.path.getsize(f'{RA}/{id}.m4a') / 1e6)
if __name__ == '__main__': [bai(k) for k in sys.argv[1:]]
