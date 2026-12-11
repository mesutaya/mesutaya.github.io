# Modele do „Ziemia i Łuk: Droga" (RÓD, Gra 1, Sagami 1180–1185).
# Uruchomienie (Windows):  "C:\Program Files\Blender Foundation\Blender 5.0\blender.exe" --background --python modele.py -- <folder_wyjsciowy>
# Uruchomienie (bpy):      python3.11 modele.py <folder_wyjsciowy>
# Jednostki = jednostki gry (ok. 1 m). Blender: Z w górę, przód obiektu = -Y (po eksporcie glTF: +Z).
import sys, os, math
import bpy, bmesh
from mathutils import Matrix, Vector

argv = sys.argv
OUT = argv[argv.index('--') + 1] if '--' in argv else (argv[1] if len(argv) > 1 else os.getcwd())
os.makedirs(OUT, exist_ok=True)
TEX = os.environ.get('ROD_TEX') or os.path.join(os.path.dirname(os.path.abspath(__file__)), 'tex')

bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene

# ---------- materiały (kolory = te same hex co w grze, zapisane liniowo) ----------
def s2l(c):
    c /= 255.0
    return c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4

MATS = {}
# materiał → (tekstura detalu, metry na kafelek, siła normal, chropowatość)
TEXMAP = dict(roof_thatch=('thatch', 1.6, 1.0, .95), ridge=('thatch', 1.0, .8, .95), roof_board=('shingle', 1.6, 1.0, .85),
    wood=('wood', 1.2, .6, .8), wood_dark=('wood', 1.2, .6, .8), board=('planks', 1.8, .9, .85), shield=('planks', 1.4, .7, .8),
    daub=('plaster', 2.0, .7, .95), earth=('earth', 2.2, .9, 1.0), earth_dark=('earth', 2.2, .9, 1.0), straw=('mat', .8, .8, .9),
    stone=('stone', 1.2, 1.0, .9), hemp=('fabric', .35, .5, .95), indigo=('fabric', .35, .5, .9), wrap=('fabric', .3, .5, .95),
    cord=('fabric', .2, .3, .9), rope=('mat', .3, .6, .9), skin=('skin', .6, .2, .7), hair=('hair', .35, .6, .6))
IMG = {}
def img(name, kind):
    k = f'{name}_{kind}'
    if k not in IMG:
        im = bpy.data.images.load(os.path.join(TEX, k + '.jpg'))
        if kind == 'nrm': im.colorspace_settings.name = 'Non-Color'
        IMG[k] = im
    return IMG[k]
def mat(name, hexc):
    if name in MATS: return MATS[name]
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree; p = nt.nodes.get('Principled BSDF')
    r, g, b = (hexc >> 16) & 255, (hexc >> 8) & 255, hexc & 255
    col = (s2l(r), s2l(g), s2l(b), 1)
    p.inputs['Base Color'].default_value = col
    p.inputs['Roughness'].default_value = 0.92
    if name in TEXMAP:
        t, tile, ns, rough = TEXMAP[name]
        ti = nt.nodes.new('ShaderNodeTexImage'); ti.image = img(t, 'col')
        mx = nt.nodes.new('ShaderNodeMix'); mx.data_type = 'RGBA'; mx.blend_type = 'MULTIPLY'
        mx.inputs['Factor'].default_value = 1.0
        nt.links.new(ti.outputs['Color'], mx.inputs[6]); mx.inputs[7].default_value = col
        nt.links.new(mx.outputs[2], p.inputs['Base Color'])
        tn = nt.nodes.new('ShaderNodeTexImage'); tn.image = img(t, 'nrm')
        nm = nt.nodes.new('ShaderNodeNormalMap'); nm.inputs['Strength'].default_value = ns
        nt.links.new(tn.outputs['Color'], nm.inputs['Color']); nt.links.new(nm.outputs['Normal'], p.inputs['Normal'])
        p.inputs['Roughness'].default_value = rough
    if name == 'water':
        p.inputs['Roughness'].default_value = 0.15
    MATS[name] = m
    return m

