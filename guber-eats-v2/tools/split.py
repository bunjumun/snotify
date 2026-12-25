"""Cut the baked map into one small file for the whole city and one file per piece, so the game can start on a few pieces.

Usage: python split.py <map.json from bake.py and reach.py> <data folder>
city.json: credit, bounds, sizes, streets, names, food, block counts, piece names. c/<i>_<j>.json: ground, buildings, rails, banks, trees.
Buildings are put in piece order, so a building's id is its piece's `first` plus its row."""
import collections, glob, json, math, os, sys

PIECE = 3  # tiles along one side
src, out = sys.argv[1], sys.argv[2]
m = json.load(open(src, encoding='utf-8'))
x0, z0, x1, z1 = m['bounds']
T, S = m['tile'], m['tile'] * PIECE * 10  # S in decimetres
nx, nz = math.ceil((x1 - x0) / S), math.ceil((z1 - z0) / S)
piece = lambda x, z: (min(nx - 1, max(0, int((x - x0) // S))), min(nz - 1, max(0, int((z - z0) // S))))
parts = {(i, j): {'first': 0, 'tiles': [], 'buildings': [], 'rails': [], 'banks': [], 'trees': []} for i in range(nx) for j in range(nz)}

for key, t in m['tiles'].items():
    i, j = map(int, key.split(','))
    parts[i // PIECE, j // PIECE]['tiles'].append(t)

shut, sizes = set(m['sealed']), [[0, 0] for _ in range(m['blocks'])]
for k, b in enumerate(m['buildings']):
    xs, zs = b[5][::2], b[5][1::2]
    parts[piece((min(xs) + max(xs)) / 2, (min(zs) + max(zs)) / 2)]['buildings'].append((k, b))
    if b[2] >= 0:
        sizes[b[2]][0] += 1
        sizes[b[2]][1] += k not in shut

def cut(line, name):
    """A long line goes to the pieces it crosses, a segment to the piece its middle is in."""
    run, at = [], None
    for a in range(0, len(line) - 3, 2):
        p = piece((line[a] + line[a + 2]) / 2, (line[a + 1] + line[a + 3]) / 2)
        if p != at:
            if run:
                parts[at][name].append(run)
            run, at = line[a:a + 2], p
        run = run + line[a + 2:a + 4]
    if run:
        parts[at][name].append(run)

for name in ('rails', 'banks'):
    for l in m[name]:
        cut(l, name)
for a in range(0, len(m['trees']), 2):
    parts[piece(m['trees'][a], m['trees'][a + 1])]['trees'] += m['trees'][a:a + 2]

os.makedirs(os.path.join(out, 'c'), exist_ok=True)
for old in glob.glob(os.path.join(out, 'c', '*_*.json')):
    os.remove(old)  # pieces of the last bake
save = lambda path, d: (json.dump(d, open(path, 'w', encoding='utf-8'), separators=(',', ':'), ensure_ascii=False), os.path.getsize(path))[1]
first, total, biggest, sealed = 0, 0, 0, []
for (i, j), p in parts.items():
    p['first'] = first
    sealed += [first + r for r, (k, _) in enumerate(p['buildings']) if k in shut]
    p['buildings'] = [b for _, b in p['buildings']]
    first += len(p['buildings'])
    n = save(os.path.join(out, 'c', f'{i}_{j}.json'), p)
    total += n
    biggest = max(biggest, n)
city = {k: m[k] for k in ('credit', 'bounds', 'tile', 'streets', 'names', 'food')}
city |= {'piece': S // 10, 'pieces': [f'{i}_{j}' for i, j in parts], 'buildings': first, 'blocks': sizes, 'sealed': sealed}
n = save(os.path.join(out, 'city.json'), city)
print(f'city.json {n / 1e3:.0f} KB, {len(parts)} pieces ({nx} x {nz}), {total / 1e6:.2f} MB, biggest {biggest / 1e3:.0f} KB')
seg = lambda ls: sum(len(l) // 2 - 1 for l in ls)
for name in ('rails', 'banks'):
    a, b = seg(m[name]), sum(seg(p[name]) for p in parts.values())
    assert a == b, (name, a, b)
assert len(sealed) == len(shut)
assert first == len(m['buildings']) and sum(len(p['trees']) for p in parts.values()) == len(m['trees'])
assert sum(len(p['tiles']) for p in parts.values()) == len(m['tiles'])
print('CHECK every building, tree, tile, rail and bank is in exactly one piece: ok')
