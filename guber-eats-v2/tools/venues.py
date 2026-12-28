"""Hang each music venue on the right wall. Usage: python venues.py <raw folder> <map.json> ../src/venue-list.js

Door numbers come from OpenStreetMap: the building that carries the number, or a spot between the nearest numbers on the same side of the
street. Without either, the US Census locator's point (last two columns, looked up 2026-12-27) is used. Then: the nearest wall there that looks at the street.
Names, addresses and eras are from the user's review list, which is outside this repo. House venues stay out: they are private homes."""
import json, math, os, re, sys
from shapely import STRtree
from shapely.geometry import LineString, Point, Polygon
from bake import area_of, load, xy

# sign | address | first and last decade | ? = the years rest on a listing or a guess | Census x, z in metres
TABLE = """
Agora|1722 North High Street|1970 1970||-581 -3919
Newport Music Hall|1722 North High Street|1980 2020||-581 -3919
Mr. Brown's|1434 North High Street|1970 1980||-482 -3268
South Heidelberg|1532 North High Street|1970 1990|?|-514 -3484
Crazy Mama's|1536 North High Street|1980 1990||-515 -3489
Bernie's|1896 North High Street|1970 2010||-639 -4309
Stache's|2404 North High Street|1970 1990|?|-836 -5470
Larry's|2040 North High Street|1970 2000||-687 -4620
Apollo's|1590 North High Street|1980 1990|?|-529 -3586
Sugar Shack|1551 North Fourth Street|1970 1970|?|132 -3643
Sugar Shack Cafe|1950 North Fourth Street|1990 1990|?|193 -4548
Dick's Den|2417 North High Street|1970 2020|?|-851 -5480
Ruby Tuesday|1978 Summit Street|1970 2020|?|-13 -4588
Summit Station|2210 Summit Street|1970 2000||17 -5136
Summit Music Hall|2210 Summit Street|2010 2020|?|17 -5136
Cafe Bourbon St|2216 Summit Street|2000 2020|?|17 -5150
Oldfield's on High|2590 North High Street|1990 2000|?|-917 -5869
Rumba Cafe|2507 Summit Street|2000 2020|?|42 -5821
Ravari Room|2661 North High Street|2000 2010|?|-962 -6030
Ace of Cups|2619 North High Street|2010 2020||-948 -5960
Mean Mr. Mustard's|1580 North High Street|1980 1990|?|-526 -3560
Panini's|1561 North High Street|1990 1990|?|-537 -3549
Northberg Tavern|2084 North High Street|1990 1990|?|-700 -4708
Woody's Place|1739 North High Street|1990 1990|?|-595 -3926
Insomnia|1728 North High Street|1990 1990|?|-583 -3930
Oldfield's on 4th|1571 North Fourth Street|1970 2020|?|134 -3670
Blue Danube|2439 North High Street|1970 2010||-861 -5531
Little Brother's|1100 North High Street|1990 2000||-367 -2507
Skully's|1151 North High Street|2000 2020|?|-399 -2632
Chelsie's|980 North High Street|1990 1990|?|-324 -2227
High Five|1227 North High Street|2000 2000|?|-422 -2781
Sufa Cough|1180 North High Street|1980 1980|?|-395 -2688
Garden Theater|1187 North High Street|1970 1970|?|-410 -2705
Acme Art Company|1129 North High Street|1990 1990|?|-393 -2592
Short North Tavern|674 North High Street|1990 2020|?|-219 -1542
Union Station Cafe|630 North High Street|1990 1990|?|-204 -1440
Brian Boru's|647 North High Street|1990 1990|?|-223 -1480
Barley's|467 North High Street|1990 1990|?|-161 -1054
Victorian's|251 West Fifth Avenue|1990 2000|?|-995 -2779
Skylab|57 East Gay Street|2000 2020||123 -161
Ludlow's|485 South Front Street|1990 2000|?|17 1174
Vets Memorial|300 West Broad Street|1970 2010||-691 111
PromoWest Pavilion|405 Neil Avenue|2000 2010|?|-767 -819
KEMBA Live!|405 Neil Avenue|2020 2020|?|-767 -819
Mad Lab|105 North Grant Avenue|2000 2000|?|787 -302
Firexit|196 South Grant Avenue|2000 2000|?|904 405
Carabar|115 Parsons Avenue|2000 2010|?|1609 52
Columbus Music Hall|734 Oak Street|1990 2000|?|1728 -98
Dude Locker|527 East Hudson Street|2010 2010|?|352 -5847
Half Baked Brew|765 North High Street|2020 2020|?|-265 -1750
"""
APART = 3.2  # metres between the signs of neighbours in one building
ORDINAL = {'5th': 'Fifth', '4th': 'Fourth'}
norm = lambda s: re.sub(r'\b(4th|5th)\b', lambda m: ORDINAL[m[0]], s or '')


