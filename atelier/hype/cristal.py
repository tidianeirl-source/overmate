# Taille l'étincelle du logo comme un cristal : une forme en relief, des facettes à plat, aucun dégradé.
# python3 cristal.py : écrit les six cristaux de la page Hype dans ../../hype/cristaux.svg, et affiche l'icône à plat (HY_SVG, dans js/hype.js).
import re, math, os
# le contour de l'étincelle, au milieu du logo (icons/v4/logo.svg)
CONTOUR = """M 183.1581 102.2267 C 181.8885 103.2258, 178.1163 106.3595, 174.7172 109.2468 C 154.9462 125.8912, 141.3628 129.0185, 116.4219 122.8172 C 108.7401
120.9225, 106.8679 120.7653, 105.7081 122.1742 C 104.6349 123.633, 105.2875 124.7026, 111.7683 131.6775 C 129.8154 151.2191, 133.0998 162.9303,
128.1003 190.9898 C 125.5304 205.4409, 126.3964 205.9409, 137.6765 196.4032 C 158.5074 178.5231, 169.3856 175.6815, 197.2817 181.1641 C 211.223
184.017, 212.5426 182.9313, 205.2092 175.2333 C 183.7882 152.9355, 179.9878 140.118, 185.7971 111.2559 C 187.7624 101.6519, 186.9304 99.093, 183.1581
102.2267"""
n = [float(v) for v in re.findall(r'-?\d+\.?\d*', CONTOUR)]
pts = list(zip(n[0::2], n[1::2]))
segs, p = [], pts[0]
for i in range(1, len(pts), 3):
    segs.append((p, pts[i], pts[i+1], pts[i+2])); p = pts[i+2]
def bez(s, t):
    a,b,c,d = s; u = 1-t
    return tuple(u**3*a[k]+3*u*u*t*b[k]+3*u*t*t*c[k]+t**3*d[k] for k in (0,1))
def coupe(s, t):
    a,b,c,d = s; m = lambda p,q: tuple(p[k]+(q[k]-p[k])*t for k in (0,1))
    ab,bc,cd = m(a,b),m(b,c),m(c,d); abc,bcd = m(ab,bc),m(bc,cd); e = m(abc,bcd)
    return (a,ab,abc,e),(e,bcd,cd,d)
# le centre (centre de gravité du contour) et l'échelle
D = [bez(s, k/40) for s in segs for k in range(40)]
A = cx = cy = 0
for (x0,y0),(x1,y1) in zip(D, D[1:]+D[:1]):
    w = x0*y1-x1*y0; A += w; cx += (x0+x1)*w; cy += (y0+y1)*w
cx /= 3*A; cy /= 3*A
R = max(math.hypot(x-cx, y-cy) for x,y in D)
segs = [tuple(((x-cx)/R, (y-cy)/R) for x,y in s) for s in segs]
ray = lambda s,t: math.hypot(*bez(s,t))
# les quatre pointes et les quatre creux : là où le rayon est au plus loin et au plus près
N = 400; L = [(ray(s,k/N), i, k/N) for i,s in enumerate(segs) for k in range(N)]
ext = []
for j in range(len(L)):
    v = L[j][0]; W = [L[(j+d) % len(L)][0] for d in range(-260, 261) if d]
    if v >= max(W): ext.append((j,'pointe'))
    elif v <= min(W): ext.append((j,'creux'))
ext = [e for i,e in enumerate(ext) if i == 0 or e[0]-ext[i-1][0] > 5]
# les huit arcs, d'une pointe à un creux, gardés en vraies courbes
def entre(a, b):
    (ia,ta),(ib,tb) = a,b; out = []
    i = ia; s = coupe(segs[i], ta)[1] if ta > 0 else segs[i]
    if ia == ib and tb > ta: return [coupe(s, (tb-ta)/(1-ta))[0]]
    out.append(s); i = (i+1) % len(segs)
    while i != ib: out.append(segs[i]); i = (i+1) % len(segs)
    if tb > 0: out.append(coupe(segs[ib], tb)[0])
    return out
E = [(L[j][1], L[j][2]) for j,_ in ext]
ARCS = [entre(E[k], E[(k+1) % len(E)]) for k in range(len(E))]
def rot(p, ax, ay, az):
    x,y,z = p
    x,y = x*math.cos(az)-y*math.sin(az), x*math.sin(az)+y*math.cos(az)
    y,z = y*math.cos(ax)-z*math.sin(ax), y*math.sin(ax)+z*math.cos(ax)
    x,z = x*math.cos(ay)+z*math.sin(ay), -x*math.sin(ay)+z*math.cos(ay)
    return x,y,z
