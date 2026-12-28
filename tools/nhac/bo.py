"""Nhạc cụ và bộ trống dùng chung cho các bài tự soạn."""
from phoi import *
from may import _loc, _tim
S = lambda x: int(x * SR)
def chong(*a): # chồng nhiều mẫu trống: (mẫu, dB)
    n = max(len(m) for m, _ in a); o = np.zeros((n, 2), np.float32)
    for m, g in a: m = m if m.ndim > 1 else np.stack([m, m], 1); o[:len(m)] += m / (np.abs(m).max() + 1e-9) * db(g)
    return o
def ngan(y, t, r=.03): i = np.arange(len(y)) / SR; e = np.where(i > t, np.exp(-(i - t) / r), 1).astype(np.float32); return y * (e[:, None] if y.ndim > 1 else e)
def vsco(m): return cat_dau(doc_tep(_tim('minicut*/package/VSCO-2-CE/' + m)[0]))
def K_lofi():
    p = pi('drum_heavy_kick'); s1, s2 = pi('drum_snare_soft'), pi('sn_dolf'); h = pi('drum_cymbal_closed')
    return dict(k=[eq(chong((kick(47, 135, .035, .2, .12, 1.3), 0), (p, -7)), ('lp', 4200)), eq(chong((kick(47, 130, .035, .19, .1, 1.3), 0), (p, -9)), ('lp', 3600))], s=[eq(chong((ngan(s1, .16, .05), 0), (snare(178, .07, .6, .1), -5), (ngan(s2, .1, .04), -7)), ('lp', 7800), ('pk', 220, 1, 2)), eq(chong((ngan(s1, .15, .05), 0), (snare(182, .07, .6, .1), -6)), ('lp', 7200), ('pk', 220, 1, 2))],
        h=[eq(chong((ngan(h, .035, .02), 0), (hat_dt(.022, 6500), -5)), ('lp', 9500)), eq(chong((ngan(h, .028, .018), 0), (hat_dt(.018, 6000, hat=9), -4)), ('lp', 8800))], oh=[eq(ngan(pi('drum_cymbal_open'), .16, .06), ('lp', 9000))], r=[chong((go_vanh(1600), 0), (ngan(pi('elec_wood'), .05, .02), -9))], sh=[lac(.03, .02, 5600), lac(.028, .017, 5900, 8)], ch=[eq(xoa(2.4), ('lp', 9000))])
def K_boombap():
    p, b = pi('drum_heavy_kick'), pi('bd_fat'); s, d, z = pi('drum_snare_hard'), pi('sn_dub'), pi('sn_zome'); h = pi('drum_cymbal_closed')
    return dict(k=[bao_hoa(chong((kick(50, 165, .028, .17, .4, 2.), 0), (p, -3), (b, -8)), 1.8), bao_hoa(chong((kick(50, 160, .028, .16, .35, 2.), 0), (p, -4)), 1.8)], s=[bao_hoa(chong((ngan(s, .15, .05), 0), (snare(196, .08, .8, .12), -4), (ngan(d, .12, .05), -6), (vo_tay(), -12)), 1.9), bao_hoa(chong((ngan(s, .14, .05), 0), (snare(200, .08, .8, .11), -5), (ngan(z, .1, .04), -8)), 1.9)],
        h=[chong((ngan(h, .04, .02), 0), (hat_dt(.026, 7200), -4)), chong((ngan(h, .03, .02), 0), (hat_dt(.022, 7000, hat=8), -3))], oh=[ngan(pi('drum_cymbal_open'), .2, .07)], g=[eq(ngan(pi('drum_snare_soft'), .05, .03), ('lp', 5000))], c=[vo_tay(), vo_tay(12)], ch=[xoa(2.6), xoa(2.4, 18)], cb=[ngan(pi('drum_cowbell'), .12, .04)], t=[pi('drum_tom_mid_hard')], tl=[pi('drum_tom_lo_hard')], th=[pi('drum_tom_hi_hard')], bo=[_bong()], sc=[ngan(pi('vinyl_scratch'), .3, .05)])
