"""Máy âm thanh cho nhạc nền 360° Arena: xử lí tín hiệu, nhạc cụ tổng hợp, bộ mẫu thu, FluidSynth.
Mọi mảng âm thanh là float32 (n, 2), 44100 Hz. Vòng lặp nặng viết bằng numba.
Mẫu ngoài (tải bằng tai_mau.sh, không nằm trong kho mã) đặt ở thư mục biến môi trường MAU; nguồn và giấy phép ghi ở assets/nhac/NGUON.txt."""
import os, math, ctypes, subprocess, hashlib, glob
import numpy as np, numba as nb
from scipy import signal

SR = 44100
CR = 32  # số mẫu giữa hai điểm điều khiển
MAU = os.environ.get('MAU', '/home/claude/nhac-lam/mau/g')
KHO = os.environ.get('KHO_NHAC', '/home/claude/nhac-lam/kho')
os.makedirs(KHO, exist_ok=True)
nj = nb.njit(cache=True, fastmath=True, nogil=True)
KHOI = 1 << 19
TAU = 2 * math.pi
db = lambda x: 10 ** (x / 20)
hz = lambda p: 440.0 * 2 ** ((np.asarray(p, dtype=np.float64) - 69) / 12)

# ───────────────────────── Bộ lọc, nén, bão hoà, không gian ─────────────────────────
def bq(k, f, q=.707, g=0.):
    A = 10 ** (g / 40); w = TAU * min(max(f, 5), SR * .47) / SR; c, s = math.cos(w), math.sin(w); a = s / (2 * q)
    if k == 'lp': b = [(1 - c) / 2, 1 - c, (1 - c) / 2]; d = [1 + a, -2 * c, 1 - a]
    elif k == 'hp': b = [(1 + c) / 2, -(1 + c), (1 + c) / 2]; d = [1 + a, -2 * c, 1 - a]
    elif k == 'bp': b = [a, 0, -a]; d = [1 + a, -2 * c, 1 - a]
    elif k == 'pk': b = [1 + a * A, -2 * c, 1 - a * A]; d = [1 + a / A, -2 * c, 1 - a / A]
    elif k == 'ls': r = 2 * math.sqrt(A) * a; b = [A * ((A + 1) - (A - 1) * c + r), 2 * A * ((A - 1) - (A + 1) * c), A * ((A + 1) - (A - 1) * c - r)]; d = [(A + 1) + (A - 1) * c + r, -2 * ((A - 1) + (A + 1) * c), (A + 1) + (A - 1) * c - r]
    elif k == 'hs': r = 2 * math.sqrt(A) * a; b = [A * ((A + 1) + (A - 1) * c + r), -2 * A * ((A - 1) + (A + 1) * c), A * ((A + 1) + (A - 1) * c - r)]; d = [(A + 1) - (A - 1) * c + r, 2 * ((A - 1) - (A + 1) * c), (A + 1) - (A - 1) * c - r]
    return np.array([[b[0], b[1], b[2], d[0], d[1], d[2]]]) / d[0]
def eq(y, *ds):
    """eq(y, ('hp',80), ('pk',3000,1.,2.5), …)"""
    if not ds: return y
    S = np.vstack([bq(*d) for d in ds])
    if len(y) <= KHOI: return signal.sosfilt(S, y, axis=0).astype(np.float32)
    z = np.zeros((len(S), 2, *y.shape[1:])); o = np.empty(y.shape, np.float32) # bài dài: lọc từng khúc, giữ trạng thái, đỡ tốn bộ nhớ
    for i in range(0, len(y), KHOI): o[i:i + KHOI], z = signal.sosfilt(S, y[i:i + KHOI], axis=0, zi=z)
    return o

@nj
def _nen(y, sc, th, tl, att, rel, knee, mk):
    n = y.shape[0]; aa = math.exp(-1 / (att * SR)); ar = math.exp(-1 / (rel * SR)); g = 0.; o = np.empty_like(y); s = 1 - 1 / tl
    for i in range(n):
        x = 20 * math.log10(max(sc[i], 1e-6)) - th
        r = 0. if x < -knee / 2 else (s * x if x > knee / 2 else s * (x + knee / 2) ** 2 / (2 * knee))
        c = aa if r > g else ar; g = c * g + (1 - c) * r; k = 10 ** ((mk - g) / 20)
        o[i, 0] = y[i, 0] * k; o[i, 1] = y[i, 1] * k
    return o
def nen(y, th=-18., tl=3., att=.008, rel=.12, knee=6., mk=0., sc=None):
    """Nén; th tính theo mức đỉnh của chính tín hiệu (0 = đỉnh 99,9%)."""
    d = np.abs(y).max(1) if sc is None else np.abs(sc).max(1); p = np.percentile(d[::7], 99.7) + 1e-9
    return _nen(y, (d / p).astype(np.float32), th, tl, att, rel, knee, mk)
def bao_hoa(y, day=1.5, lech=0., kho=1.):
    """Bão hoà mềm (lấy mẫu gấp đôi để không răng cưa); lech tạo hoạ âm chẵn như đèn điện tử."""
    p = np.percentile(np.abs(y[::5]), 99.7) + 1e-9
    if len(y) > KHOI: # từng khúc, chồng mép 256 mẫu
        o = np.empty(y.shape, np.float32)
        for i in range(0, len(y), KHOI): x = max(0, i - 256); o[i:i + KHOI] = _bao_hoa(y[x:i + KHOI + 256], day, lech, kho, p)[i - x:i - x + KHOI]
        return o
    return _bao_hoa(y, day, lech, kho, p)
def _bao_hoa(y, day, lech, kho, p):
    u = signal.resample_poly(y / p, 2, 1, axis=0).astype(np.float32)
    w = np.tanh(u * day + lech) - math.tanh(lech); w = signal.resample_poly(w, 1, 2, axis=0)[:len(y)] * p / math.tanh(day)
    return (w * kho + y * (1 - kho)).astype(np.float32)
@nj
def _chorus(y, sau, toc, goc, pha):
    n = y.shape[0]; o = np.empty_like(y)
    for c in range(2):
        for i in range(n):
            s = 0.
            for k in range(3):
                d = (goc * (1 + .33 * k) + sau * math.sin(TAU * (toc * (1 + .17 * k) * i / SR + pha * c + k / 3.))) * SR / 1000; j = i - d; a = int(math.floor(j)); fr = j - a
                if a >= 1: s += y[a, c] * (1 - fr) + y[min(a + 1, n - 1), c] * fr
            o[i, c] = s * .577
    return o
def chorus(y, tron=.4, sau=1.8, toc=.55, goc=9., pha=.25): return (y * (1 - tron * .45) + _chorus(y, sau, toc, goc, pha) * tron).astype(np.float32)
@nj
def _meo(y, lay):
    n = y.shape[0]; o = np.zeros_like(y)
    for i in range(n):
        j = i - lay[i]; a = int(math.floor(j)); fr = j - a
        if a >= 1 and a + 2 < n:
            for c in range(2):
                p0 = y[a - 1, c]; p1 = y[a, c]; p2 = y[a + 1, c]; p3 = y[a + 2, c]
                o[i, c] = p1 + .5 * fr * (p2 - p0 + fr * (2 * p0 - 5 * p1 + 4 * p2 - p3 + fr * (3 * (p1 - p2) + p3 - p0)))
    return o
