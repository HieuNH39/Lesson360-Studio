"""Tiếng động Arena: mỗi chủ đề một nhạc cụ (7 nốt, máy phát tự dịch tới đúng giọng bài) + một bộ tiếng chung.
Chạy: python3 tieng_dong.py [mã…]  → assets/nhac/hieu-<mã>.mp3, ghi mốc vào assets/nhac/nhac.json"""
import sys, json, os, math, hashlib, subprocess, warnings
warnings.filterwarnings('ignore')
from may import *
from may import _loc, _tim
import tap as TP
GOC = os.path.dirname(os.path.abspath(__file__)); RA = os.path.normpath(GOC + '/../../assets/nhac'); NOTS = (53, 58, 63, 68, 73, 78, 83, 88)
CO = lambda y: y.mean(1) if y.ndim > 1 else y
def cong(*a): # cộng nhiều lớp (mẫu, dB)
    n = max(len(y) for y, _ in a); o = np.zeros(n)
    for y, g in a: y = CO(y); m = np.abs(y).max() + 1e-9; o[:len(y)] += y / m * db(g)
    return o
def phong(y, rt=.7, g=.16, sang=.5): # chút không gian gắn sẵn vào mẫu
    y2 = np.stack([y, y], 1).astype(np.float32); w = CO(vang(np.concatenate([y2, np.zeros((int(rt * SR * .7), 2), np.float32)]), ir(rt, .008, sang, 1., .5, .7, 11))); y = np.concatenate([y, np.zeros(len(w) - len(y))]); return y + w * g * np.sqrt((y ** 2).sum() / ((w ** 2).sum() + 1e-12)) * 1.0
def not_(p, l=.7, v=.82, **a): return [(0., p, l, v, a)]
S = lambda x: int(x * SR)
def soi(p, l=1.1, prog=0, bank=0, v=.8, **a): return fl().ve([(0.01, p, l, v, a)], S(l + .5), 'ms', bank, prog)
def giot(f, dai=.09, len_=1.9): # giọt nước: sin vút lên
    t = np.arange(S(dai)) / SR; q = f * (1 + (len_ - 1) * (t / dai) ** 1.6); return np.sin(TAU * np.cumsum(q) / SR) * np.exp(-t / (dai * .32)) * np.minimum(1, t / .003)
def cat_ngan(y, t, r=.12): # tắt dần sau t giây
    n = len(y); i = np.arange(n) / SR; return y * np.where(i > t, np.exp(-(i - t) / r), 1)
_ghita = _hac = None
def ghita(p):
    global _ghita; _ghita = _ghita or tone('guitar-acoustic'); return _ghita.ve(not_(p, .8), S(1.3))
def hac(p):
    global _hac; _hac = _hac or tone('harp'); return _hac.ve(not_(p, 1.), S(1.6))
