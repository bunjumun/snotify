"""Cut the real freeway ramps into the baked map, so the van can drive down to the freeways. Run last, once, on the output of split.py.

Usage: python ramps.py <raw folder> <data folder>     (needs shapely)
A ramp is the shortest run of motorway_link from a street to a freeway. OSM has no heights, so every ramp gets the same slope: flat for FLAT metres from
the middle of the street, then down to the freeway over DOWN metres. That is deep enough before the first street any of them passes under.
Works on the baked pieces, not on the raw map, so building ids cannot change. Adds `freeway` to city.json: roads [ref, width, points], ramps [ref, width, x, z, depth...]."""
import collections, glob, heapq, json, math, os, sys
from shapely import STRtree
from shapely.geometry import LineString, Point, Polygon
from shapely.ops import linemerge, unary_union
from bake import STREETS, line, load, num, polys, road_width, xy

FLAT, DOWN, FLOOR, WIDE, STEP, LONGEST = 26, 100, 5.98, 7.6, 4, 700
WALK_OPEN = 95  # metres from the street up to which a ramp breaks the pavement; further on the pavement crosses it as a bridge
raw, out = sys.argv[1], sys.argv[2]
city = json.load(open(os.path.join(out, 'city.json'), encoding='utf-8'))
assert 'freeway' not in city, 'the ramps are already in: run split.py again first'
B = [v / 10 for v in city['bounds']]
inside = lambda p: B[0] + 8 < p[0] < B[2] - 8 and B[1] + 8 < p[1] < B[3] - 8
dm = lambda pts: [round(v * 10) for p in pts for v in p[:2]]
pairs = lambda f: [(f[i] / 10, f[i + 1] / 10) for i in range(0, len(f) - 1, 2)]
depth = lambda d: (lambda t: FLOOR * t * t * (3 - 2 * t) + 0.02 * (1 - t))(min(1, max(0, (d - FLAT) / DOWN)))

paths = sorted(glob.glob(os.path.join(out, 'c', '*.json')))
pieces = {p: json.load(open(p, encoding='utf-8')) for p in paths}
houses = [g for d in pieces.values() for b in d['buildings'] if len(b[5]) > 5 for g in [Polygon(pairs(b[5])).buffer(0)]]
near = STRtree(houses)

# --- the ramps
roads = [e for e in load(raw, 'roads2.json') if e.get('type') == 'way' and len(e.get('geometry', [])) > 1]
kind = lambda e: e.get('tags', {}).get('highway')
ref = lambda e: e['tags'].get('ref', '').split(';')[0].strip()
mot = [e for e in roads if kind(e) == 'motorway']
street_nodes = {n for e in roads if kind(e) in STREETS and kind(e) != 'service' and e['tags'].get('tunnel') != 'yes' for n in e['nodes']}
free = {n: ref(e) for e in mot for n in e['nodes']}
pos, adj = {}, collections.defaultdict(set)
for e in roads:
    if kind(e) == 'motorway_link':
        pos.update({n: xy(g['lat'], g['lon']) for n, g in zip(e['nodes'], e['geometry'])})
        for a, b in zip(e['nodes'], e['nodes'][1:]):
            adj[a].add(b)
            adj[b].add(a)
runs, why = [], collections.Counter()
for s in sorted(n for n in pos if n in street_nodes and inside(pos[n])):
    far, back, heap, end = {s: 0}, {}, [(0, s)], None
    while heap:
        d, n = heapq.heappop(heap)
        if n in free:
            end = n
            break
        if n != s and n in street_nodes:
            continue
        for m in adj[n]:
            nd = d + math.dist(pos[n], pos[m])
            if nd < far.get(m, 1e9):
                far[m], back[m] = nd, n
                heapq.heappush(heap, (nd, m))
    if end is None:
        why['no way to a freeway'] += 1
        continue
    run = [end]
    while run[-1] != s:
        run.append(back[run[-1]])
    pts = [pos[n] for n in run[::-1]]
    l = LineString(pts)
    if not all(map(inside, pts)):
        why['leaves the map'] += 1
    elif l.length > LONGEST:
        why['a tour of the interchange'] += 1
    elif l.length < FLAT + DOWN + 8:
        why['too short'] += 1
    elif any(houses[i].intersection(l.buffer(WIDE / 2 + 0.6)).area > 1 for i in near.query(l.buffer(WIDE))):
        why['a building is in the way'] += 1
    else:
        runs.append((free[end], l, run[::-1]))
print(f'{len(runs)} ramps; left out: {dict(why)}')

# Ramps share their lower ends, so a point's depth comes from the nearest street along any of them: then all of them agree.
short = {}
for _, l, ids in runs:
    d = 0
    for a, b in zip([None, *ids], ids):
        d += math.dist(pos[a], pos[b]) if a else 0
        short[b] = min(d, short.get(b, 1e9))
def along(l, ids, at):
    d = 0
    for a, b in zip(ids, ids[1:]):
        step = math.dist(pos[a], pos[b])
        if at <= d + step + 1e-6:
            return min(short[a] + at - d, short[b] + d + step - at)
        d += step
    return short[ids[-1]]

