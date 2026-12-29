"""Soạn và phối: kí âm bằng bậc âm giai, hoà âm bằng tên hợp âm, bè đệm, trống, trộn, hoàn thiện, xuất tệp nối vòng.
Đơn vị thời gian khi soạn là móc kép (1/16 nốt tròn). Xem các tệp b_*.py để biết cách dùng."""
import re, json, math, os, subprocess, hashlib, pickle, itertools, sys
import numpy as np
from scipy import signal
from may import *
import may

GOC = os.path.dirname(os.path.abspath(__file__)); RA = os.path.normpath(GOC + '/../../assets/nhac'); XEM = os.environ.get('XEM_NHAC', '/home/claude/bu/xem/nhac')
AG = {'tr': [0, 2, 4, 5, 7, 9, 11], 'th': [0, 2, 3, 5, 7, 8, 10], 'do': [0, 2, 3, 5, 7, 9, 10], 'mi': [0, 2, 4, 5, 7, 9, 10], 'ph': [0, 1, 3, 5, 7, 8, 10], 'ly': [0, 2, 4, 6, 7, 9, 11], 'ht': [0, 2, 3, 5, 7, 8, 11]}
PC = {'C': 0, 'D': 2, 'E': 4, 'F': 5, 'G': 7, 'A': 9, 'B': 11}
def pc(s): return (PC[s[0]] + s.count('#') - s[1:].count('b')) % 12
HA = {'': [0, 4, 7], 'm': [0, 3, 7], '7': [0, 4, 7, 10], 'm7': [0, 3, 7, 10], 'maj7': [0, 4, 7, 11], '6': [0, 4, 7, 9], 'm6': [0, 3, 7, 9], '9': [0, 4, 7, 10, 14], 'm9': [0, 3, 7, 10, 14], 'maj9': [0, 4, 7, 11, 14], 'add9': [0, 4, 7, 14], 'madd9': [0, 3, 7, 14], 'sus2': [0, 2, 7], 'sus4': [0, 5, 7], 'sus': [0, 5, 7], '7sus4': [0, 5, 7, 10], '9sus4': [0, 5, 7, 10, 14], '69': [0, 4, 7, 9, 14], 'm69': [0, 3, 7, 9, 14],
      '11': [0, 7, 10, 14, 17], 'm11': [0, 3, 7, 10, 14, 17], '13': [0, 4, 10, 14, 21], 'm13': [0, 3, 10, 14, 21], '13sus4': [0, 5, 10, 14, 21], 'dim': [0, 3, 6], 'dim7': [0, 3, 6, 9], 'm7b5': [0, 3, 6, 10], 'aug': [0, 4, 8], '7b9': [0, 4, 7, 10, 13], '7#9': [0, 4, 7, 10, 15], '7#5': [0, 4, 8, 10], '7alt': [0, 4, 10, 13, 20], '7#11': [0, 4, 10, 14, 18], 'maj7#11': [0, 4, 7, 11, 18], 'mmaj7': [0, 3, 7, 11], '5': [0, 7], '7b13': [0, 4, 10, 20], 'maj13': [0, 4, 11, 14, 21]}

class HopAm:
    __slots__ = ('u', 'l', 'g', 'iv', 'b', 'ten')
    def __init__(s, u, l, g, iv, b, ten): s.u, s.l, s.g, s.iv, s.b, s.ten = u, l, g, iv, b, ten
    def pcs(s): return [(s.g + i) % 12 for i in s.iv]