def that(t, p, l=.8, v=.8, r=.25): return TP.gay_(t, [(0., p, l, v, {})], S(l + r * 5 + .1), rel=r, lech=0) # nhạc cụ thu thật
def hat(t, p, l=.2, v=.8): return TP.ngan_(t, [(0., p, l, v, {'nhanh': 1})], S(l + .5), mem=.012, rel=.06, vuot=0.)
def dan_tranh(p, l=.9): return TP.tranh().dung([(0., p, l, .8, {'dut': 1})], S(l + 1.2), ngan=.3)
DONG = ((1, .8, .9), (2.0, .3, .5), (2.99, .34, .34), (4.1, .2, .2), (5.43, .12, .12)) # âm đồng thanh nhỏ
AM = { # âm sắc từng chủ đề: (tên nhạc cụ, hàm dựng một nốt, thời gian ngân, lọc)
    'sandau': ('đàn tranh, chuông đồng', lambda p: cong((dan_tranh(p), 0), (chuong(not_(p), S(1.2), DONG), -6)), 1.1, (('hs', 6000, .7, -2),)),
    'phoden': ('đàn tranh, Rhodes', lambda p: cong((dan_tranh(p, 1.1), 0), (that(TP.rhodes, p, .9), -10)), 1.25, (('hs', 6000, .7, -2),)),
    'gatroi': ('synth gảy, đàn FM', lambda p: cong((cua(not_(p, .14), S(1.), so=5, lech=10, A=.002, D=.16, S=.0, Rl=.12, fc=500, fe=4600, fd=.08, res=.3), 0), (that(TP.fm, p + 12 if p < 80 else p, .6), -7)), .95, (('lp', 8000),)),
    'domdom': ('kalimba', lambda p: cong((that(TP.kalimba, p, 1.), 0), (that(TP.chuong_nho, p + 12 if p < 80 else p, .6), -17)), 1.1, (('hp', 120),)),
    'vinhdem': ('marimba, giọt nước', lambda p: cong((that(TP.marimba, p, .9), 0), (np.pad(giot(float(hz(p)), .07), (S(.012), 0)), -12)), .95, (('lp', 9000),)),
    'sanhe': ('kèn trumpet, Rhodes', lambda p: cong((that(TP.trompet_ngan, p, .22, r=.05), 0), (that(TP.rhodes, p, .5), -6)), .55, (('lp', 7200), ('hp', 140))),
    'chuyentau': ('ghi-ta thùng, chuông nhỏ', lambda p: cong((that(TP.vom, p, .9), 0), (that(TP.chuong_nho, p + 12 if p < 80 else p, .7), -15)), 1.15, (('hp', 90),)),
    'hoanglien': ('mõ gỗ, sáo Mông', lambda p: cong((that(TP.marimba, p, .5), 0), (hat(TP.luoi_ga, p, .22), -5)), .9, (('lp', 8000),)),
    'caythan': ('dây bật, celesta', lambda p: cong((that(TP.violin_bat if p > 62 else TP.viola_bat, p, .5), 0), (soi(p + 12 if p < 76 else p, .8, 8), -9)), 1., ()),
    'dentroi': ('đàn hạc, chuông kính', lambda p: cong((that(TP.hac, p, 1.1, r=.4), 0), (chuong(not_(p + 12, .6, .5), S(1.6), THUY_TINH), -17)), 1.45, (('hs', 6000, .7, -2),)),
    'vucsau': ('đàn rung, tiếng sonar', lambda p: cong((that(TP.rung_em, p, 1.2), 0), (np.sin(TAU * float(hz(p)) * np.arange(S(1.5)) / SR) * np.exp(-np.arange(S(1.5)) / SR / .4) * np.minimum(1, np.arange(S(1.5)) / SR / .012), -5)), 1.5, (('lp', 5200),)),
    'trongtran': ('đàn nguyệt, phách', lambda p: cong((that(TP.nguyet, p, .6), 0), (go_vanh(1900, dai=.06), -14)), .85, (('lp', 8500),)),
    'vuan': ('đàn rung, contrabass', lambda p: cong((that(TP.rung_cung, p, 1.), 0), (that(TP.contra, p - 24, .3), -12)), 1.15, (('lp', 7500),)),
    'thuongcang': ('măng-đô-lin, phong cầm', lambda p: cong((soi(p, .9, 25, 16), 0), (hat(TP.luoi_ga, p, .26), -11)), .95, (('lp', 9000),)),
    'sanh': ('marimba, Rhodes', lambda p: cong((that(TP.marimba, p, .8), 0), (that(TP.rhodes, p, .6), -4)), .9, (('lp', 8500),)),
}
def _tim1(m): return cat_dau(doc_tep(_tim('minicut*/package/' + m)[0]))
def tieng_chung():
    n = lambda d, h=1: np.random.default_rng(h).normal(0, 1, S(d)); t = lambda d: np.arange(S(d)) / SR
    def vut(d, f0, f1, h=1): # luồng gió lọc quét
        w = n(d, h); o = np.zeros_like(w); s1 = s2 = 0.; x = t(d); f = f0 * (f1 / f0) ** (x / d); g = np.tan(math.pi * f / SR)
        for i in range(len(w)): a = 1 / (1 + g[i] * (g[i] + .9)); hp = (w[i] - (.9 + g[i]) * s1 - s2) * a; bp = g[i] * hp + s1; s1 = g[i] * hp + bp; lp = g[i] * bp + s2; s2 = g[i] * bp + lp; o[i] = bp
        return o * np.sin(math.pi * np.clip(x / d, 0, 1)) ** 1.5
    pop = lambda f, d=.06: giot(f, d, 1.8) + .25 * _loc(n(d, 3), ('bp', 1800, 1.)) * np.exp(-t(d) / .004)
    R = np.random.default_rng(4); lanh = sum(np.pad(chuong([(0., 96 + k, .3, .5, {})], S(.7), THUY_TINH).mean(1), (S(i * .035), S(.4) - S(i * .035))) for i, k in enumerate((0, 7, 4, 12, 9, 16)))
    bd = CO(_tim1('VSCO-2-CE/VSCO 1 Percussion/drums/bass/bdrum_fff_1.wav'))[:S(1.1)]; cai = cong((bd, 0), (trong_cai(64, .42, .55, 1.1), -1)); con = cong((trong_cai(118, .22, .5, .6), 0), (CO(pi('drum_tom_mid_hard'))[:S(.5)], -5)); cac = cong((go_vanh(1650), 0), (CO(_tim1('VCSL/Idiophones/Struck Idiophones/Claves/*.wav'))[:S(.2)], -8))
    wb = CO(_tim1('VCSL/Idiophones/Struck Idiophones/Woodblock/wood_click_f_rr1.wav'))[:S(.16)]; wp = CO(_tim1('VCSL/Idiophones/Struck Idiophones/Woodblock/wood_click_pp_rr1.wav'))[:S(.1)]
    chieng = sum(g * np.sin(TAU * 146.8 * q * t(2.6) * (1 + .0008 * np.sin(TAU * 1.3 * t(2.6))) + q) * np.exp(-t(2.6) / d) for q, g, d in ((1, 1, 1.1), (1.505, .55, .8), (2.02, .6, .7), (2.74, .3, .45), (3.41, .22, .35), (4.18, .14, .25), (5.6, .08, .15))) * np.minimum(1, t(2.6) / .006)
    return { # tên: (âm, mức dB đỉnh)
        'go': (cong((wp, 0), (giot(420, .03, .6), -6)), -13), 'bup': (pop(430), -9), 'bup2': (pop(640, .05), -10), 'tich': (_loc(wb, ('lp', 5200)), -9), 'tich2': (dai_mau(_loc(wb, ('lp', 6500)).astype(np.float32), 5), -7), 'lach': (cong((_loc(n(.03, 6), ('bp', 2300, 1.4)) * np.exp(-t(.03) / .005), 0), (giot(760, .025, .7), -5)), -9),
        'vut': (vut(.34, 500, 4200), -14), 'vut2': (vut(.36, 2600, 380, 2), -15), 'lanh': (lanh, -13), 'cai': (phong(cai, .9, .22), -3), 'con': (phong(con, .7, .18), -5), 'cac': (cac, -8), 'choe': (_loc(CO(xoa(1.3, 9, 3800)) * np.minimum(1, t(1.3) / .012), ('lp', 9500)), -15),
        'chieng': (phong(chieng, 1.2, .2), -8), 'vo': (_loc(vo_tay(), ('lp', 7500)), -9), 'bung': (_loc(CO(pi('perc_snap'))[:S(.22)], ('lp', 8000)), -10), 'nuoc': (cong((giot(620, .09, 2.1), 0), (np.pad(giot(900, .06, 1.9), (S(.07), 0)), -7)), -10)}
