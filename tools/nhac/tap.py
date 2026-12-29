"""Nhạc cụ thu thật (mẫu CC0). Mỗi mẫu được tự cắt đầu, đo cao độ thật rồi lên dây lại, cân độ to; chọn theo lớp lực, luân phiên để không giống máy.
Kho mẫu: VCSL, VSCO 2 CE (Versilian Studios) · Virtuosity Drums, Meatbass, Growlybass, Shinyguitar, Emilyguitar, Black And Green Guitars, Swirly Drums (Karoryfer) · jRhodes3d · Spanish Classical Guitar (FreePats).
Đường dẫn đặt bằng biến môi trường VCSL, VSCO, VDRUM, MAU_GH (xem tai_mau.sh)."""
import re, glob, json, os, math, atexit
import numpy as np
from scipy import signal
from may import SR, CR, KHO, TAU, nj, eq, bq, bao_hoa, nen, doc_tep, _K, hz, db

VC = os.environ.get('VCSL', '/home/claude/sgossner/vcsl'); VS = os.environ.get('VSCO', '/home/claude/sgossner/VSCO-2-CE'); VD = os.environ.get('VDRUM', '/home/claude/sfzinstruments/virtuosity_drums') + '/Samples'; GH = os.environ.get('MAU_GH', '/home/claude/nhac-lam/mau/gh')
_TEP_DO = f'{KHO}/do_mau.json'; _DO = json.load(open(_TEP_DO)) if os.path.exists(_TEP_DO) else {}; _moi = [0]
@atexit.register
def _ghi_do():
    if _moi[0]: json.dump(_DO, open(_TEP_DO, 'w'))
