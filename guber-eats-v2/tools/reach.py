"""Which buildings can the van actually touch? Writes their opposites to map['sealed'] (building ids walled in by others), so a block can
be finished without them. Run after bake.py: python tools/reach.py <map.json>, then split.py"""
import json, sys
from collections import Counter
from shapely import STRtree
from shapely.geometry import LineString, Polygon, box
from shapely.ops import unary_union
from shapely.validation import make_valid

VAN, TOUCH, CELL = 1.45, 0.35, 240.0  # van radius as in src/config.js; how close counts as a hit; working tile in metres
path = sys.argv[1]
m = json.load(open(path))
pairs = lambda f: [(f[i] / 10, f[i + 1] / 10) for i in range(0, len(f), 2)]
homes = [make_valid(Polygon(pairs(b[5]))) for b in m['buildings']]
solid = [p.buffer(VAN, quad_segs=3) for p in homes] + [LineString(pairs(r)).buffer(VAN, quad_segs=2) for r in m['rails'] if len(r) > 3]
tree = STRtree(solid)
x0, z0, x1, z1 = [v / 10 for v in m['bounds']]
world = box(x0 + 6, z0 + 6, x1 - 6, z1 - 6)
free = []
x = x0
while x < x1:
    z = z0
    while z < z1:
        c = box(x, z, x + CELL, z + CELL).intersection(world)
        if not c.is_empty:
            f = c.difference(unary_union([solid[i] for i in tree.query(c)]))
            free += [g for g in getattr(f, 'geoms', [f]) if g.geom_type == 'Polygon' and g.area > 0.5]
        z += CELL
    x += CELL
# join the tiles' pieces across their shared edges, then keep what the streets can reach
ft, group = STRtree(free), list(range(len(free)))
def root(i):
    while group[i] != i:
        group[i] = group[group[i]]; i = group[i]
    return i
for i, g in enumerate(free):
    for j in ft.query(g.buffer(0.02), predicate='intersects'):
        if j > i and g.buffer(0.02).intersection(free[j]).area > 0.01:  # a shared edge, not a shared corner
            group[root(i)] = root(int(j))
size = Counter()
for i, g in enumerate(free):
    size[root(i)] += g.area
main = size.most_common(1)[0][0]
sealed = [k for k, p in enumerate(homes) if not any(root(int(i)) == main for i in ft.query(p.buffer(VAN + TOUCH), predicate='intersects'))]
total, shut = Counter(b[2] for b in m['buildings']), Counter(m['buildings'][k][2] for k in sealed)
m['sealed'] = sealed
json.dump(m, open(path, 'w'), separators=(',', ':'), ensure_ascii=False)
print(f'{len(sealed)} of {len(homes)} buildings sealed in; {sum(1 for b in shut)} blocks touched; {sum(1 for b in total if shut[b] == total[b])} blocks wholly out of reach; main area {size[main] / 1e6:.2f} km2 of {sum(size.values()) / 1e6:.2f}')