def viet(ten, ds, kb):
    """ds: [(khoá, mẫu)]. Đầu tệp có một nhịp mốc ở 50 ms để trình duyệt tự canh độ trễ giải mã."""
    m = np.zeros(S(.2)); i = S(.05); m[i:i + 24] = np.hanning(24) * .8; m[i + 24:i + 48] = -np.hanning(24) * .8; o = [m]; k = S(.2); r = []
    for a, y in ds: y = np.concatenate([y * np.concatenate([np.ones(max(0, len(y) - S(.04))), np.linspace(1, 0, min(len(y), S(.04)))]), np.zeros(S(.06))]); r.append([a, round(k / SR, 4), round((len(y) - S(.06)) / SR, 3)]); o.append(y); k += len(y)
    y = np.concatenate(o).astype(np.float32); f = f'{RA}/{ten}.mp3'; p = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-c:a', 'libmp3lame', '-b:a', f'{kb}k', '-compression_level', '0', f], stdin=subprocess.PIPE); p.communicate(y.tobytes()); assert p.returncode == 0; return y, dict(f=ten + '.mp3', v=hashlib.md5(open(f, 'rb').read()).hexdigest()[:8], m=r)
if __name__ == '__main__':
    J = f'{RA}/nhac.json'; D = json.load(open(J)) if os.path.exists(J) else {}; H = D.setdefault('hieu', {}); ks = sys.argv[1:] or ['chung', *AM]
    for k in ks:
        if k == 'chung': ds = [(a, y / (np.abs(y).max() + 1e-9) * db(g)) for a, (y, g) in tieng_chung().items()]; kb = 96
        else:
            ten, f, dai, loc_ = AM[k]; ds = []
            for p in NOTS:
                y = f(p)[:S(dai + .2)]; e = np.abs(y); i = int(np.argmax(e > e.max() * .03)); y = y[max(0, i - 40):]; y = cat_ngan(y, dai * .7, .14) * np.minimum(1, np.arange(len(y)) / 60)
                y = phong(y, .55, .13)[:S(dai + .25)]; y = _loc(y, *loc_, ('hp', 90)) if loc_ else _loc(y, ('hp', 90)); a = signal.sosfilt(may_K(), y); w = S(.12); r = math.sqrt(max((a[j:j + w] ** 2).mean() for j in range(0, max(1, len(a) - w), w // 3))); y = y / r * db(-19); m = np.abs(y).max(); y = np.tanh(y / .7) * .7 if m > .7 else y; ds.append((p, y)) # cân độ to nghe được giữa các nốt
            kb = 80
        y, H[k] = viet('hieu-' + k, ds, kb)
        if k != 'chung': H[k]['ten'] = AM[k][0]
        print(f"{k:11} {len(y) / SR:5.1f} s  {os.path.getsize(f'{RA}/hieu-{k}.mp3') / 1024:5.0f} KB  đỉnh {np.abs(y[S(.2):]).max():.2f}", flush=True)
    json.dump(D, open(J, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