ramps, shallow, open_top, deep = [], [], [], []
for name, l, ids in runs:
    n = max(2, round(l.length / STEP))
    at = [l.interpolate(l.length * i / n) for i in range(n + 1)]
    ramps.append([name, round(WIDE * 10)] + [v for i, p in enumerate(at) for v in (round(p.x * 10), round(p.y * 10), round(depth(along(l, ids, l.length * i / n)) * 100))])
    part = lambda a, b: LineString([l.interpolate(a + (b - a) * i / 30) for i in range(31)])
    lip = FLAT + DOWN * 0.19  # about 0.6 m down: from here on the street level needs a railing
    open_top.append(part(0, lip).buffer(WIDE / 2 + 0.5, cap_style='flat'))
    shallow.append(part(0, WALK_OPEN).buffer(WIDE / 2, cap_style='flat'))
    deep.append(l.buffer(WIDE / 2, cap_style='flat', join_style='mitre'))
cut, shallow, open_top = unary_union(deep), unary_union(shallow), unary_union(open_top)

# --- the ground
rings = lambda p: [dm(r.coords[:-1]) for r in [p.exterior, *p.interiors] if Polygon(r).area > 0.3]
solid = lambda rs: Polygon(pairs(rs[0]), [pairs(r) for r in rs[1:] if len(r) > 5]).buffer(0)
tiles = [t for d in pieces.values() for t in d['tiles']]
every = lambda *names: unary_union([solid(rs) for t in tiles for k in names for rs in t.get(k, []) if len(rs[0]) > 5])
reach = cut.buffer(30)
local = lambda *names: unary_union([g for t in tiles for k in names for rs in t.get(k, []) if len(rs[0]) > 5 for g in [solid(rs)] if g.intersects(reach)])
close = lambda g: g.buffer(0.1, join_style='mitre').buffer(-0.1, join_style='mitre')  # tiles are rounded to 10 cm, this heals the seams
void_old, deck_old = close(local('trench', 'water')), close(local('street', 'walk'))
changed = 0
for t in tiles:
    for key, hole in (('land', cut), ('lot', cut), ('park', cut), ('walk', shallow)):
        keep = []
        for rs in t.get(key, []):
            g = solid(rs) if len(rs[0]) > 5 else None
            if g is None or not g.intersects(hole):
                keep.append(rs)
                continue
            changed += 1
            keep += [r for p in polys(g.difference(hole)) if p.area > 0.4 for r in [rings(p)] if r]
        if key in t:
            t[key] = keep
low = unary_union([every('trench', 'fw'), cut.difference(shallow)])
for t in tiles:
    under = [rs for k in ('street', 'walk') for r in t.get(k, []) if len(r[0]) > 5 for p in polys(solid(r).intersection(low)) if p.area > 2 for rs in [rings(p)] if rs]
    if under:
        t['under'] = under

# --- railings at street level and walls down in the cut
decks = deck_old.difference(shallow)
strips = lambda g: [l for l in ([g] if g.geom_type == 'LineString' else getattr(g, 'geoms', [])) if l.geom_type == 'LineString' and l.length > 0.5]
join = lambda g: linemerge(g) if g.geom_type == 'MultiLineString' else g
void = unary_union([void_old, cut])
zone = cut.buffer(2)  # in here railings and walls are drawn anew, outside it the old ones stay
new = {'rails': strips(join(void.difference(decks).boundary.intersection(zone).difference(open_top))), 'banks': strips(join(void.boundary.intersection(zone)))}
for d in pieces.values():
    for name in new:
        d[name] = [dm(l.coords) for f in d[name] if len(f) > 3 for l in strips(join(LineString(pairs(f)).difference(zone)))]
    tr = pairs(d['trees'])
    d['trees'] = dm([p for p in tr if not cut.buffer(1.2).contains(Point(p))])
size = city['piece']
for name, ls in new.items():
    for l in ls:
        c = l.simplify(0.05).coords
        for a, b in zip(c, c[1:]):
            i, j = int(((a[0] + b[0]) / 2 - B[0]) // size), int(((a[1] + b[1]) / 2 - B[1]) // size)
            pieces[os.path.join(out, 'c', f'{i}_{j}.json')][name].append(dm([a, b]))

wide = lambda e: (num(e['tags'].get('lanes', 0)) or 3) * 3.6 + 4  # as in bake.py
city['freeway'] = {'roads': [[ref(e), round(wide(e) * 10), dm(line(e))] for e in mot if LineString(line(e)).intersects(Polygon([(B[0], B[1]), (B[2], B[1]), (B[2], B[3]), (B[0], B[3])]))], 'ramps': ramps}
save = lambda p, d: json.dump(d, open(p, 'w', encoding='utf-8'), separators=(',', ':'), ensure_ascii=False)
for p, d in pieces.items():
    save(p, d)
save(os.path.join(out, 'city.json'), city)
print(f'{changed} ground shapes cut, {sum(len(t.get("under", [])) for t in tiles)} bridge undersides, new railings {len(new["rails"])}, walls {len(new["banks"])}, roads {len(city["freeway"]["roads"])}, refs {dict(collections.Counter(r[0] for r in ramps))}')