def doc_mau(p):
    """→ float32 (n,) hoặc (n, 2), 44100 Hz"""
    if p.lower().endswith('.wav'):
        try:
            from scipy.io import wavfile
            r, a = wavfile.read(p); a = a.astype(np.float32) / (2147483648. if a.dtype == np.int32 else 32768. if a.dtype == np.int16 else 1.)
            if a.ndim > 1: a = a[:, 0] if a.shape[1] == 1 else a[:, :2]
            if r != SR: g = math.gcd(r, SR); a = signal.resample_poly(a, SR // g, r // g, axis=0).astype(np.float32)
            return a
        except ValueError: pass
    a = doc_tep(p); return a[:, 0] if np.array_equal(a[:, 0], a[:, 1]) else a
def _mono(a): return a if a.ndim == 1 else a.mean(1)
def do_cao(m, n0):
    """Lệch (nửa cung) của mẫu so với nốt mong đợi n0, theo sáu hoạ âm đầu."""
    w = m[int(.06 * SR):int(1.1 * SR)]
    if len(w) < 3000: w = m[:max(3000, len(m))]
    N = 1 << 18; S = np.abs(np.fft.rfft(w * np.hanning(len(w)), N)); f0 = 440 * 2 ** ((n0 - 69) / 12); e = []
    for k in range(1, 7):
        a, b = int(f0 * k * 2 ** (-.8 / 12) * N / SR), int(f0 * k * 2 ** (.8 / 12) * N / SR) + 1
        if b >= len(S): break
        j = a + int(np.argmax(S[a:b])); e.append((12 * math.log2(j * SR / N / (f0 * k)), S[j] / k ** .5))
    e.sort(); t = sum(w for _, w in e); c = 0
    for x, w in e:
        c += w
        if c >= t / 2: return x
    return 0.
def do_mau(p, n0, song):
    """[giây bắt đầu, cao độ thật, độ to (dB có trọng số K)] – nhớ lại trong tệp."""
    k = f'{p}|{n0}|{int(song)}'
    if k not in _DO:
        a = doc_mau(p); m = _mono(a); e = np.abs(m); w = np.convolve(e, np.ones(64) / 64, 'same'); i = int(np.argmax(w > w.max() * (.05 if song else .03))); m = m[i:]; z = signal.sosfilt(_K, m[:int(2.2 * SR)]); h = int(.06 * SR); q = np.array([(z[j:j + h] ** 2).mean() for j in range(0, max(1, len(z) - h), h // 2)])
        l = 10 * math.log10((np.sort(q[4:50])[len(q[4:50]) // 3:].mean() if song and len(q) > 12 else np.sort(q[:12])[-2:].mean()) + 1e-12); _DO[k] = [i / SR, n0 + do_cao(m, n0) if n0 is not None else None, l]; _moi[0] = 1
    return _DO[k]

# ───────── Nội suy sinc 8 điểm ─────────
_T = np.zeros((513, 8), np.float32)
for _i in range(513): _x = np.arange(8) - 3 - _i / 512; _T[_i] = np.sinc(_x) * np.kaiser(9 * 64 + 1, 6.)[np.clip(((_x + 4.5) * 64).astype(int), 0, 576)]; _T[_i] /= _T[_i].sum()
@nj
def _choi(o, a, i0, off, ty, rc, ac, g0, g1, att, rel, het, het_han, T):
    """Cộng một nốt vào o. ty: tốc độ đọc gốc; rc, ac: đường cong tốc độ, độ to theo từng CR mẫu; het: lúc nhả; het_han: dài tối đa."""
    n = o.shape[0]; na = a.shape[0]; x = off + 4.; hai = a.shape[1] > 1; nr = len(rc); nc = len(ac)
    for i in range(het_han):
        k = i0 + i; j = i // CR; f = (i % CR) / CR; r = ty * (rc[min(j, nr - 1)] * (1 - f) + rc[min(j + 1, nr - 1)] * f); q = int(x); u = x - q
        if q + 5 >= na or k >= n: break
        e = ac[min(j, nc - 1)] * (1 - f) + ac[min(j + 1, nc - 1)] * f
        if i < att: e *= .5 - .5 * math.cos(math.pi * i / att)
        if i > het:
            z = (i - het) / rel; e *= math.exp(-z)
            if z > 7: break
        if k >= 0:
            t = T[int(u * 512)]; L = 0.
            for m in range(8): L += a[q - 3 + m, 0] * t[m]
            if hai:
                R = 0.
                for m in range(8): R += a[q - 3 + m, 1] * t[m]
            else: R = L
            o[k, 0] += L * e * g0; o[k, 1] += R * e * g1
        x += r
_MOT = np.ones(1)
def chong_be(*L):
    """Chồng nhiều nhạc cụ chơi cùng một bè: (hàm dựng tiếng, dB so với lớp đầu); mỗi lớp được cân độ to trước khi cộng."""
    from may import lufs
    def ve(ds, n):
        o = np.zeros((n, 2), np.float32)
        for f, g in L: y = f(ds, n); l = lufs(y); o += y * db(-26 - l + g) if l > -80 else 0
        return o
    return ve
def cong_nhanh(p): # pan giữ công suất, lệch nhẹ thời gian hai tai không cần vì mẫu đã có không gian
    a = (max(-1, min(1, p)) + 1) * math.pi / 4; return math.cos(a) * 1.4142, math.sin(a) * 1.4142

PC_ = {'c': 0, 'd': 2, 'e': 4, 'f': 5, 'g': 7, 'a': 9, 'b': 11}
def ten(s): # 'A#2' 'eb4' 'C-1' → midi, C4 = 60
    m = re.match(r'([A-Ga-g])([#sb]?)(-?\d)$', s); return PC_[m[1].lower()] + (m[2] in '#s' and m[2] != '') - (m[2] == 'b') + 12 * (int(m[3]) + 1)
def quet(goc, mau, rx, luc, len_=0):
    """Tìm tệp theo mẫu glob, lấy tên nốt và lớp lực bằng biểu thức chính quy (nhóm n, v). len_: số quãng tám cộng thêm vì nhiều kho ghi thấp hơn một quãng tám."""
    r = []
    for p in sorted(glob.glob(f'{goc}/{mau}')):
        m = re.search(rx, os.path.basename(p))
        if m: d = m.groupdict(); r.append((p, ten(d['n']) + 12 * len_ if d.get('n') else None, luc.get(d.get('v'), .7) if isinstance(luc, dict) else luc))
    if not r: raise SystemExit(f'Không thấy mẫu: {goc}/{mau}')
    return r
class Tap:
    """Một nhạc cụ: danh sách mẫu (đường dẫn, nốt, lớp lực)."""
    def __init__(s, ds, dai=6., song=False, dong=24., chinh=0.): s.ds = ds; s.dai = dai; s.song = song; s.dong = dong; s.nho = {}; s.cuoi = {}; s.lop = sorted({d[2] for d in ds}); s.chinh = chinh
    def nap(s, d):
        if d[0] not in s.nho:
            t, n, l = do_mau(d[0], d[1], s.song); a = doc_mau(d[0]); i = max(0, int(t * SR) - (60 if not s.song else 400)); a = a[i:i + int(s.dai * SR)]; a = (a[:, None] if a.ndim == 1 else a).astype(np.float32).copy(); k = min(len(a), int(.03 * SR)); a[-k:] *= np.linspace(1, 0, k, dtype=np.float32)[:, None]; a -= a.mean(0); s.nho[d[0]] = (np.concatenate([np.zeros((8, a.shape[1]), np.float32), a * db(-20 - l), np.zeros((8, a.shape[1]), np.float32)]), n if n is not None else None)
        return s.nho[d[0]]
    def chon(s, p, v, R, lop=None):
        """Mẫu hợp nhất: gần cao độ, đúng lớp lực, tránh lặp mẫu vừa dùng."""
        u = lop if lop is not None else min(s.lop, key=lambda x: abs(x - v - R.normal(0, .03))); c = min(s.ds, key=lambda d: abs((d[1] or 0) - p) * 1.0 + abs(d[2] - u) * 9 + (.9 if s.cuoi.get(round(p)) == d[0] else 0) + R.random() * .35); s.cuoi[round(p)] = c[0]; return c
    def not_(s, o, t, p, l, v, R, att=.0015, rel=.12, pan=0., rc=None, ac=None, off=0., lop=None, g=1., p_mau=None):
        d = s.chon(p if p_mau is None else p_mau, v, R, lop); a, n = s.nap(d); ty = 2 ** ((p - n + s.chinh) / 12) if n is not None else 1.; k = db((v - 1) * s.dong) * g; x, y = cong_nhanh(pan); _choi(o, a, int(t * SR), off * SR, ty, _MOT if rc is None else rc, _MOT if ac is None else ac, k * x, k * y, max(1., att * SR), rel * SR, int(l * SR), int((l + rel * 7) * SR) + 1, _T)

def cong_cong(ds, M, dau=0.): # [(giây, giá trị)] → mảng theo CR
    t = np.arange(M) * CR / SR; return np.interp(t, [x for x, _ in ds], [w for _, w in ds])

# ───────── Dây gảy, phím, gõ có cao độ ─────────
def gay_(tap, nots, n, rel=.14, att=.0012, rai=.0, lech=4., hat=1, ngan=1.0, doi=0., ro=0., tay=0.):
    """rai: trải nốt thấp cao sang trái phải; lech: xê dịch cao độ ngẫu nhiên (cent); ngan: nhân độ dài; tay: xê dịch thời gian thêm (ms); art: uon [(giây, nửa cung)], rung, luyen, tat (chặn tiếng)."""
    o = np.zeros((n, 2), np.float32); R = np.random.default_rng(hat); T = tap()
    for t, p, l, v, a in nots:
        a = a or {}; rc = None; pm = None; L = l * ngan; M = int((L + rel * 7) * SR) // CR + 2
        if a.get('luyen'): pm = p + a['luyen']; h = min(.11, l * .3); rc = 2 ** (cong_cong([(0, a['luyen']), (h, a['luyen']), (h + .075, .12), (h + .13, 0)], M) / 12)
        elif a.get('uon'): rc = 2 ** (cong_cong(a['uon'], M) / 12)
        elif a.get('vut'): rc = 2 ** (cong_cong([(0, a['vut']), (.05, a['vut'] * .35), (.1, 0)], M) / 12)
        if a.get('rung') and l > .25: tt = np.arange(M) * CR / SR; w = 2 ** (.16 * a['rung'] * np.clip((tt - .16) / .2, 0, 1) * np.sin(TAU * 5.4 * tt) / 12); rc = w if rc is None else rc * w
        if a.get('lay'): h = min(.075, l * .35); T.not_(o, t, p + a['lay'], h, v * .82, R, att, .03, (p - 64) / 40 * rai); t += h; L = max(.03, L - h)
        T.not_(o, t + R.normal(0, tay / 1000) if tay else t, p + R.normal(0, lech / 100), L, v, R, att, .02 if a.get('tat') else rel, max(-1, min(1, (p - 64) / 40 * rai + doi)), rc, None, 0., None, 1., pm)
    return o
class Tranh:
    """Đàn tranh thật (VCSL): gảy, rung, vê, nhấn, luyến, á. Dây chỉnh ngũ cung nên hầu hết nốt đọc gần nguyên tốc độ."""
    G = VC + '/Chordophones/Zithers/Dan Tranh'
    def __init__(s):
        lv = {'mf': .45, 'f': .72, 'ff': .95}; s.gay = Tap(quet(s.G, 'Normal/*.wav', r'^(?P<n>[A-Gb]#?\d)_(?P<v>mf|f|ff)_', lv, 1), 6.); s.rung = Tap(quet(s.G, 'Vibrato/*.wav', r'^(?P<n>[A-G]#?\d)_vib_(?P<v>mf|ff)_', {'mf': .5, 'ff': .9}, 1), 6.); s.ve = Tap(quet(s.G, 'Tremolo/*.wav', r'^(?P<n>[A-G]#?\d)_Trem', .8, 1), 9., song=True)
        for T in (s.gay, s.rung): T.dong = 22.
    def dung(s, nots, n, hat=3, rai=.35, ngan=.45):
        o = np.zeros((n, 2), np.float32); R = np.random.default_rng(hat); pan = lambda p: (p - 66) / 40 * rai
        for t, p, l, v, a in nots:
            a = a or {}; T = s.gay; rc = None; pm = None; M = int((l + ngan * 7) * SR) // CR + 2
            if a.get('ve'): # vê: mẫu tremolo thật, vào nhẹ rồi to dần, kết bằng một tiếng gảy
                L = max(.12, l - .02); s.ve.not_(o, t, p, L, .92, R, .03, .09, pan(p), None, cong_cong([(0, .3 * v), (L * .55, .85 * v), (L, 1. * v)], int((L + .8) * SR) // CR + 2), R.uniform(.3, 2.5))
                if l > .5: s.gay.not_(o, t, p, .2, v * .7, R, .001, .2, pan(p))
                continue
            if a.get('lay'): h = min(.07, l * .35); s.gay.not_(o, t, p + a['lay'], h, v * .8, R, .001, .05, pan(p)); t += h
            if a.get('luyen') or a.get('vut'): # nhấn luyến: gảy dây thấp rồi nhấn lên
                b = a.get('luyen') or -2; pm = p + b; h = min(.13, l * .28); rc = 2 ** (cong_cong([(0, b), (h, b), (h + .085, .14), (h + .16, -.03), (h + .24, 0)], M) / 12)
            elif a.get('nhan'): h = min(.16, l * .3); rc = 2 ** (cong_cong([(0, 0), (h, 0), (h + .09, 1.6), (h + .2, 1.5), (h + .32, 0)], M) / 12) # nhấn rồi nhả
            elif (a.get('rung') or l > .62) and v < .97: T = s.rung
            if a.get('song'): s.gay.not_(o, t + R.uniform(.004, .012), p - 12, l, v * .74, R, .001, ngan, pan(p - 12)) # song thanh
            if a.get('roi'): rc = 2 ** (cong_cong([(0, 0), (l * .55, 0), (l * .55 + .16, -2)], M) / 12)
            T.not_(o, t, p, l, v, R, .0008, ngan * (.35 if a.get('tat') else 1), pan(p), rc, None, 0., None, 1., pm)
        return o
def a_luot(tu, den, dai, giong, v0=.35, v1=.75, u0=0., cong=1.25):
    """Á (lướt dây): chuỗi nốt ngũ cung từ nốt tu tới den trong 'dai' móc kép, nhanh dần. giong: các bậc cao độ (0–11) của ngũ cung."""
    ds = [p for p in range(min(tu, den), max(tu, den) + 1) if p % 12 in giong]; ds = ds if den > tu else ds[::-1]; N = len(ds); return [[u0 + dai * (1 - (1 - i / N) ** (1 / cong)), p, max(1., dai / N * 2.2), v0 + (v1 - v0) * (i / max(1, N - 1)) ** 1.3, {'tat': 0}] for i, p in enumerate(ds)]

# ───────── Nhạc cụ ngân: kéo, thổi ─────────
def ngan_(tap, nots, n, mem=.09, bo=.07, noi=.075, rel=.13, vuot=.35, dong_=True, hat=5, rung=0., rai=0., to_=(.72, 1., .82), hoi=0.):
    """mem: thời gian vào của nốt đứng riêng; bo: phần đầu mẫu bỏ qua khi luyến; noi: thời gian hoà giữa hai nốt liền; vuot: phần quãng luyến nghe được; dong_: hoà hai lớp lực theo đường to nhỏ; to_: dáng to nhỏ trong một nốt dài."""
    o = np.zeros((n, 2), np.float32); R = np.random.default_rng(hat); T = tap(); N = sorted(nots, key=lambda x: (x[0], x[1])); lo, hi = T.lop[0], T.lop[-1]
    for i, (t, p, l, v, a) in enumerate(N):
        a = a or {}; pan = (p - 66) / 40 * rai; tr = None
        if not a.get('dut'):
            for q in range(i - 1, max(-1, i - 9), -1):
                x = N[q]
                if x[0] < t - .02 and abs(x[0] + x[2] - t) < .045 and abs(x[1] - p) <= 9 and x[1] != p: tr = x; break
        M = int((l + rel * 7 + .3) * SR) // CR + 2; c = []; k = l
        if a.get('lay'): h = min(.08, l * .3); T.not_(o, t, p + a['lay'], h, v * .85, R, .02, .03, pan, off=bo); t += h; k = l = l - h; tr = (0, p + a['lay'])
        if a.get('luyen'): c = [(0, a['luyen']), (.05, a['luyen']), (.14, 0)]
        elif a.get('vut'): c = [(0, a['vut']), (.045, a['vut'] * .5), (.11, 0)]
        elif tr is not None and vuot: d = max(-2.5, min(2.5, (tr[1] - p) * vuot)); c = [(0, d), (.02, d * .8), (.075, 0)]
        rc = None
        if c: rc = 2 ** (cong_cong(c, M) / 12)
        if a.get('roi'): w = 2 ** (cong_cong([(0, 0), (l * .7, 0), (l + .1, -3)], M) / 12); rc = w if rc is None else rc * w
        rg = rung * a.get('rung', 1 if l > .4 else 0)
        if rg: tt = np.arange(M) * CR / SR; w = 2 ** (.2 * rg * np.clip((tt - .22) / .3, 0, 1) * np.sin(TAU * (5.1 + .25 * math.sin(i)) * tt + R.random()) / 12); rc = w if rc is None else rc * w
        z = to_ if l > .45 else (1, 1, .95); cu = a.get('cong', 0); E = [(0, z[0]), (l * .42, z[1]), (l, z[2])] if not cu else ([(0, .35), (l, 1.15)] if cu > 0 else [(0, 1.1), (l, .4)]); e = cong_cong(E, M) * v; at = noi if tr is not None else (mem if not a.get('nhanh') else .02); of = bo if tr is not None else 0.
        if dong_ and len(T.lop) > 1: # hoà lớp êm và lớp căng theo đường to nhỏ
            w = np.clip((e - .38) / .42, 0, 1); g = 10 ** ((e - 1) * T.dong / 20) / db((v - 1) * T.dong)
            for lp, f in ((lo, np.cos(w * math.pi / 2)), (hi, np.sin(w * math.pi / 2))):
                if f.max() > .03: T.not_(o, t, p + R.normal(0, .02), k, v, R, at, rel, pan, rc, g * f, of, lp)
        else: T.not_(o, t, p + R.normal(0, .02), k, v, R, at, rel, pan, rc, 10 ** ((e - 1) * T.dong / 20) / db((v - 1) * T.dong), of)
    return o
def ngan_dai(tap, nots, n, doan=4., hoa=.9, **k):
    """Nốt dài hơn mẫu thu: chia thành nhiều hơi gối lên nhau, hoà dần nên nghe như một."""
    r = []
    for t, p, l, v, a in nots:
        if l <= doan: r.append((t, p, l, v, {**(a or {}), 'dut': 1})); continue
        x = 0.
        while x < l - .05: r.append((t + x, p, min(doan, l - x), v, {**(a or {}), 'dut': 1})); x += doan - hoa
    return ngan_(tap, r, n, **{**dict(mem=hoa, rel=hoa * .45, vuot=0., to_=(1., 1., 1.)), **k})

# ───────── Trống ─────────
class Trong:
    """K: {tên: (danh sách tệp xếp nhẹ → mạnh mỗi lớp nhiều lượt, hàm xử lí, mức dB, pan)}."""
    def __init__(s, K, dong=20.): s.K = K; s.nho = {}; s.dong = dong
    def nap(s, k):
        if k not in s.nho:
            lop, xu, g, pan = s.K[k][:4]; cuoi = len(s.K[k]) > 4; r = []
            for L in lop:
                q = []
                for p in L:
                    if isinstance(p, np.ndarray): a = p if p.ndim > 1 else np.stack([p, p], 1)
                    else: a = doc_mau(p if isinstance(p, str) else p[0]); a = np.stack([a, a], 1) if a.ndim == 1 else a
                    if isinstance(p, tuple): # nhiều micro: cộng theo tỉ lệ
                        for f, w in p[1:]: b = doc_mau(f); b = np.stack([b, b], 1) if b.ndim == 1 else b; m = min(len(a), len(b)); a = a[:m] + b[:m] * w
                    if cuoi: # tiếng dâng: canh đỉnh rơi đúng phách
                        a = xu(a) if xu else a; w = np.sqrt(np.convolve((a ** 2).mean(1), np.ones(4410) / 4410, 'same')); i = int(np.argmax(w)); q.append((a * db(-14 + g) / (w.max() + 1e-9) * .32, i)); continue
                    e = np.abs(a).max(1); i = int(np.argmax(e > e.max() * .06)); a = a[max(0, i - 40):].astype(np.float32); a = xu(a) if xu else a; z = signal.sosfilt(_K, a[:int(.35 * SR)].mean(1)); h = int(.03 * SR); l = 10 * math.log10(max((z[j:j + h] ** 2).mean() for j in range(0, max(1, len(z) - h), h // 2)) + 1e-12); q.append(a * db(-14 - l + g))
                r.append(q)
            s.nho[k] = (r, pan)
        return s.nho[k]
    def dung(s, nots, n, hat=9):
        o = np.zeros((n, 2), np.float32); R = np.random.default_rng(hat); cu = {}
        for t, k, l, v, a in nots:
            r, pan = s.nap(k); j = min(len(r) - 1, max(0, int(round(v * (len(r) - 1) + R.normal(0, .22))))); L = r[j]; i = int(R.integers(0, len(L))); i = (i + 1) % len(L) if cu.get(k) == (j, i) and len(L) > 1 else i; cu[k] = (j, i); y = L[i]; q = int(t * SR)
            if isinstance(y, tuple): y, d = y; q -= d; y, q = (y[-q:], 0) if q < 0 else (y, q)
            m = min(len(y), n - q)
            if q < 0 or m <= 0: continue
            g = db((v - 1) * s.dong) * R.uniform(.95, 1.05); x, z = cong_nhanh(pan); e = np.ones(m, np.float32)
            if a and a.get('ngat'): h = int(a['ngat'] * SR); e[h:] = np.exp(-np.arange(max(0, m - h)) / SR / .025)
            o[q:q + m, 0] += y[:m, 0] * e * g * x; o[q:q + m, 1] += y[:m, 1] * e * g * z
        return o
def lop_(goc, mau, rx=r'vl(\d+)'): # gom tệp thành các lớp lực tăng dần
    d = {}
    for p in glob.glob(f'{goc}/{mau}'): m = re.search(rx, os.path.basename(p)); d.setdefault(int(m[1]) if m else 0, []).append(p)
    if not d: raise SystemExit(f'Không thấy mẫu trống: {goc}/{mau}')
    return [sorted(d[k]) for k in sorted(d)]
def vd(ten_, oh=.7, tu=0, moi=1): # Virtuosity Drums: micro gần (mid) + micro trên cao (oh)
    L = lop_(f'{VD}/mid/*', ten_)[tu::moi]; return [[(p, (p.replace('/mid/', '/oh/').replace('mid_', 'oh_'), oh)) if os.path.exists(p.replace('/mid/', '/oh/').replace('mid_', 'oh_')) else p for p in q] for q in L]
def tep(goc, *ds): return [[p for m in d.split('|') for p in sorted(glob.glob(f'{goc}/{m}'))] for d in ds]

# ───────── Kho nhạc cụ (nạp khi cần, giữ lại dùng chung) ─────────
_kho = {}
def _mot(k, f):
    def g():
        if k not in _kho: _kho[k] = f()
        return _kho[k]
    return g
VL4 = {'1': .3, '2': .52, '3': .74, '4': .95}
rhodes = _mot('rhodes', lambda: Tap([(p, int(re.search(r'A_0?(\d+)__', p)[1]), {1: .95, 2: .78, 3: .6, 4: .42, 5: .25}[int(re.search(r'_(\d)-ST', p)[1])]) for p in glob.glob(GH + '/jlearman.jRhodes3d/jRhodes3d-st/*.flac')], 7., dong=20))
contra = _mot('contra', lambda: Tap(quet(GH + '/karoryfer.meatbass/Samples/pizz', '*.wav', r'^(?P<n>[a-g]b?\d)_vl(?P<v>\d)_rr', VL4), 4., dong=16))
bass_dien = _mot('bassdien', lambda: Tap(quet(GH + '/karoryfer.growlybass/sustain', '*.wav', r'^(?P<n>[a-g]b?\d)_(?P<v>pp|p|f|ff)_rr', {'pp': .3, 'p': .52, 'f': .76, 'ff': .95}, -1), 5., dong=14))
vom = _mot('vom', lambda: Tap(quet(GH + '/karoryfer.shinyguitar/Samples/acoustic', '*_vl*.wav', r'^(?P<n>[a-g]b?\d)_vl(?P<v>\d)_rr', VL4), 5., dong=20))           # ghi-ta thùng archtop, thu bằng micro
vom_dien = _mot('vomdien', lambda: Tap(quet(GH + '/karoryfer.shinyguitar/Samples/electric', '*_vl*.wav', r'^(?P<n>[a-g]b?\d)_vl(?P<v>\d)_rr', VL4), 5., dong=20))
ghita_dien = _mot('emily', lambda: Tap(quet(GH + '/karoryfer.emilyguitar/notes', '*.wav', r'^(?P<n>[a-g]b?\d)_(?P<v>p|mp|mf|f)_rr', {'p': .3, 'mp': .52, 'mf': .74, 'f': .95}), 5., dong=18))
ghita_sang = _mot('green', lambda: Tap(quet(GH + '/karoryfer.black-and-green-guitars/Samples/green/ord', 'twang*.wav', r'twang_(?P<n>[a-g]b?\d)_(?P<v>p|mf|f)_rr', {'p': .35, 'mf': .65, 'f': .95}, -1), 6., dong=18))
nylon = _mot('nylon', lambda: Tap(quet(GH + '/spanish-classical-guitar/samples', '*.flac', r'^(?P<n>[A-G]#?\d)', .7), 5., dong=22))
steinway = _mot('steinway', lambda: Tap(quet(VC + '/Chordophones/Zithers/Grand Piano, Steinway B/Sus', '*.wav', r'Close_(?P<n>[A-G]#?-?\d)_vl(?P<v>\d)', {'2': .35, '3': .62, '4': .92}), 8., dong=24))
piano_dung = _mot('knight', lambda: Tap(quet(VC + '/Chordophones/Zithers/Upright Piano, Knight/Sustains', '*.wav', r'vl(?P<v>\d)_rr\d_(?P<n>[A-G]#?-?\d)', {'1': .4, '2': .8, '3': .95}, 1), 7., dong=22))
hac = _mot('hac', lambda: Tap(quet(VC + '/Chordophones/Composite Chordophones/Concert Harp', '*.wav', r'KSHarp_(?P<n>[A-G]#?\d)_(?P<v>mf|f)', {'mf': .5, 'f': .85}), 6., dong=22))
nguyet = _mot('strum', lambda: Tap(quet(VC + '/Chordophones/Composite Chordophones/Strumstick/Finger', '*.wav', r'Main_(?P<n>[A-G]#?\d)_vl(?P<v>\d)', {'1': .4, '2': .68, '3': .95}, 1), 4., dong=18))
marimba = _mot('marimba', lambda: Tap(quet(VC + '/Idiophones/Struck Idiophones/Marimba', '*.wav', r'Outrigger_(?P<n>[A-G]#?\d)_(?P<v>soft|med|loud)', {'soft': .35, 'med': .65, 'loud': .95}, 1), 3.5, dong=22))
rung_em = _mot('vibesoft', lambda: Tap(quet(VC + '/Idiophones/Struck Idiophones/Vibraphone/Soft Mallets', '*.wav', r'soft_(?P<n>[A-G]#?\d)_v(?P<v>\d)', {'1': .4, '2': .85}, 1), 7., dong=20))
rung_cung = _mot('vibehard', lambda: Tap(quet(VC + '/Idiophones/Struck Idiophones/Vibraphone/Hard Mallets', '*.wav', r'hard_(?P<n>[A-G]#?\d)_v(?P<v>\d)', {'2': .5, '3': .9}, 1), 7., dong=20))
chuong_nho = _mot('glock', lambda: Tap(quet(VC + '/Idiophones/Struck Idiophones/Glockenspiel', '*.wav', r'glock_(?P<v>soft|medium|loud)_(?P<n>[A-G]#?\d)', {'soft': .35, 'medium': .65, 'loud': .95}, 1), 4., dong=22))
kalimba = _mot('kalimba', lambda: Tap(quet(VC + '/Idiophones/Plucked Idiophones/Kalimba, Kenya', '*.wav', r'MainSpirit_(?P<n>[A-G]#?\d)_k', .7, 1), 4., dong=20))
fm = _mot('fm', lambda: Tap(quet(VC + '/Electrophones/TX81Z/FM Piano', '*.wav', r'FMPiano_(?P<n>[A-G]#?\d)_vl(?P<v>\d)', {'1': .35, '2': .65, '3': .95}), 6., dong=20))
violin = _mot('violin', lambda: Tap(quet(VS + '/Strings/Violin Section/susVib', '*.wav', r'susVib_(?P<n>[A-G]#?\d)_v(?P<v>\d)', {'1': .4, '2': .9}, 1), 10.5, song=True, dong=20))
viola = _mot('viola', lambda: Tap(quet(VS + '/Strings/Viola Section/susvib', '*.wav', r'susvib_(?P<n>[A-G]#?\d)_v(?P<v>\d)', {'1': .4, '2': .9}, 1), 10.5, song=True, dong=20))
cello = _mot('cello', lambda: Tap(quet(VS + '/Strings/Cello Section/susvib', '*.wav', r'susvib_(?P<n>[A-G]#?\d)_v(?P<v>\d)', {'1': .4, '3': .9}, 1), 10.5, song=True, dong=20))
contra_keo = _mot('contrakeo', lambda: Tap(quet(VS + '/Strings/Solo Contrabass/SusVib', '*.wav', r'SusVib_(?P<n>[A-G]#?\d)_v(?P<v>\d)', {'1': .4, '3': .9}, 1), 10., song=True, dong=18))
violin_don = _mot('violindon', lambda: Tap(quet(VS + '/Strings/Solo Violin/Arco Vib', '*.wav', r'ArcoVib_(?P<n>[A-G]#?\d)_(?P<v>p|f)', {'p': .4, 'f': .9}), 12., song=True, dong=20))
def _bat(k, sec, thu, rx, lv): return _mot(k, lambda: Tap(quet(VS + '/Strings/' + sec, thu + '/*.wav', rx, lv, 1), 2.5, dong=20))
violin_bat, violin_nay = _bat('vlpizz', 'Violin Section', 'Pizz', r'Pizz_(?P<n>[A-G]#?\d)_v(?P<v>\d)', {'1': .45, '2': .9}), _bat('vlspic', 'Violin Section', 'Spic', r'Spic_(?P<n>[A-G]#?\d)_v(?P<v>\d)', {'1': .45, '2': .9})
viola_bat, viola_nay = _bat('vapizz', 'Viola Section', 'pizz', r'pizz_(?P<n>[A-G]#?\d)_v(?P<v>\d)', {'1': .45, '2': .9}), _bat('vaspic', 'Viola Section', 'spic', r'spic_(?P<n>[A-G]#?\d)_v(?P<v>\d)', {'1': .45, '2': .9})
cello_bat, cello_nay = _bat('vcpizz', 'Cello Section', 'pizzT', r'pizzT_(?P<n>[A-G]#?\d)_v(?P<v>\d)', {'1': .45, '2': .9}), _bat('vcspic', 'Cello Section', 'spic', r'spic_(?P<n>[A-G]#?\d)_v(?P<v>\d)', {'1': .45, '2': .9})
sao = _mot('sao', lambda: Tap(quet(VS + '/Woodwinds/Flute', 'susvib/*.wav', r'susvib_(?P<n>[A-G]#?\d)_v', .7, 1), 7.5, song=True, dong=18))
sao_thang = _mot('saothang', lambda: Tap(quet(VS + '/Woodwinds/Flute', 'susNV/*.wav', r'susNV_(?P<n>[A-G]#?\d)_v', .7, 1), 8., song=True, dong=18))
tieu = _mot('tieu', lambda: Tap(quet(VC + '/Aerophones/Edge-blown Aerophones/Baroque Alto Recorder', 'SusVib/*.wav', r'SusVib_(?P<n>[A-G]#?\d)_', .7, 1), 9., song=True, dong=16))
oboe = _mot('oboe', lambda: Tap(quet(VS + '/Woodwinds/Oboe/Vib', '*.wav', r'Vib_(?P<n>[A-G]#?\d)_v(?P<v>\d)', {'1': .45, '3': .9}, 1), 8., song=True, dong=16))
clarinet = _mot('clarinet', lambda: Tap(quet(VS + '/Woodwinds/Clarinet/susLong', '*.wav', r'susLong_(?P<n>[A-G]#?\d)_v(?P<v>\d)', {'1': .35, '2': .65, '3': .95}, 1), 8., song=True, dong=18))
bassoon = _mot('bassoon', lambda: Tap(quet(VS + '/Woodwinds/Bassoon/vib', '*.wav', r'Bassoon_(?P<n>[A-G]#?\d)_v(?P<v>\d)', {'1': .45, '2': .9}, 1), 8., song=True, dong=16))
bassoon_ngan = _mot('bassoonst', lambda: Tap(quet(VS + '/Woodwinds/Bassoon/stac', '*.wav', r'Bassoon_(?P<n>[A-G]#?\d)_v(?P<v>\d)', {'1': .45, '2': .9}, 1), 2., dong=18)); clarinet_ngan = _mot('clarst', lambda: Tap(quet(VS + '/Woodwinds/Clarinet/stac', '*.wav', r'stac_(?P<n>[A-G]#?\d)_v(?P<v>\d)', {'1': .35, '2': .65, '3': .95}, 1), 2., dong=18)); sao_ngan = _mot('saost', lambda: Tap(quet(VS + '/Woodwinds/Flute/stac', '*.wav', r'stac_(?P<n>[A-G]#?\d)_v(?P<v>\d)', {'1': .35, '2': .65, '3': .95}, 1), 2., dong=18))
ken_co = _mot('horn', lambda: Tap(quet(VS + '/Brass/F Horn/sus', '*.wav', r'sus_(?P<n>[A-G]#?\d)_v(?P<v>\d)', {'1': .3, '2': .55, '3': .78, '4': .95}, 1), 9., song=True, dong=20)); ken_co_ngan = _mot('hornst', lambda: Tap(quet(VS + '/Brass/F Horn/stac', '*.wav', r'stac_(?P<n>[A-G]#?\d)_v(?P<v>\d)', VL4, 1), 2., dong=18))
trompet = _mot('trumpet', lambda: Tap(quet(VS + '/Brass/Trumpet/susvib', '*.wav', r'susvib_(?P<n>[A-G]#?\d)_v(?P<v>\d)', {'1': .45, '2': .9}, 1), 7., song=True, dong=16)); trompet_ngan = _mot('trumpetst', lambda: Tap(quet(VS + '/Brass/Trumpet/stac', '*.wav', r'stac_(?P<n>[A-G]#?\d)_v(?P<v>\d)', {'1': .35, '2': .65, '3': .95}, 1), 2., dong=16)); trompet_cam = _mot('trumpetm', lambda: Tap(quet(VS + '/Brass/Trumpet/harmonM-sus', '*.wav', r'sus_(?P<n>[A-G]#?\d)_v(?P<v>\d)', {'1': .45, '3': .9}, 1), 7., song=True, dong=16))
trombon = _mot('trombone', lambda: Tap(quet(VS + '/Brass/Tenor Trombone/sus', '*.wav', r'sus_(?P<n>[A-G]#?\d)_v(?P<v>\d)', {'1': .35, '2': .65, '3': .95}, 1), 7., song=True, dong=18)); trombon_ngan = _mot('trombonest', lambda: Tap(quet(VS + '/Brass/Tenor Trombone/stac', '*.wav', r'stac_(?P<n>[A-G]#?\d)_v(?P<v>\d)', VL4, 1), 2., dong=18)); tuba = _mot('tuba', lambda: Tap(quet(VS + '/Brass/Tuba/sus', '*.wav', r'sus_(?P<n>[A-G]#?\d)_v(?P<v>\d)', {'1': .35, '2': .65, '3': .95}, 1), 7., song=True, dong=18))
_SX = VC + '/Aerophones/Reed Aerophones/Tenor Saxophone'
sax = _mot('sax', lambda: Tap(quet(_SX, 'Vibrato/*.wav', r'Main_(?P<n>[A-G]#?\d)_var', .8, 1), 6.5, song=True, dong=14)); sax_thang = _mot('saxnv', lambda: Tap(quet(_SX, 'Non-Vibrato/*.wav', r'Main_(?P<n>[A-G]#?\d)_vl(?P<v>\d)', {'1': .35, '2': .6, '3': .92}, 1), 6.5, song=True, dong=16)); sax_ngan = _mot('saxst', lambda: Tap(quet(_SX, 'Staccato/*.wav', r'Main_(?P<n>[A-G]#?\d)_vl(?P<v>\d)', {'1': .45, '2': .85}, 1), 2., dong=16))
_HM = VC + '/Aerophones/Free Aerophones/Harmonica-Hohner-Super64/Sustains'
luoi_ga = _mot('harm', lambda: Tap(quet(_HM, 'Normal/*.wav', r'Normal\s*_(?P<n>[A-G]#?\d)', .7, 1), 6., song=True, dong=16)); luoi_ga_rung = _mot('harmv', lambda: Tap(quet(_HM, 'Vib/*.wav', r'Vib_(?P<n>[A-G]#?\d)', .7, 1), 5.9, song=True, dong=16)) # lưỡi gà tự do: gốc cho khèn, sáo Mông, phong cầm
tranh = _mot('tranh', Tranh)
clav = _mot('clav', lambda: Tap(quet(VC + '/Electrophones/TX81Z/Clavisynth', '*.wav', r'_(?P<n>[A-G]#?-?\d)_vl(?P<v>\d)', {'1': .35, '2': .65, '3': .95}, 2), 3., dong=18))
ghita_chat = _mot('ghitachat', lambda: Tap(quet(GH + '/karoryfer.black-and-green-guitars/Samples/black/stac', '*.wav', r'staccato_(?P<n>[a-g]b?\d)_', .7, -1), 1.5, dong=18)) # gảy chặn dây, kiểu funk
bass_ngan = _mot('bassngan', lambda: Tap(quet(GH + '/karoryfer.growlybass/staccato', '*.wav', r'^(?P<n>[a-g]b?\d)_staccato', .75, -1), 1.5, dong=14))
def bass_funk(ds, n): # nốt chặn dùng mẫu staccato, nốt ngân dùng mẫu thường
    return gay_(bass_dien, [d for d in ds if not (d[4] or {}).get('tat')], n, rel=.045, lech=3) + gay_(bass_ngan, [d for d in ds if (d[4] or {}).get('tat')], n, rel=.03, lech=3)
# ───────── Thêm cho Vịnh Đêm, Rừng Đom Đóm, Cây Thần, Đèn Trời, Vực Sâu (đều ghi thấp hơn thật một quãng tám) ─────────
_SI = VC + '/Idiophones'; _AE = VC + '/Aerophones/Edge-blown Aerophones'
chuong_tay = _mot('chuongtay', lambda: Tap(quet(_SI + '/Struck Idiophones/Hand Chimes', '*.wav', r'sus_(?P<n>[A-G]#?\d)_', .7, 1), 7., dong=20))                                      # chuông ống cầm tay
coc = _mot('coc', lambda: Tap(quet(_SI + '/Friction Idiophones/Wine Glasses/Sustains', 'Slow/*.wav', r'glass\d_(?P<n>[A-G]#?\d)_', .7, 1), 20., song=True, dong=16))                    # cốc thuỷ tinh xoa vành
hac_nho = _mot('hacnho', lambda: Tap(quet(VC + '/Chordophones/Composite Chordophones/Folk Harp', '*.wav', r'Normal_(?P<n>[A-G]#?\d)_v(?P<v>\d)', {'1': .4, '2': .75, '3': .95}, 1), 6., dong=20)) # hạc nhỏ dân gian
_PS = VC + '/Chordophones/Zithers/Psaltery, Bowed and Plucked'
dan_keo = _mot('psalkeo', lambda: Tap(quet(_PS + '/LongBow', '*.wav', r'Psaltery_(?P<n>[A-G]#?\d)_', .7, 1), 5.5, song=True, dong=16)); dan_gay = _mot('psalgay', lambda: Tap(quet(_PS + '/Pluck', '*.wav', r'Psaltery_(?P<n>[A-G]#?\d)_', .7, 1), 4., dong=18))
ocarina = _mot('ocarina', lambda: Tap(quet(_AE + '/Ocarina, Typical/Sustains/SusVib', '*.wav', r'SusVib_(?P<n>[A-G]#?\d)', .7, 1), 6., song=True, dong=16)); sao_tram = _mot('saotram', lambda: Tap(quet(_AE + '/Baroque Tenor Recorder/SusVib', '*.wav', r'SusVib_(?P<n>[A-G]#?\d)_', .7, 1), 5.5, song=True, dong=16)); sao_tram_ngan = _mot('saotramng', lambda: Tap(quet(_AE + '/Baroque Tenor Recorder/Staccato', '*.wav', r'Stac_(?P<n>[A-G]#?\d)_', .7, 1), 1.5, dong=18))
xylo = _mot('xylo', lambda: Tap(quet(_SI + '/Struck Idiophones/Xylophone/Medium Mallets', '*.wav', r'Medium_(?P<n>[A-G]#?\d)_(?P<v>p|mf|ff)', {'p': .35, 'mf': .65, 'ff': .95}, 1), 2., dong=20)); saxello = _mot('saxello', lambda: Tap(quet(VC + '/Aerophones/Reed Aerophones/Saxello/Vibrato', '*.wav', r'Spirit_(?P<n>[A-G]#?\d)_', .8, 1), 6., song=True, dong=14))