def numbered(folder):
    """{street: [(number, point, footprint or None)]}"""
    out = {}
    for name in ('bld2.json', 'salvage.json'):
        for e in load(folder, name):
            t = e.get('tags', {})
            if not t.get('addr:housenumber') or not t.get('addr:street'):
                continue
            g = Point(xy(e['lat'], e['lon'])) if e['type'] == 'node' else area_of(e)
            if g.is_empty:
                continue
            for n in re.findall(r'\d+', t['addr:housenumber']):
                out.setdefault(norm(t['addr:street']), []).append((int(n), g.centroid, None if e['type'] == 'node' else g))
    return out


def main(folder, path, out):
    m = json.load(open(path, encoding='utf-8'))
    pair = lambda f: [(f[i] / 10, f[i + 1] / 10) for i in range(0, len(f), 2)]
    shapes = [Polygon(pair(b[5])).buffer(0) for b in m['buildings']]
    tree, doors, rows, seen = STRtree(shapes), numbered(folder), [], {}
    roads = {}
    for s in m['streets']:
        if s[2] >= 0:
            roads.setdefault(norm(m['names'][s[2]]), []).append(LineString(pair(s[6])))
    for l in TABLE.strip().splitlines():
        name, address, eras, weak, at = l.split('|')
        number, street = int(address.split()[0]), address.split(' ', 1)[1]
        p, how = Point(*map(float, at.split())), 'census'
        same = [d for d in doors.get(street, []) if d[0] % 2 == number % 2]
        exact = [d for d in same if d[0] == number]
        low, high = max((d for d in same if d[0] < number), default=None, key=lambda d: d[0]), min((d for d in same if d[0] > number), default=None, key=lambda d: d[0])
        if exact:
            p, how = max(exact, key=lambda d: d[2].area if d[2] else 0)[1], 'number'
        elif low and high and high[0] - low[0] <= 60 and low[1].distance(high[1]) < 160:
            k = (number - low[0]) / (high[0] - low[0])
            p, how = Point(low[1].x + (high[1].x - low[1].x) * k, low[1].y + (high[1].y - low[1].y) * k), f'between {low[0]} and {high[0]}'
        road = min((r for k, v in roads.items() if k == street for r in v), key=p.distance, default=None)
        if road is None:
            raise SystemExit(f'no {street} on the map')
        # stand on the street outside, a little to the door's side, and take the nearest wall that faces us
        foot = road.interpolate(road.project(p))
        d = max(p.distance(foot), 0.1)
        eye = Point(foot.x + (p.x - foot.x) / d * 4, foot.y + (p.y - foot.y) / d * 4)
        best, others = None, [o[1] for k, o in seen.items() if k != address and o[1].distance(eye) < 40]
        for i in tree.query(eye.buffer(70)):
            ring = shapes[i].exterior
            if shapes[i].geom_type != 'Polygon' or shapes[i].contains(eye):
                continue
            c = list(ring.coords)
            for a, b in zip(c, c[1:]):
                L = math.dist(a, b)
                if L < 3:
                    continue
                q = LineString([a, b])
                at = q.project(eye)
                spots = [at] + [q.project(o) + k for o in others for k in (-APART - 0.1, APART + 0.1)]  # a neighbour's sign may be in the way
                for t in spots:
                    w = q.interpolate(min(L - 1, max(1, t)))
                    if any(o.distance(w) < APART for o in others):
                        continue
                    v = (eye.x - w.x, eye.y - w.y)
                    gap = math.hypot(*v)
                    mid = q.centroid
                    nx, nz = (b[1] - a[1]) / L, -(b[0] - a[0]) / L
                    if shapes[i].contains(Point(mid.x + nx * 0.3, mid.y + nz * 0.3)):
                        nx, nz = -nx, -nz
                    side = (w.x - foot.x) * (p.x - foot.x) + (w.y - foot.y) * (p.y - foot.y)
                    faces = (nx * (foot.x - p.x) + nz * (foot.y - p.y)) / d
                    if gap and side > 0 and (faces > 0.8 or (nx * v[0] + nz * v[1]) / gap > 0.5):
                        rank = gap + 15 * (1 - faces)  # a front wall before a side wall
                        if best is None or rank < best[3]:
                            best = (gap, w, int(i), rank)
        if best is None:
            raise SystemExit(f'no wall for {name}')
        if address not in seen:
            gap, w, i, _ = best
            seen[address] = (gap, w, i)
        gap, w, i = seen[address]
        print(f'{name:20} {address:26} {how:24} wall {gap:5.1f} m from the street, {m["buildings"][i][0] / 10:.0f} m tall, building {i}')
        a, z = map(int, eras.split())
        rows.append([name, re.sub(r'^(\d+) (\w)\w+ (?=High|Fourth|Grant|Front|Gay|Broad|Fifth)', r'\1 \2 ', address).replace(' Street', ' St').replace(' Avenue', ' Ave'), a, z, round(w.x, 1), round(w.y, 1), 1 if weak else 0])
    with open(out, 'w', encoding='utf-8') as fh:
        fh.write('/* Written by tools/venues.py: do not edit. [sign, address, first decade, last decade, x, z, 1 = years not certain] */\nexport const ROWS = [\n')
        fh.writelines('  ' + json.dumps(r, ensure_ascii=False) + ',\n' for r in rows)
        fh.write('];\n')


if __name__ == '__main__':
    main(*sys.argv[1:4])
