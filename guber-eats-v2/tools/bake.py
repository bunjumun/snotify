"""Bake OpenStreetMap + building heights into one map file for Guber Eats v2 (then run reach.py and split.py on it).

Usage: python bake.py <raw folder> <out.json>     (needs shapely, numpy)
Raw folder: roads2.json, misc2.json, bld2.json, salvage.json (Overpass "out body geom") and, if there,
overture.geojson (Overture buildings, used for heights only; the shapes stay OSM's). Tags in the box query must include relation[building].

World: metres, x east, z SOUTH, origin at Broad and High. Stored as integer decimetres.
The city is flat at 0. Water and freeways are cut below it, streets cross both on decks.
"""
import collections, json, math, os, random, sys
from shapely import STRtree, make_valid
from shapely.geometry import LineString, MultiPolygon, Point, Polygon, box
from shapely.ops import linemerge, polygonize, unary_union

LAT0, LON0 = 39.96229, -83.00069
KY = 111132.0
KX = 111320.0 * math.cos(math.radians(LAT0))
BOX = (-2040, -7974, 1800, 1866)  # west, north, east, south in metres: 16 x 41 tiles, German Village to just past North Broadway, east to Olde Towne East
TILE = 240
FLOOR = 3.6
STREETS = {'trunk': 3, 'primary': 3, 'secondary': 3, 'tertiary': 2, 'residential': 2, 'unclassified': 2, 'living_street': 1,
           'trunk_link': 1, 'primary_link': 1, 'secondary_link': 1, 'tertiary_link': 1, 'service': 1}
CLASS = {'trunk': 0, 'primary': 0, 'secondary': 0, 'tertiary': 1, 'residential': 2, 'unclassified': 2, 'living_street': 2, 'service': 3}
SKIP_SERVICE = {'parking_aisle', 'driveway', 'drive-through', 'emergency_access'}
LANDMARKS = {'LeVeque Tower': 169, 'Rhodes State Office Tower': 192, 'William Green Building': 162, 'Huntington Center': 156,
             'Vern Riffe State Office Tower': 153, 'One Nationwide Plaza': 148, 'AEP Building': 139, 'Borden Building': 134,
             'Three Nationwide Plaza': 125, 'One Columbus Center': 112, 'Franklin County Courthouse': 133, 'PNC Plaza': 100, 'Ohio Statehouse': 26}
STADIUM = 1639190  # Ohio Stadium has no name or height in the data; 40 m is from memory, unchecked
KEEP = ('Wexner', 'Ohio Stadium')  # names that stay on the map whatever the height
rnd = random.Random(614)


def xy(lat, lon):
    return ((lon - LON0) * KX, -(lat - LAT0) * KY)


def load(folder, name):
    path = os.path.join(folder, name)
    if not os.path.exists(path) or not os.path.getsize(path):
        print('missing', name)
        return []
    with open(path, encoding='utf-8') as fh:
        data = json.load(fh)
    return data['elements'] if isinstance(data, dict) else data


def line(e):
    return [xy(p['lat'], p['lon']) for p in e.get('geometry', []) if p]


def polys(g):
    if g.is_empty:
        return []
    if g.geom_type == 'Polygon':
        return [g]
    return [p for s in getattr(g, 'geoms', []) for p in polys(s)]


def area_of(e):
    """Closed way or multipolygon relation to a valid shapely geometry."""
    if e['type'] == 'way':
        pts = line(e)
        return make_valid(Polygon(pts)) if len(pts) >= 4 else Polygon()
    outer = [LineString(line(m)) for m in e.get('members', []) if m['type'] == 'way' and m.get('role') != 'inner' and len(line(m)) > 1]
    inner = [LineString(line(m)) for m in e.get('members', []) if m['type'] == 'way' and m.get('role') == 'inner' and len(line(m)) > 1]
    shape = unary_union(list(polygonize(unary_union(outer)))) if outer else Polygon()
    return shape.difference(unary_union(list(polygonize(unary_union(inner))))) if inner else shape


def num(v):
    try:
        return float(str(v).split(';')[0].replace('m', '').strip())
    except ValueError:
        return 0.0