def _bong(): # tiếng bóng nảy trên sân
    t = np.arange(S(.28)) / SR; return chong((np.sin(TAU * np.cumsum(95 + 120 * np.exp(-t / .012)) / SR) * np.exp(-t / .05), 0), (_loc(np.random.default_rng(3).normal(0, 1, len(t)), ('bp', 900, .8)) * np.exp(-t / .012), -9), (np.sin(TAU * 830 * t) * np.exp(-t / .03), -20))
def K_pop():
    h = pi('drum_cymbal_closed'); return dict(k=[chong((kick(52, 175, .024, .15, .35, 1.6), 0), (pi('bd_haus'), -5))], s=[chong((snare(205, .07, .7, .11), 0), (ngan(pi('drum_snare_hard'), .12, .04), -5), (vo_tay(), -6))], c=[vo_tay(), vo_tay(12), vo_tay(14, rong=.013)], h=[chong((ngan(h, .03, .015), 0), (hat_dt(.02, 7600), -3)), hat_dt(.024, 7400, hat=12)], oh=[ngan(chong((pi('drum_cymbal_open'), 0), (hat_dt(.12, 7000), -4)), .16, .05)], sh=[lac(), lac(.04, .02, 6500, 9), lac(.05, .016, 6000, 13)], ch=[xoa(2.6)], t=[pi('drum_tom_mid_soft')], tl=[pi('drum_tom_lo_soft')], th=[pi('drum_tom_hi_soft')], bg=[eq(ngan(pi('perc_snap'), .1, .04), ('lp', 9000))], rx=[xoa(2.2, 21, 3000, True)])
def _senh(hat=5): # sênh tiền: gỗ gõ + đồng xu reo
    t = np.arange(S(.22)) / SR; R = np.random.default_rng(hat); x = sum(np.sin(TAU * f * t + R.random() * 6) * np.exp(-t / d) for f, d in ((5230, .05), (6120, .045), (7340, .035), (8410, .03), (9270, .02))) / 5 * (1 + .5 * np.sin(TAU * 41 * t)); return chong((go_vanh(1950, dai=.08), 0), (x, -5))
def K_dan_gian():
    cl = vsco('../VCSL/Idiophones/Struck Idiophones/Claves/*.wav') if _tim('minicut*/package/VCSL/Idiophones/Struck Idiophones/Claves/*.wav') else go_vanh(); w = [cat_dau(doc_tep(p)) for p in _tim('minicut*/package/VCSL/Idiophones/Struck Idiophones/Woodblock/wood_click_f*.wav')]
    return dict(p=[chong((cl[:S(.2)], 0), (go_vanh(2100), -6))], m=[x[:S(.25)] for x in w], st=[_senh(), _senh(8), _senh(11)], tc=[chong((trong_cai(148, .16, .5, .5), 0), (pi('drum_tom_hi_hard')[:S(.4)], -9)), chong((trong_cai(150, .15, .45, .5, 9), 0), (pi('drum_tom_hi_soft')[:S(.4)], -8))], tv=[chong((trong_cai(104, .2, .5, .6), 0), (pi('drum_tom_mid_hard')[:S(.5)], -8))], cc=[go_vanh(1650), go_vanh(1700, 9)], cg=[chieng_()], ch=[eq(xoa(2.2, 8, 3600), ('lp', 10000))], tb=[_tam()], rx=[xoa(2.2, 21, 3000, True)])