def bang_tu(y, wow=.35, flut=.06, hat=3):
    """Độ trôi cao độ của máy băng: wow chậm, flutter nhanh (đơn vị mili giây trễ)."""
    R = np.random.default_rng(hat); n = len(y); t = np.arange(n) / SR; s = np.zeros(n)
    for f, a in ((.43, wow), (.71, wow * .6), (6.3, flut), (9.7, flut * .6)): s += a * np.sin(TAU * f * t + R.random() * 6.28)
    return _meo(y, ((s + 3) * SR / 1000).astype(np.float32))
def be_rong(y, r): # mở rộng stereo; dưới 160 Hz luôn giữ giữa
    m = (y[:, 0] + y[:, 1]) * .5; s = (y[:, 0] - y[:, 1]) * .5 * r; s = signal.sosfilt(bq('hp', 160), s).astype(np.float32); return np.stack([m + s, m - s], 1).astype(np.float32)
def pan(y, p):
    if not p: return y
    a = (p + 1) * math.pi / 4; return (y * np.array([math.cos(a), math.sin(a)], np.float32) * 1.4142).astype(np.float32)
_IR = {}
def ir(rt=1.8, tre=.018, sang=.55, tram=1.1, dau=.35, co=1., hat=5):
    """Đáp ứng xung stereo: phản xạ sớm + đuôi khuếch tán, thời gian vang khác nhau theo từng dải tần.
    rt: thời gian vang dải giữa (giây); sang: tỉ lệ vang của dải cao; tram: của dải trầm; dau: độ lớn phản xạ sớm; co: cỡ phòng."""
    k = (rt, tre, sang, tram, dau, co, hat)
    if k in _IR: return _IR[k]
    R = np.random.default_rng(hat); n = int((rt * max(1, tram) * 1.15 + .1) * SR); t = np.arange(n) / SR; o = np.zeros((n, 2))
    f = [0, 180, 420, 1000, 2400, 5200, 9500, 0]; rs = np.interp(range(7), [0, 2, 3, 6], [tram, 1.05, 1, sang * .62])
    w = R.normal(0, 1, (n, 2))
    for i in range(7):
        b = w
        if f[i]: b = signal.sosfilt(signal.butter(2, f[i], 'high', fs=SR, output='sos'), b, axis=0)
        if f[i + 1]: b = signal.sosfilt(signal.butter(2, f[i + 1], 'low', fs=SR, output='sos'), b, axis=0)
        o += b * np.exp(-6.91 * t / (rt * rs[i]))[:, None] * (1 if i < 5 else .8 if i == 5 else .55)
    o *= (1 - np.exp(-t / (.012 * co)))[:, None]; o /= np.sqrt((o ** 2).sum(0)) + 1e-9
    e = np.zeros((n, 2))
    for j in range(18): # phản xạ sớm
        d = (.006 + .078 * (j / 18) ** 1.25 * co) * (1 + R.normal(0, .06)); a = .8 ** j * (1 if R.random() < .5 else -1); c = j % 2; m = int(d * SR)
        if m + 40 < n: e[m, c] += a; e[m + int(R.integers(5, 30)), 1 - c] += a * .55
    e = signal.sosfilt(np.vstack([bq('lp', 6500), bq('hp', 200)]), e, axis=0); e /= np.sqrt((e ** 2).sum(0)) + 1e-9
    z = np.pad(o + e * dau, ((int(tre * SR), 0), (0, 0))); z = signal.sosfilt(bq('hp', 130), z, axis=0); z /= np.sqrt((z ** 2).sum(0).mean()); _IR[k] = z.astype(np.float32); return _IR[k]
def vang(y, r):
    x = y * .82 + y[:, ::-1] * .18; return np.stack([signal.oaconvolve(x[:, c], r[:, c])[:len(y)] for c in (0, 1)], 1).astype(np.float32)
def tre_nhip(y, giay, fb=.42, lan=6, lp=3600., hp=280., dau=.5, rong=1.):
    """Tiếng vọng theo nhịp, nhảy trái phải, mỗi lần tối dần."""
    d = int(giay * SR); o = np.zeros_like(y); m = eq(np.repeat(y.mean(1, keepdims=True), 2, 1), ('hp', hp), ('lp', lp)); g = dau
    for k in range(1, lan + 1):
        if k * d >= len(y): break
        s = np.array([1, 1 - .85 * rong] if k % 2 else [1 - .85 * rong, 1], np.float32); o[k * d:] += m[:-k * d] * g * s; g *= fb; m = eq(m, ('lp', lp))
    return o

# ───────────────────────── Đo ─────────────────────────
_K = np.array([[1.53512485958697, -2.69169618940638, 1.19839281085285, 1, -1.69065929318241, .73248077421585], [1, -2, 1, 1, -1.99004745483398, .99007225036621]])
def may_K(): return _K
def khoi_do(y):
    n = int(.4 * SR); h = n // 4; c = np.zeros(len(y) + 1); z = np.zeros((2, 2, y.shape[1]))
    for j in range(0, len(y), KHOI): a, z = signal.sosfilt(_K, y[j:j + KHOI], axis=0, zi=z); c[j + 1:j + 1 + len(a)] = c[j] + np.cumsum((a ** 2).sum(1))
    i = np.arange(0, max(1, len(y) - n), h); return (c[np.minimum(i + n, len(y))] - c[i]) / n
def lufs(y):
    e = khoi_do(y); l = -.691 + 10 * np.log10(e + 1e-12); e = e[l > -70]; l = l[l > -70]
    if not len(e): return -99.
    m = -.691 + 10 * math.log10(e.mean()); e = e[l > m - 10]; return -.691 + 10 * math.log10(e.mean())
def dinh_that(y): # đỉnh thật (lấy mẫu gấp 4)
    return max(np.abs(signal.resample_poly(y[i:i + SR * 20 + 200], 4, 1, axis=0)).max() for i in range(0, len(y), SR * 20))