PAL = dict(
    roof_thatch=0xc9a055,   # strzecha z miskanta (zimą gra przemalowuje na śnieg)
    roof_board=0x75604c,    # dach z desek (itabuki) – dwór
    ridge=0x8a6c3a,         # kalenica: wiązki słomy i żerdzie
    wood=0x7d5534,          # słupy, belki
    wood_dark=0x4a3322,     # deski szczytów, cienie
    board=0xa88a66,         # deski ścian i parkanu (zwietrzałe)
    daub=0xdcc39c,          # glina na plecionce
    earth=0x9a7a50,         # wał, podmurówka z ubitej ziemi
    earth_dark=0x6e5636,
    straw=0xe0c27a,         # maty mushiro, sandały
    hole=0x161210,          # otwory, wnętrza
    glow=0x2a2016,          # okienko (w grze świeci nocą)
    water=0x3c8fb4,
    stone=0x9a958a,
    shield=0xb09468,        # tarcze tate
    # bohater
    skin=0xeec4a0,
    hair=0x2a201a,
    hemp=0xd2bb90,          # kosode z konopi, niebarwione
    indigo=0x36558a,        # hakama barwione indygo
    cord=0xe8e2d0,          # sznurek motoyui
    wrap=0xeee4cc,          # owijki habaki
    rope=0xa8844c,          # pasek ze sznura
    eye=0x15110e,
)
def M(n): return mat(n, PAL[n])

# ---------- budowniczy siatki ----------
class B:
    def __init__(s):
        s.v, s.f, s.mi, s.mats = [], [], [], []
    def _m(s, name):
        if name not in s.mats: s.mats.append(name)
        return s.mats.index(name)
    def poly(s, verts, faces, m, T=None):
        T = T or Matrix()
        o = len(s.v)
        s.v += [tuple(T @ Vector(p)) for p in verts]
        k = s._m(m)
        for fc in faces:
            s.f.append([o + i for i in fc]); s.mi.append(k)
    def box(s, size, loc, m, rot=(0, 0, 0), T=None):
        x, y, z = (a / 2 for a in size)
        V = [(-x,-y,-z),(x,-y,-z),(x,y,-z),(-x,y,-z),(-x,-y,z),(x,-y,z),(x,y,z),(-x,y,z)]
        F = [(0,3,2,1),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)]
        L = Matrix.Translation(loc) @ Matrix.Rotation(rot[2], 4, 'Z') @ Matrix.Rotation(rot[1], 4, 'Y') @ Matrix.Rotation(rot[0], 4, 'X')
        s.poly(V, F, m, (T or Matrix()) @ L)
    def cyl(s, r1, r2, h, n, loc, m, rot=(0, 0, 0), sx=1.0, sy=1.0, cap=True, T=None):
        V = []
        for z, r in ((-h/2, r1), (h/2, r2)):
            for i in range(n):
                a = 2 * math.pi * i / n + math.pi / n
                V.append((math.cos(a) * r * sx, math.sin(a) * r * sy, z))
        F = [(i, (i+1) % n, n + (i+1) % n, n + i) for i in range(n)]
        if cap: F += [tuple(range(n-1, -1, -1)), tuple(range(n, 2*n))]
        L = Matrix.Translation(loc) @ Matrix.Rotation(rot[2], 4, 'Z') @ Matrix.Rotation(rot[1], 4, 'Y') @ Matrix.Rotation(rot[0], 4, 'X')
        s.poly(V, F, m, (T or Matrix()) @ L)
    def ico(s, r, loc, m, sub=1, scale=(1, 1, 1)):
        bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=sub, radius=r)
        V = [(v.co.x*scale[0], v.co.y*scale[1], v.co.z*scale[2]) for v in bm.verts]
        F = [[v.index for v in f.verts] for f in bm.faces]; bm.free()
        s.poly(V, F, m, Matrix.Translation(loc))
    def obj(s, name, origin=(0, 0, 0), smooth=False):
        me = bpy.data.meshes.new(name)
        ov = Vector(origin)
        me.from_pydata([tuple(Vector(p) - ov) for p in s.v], [], s.f)
        for n in s.mats: me.materials.append(M(n))
        for p, k in zip(me.polygons, s.mi): p.material_index = k
        bm = bmesh.new(); bm.from_mesh(me)
        bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-5)
        bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
        bm.to_mesh(me); bm.free()
        for p in me.polygons: p.use_smooth = smooth
        uvl = me.uv_layers.new(name='UVMap')
        up = Vector((0, 0, 1))
        for p in me.polygons:
            n = p.normal; mn = me.materials[p.material_index].name
            tile = TEXMAP.get(mn, (None, 1.0))[1]
            if abs(n.z) > 0.97: t, bt = Vector((1, 0, 0)), Vector((0, 1, 0))
            else:
                t = up.cross(n).normalized(); bt = n.cross(t).normalized()
            for li in p.loop_indices:
                co = me.vertices[me.loops[li].vertex_index].co + ov
                uvl.data[li].uv = (co.dot(t) / tile, co.dot(bt) / tile)
        ob = bpy.data.objects.new(name, me); ob.location = ov
        scene.collection.objects.link(ob)
        return ob

