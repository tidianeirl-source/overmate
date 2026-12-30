# Taille le soleil et les éclats d'Horizon : des pierres à facettes plates, aucun dégradé.
# python3 pierres.py : écrit les six dessins dans ../../horizon/cristaux.svg, et affiche l'étincelle à plat des fonds (HZ_ETIN, dans js/horizon.js).
import math, os, sys
ICI = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(ICI, '../hype'))
from cristal import rot, contour   # la même façon de tourner une pierre que les cristaux de Hype

def ton(P, lum, seuils):
    """de 0 (à l'ombre) à 5 (en pleine lumière), selon la façon dont la facette regarde la lumière"""
    N = [0,0,0]
    for u,v in zip(P, P[1:]+P[:1]):
        N[0] += (u[1]-v[1])*(u[2]+v[2]); N[1] += (u[2]-v[2])*(u[0]+v[0]); N[2] += (u[0]-v[0])*(u[1]+v[1])
    l = math.sqrt(sum(c*c for c in N)) or 1; N = [c/l for c in N]
    if N[2] < 0: N = [-c for c in N]
    v = max(0, sum(c*d for c,d in zip(N,lum)))/math.sqrt(sum(c*c for c in lum)); return sum(v > s for s in seuils)
def symbole(nom, F, taille, lum, seuils):
    # le ton d'une facette est une classe : ses couleurs sont dans le bloc « coopo-horizon » d'index.html
    X = [q for f in F for q in f]; x0,x1 = min(q[0] for q in X),max(q[0] for q in X); y0,y1 = min(q[1] for q in X),max(q[1] for q in X); k = taille/max(x1-x0,y1-y0)
    n = lambda v: f'{v:.1f}'.removesuffix('.0')
    return f'<symbol id="hz-{nom}" viewBox="0 0 {n((x1-x0)*k)} {n((y1-y0)*k)}">' + ''.join(f'<path class="k{ton(f,lum,seuils)}" d="M' + 'L'.join(f'{n((q[0]-x0)*k)} {n((q[1]-y0)*k)}' for q in f) + 'Z"/>' for f in F) + '</symbol>'
def soleil(n=16, r=.66, zt=.36, tourne=11.25):
    """une pierre ronde vue de face : une table à n côtés, et n facettes autour"""
    a = lambda k: math.radians(360/n*k+tourne); T = lambda k: (r*math.cos(a(k)),r*math.sin(a(k)),zt); G = lambda k: (math.cos(a(k)),math.sin(a(k)),0)
    return symbole('soleil', [[T(k) for k in range(n)]] + [[T(k),T(k+1),G(k+1),G(k)] for k in range(n)], 300, (-.30,-.78,.60), (.10,.36,.60,.80,.925))
def eclat(nom, ax, ay, az, n=4, e=.42, bas=.62):
    """un éclat : deux pointes, n côtés. Tourné de ax, ay, az degrés ; seules les facettes tournées vers nous sont gardées"""
    c = [(e*math.cos(2*math.pi*k/n),0,e*math.sin(2*math.pi*k/n)) for k in range(n)]; h,b = (0,-1,0),(0,bas,0)
    r = lambda p: rot(p,*(math.radians(v) for v in (ax,ay,az))); F = []
    for k in range(n):
        for tri in ([h,c[(k+1)%n],c[k]],[b,c[k],c[(k+1)%n]]):
            t = [r(q) for q in tri]
            if (t[1][0]-t[0][0])*(t[2][1]-t[0][1])-(t[1][1]-t[0][1])*(t[2][0]-t[0][0]) > 0: F.append(t)
    return symbole(nom, F, 100, (-.42,-.62,.66), (.08,.3,.5,.68,.86))
PIERRES = [soleil(), eclat('a',14,20,18), eclat('b',-20,50,-30), eclat('c',24,-35,62), eclat('d',-10,12,120,n=6,e=.36), eclat('e',30,20,-70,n=5)]
if __name__ == '__main__':
    ou = os.path.join(ICI, '../../horizon/cristaux.svg'); svg = '<svg xmlns="http://www.w3.org/2000/svg">' + ''.join(PIERRES) + '</svg>\n'
    open(ou, 'w', encoding='utf-8').write(svg); print(len(svg), 'caractères →', os.path.normpath(ou)); print('étincelle :', contour(24, 5))