def _tam(): return _loc(lac(.06, .012, 7200, 4).astype(float), ('hp', 4500)).astype(np.float32)
def chieng_(f=110., dai=3.4): t = np.arange(S(dai)) / SR; return (sum(g * np.sin(TAU * f * q * t * (1 + .0006 * np.sin(TAU * 1.1 * t)) + q) * np.exp(-t / d) for q, g, d in ((1, 1, 1.4), (1.505, .5, 1.), (2.02, .55, .9), (2.74, .32, .55), (3.41, .24, .4), (4.18, .16, .3), (5.6, .1, .2), (7.1, .06, .12))) * np.minimum(1, t / .008) * np.minimum(1, (dai - t) / .2)).astype(np.float32)
def K_hung():
    b = [vsco('VSCO 1 Percussion/drums/bass/' + x)[:S(2.2)] for x in ('bdrum_ff_1.wav', 'bdrum_fff_1.wav', 'bdrum_fff_2.wav')]
    return dict(k=[chong((x, 0), (trong_cai(56, .5, .5), -3)) for x in b], tv=[chong((trong_cai(92, .28, .5, .9), 0), (pi('drum_tom_lo_hard')[:S(.7)], -6)), chong((trong_cai(94, .27, .5, .9, 11), 0), (pi('drum_tom_lo_hard')[:S(.7)], -7))], tc=[chong((trong_cai(140, .17, .5, .5), 0), (pi('drum_tom_mid_hard')[:S(.4)], -8)), trong_cai(143, .16, .5, .5, 12)], cc=[go_vanh(1650), go_vanh(1720, 9)], sh=[lac(.05, .02, 5400), lac(.045, .018, 5600, 9)], ch=[xoa(3.4), xoa(3.2, 17)], cg=[chieng_(82.4, 3.6)], rx=[xoa(3.2, 21, 2600, True)])
def mua(N, muc=.012, giot=9., hat=4): # mưa nhẹ khép vòng: nền rì rào + giọt trên mái ngói
    R = np.random.default_rng(hat); x = S(1.5); w = R.normal(0, 1, (N + x, 2)); w = signal.sosfilt(np.vstack([bq('hp', 900), bq('lp', 5200), bq('pk', 2400, .8, 3)]), w, axis=0); u = np.linspace(0, math.pi / 2, x)[:, None]; o = w[x:].copy(); o[-x:] = o[-x:] * np.cos(u) + w[:x] * np.sin(u); o = o / o.std() * muc
    for _ in range(int(N / SR * giot)):
        i = int(R.integers(0, N)); f = R.uniform(900, 3200); m = S(.03); t = np.arange(m) / SR; g = np.sin(TAU * f * t * (1 + 3 * t)) * np.exp(-t / R.uniform(.003, .009)) * R.random() ** 2.5 * muc * 7; j = (i + np.arange(m)) % N; q = R.random(); o[j, 0] += g * q; o[j, 1] += g * (1 - q)
    return o.astype(np.float32)
def dia_than(N, muc=.004, hat=6): # đĩa than: xì nhẹ + lách tách, khép vòng
    R = np.random.default_rng(hat); o = R.normal(0, 1, (N, 2)); o = signal.sosfilt(np.vstack([bq('hp', 500), bq('lp', 6500)]), o, axis=0) * muc * .5
    for _ in range(int(N / SR * 7)): i = int(R.integers(0, N - 60)); g = (R.random() ** 4) * muc * 26 * (1 if R.random() < .5 else -1); q = R.uniform(.3, .7); e = np.exp(-np.arange(40) / R.uniform(2, 9)); o[i:i + 40, 0] += g * e * q; o[i:i + 40, 1] += g * e * (1 - q)
    return o.astype(np.float32)
# nhạc cụ hay dùng
DAY = lambda **k: sf(49, 21, phong=(.62, 1., .8), **k); DAY_TRUNG = lambda **k: sf(49, 31, phong=(.62, 1., .8), **k); DAY_TRAM = lambda **k: sf(49, 41, phong=(.62, 1., .8), **k); DAY_NHANH = lambda **k: sf(48, 21, phong=(.85, 1., .75), **k)
TRANH = lambda **k: nc(gay, than='tranh', **k); NGUYET = lambda **k: nc(gay, than='nguyet', t60=1.9, vt=.16, sang=.2, **k); SAO = lambda **k: nc(hoi, pho='sao', **k)