def thick_roof(b, verts, faces, t, m, edge_m=None):
    """Powierzchnia dachu + grubość t (spód przesunięty w dół, boki na krawędziach)."""
    n = len(verts)
    bot = [(x, y, z - t) for x, y, z in verts]
    allv = list(verts) + bot
    F = [tuple(f) for f in faces] + [tuple(n + i for i in reversed(f)) for f in faces]
    cnt = {}
    for f in faces:
        for i in range(len(f)):
            e = (f[i], f[(i+1) % len(f)]); k = tuple(sorted(e))
            cnt.setdefault(k, []).append(e)
    side = [(a, bb, n + bb, n + a) for k, es in cnt.items() if len(es) == 1 for (a, bb) in es]
    b.poly(allv, F, m)
    b.poly(allv, side, edge_m or m)

def irimoya(b, W, D, z0, Lg, Dg, z2, t, m, gable_m='wood_dark', hole=True, cx=0, cy=0):
    """Dach irimoya: dolna część czterospadowa, u góry trójkątne szczyty."""
    z1 = z0 + (D - Dg) * (z2 - z0) / D
    V = [(-W,-D,z0),(W,-D,z0),(W,D,z0),(-W,D,z0),        # 0-3 okap
         (-Lg,-Dg,z1),(Lg,-Dg,z1),(Lg,Dg,z1),(-Lg,Dg,z1), # 4-7 załamanie
         (-Lg,0,z2),(Lg,0,z2)]                            # 8-9 kalenica
    V = [(x+cx, y+cy, z) for x, y, z in V]
    F = [(0,1,5,9,8,4), (2,3,7,8,9,6), (1,2,6,5), (3,0,4,7)]
    thick_roof(b, V, F, t, m)
    # szczyty (pionowe trójkąty) z otworem dymnym
    for sgn, (a, c) in ((1, (5, 6)), (-1, (7, 4))):
        x = sgn * (Lg - 0.04) + cx
        P = [(x, V[a][1], z1 - t*0.3), (x, V[c][1], z1 - t*0.3), (x, cy, z2 - t*0.6)]
        b.poly(P, [(0, 1, 2)], gable_m)
        if hole:
            hz = z1 + (z2 - z1) * 0.35; hh = (z2 - z1) * 0.38; hw = Dg * 0.35
            x2 = x + sgn * 0.02
            b.poly([(x2, cy - hw, hz), (x2, cy + hw, hz), (x2, cy, hz + hh)], [(0, 1, 2)], 'hole')
    return z1

