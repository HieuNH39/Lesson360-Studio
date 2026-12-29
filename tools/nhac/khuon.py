"""Lối tắt dùng chung cho các bài: gọi nhạc cụ thu thật bằng một dòng."""
from phoi import *
from phoi import _dat
from tap import *
from trong import *
from may import _loc, _on, pi
def GA(t, m, **k): return _dat(lambda ds, n: gay_(t, ds, n, **k), ('ga', m, repr(sorted(k.items()))))          # dây gảy, phím, gõ
def NG(t, m, **k): return _dat(lambda ds, n: ngan_(t, ds, n, **k), ('ng', m, repr(sorted(k.items()))))         # kéo, thổi
def ND(t, m, **k): return _dat(lambda ds, n: ngan_dai(t, ds, n, **k), ('nd', m, repr(sorted(k.items()))))      # nền rất dài
def TR(m, **k): return _dat(lambda ds, n: tranh().dung(ds, n, **k), ('tr', m, repr(sorted(k.items()))))         # đàn tranh
def KN(d, ng, m, **k): return _dat(lambda ds, n: ngan_(d, [x for x in ds if x[2] > .26], n, **{**dict(mem=.03, noi=.04, rel=.1, vuot=.12, to_=(1., .92, .86)), **k}) + gay_(ng, [x for x in ds if x[2] <= .26], n, rel=.06, att=.004), ('kn', m, repr(sorted(k.items())))) # kèn: nốt ngắn dùng mẫu ngắt
def o_(H, a, z, o=16): return [HopAm(h.u - a * o, h.l, h.g, h.iv, h.b, h.ten) for h in H if a * o <= h.u < z * o] # các ô a…z, dời về ô 0
def dan(b, bo, dic, **k): # đặt nhiều mẫu trống: {(o0, o1): mẫu}
    for (x, y), m in dic.items(): b.go(bo, m, x, y, **k)
def K_nhe(): # gõ nhẹ dân gian: phách, song loan, mõ, trống khung, trống dây đánh mềm, lục lạc
    W = SK + '/Woodblock'
    return dict(p=(tep(SK + '/Claves', '*_v1_*', '*_v2_*', '*_v3_*'), xl(E_(('hp', 400), ('lp', 9000))), -7, .22), w1=(tep(W, 'wood_click_pp*', 'wood_click_mp*|wood_click2*', 'wood_click_f*'), xl(E_(('hp', 300),)), -6, -.28), w2=(tep(W, 'wood_click3*'), xl(cao_(-4), E_(('hp', 220),)), -6, -.42), m1=([[f'{SK}/Slit Drum/LogDrumHi_MedM_v{i}_rr1_Sum.wav'] for i in (1, 2, 3)], xl(E_(('hp', 120),)), -3, .3), m2=([[f'{SK}/Slit Drum/LogDrumLo_MedM_v{i}_rr1_Sum.wav'] for i in (1, 2, 3)], xl(E_(('hp', 90),)), -2, -.22),
        fr=(tep(MB + '/Frame Drum', 'HDrumL_HitMuted_v2*', 'HDrumL_Hit_v2*', 'HDrumL_Hit_v3*'), xl(E_(('hp', 48), ('pk', 90, 1, -1.5), ('lp', 6500))), -1, 0), fs=(tep(MB + '/Frame Drum', 'HDrumS_HitMuted_v2*', 'HDrumS_Hit_v2*', 'HDrumS_Hit_v3*'), xl(E_(('hp', 90),)), -3, .16), sn=(tep(MB + '/Snare Drum, Rope Tension', 'Low/RopeSnare_low_sn_Main_vl1*', 'Low/RopeSnare_low_sn_Main_vl2*', 'Low/RopeSnare_low_sn_Main_vl3*'), xl(E_(('hp', 110), ('lp', 9500))), -3, -.06), sh=(lac_nho(), xl(E_(('hp', 1600),)), -12, -.45), tb=(tep(SK, 'Tambourine 1/Tamb1_Shake*|Tambourine 2/Tamb2_Shake*', 'Tambourine 1/Tamb1_Hit*|Tambourine 2/Tamb2_Hit*'), xl(cat_(.14, .05), E_(('hp', 2200),)), -12, .45),
        fc=(tep(SK + '/Finger Cymbals', '*.wav'), xl(E_(('hp', 900),)), -13, -.3), cg=(tep(SK + '/Gong 1', 'gong_p.wav', 'gong_mf.wav'), xl(cat_(3., 1.)), -6, .1), tr=(tep(SK + '/Triangles', 'Triangle1_Hit_v1*', 'Triangle1_Hit_v2*'), xl(E_(('hp', 1500),)), -14, .35), mt=(chuong_gio(), xl(E_(('hp', 1200), ('hs', 8000, .7, -4))), -14, .3), s2=(dang('susCymb1_cresc_2s.wav', 'susCymb2_cresc_2.5s2.wav'), xl(E_(('hp', 300),)), -2, .1, 1), s4=(dang('susCymb1_cresc_4s.wav', 'susCymb2_cresc_4s.wav'), xl(E_(('hp', 300),)), -2, -.1, 1), cj=(tep(SK + '/Cajon', 'Cajon_hit1_mp*', 'Cajon_hit1_f_*', 'Cajon_hit1_fff*'), xl(E_(('hp', 40),)), 0, 0), cs=(tep(SK + '/Cajon', 'Cajon_hit2_pp*', 'Cajon_hit2_mp*', 'Cajon_hit2_f*'), xl(E_(('hp', 110),)), -2, .08))