# ───────────────────────── FluidSynth ─────────────────────────
class Fluid:
    """Gọi thẳng libfluidsynth: mỗi nốt một kênh nên uốn được từng nốt; nhạc cụ 'Expr' của MuseScore General điều khiển to nhỏ liên tục (CC2)."""
    TEP = {'ms': MAU + '/ms/usr/share/sounds/sf3/MuseScore_General_Full.sf3', 'fr': '/usr/share/sounds/sf2/FluidR3_GM.sf2'}
    KENH = 32
    def __init__(s):
        F = s.F = ctypes.CDLL('libfluidsynth.so.3'); P, I, D = ctypes.c_void_p, ctypes.c_int, ctypes.c_double
        for t, r, a in (('new_fluid_settings', P, []), ('new_fluid_synth', P, [P]), ('fluid_settings_setnum', I, [P, ctypes.c_char_p, D]), ('fluid_settings_setint', I, [P, ctypes.c_char_p, I]), ('fluid_synth_sfload', I, [P, ctypes.c_char_p, I]),
                        ('fluid_synth_program_select', I, [P, I, ctypes.c_uint, ctypes.c_uint, ctypes.c_uint]), ('fluid_synth_noteon', I, [P, I, I, I]), ('fluid_synth_noteoff', I, [P, I, I]), ('fluid_synth_cc', I, [P, I, I, I]), ('fluid_synth_pitch_bend', I, [P, I, I]),
                        ('fluid_synth_pitch_wheel_sens', I, [P, I, I]), ('fluid_synth_system_reset', I, [P]), ('fluid_synth_write_float', I, [P, I, P, I, I, P, I, I]), ('fluid_synth_set_channel_type', I, [P, I, I])): f = getattr(F, t); f.restype = r; f.argtypes = a
        c = F.new_fluid_settings(); F.fluid_settings_setnum(c, b'synth.sample-rate', float(SR)); F.fluid_settings_setnum(c, b'synth.gain', .7)
        for k, v in ((b'synth.dynamic-sample-loading', 1), (b'synth.reverb.active', 0), (b'synth.chorus.active', 0), (b'synth.polyphony', 1024), (b'synth.midi-channels', s.KENH), (b'synth.cpu-cores', 1)): F.fluid_settings_setint(c, k, v)
        s.y = F.new_fluid_synth(c); s.sf = {k: F.fluid_synth_sfload(s.y, p.encode(), 0) for k, p in s.TEP.items() if os.path.exists(p)}
    def ve(s, nots, n, sf='ms', bank=0, prog=0, trong=False, cc=None, sus=None, kenh=None):
        """nots: [(giây, cao, dài giây, lực 0–1, {uon:[(giây tính từ đầu nốt, nửa cung)…], cc2:[(giây, 0–1)…]})]"""
        F, y = s.F, s.y; F.fluid_synth_system_reset(y); K = kenh or s.KENH
        for c in range(K):
            F.fluid_synth_set_channel_type(y, c, 1 if trong else 0); F.fluid_synth_program_select(y, c, s.sf[sf], 128 if trong else bank, prog); F.fluid_synth_pitch_wheel_sens(y, c, 12); F.fluid_synth_cc(y, c, 2, 100); F.fluid_synth_cc(y, c, 11, 127); F.fluid_synth_cc(y, c, 7, 127)
        ev = []
        for j, (t, p, l, v, a) in enumerate(nots):
            c = j % K; i = int(max(0, t) * SR); q = int(round(p)); ve = int(min(127, max(1, v * 127))); u = a.get('uon') if a else None; f0 = p - q
            ev.append((i - 2, 1, 'b', c, f0 + (u[0][1] if u else 0)))
            if a and a.get('cc2'):
                for x, w in a['cc2']: ev.append((i + int(x * SR), 2, 'c', c, 2, int(min(127, max(1, w * 127)))))
            elif not trong: ev.append((i - 2, 1, 'c', c, 2, ve))
            ev.append((i, 3, 'n', c, q, ve)); ev.append((i + int(max(.02, l) * SR), 0, 'f', c, q))
            if u:
                for x, w in u[1:]: ev.append((i + int(x * SR), 2, 'b', c, f0 + w))
        if cc:
            for t, k, w in cc:
                for c in range(K): ev.append((int(t * SR), 2, 'c', c, k, int(min(127, max(0, w * 127)))))
        ev.sort(key=lambda e: (e[0], e[1])); o = np.zeros((n, 2), np.float32); g = 0; dc = o.ctypes.data
        def viet(den):
            nonlocal g
            den = min(den, n)
            if den > g: F.fluid_synth_write_float(y, den - g, dc + g * 8, 0, 2, dc + g * 8, 1, 2); g = den
        for e in ev:
            viet(max(0, e[0])); k = e[2]
            if k == 'n': F.fluid_synth_noteon(y, e[3], e[4], e[5])
            elif k == 'f': F.fluid_synth_noteoff(y, e[3], e[4])
            elif k == 'c': F.fluid_synth_cc(y, e[3], e[4], e[5])
            else: F.fluid_synth_pitch_bend(y, e[3], int(min(16383, max(0, 8192 + e[4] / 12 * 8191))))
        viet(n); return o
_fl = None
def fl():
    global _fl
    if _fl is None: _fl = Fluid()
    return _fl

# ───────────────────────── Bộ mẫu thu ─────────────────────────
def doc_tep(p):
    k = f'{KHO}/m-{hashlib.md5(p.encode()).hexdigest()[:14]}.npy'
    if os.path.exists(k): return np.load(k)
    b = subprocess.run(['ffmpeg', '-v', 'error', '-i', p, '-f', 'f32le', '-ac', '2', '-ar', str(SR), '-'], capture_output=True, check=True).stdout
    a = np.frombuffer(b, np.float32).reshape(-1, 2).copy(); np.save(k, a); return a
def cat_dau(a, nguong=.02, lui=.004): # bỏ khoảng lặng đầu mẫu
    e = np.abs(a).max(1); i = int(np.argmax(e > e.max() * nguong)); return a[max(0, i - int(lui * SR)):]
@nj
def _mau(o, a, i0, ty, m, g0, g1, att, rel, het):
    n = o.shape[0]; na = a.shape[0]
    for i in range(m):
        k = i0 + i
        if k >= n: break
        if k < 0: continue
        x = i * ty + 1.; j = int(x); f = x - j
        if j + 2 >= na: break
        e = 1. if i >= att else i / att
        if i > het: e *= math.exp(-(i - het) / rel)
        if i > het + rel * 7: break
        for c in range(2):
            p0 = a[j - 1, c]; p1 = a[j, c]; p2 = a[j + 1, c]; p3 = a[j + 2, c]
            o[k, c] += (p1 + .5 * f * (p2 - p0 + f * (2 * p0 - 5 * p1 + 4 * p2 - p3 + f * (3 * (p1 - p2) + p3 - p0)))) * e * (g0 if c == 0 else g1)
TEN = {'C': 0, 'D': 2, 'E': 4, 'F': 5, 'G': 7, 'A': 9, 'B': 11}
def ten_not(s): # 'A#2' 'As2' → midi (C4 = 60)
    i = 1; p = TEN[s[0]]
    if s[1] in '#s': p += 1; i = 2
    elif s[1] == 'b': p -= 1; i = 2
    return p + 12 * (int(s[i:]) + 1)
