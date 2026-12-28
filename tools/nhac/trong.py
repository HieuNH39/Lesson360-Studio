"""Bộ trống, bộ gõ thu thật (CC0) và cách xử lí cho từng chất nhạc."""
from tap import *
from phoi import _dat
def xl(*f):
    def g(a):
        for h in f: a = h(a)
        return a.astype(np.float32)
    return g
E_ = lambda *d: (lambda a: eq(a, *d))
def cat_(t, r=.04): return lambda a: a * np.where(np.arange(len(a)) / SR > t, np.exp(-(np.arange(len(a)) / SR - t) / r), 1).astype(np.float32)[:, None]
def nen_(th=-14., tl=3.5, att=.004, rel=.09): return lambda a: nen(a, th, tl, att, rel)
def sat(d): return lambda a: bao_hoa(a, d)
def cao_(k): return lambda a: _doi(a, k)
def _doi(a, k): r = 2 ** (k / 12); x = np.arange(0, len(a) - 2, r); j = x.astype(int); f = (x - j)[:, None]; return (a[j] * (1 - f) + a[j + 1] * f).astype(np.float32)
def bo_trong(K, ten_, hat=9, dong=20.): return _dat(lambda ds, n: Trong(K() if callable(K) else K, dong).dung(ds, n, hat), ('trong', ten_, hat, dong))
SK = VC + '/Idiophones/Struck Idiophones'; MB = VC + '/Membranophones/Struck Membranophones'; VP = VS + '/VSCO 1 Percussion'
def lac_nho(): return tep(SK + '/Shaker, Small', 'Mid_ShakerHighFaster_Up*|Mid_ShakerLowFaster_Up*', 'Mid_ShakerHighFaster_Down*|Mid_ShakerLowFaster_Down*')
def chuong_gio(): return tep(SK + '/Mark Trees/Legacy', 'windchimes_fastAsc1.wav|windchimes_asc1.wav')
def K_lofi(): # trống thu băng: trầm tròn, bớt sáng, nén dính
    lo = xl(E_(('hp', 32), ('pk', 62, 1., 4), ('pk', 380, .9, -5), ('lp', 5200)), nen_(-16, 3.), sat(1.5)); sn = xl(cat_(.17, .05), E_(('hp', 95), ('pk', 210, 1., 3), ('pk', 900, 1., -2), ('lp', 7600)), nen_(-15, 3.), sat(1.4)); h = xl(E_(('hp', 420), ('lp', 9000), ('pk', 3200, .8, -2)), sat(1.1))
    return dict(k=(vd('mid_kick_snoff_vl*', .35), lo, 1.5, 0), s=(vd('mid_snare_center_vl*', .8, 6, 2), sn, 0, 0), g=(vd('mid_snare_offcenter_vl*', .9, 0, 3)[:6], sn, -4, .02), r=(vd('mid_snare_crossstick_vl*', .8), xl(E_(('hp', 180), ('lp', 8200)), sat(1.2)), -1, -.1), h=(vd('mid_hh_closed_vl*', .7), xl(cat_(.09, .03), h), -7, .16), hq=(vd('mid_hh_34_vl*', .7), xl(cat_(.16, .05), h), -6, .16), ho=(vd('mid_hh_half_vl*', .7), h, -5, .16), hp=(vd('mid_hh_pedal_vl*', .7), h, -8, .16),
        sh=(lac_nho(), xl(E_(('hp', 1500), ('lp', 9500))), -11, -.32), ch=(vd('mid_crash_crash_vl*', .9), xl(E_(('hp', 300), ('lp', 9000))), -5, .2), th=(vd('mid_htom_center_vl*', .7, 3, 2), xl(E_(('lp', 6000), ('pk', 130, 1, 2)), sat(1.2)), -2, .18), tl=(vd('mid_ltom_center_vl*', .7, 3, 2), xl(E_(('lp', 5500), ('pk', 90, 1, 2)), sat(1.2)), -1, -.2), mt=(chuong_gio(), xl(E_(('hp', 1200), ('hs', 8000, .7, -4))), -14, .3), fc=(tep(SK + '/Finger Cymbals', '*.wav'), xl(E_(('hp', 900),)), -12, -.25))
