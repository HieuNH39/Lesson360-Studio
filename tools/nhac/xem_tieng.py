"""Kiểm bộ tiếng động bằng số và ảnh: cao độ từng nốt, độ lớn, độ dài, phổ → ảnh hieu.png"""
import sys, json, warnings; warnings.filterwarnings('ignore')
from may import *
from may import _loc
import matplotlib; matplotlib.use('Agg'); import matplotlib.pyplot as plt
GOC = os.path.dirname(os.path.abspath(__file__)); RA = os.path.normpath(GOC + '/../../assets/nhac'); D = json.load(open(RA + '/nhac.json'))['hieu']; XEM = sys.argv[1] if len(sys.argv) > 1 else '/home/claude/bu/xem/nhac'
def giai(f): return np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True, check=True).stdout, np.float32)
def cao_do(y, p): # tìm đỉnh phổ gần các hoạ âm của nốt mong đợi
    w = y[int(.03 * SR):int(.03 * SR) + 16384]; w = w * np.hanning(len(w)); S = np.abs(np.fft.rfft(w, 1 << 18)); f0 = float(hz(p)); r = []
    for k in (1, 2):
        a, b = (int(f0 * k * 2 ** (c / 12) / SR * (1 << 18)) for c in (-1.2, 1.2)); j = a + int(np.argmax(S[a:b])); r.append((S[j], 1200 * math.log2(j * SR / (1 << 18) / (f0 * k))))
    return max(r)[1]
fig, ax = plt.subplots(5, 3, figsize=(21, 19)); xau = []
for a, (k, h) in zip(ax.flat, D.items()):
    y = giai(f"{RA}/{h['f']}"); i = int(np.argmax(np.abs(y[:int(.15 * SR)]) > .3)); lech = i / SR - .05; f, t, S = signal.spectrogram(y, SR, nperseg=1024, noverlap=640); a.pcolormesh(t, f / 1000, 10 * np.log10(S + 1e-11), vmin=-105, vmax=-35, cmap='magma', shading='auto', rasterized=True); a.set_ylim(0, 12); a.set_title(f"{k} – {h.get('ten', 'tiếng chung')}", fontsize=12); dong = []
    for x, t0, l in h['m']:
        z = y[int((t0 + lech) * SR):int((t0 + lech + l) * SR)]; q = 20 * math.log10(np.abs(z).max() + 1e-9)
        if isinstance(x, int): c = cao_do(z, x); dong.append(f'{c:+.0f}'); a.text(t0, 11, str(x), color='w', fontsize=8); xau += [(k, x, round(c))] if abs(c) > 12 else []
        else: dong.append(f'{x} {q:.0f}'); a.text(t0, 11, x, color='w', fontsize=7, rotation=60)
    print(f'{k:11} lệch giải mã {lech * 1000:+.1f} ms ', ' '.join(dong))
plt.tight_layout(); plt.savefig(XEM + '/hieu.png', dpi=60); print('nốt lệch quá 12 cent:', xau)