def dm(pts):
    return [int(round(v * 10)) for p in pts for v in p[:2]]


def rings(p, tol=0.0):
    p = p.simplify(tol) if tol else p
    return [dm(r.coords[:-1]) for r in [p.exterior, *p.interiors] if len(r.coords) > 3]


def road_width(t):
    kind, lanes = t['highway'], num(t.get('lanes', 0))
    if kind == 'service':
        return 5.0
    one = t.get('oneway') == 'yes'
    lanes = lanes or {'primary': 4, 'secondary': 3, 'tertiary': 2}.get(kind, 1 if one else 2)
    park = 4.4 if kind in ('residential', 'unclassified') else 2.2 if kind == 'tertiary' else 0.8
    return min(24.0, max(7.0, lanes * 3.3 + park))


def split_streets(ways):
    """Cut ways at junctions. Returns edges [(tags, pts, junctionA, junctionB)]."""
    use = collections.Counter()
    for e in ways:
        pts = line(e)
        for i, p in enumerate(pts):
            use[(round(p[0], 1), round(p[1], 1))] += 1 if i in (0, len(pts) - 1) else 2
    edges = []
    for e in ways:
        pts, cur = line(e), []
        for i, p in enumerate(pts):
            cur.append(p)
            if i and (i == len(pts) - 1 or use[(round(p[0], 1), round(p[1], 1))] >= 3):
                edges.append((e['tags'], cur, use[(round(cur[0][0], 1), round(cur[0][1], 1))] >= 3, use[(round(p[0], 1), round(p[1], 1))] >= 3))
                cur = [p]
    return edges


def style_of(t, area, h, x, z):
    kind, name = t.get('building', ''), t.get('name', '')
    if kind in ('parking', 'garage') and area > 700 or t.get('amenity') == 'parking':
        return 6
    if h > 60:
        return 3 if 'LeVeque' in name else rnd.choice([4, 4, 5])
    if h > 28:
        return rnd.choice([3, 4, 5, 5, 8])
    if kind in ('industrial', 'warehouse'):
        return 7
    if kind in ('church', 'cathedral', 'courthouse', 'government', 'civic'):
        return 3
    if z > 900 and x > 100 and area < 420:
        return 1  # German Village brick cottages
    if area < 230 and h < 11:
        return rnd.choice([1, 2, 2]) if z < -700 else rnd.choice([1, 2])
    if kind in ('apartments', 'residential') and area > 700:
        return rnd.choice([8, 8, 0])
    if area > 2600:
        return rnd.choice([7, 5, 8]) if h < 14 else rnd.choice([5, 3, 8])
    return rnd.choice([0, 0, 0, 3]) if h < 24 else rnd.choice([3, 5, 8])


def open_yards(g):
    """The game's buildings are plain outlines, so a courtyard is kept open by cutting its ring into two C shapes."""
    out = []
    for p in polys(g):
        yards = [h for h in map(Polygon, p.interiors) if h.area > 150]
        if not yards:
            out.append(p)
            continue
        x, (a, b, c, d) = max(yards, key=lambda h: h.area).centroid.x, p.bounds
        ring = make_valid(Polygon(p.exterior, [h.exterior for h in yards]))
        out += polys(ring.intersection(box(a, b, x, d))) + polys(ring.intersection(box(x, b, c, d)))
    return out


