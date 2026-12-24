"""Khối cho trò Leo đỉnh: bệ đá theo từng tầng cao, trống đồng bật, đèn trời, xu, ngọc, mây giông, cờ mốc."""
import sys; sys.path.insert(0, '/home/claude/bl/choi'); from xk import *
R = random.Random(5)
CO1, CO2 = '#8CCB3F', '#6FAF2E'
def coc(x, y, z, k=1., c='#B7DE4C'):
    v = []; f = []
    for i in range(4):
        a = i*1.7+x*7; j = len(v); ca, sa = math.cos(a), math.sin(a); w = .022*k; h = (.15+.05*(i % 2))*k
        v += [(ca*.02+w*math.cos(t), sa*.02+w*math.sin(t), 0) for t in(a, a+2.1, a+4.2)]+[(ca*.055*k, sa*.055*k, h*.6), (ca*.11*k, sa*.11*k, h)]
        f += [(j, j+1, j+3), (j+1, j+2, j+3), (j+2, j, j+3)]
        v[-2] = (ca*.05*k, sa*.05*k, h)
    v = [q for i, q in enumerate(v)]; mesh('coc', v, f, m(c), True, loc=(x, y, z))
def ruong(w, ten, sd):
    moi(); t, b = dao(w, 1.25, .62, m(CO1), m('#8A5A34'), sd)
    # bờ ruộng cong, mặt nước, hàng lúa
    dao(w*.8, .92, .02, m('#6E4326'), m('#6E4326'), sd, le=.6)[0].location.z = .055
    dao(w*.72, .78, .02, m('#7FD0DD', rough=.1), m('#7FD0DD'), sd, le=.6)[0].location.z = .062
    for i in range(int(w*15)):
        x = (R.random()-.5)*w*.62; y = (R.random()-.5)*.6; coc(x, y, .06, 1.15, R.choice(['#C9E04A', '#A8D43C', '#E8D24A']))
    for i in range(int(w*5)): a = R.random()*6.28; coc(math.cos(a)*w*.46, math.sin(a)*.56, -.01, 1., CO2)
    for i in range(5): cau2(.07+R.random()*.07, m('#A8764A'), ((R.random()-.5)*w*.7, -.48-R.random()*.1, -.32-R.random()*.28), (1.2, .8, .8), 2)
    xuat(ten, san=None)
for w, k, s in((2.7, 'a', 1), (2.0, 'b', 4), (1.45, 'c', 7)): ruong(w, f'leo-ruong-{k}', s)
def da(w, ten, sd):
    moi(); t, b = dao(w, 1.2, .7, m('#5FA046'), m('#7C8796'), sd, n=30, le=.7)
    for i in range(int(w*4)):
        a = R.random()*6.28; o = cau2(.13+R.random()*.12, m(R.choice(['#8E99A8', '#6E7988', '#9AA5B2'])), (math.cos(a)*w*.43, math.sin(a)*.5, -.2-R.random()*.35), (1.2, 1, .9), 2); go(o, .07, 5, i)
    for i in range(int(w*5)): a = R.random()*6.28; coc(math.cos(a)*w*.42*R.random(), math.sin(a)*.5*R.random(), 0, 1.1, R.choice(['#7DBE4C', '#4F8F3A']))
    # thông nhỏ, nấm
    x = w*.33; tru(.035, .22, m('#6B4428'), (x, .22, 0), n=10)
    for i in range(3): xoay([(0, .62-.13*i), (.03, .6-.13*i), (.2+.035*i, .3-.09*i), (.17+.03*i, .29-.09*i), (0, .33-.09*i)], m(['#3E8E5A', '#357F50', '#2C6F46'][i]), 14, (x, .22, .12))
    if w > 1.8: tru(.03, .1, m('#F4E6CF'), (-w*.3, -.3, 0), n=10); cau(.09, m('#E5484D'), (-w*.3, -.3, .1), (1, 1, .7), n=20)
    xuat(ten)