# =====================================================================
# 1) CHATA (minka) – Kantō, XII w.: słupy wkopane, ściany z gliny na plecionce
#    i deski u dołu, strzecha irimoya z otworem dymnym, mata zamiast drzwi,
#    okienko z listew (renji), brak papieru i szkła. Ślad 4 × 3 (jak w grze).
# =====================================================================
def build_hut():
    b = B()
    W, D, Hw = 1.8, 1.3, 1.65
    b.box((W*2+.5, D*2+.5, .14), (0, 0, .07), 'earth')                    # podest z ubitej ziemi
    b.box((W*2, D*2, .55), (0, 0, .14+.275), 'board')                     # deski u dołu
    b.box((W*2-.04, D*2-.04, Hw-.69), (0, 0, .69+(Hw-.69)/2), 'daub')    # glina
    for x in (-W, 0, W):                                                  # słupy
        for y in (-D, D):
            b.box((.16, .16, Hw+.1), (x, y, (Hw+.1)/2), 'wood')
    for y in (-D/3, D/3):
        for x in (-W, W): b.box((.16, .16, Hw), (x, y, Hw/2), 'wood')
    for y in (-D, D): b.box((W*2+.3, .14, .16), (0, y, Hw), 'wood')       # oczepy
    for x in (-W, W): b.box((.14, D*2+.3, .16), (x, 0, Hw), 'wood')
    # wejście z matą mushiro (przód = -Y)
    b.box((.95, .06, 1.35), (-.45, -D-.02, .14+.675), 'hole')
    b.box((.9, .05, 1.0), (-.45, -D-.07, .14+.85), 'straw')
    b.box((1.1, .1, .1), (-.45, -D-.06, 1.52), 'wood')
    # okienko z listew + świecący panel
    b.box((.7, .04, .42), (.95, -D-.01, 1.12), 'glow')
    b.box((.82, .08, .08), (.95, -D-.05, 1.36), 'wood'); b.box((.82, .08, .08), (.95, -D-.05, .88), 'wood')
    for i in range(5): b.box((.05, .08, .44), (.95 - .3 + i*.15, -D-.05, 1.12), 'wood')
    # tył: drugie okienko
    b.box((.6, .04, .36), (-.6, D+.01, 1.15), 'glow')
    for i in range(4): b.box((.05, .08, .38), (-.6 - .225 + i*.15, D+.05, 1.15), 'wood')
    # strzecha
    irimoya(b, W+.62, D+.62, Hw-.08, 1.15, .72, 3.95, .38, 'roof_thatch')
    # kalenica: wałek słomy + poprzeczne żerdzie
    b.cyl(.2, .2, 2.5, 6, (0, 0, 3.92), 'ridge', rot=(0, math.pi/2, 0))
    for x in (-1.05, -.35, .35, 1.05):
        b.box((.08, .9, .08), (x, 0, 3.98), 'wood_dark', rot=(0, 0, 0))
    # drewno na opał pod okapem (bok)
    for i in range(3):
        for j in range(3 - i):
            b.cyl(.09, .09, 1.0, 6, (W+.3, -.5 + j*.2 + i*.1, .25 + i*.17), 'wood', rot=(math.pi/2, 0, 0))
    # snopek słomy przy wejściu
    b.cyl(.22, .14, .7, 7, (-1.35, -D-.42, .5), 'straw')
    return b.obj('chata')