class BoMau:
    def __init__(s, ds): s.ds = ds; s.nho = {}; s.lan = 0     # ds: [(cao, lớp lực 0–1, đường dẫn)]
    def lay(s, d):
        if d[2] not in s.nho:
            a = cat_dau(doc_tep(d[2])); s.nho[d[2]] = a / (np.sqrt((a[:SR // 2] ** 2).mean()) * 6 + 1e-9)
        return s.nho[d[2]]
    def ve(s, nots, n, att=.002, rel=.12, luc=1.6, sang=0., hat=1, rong=1.):
        o = np.zeros((n, 2), np.float32); R = np.random.default_rng(hat); lp = sorted({d[1] for d in s.ds})
        for t, p, l, v, a in nots:
            q = min(lp, key=lambda x: abs(x - v)); c = [d for d in s.ds if d[1] == q] or s.ds; m = min(abs(d[0] - p) for d in c); c = [d for d in c if abs(d[0] - p) == m]; d = c[s.lan % len(c)]; s.lan += 1; w = s.lay(d)
            if sang and v < .85: # gõ nhẹ thì tối hơn
                f = 1500 * (1 + 9 * v ** 1.5) * sang; w = eq(w[:int((l + rel * 7 + .1) * SR * 1.3) + 400], ('lp', f))
            g = v ** luc * 1.4; x = R.normal(0, .02) * rong; ty = 2 ** ((p - d[0]) / 12); _mau(o, w, int(t * SR), ty, int((l + rel * 8) * SR), g * (1 - x), g * (1 + x), att * SR, rel * SR, int(l * SR))
        return o
def _tim(m): return sorted(glob.glob(f'{MAU}/{m}', recursive=True))
def piano(): # Salamander Grand Piano V3, Alexander Holm, CC BY 3.0
    return BoMau([(ten_not(os.path.basename(p).split('v')[0]), {5: .3, 9: .6, 12: .9}[int(p.rsplit('v', 1)[1][:-4])], p) for p in _tim('audio-samples-piano-velocity*/package/audio/*.ogg')])
def dung_san(): # đàn dương cầm đứng, VSCO 2 CE (CC0): tệp đánh số cách nhau hai nửa cung… từ La0
    r = []
    for p in _tim('minicut*/package/VSCO-2-CE/Keys/Upright Piano/*.wav'): k = int(p[-7:-4]); r.append((21 + k * 2, .6, p))
    return BoMau(r)
def tone(ten): return BoMau([(ten_not(os.path.basename(p)[:-4].split(' ')[0]), .7, p) for p in _tim(f'tonejs-instrument-{ten}-mp3*/package/*.mp3')])
def pi(ten): return cat_dau(doc_tep(f'{MAU}/supersonic-scsynth-samples-0.107.2/package/samples/{ten}.flac'), .01, .001) # mẫu trống Sonic Pi (CC0)

# ───────────────────────── Đường nét cho nhạc cụ một bè (sáo, khèn, bầu, nhị, synth lead) ─────────────────────────
@nj
def _net(nn, ts, ps, ls, vs, lien, vut, rg, glide, m, truot, att, nha, r_hz, r_sau, r_tre, vut_t, hoi, R):
    dt = CR / SR; cao = np.zeros(m); to = np.zeros(m); go = np.full(m, -1, np.int32); cur = ps[0]; a = 0.; pv = 0.; k = 0; tu = -9.; dich = ps[0]; trg = 0.; sd = 0.; kt = 1.; sw = 0.; lv = 0.
    for i in range(m):
        t = i * dt
        while k < nn and ts[k] <= t:
            tu = ts[k]; dich = ps[k]; trg = vs[k]; lv = ls[k]; go[i] = k; sd = r_sau * rg[k]
            if not lien[k]: cur = dich + vut[k]; kt = 1 - math.exp(-dt / vut_t)
            else: kt = 1 - math.exp(-dt / max(.002, truot * glide[k]))
            k += 1
        x = t - tu; on = tu >= 0 and x < lv
        if on: # nốt dài phồng nhẹ rồi xuôi
            g = trg * (1 + hoi * (math.sin(math.pi * min(1, x / max(lv, .05))) - .4) * min(1, lv / .5))
            if x < .018 and go[max(0, i - 0)] == -2: g *= .5
        else: g = 0.
        a += (g - a) * (1 - math.exp(-dt / (att if g > a else nha))); cur += (dich - cur) * kt
        e = min(1, max(0., (x - r_tre) / .28)) if on else 1.; pv += dt * r_hz * (1 + .05 * R[i % len(R)]); sw += (R[(i // 40) % len(R)] * .025 - sw) * .02
        cao[i] = cur + sd * e * math.sin(TAU * pv) + sw; to[i] = a * (1 + .05 * e * math.sin(TAU * pv + .9) * (sd > 0))
    return cao, to, go
def net(nots, n, truot=.035, att=.03, nha=.07, rung=(5.2, .22, .24), vut=-.5, vut_t=.035, hoi=.16, hat=2):
    """Nối các nốt thành một hơi: luyến, vuốt đầu nốt, rung trễ. nots phải xếp theo thời gian."""
    N = sorted(nots, key=lambda x: x[0]); e = []
    for i, (t, p, l, v, a) in enumerate(N): # nốt láy (hoa mĩ) thành nốt con đứng trước
        a = a or {}
        if a.get('lay'): d = min(.075, l * .3); e.append((t, p + a['lay'], d, v * .9, {**a, 'lay': None, 'mem': 1})); e.append((t + d, p, l - d, v, {**a, 'lien': 1, 'nhanh': 1}))
        else: e.append((t, p, l, v, a))
    ts = np.array([x[0] for x in e]); ps = np.array([float(x[1]) for x in e]); ls = np.array([x[2] for x in e]); vs = np.array([x[3] for x in e]); L = len(e)
    lien = np.array([1 if (e[i][4].get('lien') or (i and e[i][0] - (e[i - 1][0] + e[i - 1][2]) < .012 and not e[i][4].get('dut'))) and i else 0 for i in range(L)])
    vu = np.array([e[i][4].get('vut', vut) for i in range(L)], float); rg = np.array([e[i][4].get('rung', 1. if e[i][2] > .28 else 0.) for i in range(L)], float); gl = np.array([.35 if e[i][4].get('nhanh') else e[i][4].get('truot', 1.) for i in range(L)], float)
    R = np.random.default_rng(hat).normal(0, 1, 4096); return _net(L, ts, ps, ls, vs, lien, vu, rg, gl, n // CR + 2, truot, att, nha, rung[0], rung[1], rung[2], vut_t, hoi, R)

@nj
def _hoa_am(cao, to, n, H, mu, on_g, hat, bp):
    o = np.zeros(n, np.float32); ph = 0.; K = len(H); s1 = 0.; s2 = 0.; x = np.uint32(hat); lp = 0.
    for i in range(n):
        j = i // CR; f = (i % CR) / CR; p = cao[j] * (1 - f) + cao[j + 1] * f; a = to[j] * (1 - f) + to[j + 1] * f
        if a < 1e-5: ph = ph % 1.; continue
        hzz = 440. * 2 ** ((p - 69) / 12); ph += hzz / SR
        if ph > 1e4: ph -= 1e4
        s = 0.
        for k in range(K):
            if hzz * (k + 1) > 15000: break
            s += H[k] * a ** mu[k] * math.sin(TAU * (k + 1) * ph)
        x ^= (x << np.uint32(13)) & np.uint32(0xFFFFFFFF); x ^= x >> np.uint32(17); x ^= (x << np.uint32(5)) & np.uint32(0xFFFFFFFF); w = x / 2147483648. - 1.
        g = math.tan(math.pi * min(.45, hzz * bp / SR)); q = .45; h = (w - (q + g) * s1 - s2) / (1 + g * (g + q)); b = g * h + s1; s1 = g * h + b; l = g * b + s2; s2 = g * b + l # hơi thở lọc quanh nốt
        o[i] = s + (b * .8 + w * .12) * on_g * a ** 1.3
    return o
# Phổ hoạ âm: sáo trúc (ấm, ít bậc cao), sáo Mông/khèn (lưỡi gà, giàu hoạ âm), kèn bầu, nhị
PHO = {
    'sao': ([1, .42, .20, .085, .05, .028, .015, .008], [1, 1.5, 1.9, 2.2, 2.5, 2.8, 3, 3.2], .10),
    'saomong': ([1, .34, .62, .22, .34, .12, .17, .07, .08, .035, .04, .02], [1, 1.15, 1.2, 1.35, 1.4, 1.6, 1.6, 1.8, 1.9, 2, 2, 2.2], .05),
    'khen': ([.8, .75, .62, .5, .42, .33, .26, .2, .16, .12, .09, .07, .05, .04], [1, 1, 1.1, 1.15, 1.2, 1.25, 1.3, 1.4, 1.5, 1.6, 1.7, 1.8, 1.9, 2], .03),
    'ken': ([.45, .7, .85, .8, .62, .5, .4, .32, .24, .17, .12, .09, .06, .04], [1, 1, 1, 1.1, 1.15, 1.2, 1.3, 1.4, 1.5, 1.6, 1.8, 2, 2, 2], .02),
    'nhi': ([1, .82, .5, .56, .34, .2, .24, .13, .1, .08, .06, .045, .03, .02], [1, 1, 1.05, 1.1, 1.2, 1.3, 1.3, 1.5, 1.6, 1.7, 1.8, 2, 2, 2], .035)}
def hoi(nots, n, pho='sao', on=None, bp=1.6, **k):
    """Nhạc cụ hơi hoặc kéo, cộng hoạ âm; độ sáng đổi theo độ to."""
    H, mu, g = PHO[pho]; c, a, _ = net(nots, n, **k); y = _hoa_am(c, a, n, np.array(H, float), np.array(mu, float), (g if on is None else on), 12345 + len(nots), bp); return np.stack([y, y], 1)

@nj
def _bau(cao, to, go, n, H, tau, v, go_on):
    K = len(H); e = np.zeros(K); d = np.zeros(K); o = np.zeros(n, np.float32); ph = 0.; tt = 9.; x = np.uint32(777)
    for i in range(n):
        j = i // CR; f = (i % CR) / CR; p = cao[j] * (1 - f) + cao[j + 1] * f; hzz = 440. * 2 ** ((p - 69) / 12)
        if i % CR == 0 and go[j] >= 0:
            q = v[go[j]]
            if q > 0: # q < 0: chỉ nhấn cần, không gảy lại
                tt = 0.
                for k in range(K): e[k] = e[k] * .25 + H[k] * q ** (1 + .22 * k); d[k] = math.exp(-1 / (SR * tau / (1 + .55 * k) * (220. / hzz) ** .25))
        ph += hzz / SR; s = 0.
        for k in range(K):
            if hzz * (k + 1) < 14000: s += e[k] * math.sin(TAU * (k + 1) * ph)
            e[k] *= d[k]
        x ^= (x << np.uint32(13)) & np.uint32(0xFFFFFFFF); x ^= x >> np.uint32(17); x ^= (x << np.uint32(5)) & np.uint32(0xFFFFFFFF); w = x / 2147483648. - 1.
        o[i] = s * min(1., tt * 700) + w * go_on * math.exp(-tt * 260); tt += 1 / SR
    return o
def dan_bau(nots, n, tau=1.5, truot=.07, rung=(5.6, .32, .16), **k):
    """Đàn bầu: tiếng bồi âm trong, ngân dài, luyến bằng cần. Nốt có {'nhan':1} là uốn cần, không gảy lại."""
    N = sorted(nots, key=lambda x: x[0]); N = [(t, p, l, v, {**(a or {}), **({'lien': 1} if (a or {}).get('nhan') else {'dut': 1})}) for t, p, l, v, a in N]; c, a, go = net(N, n, truot=truot, rung=rung, vut=k.pop('vut', -.35), vut_t=.05, **k)
    V = []  # lực theo thứ tự nốt con giống net()
    for t, p, l, v, a_ in N: V += [v, -1.] if a_.get('lay') else [-1. if a_.get('nhan') else v]
    y = _bau(c, a, go, n, np.array([1, .5, .26, .17, .09, .055, .03, .02]), tau, np.array(V, float), .10); return np.stack([y, y], 1)

# ───────────────────────── Dây gảy (Karplus–Strong) ─────────────────────────
@nj
def _ks(f, n, v, s, t60, vt, hat, cung):
    P0 = SR / f[0]; N = int(SR / f.min() * 1.15) + 8; b = np.zeros(N); o = np.empty(n, np.float32); w = 0; L = int(P0) + 1; ex = np.zeros(L + 2); x = np.uint32(hat); lp = 0.; k = .12 + .8 * v * cung
    for i in range(L): # xung gảy: tam giác lọc theo lực + chút nhiễu
        x ^= (x << np.uint32(13)) & np.uint32(0xFFFFFFFF); x ^= x >> np.uint32(17); x ^= (x << np.uint32(5)) & np.uint32(0xFFFFFFFF); r = x / 2147483648. - 1.
        lp += k * ((1. if i < 3 else 0.) * 2.2 + r * .32 - lp); ex[i] = lp
    m = max(1, int(P0 * vt)); y1 = 0.
    for i in range(n):
        ff = f[min(len(f) - 1, i // CR)]; D = SR / ff - s; j = w - D; j0 = int(math.floor(j)); u = j - j0
        a = b[(j0 - 1) % N]; c = b[j0 % N]; d = b[(j0 + 1) % N]; e = b[(j0 + 2) % N]
        z = c + .5 * u * (d - a + u * (2 * a - 5 * c + 4 * d - e + u * (3 * (c - d) + e - a)))
        g = 10 ** (-3 / (t60 * ff)); q = ((1 - s) * z + s * y1) * g; y1 = z
        if i < L: q += ex[i]
        if m <= i < L + m: q -= ex[i - m] * .92
        b[w % N] = q; w += 1
        if w >= N * 1000: w -= N * 1000 - N
        o[i] = q
    return o
_THAN = {'tranh': ((190, 4, 5), (340, 5, 4), (560, 5, 3.5), (980, 4, 3), (2300, 2, 3.5), (5200, 1.2, 2)), 'ghita': ((105, 4, 6), (205, 4, 4), (420, 4, 2.5), (2600, 1.2, 2)), 'nguyet': ((260, 4, 5), (620, 4, 4), (1300, 3, 3))}
def gay(nots, n, than='tranh', sang=.16, t60=4.2, vt=.11, ngan=.3, luc=1.25, cung=1., hat=7):
    """Đàn dây gảy. {'uon':[(giây, nửa cung)…]} nhấn; {'rung':x} rung; 've' (tremolo) xử lí ở phần soạn."""
    o = np.zeros((n, 2), np.float32); R = np.random.default_rng(hat); nho = {}
    for t, p, l, v, a in nots:
        a = a or {}; T = t60 * (262 / float(hz(p))) ** .45; m = int(min(l + ngan * 6, T * 1.1, 5) * SR); u = a.get('uon'); rg = a.get('rung', 0); key = (round(p, 2), round(v * 10), m // 8000, R.integers(0, 3)) if not u and not rg else None
        if key and key in nho: y = nho[key]
        else:
            M = m // CR + 2; tt = np.arange(M) * CR / SR; q = np.full(M, float(p))
            if u: q += np.interp(tt, [x for x, _ in u], [w for _, w in u])
            if rg: q += rg * .28 * np.clip((tt - .12) / .2, 0, 1) * np.sin(TAU * 5.8 * tt) * np.exp(-tt / 1.6)
            y = np.stack([_ks(hz(q + d), m, min(1, v), min(.5, sang * (1.25 - .4 * v) * (262 / float(hz(p))) ** .95), T, vt, int(R.integers(1, 1 << 30)), cung) for d in (-.012, .012)], 1); y = y * .75 + y[:, ::-1] * .25
            if key: nho[key] = y
        i = int(t * SR); k = min(m, n - i, len(y))
        if k <= 0: continue
        e = np.ones(k, np.float32); h = int(l * SR)
        if h < k: e[h:] = np.exp(-np.arange(k - h) / SR / ngan)
        e[-min(k, 600):] *= np.linspace(1, 0, min(k, 600)); o[i:i + k] += y[:k] * (e * v ** luc * R.uniform(.94, 1.06))[:, None]
    return eq(o, *[('pk', f, q, g) for f, q, g in _THAN[than]], ('hp', 70))

# ───────────────────────── Synth điện tử ─────────────────────────
@nj
def _blep(t, dt):
    if t < dt: t /= dt; return t + t - t * t - 1.
    if t > 1 - dt: t = (t - 1) / dt; return t * t + t + t + 1.
    return 0.
@nj
def _cua(o, i0, m, f, lech, pn, pha, A, D, S, Rl, gate, fc, fe, fd, res, v, vuong, FC):
    n = o.shape[0]; K = len(lech); ph = pha.copy(); inc = np.empty(K)
    for k in range(K): inc[k] = f * 2 ** (lech[k] / 1200) / SR
    s = np.zeros(4); aa = 1 - math.exp(-1 / (A * SR)); ad = 1 - math.exp(-1 / (D * SR)); ar = math.exp(-1 / (Rl * SR)); e = 0.; st = 0
    for i in range(m):
        q = i0 + i
        if q >= n: break
        if st == 0:
            e += (1.25 - e) * aa
            if e >= 1: e = 1.; st = 1
        elif st == 1: e += (S - e) * ad
        if i >= gate: e *= ar
        if i > gate and e < 1e-4: break
        L = 0.; R = 0.
        for k in range(K):
            ph[k] += inc[k]
            if ph[k] >= 1: ph[k] -= 1
            w = 2 * ph[k] - 1 - _blep(ph[k], inc[k])
            if vuong > 0: # trộn sóng vuông
                h = ph[k] + .5 - .12 * vuong
                if h >= 1: h -= 1
                w = w * (1 - vuong * .5) - (2 * h - 1 - _blep(h, inc[k])) * vuong * .75
            L += w * (1 - pn[k]) ; R += w * pn[k]
        c = min(.46 * SR, (fc + fe * math.exp(-i / (fd * SR))) * FC[min(len(FC) - 1, q // CR)]); g = math.tan(math.pi * c / SR); kq = 2 - 1.85 * res; de = 1 / (1 + g * (g + kq))
        for ch in range(2):
            x = L if ch == 0 else R; s1 = s[ch * 2]; s2 = s[ch * 2 + 1]; hp = (x - (kq + g) * s1 - s2) * de; bp = g * hp + s1; s[ch * 2] = g * hp + bp; lp = g * bp + s2; s[ch * 2 + 1] = g * bp + lp; o[q, ch] += lp * e * v
def cua(nots, n, so=5, lech=11., A=.01, D=.3, S=.7, Rl=.15, fc=1800., fe=0., fd=.2, res=.2, vuong=0., mo=None, theo=.0, hat=3, luc=1.2):
    """Chùm răng cưa lệch giọng + lọc (pad, lead, chặt hợp âm). mo: [(giây, hệ số mở bộ lọc)…]; theo: bộ lọc mở theo cao độ."""
    o = np.zeros((n, 2), np.float32); R = np.random.default_rng(hat); FC = np.ones(2) if mo is None else np.interp(np.arange(n // CR + 2) * CR / SR, [x for x, _ in mo], [w for _, w in mo])
    for t, p, l, v, a in nots:
        c = np.linspace(-1, 1, so) * lech + R.normal(0, lech * .08, so); pn = np.clip(.5 + np.array([(-1) ** k * (.12 + .38 * abs(x)) for k, x in enumerate(np.linspace(-1, 1, so))]), 0, 1) if so > 1 else np.array([.5]); f = float(hz(p)); kf = (f / 262) ** theo
        _cua(o, int(t * SR), int((l + Rl * 7) * SR), f, c, pn, R.random(so), A, D, S, Rl, int(l * SR), fc * kf * (.6 + .5 * v), fe * kf * v, fd, res, .42 / math.sqrt(so) * v ** luc, vuong, FC)
    return o
@nj
def _bass(cao, to, go, n, vuong, sub, fc, fe, fd, res, dv):
    o = np.zeros(n, np.float32); ph = 0.; ph2 = 0.; s1 = 0.; s2 = 0.; tt = 9.; s3 = 0.; s4 = 0.
    for i in range(n):
        j = i // CR; f = (i % CR) / CR; p = cao[j] * (1 - f) + cao[j + 1] * f; a = to[j] * (1 - f) + to[j + 1] * f; hzz = 440. * 2 ** ((p - 69) / 12); d = hzz / SR
        if i % CR == 0 and go[j] >= 0: tt = 0.
        ph += d; ph -= math.floor(ph); ph2 += d * .5; ph2 -= math.floor(ph2); w = 2 * ph - 1 - _blep(ph, d); h = ph + .5; h -= math.floor(h); q = w - (2 * h - 1 - _blep(h, d)); x = w * (1 - vuong) + q * vuong * .8
        c = min(.4 * SR, fc + fe * math.exp(-tt / fd) * a); g = math.tan(math.pi * c / SR); k = 2 - 1.8 * res; de = 1 / (1 + g * (g + k)); hp = (x - (k + g) * s1 - s2) * de; bp = g * hp + s1; s1 = g * hp + bp; lp = g * bp + s2; s2 = g * bp + lp
        o[i] = (math.tanh(lp * dv) * (1 - .4 * sub) + sub * math.sin(TAU * ph)) * a; tt += 1 / SR
    return o
def bass_dt(nots, n, vuong=.3, sub=.6, fc=260., fe=1400., fd=.12, res=.25, dv=1.4, **k):
    k = {'truot': .02, 'att': .004, 'nha': .03, 'rung': (5, 0, 1), 'vut': 0., 'hoi': 0., **k}; N = [(t, p, l, v, {**(a or {}), 'dut': 0 if (a or {}).get('truot') else 1}) for t, p, l, v, a in nots]; c, a, g = net(N, n, **k); y = _bass(c, a, g, n, vuong, sub, fc, fe, fd, res, dv); return np.stack([y, y], 1)
@nj
def _lead(cao, to, n, lech, vuong, fc, theo, res):
    o = np.zeros((n, 2), np.float32); K = len(lech); ph = np.linspace(.1, .8, K); s = np.zeros(4)
    for i in range(n):
        j = i // CR; f = (i % CR) / CR; p = cao[j] * (1 - f) + cao[j + 1] * f; a = to[j] * (1 - f) + to[j + 1] * f
        if a < 1e-5: continue
        hzz = 440. * 2 ** ((p - 69) / 12); L = 0.; R = 0.
        for k in range(K):
            d = hzz * 2 ** (lech[k] / 1200) / SR; ph[k] += d; ph[k] -= math.floor(ph[k]); w = 2 * ph[k] - 1 - _blep(ph[k], d); h = ph[k] + .5; h -= math.floor(h); q = w - (2 * h - 1 - _blep(h, d)); x = w * (1 - vuong) + q * vuong * .8
            if k % 2: L += x * .7; R += x * 1.
            else: L += x * 1.; R += x * .7
        c = min(.4 * SR, (fc + theo * hzz) * (.45 + .75 * a)); g = math.tan(math.pi * c / SR); kq = 2 - 1.8 * res; de = 1 / (1 + g * (g + kq))
        for ch in range(2):
            x = L if ch == 0 else R; s1 = s[ch * 2]; s2 = s[ch * 2 + 1]; hp = (x - (kq + g) * s1 - s2) * de; bp = g * hp + s1; s[ch * 2] = g * hp + bp; lp = g * bp + s2; s[ch * 2 + 1] = g * bp + lp; o[i, ch] = lp * a / K ** .5
    return o
def lead(nots, n, lech=(-7, 0, 6), vuong=.2, fc=900., theo=3.2, res=.15, **k): k = {'truot': .03, 'att': .012, 'nha': .09, 'rung': (5.4, .2, .28), 'vut': -.25, **k}; c, a, _ = net(nots, n, **k); return _lead(c, a, n, np.array(lech, float), vuong, fc, theo, res)
def ep(nots, n, chi=1., tat=1.9, hat=4, luc=1.2): # đàn điện FM kiểu Rhodes: thân tròn + thanh kim loại
    o = np.zeros((n, 2), np.float32); R = np.random.default_rng(hat)
    for t, p, l, v, a in nots:
        f = float(hz(p)); T = tat * (262 / f) ** .35; m = int(min(l + .5, T * 3) * SR); tt = np.arange(m) / SR; i = int(t * SR); k = min(m, n - i)
        if k <= 0: continue
        e = np.exp(-tt / T) * np.where(tt > l, np.exp(-(tt - l) / .09), 1) * np.minimum(1, tt / .002); x = 1.35 * v ** 1.4 * np.exp(-tt / (T * .45)) * chi; y = np.sin(TAU * f * tt + x * np.sin(TAU * f * tt + .3)) + .32 * np.sin(TAU * f * tt * 1.0015 + .5 * x * np.sin(TAU * 2 * f * tt)) + .16 * chi * v * np.exp(-tt / .09) * np.sin(TAU * 7.0 * f * tt + .6 * np.sin(TAU * 14 * f * tt)) * (f < 900)
        o[i:i + k] += ((y * e)[:k] * v ** luc * .3)[:, None]
    tr = np.arange(n) / SR; o *= np.stack([1 + .16 * np.sin(TAU * 4.6 * tr), 1 - .16 * np.sin(TAU * 4.6 * tr)], 1).astype(np.float32); return o
def chuong(nots, n, bo=((1, 1, 2.2), (2.0, .42, 1.5), (3.01, .22, .9), (4.2, .16, .6), (5.4, .09, .35), (8.9, .05, .14)), att=.0015, hat=5, luc=1.3, rong=.35):
    """Gõ kim loại, thuỷ tinh, gỗ: tổng hoạ âm tắt dần. bo: (bội số, độ lớn, thời gian tắt)."""
    o = np.zeros((n, 2), np.float32); R = np.random.default_rng(hat)
    for t, p, l, v, a in nots:
        f = float(hz(p)); T = (523 / f) ** .4; m = int(min(6, max(x[2] for x in bo) * T * 4.5) * SR); tt = np.arange(m) / SR; i = int(t * SR); k = min(m, n - i); y = np.zeros(m)
        if k <= 0: continue
        for q, g, d in bo:
            if f * q < 16000: y += g * v ** (.25 * q ** .5) * np.exp(-tt / (d * T)) * np.sin(TAU * f * q * tt * (1 + R.normal(0, .0004)) + R.random() * .5)
        y *= np.minimum(1, tt / att) * v ** luc * .3; x = .5 + rong * R.uniform(-.5, .5); o[i:i + k, 0] += (y[:k] * math.cos(x * math.pi / 2) * 1.41); o[i:i + k, 1] += (y[:k] * math.sin(x * math.pi / 2) * 1.41)
    return o
GO_GO = ((1, 1, .42), (3.93, .3, .11), (9.4, .09, .035), (2.01, .05, .2))           # marimba
KALIMBA = ((1, 1, .85), (2.0, .08, .5), (5.4, .2, .10), (8.2, .1, .05))
THUY_TINH = ((1, 1, 2.6), (2.32, .22, 1.5), (4.25, .12, .8), (6.63, .05, .4))
DAN_DA = ((1, 1, .5), (2.68, .5, .2), (5.2, .25, .08), (7.4, .1, .04))               # đàn đá, thanh tre

# ───────────────────────── Trống ─────────────────────────
def _on(n, hat): return np.random.default_rng(hat).normal(0, 1, n)
def _loc(y, *d): return signal.sosfilt(np.vstack([bq(*x) for x in d]), y)
def kick(f0=48., f1=170., tf=.03, ta=.22, click=.35, day=1.6, dai=.6, hat=1):
    n = int(dai * SR); t = np.arange(n) / SR; f = f0 + (f1 - f0) * np.exp(-t / tf) + 700 * np.exp(-t / .0025) * click; y = np.sin(TAU * np.cumsum(f) / SR) * np.exp(-t / ta) + click * .5 * _loc(_on(n, hat), ('bp', 3200, .8)) * np.exp(-t / .004)
    y = np.tanh(y * day) / math.tanh(day); return (y * np.minimum(1, (n - np.arange(n)) / 900)).astype(np.float32)
def snare(f=190., ta=.09, on=.75, tn=.14, sang=(1100, 9500), day=1.3, dai=.45, hat=2):
    n = int(dai * SR); t = np.arange(n) / SR; y = np.sin(TAU * np.cumsum(f * (1 + .5 * np.exp(-t / .008))) / SR) * np.exp(-t / ta) * .8 + .4 * np.sin(TAU * f * 1.78 * t) * np.exp(-t / (ta * .6)); w = _loc(_on(n, hat), ('hp', sang[0]), ('lp', sang[1])) * (np.exp(-t / tn) * .7 + np.exp(-t / .012) * .6) * on
    return (np.tanh((y + w) * day) * np.minimum(1, (n - np.arange(n)) / 900)).astype(np.float32)
def hat_dt(tat=.035, sang=7000, dai=None, hat=3, kim=.5):
    n = int((dai or tat * 7) * SR); t = np.arange(n) / SR; k = sum(np.sign(np.sin(TAU * f * t + i)) for i, f in enumerate((317, 465, 524, 767, 1002, 1480))) / 6; y = _loc(k * kim * 1.6 + _on(n, hat) * (1 - kim * .5) * .5, ('hp', sang), ('hp', sang * .8)); return (y * np.exp(-t / tat) * np.minimum(1, t / .0006) * np.minimum(1, (n - np.arange(n)) / 300)).astype(np.float32)
def vo_tay(hat=4, dai=.4, rong=.011):
    n = int(dai * SR); t = np.arange(n) / SR; e = sum(np.where(t >= d, np.exp(-np.clip(t - d, 0, 9) / .007), 0) for d in (0, rong, rong * 1.9)) * .7 + np.where(t >= rong * 2.7, np.exp(-np.clip(t - rong * 2.7, 0, 9) / .075), 0); return (_loc(_on(n, hat), ('bp', 1500, .7), ('hp', 700)) * e * 1.7).astype(np.float32)
def lac(tat=.045, len_=.018, f=6200, hat=5):
    n = int((len_ + tat * 6) * SR); t = np.arange(n) / SR; e = np.where(t < len_, (t / len_) ** 1.6, np.exp(-(t - len_) / tat)); return (_loc(_on(n, hat), ('bp', f, .8), ('hp', 3000)) * e).astype(np.float32)
def go_vanh(f=1750, hat=6, dai=.12): # gõ vành, cắc
    n = int(dai * SR); t = np.arange(n) / SR; return ((np.sin(TAU * f * t) * .7 + np.sin(TAU * f * 1.62 * t) * .45 + np.sin(TAU * 420 * t) * .4) * np.exp(-t / .013) + _loc(_on(n, hat), ('bp', 3500, .8)) * np.exp(-t / .004) * .5).astype(np.float32)
def trong_cai(f=62., ta=.5, da=.5, dai=1.8, hat=7, day=1.2): # trống cái/trống hội: thân trầm, da rung, tiếng dùi
    n = int(dai * SR); t = np.arange(n) / SR; y = np.zeros(n)
    for q, g, d in ((1, 1, 1), (1.59, .5, .55), (2.14, .32, .4), (2.65, .2, .3), (3.16, .13, .22), (4.2, .08, .15)): y += g * np.sin(TAU * np.cumsum(f * q * (1 + .22 * np.exp(-t / .03))) / SR + q) * np.exp(-t / (ta * d))
    w = _loc(_on(n, hat), ('bp', 900, .5)) * np.exp(-t / .02) * da + _loc(_on(n, hat + 1), ('hp', 2500)) * np.exp(-t / .005) * da * .35; return (np.tanh((y * .55 + w) * day) * np.minimum(1, (n - np.arange(n)) / 2000)).astype(np.float32)
def xoa(dai=3.2, hat=8, sang=3500, nguoc=False): # chũm choẹ
    n = int(dai * SR); t = np.arange(n) / SR; k = sum(np.sin(TAU * f * t + i * 1.7 + 2.5 * np.sin(TAU * f * 1.41 * t)) for i, f in enumerate((411, 583, 797, 1123, 1741, 2389, 3301))) / 7; y = _loc(k * .7 + _on(n, hat) * .75, ('hp', sang * .35), ('hs', 5000, .7, 2)) * (np.exp(-t / (dai * .26)) * .8 + np.exp(-t / .06) * .5) * np.minimum(1, t / .001); y *= np.minimum(1, (n - np.arange(n)) / 4000)
    return (y[::-1] if nguoc else y).astype(np.float32)
def dai_mau(y, p): # đổi cao độ mẫu
    if abs(p) < .01: return y
    r = 2 ** (p / 12); x = np.arange(0, len(y) - 2, r); j = x.astype(int); f = (x - j)[:, None] if y.ndim > 1 else x - j; return (y[j] * (1 - f) + y[j + 1] * f).astype(np.float32)
class BoTrong:
    """K: {tên: mẫu hoặc danh sách mẫu}. Mỗi lần gõ đổi mẫu, lệch nhẹ cao độ và độ sáng để không giống máy."""
    def __init__(s, K, pan=None): s.K = {k: [(m if m.ndim > 1 else np.stack([m, m], 1)) for m in (v if isinstance(v, list) else [v])] for k, v in K.items()}; s.pan = pan or {}
    def ve(s, nots, n, hat=9, luc=1.35, chung=.12):
        o = np.zeros((n, 2), np.float32); R = np.random.default_rng(hat); bt = {k: [(dai_mau(m, d), eq(dai_mau(m, d), ('hs', 4200, .7, -5))) for m in v for d in (0, -chung, chung)] for k, v in s.K.items()}; dem = {}
        for t, k, l, v, a in nots:
            b = bt[k]; dem[k] = dem.get(k, int(R.integers(0, 3))) + 1; y, z = b[dem[k] % len(b)]; i = int(t * SR); m = min(len(y), n - i); j = 0
            if m <= 0: continue
            if i < 0: j = -i; i = 0; m = min(len(y) - j, n)
            w = min(1, max(0, (v - .35) / .5)); g = v ** luc; p = s.pan.get(k, 0); c = np.array([min(1, 1 - p), min(1, 1 + p)], np.float32); h = (y[j:j + m] * w + z[j:j + m] * (1 - w)) * g * c
            if a and a.get('ngat'): q = int(a['ngat'] * SR); h[q:] *= np.exp(-np.arange(max(0, m - q)) / SR / .02)[:, None]
            o[i:i + m] += h
        return o
