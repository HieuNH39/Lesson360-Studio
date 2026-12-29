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
def lac_to(): return tep(SK + '/Shaker, Large', '*Up*', '*Down*') if glob.glob(SK + '/Shaker, Large/*Up*') else tep(SK + '/Shaker, Large', '*.wav')
def dang(*f): return [[f'{SK}/Suspended Cymbal {1 if "Cymb1" in x else 2}/{x}' for x in f]]
def K_nui(): # trống lớn núi rừng và dàn nhạc: trống da to đánh dùi bọc, dùi gỗ, trống khung, tôm trầm bổng, chũm choẹ, chiêng
    G_ = VP + '/drums/other/ethnic/giant'; T_ = MB + '/Legacy Toms'; am = xl(E_(('hp', 28), ('pk', 70, .9, 2.5), ('pk', 420, .9, -2.5)))
    return dict(k=([[f'{G_}/mallet/EthnicLargeMallet_hit_{x}.wav'] for x in ('pp_1', 'mf_1', 'f_1')] + [[f'{G_}/mallet/EthnicLargeMallet_hit_ff_1.wav', f'{G_}/mallet/EthnicLargeMallet_hit_ff_2.wav']], am, 1, 0), kt=(tep(f'{G_}/sticks', '*_ppp_*|*_pp_*', '*_p_*|*_mp_*', '*_mf_*', '*_f_*', '*_fff_*'), am, -1, -.1), bd=(tep(MB + '/Bass Drum 2', 'bassdrum_hit_pp*', 'bassdrum_hit_mp*', 'bassdrum_hit_mf*', 'bassdrum_hit_f.wav', 'bassdrum_hit_ff.wav'), xl(cat_(1.6, .5), E_(('hp', 26),)), 1, .05),
        tl=(tep(f'{T_}/tenor_lower', '*_pp*', '*_mp_*|*_mf_*', '*_f_*', '*_ff_*', '*_fff_*'), xl(E_(('hp', 55), ('pk', 130, 1, 1.5))), -2, -.28), th=(tep(f'{T_}/tenor_higher', '*_pp_*|*_p_*', '*_mp_*|*_mf_*', '*_f_*', '*_ff_*', '*_fff_*'), xl(E_(('hp', 70),)), -3, .3), fr=(tep(MB + '/Frame Drum', 'HDrumL_HitMuted_v2*', 'HDrumL_Hit_v2*', 'HDrumL_Hit_v3*'), xl(E_(('hp', 45), ('lp', 7000))), -2, -.12), fs=(tep(MB + '/Frame Drum', 'HDrumS_HitMuted_v2*', 'HDrumS_Hit_v2*', 'HDrumS_Hit_v3*'), xl(E_(('hp', 80),)), -4, .22),
        r=(tep(MB + '/Snare Drum, Rope Tension', 'RopeSnare_sidestick*'), xl(E_(('hp', 200),)), -7, .2), sh=(lac_nho(), xl(E_(('hp', 1200),)), -11, -.4), sl=(lac_to(), xl(E_(('hp', 900),)), -10, .4), cr=(tep(SK + '/Clash Cymbals 1', '*_mp*', '*_mf*', '*_ff*'), xl(E_(('hp', 180),)), -4, .1), cg=(tep(SK + '/Gong 1', 'gong_p.wav', 'gong_mf.wav', 'gong_f.wav'), xl(cat_(3.5, 1.2)), -4, -.2), mt=(chuong_gio(), xl(E_(('hp', 1200), ('hs', 8000, .7, -3))), -14, .3), tr=(tep(SK + '/Triangles', 'Triangle1_Hit_v1*', 'Triangle1_Hit_v2*'), xl(E_(('hp', 1500),)), -14, .35), cb=(tep(SK + '/Cowbells', 'Cowbell2_Normal_v2*', 'Cowbell2_Normal_v3*'), xl(E_(('hp', 300), ('lp', 6000))), -14, -.45),
        s2=(dang('susCymb1_cresc_2s.wav', 'susCymb2_cresc_2.5s2.wav'), xl(E_(('hp', 250),)), 1, .12, 1), s4=(dang('susCymb1_cresc_4s.wav', 'susCymb2_cresc_4s.wav'), xl(E_(('hp', 250),)), 1, -.12, 1), bc=([[f'{MB}/Bass Drum 2/bassdrum_cresc_med.wav'], [f'{MB}/Bass Drum 2/bassdrum_cresc_short.wav']], xl(E_(('hp', 28),)), 2, .05, 1))