# =====================================================================
# 2) DWÓR PANA (yakata drobnego wojownika) – fosa, wał ziemny (dorui),
#    parkan z desek, brama z wieżyczką (yaguramon) i tarczami, mostek,
#    główny dom na palach z dachem z desek, stajnia ze strzechą.
#    Środek = (cx,cz) w grze; brama w stronę -Z gry (= +Y w Blenderze).
# =====================================================================
def build_manor():
    b = B()
    R = 8.0          # oś wału
    G = 1.75         # pół szerokości przejścia w bramie
    # --- wał: trapez w przekroju, 4 boki, przód z przerwą
    def bank(x0, x1, axis, sgn):
        bw, tw, h = .85, .38, 1.0
        if axis == 'x':   # bok równoległy do X (y = sgn*R)
            y = sgn * R
            V = [(x0, y-bw, 0), (x1, y-bw, 0), (x1, y+bw, 0), (x0, y+bw, 0),
                 (x0, y-tw, h), (x1, y-tw, h), (x1, y+tw, h), (x0, y+tw, h)]
        else:
            x = sgn * R
            V = [(x-bw, x0, 0), (x+bw, x0, 0), (x+bw, x1, 0), (x-bw, x1, 0),
                 (x-tw, x0, h), (x+tw, x0, h), (x+tw, x1, h), (x-tw, x1, h)]
        b.poly(V, [(0,3,2,1),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)], 'earth')
    E = R + .85
    bank(-E, E, 'x', -1)                       # tył
    bank(-E, -G, 'x', 1); bank(G, E, 'x', 1)   # przód z bramą
    bank(-R+.85, R-.85, 'y', -1); bank(-R+.85, R-.85, 'y', 1)
    # --- parkan z desek na wale
    def fence(p0, p1):
        p0, p1 = Vector(p0), Vector(p1); d = p1 - p0; L = d.length; u = d / L
        ang = math.atan2(u.y, u.x)
        mid = (p0 + p1) / 2
        b.box((L, .1, 1.25), (mid.x, mid.y, 1.0 + .62), 'board', rot=(0, 0, ang))
        b.box((L + .1, .3, .07), (mid.x, mid.y, 1.0 + 1.28), 'wood_dark', rot=(0, 0, ang))
        k = max(2, int(L / 1.8))
        for i in range(k + 1):
            q = p0 + d * (i / k)
            b.box((.14, .14, 1.45), (q.x, q.y, 1.0 + .7), 'wood')
    fence((-R, -R), (R, -R)); fence((-R, -R), (-R, R)); fence((R, -R), (R, R))
    fence((-R, R), (-G - .1, R)); fence((G + .1, R), (R, R))
    # --- fosa: woda i obrzeża
    O1, O2 = R + 1.0, R + 2.3
    def ring(r1, r2, z, m, gap=None):
        # 4 pasy; przód (+Y) z przerwą gap (pół szerokości) jeśli podano
        b.box((2*r2, r2-r1, .06), (0, -(r1+r2)/2, z), m)
        b.box((r2-r1, 2*r1, .06), (-(r1+r2)/2, 0, z), m)
        b.box((r2-r1, 2*r1, .06), ((r1+r2)/2, 0, z), m)
        b.box((2*r2, r2-r1, .06), (0, (r1+r2)/2, z), m)
    ring(O1, O2, .05, 'water')
    ring(O1 - .25, O1, .1, 'earth_dark'); ring(O2, O2 + .25, .1, 'earth_dark')
    # --- mostek z desek nad fosą (przód)
    b.box((2.2, O2 - O1 + 1.0, .16), (0, (O1 + O2) / 2, .3), 'board')
    for x in (-1.0, 1.0):
        for y in (O1 - .4, (O1+O2)/2, O2 + .4):
            b.box((.14, .14, .7), (x, y, .45), 'wood')
        b.box((.08, O2 - O1 + .9, .08), (x, (O1+O2)/2, .78), 'wood')
    # --- brama z wieżyczką (yaguramon)
    gy = R
    for x in (-G + .05, G - .05):
        for y in (gy - .55, gy + .55):
            b.box((.3, .3, 3.0), (x, y, 1.5), 'wood')
    b.box((2*G + .5, 1.6, .22), (0, gy, 2.75), 'wood_dark')                 # pomost
    b.box((2*G + .2, .14, .25), (0, gy + .55, 2.2), 'wood')                 # nadproże
    # wrota otwarte do środka
    for sx in (-1, 1):
        b.box((.1, 1.6, 2.1), (sx * (G - .2), gy - 1.25, 1.1), 'board')
    # ściany wieżyczki z otworami strzelczymi (szczeliny)
    tw, td, th, z0 = G + .25, .8, 1.05, 2.86
    b.box((2*tw, .1, th), (0, gy + td, z0 + th/2), 'board')
    b.box((2*tw, .1, th), (0, gy - td, z0 + th/2), 'board')
    b.box((.1, 2*td, th), (-tw, gy, z0 + th/2), 'board')
    b.box((.1, 2*td, th), (tw, gy, z0 + th/2), 'board')
    for x in (-1.1, 0, 1.1):
        b.box((.12, .04, .5), (x, gy + td + .05, z0 + .6), 'hole')
    # tarcze tate ustawione na pomoście (od strony fosy)
    for x in (-1.45, -.5, .45, 1.4):
        b.box((.55, .07, 1.25), (x, gy + td + .14, z0 + .55), 'shield', rot=(-.12, 0, 0))
        b.box((.55, .075, .08), (x, gy + td + .17, z0 + .95), 'wood_dark', rot=(-.12, 0, 0))
    # daszek wieżyczki z desek (dwuspadowy)
    rz, rh = z0 + th + .15, .7
    for sgn in (-1, 1):
        V = [(-tw - .45, gy, rz + rh), (tw + .45, gy, rz + rh),
             (tw + .45, gy + sgn*(td + .55), rz), (-tw - .45, gy + sgn*(td + .55), rz)]
        thick_roof(b, V, [(0, 1, 2, 3) if sgn < 0 else (0, 3, 2, 1)], .1, 'roof_board')
    # --- główny dom (shuden) na palach, z werandą od bramy
    hx, hy, hw, hd, fh = 0, -0.5, 4.0, 2.75, .6      # hy: Blender (-0.5 = gra +0.5)
    for x in (-hw, -hw/3, hw/3, hw):
        for y in (-hd, hd):
            b.box((.2, .2, fh + 2.2), (x, hy + y, (fh + 2.2)/2), 'wood')
        b.box((.2, .2, fh), (x, hy + hd + 1.0, fh/2), 'wood')                # pale werandy
    b.box((2*hw + .2, 2*hd + .2, .16), (hx, hy, fh), 'board')                # podłoga
    b.box((2*hw + .2, 1.0, .12), (hx, hy + hd + .55, fh - .02), 'board')     # weranda (engawa)
    b.box((2*hw - .1, 2*hd - .1, 2.05), (hx, hy, fh + 1.1), 'board')         # ściany
    # okiennice kratowe (shitomido) od frontu i boków
    for x in (-2.7, -1.35, 1.35, 2.7):
        b.box((1.15, .06, 1.6), (x, hy + hd + .01, fh + 1.05), 'wood_dark')
        for k in range(5):
            b.box((1.15, .07, .04), (x, hy + hd + .03, fh + .35 + k*.35), 'wood')
        for k in range(4):
            b.box((.04, .07, 1.6), (x - .45 + k*.3, hy + hd + .03, fh + 1.05), 'wood')
    b.box((1.1, .06, 1.9), (0, hy + hd + .02, fh + 1.05), 'hole')            # otwarte wejście
    for k in range(3):                                                        # schodki
        b.box((1.4, .35, .1), (0, hy + hd + 1.25 + k*.33, fh - .17 - k*.2), 'wood')
    irimoya(b, hw + .9, hd + .9, fh + 2.15, 2.6, 1.3, fh + 4.0, .14, 'roof_board', cy=hy)
    b.box((5.4, .3, .16), (0, hy, fh + 4.0), 'wood_dark')                     # kalenica
    # --- stajnia (umaya), otwarta od dziedzińca
    sx, sy, sw, sd = -4.6, 4.4, 1.9, 1.1
    for x in (-sw, -sw/3, sw/3, sw):
        for y in (-sd, sd): b.box((.16, .16, 1.9), (sx + x, sy + y, .95), 'wood')
    b.box((2*sw, .08, 1.7), (sx, sy + sd, .85), 'board')                      # tylna ściana
    b.box((.08, 2*sd, 1.7), (sx - sw, sy, .85), 'board'); b.box((.08, 2*sd, 1.7), (sx + sw, sy, .85), 'board')
    b.box((2*sw, .1, .1), (sx, sy - sd, .9), 'wood')                          # żerdź
    for x in (-sw*2/3, 0, sw*2/3): b.box((.06, .06, .9), (sx + x, sy - sd + .3, .55), 'wood_dark')
    irimoya(b, sw + .45, sd + .45, 1.85, 1.1, .5, 3.0, .3, 'roof_thatch', cx=sx, cy=sy)
    b.cyl(.14, .14, 2.3, 6, (sx, sy, 2.98), 'ridge', rot=(0, math.pi/2, 0))
    # żerdź dla sokoła / koryto, studnia z kamieni
    b.cyl(.55, .55, .55, 8, (4.6, 4.2, .28), 'stone'); b.cyl(.42, .42, .57, 8, (4.6, 4.2, .29), 'water', cap=True)
    b.box((.12, .12, 1.7), (4.0, 4.2, .85), 'wood'); b.box((.12, .12, 1.7), (5.2, 4.2, .85), 'wood')
    b.box((1.5, .14, .14), (4.6, 4.2, 1.7), 'wood')
    return b.obj('dwor')