def main(folder, out):
    x0, z0, x1, z1 = BOX
    world = box(x0, z0, x1, z1)
    roads = [e for e in load(folder, 'roads2.json') if e['type'] == 'way']
    seen, scenery = set(), []
    for name in ('misc2.json', 'salvage.json', 'bld2.json'):
        for e in load(folder, name):
            if (e['type'], e['id']) not in seen:
                seen.add((e['type'], e['id']))
                scenery.append(e)

    # --- streets and freeways
    ways = [e for e in roads if e['tags'].get('highway') in STREETS and e['tags'].get('service') not in SKIP_SERVICE and e['tags'].get('area') != 'yes'
            and e['tags'].get('tunnel') != 'yes' and len(line(e)) > 1]
    edges = split_streets(ways)
    street = unary_union([LineString(p).buffer(road_width(t) / 2, quad_segs=4) for t, p, _, _ in edges]).buffer(1.5, quad_segs=3).buffer(-1.5, quad_segs=3).intersection(world)
    main_streets = unary_union([LineString(p).buffer(road_width(t) / 2, quad_segs=4) for t, p, _, _ in edges if t['highway'] != 'service'])
    walks = main_streets.buffer(3.4, quad_segs=4).difference(street).intersection(world)
    fw_ways = [e for e in roads if e['tags'].get('highway') in ('motorway', 'motorway_link') and len(line(e)) > 1]
    fw = lambda e: (num(e['tags'].get('lanes', 0)) or (3 if e['tags']['highway'] == 'motorway' else 1)) * 3.6 + 4
    freeway = unary_union([LineString(line(e)).buffer(fw(e) / 2, quad_segs=3) for e in fw_ways if e['tags']['highway'] == 'motorway']).intersection(world)
    trench = freeway.buffer(7, quad_segs=3).buffer(-3, quad_segs=3).intersection(world)

    # --- water, parks, parking
    by = collections.defaultdict(list)
    for e in scenery:
        t = e.get('tags', {})
        if e['type'] == 'node' or 'building' in t or 'building:part' in t:
            continue
        kind = ('water' if t.get('natural') == 'water' and t.get('water') not in ('pool', 'fountain') else 'park' if t.get('leisure') in ('park', 'garden', 'pitch')
                or t.get('landuse') in ('grass', 'recreation_ground', 'cemetery') else 'lot' if t.get('amenity') == 'parking' and t.get('parking', 'surface') == 'surface' else None)
        if kind:
            g = area_of(e)
            if not g.is_empty:
                by[kind].append(g)
    water = unary_union([g for g in by['water'] if g.area > 300]).intersection(world)
    void = unary_union([water, trench])
    decks = unary_union([street, walks]).intersection(void)
    land = world.difference(void)
    lot = unary_union(by['lot']).intersection(land).difference(unary_union([street, walks]))
    park = unary_union(by['park']).intersection(land).difference(unary_union([street, walks, lot]))
    open_void = void.difference(unary_union([street, walks]))
    dirt = land.difference(unary_union([street, walks, lot, park]))

    # --- buildings
    heights, shapes = [], []
    over = os.path.join(folder, 'overture.geojson')
    if os.path.exists(over) and os.path.getsize(over):
        with open(over, encoding='utf-8') as fh:
            for f in json.load(fh)['features']:
                h, g = f['properties'].get('height'), f['geometry']
                if h and g['type'] == 'Polygon':
                    shapes.append(make_valid(Polygon([xy(b, a) for a, b, *_ in g['coordinates'][0]])))
                    heights.append(h)
    htree = STRtree(shapes) if shapes else None
    raw = [e for e in scenery if 'building' in e.get('tags', {}) and e['tags']['building'] not in ('no', 'roof')]
    blocks = [p for p in polys(world.difference(unary_union([main_streets, void]))) if p.area > 250]
    btree = STRtree(blocks)
    clear = street.buffer(0.8, quad_segs=2)
    buildings, solids, source, names = [], [], collections.Counter(), []
    shapes_of = []
    for e in raw:
        t = {**e['tags'], 'name': 'Ohio Stadium', 'height': '40'} if e['type'] == 'relation' and e['id'] == STADIUM else e['tags']
        parts = open_yards(area_of(e))
        shapes_of += [(t, p) for p in parts] if e['type'] == 'relation' else [(t, max(parts, key=lambda p: p.area, default=None))]
    for t, g in shapes_of:
        if g is None or g.area < 24 or not world.contains(g):
            continue
        g = max(polys(make_valid(g.difference(clear).difference(open_void))), key=lambda p: p.area, default=None)
        if g is None or g.area < 24:
            continue
        g = Polygon(g.exterior).simplify(0.35)
        c, h, src = g.representative_point(), 0, ''
        name = t.get('name', '')
        known = next((v for k, v in LANDMARKS.items() if k in name), 0)
        if known:
            h, src = known, 'landmark'
        elif num(t.get('height', 0)):
            h, src = num(t['height']), 'osm height'
        elif num(t.get('building:levels', 0)):
            h, src = num(t['building:levels']) * FLOOR + 1, 'osm levels'
        elif htree is not None:
            hit = [(shapes[i].intersection(g).area, heights[i]) for i in htree.query(g) if shapes[i].intersects(g)]
            if hit and max(hit)[0] > 0.3 * g.area:
                h, src = max(hit)[1], 'overture'
        if not h:
            core = math.hypot(c.x, c.y) < 650
            h = 3.2 if g.area < 60 else rnd.uniform(6, 8.5) if g.area < 260 else rnd.uniform(14, 34) if core else rnd.uniform(7, 13)
            src = 'estimate'
        h = max(2.6, min(h, 200))
        source[src] += 1
        st = style_of(t, g.area, h, c.x, c.y)
        rect = g.minimum_rotated_rectangle
        rc = list(rect.exterior.coords)
        a, b = math.dist(rc[0], rc[1]), math.dist(rc[1], rc[2])
        if a < b:
            rc, a, b = rc[1:] + rc[1:2], b, a
        pitched = st in (1, 2) and h < 12 and g.area / max(rect.area, 1) > 0.72 and b < 14
        roof = [int(rect.centroid.x * 10), int(rect.centroid.y * 10), int(a * 10), int(b * 10), int(math.atan2(rc[1][1] - rc[0][1], rc[1][0] - rc[0][0]) * 1000)] if pitched else 0
        hit = [int(i) for i in btree.query(c, predicate='within')]
        pts = list(g.exterior.coords[:-1])
        if not g.exterior.is_ccw:
            pts.reverse()
        buildings.append([int(h * 10), st, hit[0] if hit else -1, name if known or h > 60 or any(k in name for k in KEEP) else 0, roof, dm(pts)])
        solids.append(g)
    solid_tree = STRtree(solids)
    free = lambda p, r: not len(solid_tree.query(p.buffer(r), predicate='intersects'))

    # --- trees: OSM's own, then parks and residential kerbs filled in
    trees = [xy(e['lat'], e['lon']) for e in scenery if e['type'] == 'node' and e.get('tags', {}).get('natural') == 'tree']
    fields = [area_of(e).buffer(4) for e in scenery if e.get('tags', {}).get('leisure') == 'pitch']
    bad = unary_union([street, open_void] + fields)  # no trees on a ball field
    from shapely.prepared import prep
    pbad, pworld = prep(bad.buffer(0.4)), prep(world)
    trees = [p for p in trees if pworld.contains(Point(p)) and not pbad.contains(Point(p))]
    osm_trees = len(trees)
    ttree = STRtree([Point(p) for p in trees])
    for g in polys(park):
        ppark, (a, b, c, d) = prep(g.buffer(-2)), g.bounds
        for _ in range(int(g.area / 260)):
            p = Point(rnd.uniform(a, c), rnd.uniform(b, d))
            if ppark.contains(p) and not pbad.contains(p) and free(p, 3) and not len(ttree.query(p.buffer(6), predicate='intersects')):
                trees.append((p.x, p.y))
    for t, pts, _, _ in edges:
        if CLASS.get(t['highway'], 3) != 2:
            continue
        ln, wd = LineString(pts), road_width(t) / 2 + 1.5
        for k in range(1, int(ln.length / 13)):
            for side in (-1, 1):
                a, b = ln.interpolate(k * 13), ln.interpolate(k * 13 + 0.5)
                dx, dz = (b.x - a.x) * 2, (b.y - a.y) * 2
                p = Point(a.x - dz * wd * side, a.y + dx * wd * side)
                if rnd.random() < 0.5 and pworld.contains(p) and not pbad.contains(p) and free(p, 1.6) and not len(ttree.query(p.buffer(6), predicate='intersects')):
                    trees.append((p.x, p.y))

    # --- everything that is ground, cut into tiles
    tiles = {}
    layers = {'street': street, 'walk': walks, 'lot': lot, 'park': park, 'land': dirt, 'water': water, 'trench': trench.difference(water), 'fw': freeway}
    nx, nz = math.ceil((x1 - x0) / TILE), math.ceil((z1 - z0) / TILE)
    for i in range(nx):
        for j in range(nz):
            cell, tile = box(x0 + i * TILE, z0 + j * TILE, x0 + (i + 1) * TILE, z0 + (j + 1) * TILE), {}
            for key, g in layers.items():
                got = [rings(p, 0.06) for p in polys(g.intersection(cell)) if p.area > 0.4]
                got = [r for r in got if r]
                if got:
                    tile[key] = got
            tiles[f'{i},{j}'] = tile
    edge_lines = lambda g: [dm(l.coords) for l in (lambda m: [m] if m.geom_type == 'LineString' else [q for q in getattr(m, 'geoms', []) if q.geom_type == 'LineString'])(g) if l.length > 0.5]
    merged = lambda g: linemerge(g) if g.geom_type == 'MultiLineString' else g
    inner = world.buffer(-0.5)
    rails = edge_lines(merged(open_void.simplify(0.2).boundary.intersection(inner)))
    banks = edge_lines(merged(void.simplify(0.2).boundary.intersection(inner)))

    street_names, index = [], {}
    segs = []
    for t, pts, ja, jb in edges:
        l = LineString(pts)
        if not l.intersects(world) or l.length < 1:
            continue
        nm = t.get('name', '')
        if nm and nm not in index:
            index[nm] = len(street_names)
            street_names.append(nm)
        lanes = int(num(t.get('lanes', 0))) or 2
        segs.append([CLASS.get(t['highway'], 3), int(road_width(t) * 10), index.get(nm, -1), 1 if t.get('oneway') == 'yes' else 0, lanes, int(ja) | int(jb) << 1, dm(l.simplify(0.1).coords)])
    rail_lines = [dm(line(e)) for e in roads if e['tags'].get('railway') == 'rail' and len(line(e)) > 1]
    food = []
    for e in scenery:
        t = e.get('tags', {})
        if t.get('amenity') in ('restaurant', 'fast_food', 'cafe', 'bar', 'pub') and t.get('name'):
            p = Point(xy(e['lat'], e['lon'])) if e['type'] == 'node' else area_of(e).centroid
            if not p.is_empty and world.contains(p):
                food.append([int(p.x * 10), int(p.y * 10), t['name']])

    data = {'credit': '© OpenStreetMap contributors (ODbL); building heights © Overture Maps Foundation', 'bounds': dm([(x0, z0), (x1, z1)]), 'tile': TILE, 'tiles': tiles, 'buildings': buildings,
            'blocks': len(blocks), 'rails': rails, 'banks': banks, 'streets': segs, 'names': street_names, 'rail': rail_lines, 'trees': dm(trees), 'food': food}
    with open(out, 'w', encoding='utf-8') as fh:
        json.dump(data, fh, separators=(',', ':'), ensure_ascii=False)
    per_block = collections.Counter(b[2] for b in buildings)
    print(f'{os.path.getsize(out) / 1e6:.2f} MB  buildings {len(buildings)}  heights from {dict(source)}')
    print(f'styles {sorted(collections.Counter(b[1] for b in buildings).items())}  pitched {sum(1 for b in buildings if b[4])}')
    print(f'edges {len(segs)}  streets {len(street_names)}  trees {len(trees)} ({osm_trees} OSM)  food {len(food)}  tiles {len(tiles)}')
    print(f'blocks {len(blocks)}, with buildings {len(per_block) - (-1 in per_block)}, buildings outside any block {per_block[-1]}')
    print(f'water {water.area / 1e4:.1f} ha  trench {trench.area / 1e4:.1f} ha  decks {decks.area / 1e4:.1f} ha  parks {park.area / 1e4:.1f} ha')
    hit = sum(1 for g in solids if g.intersection(street).area > 1)
    print(f'CHECK buildings standing on a street: {hit} (want 0)')


if __name__ == '__main__':
    main(sys.argv[1], sys.argv[2])
