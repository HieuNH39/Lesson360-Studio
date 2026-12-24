"""Bộ công cụ dựng cảnh Blender cho 360° Arena: vật liệu, địa hình, cây, nhà, đèn, bầu trời, kết xuất và hậu kì."""
import bpy, math, random, time, sys, os
import numpy as np
from mathutils import Vector, Matrix, Euler
R = random.Random(3)
D = bpy.data
def moi():
    _m.clear()
    bpy.ops.wm.read_factory_settings(use_empty=True)
    s = bpy.context.scene
    s.render.engine = 'CYCLES'; c = s.cycles
    c.device = 'CPU'; c.use_denoising = True; c.use_adaptive_sampling = True; c.adaptive_threshold = 0.02
    c.max_bounces = 7; c.diffuse_bounces = 3; c.glossy_bounces = 4; c.transmission_bounces = 6; c.volume_bounces = 1; c.transparent_max_bounces = 12
    c.sample_clamp_indirect = 6; c.caustics_reflective = False; c.caustics_refractive = False
    s.view_settings.view_transform = 'AgX'
    try: s.view_settings.look = 'AgX - Medium High Contrast'
    except Exception: pass
    s.render.film_transparent = False
    s.render.threads_mode = 'AUTO'
    R.seed(3)
    return s
def rgb(h, a=1.0):
    h = h.lstrip('#'); f = lambda x: (x/12.92 if x <= .04045 else ((x+.055)/1.055)**2.4)
    return tuple(f(int(h[i:i+2], 16)/255) for i in (0, 2, 4)) + (a,)
# ---------- vật liệu ----------
_m = {}
def mat(name, base='#808080', rough=.5, metal=0., emit=None, es=0., trans=0., ior=1.45, coat=0., sheen=0., sss=0., alpha=1., bump=None, var=None, noise_rough=0., aniso=0.):
    """bump: (kiểu, tỉ lệ, độ mạnh) kiểu = noise/voronoi/wave/brick/musgrave; var: (màu 2, tỉ lệ) pha màu theo nhiễu"""
    key = repr((name, base, rough, metal, emit, es, trans, ior, coat, sheen, sss, alpha, bump, var, noise_rough))
    if key in _m and _m[key].name in D.materials: return _m[key]
    m = D.materials.new(name); m.use_nodes = True; nt = m.node_tree; b = next(n for n in nt.nodes if n.type == 'BSDF_PRINCIPLED'); L = nt.links.new; N = nt.nodes.new
    b.inputs['Base Color'].default_value = rgb(base) if isinstance(base, str) else base
    b.inputs['Roughness'].default_value = rough; b.inputs['Metallic'].default_value = metal; b.inputs['IOR'].default_value = ior; b.inputs['Alpha'].default_value = alpha
    b.inputs['Transmission Weight'].default_value = trans; b.inputs['Coat Weight'].default_value = coat; b.inputs['Coat Roughness'].default_value = .06; b.inputs['Sheen Weight'].default_value = sheen
    if sss: b.inputs['Subsurface Weight'].default_value = sss; b.inputs['Subsurface Radius'].default_value = (.4, .2, .12)
    if emit: b.inputs['Emission Color'].default_value = rgb(emit); b.inputs['Emission Strength'].default_value = es
    co = None
    def coord():
        nonlocal co
        if co is None: co = N('ShaderNodeTexCoord')
        return co.outputs['Object']
    if var:
        t = N('ShaderNodeTexNoise'); t.inputs['Scale'].default_value = var[1]; t.inputs['Detail'].default_value = 6; L(coord(), t.inputs['Vector'])
        r = N('ShaderNodeValToRGB'); r.color_ramp.elements[0].position = .38; r.color_ramp.elements[1].position = .66; r.color_ramp.elements[0].color = rgb(base); r.color_ramp.elements[1].color = rgb(var[0]); L(t.outputs['Fac'] if 'Fac' in t.outputs else t.outputs[0], r.inputs['Fac'] if 'Fac' in r.inputs else r.inputs[0]); L(r.outputs['Color'], b.inputs['Base Color'])
    if noise_rough:
        t = N('ShaderNodeTexNoise'); t.inputs['Scale'].default_value = 3; t.inputs['Detail'].default_value = 8; L(coord(), t.inputs['Vector'])
        mr = N('ShaderNodeMapRange'); mr.inputs['To Min'].default_value = max(0, rough-noise_rough); mr.inputs['To Max'].default_value = min(1, rough+noise_rough); L(t.outputs[0], mr.inputs[0]); L(mr.outputs[0], b.inputs['Roughness'])
    if bump:
        k, sc, st = bump[:3]
        t = N({'noise': 'ShaderNodeTexNoise', 'voronoi': 'ShaderNodeTexVoronoi', 'wave': 'ShaderNodeTexWave', 'brick': 'ShaderNodeTexBrick'}[k]); t.inputs['Scale'].default_value = sc
        if k == 'noise': t.inputs['Detail'].default_value = 10; t.inputs['Roughness'].default_value = .62
        if k == 'wave': t.inputs['Distortion'].default_value = bump[3] if len(bump) > 3 else 3; t.inputs['Detail'].default_value = 3
        L(coord(), t.inputs['Vector']); bp = N('ShaderNodeBump'); bp.inputs['Strength'].default_value = st; bp.inputs['Distance'].default_value = .1
        L(t.outputs['Fac'] if k == 'brick' and 'Fac' in t.outputs else t.outputs[0] if k != 'wave' else t.outputs[-1], bp.inputs['Height']); L(bp.outputs['Normal'], b.inputs['Normal'])
    if alpha < 1: m.blend_method = 'BLEND' if hasattr(m, 'blend_method') else None
    _m[key] = m
    return m