def SY(f, m, **k): return _dat(lambda ds, n: f(ds, n, **k), ('sy', m, repr(sorted(k.items()))))                # tiếng tổng hợp (cua, lead, bass_dt…)
def gio(N, to=.004, hat=5, thap=260, cao=1000): # gió thổi nhẹ, to nhỏ chậm, hai tai khác nhau
    n = np.random.default_rng(hat).normal(0, 1, (N, 2)); y = eq(eq(n.astype(np.float32), ('hp', thap), ('lp', cao)), ('hp', thap), ('lp', cao)); t = np.arange(N) / SR; w = np.stack([.62 + .38 * np.sin(TAU * t / 11.3 + c) * np.sin(TAU * t / 7.1 + 2 * c) for c in (0., 1.7)], 1); return (y / (np.sqrt((y ** 2).mean()) + 1e-9) * w * to).astype(np.float32)
def cong_(t=.24, rt=1.5, m=1.): # vang cổng: phòng lớn vừa vang lên thì đóng lại
    def f(a):
        L = max(len(a), int((t + .1) * SR)); x = np.zeros((L, 2), np.float32); x[:len(a)] = a; w = vang(x, ir(rt, .004, .7, 1., .6, .8, 31)); u = np.arange(L) / SR; return x + w * m * np.where(u > t, np.exp(-(u - t) / .014), 1).astype(np.float32)[:, None]
    return f
def K_ga(): # trống phòng lớn có cổng: trống con dày, tôm chạy xuống, chũm choẹ mềm
    T = lambda k: xl(cao_(k), E_(('hp', 50), ('pk', 420, 1, -4)), cat_(.28, .05), sat(1.3), cong_(.27, 1.6, .9))
    return dict(k=(vd('mid_kick_snoff_vl*', .3), xl(E_(('hp', 34), ('pk', 62, 1., 4.5), ('pk', 330, .9, -6), ('pk', 3600, 1., 2), ('lp', 8500)), cat_(.22, .06), nen_(-14, 4., .003, .07), sat(1.6)), 1., 0), s=(vd('mid_snare_center_vl*', .8, 8, 2), xl(E_(('hp', 110), ('pk', 190, 1., 4), ('pk', 850, 1., -2.5), ('lp', 9500)), cat_(.2, .05), nen_(-14, 3.5, .003, .08), sat(1.5), cong_(.25, 1.7, 1.05)), 0, 0), g=(vd('mid_snare_offcenter_vl*', .9, 0, 3)[:6], xl(E_(('hp', 160), ('lp', 8000))), -7, .02), c=(vo_tay_that(), xl(E_(('hp', 450), ('lp', 8500)), cong_(.2, 1.3, .6)), -7, -.08), r=(vd('mid_snare_crossstick_vl*', .8), xl(E_(('hp', 200), ('lp', 7500))), -4, -.12),
        h=(vd('mid_hh_closed_vl*', .8), xl(cat_(.06, .025), E_(('hp', 600), ('pk', 3200, .8, -3))), -11, .2), ho=(vd('mid_hh_half_vl*', .8), xl(cat_(.17, .05), E_(('hp', 500), ('pk', 3200, .8, -3))), -9, .2), sh=(lac_nho(), xl(E_(('hp', 1700), ('lp', 11000))), -13, -.4), tb=(tep(SK, 'Tambourine 1/Tamb1_Hit*|Tambourine 2/Tamb2_Hit*', 'Tambourine 1/Tamb1_Shake*|Tambourine 2/Tamb2_Shake*'), xl(cat_(.12, .05), E_(('hp', 2500),)), -14, .42), ch=(vd('mid_crash_crash_vl*', 1.), xl(E_(('hp', 300), ('pk', 3200, .8, -2))), -6, .24), c2=(vd('mid_crash_sizzle_vl*', 1.), xl(E_(('hp', 300),)), -7, -.28),
        t1=(vd('mid_htom_center_vl*', .8, 4, 3), T(4), -1, .34), t2=(vd('mid_htom_center_vl*', .8, 4, 3), T(0), -1, .04), t3=(vd('mid_ltom_center_vl*', .8, 4, 3), T(0), 0, -.3), mt=(chuong_gio(), xl(E_(('hp', 1200), ('hs', 8000, .7, -4))), -15, .3), s2=(dang('susCymb1_cresc_2s.wav', 'susCymb2_cresc_2.5s2.wav'), xl(E_(('hp', 300),)), -2, .1, 1), s4=(dang('susCymb1_cresc_4s.wav', 'susCymb2_cresc_4s.wav'), xl(E_(('hp', 300),)), -2, -.1, 1))
__all__ = [k for k in list(globals()) if not k.startswith('__')]