LUM = (-.42,-.62,.66)
def cristal(ax=0, ay=0, az=0, table=.44, haut=.34, tranche=.07, taille=100, seuils=(.05,.27,.47,.66,.84)):
    ax,ay,az = (math.radians(v) for v in (ax,ay,az)); r = lambda p: rot(p,ax,ay,az)
    niv = lambda arc,k,z: [tuple(r((x*k,y*k,z)) for x,y in s) for s in arc]
    inv = lambda arc: [s[::-1] for s in reversed(arc)]
    F = []
    for arc in ARCS:
        o1,o2 = niv(arc,1,tranche), niv(arc,1,-tranche); t1,t2 = niv(arc,table,haut), niv(arc,table,-haut)
        F += [('c', o1, inv(t1)), ('g', o2, inv(o1)), ('p', t2, inv(o2))]
    for sg in (1,-1):
        T = [s for arc in ARCS for s in niv(arc,table,sg*haut)]; F.append(('t', T if sg > 0 else inv(T), []))
    faces = []
    for typ,a,b in F:
        P = [q for s in a+b for q in s[:3]]; N = [0,0,0]
        for u,v in zip(P, P[1:]+P[:1]):
            N[0] += (u[1]-v[1])*(u[2]+v[2]); N[1] += (u[2]-v[2])*(u[0]+v[0]); N[2] += (u[0]-v[0])*(u[1]+v[1])
        l = math.sqrt(sum(c*c for c in N)) or 1; N = [c/l for c in N]
        if N[2] <= 1e-3: continue            # tournée vers l'arrière : on ne la voit pas
        faces.append((sum(q[2] for q in P)/len(P), typ, a, b, max(0, sum(c*d for c,d in zip(N,LUM)))/math.sqrt(sum(c*c for c in LUM))))
    faces.sort(key=lambda f: f[0])
    XY = [q for f in faces for s in f[2]+f[3] for q in (s[0],s[3])]
    x0,x1,y0,y1 = min(q[0] for q in XY),max(q[0] for q in XY),min(q[1] for q in XY),max(q[1] for q in XY)
    k = taille/max(x1-x0,y1-y0); w,h = (x1-x0)*k,(y1-y0)*k
    f2 = lambda q: f'{(q[0]-x0)*k:.1f} {(q[1]-y0)*k:.1f}'.replace('.0','')
    out = []
    for _,typ,a,b,v in faces:
        d = 'M'+f2(a[0][0])+''.join('C'+f2(s[1])+' '+f2(s[2])+' '+f2(s[3]) for s in a)
        if b: d += 'L'+f2(b[0][0])+''.join('C'+f2(s[1])+' '+f2(s[2])+' '+f2(s[3]) for s in b)
        ton = sum(v > s for s in seuils); out.append((ton, typ, d+'Z', round(v,2)))
    return dict(w=round(w,1), h=round(h,1), faces=out)
def contour(taille=24, marge=1, k=1, centre=None):
    """le tracé exact de l'étincelle, à plat, pour les petites icônes"""
    s2 = (taille/2-marge)*k; c = taille/2
    X = [q for s in segs for q in s]; mx = (min(q[0] for q in X)+max(q[0] for q in X))/2; my = (min(q[1] for q in X)+max(q[1] for q in X))/2
    f = lambda q: f'{c+(q[0]-mx)*s2:.2f} {c+(q[1]-my)*s2:.2f}'
    return 'M'+f(segs[0][0])+''.join('C'+f(s[1])+' '+f(s[2])+' '+f(s[3]) for s in segs)+'Z'
# les six cristaux : comment chacun est tourné (degrés, sur les trois axes). « a » est aussi celui des niveaux.
SIX = dict(a=(22,-26,-8), b=(-24,28,12), c=(38,14,40), d=(-46,8,65), e=(0,0,0), f=(14,-34,120))
def symbole(nom, angles):
    c = cristal(*angles)
    # le ton d'une facette (0 : à l'ombre, 5 : en pleine lumière) est une classe : ses couleurs sont dans le bloc « coopo-hype » d'index.html
    return f'<symbol id="hy-{nom}" viewBox="0 0 {c["w"]} {c["h"]}">' + ''.join(f'<path class="k{f[0]}" d="{f[2]}"/>' for f in c['faces']) + '</symbol>'
if __name__ == '__main__':
    ou = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../hype/cristaux.svg')
    svg = '<svg xmlns="http://www.w3.org/2000/svg">' + ''.join(symbole(*x) for x in SIX.items()) + '</svg>\n'
    open(ou, 'w', encoding='utf-8').write(svg); print(len(svg), 'caractères →', os.path.normpath(ou)); print('icône :', contour(24, 1.2))