for w, k, s in((2.5, 'a', 2), (1.9, 'b', 5), (1.4, 'c', 8)): da(w, f'leo-da-{k}', s)
def may(w, ten, c1='#FFFFFF', c2='#DCE9FA', sd=0):
    moi(); rd = random.Random(sd); n = int(w*4.2)
    for i in range(n):
        x = (i/(n-1)-.5)*(w-.5); h = 1-(2*x/w)**2; r = .2+.17*h+rd.random()*.05; cau2(r, m(c1), (x, (rd.random()-.5)*.36, -.23+.03*h-r*.15), (1.15, 1.1, .86), 3)
    for i in range(n-1): x = (i/(n-2)-.5)*(w-.8); cau2(.24, m(c2), (x, .1, -.4), (1.2, 1.1, .8), 3)
    def dom(P, N, C): k = np.clip((P[:, 2]+.62)/.55, 0, 1)[:, None]; return C*(k*(1)+(1-k)*np.array([.62, .74, .95]))
    xuat(ten, ao=.35, xa=.5, dom=dom)
may(2.3, 'leo-may-a', sd=1); may(1.7, 'leo-may-b', sd=2)
may(1.75, 'leo-giong', '#5B6480', '#3C435C', 3)      # mây giông: chạm vào là ngã
may(1.7, 'leo-mong', '#FFE3EF', '#F3B6D2', 5)         # mây mỏng: đạp một lần là tan
def bang(w, ten, sd):
    moi(); t, b = dao(w, 1.15, .75, m('#FFFFFF'), m('#7FC4EE'), sd, n=16, le=.8)
    for i in range(int(w*3.5)): x = (i/(w*3.5-1)-.5)*w*.8; h = .22+R.random()*.35; xoay([(0, 0), (.055, 0), (.03, -h*.5), (0, -h)], m('#BCE6FF'), 8, (x, -.42, -.22))
    for i in range(3): cau2(.12+R.random()*.08, m('#FFFFFF'), ((R.random()-.5)*w*.6, .25, .02), (1.5, 1, .55), 2)
    xuat(ten, ao=.5)
for w, k, s in((2.3, 'a', 3), (1.7, 'b', 6)): bang(w, f'leo-bang-{k}', s)
def sao(w, ten, sd):
    moi(); dao(w, 1.1, .6, m('#8E7BFF'), m('#3A2C8C'), sd, n=12, le=.75)
    for i in range(int(w*4)): a = R.random()*6.28; h = .18+R.random()*.3; xoay([(0, 0), (.06, 0), (.075, h*.65), (0, h)], m(R.choice(['#7DF3FF', '#FF9BE8', '#FFE27A'])), 6, (math.cos(a)*w*.42, math.sin(a)*.42, -.02), (R.uniform(-.35, .35), R.uniform(-.35, .35), 0))
    xuat(ten, ao=.45)
