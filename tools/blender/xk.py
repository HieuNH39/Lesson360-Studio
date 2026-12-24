"""Xuất khối Blender thành tệp .bin (NV1C): toạ độ, pháp tuyến, màu từng đỉnh đã nhân bóng khuất (AO) để trò chơi khỏi cần ảnh vân và đèn đổ bóng."""
import sys, os, math, struct, random
sys.path.insert(0, '/home/claude/bl')
import bpy, numpy as np
from mathutils import Vector
from mathutils.bvhtree import BVHTree
from bl import *
OUT = '/home/claude/lesson360-studio/assets/choi/'
os.makedirs(OUT, exist_ok=True)
def S2(x): x = np.clip(x, 0, 1); return np.where(x <= .0031308, x*12.92, 1.055*np.power(x, 1/2.4)-.055)
def m(c, **k): return mat('c'+c, c, **k)
def _dirs(n):
    i = np.arange(n)+.5; ph = np.arccos(1-2*i/n); th = math.pi*(1+5**.5)*i
    return np.stack([np.cos(th)*np.sin(ph), np.sin(th)*np.sin(ph), np.cos(ph)], 1)
DIR = _dirs(150)
def xuat(ten, ao=.62, xa=1.2, san=None, giam=None, dom=None, sang=0.):
    """Gộp mọi vật trong cảnh. ao: độ đậm bóng khuất; xa: tầm dò; dom: hàm (toạ độ, pháp tuyến, màu) -> màu để tô chuyển sắc."""
    dg = bpy.context.evaluated_depsgraph_get(); P = []; N = []; C = []; F = []; V0 = []; F0 = []
    for o in [x for x in bpy.context.scene.objects if x.type in ('MESH', 'CURVE', 'FONT')]:
        e = o.evaluated_get(dg); me = e.to_mesh(); me.calc_loop_triangles()
        if not me.loop_triangles: e.to_mesh_clear(); continue
        mw = np.array(o.matrix_world); nm = np.linalg.inv(mw[:3, :3]).T
        v = np.empty(len(me.vertices)*3); me.vertices.foreach_get('co', v); v = v.reshape(-1, 3)@mw[:3, :3].T+mw[:3, 3]
        k = len(me.loop_triangles); t = np.empty(k*3, int); me.loop_triangles.foreach_get('vertices', t); mi = np.empty(k, int); me.loop_triangles.foreach_get('material_index', mi)
        cn = np.empty(k*9); me.loop_triangles.foreach_get('split_normals', cn); cn = cn.reshape(-1, 3)@nm.T; cn /= np.maximum(np.linalg.norm(cn, axis=1, keepdims=True), 1e-9)
        cl = []
        for ma in (o.data.materials or [None]):
            b = next((x for x in ma.node_tree.nodes if x.type == 'BSDF_PRINCIPLED'), None) if ma else None
            cl.append(tuple(b.inputs['Base Color'].default_value)[:3] if b else (.8, .8, .8))
        cl = np.array(cl); mi = np.clip(mi, 0, len(cl)-1); flip = np.linalg.det(mw[:3, :3]) < 0
        tt = t.reshape(-1, 3)
        F0 += [tuple(int(q)+len(V0) for q in x) for x in tt]; V0 += [tuple(x) for x in v]
        pp = v[t]; cc = np.repeat(cl[mi], 3, 0)
        if flip: idx = np.arange(k*3).reshape(-1, 3)[:, ::-1].ravel(); pp, cn, cc = pp[idx], cn[idx], cc[idx]
        P.append(pp); N.append(cn); C.append(cc); e.to_mesh_clear()
    P, N, C = map(np.concatenate, (P, N, C))
    # gộp đỉnh trùng
    key = np.round(np.concatenate([P*2000, N*40, C*200], 1)).astype(np.int64); _, ix, inv = np.unique(key, axis=0, return_index=True, return_inverse=True); inv = inv.ravel()
    P, N, C = P[ix], N[ix], C[ix]; T = inv.reshape(-1, 3); T = T[(T[:, 0] != T[:, 1])&(T[:, 1] != T[:, 2])&(T[:, 0] != T[:, 2])]
    if ao:
        if san is not None: j = len(V0); V0 += [(-50, -50, san), (50, -50, san), (50, 50, san), (-50, 50, san)]; F0 += [(j, j+1, j+2), (j, j+2, j+3)]
        bv = BVHTree.FromPolygons(V0, F0); A = np.ones(len(P))
        for i in range(len(P)):
            n = N[i]; d = DIR@n; q = DIR[d > .12]; w = d[d > .12]; o = Vector(P[i]+n*.006); s = 0.
            for a, b in zip(q, w):
                h = bv.ray_cast(o, Vector(a), xa)
                if h[0] is not None: s += b*(1-h[3]/xa)**.6
            A[i] = 1-ao*s/w.sum()
        A = np.clip(A, .2, 1)[:, None]; C = C*(A**np.array([1., 1.08, .94]))   # bóng ngả lạnh nhẹ
    if dom: C = dom(P, N, C)
    C = S2(C*(1+sang))
    # Blender z lên -> three.js y lên
    P = P[:, [0, 2, 1]]*[1, 1, -1]; N = N[:, [0, 2, 1]]*[1, 1, -1]
    o = {}
    for i in T.ravel(): o.setdefault(int(i), len(o))
    pv = np.array(sorted(o, key=o.get)); mp = np.full(len(P), -1); mp[pv] = np.arange(len(pv)); T = mp[T]; P, N, C = P[pv], N[pv], C[pv]
    assert len(P) < 65536, len(P)
    a, b = P.min(0), P.max(0); q = np.round((P-a)/np.maximum(b-a, 1e-9)*65535).astype('<u2')
    with open(OUT+ten+'.bin', 'wb') as F:
        F.write(struct.pack('<4sIII', b'NV1C', len(P), len(T), 0)); F.write(np.concatenate([a, b]).astype('<f4').tobytes()); F.write(q.tobytes()); F.write(np.round(N*127).astype('i1').tobytes()); F.write(np.round(np.clip(C, 0, 1)*255).astype('u1').tobytes()); F.write(b'\0'*((-F.tell()) % 4)); F.write(T.astype('<u2').tobytes())
    print(f'{ten:14s} {len(P):6d} đỉnh {len(T):6d} tam giác {os.path.getsize(OUT+ten+".bin")/1024:6.1f} KB  cỡ {np.round(b-a, 2)}', flush=True)
