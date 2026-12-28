"""Phố Đèn Lồng – lofi, đàn tranh, mưa vừa tạnh. Sol trưởng, 78 nhịp/phút, điệp khúc cuối lên La trưởng."""
from bo import *
def bai():
    b = Bai('phoden', 'Phố Đèn Lồng', 78, 48, 'G', swing=(2, .57), hat=11); G = 67
    b.doan = [('Dạo', 0), ('A', 4), ('Điệp khúc', 12), ("A'", 20), ('Cầu nối', 28), ('Điệp khúc nâng', 36), ('Kết', 44)]; b.giong_doi = [(0, 7), (36, 9), (46, 7)]
    dao = ha('Gmaj9 | Em9 | Am9 | D13sus4:8 D13:8'); A = ha('Gmaj9 | Em9 | Am9 | D13 | Bm7 | Em9 | Am9 | D9sus4:8 D13:8'); C = ha('Cmaj9 | Bm7:8 E7b13:8 | Am9 | D13 | Cmaj9 | Bm7:8 Em9:8 | Am9:8 D7b9:8 | Gmaj9'); CN = ha('Em9 | Bm7 | Cmaj9 | Gadd9/B | Am9 | Bm7 | Cmaj9:8 D9:8 | E13sus4:8 E7b9:8'); C2 = ha_chuyen(C, 2); KT = ha('Amaj9 | F#m9 | Am9 | D13sus4')
    for H, o in ((dao, 0), (A, 4), (C, 12), (A, 20), (CN, 28), (C2, 36), (KT, 44)): b.hop(H, o)
    gA = gd(""".:4 5,:2 1:2 2:4 3:4 | 5:6 3:2 2:8~ | .:4 1:2 2:2 3:4^ 2:4 | 6,:4 5,:8~ .:4 | .:4 5,:2 1:2 2:4 3:4 | 6:6 5:2 3:8~ | .:2 3:2 5:2 6:2 5:4 3:4 | 2:10~ .:2 5:2 6:2""", G)
    gC = gd("""3':4! 2':2 1':2 6:4 5:4 | 6:6 5:2 3:8~ | 2:2 3:2 5:4 6:2 5:2 3:4 | 5:8*  .:4 5:2 6:2 | 1':4! 2':2 1':2 6:4 1':4 | 2':6 3':2 2':8~ | 1':3 6:1 5:4 3:4 2:4 | 1:12~ .:4""", G)
    gB = gd("""6:6 5:2 3:8~ | 2:4 3:2 5:2 3:8~ | 1':6 6:2 5:4 3:4 | 5:12~ .:4 | 6:4/ 1':2 2':2 1':4 6:4 | 2':4 3':2 5':2 3':8~ | 1':4 3':4 2':4 5':4 | 2':8~ #1':8""", G)
    kep = gd(""".:16 | .:8 1':2? 2':2? 3':4? | .:16 | .:4 6:2? 5:2? 3:2? 2:2? 1:4? | .:16 | .:8 5':1? 3':1? 2':1? 1':1? 6:4? | .:16 | .:4 5:1? 6:1? 1':1? 2':1? 3':8*?""", G)
    b.b('tranh', TRANH(), to=0, chinh=True, nen=(-20, 3.5, .0008, .07), sat=1.5, eq=(('hp', 170), ('pk', 3000, 1, -2), ('hs', 7000, .7, -2)), p=.10, t=.20, tre=(3, .16, .35, 4, 3000.), pan=-.08, rt=.007)
    b.b('sao', SAO(att=.045), to=-1.5, chinh=True, eq=(('hp', 220), ('hs', 6000, .7, -2)), t=.28, s=.12, tre=(6, .18, .35, 3, 2500.), pan=.1)
    b.b('phim', sf(4), to=-6.5, cho=(.35, 1.6, .5), eq=(('hp', 110), ('lp', 6500), ('pk', 350, .8, -2)), sat=1.2, t=.12, duck=.25, pan=.06, rong=1.2, rt=.008)
    b.b('bass', sf(32), to=-3, eq=(('hp', 36), ('lp', 2600), ('pk', 90, 1, 2)), nen=(-16, 3., .01, .12), sat=1.4, rong=0.)
    b.b('trong', trong_(K_lofi, 'lofi', dict(h=.18, sh=-.3, r=-.2, oh=.25)), to=-2, trong=True, p=.10, eq=(('hs', 8000, .7, -2),), sat=1.3, rt=.004, tg=4)
    b.b('nen', cua and nc(cua, so=5, lech=9, A=.9, D=1., S=.9, Rl=1.2, fc=900, theo=.3), to=-13, cho=.5, eq=(('hp', 180),), s=.3, duck=.3, rong=1.3)
    b.b('day', DAY(), to=-8, eq=(('hp', 200), ('hs', 6500, .7, -2)), s=.3, rong=1.15); b.b('phim2', sf(4), to=-3.5, chinh=True, cho=(.3, 1.5, .6), eq=(('hp', 160), ('lp', 7000)), t=.2, tre=(3, .2, .35, 4), pan=.12)
    # dạo: câu hỏi ngắn của đàn tranh
    b.them('tranh', gd(".:4 5:2 6:2 1':8* | .:4 6:2 5:2 3:8~ | .:2 2:2 3:2 5:2 6:4 5:4 | 3:4 2:12~", G), 0, v=.85)
    b.them('tranh', ve_not(gA), 4, v=.9); b.them('tranh', ve_not(gC), 12); b.them('phim2', cao(gA, 0), 20, v=.95); b.them('tranh', ve_not(kep), 20, v=.95); b.them('sao', gB, 28); b.them('tranh', ve_not(gC), 36, k=2, v=1.05); b.them('sao', cao(cat(gC, 4, 8), 0), 40, k=2, v=.8); b.them('sao', cao(cat(gC, 4, 8), 0), 16, v=.7)
    b.them('tranh', gd(".:4 5:2 6:2 1':8* | .:4 6:2 5:2 3:8~ | .:4 1:2 3:2 5:8* | .:2 6:1? 5:1? 3:1? 2:1? 1:1? 6,:1? 5,:8~", G), 44, k=0, v=.75); b.be['tranh'].n = [x if not (44 * 16 <= x[5] < 46 * 16) else (x[0], x[1] + 2, *x[2:]) for x in b.be['tranh'].n]
    for H, o, m in ((dao, 0, 'X.......o.......'), (A, 4, 'X.....x...o.....|X..o....x.......'), (C, 12, 'X..x..x...o..x..|X.....x.o.......'), (CN, 28, 'X...............|X.........o.....'), (C2, 36, 'X..x..x...o..x..|X..x..x.o...x...'), (KT, 44, 'X.......o.......')): b.dem('phim', H, o, m, n=4, lo=54, hi=71, v=.6, lan=9)
    b.nen_('nen', A, 20, lo=55, hi=74); b.nen_('nen', C, 12, lo=55, hi=76); b.nen_('nen', C2, 36, lo=55, hi=78); b.nen_('nen', CN, 28, lo=52, hi=74); b.nen_('nen', dao, 0, lo=55, hi=74); b.nen_('nen', KT, 44, lo=55, hi=74)
    b.nen_('day', C2, 36, n=4, lo=60, hi=81, v=.6); b.nen_('day', ha_chuyen(C, 0), 12, n=3, lo=62, hi=79, v=.35); b.nen_('day', CN, 28, n=3, lo=60, hi=79, v=.42)
    for H, o, m in ((A, 4, 'R:6 .:2 5:2 8:2 .:2 a:2 | R:4 .:2 R:2 5:4 7:2 a:2'), (C, 12, 'R:6 R:2 5:4 8:2 a:2 | R:6 .:2 R:4 5:2 a:2'), (A, 20, 'R:4 .:2 5:2 8:2 7:2 5:2 a:2 | R:6 .:2 5:2 3:2 R:2 a:2'), (CN, 28, 'R:12 .:4 | R:10 .:2 5:4'), (C2, 36, 'R:6 R:2 5:4 8:2 a:2 | R:4 .:2 R:2 5:2 8:2 7:2 a:2'), (KT, 44, 'R:12 .:4')): b.tram('bass', H, o, m)
    b.go('trong', dict(k='X.....x..x......|X.....x...o..x..', s='....X.......X...', h='x.o.x.o.x.o.x.oo|x.o.x.oox.o.x.o.', r='.........g.....g'), 4, 12, .9, tru=(11,)); b.bao('trong', dict(k='X.....x.........', s='....X.....g.X.xx', h='x.o.x.o.x.......'), 11)
    b.go('trong', dict(k='X..x..x..x......|X..o..x...x..o..', s='....X..g....X..g', h='x.oox.o.x.oox.o.', oh='..............x.|................', sh='o.x.o.x.o.x.o.x.'), 12, 20, 1., tru=(19,)); b.bao('trong', dict(k='X.....x...x.....', s='....X..g.xx.X.xX', h='x.o.x.o.x.......'), 19); b.go('trong', dict(ch='X...............'), 12, 13, .5)
    b.go('trong', dict(k='X.....x..x......|X..o..x...o.....', r='....X.......X...', h='x.o.x.o.x.oox.o.', sh='..x...x...x...x.'), 20, 28, .85); b.go('trong', dict(k='X...............', r='............o...', sh='..o...o...o...o.'), 30, 34, .6); b.go('trong', dict(k='X.......x.......', s='....o.......o...', h='x.o.x.o.x.o.x.o.'), 34, 35, .8); b.bao('trong', dict(k='X.....x.........', s='....X...o.x.xxXX', h='x.o.x...........'), 35)
    b.go('trong', dict(k='X..x..x..x...o..|X..o..x...x..o.x', s='....X..g....X.g.', h='xooxx.ooxooxx.oo', oh='..............x.', sh='o.x.o.x.o.x.o.x.'), 36, 44, 1.05, tru=(43,)); b.bao('trong', dict(k='X..x..x.........', s='....X...x..xX...', h='x.o.x.o.........'), 43); b.go('trong', dict(ch='X...............'), 36, 37, .6); b.go('trong', dict(k='X...............', r='............g...', sh='..o...o...o.....'), 44, 47, .5)
    b.nen_san = lambda N: mua(N, .0085) + dia_than(N, .0045); b.phong = {'p': (.45, .006, .45, 1., .7, .5, 5)}; return b, dict(can=(1., -1.5))
