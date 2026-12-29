"""Clean light for the Empty rooms.

    node tools/dump_rooms.mjs OUT   then   python tools/empty_light.py OUT living-M kitchen-M …

The baked "empty" light (lm_arche) still has the shadows of the things that Empty now hides as well: the fridge, cabinets,
TV unit, wardrobe, curtains … This fills those places on the walls, floor and ceiling from the light around them.
A kitchen starts from the light baked without the platform (lm_archk) and gets a soft shadow under the bare slab.
Needs numpy and Pillow. Run it on fresh lm_arche files (after a new bake), not twice on the same ones."""
import json, pathlib, re, sys
import numpy as np
from PIL import Image

ROOMS = pathlib.Path(__file__).resolve().parent.parent / 'studio/assets/rooms'
GONE = {   # the same things as EMPTY_RE in studio/index.html that stand against a wall or on the floor
    'living': r'^(Console|TV|Groove|Curtain|Rod_|FLamp)', 'bedroom': r'^(Night|Lamp|Wardrobe|WGroove|WHandle|Curtain|Rod_|TV)',
    'kitchen': r'^(Fridge|Loft|Crock|SpiceShelf|Clock|Jar|Plate|Bowl|TableTop|dining_chair)', 'stairs': r'^(Console|Mirror|Shoe)', 'parking': r'^Store'}
TAKES = re.compile(r'^(Wall_|Floor|Skirt|Ceiling|FeatureWall|HeadWall|Trim|HTrim|window)')
MARGIN = 0.32


def texels(o, S):
    """For each separate island of a mesh: pixel rows, columns and their place in the room."""
    p = np.array(o['p']).reshape(-1, 3); u = np.array(o['u']).reshape(-1, 2) * S - 0.5
    t = np.array(o['i'] if o['i'] else range(len(p)), int).reshape(-1, 3)
    par = list(range(len(p)))
    def find(a):
        while par[a] != a: par[a] = par[par[a]]; a = par[a]
        return a
    for a, b, c in t: par[find(a)] = find(b); par[find(b)] = find(c)
    isl = {}
    for a, b, c in t:
        A, B, C = u[a], u[b], u[c]; d = (B[0]-A[0])*(C[1]-A[1]) - (C[0]-A[0])*(B[1]-A[1])
        if abs(d) < 1e-9: continue
        lo = np.maximum(np.floor(np.minimum(np.minimum(A, B), C)), 0).astype(int); hi = np.minimum(np.ceil(np.maximum(np.maximum(A, B), C)), S-1).astype(int)
        X, Y = np.meshgrid(np.arange(lo[0], hi[0]+1), np.arange(lo[1], hi[1]+1))
        w1 = ((X-A[0])*(C[1]-A[1]) - (C[0]-A[0])*(Y-A[1]))/d; w2 = ((B[0]-A[0])*(Y-A[1]) - (X-A[0])*(B[1]-A[1]))/d
        m = (w1 > -0.01) & (w2 > -0.01) & (w1+w2 < 1.01)
        if m.any(): isl.setdefault(find(a), []).append((Y[m], X[m], p[a] + w1[m][:, None]*(p[b]-p[a]) + w2[m][:, None]*(p[c]-p[a])))
    return [tuple(np.concatenate(z) for z in zip(*v)) for v in isl.values()]


def pull_push(v, k):
    """Fill where k is 0 from the known places around, coarse to fine."""
    h, w = k.shape
    if k.all() or max(h, w) <= 1: return v
    H, W = (h+1)//2, (w+1)//2
    C = v.shape[2]; P = np.zeros((H*2, W*2, C), 'f4'); Q = np.zeros((H*2, W*2), 'f4'); P[:h, :w] = v*k[..., None]; Q[:h, :w] = k
    q = Q.reshape(H, 2, W, 2).sum((1, 3)); c = P.reshape(H, 2, W, 2, C).sum((1, 3))/np.maximum(q, 1e-9)[..., None]
    c = pull_push(c, (q > 0).astype(float))
    y = np.clip((np.arange(h)-0.5)/2, 0, H-1); x = np.clip((np.arange(w)-0.5)/2, 0, W-1)
    y0, x0 = y.astype(int), x.astype(int); y1, x1 = np.minimum(y0+1, H-1), np.minimum(x0+1, W-1); fy, fx = (y-y0)[:, None, None], (x-x0)[None, :, None]
    up = (c[y0][:, x0]*(1-fx)+c[y0][:, x1]*fx)*(1-fy) + (c[y1][:, x0]*(1-fx)+c[y1][:, x1]*fx)*fy
    return np.where(k[..., None] > 0, v, up)