# =====================================================================
# 3) BOHATER – 13-letni chłopiec, syn chłopa, sługa (genin). 1180–1185.
#    Kosode z konopi (lewa poła na prawej), wąskie rękawy, pasek ze sznura,
#    kukuri-bakama w indygo zawiązane pod kolanem, owijki habaki, sandały
#    ashinaka. Włosy związane z tyłu (chłopiec przed genpuku: bez eboshi,
#    bez golenia czubka – to dopiero Sengoku). Bez broni (pod Mixamo).
#    Pivoty jak w grze: biodra (±0.14, 0.85), barki (±0.4, 1.6).
# =====================================================================
def build_hero():
    parts = {}
    # --- tułów i głowa
    b = B()
    b.cyl(.27, .25, .3, 16, (0, 0, .88), 'indigo', sx=1.15, sy=.85)              # górna część hakama
    b.cyl(.25, .28, .68, 16, (0, 0, 1.31), 'hemp', sx=1.1, sy=.72)                # kosode
    b.cyl(.255, .255, .08, 16, (0, 0, 1.0), 'rope', sx=1.15, sy=.78)              # pasek ze sznura
    b.box((.1, .06, .1), (.12, -.2, .98), 'rope')                                 # węzeł
    b.box((.12, .05, .14), (-.2, -.17, .9), 'straw', rot=(0, 0, .3))              # sakiewka (hiuchi-bukuro)
    # kołnierz: lewa poła na wierzchu, linia od lewego barku do prawego biodra
    # wierzchnia poła = lewa (od widza: linia od prawego barku widza do lewego biodra, kształt „y”)
    th = math.atan2(.28, .58)
    b.box((.07, .05, .66), (.02, -.205, 1.33), 'hemp', rot=(0, th, 0))
    b.box((.05, .052, .66), (.05, -.212, 1.33), 'wrap', rot=(0, th, 0))
    b.box((.04, .04, .18), (-.07, -.19, 1.6), 'wrap', rot=(0, -.6, 0))            # spodnia poła przy szyi
    b.cyl(.085, .085, .14, 12, (0, 0, 1.69), 'skin')                              # szyja
    b.ico(.205, (0, 0, 1.88), 'skin', sub=3, scale=(1, 1.02, 1.08))               # głowa
    b.ico(.034, (-.072, -.178, 1.895), 'wrap', sub=2, scale=(1, .5, 1.15)); b.ico(.034, (.072, -.178, 1.895), 'wrap', sub=2, scale=(1, .5, 1.15))
    b.ico(.021, (-.072, -.193, 1.893), 'eye', sub=2, scale=(1, .5, 1.2)); b.ico(.021, (.072, -.193, 1.893), 'eye', sub=2, scale=(1, .5, 1.2))
    b.box((.06, .02, .015), (-.075, -.192, 1.945), 'hair'); b.box((.06, .02, .015), (.075, -.192, 1.945), 'hair')
    b.ico(.03, (0, -.2, 1.855), 'skin', sub=2, scale=(.8, 1, 1.2))                              # nos
    # włosy: czepiec + kitka związana białym sznurkiem
    bm_scale = (1.06, 1.08, 1.0)
    b.ico(.212, (0, .05, 1.965), 'hair', sub=3, scale=bm_scale)
    b.cyl(.07, .065, .1, 12, (0, .2, 1.86), 'cord', rot=(math.pi/2 - .3, 0, 0))
    b.cyl(.065, .03, .42, 12, (0, .27, 1.64), 'hair', rot=(.25, 0, 0))
    parts['body'] = (b, (0, 0, 0))
    # --- nogi
    for nm, sx in (('legL', .14), ('legR', -.14)):
        b = B(); p = (sx, 0, .85)
        b.cyl(.15, .12, .42, 14, (sx, 0, .64), 'indigo')                           # nogawka
        b.cyl(.125, .11, .07, 14, (sx, 0, .44), 'wrap')                            # wiązanie pod kolanem
        b.cyl(.08, .07, .3, 12, (sx, 0, .26), 'wrap')                              # owijki habaki
        b.box((.12, .2, .08), (sx, -.04, .06), 'skin')                            # stopa
        b.box((.13, .17, .03), (sx, -.03, .015), 'straw')                         # ashinaka
        b.box((.03, .03, .07), (sx, -.1, .07), 'straw', rot=(0, 0, .5))           # rzemień
        parts[nm] = (b, p)
    # --- ręce (opuszczone)
    for nm, sx in (('armL', .4), ('armR', -.4)):
        b = B(); p = (sx, 0, 1.6); o = .02 if sx > 0 else -.02
        b.cyl(.1, .085, .5, 14, (sx + o, 0, 1.36), 'hemp')                         # wąski rękaw
        b.cyl(.05, .045, .14, 12, (sx + o, 0, 1.06), 'skin')                       # nadgarstek
        b.ico(.06, (sx + o, -.01, .96), 'skin', sub=2, scale=(.85, .7, 1.3))                       # dłoń
        b.ico(.088, (sx * .93, 0, 1.585), 'hemp', sub=2)                              # bark
        parts[nm] = (b, p)
    return parts