def phat(c, s=5.): return mat('phat', '#000000', emit=c, es=s)
def kim(c='#C8CDD6', r=.28, **k): return mat('kim', c, rough=r, metal=1., **k)
# ---------- khối ----------
def link(o, m=None, col=None):
    (col or bpy.context.scene.collection).objects.link(o)
    if m is not None and hasattr(o.data, 'materials'): o.data.materials.append(m)
    return o
def mesh(name, v, f, m=None, smooth=False, loc=(0, 0, 0), rot=(0, 0, 0), sc=1, col=None):
    me = D.meshes.new(name); v = np.asarray(v, dtype=np.float32)
    if isinstance(f, np.ndarray):
        n, k = f.shape; me.vertices.add(len(v)); me.vertices.foreach_set('co', v.ravel()); me.loops.add(n*k); me.loops.foreach_set('vertex_index', f.ravel().astype(np.int32)); me.polygons.add(n); me.polygons.foreach_set('loop_start', np.arange(0, n*k, k, dtype=np.int32)); me.update(calc_edges=True); me.validate()
    else: me.from_pydata(v.tolist(), [], f); me.update()
    if smooth: me.polygons.foreach_set('use_smooth', np.ones(len(me.polygons), dtype=bool))
    o = D.objects.new(name, me); o.location = loc; o.rotation_euler = rot; o.scale = (sc,)*3 if isinstance(sc, (int, float)) else sc
    return link(o, m, col)
def bev(o, w=.03, seg=3):
    b = o.modifiers.new('b', 'BEVEL'); b.width = w; b.segments = seg; b.limit_method = 'ANGLE'; b.harden_normals = False
    for p in o.data.polygons: p.use_smooth = True
    try:
        o.data.set_sharp_from_angle(angle=math.radians(40))
    except Exception: pass
    return o
def hop(x, y, z, m, loc=(0, 0, 0), rot=(0, 0, 0), b=.03, seg=3, col=None):
    X, Y, Z = x/2, y/2, z/2
    v = [(a*X, c*Y, d*Z) for a in (-1, 1) for c in (-1, 1) for d in (-1, 1)]
    f = [(0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3)]
    o = mesh('hop', v, f, m, loc=loc, rot=rot, col=col)
    return bev(o, b, seg) if b else o
def xoay(pts, m, n=48, loc=(0, 0, 0), rot=(0, 0, 0), sc=1, smooth=True, goc=2*math.pi, col=None):
    """Khối tròn xoay quanh trục z từ đường (r, z)."""
    P = np.array(pts, float); k = len(P); full = goc > 6.28; nn = n if full else n+1
    a = np.linspace(0, goc, n, endpoint=not full) if full else np.linspace(0, goc, nn)
    v = np.stack([np.outer(np.cos(a), P[:, 0]).ravel(), np.outer(np.sin(a), P[:, 0]).ravel(), np.tile(P[:, 1], nn)], 1); f = []
    for i in range(n if full else n):
        j = (i+1) % nn if full else i+1
        for q in range(k-1): f.append((i*k+q, j*k+q, j*k+q+1, i*k+q+1))
    o = mesh('xoay', v, f, m, smooth, loc, rot, sc, col)
    if smooth:
        try: o.data.set_sharp_from_angle(angle=math.radians(38))
        except Exception: pass
    return o