NOT = {k: i for i, k in enumerate(('C', 'C#', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'Ab', 'A', 'Bb', 'B'))}
def ha(txt, o=16):
    """'Dm9 | G13 | Cmaj9 A7b9' → danh sách hợp âm; nhiều hợp âm trong một ô chia đều, hoặc ghi độ dài 'C:12 G:4'. '%' lặp ô trước."""
    r = []; cu = None
    for i, b in enumerate(x.strip() for x in txt.strip().strip('|').split('|')):
        w = cu if b == '%' else b.split(); cu = w; ls = [int(x.split(':')[1]) if ':' in x else o // len(w) for x in w]; assert sum(ls) == o, (i, b, ls); t = 0
        for x, l in zip(w, ls):
            x = x.split(':')[0]; c, _, b_ = x.partition('/'); m = re.match(r'([A-G][#b]*)(.*)$', c); g = pc(m[1]); r.append(HopAm(i * o + t, l, g, HA[m[2]], pc(b_) if b_ else g, x)); t += l
    return r
def ha_chuyen(H, k):
    T = list(NOT); r = []
    for h in H: m = re.match(r'([A-G][#b]*)([^/]*)(/(.*))?$', h.ten); r.append(HopAm(h.u, h.l, (h.g + k) % 12, h.iv, (h.b + k) % 12, T[(pc(m[1]) + k) % 12] + m[2] + ('/' + T[(pc(m[4]) + k) % 12] if m[4] else '')))
    return r

_KH = {'~': ('rung', 1.6), '/': ('vut', -1.6), '\\': ('roi', 1), '=': ('lien', 1), '-': ('ngat', 1), '*': ('ve', 1), '^': ('lay', 2), 'v': ('lay', -2), 'n': ('nhan', 1), 'b': ('uonlen', 1), 'q': ('uonnua', 1), 's': ('song', 1), 'L': ('luyen', -2), 'M': ('luyen', -3), 'T': ('luyen', -1), '>': ('cong', 1), '<': ('cong', -1), 't': ('tat', 1), 'd': ('dut', 1)}
def bac_not(t, goc, sc):
    m = re.match(r"([#b]?)([1-7])([',]*)$", t); assert m, t; return goc + sc[int(m[2]) - 1] + (m[1] == '#') - (m[1] == 'b') + 12 * (m[3].count("'") - m[3].count(','))
def gd(txt, goc, sc='tr', o=16, u0=0, v=.72):
    """Giai điệu theo bậc: "5:4 6:2 1':2~ .:4 _:4 | …"  (bậc[quãng tám]:số móc kép[dấu]).
    Dấu: ~ rung mạnh, / vuốt lên, \\ rơi cuối, = luyến, - ngắt, * vê, ^ láy trên, v láy dưới, n nhấn rồi nhả, L luyến từ dưới một cung (M một cung rưỡi, T nửa cung), s song thanh quãng tám, > to dần, < nhỏ dần, t chặn tiếng, ! mạnh, ? nhẹ. '.' lặng, '_' kéo dài nốt trước."""
    sc = AG[sc] if isinstance(sc, str) else sc; r = []; O = txt.strip().strip('|').split('|')
    for i, b in enumerate(O):
        t = 0; ld = 4
        for w in b.split():
            m = re.match(r"(\.|_|[#b]?[1-7][',]*)(?::(\d+))?(.*)$", w); assert m, (i, w); n, l, d = m[1], int(m[2] or ld), m[3]; ld = l
            if n == '_': r[-1][2] += l
            elif n != '.':
                x = v + (.07 if t == 0 else .03 if t % 8 == 0 else 0 if t % 4 == 0 else -.03 if t % 2 == 0 else -.06); a = {}
                for c in d:
                    if c == '!': x += .13
                    elif c == '?': x -= .16
                    elif c in _KH: a[_KH[c][0]] = _KH[c][1]
                    else: raise ValueError((i, w))
                r.append([u0 + i * o + t, bac_not(n, goc, sc), l, x, a])
            t += l
        assert t == o, f'ô {i + 1} dài {t}/{o}: {b}'
    P = np.array([x[1] for x in r]); c = P.mean()
    for x in r: x[3] = float(np.clip(x[3] + (x[1] - c) * .009, .15, 1)) # nốt cao hát to hơn một chút
    return r
def dich(m, u): return [[x[0] + u, *x[1:]] for x in m]
def cao(m, k): return [[x[0], x[1] + k, *x[2:]] for x in m]
def luc(m, k): return [[x[0], x[1], x[2], x[3] * k, x[4]] for x in m]
def cat(m, a, b, o=16): return [[x[0] - a * o, x[1], min(x[2], b * o - x[0]), *x[3:]] for x in m if a * o <= x[0] < b * o]
def bac2(m, k, goc, sc='tr'): # bè song song cách k bậc trong âm giai
    s = AG[sc] if isinstance(sc, str) else sc; T = [goc % 12 + 12 * o + i for o in range(-1, 11) for i in s]; return [[x[0], T[min(range(len(T)), key=lambda j: abs(T[j] - x[1])) + k], x[2], x[3] * .92, {**x[4], 'lay': None}] for x in m]
def hop_tai(H, u):
    h = H[0]
    for x in H:
        if x.u <= u + 1e-6: h = x
        else: break
    return h
def be_ha(m, H, k=1): # bè theo hợp âm: nốt hợp âm thứ k ngay dưới giai điệu
    r = []
    for x in m:
        h = hop_tai(H, x[0]); c = sorted((p for p in range(x[1] - 16, x[1] - 2) if p % 12 in h.pcs()), reverse=True); r.append([x[0], c[min(k - 1, len(c) - 1)], x[2], x[3] * .9, {**x[4], 'lay': None}])
    return r
def ve_not(m, toc=1.5, tu=.45): # vê (tremolo): thay nốt có dấu * bằng chuỗi gảy nhanh to dần
    r = []
    for x in m:
        if not (x[4] or {}).get('ve'): r.append(x); continue
        n = max(3, int(x[2] / toc)); r += [[x[0] + i * x[2] / n, x[1], x[2] / n * 1.4, x[3] * (tu + (1 - tu) * math.sin(math.pi * min(1, (i + 1) / n * .7))), {}] for i in range(n)]
    return r

def xep(H, n=4, lo=52, hi=72, bo_goc=False, rong=17):
    """Xếp bè các hợp âm sao cho nối nhau êm nhất (quy hoạch động)."""
    U = []
    for h in H:
        P = list(dict.fromkeys(h.pcs())); can_co = [(h.g + i) % 12 for i in h.iv if i % 12 in (3, 4, 10, 11) or (i in (2, 5) and len(P) <= 4)][:n]
        if bo_goc and len(P) > 3: P = [p for p in P if p != h.g] or P
        K = [p for p in range(lo, hi + 1) if p % 12 in P]; c = []
        for z in itertools.combinations(K, min(n, len(K))):
            if z[-1] - z[0] > rong or not all(any(p % 12 == q for p in z) for q in can_co): continue
            d = [z[i + 1] - z[i] for i in range(len(z) - 1)]
            c.append((z, sum(3 for x in d if x == 1) + sum(1.2 for x in d if x == 2) + (4 if d and d[0] < 3 and z[0] < 55 else 0) + (len(z) - len({p % 12 for p in z})) * 1.6 + abs((z[0] + z[-1]) / 2 - (lo + hi) / 2) * .25))
        if not c: c = [(tuple(K[:n]), 0)]
        U.append(sorted(c, key=lambda x: x[1])[:60])
    D = [[(x[1], -1) for x in U[0]]]
    for i in range(1, len(U)): D.append([min((D[i - 1][j][0] + x[1] + sum(abs(a - b) for a, b in zip(x[0], y[0])) * .8, j) for j, y in enumerate(U[i - 1])) for x in U[i]])
    j = min(range(len(U[-1])), key=lambda k: D[-1][k][0]); r = []
    for i in range(len(U) - 1, -1, -1): r.append(list(U[i][j][0])); j = D[i][j][1]
    return r[::-1]

def nha_bo_nho(): # bỏ mẫu nhạc cụ đã nạp, trả bộ nhớ cho máy
    import gc, ctypes; T = sys.modules.get('tap')
    if T: T._kho.clear()
    gc.collect(); ctypes.CDLL('libc.so.6').malloc_trim(0)
_L = {'X': 1., 'x': .8, 'o': .6, '-': .42, 'g': .28}
class Be:
    def __init__(s, ten, ve, them): s.ten = ten; s.ve = ve; s.n = []; s.c = dict(to=0., pan=0., eq=(), nen=None, sat=None, rong=None, cho=None, p=0., t=0., s=0., tre=None, duck=0., td=(), tg=0., rt=.005, rl=.035, xu=None, chinh=False, trong=False, nhuong=0., got=15.); s.c.update(them)
class Bai:
    def __init__(s, id, ten, bpm, o, giong, thang='tr', nhip=16, swing=None, hat=1, phach=4):
        """bpm: số nốt đen mỗi phút; o: số ô nhịp; nhip: số móc kép mỗi ô; swing: (đơn vị, tỉ lệ) ví dụ (4,.6) cho móc đơn, (2,.56) cho móc kép; phach: số phách mỗi ô để báo cho giao diện."""
        s.id, s.ten, s.bpm, s.o, s.nhip, s.sw, s.phach = id, ten, bpm, o, nhip, swing, phach; s.q = 60 / bpm / 4; s.L = o * nhip * s.q; s.g = pc(giong); s.thang = thang; s.R = np.random.default_rng(hat); s.be = {}; s.H = []; s.doan = []; s.duoi = 7.; s.giong_doi = [(0, s.g)]; s.vong = None  # (ô quay về, số ô chơi lại trước khi nối): hết bài quay về giữa bài chứ không về đầu
    def tg(s, u):
        if s.sw:
            d, r = s.sw; k = math.floor(u / d); x = u / d - k; x = x * 2 * r if x < .5 else r + (x - .5) * 2 * (1 - r); u = (k + x) * d
        return u * s.q
    def b(self, ten, ve, **c): self.be[ten] = Be(ten, ve, c); return self.be[ten]
    def them(s, b, m, o=0, k=0, v=1., hoi=.94, u=0):
        """Đưa nốt vào bè; o: ô bắt đầu; k: dịch nửa cung; hoi: tỉ lệ ngân."""
        B = s.be[b]; c = B.c
        for x in m:
            U = x[0] + o * s.nhip + u; t = s.tg(U) + c['tg'] / 1000 + s.R.normal(0, c['rt']); l = s.tg(U + x[2]) - s.tg(U); a = dict(x[4]) if len(x) > 4 and x[4] else {}
            if a.pop('ngat', 0): l *= .5
            B.n.append((max(0., t), x[1] + k if not isinstance(x[1], str) else x[1], max(.03, l * hoi), float(np.clip(x[3] * v + s.R.normal(0, c['rl']), .04, 1)), a, U))
    def hop(s, H, o): s.H += [HopAm(h.u + o * s.nhip, h.l, h.g, h.iv, h.b, h.ten) for h in H]; s.H.sort(key=lambda h: h.u)
    def dem(s, b, H, o, mau, n=4, lo=52, hi=72, v=.62, dai=None, lan=0., bo_goc=True, hoi=.95, k=0):
        """Đệm hợp âm theo mẫu nhịp ('X..x..x.' mỗi kí tự một móc kép, dài bao nhiêu ô cũng được, lặp lại). lan: rải ms giữa các nốt (quạt dây); chữ hoa đậm hơn."""
        V = xep(H, n, lo, hi, bo_goc); mau = mau.replace(' ', '').replace('|', ''); T = H[-1].u + H[-1].l; r = []; hit = [i for i in range(T) if mau[i % len(mau)] in _L]
        for j, i in enumerate(hit):
            h = max(range(len(H)), key=lambda q: H[q].u if H[q].u <= i else -1); ke = hit[j + 1] if j + 1 < len(hit) else T; l = dai or min(ke, T) - i; w = _L[mau[i % len(mau)]]; P = V[h]; P = P if (j % 2 == 0 or not lan) else P[::-1]
            for z, p in enumerate(P): r.append([i + (z * lan / 1000 / s.q if lan else 0), p, l, v * w * (1 - .04 * z), {}])
        s.them(b, r, o, k, hoi=hoi)
    def rai(s, b, H, o, mau, buoc=2, n=4, lo=52, hi=76, v=.58, l=None, bo_goc=False, k=0, hoi=.95):
        """Rải hợp âm: mẫu là dãy chỉ số nốt trong thế bấm ('0 2 1 3 .'), số vượt quá thì lên quãng tám."""
        V = xep(H, n, lo, hi, bo_goc); M = mau.replace('|', ' ').split(); T = H[-1].u + H[-1].l; r = []
        for j, i in enumerate(range(0, T, buoc)):
            x = M[j % len(M)]
            if x == '.': continue
            m = x.endswith('!'); x = int(x.rstrip('!')); h = max(range(len(H)), key=lambda q: H[q].u if H[q].u <= i else -1); P = V[h]; r.append([i, P[x % len(P)] + 12 * (x // len(P)), l or buoc, v + (.1 if m or i % s.nhip == 0 else 0), {}])
        s.them(b, r, o, k, hoi=hoi)
    def nen_(s, b, H, o, n=4, lo=52, hi=74, v=.6, bo_goc=False, k=0, noi=True):
        """Bè nền ngân dài; nốt chung giữa hai hợp âm được giữ lại (nối tiếng)."""
        V = xep(H, n, lo, hi, bo_goc); r = []; giu = {}
        for h, P in zip(H, V):
            for p in P:
                if noi and p in giu and abs(giu[p][0] + giu[p][2] - h.u) < .01: giu[p][2] += h.l
                else: x = [h.u, p, h.l, v, {}]; giu[p] = x; r.append(x)
        s.them(b, r, o, k, hoi=1.)
    def tram(s, b, H, o, mau, lo=28, v=.78, k=0, hoi=.9):
        """Bass theo mẫu từng ô, ví dụ 'R:6 .:2 5:4 8:2 a:2 | R:8 …'. R gốc, 3 5 7 8 bậc hợp âm, 6 bậc sáu, a nửa cung dưới gốc sau, A một cung trên gốc sau, '.' lặng, '_' kéo, thêm ! mạnh, - ngắt, / vuốt."""
        O = [x.split() for x in mau.split('|')]; T = (H[-1].u + H[-1].l) // s.nhip; r = []
        for i in range(T):
            t = 0
            for w in O[i % len(O)]:
                m = re.match(r'([R35678aA._])(?::(\d+))?(.*)$', w); c, l, d = m[1], int(m[2] or 4), m[3]; u = i * s.nhip + t; h = hop_tai(H, u); t += l
                if c == '.': continue
                if c == '_': r[-1][2] += l; continue
                g = lo + (h.b - lo) % 12; iv = {x % 12 for x in h.iv}
                if c in 'aA': z = hop_tai(H, min(u + l, H[-1].u + H[-1].l - 1)); g = lo + (z.b - lo) % 12; p = g - 1 if c == 'a' else g + 2
                else: p = g + {'R': 0, '8': 12, '5': 7 if 7 in iv or not ({6, 8} & iv) else (6 if 6 in iv else 8), '3': 3 if 3 in iv else 4 if 4 in iv else 5, '7': 11 if 11 in iv else 10, '6': 9}[c]
                if p > lo + 17: p -= 12
                r.append([u, p, l, v + (.08 if t - l == 0 else 0) + (.12 if '!' in d else 0), ({'ngat': 1} if '-' in d else {}) | ({'truot': 1.} if '/' in d else {}) | ({'tat': 1} if 't' in d else {})])
            assert t == s.nhip, (O[i % len(O)], t)
        s.them(b, r, o, k, hoi=hoi)
    def go(s, b, P, o0, o1, v=1., tru=()):
        """Trống: {tên: 'X...x...'}; mẫu dài một hoặc nhiều ô, lặp từ ô o0 tới trước o1; tru: các ô bỏ trống để chơi câu báo."""
        r = []
        for k, m in P.items():
            m = m.replace(' ', '').replace('|', '')
            for i in range((o1 - o0) * s.nhip):
                c = m[i % len(m)]
                if c in _L and (o0 + i // s.nhip) not in tru: r.append([i, k, 2, _L[c] * v, {}])
        s.them(b, r, o0)
    def bao(s, b, P, o, tu=0, v=1.):
        """Câu báo trống: xoá những gì đang có ở bè b từ móc kép 'tu' của ô o rồi đặt mẫu mới (mẫu dài đúng một ô)."""
        u0 = o * s.nhip; s.be[b].n = [x for x in s.be[b].n if not (u0 + tu - .3 <= x[5] < u0 + s.nhip - .3)]; r = []
        for k, m in P.items(): r += [[i, k, 2, _L[c] * v, {}] for i, c in enumerate(m.replace(' ', '')) if c in _L and i >= tu]
        s.them(b, r, o)

    # ───────── Dựng âm thanh ─────────
    @property
    def T(s): return s.vong[1] * s.nhip * s.q if s.vong else 0.
    def _noi_vong(s):
        """Chép vài ô đầu của đoạn quay về xuống cuối bài, để đuôi vang của phần kết đổ lên đúng đoạn ấy trước khi nối."""
        if not s.vong or getattr(s, '_da_noi', 0): return
        a, T = s.vong; u0, u1 = a * s.nhip, (a + T) * s.nhip; d = s.L - s.tg(u0); s._da_noi = 1
        for B in s.be.values(): B.n += [(x[0] + d, *x[1:5], x[5] + (s.o - a) * s.nhip) for x in B.n if u0 - .3 <= x[5] < u1 - .3]
    def ve_be(s, B, n):
        ds = sorted([x[:5] for x in B.n], key=lambda x: x[0]); k = hashlib.md5(repr((s.id, B.ten, n, ds, B.c.get('ma'), repr(B.ve))).encode()).hexdigest()[:12]; f = f'{KHO}/{s.id}-{B.ten}-{k}.npy'
        if os.path.exists(f): return np.load(f, mmap_mode='r')
        y = B.ve(ds, n).astype(np.float32); nha_bo_nho()
        for c in (x for x in os.listdir(KHO) if x.startswith(f'{s.id}-{B.ten}-')): os.remove(f'{KHO}/{c}')
        np.save(f, y); del y; nha_bo_nho(); return np.load(f, mmap_mode='r')
    def tron(s, noi=False):
        """Trộn: xử lí riêng từng bè, cân độ to theo LUFS từng bè, vang theo ba phòng, nhường theo trống, bus trống nén chung."""
        s._noi_vong(); n = int((s.L + s.T + s.duoi) * SR); o_ = lambda k: np.lib.format.open_memmap(f'{KHO}/_tam-{k}.npy', 'w+', np.float32, (n, 2)); mix, bt, ml = o_('mix'), o_('bt'), o_('ml'); gui = {k: o_('g' + k) for k in 'pts'}; s.bang = {}; dk = None # để trên đĩa cho nhẹ bộ nhớ
        duck = [x[0] for B in s.be.values() for x in B.n if B.c['trong'] and x[1] in ('k', 'k2')]
        if duck and any(B.c['duck'] for B in s.be.values()):
            dk = np.zeros(n, np.float32); m = int(.5 * SR); tt = np.arange(m) / SR; c = np.minimum(1, tt / .006) * np.exp(-np.clip(tt - .03, 0, 9) / .1)
            for t in duck: i = int(t * SR); z = min(m, n - i); dk[i:i + z] = np.maximum(dk[i:i + z], c[:z])
        gm = None
        if any(B.c['nhuong'] for B in s.be.values()): # đường to nhỏ của giai điệu, để bè đệm lùi lại khi giai điệu đang hát
            e = np.zeros(n // 512 + 2)
            for B in s.be.values():
                if B.c['chinh']:
                    for t, p, l, v, a, U in B.n: i, j = int(t * SR / 512), int((t + min(l, 1.6)) * SR / 512) + 1; e[i:j] = np.maximum(e[i:j], v)
            e = signal.filtfilt([1 - math.exp(-512 / SR / .16)], [1, -math.exp(-512 / SR / .16)], e); gm = np.clip(e / .7, 0, 1)
        for B in s.be.values():
            if not B.n and not B.c.get('luon'): continue
            c = B.c; y = s.ve_be(B, n)
            if c['xu']: y = c['xu'](y).astype(np.float32)
            y = eq(y, *c['eq'])
            if c['nen']: y = nen(y, *c['nen'])
            if c['sat']: y = bao_hoa(y, *(c['sat'] if isinstance(c['sat'], tuple) else (c['sat'],)))
            if c['cho']: y = chorus(y, *(c['cho'] if isinstance(c['cho'], tuple) else (c['cho'],)))
            if c['rong'] is not None: y = be_rong(y, c['rong'])
            L = lufs(y); y = pan(y, c['pan']) * db(-20 + c['to'] - L)
            if c['got']:
                h = db(-20 + c['to'] + c['got']); y = np.array(y, np.float32)
                for i in range(0, n, KHOI): u = y[i:i + KHOI]; e = np.abs(u); u[:] = np.where(e > h * .5, np.sign(u) * h * (.5 + .5 * np.tanh((e / h - .5) / .5)), u) # gọt đầu tiếng gảy, gõ quá nhọn
            if c['td']: # tự động âm lượng theo ô nhịp
                x = np.array([o * s.nhip * s.q for o, _ in c['td']]); w = np.array([g for _, g in c['td']], float); y = y * db(np.interp(np.arange(0, n, 512) / SR, x, w)).repeat(512)[:n, None].astype(np.float32)
            if c['duck'] and dk is not None: y = y * (1 - c['duck'] * dk)[:, None]
            if c['nhuong']: y = y * db(-c['nhuong'] * np.interp(np.arange(n) / 512, np.arange(len(gm)), gm))[:, None].astype(np.float32)
            if c['tre']: g = c['tre']; y = y + tre_nhip(y, g[0] * s.q, *(g[2:] if len(g) > 2 else ())) * g[1]
            for k in 'pts':
                if c[k]: gui[k] += y * c[k]
            s.bang[B.ten] = (round(L, 1), round(c['to'], 1), round(float(np.abs(y).max()), 2))
            if c['chinh']: ml += y
            if c['trong']: bt += y
            else: mix += y
            y_ = float(np.abs(y).max()); del y; nha_bo_nho()
            if noi: print(f'  {B.ten:9} {len(B.n):5} nốt  gốc {L:6.1f}  đặt {-20 + c["to"]:6.1f} LUFS  đỉnh {y_:.2f}', flush=True)
        if np.abs(bt).max() > 0: mix += nen(bt, *getattr(s, 'nen_trong', (-14., 2.2, .012, .11)))
        s.noi_bat = []  # độ nổi của giai điệu từng đoạn: LUFS giai điệu trừ LUFS phần còn lại, chỉ tính lúc giai điệu kêu
        if np.abs(ml).max() > 0:
            kl, kk = khoi_do(ml), khoi_do(mix - ml); h = .1; ed = [o for _, o in s.doan] + [s.o]
            for (ten, o), o2 in zip(s.doan, ed[1:]):
                i, j = int(o * s.nhip * s.q / h), int(o2 * s.nhip * s.q / h); a, b = kl[i:j], kk[i:j]; m = a > a.max(initial=0) * .02 + 1e-9
                s.noi_bat.append((ten, round(10 * math.log10(a[m].mean() / (b[m].mean() + 1e-12) + 1e-9), 1) if m.sum() > 3 else None, round(100 * float(m.mean())) if len(m) else 0))
            if noi: print('  giai điệu so với nền (dB, % thời gian có giai điệu):', ' · '.join(f'{t} {x} ({p}%)' for t, x, p in s.noi_bat))
        P = {'p': (.55, .006, .5, 1., .6, .6, 5), 't': (1.5, .016, .7, 1., .3, .8, 6), 's': (2.8, .028, .5, 1.15, .3, 1.3, 7)}; P.update(getattr(s, 'phong', {}))
        for k in 'pts':
            if np.abs(gui[k]).max() > 0: mix += vang(gui[k], ir(*P[k]))
        return mix
    def hoan_thien(s, mix, muc=-16., can=(0, 0), ep=1.):
        """Nén dính, cân phổ theo đường mẫu, bão hoà nhẹ, chặn đỉnh, đưa về −16 LUFS, rồi nối vòng. → tệp (đệm 0,2 s + bài + 0,35 s lặp lại), s.song là phần nghe được."""
        N = int(round(s.L * SR)); nn = getattr(s, 'nen_san', None); X = int(5 * SR)
        if s.vong: M = N + int(round(s.T * SR)); v = mix[:M + SR].copy(); v += nn(len(v)) if nn else 0; y = np.concatenate([np.zeros((SR, 2), np.float32), v]); del mix; nha_bo_nho(); T, E = SR, SR + M
        else: # nối cuối về đầu: cộng đuôi vang vào đầu
            v = mix[:N].copy(); d = mix[N:]
            while len(d): m = min(len(d), N); v[:m] += d[:m]; d = d[m:]
            v += nn(N) if nn else 0; T = min(N, X); y = np.concatenate([v[-T:], v, v[:SR]]); E = T + N
        y = eq(y, ('hp', 27)); y = y * db(-18 - lufs(v))
        if getattr(s, 'tong', None): x = [T / SR + o * s.nhip * s.q for o, _ in s.tong]; y = y * db(np.interp(np.arange(0, len(y), 512) / SR, x, [g for _, g in s.tong])).repeat(512)[:len(y), None].astype(np.float32) # đường to nhỏ của cả bài
        y = nen(y, -12., 1.7, .03, .22, 8., 0.); D = np.clip((duong_mau(can) - pho_bang(y[T:E])) * .5 * ep, -3.2, 3.2); s.sua_pho = [round(float(x), 1) for x in D[::3]]
        h = signal.firwin2(1025, np.concatenate([[0], BANG, [SR / 2]]), db(np.clip(np.concatenate([[D[0]], D, [D[-1]]]), -6, 6)), fs=SR); y = np.stack([signal.oaconvolve(y[:, c], h)[512:512 + len(y)] for c in (0, 1)], 1).astype(np.float32); y = bao_hoa(y, .55); g = muc - lufs(y[T:E]); v = None; nha_bo_nho()
        for _ in range(4): z = None; z = gioi_han(y * db(g), db(-1.35)); g += muc - lufs(z[T:E])
        y = None
        P = int(.35 * SR)
        if s.vong:
            a = T + int(round(s.tg((s.vong[0] + s.vong[1]) * s.nhip) * SR)); x, c = int(1.2 * SR), int(.07 * SR); u = np.linspace(0, 1, x - c, dtype=np.float32)[:, None]; u = .5 - .5 * np.cos(math.pi * u); s.lech_noi = float(20 * np.log10(np.sqrt(((z[E - x:E - c] - z[a - x:a - c]) ** 2).mean()) / np.sqrt((z[a - x:a - c] ** 2).mean()) + 1e-9)); z = z.copy(); z[E - x:E - c] = z[E - x:E - c] * (1 - u) + z[a - x:a - c] * u; z[E - c:E] = z[a - c:a]; s.song = z[T:E]; s.diem = (a - T) / SR, (E - T) / SR; return np.concatenate([np.zeros((int(.2 * SR), 2), np.float32), z[T:E], z[a:a + P]])
        n = int(.05 * SR); w = np.linspace(0, 1, n, dtype=np.float32)[:, None]; z[E - n:E] = z[E - n:E] * (1 - w) + z[T - n:T] * w; v = z[T:E]; s.song = v; s.diem = 0., N / SR; return np.concatenate([v[-int(.2 * SR):], v, v[:P]])
    def _ma_hoa(s, w, f, kb): # AAC có khi dội đỉnh: hạ dần vài kb/s tới khi đỉnh thật sau giải mã không quá −1,2 dBTP
        do = {}
        for k in range(kb, kb - 8, -1):
            ma_hoa_tep(w, f, s.ten, k); do[k] = 20 * math.log10(dinh_that(doc_song(f)) + 1e-9)
            if do[k] <= -1.2: return k
        k = min(do, key=do.get); ma_hoa_tep(w, f, s.ten, k); return k
    def xuat(s, noi=True, muc=-16., can=(0, 0), ep=1., kb=None, ra=None, nguon='studio', lang_cua=None):
        """lang_cua: bài đầy đủ mà đây là bản lắng (cùng nhịp, cùng hoà âm): dùng chung điểm nối, ghi vào mục 'lang' của bài ấy."""
        y = s.hoan_thien(s.tron(noi), muc, can, ep); w = f'{KHO}/{s.id}.wav'; ghi_wav(w, y); f = f'{ra or RA}/{s.id}.m4a'; kb = kb or min(128, int(2.72e6 * 8 / 1000 / (len(y) / SR))); kb = s._ma_hoa(w, f, kb); tr = 1 if s.thang in ('th', 'do', 'ph', 'ht') else 0; t_ = lambda o: round(o * s.nhip * s.q + .2, 2) if o else 0; a, b = s.diem
        if lang_cua is not None:
            s.diem = lang_cua.diem; J = f'{RA}/nhac.json'; D = json.load(open(J, encoding='utf-8')); D['bai'][lang_cua.id]['lang'] = dict(f=os.path.basename(f), v=hashlib.md5(open(f, 'rb').read()).hexdigest()[:8]); json.dump(D, open(J, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
        elif s.vong: # nhảy ngay trước phách mạnh, chỗ hai bên trùng nhau nhất sau khi mã hoá
            z = doc_song(f); A, E = int((a + .2) * SR), int((b + .2) * SR); k = np.arange(int(-.058 * SR), int(-.012 * SR)); q = np.abs(z[E + k] - z[A + k]).max(1) + np.abs(z[E + k + 1] - z[A + k + 1]).max(1) + .15 * np.abs(z[A + k]).max(1); i = int(k[np.argmin(q)]); a += i / SR; b += i / SR; s.diem = a, b
        gd, d = [[t_(o), g, tr] for o, g in s.giong_doi], [[t_(o), t] for t, o in s.doan]
        if s.vong: gd.append([round(s.L + .2, 2), [g for o, g in s.giong_doi if o <= s.vong[0]][-1], tr]); d.append([round(s.L + .2, 2), [t for t, o in s.doan if o <= s.vong[0]][-1]])
        if lang_cua is None: ghi_danh_muc(s.id, dict(ten=s.ten, f=os.path.basename(f), v=hashlib.md5(open(f, 'rb').read()).hexdigest()[:8], dau=.2, a=round(.2 + a, 5), b=round(.2 + b, 5), bpm=round(s.bpm * 4 * s.phach / s.nhip, 3), n=s.phach, p0=.2, g=s.g, m=tr, gd=gd, d=d, ng=nguon))
        pickle.dump(dict(id=s.id, ten=s.ten, bpm=s.bpm, nhip=s.nhip, q=s.q, L=s.L, T=s.T, vong=s.vong, o=s.o, g=s.g, thang=s.thang, doan=s.doan, H=[(h.u, h.l, h.g, h.iv, h.ten) for h in s.H], be={k: (B.n, B.c['chinh'], B.c['trong']) for k, B in s.be.items()}, giong=s.giong_doi, sw=s.sw, diem=s.diem, bang=s.bang, noi_bat=s.noi_bat), open(f'{KHO}/{s.id}.pkl', 'wb'))
        v = s.song; print(f'{s.id}: {len(v) / SR // 60:.0f}:{len(v) / SR % 60:04.1f} (vòng {a:.1f}–{b:.1f} s)  {lufs(v):.1f} LUFS  đỉnh thật {20 * math.log10(dinh_that(v)):.1f} dBTP  {os.path.getsize(f) / 1e6:.2f} MB ({kb} kb/s)  sửa phổ {s.sua_pho}  chỗ nối lệch {getattr(s, "lech_noi", 0):.0f} dB', flush=True); return y

def doc_song(p): return np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', p, '-f', 'f32le', '-ac', '2', '-ar', str(SR), '-'], capture_output=True, check=True).stdout, np.float32).reshape(-1, 2).copy()
def ghi_wav(p, y):
    from scipy.io import wavfile
    R = np.random.default_rng(1); wavfile.write(p, SR, np.clip(y * 32767 + R.random(y.shape) - R.random(y.shape), -32768, 32767).astype(np.int16))
def ma_hoa_mp3(w, f, ten, kb): # LAME tự nhân 0,949 nên bù lại trước khi mã hoá
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', w, '-af', 'volume=1.0538', '-map_metadata', '-1', '-c:a', 'libmp3lame', '-b:a', f'{kb}k', '-abr', '1', '-compression_level', '0', '-joint_stereo', '1', '-metadata', f'title={ten}', '-metadata', 'artist=Nhạc của Lesson 360° Studio', f], check=True)
def ma_hoa_tep(w, f, ten, kb):
    if f.endswith('.mp3'): return ma_hoa_mp3(w, f, ten, kb)
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', w, '-map_metadata', '-1', '-c:a', 'aac', '-aac_coder', 'twoloop', '-b:a', f'{kb}k', '-cutoff', '17500', '-movflags', '+faststart', '-metadata', f'title={ten}', '-metadata', 'artist=Nhạc của Lesson 360° Studio', f], check=True)
def ghi_danh_muc(id, muc, nhom='bai'):
    J = f'{RA}/nhac.json'; D = json.load(open(J, encoding='utf-8')) if os.path.exists(J) else {'v': 1, 'bai': {}, 'muon': {}, 'khuc': {}, 'hieu': {}}; D.setdefault(nhom, {})[id] = muc; nhom == 'bai' and D.get('muon', {}).pop(id, None); json.dump(D, open(J, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))

BANG = np.array([31.5, 40, 50, 63, 80, 100, 125, 160, 200, 250, 315, 400, 500, 630, 800, 1000, 1250, 1600, 2000, 2500, 3150, 4000, 5000, 6300, 8000, 10000, 12500, 16000])
_MAU_PHO = np.array([-7, -1, 3.5, 6, 6.8, 6.8, 6.4, 6, 5.5, 5, 4.2, 3.2, 2.2, 1.2, .5, 0, -.9, -2.2, -3.9, -5.6, -6.9, -7.6, -8.4, -9.8, -11.8, -14.2, -17.5, -23]) # 2–4 kHz thoáng để không đè giọng thầy cô
def duong_mau(can=(0, 0)): # đường phổ mẫu (dB theo dải 1/3 quãng tám); can: (thêm trầm, thêm sáng) dB
    t = np.log2(BANG / 1000); return _MAU_PHO + can[0] * np.clip(-t / 3.5, 0, 1.2) + can[1] * np.clip(t / 3.3, 0, 1.2)
def pho_bang(y): # mức trung bình theo dải 1/3 quãng tám, đưa về cùng mức với đường mẫu ở 200–3000 Hz
    f, P = signal.welch(y.mean(1) if y.ndim > 1 else y, SR, nperseg=16384); r = np.array([10 * np.log10(P[(f >= b / 2 ** (1 / 6)) & (f < b * 2 ** (1 / 6))].sum() + 1e-15) for b in BANG]); M = (BANG >= 200) & (BANG <= 3150); return r - r[M].mean() + _MAU_PHO[M].mean()
def gioi_han(y, tran=.84, truoc=.004, nha=.08):
    """Chặn đỉnh nhìn trước, theo đỉnh thật (nội suy gấp 4)."""
    from scipy.ndimage import minimum_filter1d
    p = np.abs(y).max(1)
    for i in range(0, len(y), SR * 20):
        a = max(0, i - 64); z = np.abs(signal.resample_poly(y[a:i + SR * 20 + 64], 4, 1, axis=0)).max(1); m = len(z) // 4; p[a:a + m] = np.maximum(p[a:a + m], z[:m * 4].reshape(m, 4).max(1))
    g = np.minimum(1, tran / np.maximum(p, 1e-6)); w = int(truoc * SR); g = _nha(minimum_filter1d(g, 2 * w + 1).astype(np.float64), math.exp(-1 / (nha * SR))).astype(np.float32); k = np.hanning(w * 2 + 1).astype(np.float32); g = signal.oaconvolve(g, k / k.sum(), mode='same').astype(np.float32); g[:w] = g[w]; g[-w:] = g[-w - 1]; o = np.empty(y.shape, np.float32)
    for i in range(0, len(y), KHOI): o[i:i + KHOI] = np.clip(y[i:i + KHOI] * g[i:i + KHOI, None], -tran * 1.02, tran * 1.02)
    return o
@nj
def _nha(g, r):
    o = np.empty_like(g); c = 1.
    for i in range(len(g)): c = min(g[i], 1 - (1 - c) * r); o[i] = c
    return o

# ───────── Nhạc cụ gọi tên ─────────
class _dat:
    """Bọc hàm dựng tiếng kèm mã để bộ nhớ đệm nhận ra khi nào phải dựng lại."""
    def __init__(s, f, ma): s.f = f; s.ma = ma
    def __call__(s, *a): return s.f(*a)
    def __repr__(s): return repr(s.ma)
def nhuyen(c, b=.03):
    x = np.arange(0, c[-1][0] + b, b); return list(zip(x.tolist(), np.interp(x, [q for q, _ in c], [w for _, w in c]).tolist()))
def sf(prog, bank=0, bo='ms', trong=False, phong=None, uon=True, kenh=None, luc=1.):
    """Nhạc cụ từ bộ mẫu. phong=(vào, đỉnh, ra): nhạc cụ 'Expr' to nhỏ liên tục trong từng nốt."""
    def ve(nots, n):
        r = []
        for t, p, l, v, a in nots:
            a = a or {}; e = {}; v = v ** luc
            if a.get('vut') and uon: e['uon'] = [(i * .008, a['vut'] * (1 - i / 9) ** 1.6) for i in range(10)]
            if a.get('lay'): d = min(.07, l * .3); r.append((t, p + a['lay'], d, v * .85, {'cc2': [(0, v * .85)]} if phong else {})); t += d; l -= d
            if a.get('roi'): e.setdefault('uon', [(0, 0)]); e['uon'] += [(max(.05, l - .12) + i * .012, -3.5 * (i / 10) ** 1.4) for i in range(11)]
            rg = a.get('rung', 0)
            if rg and l > .3 and uon: e.setdefault('uon', [(0, 0)]); b = e['uon'][-1][0]; e['uon'] += [(x, .14 * rg * min(1, (x - .2) / .25) * math.sin(TAU * 5.3 * x)) for x in np.arange(max(.2, b + .01), l, .012)]
            if phong: e['cc2'] = nhuyen([(0, v * phong[0]), (l * .45, v * phong[1]), (l * .97, v * phong[2])]) if l > .25 else [(0, v)]
            r.append((t, p, l, v, e))
        return fl().ve(r, n, bo, bank, prog, trong, kenh=kenh)
    return _dat(ve, ('sf', prog, bank, bo, trong, phong, uon, luc))
def nc(ham, **k): return _dat(lambda ds, n: ham(ds, n, **k), (ham.__name__, sorted((a, repr(b)[:80]) for a, b in k.items())))
def mau_(bo, ten, **k): return _dat(lambda ds, n: bo().ve(ds, n, **k), (ten, sorted(k.items(), key=str)))
def trong_(K, ten, pan=None, **k): return _dat(lambda ds, n: BoTrong(K() if callable(K) else K, pan).ve(ds, n, **k), (ten, repr(pan), sorted(k.items())))