def export_glb(objs, name):
    bpy.ops.object.select_all(action='DESELECT')
    for o in objs: o.select_set(True)
    bpy.ops.export_scene.gltf(filepath=os.path.join(OUT, name), export_format='GLB',
                              use_selection=True, export_apply=True, export_yup=True,
                              export_texcoords=True, export_image_format='AUTO', export_normals=True, export_animations=False)

hut = build_hut(); export_glb([hut], 'chata.glb')
manor = build_manor(); export_glb([manor], 'dwor.glb')

parts = build_hero()
root = bpy.data.objects.new('bohater', None); scene.collection.objects.link(root)
hero_objs = [root]
for nm, (b, p) in parts.items():
    o = b.obj('h_' + nm, origin=p, smooth=True); o.parent = root; hero_objs.append(o)
export_glb(hero_objs, 'bohater.glb')

# --- wersja pod Mixamo: T-poza, jedna siatka, wzrost 1,55 m, stopy na zerze, przód -Y
bpy.ops.object.select_all(action='DESELECT')
copies = []
for o in hero_objs[1:]:
    c = o.copy(); c.data = o.data.copy(); c.parent = None
    c.location = o.matrix_world.translation
    scene.collection.objects.link(c)
    if o.name in ('h_armL', 'h_armR'):
        c.rotation_euler = (0, (math.pi/2 if o.name == 'h_armL' else -math.pi/2) * -1, 0)
    copies.append(c)