def nhieu(p, s, sd=0):
    """Nhiễu mượt 3 chiều để làm gồ ghề."""
    from mathutils import noise
    return np.array([noise.noise(Vector((x*s+sd, y*s-sd, z*s+sd*2))) for x, y, z in p])
def go(o, bien, ti=1.5, sd=0, z=1.):
    me = o.data; v = np.empty(len(me.vertices)*3); me.vertices.foreach_get('co', v); v = v.reshape(-1, 3); n = np.empty_like(v).ravel(); me.vertices.foreach_get('normal', n); n = n.reshape(-1, 3)
    v += n*(nhieu(v, ti, sd)*bien)[:, None]*[1, 1, z]; me.vertices.foreach_set('co', v.ravel()); me.update(); return o
def cau2(r, ma, loc=(0, 0, 0), sc=1, sub=3, rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=sub, radius=r, location=loc, rotation=rot); o = bpy.context.object; o.scale = (sc,)*3 if isinstance(sc, (int, float)) else sc
    o.data.materials.append(ma); o.data.polygons.foreach_set('use_smooth', np.ones(len(o.data.polygons), dtype=bool)); return o
def dao(w, d, h, mt, md, sd=0, n=44, le=.5):
    """Hòn đảo nổi: mặt trên phẳng, thân đá thon xuống. Trả về (mặt, thân)."""
    rd = random.Random(sd); a = np.linspace(0, 2*math.pi, n, endpoint=False); rr = 1+.05*np.sin(a*3+sd)+.035*np.sin(a*5+sd*2)+.02*np.sin(a*9+sd)
    X = np.sign(np.cos(a))*np.abs(np.cos(a))**le*w/2*rr; Y = np.sign(np.sin(a))*np.abs(np.sin(a))**le*d/2*rr
    def vong2(ks): 
        V = []; 
        for k, z, j in ks: V.append(np.stack([X*k*(1+j*np.sin(a*7+sd+z*9)), Y*k*(1+j*np.cos(a*6+sd+z*7)), np.full(n, z)], 1))
        return V
    def lop(V, ma, tren=True, day=True):
        v = np.concatenate(V); f = []
        for i in range(len(V)-1):
            for q in range(n): r = (q+1) % n; f.append((i*n+q, i*n+r, (i+1)*n+r, (i+1)*n+q))
        if tren: v = np.concatenate([v, [[0, 0, V[0][0, 2]]]]); f += [(len(v)-1, (q+1) % n, q) for q in range(n)]
        if day: v = np.concatenate([v, [[0, 0, V[-1][0, 2]-.05]]]); b = (len(V)-1)*n; f += [(len(v)-1, b+q, b+(q+1) % n) for q in range(n)]
        o = mesh('dao', v, [tuple(reversed(x)) for x in f], ma, True)
        try: o.data.set_sharp_from_angle(angle=math.radians(42))
        except Exception: pass
        return o
    t = lop(vong2([(.94, 0, 0), (1, -.03, 0), (1.03, -.09, .01), (1.02, -.17, .02), (.97, -.21, .015)]), mt)
    b = lop(vong2([(.97, -.16, .0), (.95, -.3, .03), (.86, -.3-h*.25, .05), (.68, -.3-h*.5, .07), (.42, -.3-h*.78, .1), (.16, -.3-h, .12)]), md, tren=False)
    return t, b