for w, k, s in((2.1, 'a', 9), (1.55, 'b', 12)): sao(w, f'leo-sao-{k}', s)
# Trống đồng bật
moi(); d1, d2, d3 = m('#D79A3E'), m('#A9702A'), m('#F6CF72')
xoay([(0, 0), (.52, 0), (.55, .03), (.42, .2), (.38, .3), (.44, .42), (.6, .5), (.63, .56), (.6, .6), (0, .6)], d1, 56); vong(.6, .035, d3, (0, 0, .58), n=56, k=10)
for r in(.16, .3, .42, .51): vong(r, .012, d2, (0, 0, .605), n=48, k=6)
phang([(math.cos(i*math.pi/14)*(.15 if i % 2 == 0 else .07), math.sin(i*math.pi/14)*(.15 if i % 2 == 0 else .07)) for i in range(28)], .01, d3, (0, 0, .61), (0, 0, 0), bevel=.004)
for i in range(4): a = i*math.pi/2+.4; vong(.09, .022, d2, (math.cos(a)*.46, math.sin(a)*.46, .4), (math.pi/2, 0, a+math.pi/2), n=20, k=8)
xuat('leo-trong', ao=.55)
# Đèn trời
moi(); xoay([(.27, 0), (.31, .05), (.42, .45), (.4, .72), (.26, .9), (0, .95)], m('#FF9E3D'), 28); xoay([(.24, .02), (.36, .45), (.33, .7), (.2, .86), (0, .9)], m('#FFE08A'), 28); vong(.28, .025, m('#8A4B22'), (0, 0, 0), n=28, k=8)
for i in range(4): a = i*math.pi/2; ong([(math.cos(a)*.26, math.sin(a)*.26, 0), (math.cos(a)*.1, math.sin(a)*.1, -.3), (0, 0, -.42)], .01, m('#8A4B22'), res=1)
def dom(P, N, C): k = np.exp(-((P[:, 2]-.12)/.34)**2)[:, None]; return C*(1+k*np.array([.35, .75, 1.3]))
xuat('leo-den', ao=.3, dom=dom)
# Xu có ngôi sao
moi(); g1, g2 = m('#FFC52E'), m('#FFE48A')
xoay([(0, -.05), (.27, -.05), (.3, -.035), (.31, 0), (.3, .035), (.27, .05), (.235, .05), (.225, .03), (0, .03)], g1, 40, rot=(math.pi/2, 0, 0)); xoay([(.235, -.051), (.27, -.055), (.275, -.05)], g2, 40, rot=(math.pi/2, 0, 0))
st = [(math.cos(math.pi/2+i*math.pi/5)*(.16 if i % 2 == 0 else .07), math.sin(math.pi/2+i*math.pi/5)*(.16 if i % 2 == 0 else .07)) for i in range(10)]
for y in(-.045, .045): phang(st, .012, g2, (0, y, 0), bevel=.01)
xuat('xu', ao=.4, xa=.3)
# Ngọc
moi()
def ngoc(c, c2, ten):
    moi(); n = 8; a = np.linspace(0, 2*math.pi, n, endpoint=False)
    tr = [(math.cos(x)*.17, math.sin(x)*.17, .2) for x in a]; ei = [(math.cos(x+.39)*.27, math.sin(x+.39)*.27, .07) for x in a]; v = tr+ei+[(0, 0, -.27), (0, 0, .2)]; f = []; 
    for i in range(n): j = (i+1) % n; f += [(17, i, j), (i, n+i, j), (j, n+i, n+j), (n+i, 16, n+j)]
    o = mesh('n', v, f, m(c)); o.data.materials.append(m(c2))
    for i, p in enumerate(o.data.polygons): p.material_index = (i*7 % 3 == 0)
    xuat(ten, ao=0)
ngoc('#2FD0F2', '#A9F3FF', 'ngoc-lam'); ngoc('#F24B8E', '#FFB3D3', 'ngoc-hong'); ngoc('#47D66B', '#BDFBC9', 'ngoc-luc'); ngoc('#A25BFF', '#DCC2FF', 'ngoc-tim'); ngoc('#FFB02E', '#FFE7A6', 'ngoc-vang')
# Cờ mốc độ cao
moi(); tru(.035, 1.5, m('#F3E3C3'), n=12); cau(.07, m('#FFC52E'), (0, 0, 1.52), n=20); hop(.9, .1, .36, m('#7A4A26'), (0, -.06, .5), b=.04); hop(.82, .06, .28, m('#F6E3B8'), (0, -.1, .5), b=.03)
v = []; f = []
for i in range(13):
    x = i/12*.85; y = math.sin(i*.75)*.05*(i/12); 
    for z in(1.46, .98): v.append((x, y, z))
f = [(2*i, 2*i+1, 2*i+3, 2*i+2) for i in range(12)]; c = mesh('c', v, f, m('#E0242B'), True); s = c.modifiers.new('s', 'SOLIDIFY'); s.thickness = .02
phang([(p[0]*.95, p[1]*.95) for p in st], .012, m('#FFD21F'), (.42, -.05, 1.22), bevel=.002)
xuat('leo-co', ao=.4)