bpy.context.view_layer.update()
for c in copies:
    c.data.transform(c.matrix_world); c.matrix_world = Matrix()
tm = bpy.data.meshes.new('bohater_mixamo')
bmj = bmesh.new()
mats = []
for c in copies:
    me = c.data
    remap = []
    for m in me.materials:
        if m not in mats: mats.append(m)
        remap.append(mats.index(m))
    tmp = bmesh.new(); tmp.from_mesh(me)
    for f in tmp.faces: f.material_index = remap[f.material_index]
    tmp.to_mesh(me); tmp.free()
    bmj.from_mesh(me)
for m in mats: tm.materials.append(m)
s = 1.55 / 2.13
bmesh.ops.scale(bmj, vec=(s, s, s), verts=bmj.verts)
bmj.to_mesh(tm); bmj.free()
mix = bpy.data.objects.new('bohater_mixamo', tm); scene.collection.objects.link(mix)
for c in copies: bpy.data.objects.remove(c)
bpy.ops.object.select_all(action='DESELECT'); mix.select_set(True)
bpy.context.view_layer.objects.active = mix
bpy.ops.export_scene.fbx(filepath=os.path.join(OUT, 'bohater_mixamo.fbx'), use_selection=True,
                         apply_scale_options='FBX_SCALE_ALL', axis_forward='-Z', axis_up='Y',
                         object_types={'MESH'}, use_mesh_modifiers=True, mesh_smooth_type='FACE')
bpy.ops.object.select_all(action='DESELECT')
export_glb([hut, manor] + hero_objs, 'swiat.glb')
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(OUT, 'modele.blend'))
print('OK', [f for f in os.listdir(OUT)])