def smooth(v0, isl, free, n=50):
    r, c = np.where(free); y0, y1, x0, x1 = max(r.min()-2, 0), r.max()+3, max(c.min()-2, 0), c.max()+3
    v, isl, free = v0[y0:y1, x0:x1], isl[y0:y1, x0:x1], free[y0:y1, x0:x1]
    I = np.pad(isl, 1).astype('f4'); W = I[:-2, 1:-1]+I[2:, 1:-1]+I[1:-1, :-2]+I[1:-1, 2:]
    ok = free & (W > 0)
    for _ in range(n):
        V = np.pad(v, ((1, 1), (1, 1), (0, 0)))*I[..., None]
        a = (V[:-2, 1:-1]+V[2:, 1:-1]+V[1:-1, :-2]+V[1:-1, 2:])/np.maximum(W, 1)[..., None]
        v = np.where(ok[..., None], a, v)
    v0 = v0.copy(); v0[y0:y1, x0:x1] = v
    return v0


def main():
    dump = pathlib.Path(sys.argv[1])
    for rid in sys.argv[2:]:
        room = rid.split('-')[0]; O = json.load(open(dump/f'{rid}.json')); by = {o['n']: o for o in O}
        box = [(np.array(o['min']), np.array(o['max'])) for o in O if re.search(GONE[room], o['n'])]
        for a, b in box: a[1] = 0 if a[1] < 0.6 else a[1]          # a hanging cabinet also darkens the wall down to the floor
        top = [(np.array(o['min']), np.array(o['max'])) for o in O if room == 'kitchen' and re.match('Top[BL]', o['n'])]
        load = lambda g: np.concatenate([np.asarray(Image.open(ROOMS/rid/f'lm_{g}_{t}.jpg').convert('RGB')) for t in ('day', 'night')], 2).astype('f4')
        src = load('arche'); img = load('archk') if top else src.copy()
        TX = {id(o): texels(o, src.shape[0]) for o in O if o.get('p')}
        if True:
            S = img.shape[0]; done = 0; keep = []
            if top:                                     # the slab keeps its own light
                for o in O:
                    if o.get('p') and re.match('Top[BL]', o['n']):
                        for y, x, _ in TX[id(o)]: keep.append((y, x)); img[y, x] = src[y, x]
            owner = np.zeros((S, S), bool)
            for o in O:
                if o.get('p'):
                    for y, x, _ in TX[id(o)]: owner[y, x] = True
            lit = np.concatenate([img[y, x] for o in O if o.get('p') and o['n'].startswith('Wall_') for y, x, _ in TX[id(o)]]); wall = np.median(lit[lit.max(1) > 40], 0)
            for o in O:
                if not o.get('p') or not TAKES.match(o['n']): continue
                for y, x, P in TX[id(o)]:
                    zone = np.zeros(len(P), bool)
                    for a, b in box: zone |= (np.maximum(np.maximum(a-P, P-b), 0)**2).sum(1) < MARGIN**2
                    sh = np.ones(len(P))
                    if top and o['n'][:4] in ('Floo', 'Wall', 'Skir'):
                        near = np.full(len(P), 9.)
                        for a, b in top: near = np.minimum(near, np.hypot(np.maximum(np.maximum(a[0]-P[:, 0], P[:, 0]-b[0]), 0), np.maximum(np.maximum(a[2]-P[:, 2], P[:, 2]-b[2]), 0)))
                        s = np.clip(1-near/0.35, 0, 1); s = s*s*(3-2*s); sh = 1-0.42*s*np.clip((0.9-P[:, 1])/0.12, 0, 1)
                    if not zone.any() and (sh == 1).all(): continue
                    y0, x0 = max(y.min()-3, 0), max(x.min()-3, 0); h, w = min(y.max()+4, S)-y0, min(x.max()+4, S)-x0
                    I = np.zeros((h, w), bool); I[y-y0, x-x0] = True; Z = np.zeros((h, w), bool); Z[y[zone]-y0, x[zone]-x0] = True
                    v = img[y0:y0+h, x0:x0+w].copy(); K = I & ~Z
                    dark = K & (v.max(2) < 0.35*wall.max())       # a sliver of wall left beside a wardrobe is as dark as behind it
                    if Z.any() and o['n'].startswith('Wall_') and Z.sum() > 0.4*I.sum(): Z |= dark
                    if o['n'].startswith('Wall_'): K &= ~dark      # behind a panel or the skirting: not a place to take light from
                    if Z.any() and o['n'].startswith('Wall_') and K.sum() <= 0.04*I.sum(): v[Z] = wall; done += int(Z.sum())
                    elif Z.any() and K.sum() > 0.04*I.sum():
                        v = np.where(I[..., None], smooth(pull_push(v, K.astype(float)), I, Z), v); done += int(Z.sum())
                    M = np.ones((h, w)); M[y-y0, x-x0] = sh; v = v*M[..., None]
                    J = I.copy()
                    for _ in range(3):                  # carry the new light a little past the island's edge
                        q = np.pad(J, 1).astype(float); V = np.pad(v, ((1, 1), (1, 1), (0, 0)))*q[..., None]
                        n = q[:-2, 1:-1]+q[2:, 1:-1]+q[1:-1, :-2]+q[1:-1, 2:]; g = (n > 0) & ~J & ~owner[y0:y0+h, x0:x0+w]
                        a = (V[:-2, 1:-1]+V[2:, 1:-1]+V[1:-1, :-2]+V[1:-1, 2:])/np.maximum(n, 1)[..., None]; v[g] = a[g]; J |= g
                    img[y0:y0+h, x0:x0+w] = np.where(J[..., None], v, img[y0:y0+h, x0:x0+w])
            if room in ('kitchen', 'bedroom', 'stairs'):  # the dado tiles and the skirting take the light of the wall behind them
                for o in O:
                    if o.get('p') and re.match('Splash|Skirt_[blrf]' if top else 'Skirt_[blrf]', o['n']):
                        for y, x, P in TX[id(o)]:
                            m = re.match('Skirt_(.)', o['n']); name = 'Wall_'+m[1] if m else 'Wall_b' if np.ptp(P[:, 0]) > np.ptp(P[:, 2]) else 'Wall_l'
                            ax = 0 if name[-1] in 'bf' else 2
                            W = [q for q in TX[id(by[name])]]
                            wy, wx, wp = (np.concatenate(z) for z in zip(*W)); lo = wp[:, [ax, 1]].min(0)-0.1; n = np.ceil((wp[:, [ax, 1]].max(0)+0.1-lo)/0.02).astype(int)+1
                            g = np.zeros((n[0], n[1], 6), 'f4'); k = np.zeros((n[0], n[1])); q = ((wp[:, [ax, 1]]-lo)/0.02).astype(int); g[q[:, 0], q[:, 1]] = img[wy, wx]; k[q[:, 0], q[:, 1]] = 1
                            g = pull_push(g, k); Q = P[:, [ax, 1]].copy(); Q[:, 1] = np.maximum(Q[:, 1], 0.16)    # above the skirting, the wall behind it is dark
                            q = np.clip(((Q-lo)/0.02).astype(int), 0, n-1); img[y, x] = g[q[:, 0], q[:, 1]]
            out = np.clip(img+0.5, 0, 255).astype('uint8')
            for i, t in enumerate(('day', 'night')):
                f = ROOMS/rid/f'lm_arche_{t}.jpg'; Image.fromarray(out[..., i*3:i*3+3]).save(f, quality=90, subsampling=0)
            print(rid, 'filled', done, 'KB', sum((ROOMS/rid/f'lm_arche_{t}.jpg').stat().st_size for t in ('day', 'night'))//1024, flush=True)


main()