def tru(r, h, m, loc=(0, 0, 0), rot=(0, 0, 0), n=40, r2=None, b=.02, col=None):
    r2 = r if r2 is None else r2; b = min(b, h/3, r/3) if r else 0
    return xoay([(0, 0), (r-b, 0), (r, b), (r2, h-b), (max(r2-b, 0), h), (0, h)], m, n, loc, rot, col=col)
def cau(r, m, loc=(0, 0, 0), sc=1, n=48, rot=(0, 0, 0), col=None):
    t = np.linspace(-math.pi/2, math.pi/2, n//2+1); return xoay(list(zip(r*np.cos(t), r*np.sin(t))), m, n, loc, rot, sc, col=col)
def vong(R0, r, m, loc=(0, 0, 0), rot=(0, 0, 0), n=96, k=16, goc=2*math.pi, sc=1, col=None):
    t = np.linspace(0, 2*math.pi, k+1); return xoay([(R0+r*math.cos(x), r*math.sin(x)) for x in t], m, n, loc, rot, sc, goc=goc, col=col)
def ong(pts, r, m, col=None, res=3, taper=None, cyc=False):
    c = D.curves.new('ong', 'CURVE'); c.dimensions = '3D'; c.bevel_depth = r; c.bevel_resolution = res; c.use_fill_caps = True; c.resolution_u = 8
    s = c.splines.new('NURBS' if len(pts) > 2 else 'POLY'); s.points.add(len(pts)-1)
    for i, p in enumerate(pts): s.points[i].co = (*p, 1); s.points[i].radius = taper[i] if taper is not None else 1
    if len(pts) > 2: s.use_endpoint_u = True; s.order_u = min(4, len(pts)); s.use_cyclic_u = cyc
    o = D.objects.new('ong', c); return link(o, m, col)
def chu(txt, font, size, depth, m, loc=(0, 0, 0), rot=(math.pi/2, 0, 0), bevel=.02, offset=0., space=1., col=None, res=6, shear=0.):
    c = D.curves.new('chu', 'FONT'); c.body = txt; c.font = D.fonts.load(font, check_existing=True); c.size = size; c.extrude = depth; c.bevel_depth = bevel; c.bevel_resolution = 3; c.offset = offset; c.align_x = 'CENTER'; c.align_y = 'CENTER'; c.space_character = space; c.resolution_u = res; c.shear = shear
    o = D.objects.new('chu', c); o.location = loc; o.rotation_euler = rot; return link(o, m, col)
def phang(pts, depth, m, loc=(0, 0, 0), rot=(math.pi/2, 0, 0), bevel=.02, col=None, holes=(), sc=1):
    c = D.curves.new('phang', 'CURVE'); c.dimensions = '2D'; c.fill_mode = 'BOTH'; c.extrude = depth; c.bevel_depth = bevel; c.bevel_resolution = 3
    for P in (pts, *holes):
        s = c.splines.new('POLY'); s.points.add(len(P)-1); s.use_cyclic_u = True
        for i, p in enumerate(P): s.points[i].co = (p[0], p[1], 0, 1)
    o = D.objects.new('phang', c); o.location = loc; o.rotation_euler = rot; o.scale = (sc,)*3; return link(o, m, col)
def ban_sao(o, loc, rot=None, sc=None, col=None):
    p = D.objects.new(o.name, o.data); p.location = loc; p.rotation_euler = rot if rot is not None else o.rotation_euler; p.scale = (sc,)*3 if isinstance(sc, (int, float)) else (sc or o.scale)
    for q in o.modifiers:
        n = p.modifiers.new(q.name, q.type)
        for a in ('width', 'segments', 'limit_method'):
            if hasattr(q, a): setattr(n, a, getattr(q, a))
    return link(p, None, col)
def nhom(name): c = D.collections.new(name); return c
def dat(c, loc, rz=0, sc=1, rot=None):
    o = D.objects.new('i', None); o.instance_type = 'COLLECTION'; o.instance_collection = c; o.location = loc; o.rotation_euler = rot or (0, 0, rz); o.scale = (sc,)*3 if isinstance(sc, (int, float)) else sc
    bpy.context.scene.collection.objects.link(o); return o
# ---------- nhiễu ----------
_rng = np.random.default_rng(7); _P = _rng.permutation(512); _P = np.concatenate([_P, _P]); _G = _rng.uniform(-1, 1, (1024, 2)); _G /= np.linalg.norm(_G, axis=1, keepdims=True)
def nhieu(x, y):
    xi = np.floor(x).astype(int); yi = np.floor(y).astype(int); xf = x-xi; yf = y-yi; u = xf**3*(xf*(xf*6-15)+10); v = yf**3*(yf*(yf*6-15)+10)
    def g(a, b, dx, dy): h = _P[(_P[a & 511]+b) & 511]; return _G[h, 0]*dx+_G[h, 1]*dy
    return (g(xi, yi, xf, yf)*(1-u)+g(xi+1, yi, xf-1, yf)*u)*(1-v)+(g(xi, yi+1, xf, yf-1)*(1-u)+g(xi+1, yi+1, xf-1, yf-1)*u)*v
def fbm(x, y, o=6, l=2., g=.5, ridge=False):
    s = 0; a = 1
    for i in range(o):
        n = nhieu(x+i*17.3, y-i*9.1); n = 1-np.abs(n)*2 if ridge else n; s = s+a*n; a *= g; x = x*l; y = y*l
    return s
def luoi(sx, sy, nx, ny, h, m, loc=(0, 0, 0), smooth=True, col=None):
    x, y = np.meshgrid(np.linspace(-sx/2, sx/2, nx), np.linspace(-sy/2, sy/2, ny)); z = h(x+loc[0], y+loc[1]) if callable(h) else np.zeros_like(x)
    i = np.arange(nx*ny).reshape(ny, nx); f = np.stack([i[:-1, :-1].ravel(), i[:-1, 1:].ravel(), i[1:, 1:].ravel(), i[1:, :-1].ravel()], 1)
    return mesh('luoi', np.stack([x.ravel(), y.ravel(), z.ravel()], 1), f, m, smooth, loc, col=col)
def la(P, Dn, L, W, m, col=None, cong=.25, name='la'):
    """Nhiều lá/cọng cỏ trong một lưới. P gốc (n,3), Dn hướng (n,3), L dài, W rộng."""
    n = len(P); Dn = Dn/np.linalg.norm(Dn, axis=1, keepdims=True); r = _rng.normal(size=(n, 3)); S = np.cross(Dn, r); S /= np.linalg.norm(S, axis=1, keepdims=True)+1e-9; U = np.cross(S, Dn)
    L = np.broadcast_to(L, n)[:, None]; W = np.broadcast_to(W, n)[:, None]
    v = np.stack([P, P+Dn*L*.45+S*W/2-U*L*cong*.2, P+Dn*L*.45-S*W/2-U*L*cong*.2, P+Dn*L-U*L*cong], 1).reshape(-1, 3); i = np.arange(n)[:, None]*4
    return mesh(name, v, np.concatenate([i+[0, 1, 2], i+[1, 3, 2]]), m, True, col=col)
def la_mat(name, c1, c2, trans=.35, rough=.55):
    """Lá có ánh sáng xuyên qua, mỗi lá một sắc."""
    m = D.materials.new(name); m.use_nodes = True; nt = m.node_tree; N = nt.nodes.new; L = nt.links.new; b = next(n for n in nt.nodes if n.type == 'BSDF_PRINCIPLED'); out = next(n for n in nt.nodes if n.type == 'OUTPUT_MATERIAL')
    g = N('ShaderNodeNewGeometry'); r = N('ShaderNodeValToRGB'); r.color_ramp.elements[0].color = rgb(c1); r.color_ramp.elements[1].color = rgb(c2); L(g.outputs['Random Per Island'], r.inputs[0]); L(r.outputs[0], b.inputs['Base Color']); b.inputs['Roughness'].default_value = rough
    t = N('ShaderNodeBsdfTranslucent'); L(r.outputs[0], t.inputs['Color']); x = N('ShaderNodeMixShader'); x.inputs[0].default_value = trans; L(b.outputs[0], x.inputs[1]); L(t.outputs[0], x.inputs[2]); L(x.outputs[0], out.inputs['Surface']); return m
def cay(h=4., tan=2.2, la_m=None, than=None, n_la=14000, seed=1, col=None, dl=.16, dang='tron', goc_r=.2, tang=5, hoa=None):
    """Cây rẽ nhánh; lá bám quanh đầu cành. Trả về nhóm để nhân bản."""
    rd = random.Random(seed); c = col or nhom('cay'); than = than or mat('vo', '#4A3426', .9, bump=('noise', 7, .9), var=('#6B5140', 3)); dau = []
    def nh(p, d, l, r, k):
        q = [p]; dd = d.copy(); m = 5
        for i in range(m): dd = (dd+Vector((rd.uniform(-.16, .16), rd.uniform(-.16, .16), rd.uniform(-.05, .12)))).normalized(); q.append(q[-1]+dd*l/m)
        ong([tuple(x) for x in q], 1, than, c, 2 if k < 2 else 1, [r*(1-.42*i/m) for i in range(m+1)])
        if k >= tang-1: dau.extend(q[2:]); return
        if k >= tang-2: dau.extend(q[3:])
        for i in range(rd.choice((2, 3, 3)) if k else rd.choice((3, 4))):
            a = rd.uniform(.4, .85) if k else rd.uniform(.35, .7); ax = dd.cross(Vector((rd.uniform(-1, 1), rd.uniform(-1, 1), rd.uniform(-.3, .3)))).normalized(); nd = dd.copy(); nd.rotate(Matrix.Rotation(a, 3, ax)); nd.z += .12; nh(q[-1 if i < 2 else rd.choice((3, 4))], nd.normalized(), l*rd.uniform(.66, .84), r*.56, k+1)
    nh(Vector((0, 0, 0)), Vector((rd.uniform(-.08, .08), rd.uniform(-.08, .08), 1)).normalized(), h*.36, goc_r, 0)
    dau = np.array([tuple(x) for x in dau]); g = np.random.default_rng(seed)
    if n_la and la_m is not None:
        i = g.integers(0, len(dau), n_la); P = dau[i]+g.normal(0, tan*.11, (n_la, 3)); Dn = g.normal(size=(n_la, 3))+(P-dau.mean(0))*.5+[0, 0, -.25]; la(P, Dn, g.uniform(.7, 1.3, n_la)*dl, g.uniform(.4, .62, n_la)*dl, la_m, c)
    if hoa:
        hm, nh_, rr = hoa; i = g.integers(0, len(dau), nh_); P = dau[i]+g.normal(0, tan*.07, (nh_, 3)); k = 5; PP = np.repeat(P, k, 0); a = np.tile(np.arange(k)*2*math.pi/k, nh_); ax = g.normal(size=(nh_, 3)); ax /= np.linalg.norm(ax, axis=1, keepdims=True); s = np.cross(ax, [0, 0, 1.01]); s /= np.linalg.norm(s, axis=1, keepdims=True); t = np.cross(ax, s); Dn = np.repeat(s, k, 0)*np.cos(a)[:, None]+np.repeat(t, k, 0)*np.sin(a)[:, None]+np.repeat(ax, k, 0)*.35; la(PP, Dn, rr, rr*.85, hm, c, cong=-.1)
    return c
def thong(h=5., m=None, tuyet=None, seed=1, col=None, n=9000):
    """Cây thông/vân sam: tầng cành rủ, lá kim; tuyết phủ tuỳ chọn."""
    g = np.random.default_rng(seed); c = col or nhom('thong'); tru(.11*h/5, h*.96, mat('vothong', '#3B2A20', .95, bump=('noise', 9, .8)), r2=.02, col=c); m = m or la_mat('kim', '#0F2A1C', '#2E5A3A', .2)
    P = []; Q = []; S = []
    for z in np.arange(.1, .985, .032):
        rr = (1-z)**.86*h*.3+.05; k = int(10+rr*7)
        for a in np.arange(k)*2*math.pi/k+g.uniform(0, 6): 
            u = np.array([math.cos(a), math.sin(a), -.32+.35*z]); l = rr*g.uniform(.82, 1.1); t = g.uniform(.1, 1, 26); p = np.outer(t*l, u)+[0, 0, z*h]; p[:, 2] += .1*t*t*l; P.append(p); Q.append(u+g.normal(0, .5, (26, 3))+[0, 0, -.1]); S.append(p[t > .45])
    P = np.concatenate(P); Q = np.concatenate(Q); la(P, Q, .2*h/5, .035*h/5, m, c)
    if tuyet:
        S = np.concatenate(S); S = S[g.random(len(S)) < .55]; D2 = g.normal(0, .5, S.shape)+[0, 0, .1]; la(S+[0, 0, .035*h/5], D2, .2*h/5, .13*h/5, tuyet, c, name='tuyet')
    return c
# ---------- ánh sáng, trời ----------
def den(kind, loc, e, c='#FFFFFF', size=1., huong=None, spot=None, blend=.4):
    l = D.lights.new('d', kind); l.energy = e; l.color = rgb(c)[:3]
    if kind == 'AREA': l.size = size
    elif kind == 'SUN': l.angle = size
    else: l.shadow_soft_size = size
    if spot: l.spot_size = spot; l.spot_blend = blend
    o = D.objects.new('d', l); o.location = loc
    if huong is not None: o.rotation_euler = (Vector(huong)-Vector(loc)).to_track_quat('-Z', 'Y').to_euler()
    bpy.context.scene.collection.objects.link(o); return o
def troi(stops, s=1., sao=0., may=0., may_c='#FFFFFF', mt=None):
    """Bầu trời chuyển màu theo độ cao: stops [(vị trí 0..1, màu)]; sao: độ dày sao; may: mây mỏng; mt: (hướng, màu, độ rộng, mạnh) quầng sáng."""
    w = D.worlds.new('w'); bpy.context.scene.world = w; w.use_nodes = True; nt = w.node_tree; N = nt.nodes.new; L = nt.links.new; bg = next(n for n in nt.nodes if n.type == 'BACKGROUND')
    co = N('ShaderNodeTexCoord'); sp = N('ShaderNodeSeparateXYZ'); L(co.outputs['Generated'], sp.inputs[0]); mr = N('ShaderNodeMapRange'); mr.inputs['From Min'].default_value = -.05; mr.inputs['From Max'].default_value = .75; L(sp.outputs['Z'], mr.inputs[0])
    r = N('ShaderNodeValToRGB'); e = r.color_ramp.elements
    while len(e) < len(stops): e.new(.5)
    for i, (p, c) in enumerate(stops): e[i].position = p; e[i].color = rgb(c)
    L(mr.outputs[0], r.inputs[0]); col = r.outputs[0]
    def mix(a, b, f, t='MIX'):
        x = N('ShaderNodeMix'); x.data_type = 'RGBA'; x.blend_type = t
        for sk, v in ((x.inputs[0], f), (x.inputs[6], a), (x.inputs[7], b)):
            if hasattr(v, 'node'): L(v, sk)
            else: sk.default_value = v
        return x.outputs[2]
    if mt:
        dvec = N('ShaderNodeVectorMath'); dvec.operation = 'DOT_PRODUCT'; L(co.outputs['Generated'], dvec.inputs[0]); dvec.inputs[1].default_value = Vector(mt[0]).normalized(); q = N('ShaderNodeMapRange'); q.interpolation_type = 'SMOOTHERSTEP'; q.inputs['From Min'].default_value = 1-mt[2]; q.inputs['From Max'].default_value = 1; L(dvec.outputs['Value'], q.inputs[0]); col = mix(col, tuple(x*mt[3] for x in rgb(mt[1])[:3])+(1,), q.outputs[0], 'ADD')
    if may:
        mp = N('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (1, 1, 5.5); L(co.outputs['Generated'], mp.inputs[0]); t = N('ShaderNodeTexNoise'); t.inputs['Scale'].default_value = 2.1; t.inputs['Detail'].default_value = 9; t.inputs['Roughness'].default_value = .58; t.inputs['Distortion'].default_value = .5; L(mp.outputs[0], t.inputs['Vector']); q = N('ShaderNodeMapRange'); q.interpolation_type = 'SMOOTHSTEP'; q.inputs['From Min'].default_value = .5; q.inputs['From Max'].default_value = .74; q.inputs['To Max'].default_value = may; L(t.outputs[0], q.inputs[0]); col = mix(col, rgb(may_c), q.outputs[0])
    if sao:
        t = N('ShaderNodeTexVoronoi'); t.inputs['Scale'].default_value = 190; L(co.outputs['Generated'], t.inputs['Vector']); q = N('ShaderNodeMapRange'); q.inputs['From Min'].default_value = .085; q.inputs['From Max'].default_value = .02; L(t.outputs['Distance'], q.inputs[0]); wn = N('ShaderNodeTexWhiteNoise'); L(t.outputs['Position'], wn.inputs[0]); p = N('ShaderNodeMath'); p.operation = 'POWER'; L(wn.outputs[0], p.inputs[0]); p.inputs[1].default_value = 7; k = N('ShaderNodeMath'); k.operation = 'MULTIPLY'; L(q.outputs[0], k.inputs[0]); L(p.outputs[0], k.inputs[1]); u = N('ShaderNodeMath'); u.operation = 'MULTIPLY'; L(k.outputs[0], u.inputs[0]); L(mr.outputs[0], u.inputs[1]); col = mix(col, (sao*2, sao*2, sao*2.2, 1), u.outputs[0], 'ADD')
    L(col, bg.inputs['Color']); bg.inputs['Strength'].default_value = s; return w
def suong(dens, c='#FFFFFF', kich=(60, 60, 14), loc=(0, 10, 6.8), g=.5):
    m = D.materials.new('suong'); m.use_nodes = True; nt = m.node_tree; nt.nodes.clear(); o = nt.nodes.new('ShaderNodeOutputMaterial'); v = nt.nodes.new('ShaderNodeVolumeScatter'); v.inputs['Color'].default_value = rgb(c); v.inputs['Density'].default_value = dens; v.inputs['Anisotropy'].default_value = g; nt.links.new(v.outputs[0], o.inputs['Volume']); x = hop(*kich, m, loc, b=0); x.visible_shadow = False; return x
def may_anh(loc, nhin, lens=32, w=1920, h=1080, dof=None, f=2.8, doc=None):
    s = bpy.context.scene; c = D.cameras.new('c'); c.lens = lens; c.clip_end = 2000; o = D.objects.new('c', c); o.location = loc; o.rotation_euler = (Vector(nhin)-Vector(loc)).to_track_quat('-Z', 'Y').to_euler(); s.collection.objects.link(o); s.camera = o; s.render.resolution_x = w; s.render.resolution_y = h
    if dof: c.dof.use_dof = True; c.dof.focus_distance = dof; c.dof.aperture_fstop = f
    return o
def ve(path, spp=64, pct=100, trong=False, ex=0., png16=False):
    s = bpy.context.scene; s.cycles.samples = spp; s.render.resolution_percentage = pct; s.render.film_transparent = trong; s.view_settings.exposure = ex; im = s.render.image_settings
    im.file_format = 'PNG'; im.color_mode = 'RGBA' if trong else 'RGB'; im.color_depth = '8'; s.render.filepath = path; t = time.time(); bpy.ops.render.render(write_still=True); print('VẼ', os.path.basename(path), round(time.time()-t), 's', flush=True)
def hau_ki(src, dst, bloom=.28, nguong=.72, vig=.28, sat=1.06, contrast=1.05, size=None, q=86):
    import cv2
    a = cv2.imread(src, cv2.IMREAD_UNCHANGED); al = a[:, :, 3:] if a.shape[2] == 4 else None; a = a[:, :, :3].astype(np.float32)/255; h, w = a.shape[:2]
    if bloom:
        l = np.clip((a.max(2, keepdims=True)-nguong)/(1-nguong), 0, 1)*a; s = cv2.resize(l, (w//4, h//4), interpolation=cv2.INTER_AREA); b = sum(cv2.GaussianBlur(s, (0, 0), w/4*k) for k in (.006, .018, .05))/1.8; b = cv2.resize(b, (w, h)); a = 1-(1-a)*(1-np.clip(b*bloom*2.4, 0, 1))
    g = a.mean(2, keepdims=True); a = g+(a-g)*sat; a = np.clip((a-.5)*contrast+.5, 0, 1)
    if vig: y, x = np.mgrid[0:h, 0:w]; r = np.sqrt(((x/w-.5)*1.05)**2+((y/h-.5)*1.05)**2)/.74; a *= (1-vig*np.clip(r, 0, 1)**2.6)[:, :, None]
    a = (np.clip(a, 0, 1)*255+np.random.default_rng(1).normal(0, .8, a.shape)).clip(0, 255).astype(np.uint8)
    if al is not None: a = np.concatenate([a, al], 2)
    if size: a = cv2.resize(a, size, interpolation=cv2.INTER_AREA)
    from PIL import Image; Image.fromarray(cv2.cvtColor(a, cv2.COLOR_BGRA2RGBA if al is not None else cv2.COLOR_BGR2RGB)).save(dst, quality=q, method=6) if dst.endswith('webp') else cv2.imwrite(dst, a)
